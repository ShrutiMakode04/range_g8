import { useState, useEffect, useCallback } from 'react';

// ══════════════════════════════════════════════════
//  Confetti Component
// ══════════════════════════════════════════════════
function Confetti() {
  const pieces = Array.from({ length: 50 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    color: ['#ffc107', '#4caf50', '#00bcd4', '#9c27b0', '#ff5722', '#3f51b5'][i % 6],
    size: 6 + Math.random() * 8,
    delay: Math.random() * 1.5,
    duration: 2 + Math.random() * 2,
  }));
  return (
    <div className="confetti-container" aria-hidden="true">
      {pieces.map(p => (
        <div key={p.id} className="confetti-piece" style={{
          left: `${p.x}%`,
          width: p.size,
          height: p.size,
          background: p.color,
          animationDuration: `${p.duration}s`,
          animationDelay: `${p.delay}s`,
        }} />
      ))}
    </div>
  );
}

// ══════════════════════════════════════════════════
//  Reflect Questions — Teach the Mascot
// ══════════════════════════════════════════════════
const REFLECT_QUESTIONS = [
  {
    q: "Zeno the robot is confused 🤖 — help him! He says Range = Max + Min. Is Zeno correct?",
    mascotMsg: "Wait... isn't it Max plus Min?",
    options: [
      { text: 'Yes, Range = Max + Min', correct: false, emoji: '➕' },
      { text: 'No! Range = Max − Min (subtract!)', correct: true, emoji: '➖' },
      { text: 'Range = Min − Max', correct: false, emoji: '🔄' },
      { text: 'Range = Max × Min', correct: false, emoji: '✖️' },
    ],
    explain: 'Range = Maximum − Minimum. Zeno had it backwards!',
  },
  {
    q: "Zeno sees [5, 5, 5, 5, 5]. He says the Range must be 5. Can you correct him?",
    mascotMsg: "All values are 5, so Range = 5?",
    options: [
      { text: 'Yes! Range = 5', correct: false, emoji: '5️⃣' },
      { text: 'No! Range = 0 (all same values!)', correct: true, emoji: '0️⃣' },
      { text: 'Range = 25 (sum of all)', correct: false, emoji: '➕' },
      { text: 'Range = 1 (count of types)', correct: false, emoji: '1️⃣' },
    ],
    explain: 'When all values are equal, Max = Min, so Range = Max − Min = 5 − 5 = 0.',
  },
  {
    q: "Zeno thinks that a LARGE Range means the data is CONSISTENT. Is he right?",
    mascotMsg: "Big Range means very consistent data!",
    options: [
      { text: 'Yes, large Range = consistent', correct: false, emoji: '✅' },
      { text: 'No! Large Range means data is SPREAD OUT (not consistent)', correct: true, emoji: '📏' },
      { text: 'Range has nothing to do with consistency', correct: false, emoji: '🤷' },
      { text: 'Large Range always means outliers exist', correct: false, emoji: '⚠️' },
    ],
    explain: 'Large Range = data is very SPREAD OUT. Small Range = more consistent/stable data.',
  },
  {
    q: "Zeno adds 10 to ALL values in [5, 10, 15, 20] and says the Range increases by 10. Correct him!",
    mascotMsg: "If I add 10 to everything, Range grows by 10!",
    options: [
      { text: 'Zeno is correct! Range increases by 10', correct: false, emoji: '📈' },
      { text: 'The Range stays the SAME (adding to all values doesn\'t change Range)', correct: true, emoji: '↔️' },
      { text: 'Range doubles when you add 10', correct: false, emoji: '×2' },
      { text: 'Range decreases by 10', correct: false, emoji: '📉' },
    ],
    explain: 'Adding the same value to all data: (Max+10)−(Min+10) = Max−Min. Range unchanged!',
  },
];

const CONFIDENCE_LEVELS = [
  { emoji: '🏆', label: 'I totally got this!', value: 4, color: '#4caf50' },
  { emoji: '😊', label: 'I understand Range well', value: 3, color: '#00bcd4' },
  { emoji: '🤔', label: 'Mostly got it, need a bit more practice', value: 2, color: '#ff9800' },
  { emoji: '😕', label: 'Still a bit confused about Range', value: 1, color: '#ff5722' },
];

