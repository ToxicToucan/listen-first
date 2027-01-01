import CoreMedia
import ExpoModulesCore
import Speech
import SwiftUI
import Translation

/// Apple's translator. It works on the iPhone itself, once its languages were downloaded.
public final class TranslatorModule: Module {
  public func definition() -> ModuleDefinition {
    Name("Translator")

    /// `ready`, `download`, `never` for two languages it doesn't know, or `old` for an older iOS.
    AsyncFunction("state") { (from: String, to: String) async -> String in
      guard #available(iOS 26.4, *) else { return "old" }
      switch await LanguageAvailability().status(from: .init(identifier: from), to: .init(identifier: to)) {
      case .installed: return "ready"
      case .supported: return "download"
      default: return "never"
      }
    }

    /// iOS asks by itself whether the languages may be downloaded. True when they are there.
    AsyncFunction("download") { (from: String, to: String) async -> Bool in
      guard #available(iOS 26.4, *) else { return false }
      return await Downloader.run(from: .init(identifier: from), to: .init(identifier: to))
    }

    /// `words` are the places of the words, each as its start and end. Each gets a mark, and the marks that
    /// come back say which words a piece of the translation belongs to.
    AsyncFunction("translate") { (text: String, words: [[Int]], from: String, to: String) async throws -> [String: Any] in
      guard #available(iOS 26.4, *) else { throw TranslatorProblem("This needs a newer iOS.") }
      return try await Self.translate(text, words: words, from: from, to: to)
    }

    /// Words by themselves, for the line that goes word by word.
    AsyncFunction("single") { (words: [String], from: String, to: String) async throws -> [String] in
      guard #available(iOS 26.4, *) else { throw TranslatorProblem("This needs a newer iOS.") }
      let asked = words.enumerated().map { number, word in
        TranslationSession.Request(sourceText: word, clientIdentifier: String(number))
      }
      // A phone with Apple Intelligence can have only the models of the better one, and then the quick one fails.
      var problem: Error?
      for strategy in [TranslationSession.Strategy.lowLatency, .highFidelity] {
        let session = TranslationSession(
          installedSource: .init(identifier: from), target: .init(identifier: to), preferredStrategy: strategy)
        do {
          var found = words.map { _ in "" }
          for answer in try await session.translations(from: asked) {
            if let number = answer.clientIdentifier.flatMap(Int.init), found.indices.contains(number) {
              found[number] = answer.targetText
            }
          }
          return found
        } catch {
          problem = error
        }
      }
      throw problem ?? TranslatorProblem("Nothing came back.")
    }
  }

  @available(iOS 26.4, *)
  private static func translate(_ text: String, words: [[Int]], from: String, to: String) async throws -> [String: Any] {
    let marked = mark(text, words: words)
    // The better model first. Should it lose the marks, the quick one is asked, because the colors need them.
    var best: [String: Any]?
    var problem: Error?
    for strategy in [TranslationSession.Strategy.highFidelity, .lowLatency] {
      let session = TranslationSession(
        installedSource: .init(identifier: from), target: .init(identifier: to), preferredStrategy: strategy)
      do {
        let answer = try await session.translate(marked)
        let marks = answer.attributedTargetText.map(marks(in:)) ?? []
        let found: [String: Any] = ["text": answer.targetText, "marks": marks]
        if !marks.isEmpty { return found }
        best = best ?? found
      } catch {
        problem = error
      }
    }
    if let best { return best }
    throw problem ?? TranslatorProblem("Nothing came back.")
  }

  /// A mark is a time, because those are what Apple says it carries over. Word 3 is said from second 3 to 4.
  @available(iOS 26.4, *)
  private static func mark(_ text: String, words: [[Int]]) -> AttributedString {
    let whole = text as NSString
    var marked = AttributedString()
    var end = 0
    for (number, place) in words.enumerated() where place.count == 2 && place[0] >= end && place[1] <= whole.length {
      marked += AttributedString(whole.substring(with: NSRange(location: end, length: place[0] - end)))
      var word = AttributedString(whole.substring(with: NSRange(location: place[0], length: place[1] - place[0])))
      word[AttributeScopes.SpeechAttributes.TimeRangeAttribute.self] = CMTimeRange(
        start: CMTime(value: CMTimeValue(number), timescale: 1), duration: CMTime(value: 1, timescale: 1))
      marked += word
      end = place[1]
    }
    marked += AttributedString(whole.substring(from: end))
    return marked
  }

  @available(iOS 26.4, *)
  private static func marks(in text: AttributedString) -> [[String: Int]] {
    var at = 0
    var found: [[String: Int]] = []
    for run in text.runs {
      let length = String(text[run.range].characters).utf16.count
      defer { at += length }
      guard let time = run[AttributeScopes.SpeechAttributes.TimeRangeAttribute.self] else { continue }
      let first = Int(time.start.seconds.rounded())
      let last = max(first, Int(time.end.seconds.rounded()) - 1)
      found.append(["from": at, "to": at + length, "first": first, "last": last])
    }
    return found
  }
}

/// Only a view of SwiftUI may ask for a download, so one that can't be seen does it.
@available(iOS 26.4, *)
@MainActor
private enum Downloader {
  static func run(from: Locale.Language, to: Locale.Language) async -> Bool {
    let scene = UIApplication.shared.connectedScenes.compactMap { $0 as? UIWindowScene }
      .first { $0.activationState == .foregroundActive }
    guard var top = scene?.keyWindow?.rootViewController else { return false }
    while let next = top.presentedViewController { top = next }
    var host: UIViewController?
    let isThere = await withCheckedContinuation { (done: CheckedContinuation<Bool, Never>) in
      var isTold = false
      let asking = Asking(from: from, to: to) { isThere in
        guard !isTold else { return }
        isTold = true
        done.resume(returning: isThere)
      }
      let view = UIHostingController(rootView: asking)
      view.view.backgroundColor = .clear
      view.view.isUserInteractionEnabled = false
      view.view.frame = CGRect(x: 0, y: 0, width: 1, height: 1)
      top.addChild(view)
      top.view.addSubview(view.view)
      view.didMove(toParent: top)
      host = view
    }
    host?.willMove(toParent: nil)
    host?.view.removeFromSuperview()
    host?.removeFromParent()
    return isThere
  }

  private struct Asking: View {
    let from: Locale.Language
    let to: Locale.Language
    let tell: @MainActor (Bool) -> Void

    var body: some View {
      Color.clear.translationTask(source: from, target: to) { session in
        do {
          try await session.prepareTranslation()
          tell(true)
        } catch {
          tell(false)
        }
      }
    }
  }
}

private struct TranslatorProblem: LocalizedError {
  let errorDescription: String?
  init(_ words: String) { errorDescription = words }
}
