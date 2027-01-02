// Plays, pauses and jumps thousands of times as the app does, and says how long the app had to wait for the
// sound. Runs on a simulator without the app: see "Try the sound" in .github/workflows/iphone.yml.
import AVFoundation

setvbuf(stdout, nil, _IONBF, 0)
let seconds = Double(CommandLine.arguments.dropFirst().first ?? "60")!
let row = SoundRow()
let timing = NSLock()
var what = "nothing"
var since = ProcessInfo.processInfo.systemUptime
var slowest: [String: Double] = [:]
var counts: [String: Int] = [:]
var moves = 0
var losses = 0
row.moved = { timing.withLock { moves += 1 } }
row.lost = { timing.withLock { losses += 1 } }

func call<T>(_ name: String, _ work: () throws -> T) rethrows -> T {
  timing.withLock { (what, since) = (name, ProcessInfo.processInfo.systemUptime) }
  defer {
    timing.withLock {
      slowest[name] = max(slowest[name] ?? 0, ProcessInfo.processInfo.systemUptime - since)
      counts[name, default: 0] += 1
      what = "nothing"
    }
  }
  return try work()
}

func tell(_ end: String) {
  timing.withLock {
    for (name, longest) in slowest.sorted(by: { $0.key < $1.key }) {
      print("\(name): \(counts[name] ?? 0) times, at most \(Int(longest * 1000)) ms")
    }
    print("moved \(moves), lost \(losses)")
  }
  print(end)
}

/// Says so when one call never comes back, as the app would be frozen then.
Thread.detachNewThread {
  while true {
    Thread.sleep(forTimeInterval: 0.5)
    let (name, began) = timing.withLock { (what, since) }
    if name != "nothing", ProcessInfo.processInfo.systemUptime - began > 8 {
      tell("FROZEN in \(name)")
      exit(1)
    }
  }
}

NSSetUncaughtExceptionHandler { problem in
  let (name, began) = timing.withLock { (what, since) }
  print("in \(name) since \(Int((ProcessInfo.processInfo.systemUptime - began) * 1000)) ms")
  tell("CRASHED: \(problem.reason ?? "")")
}

func tone(_ length: Double) -> Data {
  var samples = [Int16](repeating: 0, count: Int(length * 24_000))
  for at in samples.indices { samples[at] = Int16(6000 * sin(Double(at) * 0.06)) }
  return samples.withUnsafeBytes { Data($0) }
}

Thread.detachNewThread {
  // First whether the place is right: two lines of a second and a half, looked at while they play.
  do {
    for at in 0..<5 { try call("add") { try row.add(line: 0, samples: tone(0.3), from: Double(at) * 0.3) } }
    var wasBack = false
    var before = -1.0
    let begun = ProcessInfo.processInfo.systemUptime
    var heardAt: Double?
    var dryAt: Double?
    while ProcessInfo.processInfo.systemUptime - begun < 5, dryAt == nil {
      if let place = call("place", { row.place() }) {
        let now = ProcessInfo.processInfo.systemUptime
        heardAt = heardAt ?? now - place.seconds
        if place.seconds < before - 0.001 { wasBack = true }
        before = place.seconds
        if place.isDry { dryAt = now }
      }
      Thread.sleep(forTimeInterval: 0.01)
    }
    let length = (dryAt ?? 0) - (heardAt ?? 0)
    print("1.5 s of sound in pieces of 0.3 from 0 took \(length) s, went back: \(wasBack)")
  } catch { print("could not start: \(error)") }

  // A text ends, other apps get the sound back, and the next text starts. How long until it is heard?
  for pause in [0.05, 0.5, 2, 5] {
    var longest = 0.0
    for _ in 0..<(pause > 1 ? 2 : 6) {
      call("clear") { row.clear() }
      #if JAM
      call("ends") { NotificationCenter.default.post(name: Notification.Name("AlterVoxSoundEnds"), object: nil) }
      #else
      call("ends") { try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation) }
      #endif
      Thread.sleep(forTimeInterval: pause)
      let begun = ProcessInfo.processInfo.systemUptime
      try? call("add") { try row.add(line: 3, samples: tone(0.6), from: 0) }
      while ProcessInfo.processInfo.systemUptime - begun < 12, (call("place") { row.place() }?.seconds ?? 0) < 0.05 {
        Thread.sleep(forTimeInterval: 0.01)
      }
      longest = max(longest, ProcessInfo.processInfo.systemUptime - begun - 0.05)
    }
    print("after an end and \(pause) s: heard after at most \(Int(longest * 1000)) ms")
  }
  // What iOS says after its sound system crashed. In the old player nobody listens for it.
  NotificationCenter.default.post(name: AVAudioSession.mediaServicesWereResetNotification, object: nil)
  Thread.sleep(forTimeInterval: 0.3)

  let end = ProcessInfo.processInfo.systemUptime + seconds
  var rounds = 0
  while ProcessInfo.processInfo.systemUptime < end {
    rounds += 1
    call("clear") { row.clear() }
    if rounds % 7 == 0 { call("setSpeed") { row.setSpeed([0.75, 1, 1.5, 2].randomElement()!) } }
    for line in 0..<Int.random(in: 1...6) {
      do { try call("add") { try row.add(line: line, samples: tone(Double.random(in: 0.02...0.4)), from: 0) } }
      catch { print("add: \(error)") }
    }
    // Now and then iOS gets another wish for the sound at the same time, as from the lock screen.
    if rounds % 5 == 0 {
      DispatchQueue.global().async {
        try? AVAudioSession.sharedInstance().setCategory(.playback, mode: .spokenAudio)
        try? AVAudioSession.sharedInstance().setActive(true)
      }
    }
    let until = ProcessInfo.processInfo.systemUptime + Double.random(in: 0...0.5)
    while ProcessInfo.processInfo.systemUptime < until {
      _ = call("place") { row.place() }
      Thread.sleep(forTimeInterval: 0.01)
    }
  }
  #if JAM
  // iOS that doesn't come back for a minute. The app must not wait, and sound has to come from a new engine.
  row.jam(60)
  let jammed = ProcessInfo.processInfo.systemUptime
  let lossesBefore = timing.withLock { losses }
  while timing.withLock({ losses }) == lossesBefore, ProcessInfo.processInfo.systemUptime - jammed < 20 {
    _ = call("place") { row.place() }
    Thread.sleep(forTimeInterval: 0.04)
  }
  print("stuck: a new engine after \(ProcessInfo.processInfo.systemUptime - jammed) s")
  call("clear") { row.clear() }
  for at in 0..<3 { try? call("add") { try row.add(line: 9, samples: tone(0.3), from: Double(at) * 0.3) } }
  Thread.sleep(forTimeInterval: 0.8)
  guard let place = call("place", { row.place() }), place.line == 9, place.seconds > 0.2 else {
    tell("SILENT after it was stuck")
    exit(1)
  }
  #endif
  tell("FINE, \(rounds) rounds")
  exit(0)
}
RunLoop.main.run()
