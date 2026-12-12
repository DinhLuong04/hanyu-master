type Voice = { lang: string };

export function chooseChineseVoice<T extends Voice>(voices: readonly T[]): T | undefined {
  const normalized = (voice: T) => voice.lang.replaceAll("_", "-").toLowerCase();
  return voices.find((voice) => /^zh-(cn|hans|sg)(-|$)/.test(normalized(voice)))
    ?? voices.find((voice) => /^zh(-tw)?$/.test(normalized(voice)));
}
