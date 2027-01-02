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

  private static func transcriber(_ language: String) async -> SpeechTranscriber? {
    guard SpeechTranscriber.isAvailable,
      let locale = await SpeechTranscriber.supportedLocale(equivalentTo: Locale(identifier: language))
    else { return nil }
    return SpeechTranscriber(
      locale: locale, transcriptionOptions: [], reportingOptions: [], attributeOptions: [.audioTimeRange])
  }

  /// `ready`, `download`, or `never` for an iPhone or a language that can't.
  static func state(_ language: String) async -> String {
    guard let transcriber = await transcriber(language) else { return "never" }
    switch await AssetInventory.status(forModules: [transcriber]) {
    case .installed: return "ready"
    case .unsupported: return "never"
    default: return "download"
    }
  }

  static func listen(to url: URL, language: String, progress: @escaping (Double) -> Void) async throws -> [Word] {
    guard let transcriber = await transcriber(language) else {
      throw AudioProblem("This iPhone can’t write down speech by itself.")
    }
    if let request = try await AssetInventory.assetInstallationRequest(supporting: [transcriber]) {
      try await request.downloadAndInstall()
    }
    let file = try AVAudioFile(forReading: url)
    let length = Double(file.length) / file.processingFormat.sampleRate
    let analyzer = SpeechAnalyzer(modules: [transcriber])
    let reading = Task {
      var words: [Word] = []
      for try await result in transcriber.results where result.isFinal {
        words += Self.words(in: result.text)
        if length > 0 { progress(min(1, result.range.end.seconds / length)) }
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
