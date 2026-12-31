import AVFoundation
import ExpoModulesCore

/// Plays sound while it is still being made. Every piece starts at the exact end of the one before, and it can
/// always say which line is heard and how far into it, so a word lights up as it is said.
public final class StreamPlayerModule: Module {
  private let row = SoundRow()

  public func definition() -> ModuleDefinition {
    Name("StreamPlayer")

    Events("onMoved", "onLost")

    OnCreate {
      self.row.moved = { [weak self] in self?.sendEvent("onMoved") }
      self.row.lost = { [weak self] in self?.sendEvent("onLost") }
    }

    Function("clear") { self.row.clear() }

    Function("add") { (line: Int, samples: Uint8Array, from: Double) throws in
      let data = Data(bytes: samples.rawPointer, count: samples.byteLength)
      try self.row.add(line: line, samples: data, from: from)
    }

    Function("setSpeed") { (times: Double) in self.row.setSpeed(times) }

    Function("place") { () -> [String: Any]? in
      guard let place = self.row.place() else { return nil }
      return ["line": place.line, "seconds": place.seconds, "isDry": place.isDry]
    }

    OnDestroy { self.row.clear() }
  }
}

/// The row of pieces. Everything goes through one lock, because the app, the sound and iOS each have a thread.
private final class SoundRow {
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
  private lazy var format = AVAudioFormat(commonFormat: .pcmFormatFloat32, sampleRate: rate, channels: 1, interleaved: false)!
  private let engine = AVAudioEngine()
  private let node = AVAudioPlayerNode()
  private let speed = AVAudioUnitTimePitch()
  private let lock = NSRecursiveLock()
  private var isBuilt = false
  private var pieces: [Piece] = []
  private var end: AVAudioFramePosition = 0
  private var last: (line: Int, seconds: Double, isDry: Bool)?
  /// Goes up with each new row, so a late answer of an old piece doesn't count.
  private var number = 0
  private var observer: NSObjectProtocol?

  deinit {
    if let observer { NotificationCenter.default.removeObserver(observer) }
  }

  func clear() {
    lock.withLock {
      number += 1
      pieces = []
      end = 0
      last = nil
      if isBuilt { node.stop() }
    }
  }

  func setSpeed(_ times: Double) {
    lock.withLock { speed.rate = Float(min(max(times, 0.5), 3)) }
  }

  func add(line: Int, samples: Data, from: Double) throws {
    let count = samples.count / 2
    guard count > 0, let buffer = AVAudioPCMBuffer(pcmFormat: format, frameCapacity: AVAudioFrameCount(count)),
      let channel = buffer.floatChannelData?[0]
    else { return }
    buffer.frameLength = AVAudioFrameCount(count)
    samples.withUnsafeBytes { raw in
      for index in 0..<count {
        let sample = Int16(littleEndian: raw.loadUnaligned(fromByteOffset: index * 2, as: Int16.self))
        channel[index] = Float(sample) / 32_768
      }
    }

    try lock.withLock {
      try start()
      let mine = number
      let now = self.now() ?? 0
      // When the voice was slower than the ear, the row goes on a moment from now.
      let isLate = pieces.isEmpty || end < now
      if isLate { end = now + AVAudioFramePosition(rate * 0.03) }
      pieces.removeAll { $0.start + $0.count < now - AVAudioFramePosition(rate) }
      pieces.append(Piece(line: line, from: from, start: end, count: AVAudioFramePosition(count)))
      let time = isLate ? AVAudioTime(sampleTime: end, atRate: rate) : nil
      end += AVAudioFramePosition(count)
      node.scheduleBuffer(buffer, at: time, options: [], completionCallbackType: .dataPlayedBack) { [weak self] _ in
        // Never on this thread: iOS would wait for itself when the row is cleared meanwhile.
        DispatchQueue.global(qos: .userInitiated).async {
          guard let self, self.lock.withLock({ self.number == mine }) else { return }
          self.moved()
        }
      }
      if !node.isPlaying { node.play() }
    }
  }

  func place() -> (line: Int, seconds: Double, isDry: Bool)? {
    lock.withLock {
      guard let now = now(), let piece = pieces.last(where: { $0.start <= now }) else { return last }
      let into = min(Double(piece.count), Double(now - piece.start)) / rate
      last = (piece.line, piece.from + into, now >= end)
      return last
    }
  }

  /// Samples of the voice since the row started, whatever the speed.
  private func now() -> AVAudioFramePosition? {
    guard isBuilt, node.isPlaying, let time = node.lastRenderTime, time.isSampleTimeValid,
      let place = node.playerTime(forNodeTime: time), place.sampleTime >= 0
    else { return nil }
    return AVAudioFramePosition(Double(place.sampleTime) * rate / place.sampleRate)
  }

  private func start() throws {
    if !isBuilt {
      engine.attach(node)
      engine.attach(speed)
      engine.connect(node, to: speed, format: format)
      engine.connect(speed, to: engine.mainMixerNode, format: format)
      isBuilt = true
      // Other headphones or a call stop the engine. The app then starts again from the word it was at.
      observer = NotificationCenter.default.addObserver(
        forName: .AVAudioEngineConfigurationChange, object: engine, queue: nil
      ) { [weak self] _ in
        DispatchQueue.global(qos: .userInitiated).async { self?.lost() }
      }
    }
    if !engine.isRunning {
      // The sound that was in the engine is gone, so the row starts over.
      pieces = []
      end = 0
      node.stop()
      let session = AVAudioSession.sharedInstance()
      try session.setCategory(.playback, mode: .spokenAudio)
      try session.setActive(true)
      engine.prepare()
      try engine.start()
    }
  }
}
