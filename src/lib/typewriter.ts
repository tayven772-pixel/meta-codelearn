export type TypingFrame = { text: string; delayMs: number };

// Render real characters rather than clipping proportional text by CSS ch units.
export function createTypingFrames(words: readonly string[]): TypingFrame[] {
  return words.flatMap(word => {
    const characters = Array.from(word);
    const frames: TypingFrame[] = [{ text: '', delayMs: 180 }];
    for (let length = 1; length <= characters.length; length++) {
      frames.push({
        text: characters.slice(0, length).join(''),
        delayMs: length === characters.length ? 1400 : 80,
      });
    }
    for (let length = characters.length - 1; length > 0; length--) {
      frames.push({ text: characters.slice(0, length).join(''), delayMs: 45 });
    }
    return frames;
  });
}
