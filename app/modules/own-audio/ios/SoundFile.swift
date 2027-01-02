import AVFoundation

struct AudioProblem: LocalizedError {
  let errorDescription: String?
  init(_ words: String) { errorDescription = words }
}

/// A recording as the app keeps it: one kind of file, whatever it came as. Some podcasts are in a format where a
/// jump lands a little off, and then the light would be on the wrong word.
enum SoundFile {
  static let rate = 24_000.0

  /// Takes the sound out of a file, also out of a video. Returns its length in seconds.
  static func keep(_ from: URL, as to: URL, progress: @escaping (Double) -> Void) async throws -> Double {
    let asset = AVURLAsset(url: from)
    guard let track = try await asset.loadTracks(withMediaType: .audio).first else {
      throw AudioProblem("There is no sound in that file.")
    }
    let length = try await asset.load(.duration).seconds
    let reader = try AVAssetReader(asset: asset)
    let output = AVAssetReaderTrackOutput(
      track: track,
      outputSettings: [
        AVFormatIDKey: kAudioFormatLinearPCM, AVSampleRateKey: rate, AVNumberOfChannelsKey: 1,
        AVLinearPCMBitDepthKey: 32, AVLinearPCMIsFloatKey: true, AVLinearPCMIsNonInterleaved: false,
        AVLinearPCMIsBigEndianKey: false,
      ])
    output.alwaysCopiesSampleData = false
    reader.add(output)
    guard reader.startReading() else { throw reader.error ?? AudioProblem("That file can’t be played.") }

    let half = to.deletingPathExtension().appendingPathExtension("half.m4a")
    try? FileManager.default.removeItem(at: half)
    defer { try? FileManager.default.removeItem(at: half) }
    var samples: AVAudioFramePosition = 0
    do {
      // It is only whole once this is let go.
      let file = try AVAudioFile(
        forWriting: half,
        settings: [
          AVFormatIDKey: kAudioFormatMPEG4AAC, AVSampleRateKey: rate, AVNumberOfChannelsKey: 1,
          AVEncoderBitRateKey: 64_000,
        ])
      while let part = output.copyNextSampleBuffer() {
        try Task.checkCancellation()
        let count = CMSampleBufferGetNumSamples(part)
        guard count > 0, let block = CMSampleBufferGetDataBuffer(part),
          let buffer = AVAudioPCMBuffer(pcmFormat: file.processingFormat, frameCapacity: AVAudioFrameCount(count)),
          let channel = buffer.floatChannelData?[0]
        else { continue }
        buffer.frameLength = AVAudioFrameCount(count)
        CMBlockBufferCopyDataBytes(
          block, atOffset: 0, dataLength: min(CMBlockBufferGetDataLength(block), count * 4), destination: channel)
        try file.write(from: buffer)
        samples += AVAudioFramePosition(count)
        if length > 0 { progress(min(1, Double(samples) / rate / length)) }
      }
    }
    if reader.status == .failed { throw reader.error ?? AudioProblem("That file can’t be played.") }
    guard samples > 0 else { throw AudioProblem("There is no sound in that file.") }
    try? FileManager.default.removeItem(at: to)
    try FileManager.default.moveItem(at: half, to: to)
    return Double(samples) / rate
  }

  /// A part of it as 16-bit samples, 24,000 a second, which is what the player takes.
  static func read(_ url: URL, from: Double, to: Double) throws -> Data {
    let file = try AVAudioFile(forReading: url)
    let own = file.processingFormat
    let first = min(file.length, max(0, AVAudioFramePosition(from * own.sampleRate)))
    let count = min(file.length, AVAudioFramePosition(to * own.sampleRate)) - first
    guard count > 0, own.sampleRate == rate,
      let buffer = AVAudioPCMBuffer(pcmFormat: own, frameCapacity: AVAudioFrameCount(count))
    else { return Data() }
    file.framePosition = first
    var samples = [Int16]()
    samples.reserveCapacity(Int(count))
    // It can give less than was asked for.
    while samples.count < Int(count) {
      buffer.frameLength = 0
      try file.read(into: buffer, frameCount: AVAudioFrameCount(Int(count) - samples.count))
      guard buffer.frameLength > 0, let channel = buffer.floatChannelData?[0] else { break }
      for index in 0..<Int(buffer.frameLength) {
        samples.append(Int16(max(-1, min(1, channel[index])) * 32_767))
      }
    }
    return samples.withUnsafeBytes { Data($0) }
  }
}
