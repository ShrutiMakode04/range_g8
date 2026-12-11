import { useState, useEffect } from 'react';

const JOURNEY_PHASES = [
  { icon: '🔍', label: 'Wonder',   desc: 'A range mystery!' },
  { icon: '📖', label: 'Story',    desc: 'See range in real life' },
  { icon: '🧪', label: 'Simulate', desc: 'Explore step by step' },
  { icon: '🎮', label: 'Practice', desc: 'Gamified challenges' },
  { icon: '📓', label: 'Reflect',  desc: 'What did you learn?' },
];

export default function IntroScreen({ onStart, play }) {
  // step: 'initial' → 'playing' (audio + spinner) → 'ready' (Begin Journey)
  const [step, setStep] = useState('initial');

  const handleStartLearning = () => {
    if (step !== 'initial') return;
    setStep('playing');
    // Play the welcome audio (~4 sec), then reveal Begin Journey
    play('/audio/intro_welcome.mp3').then(() => {
      setStep('ready');
    });
    // Fallback: show button after 5s even if audio fails
    // (audio promise resolves on end OR error, so this is covered)
  };

  const handleBeginJourney = () => {
    onStart();
  };

  return (
    <div className="intro-screen">
      {/* Curriculum badge */}
      <div className="intro-badge">
        📏 · Grade 8 Statistics
      </div>

      {/* Title */}
      <h1 className="intro-title">
        <span style={{ color: 'var(--gold)' }}>Range</span>{' '}—{' '}
        <span style={{ color: 'var(--teal)' }}>The Spread of Data</span>
      </h1>

      {/* Mascot */}
      <div className="mascot-container">
        <div className="mascot" style={{ animation: 'wobble 2s infinite' }}>🤖</div>
        <div className="speech-bubble">
          {step === 'initial' && "Let's find the spread! 📏"}
          {step === 'playing' && 'Listening... 🎧'}
          {step === 'ready'   && 'Ready to begin! 🚀'}
        </div>
      </div>

      {/* Description */}
      <p className="intro-desc">
        Learn to find the <strong style={{ color: 'var(--gold)' }}>Range</strong> — the difference between the highest and lowest values — and discover why it matters in real life!
      </p>

      {/* Journey map */}
      <div className="intro-journey-map">
        <h3 className="intro-journey-title">Your Learning Journey</h3>
        <div className="intro-journey-steps">
          {JOURNEY_PHASES.map((p, i) => (
            <div key={i} className="intro-journey-step">
              <div className="intro-journey-icon">{p.icon}</div>
              <div className="intro-journey-info">
                <div className="intro-journey-label">{p.label}</div>
                <div className="intro-journey-desc">{p.desc}</div>
              </div>
              {i < JOURNEY_PHASES.length - 1 && <div className="intro-journey-arrow">→</div>}
            </div>
          ))}
        </div>
      </div>

      {/* CTA Buttons */}
      {step === 'initial' && (
        <button
          className="btn btn-primary btn-lg intro-start-btn"
          onClick={handleStartLearning}
          id="start-learning-btn"
        >
          🚀 Start Learning
        </button>
      )}

      {step === 'playing' && (
        <button className="btn btn-primary btn-lg intro-start-btn" disabled style={{ opacity: 0.6, cursor: 'default' }}>
          <span style={{ display: 'inline-block', animation: 'spin 1s linear infinite' }}>🎵</span>
          &nbsp; Playing Intro…
        </button>
      )}

      {step === 'ready' && (
        <button
          className="btn btn-green btn-lg intro-start-btn"
          onClick={handleBeginJourney}
          id="begin-journey-btn"
          style={{ animation: 'pulse 1.5s infinite' }}
        >
          ✨ Begin Your Journey!
        </button>
      )}

      {/* Feature cards */}
      <div className="feature-cards">
        <div className="feature-card">
          <div className="feature-card-icon">🎯</div>
          <div className="feature-card-label">80 Challenges</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">📏</div>
          <div className="feature-card-label">Range</div>
        </div>
        <div className="feature-card">
          <div className="feature-card-icon">⭐</div>
          <div className="feature-card-label">Badges & XP</div>
        </div>
      </div>
    </div>
  );
}
