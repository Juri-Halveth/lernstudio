// Keep the two historical prediction field names unambiguous. No IO or side effects.
export function predictionAnswer(beat) {
  const hasModern = Object.prototype.hasOwnProperty.call(beat, "answer");
  const hasLegacy = Object.prototype.hasOwnProperty.call(beat, "antwort");
  if (hasModern && hasLegacy && beat.answer !== beat.antwort) {
    throw new Error("Conflicting predict answer fields: answer vs antwort");
  }
  return hasModern ? beat.answer : hasLegacy ? beat.antwort : undefined;
}
