import AVFoundation
import ExpoModulesCore
import MediaPlayer

/// Puts Listen on the lock screen and passes on what the player taps there or on headphones.
public final class ListenControlsModule: Module {
  private var targets: [(command: MPRemoteCommand, target: Any)] = []
  private var observers: [NSObjectProtocol] = []
  /// iOS puts an app to sleep in the short gap between two sentences when nothing plays, so silence does.
  private var silence: AVAudioPlayer?
  /// Starting and stopping sound can take iOS long, so it never happens where the screen is drawn. `silence`
  /// is only used here.
  private let sound = DispatchQueue(label: "listen-controls", qos: .userInitiated)
  /// The lock screen shows it.
  private var isShown = false
  private var title = ""
  private var wantedObserver: NSObjectProtocol?
  private var skipSeconds = 5

  public func definition() -> ModuleDefinition {
    Name("ListenControls")

    Events("onCommand", "onWanted")

    // Shortcuts and the Action button leave what they want in the settings, because the app may still be starting.
    OnCreate {
      self.wantedObserver = NotificationCenter.default.addObserver(
        forName: Notification.Name("ListenWanted"), object: nil, queue: .main
      ) { [weak self] _ in self?.sendEvent("onWanted", [:]) }
    }

    /// What was asked for, once.
    Function("takeWanted") { () -> [String: String]? in
      let wanted = UserDefaults.standard.dictionary(forKey: "ListenWanted") as? [String: String]
      if wanted != nil { UserDefaults.standard.removeObject(forKey: "ListenWanted") }
      return wanted
    }

    AsyncFunction("playing") { (title: String, done: Double, all: Double, speed: Double) in
      self.isShown = true
      self.sound.async { self.holdSound() }
      self.listen()
      self.title = title
      self.show(done: done, all: all, speed: speed, isPlaying: true)
    }.runOnQueue(.main)

    AsyncFunction("moved") { (done: Double, all: Double, speed: Double) in
      guard self.isShown else { return }
      self.show(done: done, all: all, speed: speed, isPlaying: true)
    }.runOnQueue(.main)

    AsyncFunction("paused") { (title: String, done: Double, all: Double) in
      guard self.isShown else { return }
      self.sound.async { self.silence?.pause() }
      self.title = title
      self.show(done: done, all: all, speed: 1, isPlaying: false)
    }.runOnQueue(.main)

    AsyncFunction("setSkip") { (seconds: Int) in
      self.skipSeconds = seconds
      self.showSkip()
    }.runOnQueue(.main)

    AsyncFunction("stopped") {
      self.end()
    }.runOnQueue(.main)

    OnDestroy {
      if let observer = self.wantedObserver { NotificationCenter.default.removeObserver(observer) }
      DispatchQueue.main.async { self.end() }
    }
  }

  private func holdSound() {
    let session = AVAudioSession.sharedInstance()
    // Someone who taps Listen wants to hear it, so this also plays in silent mode, like an audiobook.
    try? session.setCategory(.playback, mode: .spokenAudio)
    try? session.setActive(true)
    if silence == nil {
      silence = try? AVAudioPlayer(data: Self.oneQuietSecond)
      silence?.numberOfLoops = -1
    }
    silence?.play()
  }

  /// The title, the time and the play button on the lock screen. The time is a guess, and a line of a book
  /// has no place to be dragged to, so the bar only shows how far it is.
  private func show(done: Double, all: Double, speed: Double, isPlaying: Bool) {
    let info = Bundle.main.infoDictionary
    MPNowPlayingInfoCenter.default().nowPlayingInfo = [
      MPMediaItemPropertyTitle: title,
      MPMediaItemPropertyArtist: (info?["CFBundleDisplayName"] ?? info?["CFBundleName"]) as? String ?? "",
      MPNowPlayingInfoPropertyMediaType: MPNowPlayingInfoMediaType.audio.rawValue,
      MPMediaItemPropertyPlaybackDuration: all,
      MPNowPlayingInfoPropertyElapsedPlaybackTime: min(done, all),
      MPNowPlayingInfoPropertyDefaultPlaybackRate: 1.0,
      MPNowPlayingInfoPropertyPlaybackRate: isPlaying ? speed : 0.0,
    ]
    MPNowPlayingInfoCenter.default().playbackState = isPlaying ? .playing : .paused
  }

