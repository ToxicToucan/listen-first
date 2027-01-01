import AVFoundation

/// The row of pieces. The app asks for things here and never waits: what iOS does with sound runs on a thread
/// of its own, because a call to it can take long or, in rare cases, never come back. Then the row goes on with
/// a new engine.
final class SoundRow {
  var moved: () -> Void = {}
  var lost: () -> Void = {}

  /// Longer than this, and iOS is stuck. Starting the sound over Bluetooth can take a second or two.
  private let longest: Double
  private let lock = NSLock()
  private var deck: Deck
  private var speed = 1.0
  /// Goes up each time the sound got stuck, and the wait for the next time with it.
  private var stuck = 0
  private var observers: [NSObjectProtocol] = []

  init(longest: Double = 4) {
    self.longest = longest
    deck = Deck()
    listen(to: deck)
    let notes = NotificationCenter.default
    observers = [
      // From listen-controls, when nothing is read any more. Other apps get the sound back only once the engine
      // is off. Should it be on while the sound is taken from it, it would think that it still runs, and the next
      // text would wait for it in vain.
      notes.addObserver(forName: .soundEnds, object: nil, queue: nil) { [weak self] _ in
        guard let self else { return }
        self.lock.withLock { self.deck }.giveBack(atMost: 1)
      },
      // The part of iOS that makes sound started again. Nothing from before works then.
      notes.addObserver(
        forName: AVAudioSession.mediaServicesWereResetNotification, object: nil, queue: nil
      ) { [weak self] _ in
        guard let self else { return }
        DispatchQueue.global(qos: .userInitiated).async {
          self.lock.withLock { self.replace() }
          self.lost()
        }
      },
    ]
  }

  deinit { observers.forEach(NotificationCenter.default.removeObserver) }

  func clear() { working().clear() }

  func setSpeed(_ times: Double) {
    let speed = min(max(times, 0.5), 3)
    lock.withLock { self.speed = speed }
    working().setSpeed(speed)
  }

  func add(line: Int, samples: Data, from: Double) { working().add(line: line, samples: samples, from: from) }

  func place() -> (line: Int, seconds: Double, isDry: Bool)? { working().place() }

  private func listen(to deck: Deck) {
    deck.moved = { [weak self] in self?.moved() }
    deck.lost = { [weak self] in self?.lost() }
  }

  /// The engine that answers. A stuck one is left behind, and the app starts again from the word it was at.
  private func working() -> Deck {
    let (now, isNew) = lock.withLock { () -> (Deck, Bool) in
      guard deck.secondsStuck > longest * Double(1 << min(stuck, 3)) else { return (deck, false) }
      stuck += 1
      replace()
      return (deck, true)
    }
    if isNew { DispatchQueue.global(qos: .userInitiated).async { self.lost() } }
    return now
  }

  /// Call it with the lock.
  private func replace() {
    deck.leave()
    deck = Deck()
    deck.setSpeed(speed)
    listen(to: deck)
  }

  /// For the stress test.
  func jam(_ seconds: Double) { lock.withLock { deck }.jam(seconds) }
}

private struct SoundProblem: Error { let words: String }

/// iOS can throw in a way that closes the app, such as "player did not see an IO cycle" while something else
/// takes the sound. Here it becomes a usual error.
private func attempt(_ work: () throws -> Void) throws {
  var problem: Error?
  let thrown = SoundAttempt { do { try work() } catch { problem = error } }
  if let thrown { throw SoundProblem(words: thrown) }
  if let problem { throw problem }
}

extension Notification.Name {
  /// The same words are in modules/listen-controls.
  static let soundEnds = Notification.Name("AlterVoxSoundEnds")
}

/// One engine of iOS with everything that plays on it.
private final class Deck {
  private struct Piece {
    let line: Int
    let from: Double
    /// Counted in samples since the row started.
    let start: AVAudioFramePosition
    let count: AVAudioFramePosition
  }

  var moved: () -> Void = {}
  var lost: () -> Void = {}

  private let rate = 24_000.0
  /// Everything that calls iOS. The lock is never held meanwhile.
  private let queue = DispatchQueue(label: "stream-player", qos: .userInitiated)

  // Only on the queue.
  /// Turns the engine off a little after the row was cleared, because it uses the battery also while it is quiet.
  private var idle: DispatchWorkItem?
  private static let idleSeconds = 3.0
  /// How often in a row the sound couldn't start.
  private var failures = 0
  private lazy var format = AVAudioFormat(commonFormat: .pcmFormatFloat32, sampleRate: rate, channels: 1, interleaved: false)!
  private var engine = AVAudioEngine()
  private var node = AVAudioPlayerNode()
  private var stretch = AVAudioUnitTimePitch()
  private var isBuilt = false
  private var clock: DispatchSourceTimer?
  private var observer: NSObjectProtocol?

