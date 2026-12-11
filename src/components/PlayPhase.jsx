import { useState, useCallback, useEffect } from 'react';

// ══════════════════════════════════════════════════
//  QUESTION BANK — 8 Cards × 10 Questions each
//  All 80 questions unique, topic: RANGE
// ══════════════════════════════════════════════════
const CARD_DATA = [
  {
    id: 'c1',
    name: 'Starter',
    icon: '🌱',
    color: '#4caf50',
    desc: 'Basic Range concepts',
    questions: [
      { q: 'What is the Range of [3, 7, 11, 15, 19]?', opts: ['12', '16', '19', '8'], ans: '16', hint: 'Range = Max − Min = 19 − 3 = 16.' },
      { q: 'Range = _____ − _____', opts: ['Max − Min', 'Min − Max', 'Sum − Count', 'First − Last'], ans: 'Max − Min', hint: 'Range is always Maximum minus Minimum.' },
      { q: 'What is the Range of [5, 10, 15, 20, 25]?', opts: ['15', '20', '25', '10'], ans: '20', hint: 'Range = 25 − 5 = 20.' },
      { q: 'What is the Range of [8, 8, 8, 8, 8]?', opts: ['8', '0', '40', '1'], ans: '0', hint: 'All values same: Max = Min = 8, Range = 8 − 8 = 0.' },
      { q: 'What is the Range of [2, 9, 4, 7, 1]?', opts: ['7', '8', '9', '5'], ans: '8', hint: 'Max=9, Min=1. Range = 9 − 1 = 8.' },
      { q: 'Range measures the _____ of data.', opts: ['Average', 'Middle', 'Spread', 'Count'], ans: 'Spread', hint: 'Range tells us how spread out the data is.' },
      { q: 'What is the Range of [100, 200, 300]?', opts: ['100', '200', '150', '300'], ans: '200', hint: 'Range = 300 − 100 = 200.' },
      { q: 'What is the Range of [10, 20]?', opts: ['5', '10', '20', '30'], ans: '10', hint: 'Range = 20 − 10 = 10.' },
      { q: 'If Range is 0, all values are...?', opts: ['Zero', 'Identical', 'Sorted', 'Negative'], ans: 'Identical', hint: 'Range = 0 means Max = Min, so all values are the same.' },
      { q: 'What is the Range of [50, 30, 70, 10, 90]?', opts: ['40', '60', '80', '50'], ans: '80', hint: 'Max=90, Min=10. Range = 90 − 10 = 80.' },
    ],
  },
  {
    id: 'c2',
    name: 'Find Max & Min',
    icon: '🔎',
    color: '#2196f3',
    desc: 'Identify Max and Min',
    questions: [
      { q: 'In [4, 17, 9, 25, 3], what is the Maximum?', opts: ['9', '17', '25', '3'], ans: '25', hint: 'Look for the largest value: 25.' },
      { q: 'In [4, 17, 9, 25, 3], what is the Minimum?', opts: ['4', '3', '9', '1'], ans: '3', hint: 'Look for the smallest value: 3.' },
      { q: 'Range of [4, 17, 9, 25, 3] is?', opts: ['22', '21', '23', '20'], ans: '22', hint: 'Max=25, Min=3. Range = 25 − 3 = 22.' },
      { q: 'In [−5, 0, 3, −2, 7], the Minimum is?', opts: ['0', '−2', '−5', '3'], ans: '−5', hint: 'The most negative value is the minimum: −5.' },
      { q: 'In [−5, 0, 3, −2, 7], the Range is?', opts: ['7', '10', '12', '5'], ans: '12', hint: 'Max=7, Min=−5. Range = 7 − (−5) = 7 + 5 = 12.' },
      { q: 'What is the Range of [0.5, 1.5, 2.5, 3.5]?', opts: ['2.5', '3', '1', '1.5'], ans: '3', hint: 'Max=3.5, Min=0.5. Range = 3.5 − 0.5 = 3.' },
      { q: 'In [45, 23, 67, 12, 89, 34], the Maximum is?', opts: ['67', '89', '45', '34'], ans: '89', hint: 'The largest value is 89.' },
      { q: 'Range of [45, 23, 67, 12, 89, 34] is?', opts: ['66', '77', '55', '44'], ans: '77', hint: 'Max=89, Min=12. Range = 89 − 12 = 77.' },
      { q: 'What is the Range of [1000, 999, 1001, 998, 1002]?', opts: ['2', '3', '4', '1'], ans: '4', hint: 'Max=1002, Min=998. Range = 1002 − 998 = 4.' },
      { q: 'In [7, 7, 7, 7, 14], what is the Range?', opts: ['0', '7', '14', '21'], ans: '7', hint: 'Max=14, Min=7. Range = 14 − 7 = 7.' },
    ],
  },
  {
    id: 'c3',
    name: 'Sort & Solve',
    icon: '🔀',
    color: '#9c27b0',
    desc: 'Sort then compute Range',
    questions: [
      { q: 'Find Range of unsorted [15, 3, 9, 7, 21].', opts: ['14', '18', '12', '16'], ans: '18', hint: 'Sort: [3,7,9,15,21]. Max=21, Min=3. Range=18.' },
      { q: 'Find Range of [32, 18, 25, 10, 42].', opts: ['32', '22', '30', '24'], ans: '32', hint: 'Max=42, Min=10. Range = 42 − 10 = 32.' },
      { q: 'Find Range of [100, 55, 80, 30, 65].', opts: ['65', '55', '70', '45'], ans: '70', hint: 'Max=100, Min=30. Range = 100 − 30 = 70.' },
      { q: 'Find Range of [8, 2, 14, 6, 10, 4].', opts: ['10', '12', '14', '8'], ans: '12', hint: 'Max=14, Min=2. Range = 14 − 2 = 12.' },
      { q: 'Find Range of [45, 23, 67, 12, 89].', opts: ['55', '65', '77', '45'], ans: '77', hint: 'Max=89, Min=12. Range = 89 − 12 = 77.' },
      { q: 'Find Range of [5, 1, 3, 7, 9, 11, 13].', opts: ['10', '12', '8', '13'], ans: '12', hint: 'Max=13, Min=1. Range = 13 − 1 = 12.' },
      { q: 'Find Range of [18, 6, 12, 24, 30].', opts: ['24', '18', '20', '12'], ans: '24', hint: 'Max=30, Min=6. Range = 30 − 6 = 24.' },
      { q: 'Find Range of [70, 40, 10, 50, 30, 60].', opts: ['50', '55', '60', '40'], ans: '60', hint: 'Max=70, Min=10. Range = 70 − 10 = 60.' },
      { q: 'Find Range of [19, 5, 11, 17, 3].', opts: ['14', '16', '11', '19'], ans: '16', hint: 'Max=19, Min=3. Range = 19 − 3 = 16.' },
      { q: 'Find Range of [200, 50, 150, 100, 75].', opts: ['125', '150', '100', '175'], ans: '150', hint: 'Max=200, Min=50. Range = 200 − 50 = 150.' },
    ],
  },
  {
    id: 'c4',
    name: 'Real Life',
    icon: '🏙️',
    color: '#ff5722',
    desc: 'Word problems',
    questions: [
      { q: "Mike's test scores: 72, 85, 91, 78, 68. What is the Range?", opts: ['19', '23', '15', '21'], ans: '23', hint: 'Max=91, Min=68. Range = 91 − 68 = 23.' },
      { q: "Sarah bought books for ₹120, ₹95, ₹140, ₹85, ₹110. What is the Range of prices?", opts: ['₹55', '₹45', '₹65', '₹60'], ans: '₹55', hint: 'Max=140, Min=85. Range = 140 − 85 = 55.' },
      { q: "John measured heights: 142, 158, 149, 165, 153 cm. What is the Range?", opts: ['16', '21', '23', '19'], ans: '23', hint: 'Max=165, Min=142. Range = 165 − 142 = 23 cm.' },
      { q: "7 students scored: 60, 75, 80, 55, 70, 90, 65. What is the Range?", opts: ['30', '35', '25', '40'], ans: '35', hint: 'Max=90, Min=55. Range = 90 − 55 = 35.' },
      { q: "Daily steps for 5 days: 8200, 7500, 9100, 6800, 8500. What is the Range?", opts: ['2000', '2300', '1800', '2500'], ans: '2300', hint: 'Max=9100, Min=6800. Range = 9100 − 6800 = 2300.' },
      { q: "Monthly salaries (₹000s): 25, 30, 22, 35, 28, 40. What is the Range?", opts: ['18', '15', '12', '20'], ans: '18', hint: 'Max=40, Min=22. Range = 40 − 22 = 18.' },
      { q: "Rainfall (mm) over 5 days: 12, 5, 18, 9, 15. What is the Range?", opts: ['10', '11', '13', '12'], ans: '13', hint: 'Max=18, Min=5. Range = 18 − 5 = 13.' },
      { q: "Cricket scores: 45, 72, 61, 88, 33, 55. What is the Range?", opts: ['55', '43', '50', '48'], ans: '55', hint: 'Max=88, Min=33. Range = 88 − 33 = 55.' },
      { q: "Temperatures (°C): 28, 32, 25, 30, 27, 36. What is the Range?", opts: ['9', '11', '8', '13'], ans: '11', hint: 'Max=36, Min=25. Range = 36 − 25 = 11.' },
      { q: "Ages of group members: 13, 15, 12, 16, 14, 11. What is the Range?", opts: ['4', '5', '3', '6'], ans: '5', hint: 'Max=16, Min=11. Range = 16 − 11 = 5.' },
    ],
  },
  {
    id: 'c5',
    name: 'Formula',
    icon: '📐',
    color: '#00bcd4',
    desc: 'Rules & properties',
    questions: [
      { q: 'If Range = 20 and Min = 15, what is Max?', opts: ['30', '35', '25', '20'], ans: '35', hint: 'Max = Range + Min = 20 + 15 = 35.' },
      { q: 'If Range = 50 and Max = 90, what is Min?', opts: ['40', '50', '30', '45'], ans: '40', hint: 'Min = Max − Range = 90 − 50 = 40.' },
      { q: 'Adding 5 to ALL values in a dataset will...', opts: ['Increase Range by 5', 'Keep Range same', 'Double Range', 'Halve Range'], ans: 'Keep Range same', hint: 'Adding same value to all: Max+5−(Min+5) = Max−Min. Range unchanged.' },
      { q: 'Multiplying ALL values by 3 will...', opts: ['Increase Range by 3', 'Keep Range same', 'Triple Range', 'Add 3 to Range'], ans: 'Triple Range', hint: 'New Range = 3×Max − 3×Min = 3×(Max−Min) = 3 × original Range.' },
      { q: 'The Range can NEVER be...', opts: ['0', 'Negative', 'Very large', 'Equal to Max'], ans: 'Negative', hint: 'Max ≥ Min always, so Max − Min ≥ 0. Range is never negative.' },
      { q: 'If all data values are doubled, Range...', opts: ['Stays same', 'Doubles', 'Halves', 'Increases by 2'], ans: 'Doubles', hint: '2×Max − 2×Min = 2×(Max−Min). Range doubles.' },
      { q: 'Range of a single value dataset [42] is?', opts: ['42', '0', '21', 'Undefined'], ans: '0', hint: 'Only one value: Max = Min = 42. Range = 42 − 42 = 0.' },
      { q: 'If Range = R and you subtract 10 from all values, new Range is?', opts: ['R − 10', 'R + 10', 'R', '10'], ans: 'R', hint: 'Subtracting same value from all: (Max−10)−(Min−10) = Max−Min = R.' },
      { q: 'Dataset has Range 30. If we multiply all values by −1, what is new Range?', opts: ['−30', '30', '0', '15'], ans: '30', hint: 'Multiplying by −1 swaps Max and Min but |Range| stays 30.' },
      { q: 'Two datasets both have Range 10. Can they have different Medians?', opts: ['No', 'Yes', 'Only if same size', 'Never'], ans: 'Yes', hint: '[1,5,11] and [10,15,20] both have Range 10 but different medians.' },
    ],
  },
  {
    id: 'c6',
    name: 'Tricky',
    icon: '🧩',
    color: '#ff9800',
    desc: 'Challenge questions',
    questions: [
      { q: 'Range of [1, 2, 3, 4, 100] is?', opts: ['99', '100', '4', '98'], ans: '99', hint: 'Max=100, Min=1. Range = 100 − 1 = 99 (outlier effect!).' },
      { q: 'If the Range of [a, 10, 20] is 15, and Min is not a, what is a?', opts: ['5', '25', '15', '35'], ans: '25', hint: 'Min=10, Max=a. Range=15 → a = 10+15 = 25.' },
      { q: 'Adding ONE value to dataset [5,10,15,20] increases Range. The new value could be?', opts: ['10', '12', '25', '15'], ans: '25', hint: '25 becomes new Max: Range = 25 − 5 = 20 (was 15). Range increases.' },
      { q: 'Range of [2, 4, 6, 8, 10] is 8. If we add 12 to the dataset, new Range is?', opts: ['8', '10', '12', '14'], ans: '10', hint: 'New Max=12, Min=2. Range = 12 − 2 = 10.' },
      { q: 'John scored in 5 tests with Range=30. His lowest was 50. What could his highest be?', opts: ['70', '80', '30', '60'], ans: '80', hint: 'Max = Min + Range = 50 + 30 = 80.' },
      { q: 'Range of [10, 20, 30, 40, 50, 60, 70] is?', opts: ['60', '50', '70', '40'], ans: '60', hint: 'Max=70, Min=10. Range = 70 − 10 = 60.' },
      { q: 'If we REMOVE the largest value from [5,10,15,20,25], new Range is?', opts: ['20', '15', '25', '10'], ans: '15', hint: 'Remove 25: [5,10,15,20]. Range = 20 − 5 = 15.' },
      { q: "What is the Range of [−10, −5, 0, 5, 10]?", opts: ['10', '15', '20', '5'], ans: '20', hint: 'Max=10, Min=−10. Range = 10 − (−10) = 20.' },
      { q: 'Two datasets: A=[1,50,100], B=[40,50,60]. Which has larger Range?', opts: ['A', 'B', 'Same', 'Cannot tell'], ans: 'A', hint: 'A Range = 100−1 = 99. B Range = 60−40 = 20. A is larger.' },
      { q: 'Range of [n, n+5, n+10, n+15, n+20] for any positive n?', opts: ['5', '10', '20', 'n+20'], ans: '20', hint: 'Max = n+20, Min = n. Range = n+20 − n = 20 (n cancels!).' },
    ],
  },
  {
    id: 'c7',
    name: 'Compare',
    icon: '📊',
    color: '#607d8b',
    desc: 'Multi-dataset comparison',
    questions: [
      { q: 'Class A Range=15, Class B Range=35. Which is more consistent?', opts: ['Class A', 'Class B', 'Same consistency', 'Cannot determine'], ans: 'Class A', hint: 'Smaller Range = more consistent. Class A Range(15) < Class B Range(35).' },
      { q: 'John scores Range=10 each week. This means his scores...', opts: ['Never change', 'Are always consistent', 'Vary by at most 10 points', 'Are exactly 10'], ans: 'Vary by at most 10 points', hint: 'Range=10 means Max−Min=10; variation within 10.' },
      { q: 'Team A scores: [60,65,70,75,80], Range=20. Team B: [40,60,80,100,120], Range=80. Which team is more predictable?', opts: ['Team A', 'Team B', 'Equal', 'Need more data'], ans: 'Team A', hint: 'Range 20 < Range 80. Team A is more predictable.' },
      { q: 'Sarah improves her Range from 40 to 15 over a semester. This means her performance is...', opts: ['Worse', 'More consistent', 'Less consistent', 'Unchanged'], ans: 'More consistent', hint: 'Smaller Range = more consistent. Improvement!' },
      { q: 'Two stocks: Stock X daily Range=₹5, Stock Y daily Range=₹50. Which is riskier?', opts: ['Stock X', 'Stock Y', 'Same risk', 'Cannot tell'], ans: 'Stock Y', hint: 'Higher Range means more volatile/unpredictable = more risky.' },
      { q: 'John\'s weight over 6 months: 68,70,69,71,68,70 kg. Range?', opts: ['1', '2', '3', '4'], ans: '3', hint: 'Max=71, Min=68. Range = 71 − 68 = 3 kg.' },
      { q: 'Mike vs John: same average score of 70, Range(Mike)=50, Range(John)=5. Who performs more consistently?', opts: ['Mike', 'John', 'Same', 'Need more info'], ans: 'John', hint: 'John\'s Range(5) is much smaller → more consistent.' },
      { q: 'City A temperature: 20−35°C. City B: 18−36°C. Which city has larger temperature Range?', opts: ['City A', 'City B', 'Equal', 'Need more data'], ans: 'City B', hint: 'City A Range = 35−20=15. City B Range = 36−18=18. City B larger.' },
      { q: 'If we add the same value to all datasets, their relative Ranges...', opts: ['All change', 'Stay the same', 'Become equal', 'Double'], ans: 'Stay the same', hint: 'Adding constant shifts all values but doesn\'t change any Range.' },
      { q: 'Dataset [1,2,...,10] vs [5,6,...,15]. Which has larger Range?', opts: ['First', 'Second', 'Equal', 'Depends on n'], ans: 'Second', hint: 'First Range = 10−1 = 9. Second Range = 15−5 = 10. Second has the larger Range!' },
    ],
  },
  {
    id: 'c8',
    name: 'Master',
    icon: '🏆',
    color: '#ffc107',
    desc: 'Expert level',
    questions: [
      { q: 'Find the missing value x if Range of [x, 15, 20, 25] is 20 and x is the Min.', opts: ['5', '8', '10', '12'], ans: '5', hint: 'Min = Max − Range = 25 − 20 = 5. So x = 5.' },
      { q: 'Range of [2n, 4n, 6n, 8n, 10n] for n > 0?', opts: ['4n', '6n', '8n', '2n'], ans: '8n', hint: 'Max=10n, Min=2n. Range = 10n − 2n = 8n.' },
      { q: 'John says "If I add 5 to only the MAXIMUM value, Range increases by 5." Is he correct?', opts: ['Yes', 'No', 'Only sometimes', 'Need more info'], ans: 'Yes', hint: 'New Range = (Max+5) − Min = Max−Min+5. Range increases by 5.' },
      { q: 'Mike says "Range of [a,b,c,d,e] = Range of [a+k, b+k, c+k, d+k, e+k] for any k." Is Mike correct?', opts: ['Yes always', 'No', 'Only if k>0', 'Only if k<0'], ans: 'Yes always', hint: 'Adding k to all: (Max+k)−(Min+k) = Max−Min. Range unchanged.' },
      { q: 'Sarah scored 5 tests: Range=30, Mean=70. If her lowest score is 55, what is her highest?', opts: ['80', '85', '90', '75'], ans: '85', hint: 'Max = Min + Range = 55 + 30 = 85.' },
      { q: 'Mike has 9 scores with Range=40. He adds one new score of 95. If old Max was 90 and old Min was 50, new Range is?', opts: ['40', '45', '50', '55'], ans: '45', hint: 'New Max=95, Min=50. New Range = 95 − 50 = 45.' },
      { q: 'What is the Range of the first 10 natural numbers [1 to 10]?', opts: ['9', '10', '8', '5'], ans: '9', hint: 'Max=10, Min=1. Range = 10 − 1 = 9.' },
      { q: 'If Range of dataset A is 20 and we multiply all values by 4, new Range is?', opts: ['80', '24', '20', '40'], ans: '80', hint: 'Multiplying all by 4: new Range = 4 × 20 = 80.' },
      { q: 'John says "Median is ALWAYS between Min and Max." Is this correct?', opts: ['Yes always', 'No', 'Only for sorted data', 'Sometimes'], ans: 'Yes always', hint: 'By definition, Median is the middle value — always between Min and Max.' },
      { q: 'Range of [p, p+d, p+2d, p+3d, p+4d] for any p and d > 0?', opts: ['4d', 'd', 'p+4d', '4p'], ans: '4d', hint: 'Max = p+4d, Min = p. Range = p+4d − p = 4d.' },
    ],
  },
];

