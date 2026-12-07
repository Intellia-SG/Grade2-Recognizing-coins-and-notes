import { useState, useEffect, useCallback, useRef } from 'react';
import { narrate, stopNarration } from '../utils/audio';
import { wonderNarration, wonderDiscoverNarration } from '../utils/narration';

const WONDER_QUESTIONS = [
  {
    question: "Why do different coins have different sizes and colors? Is a bigger coin always worth more?",
    subtext: "Sometimes small coins are worth more than big ones! Let's find out why!",
    emoji: "🪙",
    bgEmojis: ["🪙", "💰", "✨", "🌲"],
  },
  {
    question: "Why does paper money have faces of famous people on them? What do they mean?",
    subtext: "Banknotes are full of secret pictures, colors, and numbers that tell us their value!",
    emoji: "💵",
    bgEmojis: ["💵", "🏰", "✨", "🦉"],
  },
  {
    question: "If you have 4 quarters and a 1-dollar bill, which one is worth more?",
    subtext: "Surprisingly, they are worth the exact same amount! That's equivalent value!",
    emoji: "⚖️",
    bgEmojis: ["⚖️", "🪙", "💵", "✨"],
  },
  {
    question: "How does a shopkeeper know you've given the right amount of money to buy a toy?",
    subtext: "Counting and adding up coins and notes lets us make transactions in daily life!",
    emoji: "🛒",
    bgEmojis: ["🛒", "🧸", "🏷️", "✨"],
  },
];

const STATIC_PARTICLES = Array.from({ length: 16 }, (_, i) => ({
  id: i,
  emoji: WONDER_QUESTIONS[0].bgEmojis[i % WONDER_QUESTIONS[0].bgEmojis.length],
  x: ((i * 23 + 7) % 92) + 4,
  y: ((i * 37 + 11) % 88) + 6,
  size: 1.4 + (i % 3) * 0.4,
}));

export default function WonderPhase({ onComplete, audioEnabled }) {
  const wonder = WONDER_QUESTIONS[0];
  const narrationRef = useRef(null);
  // Guard ref — prevents onComplete from firing more than once
  const calledRef = useRef(false);

  useEffect(() => {
    calledRef.current = false;
  }, []);

  useEffect(() => {
    if (audioEnabled) {
      narrationRef.current = narrate(
        wonderNarration(wonder.question, wonder.subtext),
        true
      );
    }
    return () => { narrationRef.current?.cancel(); };
  }, [wonder.question, wonder.subtext, audioEnabled]);

  const handleDiscover = useCallback(() => {
    narrationRef.current?.cancel();
    stopNarration();

    // Only call onComplete ONCE — whichever fires first (audio resolve or timeout)
    const done = () => {
      if (!calledRef.current) {
        calledRef.current = true;
        onComplete();
      }
    };

    if (audioEnabled) {
      const n = narrate(wonderDiscoverNarration(), true);
      n.promise.then(done);
      // Safety fallback in case audio is slow or blocked
      setTimeout(done, 2500);
    } else {
      setTimeout(done, 400);
    }
  }, [onComplete, audioEnabled]);

  return (
    <div className="wonder-phase">
      <div className="wonder-particles">
        {STATIC_PARTICLES.map(p => (
          <span key={p.id} className="wonder-particle" style={{
            left: `${p.x}%`, top: `${p.y}%`,
            fontSize: `${p.size}rem`,
          }}>{p.emoji}</span>
        ))}
      </div>
      <div className="wonder-content">
        <div className="wonder-qmark revealed">
          <span className="wonder-qmark-icon">?</span>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <div className="mascot">🦉</div>
          <div className="speech-bubble" style={{ color: '#0f172a' }}>Hmm... I wonder... 🤔</div>
        </div>
        <div className="wonder-question-card visible">
          <div className="wonder-emoji">{wonder.emoji}</div>
          <h2 className="wonder-question-text">{wonder.question}</h2>
          <p className="wonder-subtext">{wonder.subtext}</p>
        </div>
        <button
          className="btn btn-wonder visible"
          onClick={handleDiscover}
          id="discover-btn"
        >
          <span>✨</span>
          Let's Discover!
          <span>✨</span>
        </button>
      </div>
    </div>
  );
}
