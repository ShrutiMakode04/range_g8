/**
 * patch-simulate.mjs
 * Adds ONLY feedback audio (Very good / Incorrect) to SimulatePhase.
 * No question-reading audio in stations — per user request.
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const FILE = path.join(__dirname, '..', 'src', 'components', 'SimulatePhase.jsx');

let src = fs.readFileSync(FILE, 'utf8');

function patch(from, to) {
  if (!src.includes(from)) {
    console.warn('⚠  skip (not found):', from.slice(0, 70).replace(/\n/g,'\\n'));
    return;
  }
  src = src.replace(from, to);
  console.log('✓', from.slice(0, 70).replace(/\n/g,'\\n'));
}

// Remove any stale S1_AUDIO useEffect already inserted
src = src.replace(/  const S1_AUDIO = \[.*?\];\n  useEffect\(\(\) => \{ play\(S1_AUDIO\[round\]\); \}, \[round\]\);\n/g, '');
src = src.replace(/  const S2_AUDIO = \[.*?\];\n  useEffect\(\(\) => \{ play\(S2_AUDIO\[round\]\); \}, \[round\]\);\n/g, '');

// ── Station2 R2 checkAns (temperature = 22) ──
patch(
`    const checkAns = () => {
      if (parseInt(ansVal) === 22) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };`,
`    const checkAns = () => {
      if (parseInt(ansVal) === 22) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };`
);

// ── Station3 signature ──
patch(
  `function Station3({ onComplete }) {`,
  `function Station3({ onComplete, play }) {`
);

// ── Station3 R0 checkAns (heights rangeVal) ──
patch(
`    const checkAns = () => {
      if (parseInt(ansVal) === rangeVal) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };`,
`    const checkAns = () => {
      if (parseInt(ansVal) === rangeVal) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };`
);

// ── Station3 R1 checkMatches ──
patch(
`    const checkMatches = () => {
      const correct = datasets.every((d, i) => matches[i] === d.range);
      setChecked(true);
      setResult(correct);
      if (correct) setTimeout(() => setRoundDone(true), 1000);
      else setTimeout(() => { setChecked(false); setResult(null); setMatches({ 0: null, 1: null, 2: null }); }, 1500);
    };`,
`    const checkMatches = () => {
      const correct = datasets.every((d, i) => matches[i] === d.range);
      setChecked(true);
      setResult(correct);
      if (correct) { play('/audio/feedback_correct.mp3'); setTimeout(() => setRoundDone(true), 1000); }
      else { play('/audio/feedback_incorrect.mp3'); setTimeout(() => { setChecked(false); setResult(null); setMatches({ 0: null, 1: null, 2: null }); }, 1500); }
    };`
);

// ── Station3 R2 checkAnswer (most consistent = Sarah) ──
patch(
`    const checkAnswer = (player) => {
      setChosen(player);
      if (player === 'Sarah') {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else {
        setAnsState('wrong');
        setTimeout(() => { setAnsState('idle'); setChosen(null); }, 900);
      }
    };`,
`    const checkAnswer = (player) => {
      setChosen(player);
      if (player === 'Sarah') {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else {
        setAnsState('wrong'); play('/audio/feedback_incorrect.mp3');
        setTimeout(() => { setAnsState('idle'); setChosen(null); }, 900);
      }
    };`
);

// ── Station4 signature ──
patch(
  `function Station4({ onComplete }) {`,
  `function Station4({ onComplete, play }) {`
);

// ── Station4 R0 checkAns (newRange = 80) ──
patch(
`    const checkAns = () => {
      if (parseInt(ansVal) === newRange) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };`,
`    const checkAns = () => {
      if (parseInt(ansVal) === newRange) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };`
);

// ── Station4 R1 check (opt === 'Range') ──
patch(
`    const check = (opt) => {
      setChosen(opt);
      if (opt === 'Range') {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else {
        setAnsState('wrong');
        setTimeout(() => { setAnsState('idle'); setChosen(null); }, 900);
      }
    };`,
`    const check = (opt) => {
      setChosen(opt);
      if (opt === 'Range') {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else {
        setAnsState('wrong'); play('/audio/feedback_incorrect.mp3');
        setTimeout(() => { setAnsState('idle'); setChosen(null); }, 900);
      }
    };`
);

// ── Station4 R2 checkAns (salary range = 125) ──
patch(
`    const checkAns = () => {
      if (parseInt(ansVal) === 125) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };`,
`    const checkAns = () => {
      if (parseInt(ansVal) === 125) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };`
);

// ── Station5 signature ──
patch(
  `function Station5({ onComplete }) {`,
  `function Station5({ onComplete, play }) {`
);

// ── Station5 R0 checkAns (same range) ──
patch(
`    const checkAns = () => {
      const v = ansVal.trim().toLowerCase();
      const correct = v === 'same' || v === '8';
      if (correct) {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); setTimeout(() => setAnsState('idle'), 800); }
    };`,
`    const checkAns = () => {
      const v = ansVal.trim().toLowerCase();
      const correct = v === 'same' || v === '8';
      if (correct) {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAnsState('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAnsState('idle'), 800); }
    };`
);

// ── Station5 R1 check (cls === 'A') ──
patch(
`    const check = (cls) => {
      if (cls === 'A') {
        setAnsState('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else {
        setAnsState('wrong');
        setTimeout(() => { setAnsState('idle'); setChosen(null); }, 900);
      }
    };`,
`    const check = (cls) => {
      if (cls === 'A') {
        setAnsState('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else {
        setAnsState('wrong'); play('/audio/feedback_incorrect.mp3');
        setTimeout(() => { setAnsState('idle'); setChosen(null); }, 900);
      }
    };`
);

// ── Station5 R2 checkStep1 ──
patch(
`    const checkStep1 = () => {
      if (parseInt(ans1) === 55) {
        setAns1State('correct');
        setTimeout(() => setStep(1), 600);
      } else { setAns1State('wrong'); setTimeout(() => setAns1State('idle'), 800); }
    };`,
`    const checkStep1 = () => {
      if (parseInt(ans1) === 55) {
        setAns1State('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setStep(1), 600);
      } else { setAns1State('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAns1State('idle'), 800); }
    };`
);

// ── Station5 R2 checkStep2 ──
patch(
`    const checkStep2 = () => {
      if (parseInt(ans2) === 25) {
        setAns2State('correct');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAns2State('wrong'); setTimeout(() => setAns2State('idle'), 800); }
    };`,
`    const checkStep2 = () => {
      if (parseInt(ans2) === 25) {
        setAns2State('correct'); play('/audio/feedback_correct.mp3');
        setTimeout(() => setRoundDone(true), 800);
      } else { setAns2State('wrong'); play('/audio/feedback_incorrect.mp3'); setTimeout(() => setAns2State('idle'), 800); }
    };`
);

// ── SimulatePhase main: add play prop + pass to stations ──
patch(
  `export default function SimulatePhase({ onComplete }) {`,
  `export default function SimulatePhase({ onComplete, play }) {`
);

patch(
`  const StationComponents = [
    <Station1 key={0} onComplete={handleStationComplete} />,
    <Station2 key={1} onComplete={handleStationComplete} />,
    <Station3 key={2} onComplete={handleStationComplete} />,
    <Station4 key={3} onComplete={handleStationComplete} />,
    <Station5 key={4} onComplete={handleStationComplete} />,
  ];`,
`  const StationComponents = [
    <Station1 key={0} onComplete={handleStationComplete} play={play} />,
    <Station2 key={1} onComplete={handleStationComplete} play={play} />,
    <Station3 key={2} onComplete={handleStationComplete} play={play} />,
    <Station4 key={3} onComplete={handleStationComplete} play={play} />,
    <Station5 key={4} onComplete={handleStationComplete} play={play} />,
  ];`
);

// Also strip S1 useEffect if it got added before (already there from previous partial edit)
// Remove old S1_AUDIO line if present
src = src.replace(
  `  const S1_AUDIO = ['/audio/sim_s1r0_question.mp3', '/audio/sim_s1r1_question.mp3', '/audio/sim_s1r2_question.mp3'];\n  useEffect(() => { play(S1_AUDIO[round]); }, [round]);\n`,
  ''
);
src = src.replace(
  `  const S2_AUDIO = ['/audio/sim_s2r0_question.mp3', '/audio/sim_s2r1_question.mp3', '/audio/sim_s2r2_question.mp3'];\n  useEffect(() => { play(S2_AUDIO[round]); }, [round]);\n`,
  ''
);

fs.writeFileSync(FILE, src, 'utf8');
console.log('\n✅ SimulatePhase patched — only feedback audio (Very good / Incorrect), no question reading.');
