import AVFoundation
import Speech

/// Writes down what is said in a recording, with the time of each word. Apple's own model does it on the iPhone,
/// without internet, once its language was downloaded.
@available(iOS 26.0, macOS 26.0, *)
enum Hearing {
  struct Word: Codable {
    let text: String
    let from: Double
    let to: Double
  }

  /// Apple has two. The newer one is made for long recordings. The one behind dictation is the next best, for an
  /// iPhone or a language without the newer one.
  private enum Recognizer {
    case long(SpeechTranscriber)
    case dictation(DictationTranscriber)

    var module: any SpeechModule {
      switch self {
      case .long(let it): return it
      case .dictation(let it): return it
      }
    }

    /// What was understood, piece by piece, each with the second it ends at.
    func read(_ take: (AttributedString, Double) -> Void) async throws {
      switch self {
      case .long(let it):
        for try await result in it.results where result.isFinal { take(result.text, result.range.end.seconds) }
      case .dictation(let it):
        for try await result in it.results where result.isFinal { take(result.text, result.range.end.seconds) }
      }
    }
  }

  private static func recognizer(_ language: String) async -> Recognizer? {
    let asked = Locale(identifier: language)
    if SpeechTranscriber.isAvailable, let locale = await SpeechTranscriber.supportedLocale(equivalentTo: asked) {
      return .long(
        SpeechTranscriber(
          locale: locale, transcriptionOptions: [], reportingOptions: [], attributeOptions: [.audioTimeRange]))
    }
    if let locale = await DictationTranscriber.supportedLocale(equivalentTo: asked) {
      return .dictation(
        DictationTranscriber(
          locale: locale, contentHints: [], transcriptionOptions: [.punctuation], reportingOptions: [],
          attributeOptions: [.audioTimeRange]))
    }
    return nil
  }

  /// Which one it is, for a test on a Mac.
  static func name(_ language: String) async -> String {
    switch await recognizer(language) {
    case .long: return "the one for long recordings"
    case .dictation: return "the one for dictation"
    case nil: return "none"
    }
  }

  /// `ready`, `download`, or `never` for an iPhone or a language that can't.
  static func state(_ language: String) async -> String {
    guard let recognizer = await recognizer(language) else { return "never" }
    switch await AssetInventory.status(forModules: [recognizer.module]) {
    case .installed: return "ready"
    case .unsupported: return "never"
    default: return "download"
    }
  }

  static func listen(to url: URL, language: String, progress: @escaping (Double) -> Void) async throws -> [Word] {
    guard let recognizer = await recognizer(language) else {
      throw AudioProblem("This iPhone can’t write down speech by itself.")
    }
    if let request = try await AssetInventory.assetInstallationRequest(supporting: [recognizer.module]) {
      try await request.downloadAndInstall()
    }
    let file = try AVAudioFile(forReading: url)
    let length = Double(file.length) / file.processingFormat.sampleRate
    let analyzer = SpeechAnalyzer(modules: [recognizer.module])
    let reading = Task {
      var words: [Word] = []
      try await recognizer.read { text, end in
        words += Self.words(in: text)
        if length > 0 { progress(min(1, end / length)) }
      }
      return words
    }
    return try await withTaskCancellationHandler {
      do {
        if let end = try await analyzer.analyzeSequence(from: file) {
          try await analyzer.finalizeAndFinish(through: end)
        } else {
          await analyzer.cancelAndFinishNow()
        }
      } catch {
        reading.cancel()
        throw error
      }
      return try await reading.value
    } onCancel: {
      reading.cancel()
      Task { await analyzer.cancelAndFinishNow() }
    }
  }

  /// A piece with one time can be a part of a word or more than one, and the spaces say where words end.
  private static func words(in text: AttributedString) -> [Word] {
    var words: [Word] = []
    var (open, from, to) = ("", 0.0, 0.0)
    func close() {
      if !open.isEmpty { words.append(Word(text: open, from: from, to: to)) }
      open = ""
    }
    for run in text.runs {
      let range = run.audioTimeRange
      let letters = Array(text[run.range].characters)
      for (at, letter) in letters.enumerated() {
        if letter.isWhitespace {
          close()
          continue
        }
        if let range {
          let part = { (share: Int) in range.start.seconds + range.duration.seconds * Double(share) / Double(letters.count) }
          if open.isEmpty { from = part(at) }
          to = part(at + 1)
        } else if open.isEmpty {
          // Without a time of its own it starts where the last one ended.
          from = to
        }
        open.append(letter)
      }
    }
    close()
    return words
  }
}
