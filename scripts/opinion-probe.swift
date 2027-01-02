// Is Apple's model on this Mac? Tried before anything is built on it.
import Foundation
import FoundationModels

let model = SystemLanguageModel.default
print("availability: \(model.availability)")
print("french: \(model.supportsLocale(Locale(identifier: "fr_FR")))")
do {
  let session = LanguageModelSession()
  print("answer: \(try await session.respond(to: "Translate into English: Il pleut des cordes.").content)")
} catch {
  print("error: \(String(reflecting: error))")
}
