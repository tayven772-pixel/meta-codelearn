import { useEffect, useState } from 'react';
import { createTypingFrames } from '../lib/typewriter';

const words = ['games', 'websites', 'apps', 'AI tools', 'Roblox games', 'Minecraft mods'];
const frames = createTypingFrames(words);
const reducedMotionQuery = '(prefers-reduced-motion: reduce)';

export function Typewriter() {
  const [index, setIndex] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(reducedMotionQuery).matches,
  );

  useEffect(() => {
    const query = window.matchMedia(reducedMotionQuery);
    const update = () => setReducedMotion(query.matches);
    update();
    query.addEventListener('change', update);
    return () => query.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    if (reducedMotion) return;
    const timer = window.setTimeout(() => {
      setIndex((current) => (current + 1) % frames.length);
    }, frames[index].delayMs);
    return () => window.clearTimeout(timer);
  }, [index, reducedMotion]);

  return (
    <span className="hero-typewriter-word" aria-hidden="true">
      {reducedMotion ? words[0] : frames[index].text}
    </span>
  );
}
