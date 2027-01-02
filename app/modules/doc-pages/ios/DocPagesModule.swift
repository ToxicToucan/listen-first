import ExpoModulesCore
import PDFKit
import UIKit
import Vision

/// Gives the pages of a PDF or a photo: a picture of each, and every word with its place on it. All of it
/// happens on the iPhone. Sizes are counted from the top left corner.
public final class DocPagesModule: Module {
  /// The PDF that was asked for last stays open, because its pages are asked for one after another.
  private var opened: (address: URL, document: PDFDocument)?

  /// Reading a photo can take seconds. On the queue that all modules share, a tap on Pause would wait for it.
  private let work = DispatchQueue(label: "doc-pages", qos: .userInitiated)

  public func definition() -> ModuleDefinition {
    Name("DocPages")

    AsyncFunction("count") { (file: URL) throws -> Int in
      try self.document(file).pageCount
    }.runOnQueue(work)

    /// The words of a page. `number` starts at 0.
    AsyncFunction("page") { (file: URL, number: Int) throws -> [String: Any] in
      guard let page = try self.document(file).page(at: number) else { throw PageProblem("That page isn't there.") }
      return try autoreleasepool { try Self.read(page) }
    }.runOnQueue(work)

    /// The picture of a page, for when it is looked at. A long book would fill the iPhone with them.
    AsyncFunction("draw") { (file: URL, number: Int, picture: URL) throws in
      guard let page = try self.document(file).page(at: number) else { throw PageProblem("That page isn't there.") }
      try autoreleasepool {
        let (_, size) = try Self.sizes(of: page)
        try Self.draw(page, size: size).jpegData(compressionQuality: 0.85)?.write(to: picture, options: .atomic)
      }
    }.runOnQueue(work)

    AsyncFunction("photo") { (file: URL, picture: URL) throws -> [String: Any] in
      guard let image = UIImage(contentsOfFile: file.path) else { throw PageProblem("That picture can't be opened.") }
      return try autoreleasepool {
        let scale = min(1, 2400 / max(image.size.width, image.size.height))
        let size = CGSize(width: (image.size.width * scale).rounded(), height: (image.size.height * scale).rounded())
        // Drawing it also turns it the right way up.
        let upright = Self.draw(size) { _ in image.draw(in: CGRect(origin: .zero, size: size)) }
        try upright.jpegData(compressionQuality: 0.85)?.write(to: picture, options: .atomic)
        return Self.answer(size, try Self.look(at: upright, size: size))
      }
    }.runOnQueue(work)
  }

  private func document(_ file: URL) throws -> PDFDocument {
    if let opened, opened.address == file { return opened.document }
    guard let document = PDFDocument(url: file) else { throw PageProblem("That PDF can't be opened.") }
    guard !document.isLocked else { throw PageProblem("That PDF has a password.") }
    opened = (file, document)
    return document
  }

  private static func answer(_ size: CGSize, _ rows: [[[String: Any]]]) -> [String: Any] {
    ["width": size.width, "height": size.height, "rows": rows]
  }

  private static func draw(_ size: CGSize, scale: CGFloat = 1, _ paint: (CGContext) -> Void) -> UIImage {
    let format = UIGraphicsImageRendererFormat()
    format.scale = scale
    format.opaque = true
    return UIGraphicsImageRenderer(size: size, format: format).image { context in
      UIColor.white.setFill()
      context.fill(CGRect(origin: .zero, size: size))
      paint(context.cgContext)
    }
  }

  private static func sizes(of page: PDFPage) throws -> (box: CGRect, size: CGSize) {
    let box = page.bounds(for: .cropBox)
    let isTurned = page.rotation % 180 != 0
    let size = isTurned ? CGSize(width: box.height, height: box.width) : box.size
    guard size.width > 0, size.height > 0 else { throw PageProblem("That page is empty.") }
    return (box, size)
  }

  private static func draw(_ page: PDFPage, size: CGSize) -> UIImage {
    // Sharp enough for a page as wide as an open iPhone Duo, and a little closer.
    let scale = min(3, max(1, 1600 / size.width))
    return draw(size, scale: scale) { context in
      context.translateBy(x: 0, y: size.height)
      context.scaleBy(x: 1, y: -1)
      page.draw(with: .cropBox, to: context)
    }
  }

  private static func read(_ page: PDFPage) throws -> [String: Any] {
    let (box, size) = try sizes(of: page)
    let rows = words(on: page, box: box, size: size)
    let own = letters(in: rows)
    // A scan has no words of its own, so they are read off the picture. Some only have the line that a library
    // put above it, and in some files the words come out as signs that mean nothing.
    guard own.count < 200 || own.strange * 5 > own.count else { return answer(size, rows) }
    guard rows.isEmpty || own.strange * 5 > own.count || hasLargePicture(page) else { return answer(size, rows) }
    let seen = try look(at: draw(page, size: size), size: size)
    let isBetter = own.strange * 5 > own.count ? !seen.isEmpty : letters(in: seen).count > own.count * 2
    return answer(size, isBetter ? seen : rows)
  }

