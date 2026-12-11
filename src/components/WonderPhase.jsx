import { useState, useEffect, useCallback } from 'react';

const WONDER_CONTENT = {
  question: "John's cricket team scored 85, 42, 97, 61, and 74 runs in 5 matches. Mike looked at the numbers and said 'The team is VERY consistent!' But Sarah gasped — 'Wait! The best score is 97 and the worst is 42... that's a difference of 55! How is that consistent?'",
  subtext: "Who is right? How do we measure the SPREAD of data? Can a single number tell us how scattered values really are? Let's become statistics detectives and find out!",
  emoji: "📏",
  bgEmojis: ["R", "max", "min", "−", "📏", "↕", "↔", "62", "17", "→", "45", "🤔", "✨", "📊"],
};

export default function WonderPhase({ onComplete, play }) {
  const wonder = WONDER_CONTENT;
  const [stage, setStage] = useState(0);
  const [particles, setParticles] = useState([]);

  useEffect(() => {
    const p = Array.from({ length: 22 }, (_, i) => ({
      id: i,
      emoji: wonder.bgEmojis[i % wonder.bgEmojis.length],
      x: Math.random() * 100,
      y: Math.random() * 100,
      delay: Math.random() * 5,
      duration: 8 + Math.random() * 12,
      size: 1.2 + Math.random() * 1.5,
    }));
    setParticles(p);
  }, []);

  useEffect(() => {
    const t1 = setTimeout(() => setStage(1), 300);
    const t2 = setTimeout(() => setStage(2), 1200);
    // Play wonder audio when phase mounts
    const t3 = setTimeout(() => play('/audio/wonder_text.mp3'), 600);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [play]);

  const handleDiscover = useCallback(() => {
    setTimeout(() => onComplete(), 400);
  }, [onComplete]);

  return (
    <div className="wonder-phase">
      <div className="wonder-particles" aria-hidden="true">
        {particles.map(p => (
          <span key={p.id} className="wonder-particle" style={{
            left: `${p.x}%`, top: `${p.y}%`,
            animationDelay: `${p.delay}s`, animationDuration: `${p.duration}s`,
            fontSize: `${p.size}rem`,
          }}>{p.emoji}</span>
        ))}
      </div>
      <div className="wonder-content">
        <div className={`wonder-question-card ${stage >= 1 ? 'visible' : ''}`}>
          <div className="wonder-emoji" style={{ fontSize: '3.5rem' }}>{wonder.emoji}</div>
          <h2 className="wonder-question-text" style={{ fontSize: '1.55rem', lineHeight: '1.5' }}>
            {wonder.question}
          </h2>
          <p className="wonder-subtext">
            {wonder.subtext}
          </p>
        </div>
        <button
          className={`btn btn-wonder ${stage >= 2 ? 'visible' : ''}`}
          onClick={handleDiscover}
          id="discover-range-btn"
        >
          <span className="wonder-btn-sparkle">✨</span>
          Let's Discover!
          <span className="wonder-btn-sparkle">✨</span>
        </button>
      </div>
    </div>
  );
}
