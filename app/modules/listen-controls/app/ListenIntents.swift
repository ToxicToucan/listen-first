import AppIntents
import Foundation

// What Shortcuts, the Action button and Siri can start. Xcode only finds these in the app itself, so
// plugins/with-listen-intents.js puts this file there. Each one leaves a note for the app and opens it.

@available(iOS 16.0, *)
private func leave(_ what: String, text: String? = nil) {
  // The same names as in ListenControlsModule.swift, which is a part of its own.
  UserDefaults.standard.set(["what": what, "text": text ?? ""], forKey: "ListenWanted")
  NotificationCenter.default.post(name: Notification.Name("ListenWanted"), object: nil)
}

@available(iOS 16.0, *)
struct GoOnIntent: AppIntent {
  static let title: LocalizedStringResource = "Go On Listening"
  static let description = IntentDescription("Reads on where you stopped last.")
  static let openAppWhenRun = true

  @MainActor
  func perform() async throws -> some IntentResult {
    leave("go-on")
    return .result()
  }
}

@available(iOS 16.0, *)
struct ReadCopiedIntent: AppIntent {
  static let title: LocalizedStringResource = "Read What I Copied"
  static let description = IntentDescription("Reads the text or the link you copied last.")
  static let openAppWhenRun = true

  @MainActor
  func perform() async throws -> some IntentResult {
    leave("copied")
    return .result()
  }
}

@available(iOS 16.0, *)
struct ReadTextIntent: AppIntent {
  static let title: LocalizedStringResource = "Read Text Aloud"
  static let description = IntentDescription("Reads a text or a link that another step of a shortcut gives it.")
  static let openAppWhenRun = true

  @Parameter(title: "Text")
  var text: String

  static var parameterSummary: some ParameterSummary {
    Summary("Read \(\.$text) aloud")
  }

  @MainActor
  func perform() async throws -> some IntentResult {
    leave("text", text: text)
    return .result()
  }
}

@available(iOS 16.0, *)
struct ListenShortcuts: AppShortcutsProvider {
  static var appShortcuts: [AppShortcut] {
    AppShortcut(
      intent: GoOnIntent(),
      phrases: ["Go on listening in \(.applicationName)", "Go on with \(.applicationName)"],
      shortTitle: "Go on listening",
      systemImageName: "play.fill"
    )
    AppShortcut(
      intent: ReadCopiedIntent(),
      phrases: ["Read what I copied with \(.applicationName)"],
      shortTitle: "Read what I copied",
      systemImageName: "doc.on.clipboard"
    )
  }
}