  /// Asks iOS for the buttons of the lock screen and of headphones, and passes each tap on to the app.
  private func listen() {
    guard targets.isEmpty else { return }
    let center = MPRemoteCommandCenter.shared()
    let commands: [(MPRemoteCommand, String)] = [
      (center.playCommand, "play"),
      (center.pauseCommand, "pause"),
      (center.togglePlayPauseCommand, "toggle"),
      (center.stopCommand, "pause"),
      (center.skipForwardCommand, "forward"),
      (center.skipBackwardCommand, "back"),
    ]
    showSkip()
    // With these on, iOS can show them in place of the arrows.
    center.nextTrackCommand.isEnabled = false
    center.previousTrackCommand.isEnabled = false
    targets = commands.map { command, name in
      command.isEnabled = true
      return (command, command.addTarget { [weak self] _ in
        self?.send(name)
        return .success
      })
    }

    let notes = NotificationCenter.default
    observers = [
      notes.addObserver(
        forName: AVAudioSession.interruptionNotification, object: nil, queue: .main
      ) { [weak self] note in
        // A call or Siri. It stays paused afterwards, so nothing starts talking by surprise.
        let type = note.userInfo?[AVAudioSessionInterruptionTypeKey] as? UInt
        if type == AVAudioSession.InterruptionType.began.rawValue { self?.send("pause") }
      },
      notes.addObserver(
        forName: AVAudioSession.routeChangeNotification, object: nil, queue: .main
      ) { [weak self] note in
        // Headphones that are taken off must not hand over to the speaker.
        let reason = note.userInfo?[AVAudioSessionRouteChangeReasonKey] as? UInt
        if reason == AVAudioSession.RouteChangeReason.oldDeviceUnavailable.rawValue { self?.send("pause") }
      },
      notes.addObserver(
        forName: AVAudioSession.mediaServicesWereResetNotification, object: nil, queue: nil
      ) { [weak self] _ in
        // The part of iOS that makes sound started again, and the old silence is no good any more.
        self?.sound.async {
          guard let self, self.silence != nil else { return }
          self.silence = nil
          self.holdSound()
        }
      },
    ]
  }

  /// iOS draws the number in the arrows.
  private func showSkip() {
    let center = MPRemoteCommandCenter.shared()
    center.skipForwardCommand.preferredIntervals = [NSNumber(value: skipSeconds)]
    center.skipBackwardCommand.preferredIntervals = [NSNumber(value: skipSeconds)]
  }

  private func send(_ command: String) {
    sendEvent("onCommand", ["command": command])
  }

  /// Gives everything back, so other apps can play again.
  private func end() {
    guard isShown else { return }
    isShown = false
    targets.forEach { $0.command.removeTarget($0.target) }
    targets = []
    observers.forEach { NotificationCenter.default.removeObserver($0) }
    observers = []
    MPNowPlayingInfoCenter.default().nowPlayingInfo = nil
    MPNowPlayingInfoCenter.default().playbackState = .stopped
    sound.async {
      self.silence?.stop()
      self.silence = nil
      // Lets music that was playing go on. modules/stream-player does it, once its engine is off.
      NotificationCenter.default.post(name: Notification.Name("AlterVoxSoundEnds"), object: nil)
    }
  }

  /// A WAV file: 8,000 samples of 16 bits, all zero.
  private static let oneQuietSecond: Data = {
    func bytes<T: FixedWidthInteger>(_ value: T) -> Data { withUnsafeBytes(of: value.littleEndian) { Data($0) } }
    let size: UInt32 = 16_000
    var data = Data("RIFF".utf8)
    data += bytes(36 + size) + Data("WAVEfmt ".utf8) + bytes(UInt32(16)) + bytes(UInt16(1)) + bytes(UInt16(1))
    data += bytes(UInt32(8_000)) + bytes(size) + bytes(UInt16(2)) + bytes(UInt16(16))
    data += Data("data".utf8) + bytes(size) + Data(count: Int(size))
    return data
  }()
}