  // Behind the lock.
  private let lock = NSLock()
  private var pieces: [Piece] = []
  private var end: AVAudioFramePosition = 0
  private var last: (line: Int, seconds: Double, isDry: Bool)?
  /// Goes up with each new row, so a late answer of an old piece doesn't count.
  private var number = 0
  /// Pieces that the app gave and the queue hasn't put in the row yet.
  private var coming = 0
  /// Where the sound was, and when that was looked up. In between it is worked out.
  private var seen: (samples: AVAudioFramePosition, at: Double)?
  /// The furthest that was told, so a small correction never lights the word before again.
  private var furthest: AVAudioFramePosition = 0
  private var speed = 1.0
  /// When the work that the queue is busy with began.
  private var busySince: Double?
  private var isLeft = false

  deinit {
    clock?.cancel()
    if let observer { NotificationCenter.default.removeObserver(observer) }
  }

  private static var time: Double { ProcessInfo.processInfo.systemUptime }

  var secondsStuck: Double {
    lock.withLock { busySince.map { Self.time - $0 } ?? 0 }
  }

  private func run(_ work: @escaping (Deck) -> Void) {
    queue.async {
      guard self.lock.withLock({
        if !self.isLeft { self.busySince = Self.time }
        return !self.isLeft
      }) else { return }
      work(self)
      let isLeft = self.lock.withLock {
        self.busySince = nil
        return self.isLeft
      }
      // It came back after all. Another engine plays by now, so this one is only to be quiet.
      if isLeft { self.fallSilent() }
    }
  }

  func leave() {
    lock.withLock {
      isLeft = true
      number += 1
    }
    moved = {}
    lost = {}
  }

  private func fallSilent() {
    clock?.cancel()
    clock = nil
    if isBuilt { try? attempt { engine.stop() } }
  }

  func jam(_ seconds: Double) { run { _ in Thread.sleep(forTimeInterval: seconds) } }

  func clear() {
    lock.withLock {
      number += 1
      pieces = []
      end = 0
      last = nil
      seen = nil
      furthest = 0
      coming = 0
    }
    run { deck in
      deck.clock?.cancel()
      deck.clock = nil
      guard deck.isBuilt else { return }
      do { try attempt { deck.node.stop() } } catch { deck.startOver() }
      deck.idle?.cancel()
      let idle = DispatchWorkItem { [weak deck] in deck?.turnOff() }
      deck.idle = idle
      deck.queue.asyncAfter(deadline: .now() + Deck.idleSeconds, execute: idle)
    }
  }

  /// Only on the queue.
  private func turnOff() {
    guard isBuilt, lock.withLock({ pieces.isEmpty && coming == 0 && !isLeft }) else { return }
    do { try attempt { engine.stop() } } catch { startOver() }
  }

  /// Lets other apps play on, unless something plays here. It waits until that is done, but not for long.
  func giveBack(atMost seconds: Double) {
    let done = DispatchSemaphore(value: 0)
    run { deck in
      defer { done.signal() }
      guard deck.lock.withLock({ deck.pieces.isEmpty && deck.coming == 0 }) else { return }
      deck.turnOff()
      try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
    }
    _ = done.wait(timeout: .now() + seconds)
  }

  func setSpeed(_ times: Double) {
    lock.withLock {
      seen = now().map { ($0, Self.time) }
      speed = times
    }
    run { $0.stretch.rate = Float(times) }
  }

  func add(line: Int, samples: Data, from: Double) {
    let count = samples.count / 2
    guard count > 0 else { return }
    let mine = lock.withLock {
      coming += 1
      return number
    }
    run { deck in
      guard deck.lock.withLock({ deck.number == mine }) else { return }
      do {
        try deck.put(line: line, samples: samples, count: count, from: from, into: mine)
        deck.failures = 0
      } catch {
        deck.startOver()
        deck.tryLater(mine)
      }
      deck.lock.withLock { if deck.number == mine { deck.coming -= 1 } }
    }
  }

  /// An engine that failed isn't used again.
  private func startOver() {
    clock?.cancel()
    clock = nil
    if let observer { NotificationCenter.default.removeObserver(observer) }
    observer = nil
    if isBuilt { try? attempt { engine.stop() } }
    isBuilt = false
    (engine, node, stretch) = (AVAudioEngine(), AVAudioPlayerNode(), AVAudioUnitTimePitch())
    stretch.rate = Float(lock.withLock { speed })
  }

  /// Such as while another app holds the sound. The app starts again from the same word, a few times at most.
  private func tryLater(_ mine: Int) {
    lock.withLock { if number == mine { number += 1 } }
    failures += 1
    guard failures <= 4 else { return }
    DispatchQueue.global(qos: .userInitiated).asyncAfter(deadline: .now() + Double(failures)) { [weak self] in
      guard let self, self.lock.withLock({ self.number == mine + 1 }) else { return }
      self.lost()
    }
  }

