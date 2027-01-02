// Tries Apple's speech recognizer on a Mac with the code of the app: hearing <language> <file>...
import Foundation

let language = CommandLine.arguments[1]
func say(_ words: String) { FileHandle.standardError.write((words + "\n").data(using: .utf8)!) }
say("recognizer: \(await Hearing.name(language))")
say("state: \(await Hearing.state(language))")
for path in CommandLine.arguments.dropFirst(2) {
  let url = URL(fileURLWithPath: path)
  let kept = url.deletingPathExtension().appendingPathExtension("kept.m4a")
  do {
    let began = Date()
    let length = try await SoundFile.keep(url, as: kept, progress: { _ in })
    let half = Date()
    let words = try await Hearing.listen(to: kept, language: language, progress: { _ in })
    let took = Date().timeIntervalSince(half)
    let sound = try SoundFile.read(kept, from: 1, to: 2)
    let line: [String: Any] = [
      "file": url.lastPathComponent, "length": length, "keep": half.timeIntervalSince(began), "took": took,
      "read": sound.count, "words": words.map { [$0.text, $0.from, $0.to] },
    ]
    print(String(data: try JSONSerialization.data(withJSONObject: line), encoding: .utf8)!)
  } catch {
    say("\(path): \(error)")
    exit(1)
  }
}