// ══════════════════════════════════════════════════
//  PlayPhase Component
// ══════════════════════════════════════════════════
export default function PlayPhase({ onComplete, play }) {
  const [view, setView] = useState('map');
  const [activeCard, setActiveCard] = useState(null);
  const [qIndex, setQIndex] = useState(0);
  const [selected, setSelected] = useState(null);
  const [answered, setAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [hearts, setHearts] = useState(3);
  const [xp, setXp] = useState(0);
  const [streak, setStreak] = useState(0);
  const [maxStreak, setMaxStreak] = useState(0);
  const [cardResults, setCardResults] = useState({});
  const [showXp, setShowXp] = useState(false);
  const [xpAmt, setXpAmt] = useState(0);
  const [cardScore, setCardScore] = useState(0);

  // Play practice intro once on mount
  useEffect(() => {
    const t = setTimeout(() => play('/audio/practice_intro.mp3'), 400);
    return () => clearTimeout(t);
  }, [play]);

  const isUnlocked = (idx) => {
    if (idx === 0) return true;
    return cardResults[CARD_DATA[idx - 1].id] !== undefined;
  };

  const startCard = useCallback((card) => {
    setActiveCard(card);
    setQIndex(0);
    setScore(0);
    setHearts(3);
    setStreak(0);
    setSelected(null);
    setAnswered(false);
    setCardScore(0);
    setView('quiz');
  }, []);

  const handleOption = useCallback((opt) => {
    if (answered) return;
    setSelected(opt);
    setAnswered(true);
    const correct = opt === activeCard.questions[qIndex].ans;
    if (correct) {
      const earned = 10 + streak * 2;
      setScore(s => s + 1);
      setCardScore(s => s + 1);
      setXp(x => x + earned);
      setStreak(s => {
        const ns = s + 1;
        setMaxStreak(m => Math.max(m, ns));
        return ns;
      });
      setXpAmt(earned);
      setShowXp(true);
      setTimeout(() => setShowXp(false), 1500);
      play('/audio/feedback_correct.mp3');
    } else {
      setHearts(h => h - 1);
      setStreak(0);
      play('/audio/feedback_incorrect.mp3');
    }
    setTimeout(() => {
      setAnswered(false);
      setSelected(null);
      const nextIdx = qIndex + 1;
      if (nextIdx >= activeCard.questions.length || hearts <= 1 && !correct) {
        const finalScore = correct ? cardScore + 1 : cardScore;
        const stars = finalScore >= 9 ? 3 : finalScore >= 7 ? 2 : finalScore >= 5 ? 1 : 0;
        setCardResults(r => ({ ...r, [activeCard.id]: { score: finalScore, total: activeCard.questions.length, stars } }));
        setView('cardResult');
      } else {
        setQIndex(nextIdx);
      }
    }, 1000);
  }, [answered, activeCard, qIndex, streak, hearts, cardScore]);

  const handleCardDone = useCallback(() => {
    const allDone = CARD_DATA.every(c => cardResults[c.id] !== undefined);
    if (allDone) {
      const totalScore = Object.values(cardResults).reduce((a, r) => a + r.score, 0);
      const totalAns = Object.values(cardResults).reduce((a, r) => a + r.total, 0);
      onComplete({ score: totalScore, totalAnswered: totalAns, xp, maxStreak, worldResults: cardResults });
    } else {
      setView('map');
    }
  }, [cardResults, xp, maxStreak, onComplete]);

  const q = activeCard?.questions[qIndex];
  const progress = qIndex / (activeCard?.questions.length || 10);

  // ── MAP VIEW ──────────────────────────────────────────────
  if (view === 'map') {
    const allDone = CARD_DATA.every(c => cardResults[c.id] !== undefined);
    return (
      <div className="play-phase">
        <div className="play-header">
          <h2 className="play-title">🎮 Practice Phase</h2>
          <div className="play-subtitle">Complete all 8 cards — 10 unique Range questions each!</div>
          <div className="play-xp-badge">⚡ {xp} XP earned</div>
        </div>

        <div className="card-grid">
          {CARD_DATA.map((card, i) => {
            const unlocked = isUnlocked(i);
            const result = cardResults[card.id];
            return (
              <div
                key={card.id}
                className={`play-card ${!unlocked ? 'locked' : ''} ${result ? 'completed' : ''}`}
                onClick={() => unlocked && startCard(card)}
                style={{ '--world-color': card.color, borderColor: result ? 'var(--green)' : undefined }}
                id={`card-${card.id}`}
              >
                {!unlocked && <div className="play-card-lock">🔒</div>}
                <div className="play-card-icon" style={{ fontSize: '2rem' }}>{card.icon}</div>
                <div className="play-card-name" style={{ color: card.color }}>{card.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{card.desc}</div>
                {result && (
                  <div className="play-card-stars">
                    {[1,2,3].map(s => (
                      <span key={s} style={{ opacity: s <= result.stars ? 1 : 0.2 }}>⭐</span>
                    ))}
                  </div>
                )}
                {result && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--green-light)' }}>
                    {result.score}/{result.total}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {allDone && (
          <button className="btn btn-green btn-lg" onClick={() => {
            const totalScore = Object.values(cardResults).reduce((a, r) => a + r.score, 0);
            const totalAns = Object.values(cardResults).reduce((a, r) => a + r.total, 0);
            onComplete({ score: totalScore, totalAnswered: totalAns, xp, maxStreak, worldResults: cardResults });
          }}>
            🏆 Complete Practice!
          </button>
        )}
      </div>
    );
  }

  // ── CARD RESULT VIEW ──────────────────────────────────────
  if (view === 'cardResult') {
    const result = cardResults[activeCard.id];
    return (
      <div className="play-phase" style={{ justifyContent: 'center' }}>
        <div className="world-complete-card">
          <div className="world-complete-icon">{activeCard.icon}</div>
          <div className="world-complete-title">{activeCard.name} Complete!</div>
          <div className="world-complete-score">{result?.score}/{activeCard.questions.length}</div>
          <div className="world-complete-stars">
            {[1,2,3].map(s => (
              <span key={s} className={`world-star ${s <= (result?.stars || 0) ? 'earned' : ''}`} style={{ animationDelay: `${s * 0.2}s` }}>⭐</span>
            ))}
          </div>
          <div style={{ color: 'var(--gold)', margin: '8px 0 16px', fontWeight: 600 }}>+{xpAmt || 10} XP</div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.95rem', marginBottom: 20 }}>
            {result?.score >= 9 ? '🌟 Outstanding! You are a Range Master!' :
             result?.score >= 7 ? '💪 Great job! Keep it up!' :
             result?.score >= 5 ? '😊 Good effort! Try again to improve!' :
             '📚 Keep practicing — you will get it!'}
          </div>
          <button className="btn btn-primary btn-lg" onClick={handleCardDone}>
            {CARD_DATA.every(c => cardResults[c.id] !== undefined) ? '🏆 Finish!' : '→ Back to Cards'}
          </button>
        </div>
      </div>
    );
  }

  // ── QUIZ VIEW ─────────────────────────────────────────────
  return (
    <div className="play-phase">
      {showXp && (
        <div className="xp-popup">+{xpAmt} XP {streak > 1 ? `🔥 x${streak}` : ''}</div>
      )}

      {/* HUD */}
      <div className="hud">
        <div className="hud-item" style={{ color: activeCard.color }}>
          {activeCard.icon} {activeCard.name}
        </div>
        <div className="hud-item">
          ⚡ {xp} XP
        </div>
        {streak > 1 && (
          <div className="hud-item" style={{ color: 'var(--coral)' }}>
            🔥 {streak}x
          </div>
        )}
        <div className="hearts">
          {[1,2,3].map(i => (
            <span key={i} style={{ opacity: i <= hearts ? 1 : 0.2 }}>❤️</span>
          ))}
        </div>
      </div>

      {/* Progress bar */}
      <div style={{ width: '100%', maxWidth: 760, marginBottom: 8 }}>
        <div className="progress-bar-track">
          <div className="progress-bar-fill" style={{ width: `${progress * 100}%` }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: 4 }}>
          <span>Q{qIndex + 1} of {activeCard.questions.length}</span>
          <span>Score: {score}</span>
        </div>
      </div>

      {/* Question Card */}
      {q && (
        <div className="question-card">
          <div className="question-badge">📏 Range — {activeCard.name}</div>
          <div className="question-text">{q.q}</div>
          <div className="options-grid">
            {q.opts.map((opt, i) => {
              let cls = 'option-btn';
              if (answered) {
                if (opt === q.ans) cls += ' correct';
                else if (opt === selected) cls += ' wrong';
                else cls += ' disabled';
              }
              return (
                <button
                  key={i}
                  id={`opt-${i}`}
                  className={cls}
                  onClick={() => handleOption(opt)}
                  disabled={answered}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {answered && (
            <div className="hint-text" style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.9rem', color: 'var(--gold-light)', fontStyle: 'italic', marginTop: 8, justifyContent: 'center' }}>
              💡 {q.hint}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
