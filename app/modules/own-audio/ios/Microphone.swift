import AVFoundation

/// Records one sentence. The microphone is on from `start` to `stop` and at no other time.
final class Microphone {
  /// Nobody says a sentence for longer. It stops by itself then, also when the app forgets it.
  private static let longest = 60.0
  private var recorder: AVAudioRecorder?

  static func isAllowed() async -> Bool {
    await withCheckedContinuation { done in
      AVAudioSession.sharedInstance().requestRecordPermission { done.resume(returning: $0) }
    }
  }

  func start(to url: URL) throws {
    stop()
    // From stream-player: its engine is off after this, because it can't play on while the sound is set up anew.
    NotificationCenter.default.post(name: Notification.Name("AlterVoxSoundEnds"), object: nil)
    let session = AVAudioSession.sharedInstance()
    try session.setCategory(.playAndRecord, mode: .default, options: [.defaultToSpeaker, .allowBluetoothA2DP])
    try session.setActive(true)
    let recorder = try AVAudioRecorder(
      url: url,
      settings: [
        AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: SoundFile.rate, AVNumberOfChannelsKey: 1,
        AVEncoderBitRateKey: 64_000,
      ])
    guard recorder.record(forDuration: Self.longest) else {
      giveBack()
      throw AudioProblem("The microphone didn’t start.")
    }
    self.recorder = recorder
  }

  func stop() {
    guard let recorder else { return }
    recorder.stop()
    self.recorder = nil
    giveBack()
  }

  /// Everything after it plays as before, and the orange dot goes out.
  private func giveBack() {
    let session = AVAudioSession.sharedInstance()
    try? session.setActive(false, options: .notifyOthersOnDeactivation)
    try? session.setCategory(.playback, mode: .spokenAudio)
  }
}