const REFLECT_AUDIO = [
  '/audio/reflect_q1.mp3',
  '/audio/reflect_q2.mp3',
  '/audio/reflect_q3.mp3',
  '/audio/reflect_q4.mp3',
];

export default function ReflectPhase({ stats, onRestart, onGoHome, play }) {
  const [step, setStep] = useState('questions'); // questions → confidence → certificate
  const [qIdx, setQIdx] = useState(0);
  const [chosen, setChosen] = useState(null);
  const [feedState, setFeedState] = useState('idle');
  const [reflectScore, setReflectScore] = useState(0);
  const [confidence, setConfidence] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);

  // Play question audio when qIdx changes
  useEffect(() => {
    if (step === 'questions') {
      const t = setTimeout(() => play(REFLECT_AUDIO[qIdx]), 400);
      return () => clearTimeout(t);
    }
  }, [qIdx, step, play]);

  const q = REFLECT_QUESTIONS[qIdx];

  const handleOption = useCallback((opt) => {
    if (feedState !== 'idle') return;
    setChosen(opt);
    if (opt.correct) {
      setFeedState('correct');
      setReflectScore(s => s + 1);
      play('/audio/feedback_correct.mp3');
      setTimeout(() => {
        setFeedState('idle');
        setChosen(null);
        if (qIdx + 1 < REFLECT_QUESTIONS.length) {
          setQIdx(i => i + 1);
        } else {
          setTimeout(() => setStep('confidence'), 400);
        }
      }, 1200);
    } else {
      setFeedState('wrong');
      play('/audio/feedback_incorrect.mp3');
      setTimeout(() => { setFeedState('idle'); setChosen(null); }, 1000);
    }
  }, [feedState, qIdx, play]);

  const handleConfidence = useCallback((level) => {
    setConfidence(level);
    setTimeout(() => {
      setStep('certificate');
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 4000);
    }, 300);
  }, []);

  const totalScore = stats?.score || 0;
  const totalAnswered = stats?.totalAnswered || 80;
  const pct = Math.round((totalScore / totalAnswered) * 100);
  const totalXP = (stats?.xp || 0) + reflectScore * 15;

  // ── QUESTIONS VIEW ────────────────────────────────────────
  if (step === 'questions') {
    return (
      <div className="reflect-phase">
        <div className="reflect-header">
          <div className="reflect-label">📓 Reflect Phase</div>
          <div className="reflect-sublabel">Teach Zeno the robot what you've learned about Range!</div>
        </div>

        <div className="reflect-card">
          <div className="reflect-mascot-row">
            <div className="mascot" style={{ background: 'linear-gradient(135deg, #6366f1, #8b5cf6)', fontSize: '2rem', flexShrink: 0 }}>🤖</div>
            <div className="speech-bubble" style={{ background: '#1a1a4e', color: 'white', border: '1px solid rgba(255,255,255,0.15)', fontSize: '1rem', padding: '12px 16px', maxWidth: 300 }}>
              {q.mascotMsg}
            </div>
          </div>

          <div className="reflect-card-title" style={{ fontSize: '1.1rem', textAlign: 'left', marginBottom: 16, color: 'var(--text-secondary)', lineHeight: 1.6 }}>
            {q.q}
          </div>

          <div className="reflect-options">
            {q.options.map((opt, i) => {
              let cls = 'reflect-option';
              if (chosen === opt) {
                cls += opt.correct ? ' correct' : ' wrong';
              }
              return (
                <button key={i} id={`reflect-opt-${i}`} className={cls} onClick={() => handleOption(opt)}>
                  <span className="reflect-option-emoji">{opt.emoji}</span>
                  {opt.text}
                </button>
              );
            })}
          </div>

          {feedState !== 'idle' && (
            <div className={`feedback-banner ${feedState}`} style={{ marginTop: 16 }}>
              {feedState === 'correct' ? `✅ ${q.explain}` : '❌ Not quite — try again!'}
            </div>
          )}

          <div className="reflect-progress" style={{ marginTop: 20 }}>
            {REFLECT_QUESTIONS.map((_, i) => (
              <div key={i} className={`reflect-dot ${i < qIdx ? 'done' : i === qIdx ? 'active' : ''}`} />
            ))}
          </div>
        </div>

        <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
          Reflect Score: {reflectScore}/{REFLECT_QUESTIONS.length}
        </div>
      </div>
    );
  }

  // ── CONFIDENCE VIEW ────────────────────────────────────────
  if (step === 'confidence') {
    return (
      <div className="reflect-phase">
        <div className="reflect-header">
          <div className="reflect-label">How well do you understand Range?</div>
          <div className="reflect-sublabel">Be honest — it helps your learning!</div>
        </div>

        <div className="reflect-card">
          <div className="mascot-container" style={{ marginBottom: 20 }}>
            <div className="mascot happy">🤖</div>
            <div className="speech-bubble">
              How confident are you about Range now?
            </div>
          </div>
          <div className="confidence-grid">
            {CONFIDENCE_LEVELS.map((level, i) => (
              <button
                key={i}
                id={`confidence-${i}`}
                className={`confidence-btn ${confidence?.value === level.value ? 'selected' : ''}`}
                style={{ '--conf-color': level.color }}
                onClick={() => handleConfidence(level)}
              >
                <span className="confidence-emoji">{level.emoji}</span>
                <div>
                  <div className="confidence-label">{level.label}</div>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── CERTIFICATE VIEW ────────────────────────────────────────
  if (step === 'certificate') {
    const grade = pct >= 90 ? 'Range Master! 🏆' : pct >= 75 ? 'Range Expert! ⭐' : pct >= 60 ? 'Range Learner! 📖' : 'Range Explorer! 🔍';

    return (
      <div className="reflect-phase">
        {showConfetti && <Confetti />}

        <div className="certificate-card">
          <div className="cert-badge">📏</div>
          <h2 className="cert-title">Module Complete!</h2>
          <div className="cert-subtitle">Grade 8 Statistics — Range</div>

          <div className="score-circle">
            <div className="score-number">{pct}%</div>
            <div className="score-label">Score</div>
          </div>

          <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--gold)', marginBottom: 16 }}>
            {grade}
          </div>

          <div className="cert-stats">
            <div className="cert-stat">
              <div className="cert-stat-value" style={{ color: 'var(--gold)' }}>⚡ {totalXP}</div>
              <div className="cert-stat-label">Total XP</div>
            </div>
            <div className="cert-stat">
              <div className="cert-stat-value" style={{ color: 'var(--teal)' }}>🔥 {stats?.maxStreak || 1}x</div>
              <div className="cert-stat-label">Max Streak</div>
            </div>
            <div className="cert-stat">
              <div className="cert-stat-value" style={{ color: 'var(--green)' }}>📓 {reflectScore}/4</div>
              <div className="cert-stat-label">Reflect Score</div>
            </div>
          </div>

          {confidence && (
            <div style={{
              background: 'rgba(255,255,255,0.05)',
              border: `1px solid ${confidence.color}30`,
              borderRadius: 'var(--radius-md)',
              padding: '12px 16px',
              margin: '12px 0',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
            }}>
              <span style={{ fontSize: '1.6rem' }}>{confidence.emoji}</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: confidence.color }}>Self Assessment</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)' }}>{confidence.label}</div>
              </div>
            </div>
          )}

          <div style={{ marginTop: 8, color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
            {pct >= 90
              ? '🌟 Incredible! You have mastered Range. Ready for the next statistics challenge!'
              : pct >= 75
              ? '💪 Excellent work! You understand Range very well. Keep it up!'
              : pct >= 60
              ? '😊 Good effort! Reviewing the Story and Simulate phases will help solidify Range.'
              : '📚 Great start! Revisit the Story and Simulation stations to strengthen your Range skills.'}
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 24, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button className="btn btn-outline btn-sm" id="restart-btn" onClick={onRestart}>🔄 Try Again</button>
            <button className="btn btn-primary btn-sm" id="home-cert-btn" onClick={onGoHome}>🏠 Home</button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
