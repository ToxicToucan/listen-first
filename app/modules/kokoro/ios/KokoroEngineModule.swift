import ExpoModulesCore

struct VoiceProblem: LocalizedError {
  let errorDescription: String?
  init(_ words: String) { errorDescription = words }
}

/// Runs Kokoro on the iPhone. The app fetches and checks the files, and asks for one piece at a time. The work
/// has a queue of its own, because Expo runs the calls of all modules one after another.
public final class KokoroEngineModule: Module {
  private let queue = DispatchQueue(label: "kokoro", qos: .userInitiated)
  /// What is open, only touched on the queue. `Any`, because Kokoro itself needs iOS 18.
  private var open: (folder: URL, voice: Any)?

  public func definition() -> ModuleDefinition {
    Name("KokoroEngine")

    Function("isSupported") { () -> Bool in
      if #available(iOS 18.0, *) { return true }
      return false
    }

    Function("isInstalled") { (folder: URL) -> Bool in CompiledModels.areWhole(in: folder) }

    /// Right after the download, iOS makes the version for this phone. That takes the longest and is kept.
    AsyncFunction("prepare") { (folder: URL) throws in
      guard #available(iOS 18.0, *) else { throw VoiceProblem("This voice needs iOS 18.") }
      self.open = nil
      try autoreleasepool { try Kokoro.prepare(folder) }
    }.runOnQueue(queue)

    /// Opens it before the first line, so that one comes sooner.
    AsyncFunction("warm") { (folder: URL) throws in
      guard #available(iOS 18.0, *) else { return }
      _ = try self.voice(folder)
    }.runOnQueue(queue)

    /// How many steps there are, each step as 4 bytes, and then the sound with 2 bytes a sample.
    AsyncFunction("say") { (folder: URL, numbers: [Int], style: [Double]) throws -> Data in
      guard #available(iOS 18.0, *) else { throw VoiceProblem("This voice needs iOS 18.") }
      return try autoreleasepool {
        let (sound, steps) = try self.voice(folder).say(numbers.map(Int32.init), style: style.map { Float($0) })
        var answer = Data(capacity: 4 + steps.count * 4 + sound.count * 2)
        withUnsafeBytes(of: UInt32(steps.count).littleEndian) { answer.append(contentsOf: $0) }
        steps.map { Int32($0).littleEndian }.withUnsafeBytes { answer.append(contentsOf: $0) }
        sound.map { Int16(max(-1, min(1, $0)) * 32_767).littleEndian }.withUnsafeBytes { answer.append(contentsOf: $0) }
        return answer
      }
    }.runOnQueue(queue)

    AsyncFunction("rest") { self.open = nil }.runOnQueue(queue)
  }

  @available(iOS 18.0, *)
  private func voice(_ folder: URL) throws -> Kokoro {
    if let open, open.folder == folder, let voice = open.voice as? Kokoro { return voice }
    open = nil
    let voice = try Kokoro(folder)
    open = (folder, voice)
    return voice
  }
}
