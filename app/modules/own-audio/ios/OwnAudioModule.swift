import AVFoundation
import ExpoModulesCore

/// Recordings of the owner: kept, played in parts, and written down. All of it happens on the iPhone.
public final class OwnAudioModule: Module {
  /// Reading sound from a file takes a few milliseconds, which the queue that all modules share shouldn't wait for.
  private let work = DispatchQueue(label: "own-audio", qos: .userInitiated)
  private let lock = NSLock()
  private let microphone = Microphone()
  private var hearing: Task<[[Any]], Error>?

  public func definition() -> ModuleDefinition {
    Name("OwnAudio")

    Events("onPart")

    AsyncFunction("keep") { (file: URL, to: URL) async throws -> Double in
      try await SoundFile.keep(file, as: to, progress: self.teller())
    }

    AsyncFunction("read") { (file: URL, from: Double, to: Double) throws -> Data in
      try SoundFile.read(file, from: from, to: to)
    }.runOnQueue(work)

    AsyncFunction("hearing") { (language: String) async -> String in
      guard #available(iOS 26.0, *) else { return "never" }
      return await Hearing.state(language)
    }

    /// The words, each with its start and end in seconds.
    AsyncFunction("hear") { (file: URL, language: String) async throws -> [[Any]] in
      guard #available(iOS 26.0, *) else { throw AudioProblem("This needs a newer iOS.") }
      let tell = self.teller()
      let task = Task {
        try await Hearing.listen(to: file, language: language, progress: tell).map { [$0.text, $0.from, $0.to] as [Any] }
      }
      self.lock.withLock { self.hearing = task }
      return try await task.value
    }

    /// False when the owner doesn't allow the microphone.
    AsyncFunction("record") { (to: URL) async throws -> Bool in
      guard await Microphone.isAllowed() else { return false }
      try self.work.sync { try self.microphone.start(to: to) }
      return true
    }

    AsyncFunction("endRecord") { self.microphone.stop() }.runOnQueue(work)

    OnAppEntersBackground { self.work.async { self.microphone.stop() } }

    OnDestroy { self.work.async { self.microphone.stop() } }

    Function("stop") { self.lock.withLock { self.hearing }?.cancel() }
  }

  /// Tells how far it is, but not for every bit of it.
  private func teller() -> (Double) -> Void {
    var last = -1.0
    return { [weak self] share in
      guard share - last >= 0.01 || share >= 1 else { return }
      last = share
      self?.sendEvent("onPart", ["share": share])
    }
  }
}
