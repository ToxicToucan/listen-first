import ExpoModulesCore

/// Plays sound while it is still being made. Every piece starts at the exact end of the one before, and it can
/// always say which line is heard and how far into it, so a word lights up as it is said.
public final class StreamPlayerModule: Module {
  private let row = SoundRow()

  public func definition() -> ModuleDefinition {
    Name("StreamPlayer")

    Events("onMoved", "onLost")

    OnCreate {
      self.row.moved = { [weak self] in self?.sendEvent("onMoved") }
      self.row.lost = { [weak self] in self?.sendEvent("onLost") }
    }

    Function("clear") { self.row.clear() }

    Function("add") { (line: Int, samples: Uint8Array, from: Double) in
      let data = Data(bytes: samples.rawPointer, count: samples.byteLength)
      self.row.add(line: line, samples: data, from: from)
    }

    Function("setSpeed") { (times: Double) in self.row.setSpeed(times) }

    Function("place") { () -> [String: Any]? in
      guard let place = self.row.place() else { return nil }
      return ["line": place.line, "seconds": place.seconds, "isDry": place.isDry]
    }

    OnDestroy { self.row.clear() }
  }
}
