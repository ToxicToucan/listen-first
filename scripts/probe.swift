import Foundation
import PDFKit
let document = PDFDocument(url: URL(fileURLWithPath: CommandLine.arguments[1]))!
for number in 0..<document.pageCount {
  let page = document.page(at: number)!
  let all = page.string! as NSString
  print("PAGE", number, "string", all.length, "characters", page.numberOfCharacters, "newlines", all.components(separatedBy: "\n").count - 1)
  var words: [NSRange] = []
  all.enumerateSubstrings(in: NSRange(location: 0, length: all.length), options: []) { _, _, _, _ in }
  let match = try! NSRegularExpression(pattern: "\\S+")
  words = match.matches(in: all as String, range: NSRange(location: 0, length: all.length)).map(\.range)
  var began = Date()
  var wrong = 0, text = 0, empty = 0
  for (at, range) in words.enumerated() {
    var a = CGRect.null
    for index in range.location..<(range.location + range.length) { a = a.union(page.characterBounds(at: index)) }
    let selection = page.selection(for: range)
    let b = selection?.bounds(for: page) ?? .null
    let word = all.substring(with: range)
    if selection?.string != word { text += 1 }
    if b.isEmpty { empty += 1 }
    if abs(a.midX - b.midX) > 2 || abs(a.midY - b.midY) > 3 { wrong += 1 }
    if at < 4 || (at > 60 && at < 66) || at > words.count - 3 { print(word, "|", selection?.string ?? "-", "| letters", a.integral, "| selection", b.integral) }
  }
  print("words", words.count, "that differ", wrong, "other text", text, "empty", empty, "seconds", Date().timeIntervalSince(began))
  began = Date()
  for (at, line) in page.selection(for: page.bounds(for: .cropBox))!.selectionsByLine().enumerated() where at < 8 {
    let range = line.range(at: 0, on: page)
    print("line", at, "ranges", line.numberOfTextRanges(on: page), range, line.string ?? "-", "| in the page:", all.substring(with: range), line.bounds(for: page).integral)
  }
}