  private func put(line: Int, samples: Data, count: Int, from: Double, into mine: Int) throws {
    guard let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(count)),
      let channel = buffer.floatChannelData?[0]
    else { return }
    buffer.frameLength = AVAudioFrameCount(count)
    samples.withUnsafeBytes { raw in
      for index in 0..<count {
        let sample = Int16(littleEndian: raw.loadUnaligned(fromByteOffset: index * 2, as: Int16.self))
        channel[index] = Float(sample) / 32_768
      }
    }

    idle?.cancel()
    idle = nil
    try attempt { try start() }
    let now = heard() ?? 0
    let time = lock.withLock { () -> AVAudioTime?? in
      guard number == mine else { return .none }
      // When the voice was slower than the ear, the row goes on a moment from now.
      let isLate = pieces.isEmpty || end < now
      if isLate { end = now + AVAudioFramePosition(rate * 0.03) }
      pieces.removeAll { $0.start + $0.count < now - AVAudioFramePosition(rate) }
      pieces.append(Piece(line: line, from: from, start: end, count: AVAudioFramePosition(count)))
      let time = isLate ? AVAudioTime(sampleTime: end, atRate: rate) : nil
      end += AVAudioFramePosition(count)
      return .some(time)
    }
    guard let time else { return }
    try attempt { schedule(buffer, at: time, of: mine) }
    look()
    watch()
  }

  private func schedule(_ buffer: AVAudioPCMBuffer, at time: AVAudioTime?, of mine: Int) {
    node.scheduleBuffer(buffer, at: time, options: [], completionCallbackType: .dataPlayedBack) { [weak self] _ in
      // Never on this thread: iOS would wait for itself when the row is cleared meanwhile.
      DispatchQueue.global(qos: .userInitiated).async {
        guard let self, self.lock.withLock({ self.number == mine }) else { return }
        self.moved()
      }
    }
    if !node.isPlaying { node.play() }
  }

  func place() -> (line: Int, seconds: Double, isDry: Bool)? {
    lock.withLock {
      guard let now = now(), let piece = pieces.last(where: { $0.start <= now }) else { return last }
      let into = min(Double(piece.count), Double(now - piece.start)) / rate
      last = (piece.line, piece.from + into, now >= end && coming == 0)
      return last
    }
  }

  /// Samples of the voice since the row started, whatever the speed. Call it with the lock.
  private func now() -> AVAudioFramePosition? {
    guard let seen else { return nil }
    // No more than a little is worked out, so the light stands still when the sound does.
    let since = min(0.25, max(0, Self.time - seen.at))
    let found = seen.samples + AVAudioFramePosition(since * rate * speed)
    if found >= furthest || furthest - found > AVAudioFramePosition(rate * 0.15) { furthest = found }
    return furthest
  }

  /// The same, asked from iOS. Only on the queue.
  private func heard() -> AVAudioFramePosition? {
    guard isBuilt, node.isPlaying, let time = node.lastRenderTime, time.isSampleTimeValid,
      let place = node.playerTime(forNodeTime: time), place.sampleTime >= 0
    else { return nil }
    return AVAudioFramePosition(Double(place.sampleTime) * rate / place.sampleRate)
  }

  private func look() {
    let mine = lock.withLock { number }
    guard let samples = heard() else { return }
    lock.withLock { if number == mine { seen = (samples, Self.time) } }
  }

  /// Looks up where the sound is, again and again while it plays.
  private func watch() {
    guard clock == nil else { return }
    let timer = DispatchSource.makeTimerSource(queue: queue)
    timer.schedule(deadline: .now() + 0.02, repeating: 0.04, leeway: .milliseconds(5))
    timer.setEventHandler { [weak self] in
      guard let self, self.lock.withLock({
        if !self.isLeft { self.busySince = Self.time }
        return !self.isLeft
      }) else { return }
      self.look()
      self.lock.withLock { self.busySince = nil }
    }
    clock = timer
    timer.resume()
  }

  private func start() throws {
    if !isBuilt {
      engine.attach(node)
      engine.attach(stretch)
      engine.connect(node, to: stretch, format: format)
      engine.connect(stretch, to: engine.mainMixerNode, format: format)
      isBuilt = true
      // Other headphones or a call stop the engine. The app then starts again from the word it was at.
      observer = NotificationCenter.default.addObserver(
        forName: .AVAudioEngineConfigurationChange, object: engine, queue: nil
      ) { [weak self] _ in
        // A moment later, because headphones that are taken off also pause it, and that has to come first.
        DispatchQueue.global(qos: .userInitiated).asyncAfter(deadline: .now() + 0.3) { self?.lost() }
      }
    }
    if !engine.isRunning {
      // The sound that was in the engine is gone, so the row starts over.
      lock.withLock {
        pieces = []
        end = 0
        seen = nil
        furthest = 0
      }
      node.stop()
      let session = AVAudioSession.sharedInstance()
      try session.setCategory(.playback, mode: .spokenAudio)
      try session.setActive(true)
      engine.prepare()
      try engine.start()
    }
  }
}
