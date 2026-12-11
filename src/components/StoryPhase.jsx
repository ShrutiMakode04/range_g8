import { useState, useEffect, useCallback } from 'react';

const STORY_SLIDES = [
  {
    image: '/images/story_range_secret.png',
    title: "The Spread Secret",
    text: "One morning, John's teacher wrote two datasets on the board: Set A: [45, 48, 50, 47, 52] and Set B: [10, 30, 50, 70, 90]. 'Both have the same average — 48.4 and 50!' the teacher said. 'But look at how SPREAD OUT they are!' She wrote the secret formula: Range = Maximum − Minimum. Set A: 52−45=7. Set B: 90−10=80. John's jaw dropped. 'The spread is completely different!'",
    highlight: '"Range = Maximum Value − Minimum Value"',
    mascotText: "Max minus Min — that's Range!",
  },
  {
    image: '/images/story_sarahs_scores.png',
    title: "Sarah Sorts the Data",
    text: "Sarah got her test scores for 5 subjects: 45, 78, 92, 61, 83. She wanted to find the Range. First she sorted them: 45, 61, 78, 83, 92. 'Maximum is 92, Minimum is 45!' she said excitedly. She wrote on her notebook: Range = 92 − 45 = 47. 'My scores vary by 47 marks!' Her friend Mike said — 'That's a big spread! Sorting helps you spot Max and Min instantly!'",
    highlight: '"Always sort data first — it makes finding Max and Min super easy!"',
    mascotText: "Sort → spot Max & Min → compute Range!",
  },
  {
    image: '/images/story_mikes_temperature.png',
    title: "Mike's Temperature Puzzle",
    text: "In science class, Mike recorded 5 daily temperatures: 28°C, 35°C, 22°C, 41°C, 19°C. His partner said 'The weather here is consistent!' Mike shook his head. 'Let me check the Range!' He found: Max = 41°C, Min = 19°C. Range = 41 − 19 = 22°C. 'That is NOT consistent,' Mike declared. 'A Range of 22 degrees means the temperature varies WILDLY! A small Range means consistent, large Range means variable!'",
    highlight: '"Small Range = Consistent Data. Large Range = Highly Variable Data."',
    mascotText: "Range reveals how spread the data is!",
  },
  {
    image: '/images/story_two_datasets.png',
    title: "The Two Datasets Puzzle",
    text: "John and Mike both had 5 math test scores. John's scores: [70, 72, 74, 76, 78] — Range = 78−70 = 8. Mike's scores: [50, 60, 70, 80, 90] — Range = 90−50 = 40. Both had nearly the same average score of 74! But their Range was completely different. 'John is consistent,' Sarah observed. 'His scores barely change. But Mike's performance is unpredictable — sometimes excellent, sometimes poor. Same mean, very different Range!'",
    highlight: '"Two datasets can have the same mean but very different Ranges — Range reveals spread!"',
    mascotText: "Same mean ≠ same spread!",
  },
  {
    image: '/images/story_range_everywhere.png',
    title: "Range Everywhere!",
    text: "The next day, Sarah, John, and Mike spotted Range everywhere! Weather apps showed 'Temperature Range: 18°C to 36°C'. Stock markets reported 'Trading Range: ₹450 to ₹680'. Cricket commentators said 'Sarah scored in the range of 42 to 97 runs'. Salary listings showed 'Pay Band: ₹5–12 LPA'. 'Range is the simplest measure of data spread,' Sarah said proudly. 'It tells us the gap between the best and worst in any dataset!'",
    highlight: '"Range is the first and simplest measure of variability — used everywhere in real life!"',
    mascotText: "Range is everywhere around us!",
  },
];

const SLIDE_AUDIO = [
  '/audio/story_1_text.mp3',
  '/audio/story_2_text.mp3',
  '/audio/story_3_text.mp3',
  '/audio/story_4_text.mp3',
  '/audio/story_5_text.mp3',
];

export default function StoryPhase({ onComplete, play }) {
  const [slide, setSlide] = useState(0);
  const [anim, setAnim] = useState(false);
  const [textVis, setTextVis] = useState(false);
  const [hlVis, setHlVis] = useState(false);
  const s = STORY_SLIDES[slide];
  const isLast = slide === STORY_SLIDES.length - 1;
  const pct = ((slide + 1) / STORY_SLIDES.length) * 100;

  useEffect(() => {
    setTextVis(false);
    setHlVis(false);
    const t1 = setTimeout(() => setTextVis(true), 200);
    const t2 = setTimeout(() => setHlVis(true), 500);
    // Play audio for this slide (slight delay so animation settles first)
    const t3 = setTimeout(() => play(SLIDE_AUDIO[slide]), 400);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); };
  }, [slide, play]);

  const goNext = useCallback(() => {
    if (anim) return;
    setAnim(true);
    setTimeout(() => {
      if (isLast) { onComplete(); } else { setSlide(i => i + 1); }
      setAnim(false);
    }, 400);
  }, [anim, isLast, onComplete]);

  const goPrev = useCallback(() => {
    if (anim || slide === 0) return;
    setAnim(true);
    setTimeout(() => { setSlide(i => i - 1); setAnim(false); }, 400);
  }, [anim, slide]);

  return (
    <div className="story-phase">
      <div className="story-progress">
        <div className="story-progress-bar">
          <div className="story-progress-fill" style={{ width: `${pct}%` }} />
        </div>
        <span className="story-progress-label">{slide + 1} / {STORY_SLIDES.length}</span>
      </div>

      <div className={`story-card story-card-flex ${anim ? 'flipping' : ''}`}>
        <div className="story-image-section">
          <img src={s.image} alt={s.title} className="story-image" onError={e => { e.target.style.display = 'none'; }} />
        </div>
        <div className="story-text-section">
          <h2 className="story-title">{s.title}</h2>
          <p className={`story-text ${textVis ? 'revealed' : ''}`}>{s.text}</p>
          <div className={`story-highlight ${hlVis ? 'visible' : ''}`}>
            <span>✨</span>
            <span className="story-highlight-text">{s.highlight}</span>
            <span>✨</span>
          </div>
          <div className="story-mascot">
            <div className="mascot" style={{ width: 54, height: 54, fontSize: '1.6rem' }}>🤖</div>
            <div className="speech-bubble" style={{ fontSize: '0.95rem', padding: '10px 14px', maxWidth: 240 }}>
              {s.mascotText}
            </div>
          </div>
        </div>
      </div>

      <div className="story-nav">
        <button className="btn btn-outline btn-sm" onClick={goPrev} disabled={slide === 0} style={{ opacity: slide === 0 ? 0.3 : 1 }}>
          ← Back
        </button>
        <div className="story-dots">
          {STORY_SLIDES.map((_, i) => (
            <div key={i} className={`story-dot ${i === slide ? 'active' : i < slide ? 'completed' : ''}`} />
          ))}
        </div>
        <button className={`btn ${isLast ? 'btn-green' : 'btn-primary'} btn-sm`} onClick={goNext}>
          {isLast ? "🚀 Let's Explore!" : 'Next →'}
        </button>
      </div>
    </div>
  );
}
