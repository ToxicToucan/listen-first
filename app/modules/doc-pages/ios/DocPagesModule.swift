import ExpoModulesCore
import PDFKit
import UIKit
import Vision

/// Gives the pages of a PDF or a photo: a picture of each, and every word with its place on it. All of it
/// happens on the iPhone. Sizes are counted from the top left corner.
public final class DocPagesModule: Module {
  /// The PDF that was asked for last stays open, because its pages are asked for one after another.
  private var opened: (address: URL, document: PDFDocument)?

  public func definition() -> ModuleDefinition {
    Name("DocPages")

    AsyncFunction("count") { (file: URL) throws -> Int in
      try self.document(file).pageCount
    }

    /// `number` starts at 0. `picture` is where the picture goes.
    AsyncFunction("page") { (file: URL, number: Int, picture: URL) throws -> [String: Any] in
      guard let page = try self.document(file).page(at: number) else { throw PageProblem("That page isn't there.") }
      return try autoreleasepool { try Self.read(page, picture: picture) }
    }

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
    }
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

  private static func read(_ page: PDFPage, picture: URL) throws -> [String: Any] {
    let box = page.bounds(for: .cropBox)
    let isTurned = page.rotation % 180 != 0
    let size = isTurned ? CGSize(width: box.height, height: box.width) : box.size
    guard size.width > 0, size.height > 0 else { throw PageProblem("That page is empty.") }
    // Sharp enough for a page as wide as an open iPhone Duo, and a little closer.
    let scale = min(3, max(1, 1600 / size.width))
    let image = draw(size, scale: scale) { context in
      context.translateBy(x: 0, y: size.height)
      context.scaleBy(x: 1, y: -1)
      page.draw(with: .cropBox, to: context)
    }
    try image.jpegData(compressionQuality: 0.85)?.write(to: picture, options: .atomic)
    let rows = words(on: page, box: box, size: size)
    // A scan has no words of its own, so they are read off the picture.
    return answer(size, rows.isEmpty ? try look(at: image, size: size) : rows)
  }

  /// The words of a PDF, row by row.
  private static func words(on page: PDFPage, box: CGRect, size: CGSize) -> [[[String: Any]]] {
    guard let all = page.selection(for: box) else { return [] }
    let turn = page.transform(for: .cropBox)
    func place(_ rect: CGRect) -> CGRect {
      let turned = rect.applying(turn)
      return CGRect(x: turned.minX, y: size.height - turned.maxY, width: turned.width, height: turned.height)
    }
    let whole = CGRect(origin: .zero, size: size)
    return all.selectionsByLine().compactMap { line -> [[String: Any]]? in
      guard let text = line.string as NSString?, text.length > 0 else { return nil }
      // Where the row starts in the text of the page, so each letter can be asked for its place.
      let start = line.range(at: 0, on: page).location
      guard start != NSNotFound else { return nil }
      var found: [[String: Any]] = []
      var from = 0
      while from < text.length {
        let rest = NSRange(location: from, length: text.length - from)
        let first = text.rangeOfCharacter(from: CharacterSet.whitespacesAndNewlines.inverted, options: [], range: rest)
        guard first.location != NSNotFound else { break }
        let after = NSRange(location: first.location, length: text.length - first.location)
        let space = text.rangeOfCharacter(from: .whitespacesAndNewlines, options: [], range: after)
        let end = space.location == NSNotFound ? text.length : space.location
        var rect = CGRect.null
        for index in first.location..<end {
          let letter = page.characterBounds(at: start + index)
          if letter.width > 0, letter.height > 0 { rect = rect.union(letter) }
        }
        let shown = rect.isNull ? .null : place(rect).intersection(whole)
        if !shown.isNull, !shown.isEmpty {
          found.append(word(text.substring(with: NSRange(location: first.location, length: end - first.location)), shown))
        }
        from = end
      }
      return found.isEmpty ? nil : found
    }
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
