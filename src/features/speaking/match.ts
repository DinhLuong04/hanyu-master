function normalize(value: string) {
  return value.normalize("NFKC").toLocaleLowerCase("zh-CN").replace(/[\p{P}\p{Z}\s]/gu, "");
}

/** Text comparison only: it does not assess tones or acoustic pronunciation. */
export function matchesTranscript(expected: string, transcript: string) {
  const target = normalize(expected);
  return target.length > 0 && target === normalize(transcript);
}
