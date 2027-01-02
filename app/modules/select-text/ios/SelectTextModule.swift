import ExpoModulesCore
import UIKit

/// A paragraph that lies over the one of the app while something in it is selected, with the iPhone's own handles
/// and menu. The app says how its own looks, so nothing moves.
public final class SelectTextModule: Module {
  public func definition() -> ModuleDefinition {
    Name("SelectText")

    View(SelectText.self) {
      Events("onSelect")
      Prop("text") { (view: SelectText, text: String) in view.text = text }
      Prop("font") { (view: SelectText, font: String) in view.font = font }
      Prop("size") { (view: SelectText, size: Double) in view.size = size }
      Prop("lineHeight") { (view: SelectText, height: Double) in view.lineHeight = height }
      Prop("color") { (view: SelectText, color: UIColor) in view.color = color }
      Prop("tint") { (view: SelectText, color: UIColor) in view.words.tintColor = color }
      Prop("start") { (view: SelectText, start: Int) in view.start = start }
      Prop("end") { (view: SelectText, end: Int) in view.end = end }
      OnViewDidUpdateProps { view in view.show() }
    }
  }
}

final class SelectText: ExpoView, UITextViewDelegate {
  var text = ""
  var font = ""
  var size = 17.0
  var lineHeight = 27.0
  var color = UIColor.label
  var start = 0
  var end = 0
  let words: UITextView
  private let onSelect = EventDispatcher()
  private var isFirst = true

  required init(appContext: AppContext? = nil) {
    // The older way to set text, because the app's own paragraphs use it, and both have to break rows alike.
    let storage = NSTextStorage()
    let layout = NSLayoutManager()
    let container = NSTextContainer(size: CGSize(width: 0, height: CGFloat.greatestFiniteMagnitude))
    container.widthTracksTextView = true
    container.lineFragmentPadding = 0
    layout.addTextContainer(container)
    storage.addLayoutManager(layout)
    words = UITextView(frame: .zero, textContainer: container)
    super.init(appContext: appContext)
    words.isEditable = false
    words.isScrollEnabled = false
    words.textContainerInset = .zero
    words.backgroundColor = .clear
    words.delegate = self
    addSubview(words)
  }

  override func layoutSubviews() {
    super.layoutSubviews()
    words.frame = bounds
    if isFirst, window != nil, bounds.width > 0, !words.text.isEmpty {
      isFirst = false
      DispatchQueue.main.async { [weak self] in self?.begin() }
    }
  }

  func show() {
    let face = UIFont(name: font, size: size) ?? .monospacedSystemFont(ofSize: size, weight: .regular)
    let rows = NSMutableParagraphStyle()
    rows.minimumLineHeight = lineHeight
    rows.maximumLineHeight = lineHeight
    let selected = words.selectedRange
    words.attributedText = NSAttributedString(
      string: text,
      attributes: [
        .font: face, .foregroundColor: color, .paragraphStyle: rows,
        .baselineOffset: max(0, (lineHeight - face.lineHeight) / 2),
      ])
    if !isFirst { words.selectedRange = selected }
    setNeedsLayout()
  }

  private func begin() {
    let length = (words.text as NSString).length
    let from = min(max(0, start), length)
    words.becomeFirstResponder()
    words.selectedRange = NSRange(location: from, length: min(max(end, from), length) - from)
    guard let first = words.selectedTextRange else { return }
    let place = words.firstRect(for: first)
    if !place.isNull, !place.isInfinite { UIMenuController.shared.showMenu(from: words, rect: place) }
  }

  func textViewDidChangeSelection(_ view: UITextView) {
    guard !isFirst else { return }
    let range = view.selectedRange
    onSelect(["from": range.location, "to": range.location + range.length])
  }
}
