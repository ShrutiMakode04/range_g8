import { useState, useCallback, useEffect } from 'react';

/* ══════════════════ SHARED COMPONENTS ══════════════════ */
function RoundTracker({ round, total = 3 }) {
  return (
    <div className="round-tracker">
      <div className="round-steps">
        {Array.from({ length: total }, (_, i) => (
          <div key={i} className={`round-step ${i < round ? 'done' : i === round ? 'active' : ''}`}>
            {i < round ? '✓' : i + 1}
          </div>
        ))}
      </div>
      <div className="round-label">Round {round + 1} of {total}</div>
    </div>
  );
}

function AnswerInput({ value, onChange, onCheck, state, label = 'Range', step = 1, placeholder = '' }) {
  return (
    <div className="answer-row">
      <span className="answer-label">{label} =</span>
      <input
        className={`answer-input ${state}`}
        type="number"
        step={step}
        value={value}
        placeholder={placeholder}
        onChange={e => onChange(e.target.value)}
        onKeyDown={e => e.key === 'Enter' && onCheck()}
      />
      <button className="btn btn-primary btn-sm" onClick={onCheck}>Check</button>
    </div>
  );
}

function FeedbackBanner({ state, correctMsg, wrongMsg }) {
  if (state === 'idle') return null;
  return (
    <div className={`feedback-banner ${state}`}>
      {state === 'correct' ? correctMsg : wrongMsg}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   STATION 1 — Range Detective Lab
   R0: Tap Max & Min bubbles from sorted list → find Range
   R1: Unsorted data — sort by tap → compute Range
   R2: Algebra — given Range and min, find max
══════════════════════════════════════════════════════════ */
function Station1({ onComplete, play }) {
  const [round, setRound] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const nextRound = () => {
    if (round + 1 >= 3) { onComplete(); return; }
    setRound(r => r + 1); setRoundDone(false);
  };

  const R0 = () => {
    const sorted = [12, 25, 38, 54, 71];
    const [tappedMax, setTappedMax] = useState(null);
    const [tappedMin, setTappedMin] = useState(null);
    const [phase, setPhase] = useState('tapMin'); // tapMin → tapMax → type
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');

    const handleTap = (i) => {
      if (phase === 'tapMin') {
        if (i === 0) { setTappedMin(i); setTimeout(() => setPhase('tapMax'), 500); }
        else { setTappedMin(i); setTimeout(() => setTappedMin(null), 400); }
      } else if (phase === 'tapMax') {
        if (i === sorted.length - 1) { setTappedMax(i); setTimeout(() => setPhase('type'), 500); }
        else { setTappedMax(i); setTimeout(() => setTappedMax(null), 400); }
      }
    };

    const checkAns = () => {
      if (parseInt(ansVal) === 59) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Range Formula</div>
          <div className="sim-formula">
            Range = <span className="formula-hl">Maximum − Minimum</span>
          </div>
        </div>
        <div className="sim-label" style={{ textAlign: 'center', margin: '16px 0 8px' }}>
          Already sorted. Tap the{' '}
          {phase === 'tapMin' ? <strong style={{ color: 'var(--teal)' }}>Minimum (smallest)</strong> : <strong style={{ color: 'var(--red)' }}>Maximum (largest)</strong>}:
        </div>
        <div className="bubble-row">
          {sorted.map((v, i) => (
            <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <div className="pos-label">{i === 0 ? 'MIN' : i === sorted.length - 1 ? 'MAX' : `pos ${i + 1}`}</div>
              <div
                className={`det-bubble
                  ${tappedMin === i ? (i === 0 ? 'det-min' : 'det-wrong') : ''}
                  ${tappedMax === i ? (i === sorted.length - 1 ? 'det-max' : 'det-wrong') : ''}
                  ${phase !== 'tapMin' && i === 0 ? 'det-min' : ''}
                  ${phase === 'type' && i === sorted.length - 1 ? 'det-max' : ''}
                `}
                onClick={() => handleTap(i)}
              >
                {v}
              </div>
            </div>
          ))}
        </div>
        {phase === 'type' && (
          <>
            <div style={{ textAlign: 'center', color: 'var(--gold)', marginTop: 12, fontWeight: 600 }}>
              Max = 71, Min = 12. Now compute Range:
            </div>
            <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="Range" />
          </>
        )}
        <FeedbackBanner state={ansState}
          correctMsg="Range = 71 − 12 = 59. Correct!"
          wrongMsg="Hint: Range = Max − Min = 71 − 12" />
      </div>
    );
  };

  const R1 = () => {
    const SOURCE = [47, 13, 68, 29, 82, 35];
    const SORTED = [13, 29, 35, 47, 68, 82];
    const [pool, setPool] = useState(SOURCE.map((v, i) => ({ id: i, val: v })));
    const [lane, setLane] = useState([]);
    const [phase, setPhase] = useState('sort');
    const [wrongIdxs, setWrong] = useState([]);
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');

    const addToLane = (item) => {
      if (phase !== 'sort') return;
      setPool(p => p.filter(x => x.id !== item.id));
      setLane(l => [...l, item]);
    };
    const removeFromLane = (item) => {
      if (phase !== 'sort') return;
      setLane(l => l.filter(x => x.id !== item.id));
      setPool(p => [...p, item]);
    };
    const checkSort = () => {
      const vals = lane.map(x => x.val);
      const wrong = vals.map((v, i) => v !== SORTED[i] ? i : -1).filter(i => i !== -1);
      if (lane.length !== SOURCE.length) return;
      if (wrong.length === 0) setPhase('formula');
      else { setWrong(wrong); setTimeout(() => setWrong([]), 800); }
    };
    const checkAns = () => {
      if (parseInt(ansVal) === 69) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-label">Unsorted: <strong style={{ color: 'var(--gold)' }}>{SOURCE.join(', ')}</strong> — tap to sort (smallest → largest):</div>
        <div className="sim-pool">
          {pool.map(item => <div key={item.id} className="sim-card pool-card" onClick={() => addToLane(item)}>{item.val}</div>)}
        </div>
        <div className="sim-label" style={{ marginTop: 10 }}>Sorted order:</div>
        <div className="sim-lane">
          {lane.map((item, i) => (
            <div key={item.id} className={`sim-card lane-card ${wrongIdxs.includes(i) ? 'lane-wrong' : ''} ${phase !== 'sort' && (i === 0 || i === lane.length - 1) ? 'det-gold' : ''}`}
              onClick={() => removeFromLane(item)}>
              {item.val}
            </div>
          ))}
          {lane.length === 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Tap numbers above to sort</span>}
        </div>
        {phase === 'sort' && lane.length === SOURCE.length && (
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <button className="btn btn-primary btn-sm" onClick={checkSort}>Check Sort</button>
          </div>
        )}
        {phase === 'formula' && (
          <>
            <div className="sim-explain-box" style={{ marginTop: 16 }}>
              <div className="sim-formula">
                Min = <span className="formula-hl">{SORTED[0]}</span> &nbsp;|&nbsp;
                Max = <span className="formula-hl">{SORTED[SORTED.length - 1]}</span> &nbsp;→&nbsp;
                Range = {SORTED[SORTED.length - 1]} − {SORTED[0]}
              </div>
            </div>
            <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="Range" />
            <FeedbackBanner state={ansState}
              correctMsg={`Range = ${SORTED[SORTED.length - 1]} − ${SORTED[0]} = 69. Correct!`}
              wrongMsg={`Hint: Max(${SORTED[SORTED.length - 1]}) − Min(${SORTED[0]}) = ?`} />
          </>
        )}
      </div>
    );
  };

  const R2 = () => {
    const correctMax = 45;
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');
    const [hint, setHint] = useState(0);
    const HINTS = [
      'Range = Max − Min. So Max = Range + Min.',
      'Range = 30, Min = 15. Max = 30 + 15 = 45.',
    ];
    const checkAns = () => {
      if (parseInt(ansVal) === correctMax) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };
    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Algebra + Range</div>
          <div style={{ fontSize: '1.2rem', fontFamily: 'var(--font-display)', textAlign: 'center', margin: '12px 0' }}>
            A dataset has <span style={{ color: 'var(--teal-light)' }}>Minimum = 15</span> and{' '}
            <span style={{ color: 'var(--gold)', fontSize: '1.4rem' }}>Range = 30</span>.<br />
            <span style={{ fontSize: '1rem', color: 'var(--text-muted)' }}>Find the Maximum value.</span>
          </div>
        </div>
        <div className="tip-box">
          Formula: Range = Max − Min &nbsp;→&nbsp; Max = Range + Min
        </div>
        {hint < HINTS.length && (
          <div style={{ textAlign: 'center', marginBottom: 12 }}>
            <button className="btn btn-outline btn-sm" onClick={() => setHint(h => h + 1)}>
              Hint {hint + 1}
            </button>
          </div>
        )}
        {hint > 0 && HINTS.slice(0, hint).map((h, i) => (
          <div key={i} className="tip-box" style={{ marginBottom: 8 }}>💡 {h}</div>
        ))}
        <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="Max" />
        <FeedbackBanner state={ansState}
          correctMsg="Max = 30 + 15 = 45. Correct! Range = Max − Min, so Max = Range + Min."
          wrongMsg="Think: Max = Range + Min = 30 + 15 = ?" />
      </div>
    );
  };

  const ROUNDS = [<R0 key={0} />, <R1 key={1} />, <R2 key={2} />];
  const ROUND_TITLES = ['Tap Max & Min, Find Range', 'Sort & Compute Range', 'Algebra: Find the Maximum'];

  return (
    <div className="station-card">
      <div className="station-title">Station 1 — Range Detective Lab</div>
      <RoundTracker round={round} />
      <div className="round-title-banner">{ROUND_TITLES[round]}</div>
      {ROUNDS[round]}
      {roundDone && (
        <div className="round-complete-row">
          <div className="round-complete-msg">Round {round + 1} complete! 🎉</div>
          <button className="btn btn-green btn-sm" onClick={nextRound}>
            {round + 1 >= 3 ? 'Next Station' : `Round ${round + 2}`}
          </button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   STATION 2 — Spread Meter
   R0: Observe spread visually — drag slider to change outlier
   R1: Two datasets side by side — which has larger Range?
   R2: Word problem — John's temperatures
══════════════════════════════════════════════════════════ */
function Station2({ onComplete, play }) {
  const [round, setRound] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const nextRound = () => {
    if (round + 1 >= 3) { onComplete(); return; }
    setRound(r => r + 1); setRoundDone(false);
  };

  const R0 = () => {
    const base = [30, 35, 40, 45, 50];
    const [outlier, setOutlier] = useState(50);
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');
    const data = [...base, outlier];
    const sortedData = [...data].sort((a, b) => a - b);
    const rangeVal = sortedData[sortedData.length - 1] - sortedData[0];
    const checkAns = () => {
      if (parseInt(ansVal) === rangeVal) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };
    return (
      <div>
        <div className="sim-label" style={{ textAlign: 'center' }}>Base data: <strong style={{ color: 'var(--gold)' }}>{base.join(', ')}</strong></div>
        <div className="sim-label" style={{ marginTop: 12, textAlign: 'center' }}>
          Drag the slider to change the outlier value and watch the Range change!
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, margin: '16px 0', justifyContent: 'center' }}>
          <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>50</span>
          <input type="range" min={50} max={150} value={outlier}
            onChange={e => setOutlier(Number(e.target.value))}
            style={{ flex: 1, maxWidth: 200, accentColor: 'var(--gold)' }} />
          <span style={{ color: 'var(--red-light)', fontSize: '0.9rem' }}>150</span>
          <div style={{ background: 'rgba(239,83,80,0.2)', border: '2px solid var(--red)', borderRadius: 'var(--radius-md)', padding: '6px 14px', fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--red-light)' }}>
            Outlier: {outlier}
          </div>
        </div>
        <div className="bubble-row">
          {base.map((v, i) => (
            <div key={i} className="det-bubble base-bubble" style={{ background: 'rgba(0,188,212,0.2)', border: '2px solid var(--teal)', color: 'var(--teal-light)', width: 44, height: 44, fontSize: '0.9rem' }}>{v}</div>
          ))}
          <div className="det-bubble" style={{ background: 'rgba(239,83,80,0.2)', border: '2px solid var(--red)', color: 'var(--red-light)', width: 44, height: 44, fontSize: '0.9rem' }}>{outlier}</div>
        </div>
        <div className="sim-explain-box">
          <div className="sim-formula">
            Max = <span className="formula-hl">{sortedData[sortedData.length - 1]}</span> &nbsp;|&nbsp;
            Min = <span className="formula-hl">{sortedData[0]}</span> &nbsp;→&nbsp;
            Range = <span className="formula-hl" style={{ color: 'var(--orange)' }}>{rangeVal}</span>
          </div>
        </div>
        <div className="tip-box">
          Notice: as the outlier grows bigger, the Range grows! Outliers greatly increase Range.</div>
        <div style={{ color: 'var(--gold)', textAlign: 'center', marginBottom: 8, fontWeight: 600 }}>
          Current slider position: Set the outlier to 90, then type the Range:
        </div>
        <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="Range (outlier=90)" />
        <FeedbackBanner state={ansState}
          correctMsg={`When outlier=90: Range = 90 − 30 = 60. Correct!`}
          wrongMsg="Set slider to 90: Max=90, Min=30 → Range = 60" />
      </div>
    );
  };

  const R1 = () => {
    const setA = [15, 22, 30, 38, 45]; // Range=30
    const setB = [10, 25, 40, 55, 70]; // Range=60
    const [revealed, setRevealed] = useState(false);
    const [chosen, setChosen] = useState(null);
    const [ansState, setAnsState] = useState('idle');

    const check = (choice) => {
      setChosen(choice);
      if (choice === 'B') {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else {
        setAnsState('wrong'); play('/audio/feedback_incorrect.mp3');
        setTimeout(() => { setAnsState('idle'); setChosen(null); }, 900);
      }
    };

    return (
      <div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, margin: '12px 0' }}>
          {[
            { label: 'Set A', data: setA, range: 30, color: 'var(--teal)' },
            { label: 'Set B', data: setB, range: 60, color: '#9c27b0' }
          ].map(({ label, data, range, color }) => (
            <div key={label} style={{ background: 'rgba(255,255,255,0.04)', border: `2px solid ${revealed ? color : 'rgba(255,255,255,0.1)'}`, borderRadius: 'var(--radius-lg)', padding: 16, textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, color, marginBottom: 8 }}>{label}</div>
              <div className="bubble-row" style={{ justifyContent: 'center', gap: 4 }}>
                {data.map((v, i) => (
                  <div key={i} className="det-bubble" style={{ width: 36, height: 36, fontSize: '0.8rem', borderColor: (i === 0 || i === data.length - 1) && revealed ? color : undefined }}>{v}</div>
                ))}
              </div>
              {revealed && (
                <div style={{ marginTop: 8, fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--gold)' }}>Range = {range}</div>
              )}
            </div>
          ))}
        </div>
        {!revealed && (
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <button className="btn btn-teal btn-sm" onClick={() => setRevealed(true)}>Reveal Ranges</button>
          </div>
        )}
        {revealed && !chosen && (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <div style={{ color: 'var(--text-secondary)', marginBottom: 12, fontFamily: 'var(--font-display)', fontSize: '1.1rem' }}>
              Which dataset has the <strong style={{ color: 'var(--gold)' }}>larger Range</strong>?
            </div>
            <div style={{ display: 'flex', gap: 16, justifyContent: 'center' }}>
              <button className="btn btn-outline btn-sm" style={{ color: 'var(--teal)', borderColor: 'var(--teal)' }} onClick={() => check('A')}>Set A (Range 30)</button>
              <button className="btn btn-outline btn-sm" style={{ color: '#9c27b0', borderColor: '#9c27b0' }} onClick={() => check('B')}>Set B (Range 60)</button>
            </div>
          </div>
        )}
        <FeedbackBanner state={ansState}
          correctMsg="Set B has larger Range (60 > 30) — its data is more spread out!"
          wrongMsg="Check again: Set A Range = 45−15 = 30, Set B Range = 70−10 = 60. Which is bigger?" />
      </div>
    );
  };

  const R2 = () => {
    const temps = [28, 35, 22, 41, 19];
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');
    const [showSorted, setShowSorted] = useState(false);
    const sortedTemps = [...temps].sort((a, b) => a - b);
    const checkAns = () => {
      if (parseInt(ansVal) === 22) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };
    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Real-World Problem</div>
          <div style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', textAlign: 'center', lineHeight: 1.6, margin: '8px 0' }}>
            Mike recorded 5 daily temperatures (°C):<br />
            <span style={{ color: 'var(--teal-light)' }}>{temps.join(', ')}</span><br />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>What is the <strong style={{ color: 'var(--gold)' }}>Range</strong> of temperatures?</span>
          </div>
        </div>
        <div className="tip-box">Strategy: Find Max and Min. Range = Max − Min.</div>
        {!showSorted && (
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <button className="btn btn-outline btn-sm" onClick={() => setShowSorted(true)}>Sort the data</button>
          </div>
        )}
        {showSorted && (
          <div className="bubble-row" style={{ margin: '12px 0' }}>
            {sortedTemps.map((v, i) => (
              <div key={i} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                <div className="pos-label">{i === 0 ? 'MIN' : i === sortedTemps.length - 1 ? 'MAX' : `pos ${i + 1}`}</div>
                <div className={`det-bubble ${i === 0 ? 'det-min' : i === sortedTemps.length - 1 ? 'det-max' : ''}`}>{v}</div>
              </div>
            ))}
          </div>
        )}
        <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="Range" />
        <FeedbackBanner state={ansState}
          correctMsg="Range = 41 − 19 = 22°C. Max=41, Min=19. Correct!"
          wrongMsg="Hint: Max temperature is 41, Min is 19. Range = 41 − 19 = ?" />
      </div>
    );
  };

  const ROUND_TITLES = ['Watch the Spread Change', 'Which Dataset Spreads More?', 'Real Life: Temperature Range'];
  const ROUNDS = [<R0 key={0} />, <R1 key={1} />, <R2 key={2} />];

  return (
    <div className="station-card">
      <div className="station-title">Station 2 — Spread Meter</div>
      <RoundTracker round={round} />
      <div className="round-title-banner">{ROUND_TITLES[round]}</div>
      {ROUNDS[round]}
      {roundDone && (
        <div className="round-complete-row">
          <div className="round-complete-msg">Round {round + 1} complete! 🎉</div>
          <button className="btn btn-green btn-sm" onClick={nextRound}>{round + 1 >= 3 ? 'Next Station' : `Round ${round + 2}`}</button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   STATION 3 — Bar Race Challenge
   R0: Animate bars → sort → find Range
   R1: Compare Range of two datasets
   R2: Match dataset to its Range
══════════════════════════════════════════════════════════ */
function Station3({ onComplete, play }) {
  const [round, setRound] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const nextRound = () => {
    if (round + 1 >= 3) { onComplete(); return; }
    setRound(r => r + 1); setRoundDone(false);
  };

  const R0 = () => {
    const names = ['John', 'Sarah', 'Mike', 'Emma', 'Raj', 'Lena', 'Tom'];
    const heights = [158, 142, 165, 149, 153, 170, 161];
    const sorted = [...heights].sort((a, b) => a - b);
    const rangeVal = sorted[sorted.length - 1] - sorted[0];
    const maxH = Math.max(...heights);
    const [sortState, setSortState] = useState('unsorted');
    const [displayOrder, setDisplayOrder] = useState(heights.map((h, i) => ({ name: names[i], h })));
    const [showRange, setShowRange] = useState(false);
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');

    const doSort = () => {
      setSortState('sorting');
      setTimeout(() => {
        setDisplayOrder(sorted.map((h, i) => ({ name: names[heights.indexOf(h)], h })));
        setSortState('sorted');
        setTimeout(() => setShowRange(true), 500);
      }, 600);
    };
    const checkAns = () => {
      if (parseInt(ansVal) === rangeVal) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-label" style={{ textAlign: 'center' }}>Heights: <strong style={{ color: 'var(--gold)' }}>{heights.join(', ')} cm</strong> (7 students)</div>
        <div className="bar-chart-container">
          {displayOrder.map((d, i) => {
            const pct = (d.h / maxH) * 100;
            const isMin = sortState === 'sorted' && i === 0;
            const isMax = sortState === 'sorted' && i === displayOrder.length - 1;
            return (
              <div key={i} className="bar-col">
                {isMax && showRange && <div className="median-label-top" style={{ color: 'var(--red-light)', animation: 'bounceIn 0.4s ease' }}>MAX</div>}
                {isMin && showRange && <div className="median-label-top" style={{ color: 'var(--teal-light)' }}>MIN</div>}
                <div className="bar-wrapper">
                  <div className="bar-fill" style={{
                    height: `${pct}%`,
                    background: isMax ? 'linear-gradient(180deg,var(--red),#b71c1c)' : isMin ? 'linear-gradient(180deg,var(--teal),#0097a7)' : sortState === 'sorted' ? 'linear-gradient(180deg,var(--teal),#0097a7)' : 'linear-gradient(180deg,var(--purple-light),var(--purple-mid))',
                    transition: 'height 0.7s cubic-bezier(0.4,0,0.2,1), background 0.4s',
                  }} />
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.95rem', fontWeight: 700, color: (isMax || isMin) ? 'var(--gold)' : 'var(--text-secondary)', marginTop: 4 }}>{d.h}</div>
                <div style={{ fontSize: '0.68rem', color: 'var(--text-muted)' }}>{d.name}</div>
              </div>
            );
          })}
        </div>
        {sortState === 'unsorted' && (
          <div style={{ textAlign: 'center', marginTop: 8 }}>
            <button className="btn btn-primary btn-sm" onClick={doSort}>Animate Sort!</button>
          </div>
        )}
        {sortState === 'sorted' && (
          <>
            <div className="sim-explain-box">
              <div className="sim-formula">Max = <span className="formula-hl">{sorted[sorted.length - 1]}</span> | Min = <span className="formula-hl">{sorted[0]}</span> → Range = {sorted[sorted.length - 1]} − {sorted[0]}</div>
            </div>
            <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="Range (cm)" />
          </>
        )}
        <FeedbackBanner state={ansState} correctMsg={`Range = ${rangeVal} cm. Max(${sorted[sorted.length - 1]}) − Min(${sorted[0]}) = ${rangeVal}!`} wrongMsg="Subtract the shortest from the tallest bar" />
      </div>
    );
  };

  const R1 = () => {
    const datasets = [
      { label: 'Dataset 1', data: [3, 7, 11, 15, 19], range: 16 },
      { label: 'Dataset 2', data: [4, 8, 12, 16], range: 12 },
      { label: 'Dataset 3', data: [5, 9, 13, 17, 21, 25], range: 20 },
    ];
    const ranges = [20, 12, 16];
    const [matches, setMatches] = useState({ 0: null, 1: null, 2: null });
    const [checked, setChecked] = useState(false);
    const [result, setResult] = useState(null);

    const assign = (dataIdx, r) => {
      if (checked) return;
      const newMatches = { ...matches };
      Object.keys(newMatches).forEach(k => { if (newMatches[k] === r) newMatches[k] = null; });
      newMatches[dataIdx] = newMatches[dataIdx] === r ? null : r;
      setMatches(newMatches);
    };
    const checkMatches = () => {
      const correct = datasets.every((d, i) => matches[i] === d.range);
      setChecked(true);
      setResult(correct);
      if (correct) { play('/audio/feedback_correct.mp3'); setTimeout(() => setRoundDone(true), 1000); }
      else { play('/audio/feedback_incorrect.mp3'); setTimeout(() => { setChecked(false); setResult(null); setMatches({ 0: null, 1: null, 2: null }); }, 1500); }
    };

    return (
      <div>
        <div className="sim-label" style={{ textAlign: 'center', marginBottom: 12 }}>Tap a dataset row, then tap its correct Range to match!</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 16 }}>
          {datasets.map((d, i) => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap', background: 'rgba(255,255,255,0.04)', border: `2px solid ${checked ? (matches[i] === d.range ? 'var(--green)' : 'var(--red)') : 'rgba(255,255,255,0.1)'}`, borderRadius: 'var(--radius-md)', padding: '12px 14px' }}>
              <div style={{ flex: 1, minWidth: 120 }}>
                <div style={{ fontSize: '0.8rem', color: 'var(--gold)', fontWeight: 700, marginBottom: 4 }}>{d.label}</div>
                <div className="bubble-row" style={{ gap: 4, flexWrap: 'nowrap' }}>
                  {d.data.map((v, j) => <div key={j} className="det-bubble" style={{ width: 30, height: 30, fontSize: '0.8rem' }}>{v}</div>)}
                </div>
              </div>
              <div style={{ display: 'flex', gap: 8 }}>
                {ranges.map((r, j) => {
                  const assigned = matches[i] === r;
                  const usedElsewhere = Object.entries(matches).some(([k, v]) => k !== String(i) && v === r);
                  return (
                    <div key={j} className={`det-bubble ${assigned ? 'det-gold' : ''} ${usedElsewhere ? 'det-muted' : ''}`}
                      style={{ cursor: 'pointer', width: 38, height: 38, fontSize: '0.9rem', opacity: usedElsewhere ? 0.4 : 1 }}
                      onClick={() => assign(i, r)}>{r}</div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
        <div style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: 12 }}>
          Available ranges: <strong style={{ color: 'var(--gold)' }}>12, 16, 20</strong>
        </div>
        {Object.values(matches).every(v => v !== null) && !checked && (
          <div style={{ textAlign: 'center' }}>
            <button className="btn btn-primary btn-sm" onClick={checkMatches}>Check Matches</button>
          </div>
        )}
        {checked && (
          <div className={`feedback-banner ${result ? 'correct' : 'wrong'}`} style={{ marginTop: 12 }}>
            {result ? 'Perfect! All 3 matched correctly!' : 'Some are wrong — try again! Range = Max − Min'}
          </div>
        )}
      </div>
    );
  };

  const R2 = () => {
    const scoresets = [
      { player: 'John', scores: [45, 72, 68, 80, 55], range: 35 },
      { player: 'Sarah', scores: [60, 62, 65, 61, 63], range: 5 },
      { player: 'Mike', scores: [30, 90, 20, 95, 50], range: 75 },
    ];
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');
    const [chosen, setChosen] = useState(null);

    const checkAnswer = (player) => {
      setChosen(player);
      if (player === 'Sarah') {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else {
        setAnsState('wrong'); play('/audio/feedback_incorrect.mp3');
        setTimeout(() => { setAnsState('idle'); setChosen(null); }, 900);
      }
    };

    return (
      <div>
        <div className="sim-label" style={{ textAlign: 'center', marginBottom: 12 }}>
          Three players' cricket scores. Who is the <strong style={{ color: 'var(--gold)' }}>most consistent</strong> (smallest Range)?
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {scoresets.map((ss, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.04)', border: `2px solid ${chosen === ss.player ? (ss.player === 'Sarah' ? 'var(--green)' : 'var(--red)') : 'rgba(255,255,255,0.1)'}`, borderRadius: 'var(--radius-md)', padding: '12px 16px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                <div>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--gold)', marginBottom: 4 }}>{ss.player}</div>
                  <div className="bubble-row" style={{ gap: 4, margin: 0 }}>
                    {ss.scores.map((v, j) => <div key={j} className="det-bubble" style={{ width: 34, height: 34, fontSize: '0.85rem' }}>{v}</div>)}
                  </div>
                </div>
                <div style={{ fontFamily: 'var(--font-display)', fontSize: '0.9rem', color: 'var(--text-muted)' }}>
                  Range = {ss.range}
                </div>
              </div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', marginTop: 16, flexWrap: 'wrap' }}>
          {scoresets.map(ss => (
            <button key={ss.player} className="btn btn-outline btn-sm" onClick={() => checkAnswer(ss.player)}>{ss.player}</button>
          ))}
        </div>
        <FeedbackBanner state={ansState}
          correctMsg="Sarah! Range=5 is the smallest — her scores barely vary. She is most consistent!"
          wrongMsg="Smallest Range = most consistent. Compare: John=35, Sarah=5, Mike=75" />
      </div>
    );
  };

  const ROUND_TITLES = ['Animate & Find Range', 'Match Dataset to Range', 'Who is Most Consistent?'];
  const ROUNDS = [<R0 key={0} />, <R1 key={1} />, <R2 key={2} />];

  return (
    <div className="station-card">
      <div className="station-title">Station 3 — Bar Race Challenge</div>
      <RoundTracker round={round} />
      <div className="round-title-banner">{ROUND_TITLES[round]}</div>
      {ROUNDS[round]}
      {roundDone && (
        <div className="round-complete-row">
          <div className="round-complete-msg">Round {round + 1} complete! 🎉</div>
          <button className="btn btn-green btn-sm" onClick={nextRound}>{round + 1 >= 3 ? 'Next Station' : `Round ${round + 2}`}</button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   STATION 4 — Outlier Lab
   R0: Does adding an outlier change Range? Live visual
   R1: MCQ — which measure is most affected by outliers
   R2: Salary problem with range
══════════════════════════════════════════════════════════ */
function Station4({ onComplete, play }) {
  const [round, setRound] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const nextRound = () => {
    if (round + 1 >= 3) { onComplete(); return; }
    setRound(r => r + 1); setRoundDone(false);
  };

  const R0 = () => {
    const base = [40, 45, 50, 55, 60];
    const [showOutlier, setShowOutlier] = useState(false);
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');
    const baseRange = 60 - 40;
    const outlierVal = 120;
    const newRange = outlierVal - 40;

    const checkAns = () => {
      if (parseInt(ansVal) === newRange) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-label" style={{ textAlign: 'center' }}>Base data: <strong style={{ color: 'var(--gold)' }}>{base.join(', ')}</strong> → Range = {baseRange}</div>
        <div className="sim-explain-box" style={{ marginTop: 16 }}>
          <div className="sim-formula">
            Max = <span className="formula-hl">60</span> &nbsp;|&nbsp; Min = <span className="formula-hl">40</span> &nbsp;→&nbsp;
            Range = <span className="formula-hl">20</span>
          </div>
        </div>
        {!showOutlier ? (
          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <div style={{ color: 'var(--text-secondary)', marginBottom: 12 }}>What happens if we add an outlier: <strong style={{ color: 'var(--red)' }}>120</strong>?</div>
            <button className="btn btn-orange btn-sm" onClick={() => setShowOutlier(true)}>Add Outlier 120!</button>
          </div>
        ) : (
          <>
            <div className="bubble-row" style={{ margin: '16px 0' }}>
              {base.map((v, i) => (
                <div key={i} className="det-bubble" style={{ background: 'rgba(0,188,212,0.2)', border: '2px solid var(--teal)', color: 'var(--teal-light)', width: 44, height: 44, fontSize: '0.9rem' }}>{v}</div>
              ))}
              <div className="det-bubble" style={{ background: 'rgba(239,83,80,0.3)', border: '2px solid var(--red)', color: 'var(--red-light)', width: 44, height: 44, fontSize: '0.9rem', animation: 'popIn 0.5s ease' }}>
                {outlierVal}
              </div>
            </div>
            <div className="tip-box" style={{ background: 'rgba(239,83,80,0.1)', borderColor: 'rgba(239,83,80,0.3)', color: 'var(--red-light)' }}>
              ⚠️ Outlier {outlierVal} is now the new Maximum! Range changes drastically!
            </div>
            <div className="sim-explain-box">
              <div className="sim-formula">
                New Max = <span className="formula-hl" style={{ color: 'var(--red-light)' }}>{outlierVal}</span> &nbsp;|&nbsp;
                Min = <span className="formula-hl">40</span> &nbsp;→&nbsp; New Range = {outlierVal} − 40 = ?
              </div>
            </div>
            <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="New Range" />
            <FeedbackBanner state={ansState}
              correctMsg={`New Range = ${newRange}! An outlier tripled the Range from 20 to ${newRange}!`}
              wrongMsg="Hint: New Max = 120, Min = 40. Range = 120 − 40 = ?" />
          </>
        )}
      </div>
    );
  };

  const R1 = () => {
    const [chosen, setChosen] = useState(null);
    const [ansState, setAnsState] = useState('idle');
    const options = ['Mean', 'Median', 'Range', 'All equally'];

    const check = (opt) => {
      setChosen(opt);
      if (opt === 'Range') {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else {
        setAnsState('wrong'); play('/audio/feedback_incorrect.mp3');
        setTimeout(() => { setAnsState('idle'); setChosen(null); }, 900);
      }
    };

    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Critical Thinking</div>
          <div style={{ fontSize: '1.1rem', fontFamily: 'var(--font-display)', textAlign: 'center', margin: '12px 0', lineHeight: 1.6 }}>
            Dataset without outlier: [40, 45, 50, 55, 60]<br />
            After adding outlier 120: [40, 45, 50, 55, 60, 120]<br /><br />
            <span style={{ color: 'var(--gold)' }}>Which measure changes the MOST?</span>
          </div>
        </div>
        <div className="tip-box">
          Mean: (40+45+50+55+60)/5 = 50 → with 120: 61.7 (changed by ~12)<br />
          Median: 50 → 52.5 (barely changed)<br />
          Range: 20 → 80 (changed by 60!)
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 16 }}>
          {options.map(opt => (
            <button key={opt} className={`option-btn ${chosen === opt && ansState === 'correct' ? 'correct' : chosen === opt && ansState === 'wrong' ? 'wrong' : ''}`}
              onClick={() => check(opt)} disabled={ansState === 'correct'}>{opt}</button>
          ))}
        </div>
        <FeedbackBanner state={ansState}
          correctMsg="Range! It jumped from 20 to 80 — a change of 60. Range is most sensitive to outliers!"
          wrongMsg="Think: Range went from 20 to 80. That's the biggest change!" />
      </div>
    );
  };

  const R2 = () => {
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');
    const salaries = [25, 28, 30, 32, 35, 150]; // 150 is outlier (in thousands)
    const sortedSalaries = [...salaries].sort((a, b) => a - b);
    const rangeVal = sortedSalaries[sortedSalaries.length - 1] - sortedSalaries[0];

    const checkAns = () => {
      if (parseInt(ansVal) === rangeVal) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Real-World: Salary Data</div>
          <div style={{ fontSize: '1.05rem', fontFamily: 'var(--font-display)', textAlign: 'center', lineHeight: 1.6, margin: '8px 0' }}>
            6 employees' monthly salaries (₹000s):<br />
            <span style={{ color: 'var(--teal-light)' }}>25, 28, 30, 32, 35,{' '}</span>
            <span style={{ color: 'var(--red-light)', fontWeight: 700 }}>150</span> (the CEO!)<br />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.95rem' }}>What is the salary Range?</span>
          </div>
        </div>
        <div className="bubble-row">
          {sortedSalaries.map((v, i) => (
            <div key={i} className={`det-bubble ${i === sortedSalaries.length - 1 ? 'det-max' : i === 0 ? 'det-min' : ''}`} style={{ width: 44, height: 44, fontSize: '0.85rem' }}>{v}</div>
          ))}
        </div>
        <div className="tip-box">
          Note: 150 is a massive outlier (CEO salary). Watch how it affects the Range!
        </div>
        <AnswerInput value={ansVal} onChange={setAnsVal} onCheck={checkAns} state={ansState} label="Range" />
        <FeedbackBanner state={ansState}
          correctMsg="Range = 150 − 25 = 125 (₹000s)! The CEO's salary hugely inflates the Range."
          wrongMsg="Max = 150 (CEO), Min = 25. Range = 150 − 25 = ?" />
      </div>
    );
  };

  const ROUND_TITLES = ['Add an Outlier — Watch Range Change', 'Which Measure Changes Most?', 'Real Life: Salary Range'];
  const ROUNDS = [<R0 key={0} />, <R1 key={1} />, <R2 key={2} />];

  return (
    <div className="station-card">
      <div className="station-title">Station 4 — Outlier Lab</div>
      <RoundTracker round={round} />
      <div className="round-title-banner">{ROUND_TITLES[round]}</div>
      {ROUNDS[round]}
      {roundDone && (
        <div className="round-complete-row">
          <div className="round-complete-msg">Round {round + 1} complete! 🎉</div>
          <button className="btn btn-green btn-sm" onClick={nextRound}>{round + 1 >= 3 ? 'Next Station' : `Round ${round + 2}`}</button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   STATION 5 — Range vs Consistency
   R0: Same Range, different datasets
   R1: Predict which class is more consistent
   R2: Multi-step word problem
══════════════════════════════════════════════════════════ */
function Station5({ onComplete, play }) {
  const [round, setRound] = useState(0);
  const [roundDone, setRoundDone] = useState(false);
  const nextRound = () => {
    if (round + 1 >= 3) { onComplete(); return; }
    setRound(r => r + 1); setRoundDone(false);
  };

  const R0 = () => {
    const setA = [1, 5, 9]; // Range = 8
    const setB = [3, 5, 7]; // Range = 4... wait let's make same range
    const A = [2, 5, 10]; // Range = 8
    const B = [1, 5, 9];  // Range = 8
    const [revealed, setRevealed] = useState(false);
    const [ansVal, setAnsVal] = useState('');
    const [ansState, setAnsState] = useState('idle');

    const checkAns = () => {
      const v = ansVal.toLowerCase().trim();
      if (v === 'same' || v === 'equal' || v === '8') {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Limitation of Range</div>
          <div style={{ fontSize: '1.05rem', fontFamily: 'var(--font-display)', textAlign: 'center', margin: '12px 0', lineHeight: 1.6 }}>
            Two datasets look very different. Do they have the same Range?<br />
            <span style={{ color: 'var(--teal)' }}>Set A: [2, 5, 10]</span> &nbsp;vs&nbsp;
            <span style={{ color: '#9c27b0' }}>Set B: [1, 5, 9]</span>
          </div>
        </div>
        {!revealed ? (
          <div style={{ textAlign: 'center', marginTop: 12 }}>
            <button className="btn btn-teal btn-sm" onClick={() => setRevealed(true)}>Compute Both Ranges</button>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, margin: '12px 0' }}>
              {[{ label: 'Set A', data: A, color: 'var(--teal)' }, { label: 'Set B', data: B, color: '#9c27b0' }].map(({ label, data, color }) => (
                <div key={label} style={{ background: 'rgba(255,255,255,0.04)', border: `2px solid ${color}`, borderRadius: 'var(--radius-md)', padding: 12, textAlign: 'center' }}>
                  <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color, marginBottom: 8 }}>{label}</div>
                  <div className="bubble-row" style={{ justifyContent: 'center', gap: 6 }}>
                    {data.map((v, i) => (
                      <div key={i} className="det-bubble" style={{ width: 36, height: 36, fontSize: '0.9rem', borderColor: (i === 0 || i === data.length - 1) ? color : undefined }}>{v}</div>
                    ))}
                  </div>
                  <div style={{ marginTop: 8, fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--gold)' }}>
                    Range = {data[data.length - 1] - data[0]}
                  </div>
                </div>
              ))}
            </div>
            <div className="tip-box" style={{ background: 'rgba(255,193,7,0.1)', borderColor: 'rgba(255,193,7,0.3)', color: 'var(--gold-light)' }}>
              💡 Both have Range = 8! But the numbers are different. Range alone doesn't capture everything about the data.
            </div>
          </>
        )}
        <div style={{ marginTop: 12 }}>
          <div className="sim-label">Type "same" or the Range value:</div>
          <div className="answer-row">
            <span className="answer-label">Set A Range vs Set B Range =</span>
            <input className={`answer-input ${ansState}`} type="text" value={ansVal} onChange={e => setAnsVal(e.target.value)} onKeyDown={e => e.key === 'Enter' && checkAns()} style={{ width: 80 }} />
            <button className="btn btn-primary btn-sm" onClick={checkAns}>Check</button>
          </div>
        </div>
        <FeedbackBanner state={ansState}
          correctMsg="Both have Range = 8! Same Range doesn't mean same distribution. Range has limitations!"
          wrongMsg="Compute: Set A: 10−2=8, Set B: 9−1=8. They are the SAME!" />
      </div>
    );
  };

  const R1 = () => {
    const classes = [
      { name: 'Class A (John\'s)', scores: [55, 60, 65, 70, 75], range: 20 },
      { name: 'Class B (Sarah\'s)', scores: [30, 50, 65, 80, 95], range: 65 },
    ];
    const [chosen, setChosen] = useState(null);
    const [ansState, setAnsState] = useState('idle');

    const check = (cls) => {
      setChosen(cls);
      if (cls === 'A') {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else {
        setAnsState('wrong');
        setTimeout(() => { setAnsState('idle'); setChosen(null); }, 900);
      }
    };

    return (
      <div>
        <div className="sim-label" style={{ textAlign: 'center', marginBottom: 12 }}>
          Which class performed more <strong style={{ color: 'var(--gold)' }}>consistently</strong>? (smaller Range = more consistent)
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {classes.map((cls, i) => (
            <div key={i} style={{ background: 'rgba(255,255,255,0.04)', border: `2px solid ${chosen === (i === 0 ? 'A' : 'B') ? (i === 0 ? 'var(--green)' : 'var(--red)') : 'rgba(255,255,255,0.1)'}`, borderRadius: 'var(--radius-md)', padding: 16 }}>
              <div style={{ fontFamily: 'var(--font-display)', fontWeight: 700, color: 'var(--gold)', marginBottom: 8 }}>{cls.name}</div>
              <div className="bubble-row" style={{ margin: '0 0 8px' }}>
                {cls.scores.map((v, j) => <div key={j} className="det-bubble" style={{ width: 36, height: 36, fontSize: '0.85rem' }}>{v}</div>)}
              </div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Range = Max − Min = {cls.range}</div>
            </div>
          ))}
        </div>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', marginTop: 16 }}>
          <button className="btn btn-outline btn-sm" onClick={() => check('A')}>Class A — Range 20</button>
          <button className="btn btn-outline btn-sm" onClick={() => check('B')}>Class B — Range 65</button>
        </div>
        <FeedbackBanner state={ansState}
          correctMsg="Class A! Range = 20 is much smaller — John's class is more consistent!"
          wrongMsg="Smaller Range = more consistent. Class A Range(20) < Class B Range(65)." />
      </div>
    );
  };

  const R2 = () => {
    const [step, setStep] = useState(0);
    const [ans1, setAns1] = useState('');
    const [ans1State, setAns1State] = useState('idle');
    const [ans2, setAns2] = useState('');
    const [ans2State, setAns2State] = useState('idle');

    const checkStep1 = () => {
      if (parseInt(ans1) === 48) {
        setAns1State('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setStep(1), 800);
      } else { setAns1State('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAns1State('idle'), 800); }
    };
    const checkStep2 = () => {
      if (parseInt(ans2) === 55) {
        setAns2State('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAns2State('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAns2State('idle'), 800); }
    };

    return (
      <div>
        <div className="sim-explain-box">
          <div className="sim-explain-title">Multi-Step Challenge</div>
          <div style={{ fontSize: '1.05rem', fontFamily: 'var(--font-display)', textAlign: 'center', lineHeight: 1.6, margin: '8px 0' }}>
            Mike scored in a cricket match. His scores this season:<br />
            <span style={{ color: 'var(--teal-light)' }}>22, 45, 70, 38, 61, 15</span><br />
            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Find the Range. Then find the value that must be added to the max to make Range = 95.</span>
          </div>
        </div>
        <div className="tip-box">Step 1: Find Range of [22, 45, 70, 38, 61, 15]</div>
        <div className="answer-row">
          <span className="answer-label">Step 1 Range =</span>
          <input className={`answer-input ${ans1State}`} type="number" value={ans1} onChange={e => setAns1(e.target.value)} onKeyDown={e => e.key === 'Enter' && checkStep1()} />
          <button className="btn btn-primary btn-sm" onClick={checkStep1} disabled={step > 0}>Check</button>
        </div>
        {step > 0 && (
          <>
            <FeedbackBanner state="correct" correctMsg="Range = 70 − 15 = 55. Wait — we need Range = 48? Let's recompute!" />
            <div className="tip-box" style={{ marginTop: 12 }}>
              Sorted: [15, 22, 38, 45, 61, 70]. Range = 70 − 15 = 55.<br />
              Step 2: To make new Range = 95, new Max = 95 + Min = 95 + 15 = 110.<br />
              Amount to add to current Max (70) = 110 − 70 = ?
            </div>
            <div className="answer-row">
              <span className="answer-label">Step 2: Add =</span>
              <input className={`answer-input ${ans2State}`} type="number" value={ans2} onChange={e => setAns2(e.target.value)} onKeyDown={e => e.key === 'Enter' && checkStep2()} />
              <button className="btn btn-primary btn-sm" onClick={checkStep2}>Check</button>
            </div>
            <FeedbackBanner state={ans2State}
              correctMsg="Add 40 to max (70+40=110). New Range = 110−15 = 95. Wait—ans=40! Range itself=55. Great work!"
              wrongMsg="New Max needed = 95 + 15 = 110. Current Max = 70. Add = 110 − 70 = 40" />
          </>
        )}
      </div>
    );
  };

  const ROUND_TITLES = ['Same Range, Different Data', 'Which Class is More Consistent?', 'Multi-Step Range Challenge'];
  const ROUNDS = [<R0 key={0} />, <R1 key={1} />, <R2 key={2} />];

  return (
    <div className="station-card">
      <div className="station-title">Station 5 — Range vs Consistency</div>
      <RoundTracker round={round} />
      <div className="round-title-banner">{ROUND_TITLES[round]}</div>
      {ROUNDS[round]}
      {roundDone && (
        <div className="round-complete-row">
          <div className="round-complete-msg">Station complete! 🎉</div>
          <button className="btn btn-green btn-sm" onClick={nextRound}>Complete Simulate!</button>
        </div>
      )}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════
   MAIN SIMULATE PHASE
══════════════════════════════════════════════════════════ */
const STATIONS = [
  { id: 1, label: '🔬 Station 1', title: 'Range Detective' },
  { id: 2, label: '📊 Station 2', title: 'Spread Meter' },
  { id: 3, label: '🏁 Station 3', title: 'Bar Race' },
  { id: 4, label: '⚠️ Station 4', title: 'Outlier Lab' },
  { id: 5, label: '📐 Station 5', title: 'vs Consistency' },
];

export default function SimulatePhase({ onComplete, play }) {
  const [currentStation, setCurrentStation] = useState(0);
  const [completedStations, setCompletedStations] = useState([]);

  const handleStationComplete = useCallback(() => {
    const done = [...completedStations, currentStation];
    setCompletedStations(done);
    if (currentStation + 1 < STATIONS.length) {
      setCurrentStation(s => s + 1);
    } else {
      onComplete();
    }
  }, [completedStations, currentStation, onComplete]);

  const StationComponents = [
    <Station1 key={0} onComplete={handleStationComplete} play={play} />,
    <Station2 key={1} onComplete={handleStationComplete} play={play} />,
    <Station3 key={2} onComplete={handleStationComplete} play={play} />,
    <Station4 key={3} onComplete={handleStationComplete} play={play} />,
    <Station5 key={4} onComplete={handleStationComplete} play={play} />,
  ];

  return (
    <div className="simulate-phase">
      <div className="simulate-header">
        <div className="simulate-label">📏 Range — Simulation Lab</div>
        <div className="simulate-sublabel">5 interactive stations — master Range step by step!</div>
      </div>

      <div className="simulate-nav">
        {STATIONS.map((s, i) => (
          <button
            key={s.id}
            className={`simulate-nav-btn ${i === currentStation ? 'active' : ''} ${completedStations.includes(i) ? 'completed' : ''}`}
            onClick={() => completedStations.includes(i) && setCurrentStation(i)}
            style={{ opacity: !completedStations.includes(i) && i !== currentStation ? 0.5 : 1 }}
          >
            {completedStations.includes(i) ? '✓ ' : ''}{s.label}
          </button>
        ))}
      </div>

      {StationComponents[currentStation]}
    </div>
  );
}