  /// How many letters were found, and how many of them stand for nothing outside of their own file.
  private static func letters(in rows: [[[String: Any]]]) -> (count: Int, strange: Int) {
    var (count, strange) = (0, 0)
    for case let text as String in rows.joined().map({ $0["text"] }) {
      for letter in text.unicodeScalars {
        count += 1
        if letter.value < 32 || letter.value == 0xFFFD || letter.properties.generalCategory == .privateUse { strange += 1 }
      }
    }
    return (count, strange)
  }

  /// True when a picture as large as a scanned page is on it.
  private static func hasLargePicture(_ page: PDFPage) -> Bool {
    var holder = page.pageRef?.dictionary
    // A page can have its pictures listed in what it belongs to.
    for _ in 0..<8 {
      guard let found = holder else { return false }
      var resources: CGPDFDictionaryRef?
      var pictures: CGPDFDictionaryRef?
      if CGPDFDictionaryGetDictionary(found, "Resources", &resources), let resources {
        guard CGPDFDictionaryGetDictionary(resources, "XObject", &pictures), let pictures else { return false }
        var isLarge = false
        CGPDFDictionaryApplyBlock(pictures, { _, object, _ in
          var stream: CGPDFStreamRef?
          var kind: UnsafePointer<CChar>?
          var (width, height): (CGPDFInteger, CGPDFInteger) = (0, 0)
          guard CGPDFObjectGetValue(object, .stream, &stream), let stream,
            let about = CGPDFStreamGetDictionary(stream),
            CGPDFDictionaryGetName(about, "Subtype", &kind), let kind, String(cString: kind) == "Image",
            CGPDFDictionaryGetInteger(about, "Width", &width), CGPDFDictionaryGetInteger(about, "Height", &height)
          else { return true }
          isLarge = width * height > 500_000
          return !isLarge
        }, nil)
        return isLarge
      }
      var parent: CGPDFDictionaryRef?
      holder = CGPDFDictionaryGetDictionary(found, "Parent", &parent) ? parent : nil
    }
    return false
  }

  /// The words of a PDF, row by row. Each word is asked for its place as a selection. `characterBounds` counts
  /// letters another way than the text of the page does, so it would be a few more letters off with every row.
  private static func words(on page: PDFPage, box: CGRect, size: CGSize) -> [[[String: Any]]] {
    guard let text = page.string as NSString?, text.length > 0 else { return [] }
    let turn = page.transform(for: .cropBox)
    let whole = CGRect(origin: .zero, size: size)
    var rows: [[[String: Any]]] = []
    var last = CGRect.null
    var from = 0
    while from < text.length {
      let rest = NSRange(location: from, length: text.length - from)
      let first = text.rangeOfCharacter(from: CharacterSet.whitespacesAndNewlines.inverted, options: [], range: rest)
      guard first.location != NSNotFound else { break }
      let after = NSRange(location: first.location, length: text.length - first.location)
      let space = text.rangeOfCharacter(from: .whitespacesAndNewlines, options: [], range: after)
      let end = space.location == NSNotFound ? text.length : space.location
      from = end
      let range = NSRange(location: first.location, length: end - first.location)
      guard let bounds = page.selection(for: range)?.bounds(for: page), !bounds.isEmpty else { continue }
      let turned = bounds.applying(turn)
      let place = CGRect(x: turned.minX, y: size.height - turned.maxY, width: turned.width, height: turned.height)
        .intersection(whole)
      guard !place.isNull, !place.isEmpty else { continue }
      // The same row goes on while the next word stands beside the last one.
      let beside = min(last.maxY, place.maxY) - max(last.minY, place.minY)
      let isSameRow = !last.isNull && beside > min(last.height, place.height) / 2 && place.minX >= last.maxX - 2
      if isSameRow {
        rows[rows.count - 1].append(word(text.substring(with: range), place))
      } else {
        rows.append([word(text.substring(with: range), place)])
      }
      last = place
    }
    return rows
  }

  private static func word(_ text: String, _ box: CGRect) -> [String: Any] {
    ["text": text, "x": box.minX, "y": box.minY, "w": box.width, "h": box.height]
  }

  /// The words on a picture, found by Apple's Vision on the iPhone itself.
  private static func look(at image: UIImage, size: CGSize) throws -> [[[String: Any]]] {
    guard let picture = image.cgImage else { return [] }
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    request.automaticallyDetectsLanguage = true
    try VNImageRequestHandler(cgImage: picture).perform([request])
    return (request.results ?? []).compactMap { row -> [[String: Any]]? in
      guard let best = row.topCandidates(1).first else { return nil }
      var found: [[String: Any]] = []
      for part in best.string.split(whereSeparator: \.isWhitespace) {
        // Vision counts from the bottom, and from 0 to 1.
        let box = (try? best.boundingBox(for: part.startIndex..<part.endIndex))??.boundingBox ?? row.boundingBox
        let place = CGRect(
          x: box.minX * size.width, y: (1 - box.maxY) * size.height,
          width: box.width * size.width, height: box.height * size.height)
        found.append(word(String(part), place))
      }
      return found.isEmpty ? nil : found
    }
  }
}

private struct PageProblem: LocalizedError {
  let errorDescription: String?
  init(_ words: String) { errorDescription = words }
}
