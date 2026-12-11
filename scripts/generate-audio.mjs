/**
 * ElevenLabs Audio Generator — Range G8 Module
 * Pre-generates ALL audio files so the module works
 * even after API credits are exhausted.
 *
 * Run: node scripts/generate-audio.mjs
 */

import https from 'https';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = path.join(__dirname, '..', 'public', 'audio');

const VOICE_ID = 'Xb7hH8MSUJpSbSDYk0k2'; // Alice — Clear, Engaging Educator
const MODEL   = 'eleven_multilingual_v2';
const API_KEY = 
// ═══════════════════════════════════════════════════════════
//  ALL AUDIO TEXTS — 29 files
// ═══════════════════════════════════════════════════════════
const TEXTS = {

  /* ── Welcome / Intro (4 seconds) ── */
  'intro_welcome': `Welcome to Range! In this module, you'll discover how to measure the spread of data. Follow John, Sarah, and Mike as they uncover the power of Range in cricket scores, temperatures, and everyday life. Ready to begin your statistics adventure?`,

  /* ── Shared Feedback ── */
  'feedback_correct':   'Very good!',
  'feedback_incorrect': 'Incorrect! Try again.',

  /* ── Wonder Phase ── */
  'wonder_text': `John's cricket team scored 85, 42, 97, 61, and 74 runs in 5 matches. Mike looked at the numbers and said — The team is VERY consistent! But Sarah gasped — Wait! The best score is 97 and the worst is 42. That's a difference of 55! How is that consistent? Who is right? How do we measure the spread of data? Can a single number tell us how scattered values really are? Let's become statistics detectives and find out!`,

  /* ── Story Phase — 5 slides ── */
  'story_1_text': `The Spread Secret. One morning, John's teacher wrote two datasets on the board. Set A with values 45, 48, 50, 47, 52, and Set B with values 10, 30, 50, 70, 90. Both have the same average — 48.4 and 50! the teacher said. But look at how SPREAD OUT they are! She wrote the secret formula: Range equals Maximum minus Minimum. Set A: 52 minus 45 equals 7. Set B: 90 minus 10 equals 80. John's jaw dropped. The spread is completely different! Remember: Range equals Maximum Value minus Minimum Value.`,

  'story_2_text': `Sarah Sorts the Data. Sarah got her test scores for 5 subjects: 45, 78, 92, 61, 83. She wanted to find the Range. First she sorted them: 45, 61, 78, 83, 92. Maximum is 92, Minimum is 45! she said excitedly. She wrote on her notebook: Range equals 92 minus 45 equals 47. My scores vary by 47 marks! Her friend Mike said — That's a big spread! Sorting helps you spot Max and Min instantly! Remember: Always sort data first — it makes finding Max and Min super easy!`,

  'story_3_text': `Mike's Temperature Puzzle. In science class, Mike recorded 5 daily temperatures in degrees Celsius: 28, 35, 22, 41, and 19. His partner said — The weather here is consistent! Mike shook his head. Let me check the Range! He found: Maximum equals 41 degrees, Minimum equals 19 degrees. Range equals 41 minus 19 equals 22 degrees Celsius. That is NOT consistent, Mike declared. A Range of 22 degrees means the temperature varies WILDLY! Remember: Small Range equals Consistent Data. Large Range equals Highly Variable Data.`,

  'story_4_text': `The Two Datasets Puzzle. John and Mike both had 5 math test scores. John's scores: 70, 72, 74, 76, 78 — Range equals 8. Mike's scores: 50, 60, 70, 80, 90 — Range equals 40. Both had nearly the same average score! But their Range was completely different. John is consistent, Sarah observed. His scores barely change. But Mike's performance is unpredictable — sometimes excellent, sometimes poor. Same mean, very different Range! Remember: Two datasets can have the same mean but very different Ranges — Range reveals spread!`,

  'story_5_text': `Range Everywhere! The next day, Sarah, John, and Mike spotted Range everywhere! Weather apps showed Temperature Range: 18 to 36 degrees. Stock markets reported trading ranges. Cricket commentators mentioned score ranges. Salary listings showed pay bands from 5 to 12 lakhs per annum. Range is the simplest measure of data spread, Sarah said proudly. It tells us the gap between the best and worst in any dataset! Remember: Range is the first and simplest measure of variability — used everywhere in real life!`,

  /* ── Simulation Phase — 5 stations × 3 rounds ── */
  'sim_s1r0_question': `The numbers are already sorted. First, tap the minimum — the smallest value. Then tap the maximum — the largest value. Finally, type the Range which equals Maximum minus Minimum.`,

  'sim_s1r1_question': `The numbers are unsorted. Tap each number to move it into sorted order from smallest to largest. Once sorted, calculate the Range by subtracting the minimum from the maximum.`,

  'sim_s1r2_question': `A dataset has Minimum equals 15 and Range equals 30. Using the formula: Maximum equals Range plus Minimum. Find the Maximum value.`,

  'sim_s2r0_question': `Watch how the Range changes as you drag the slider to change the outlier value. Set the outlier to 90 and type the Range of the complete dataset.`,

  'sim_s2r1_question': `Two datasets are shown side by side. Click Reveal Ranges to see both Ranges calculated. Then choose which dataset has the larger Range.`,

  'sim_s2r2_question': `Mike recorded 5 daily temperatures in degrees Celsius: 28, 35, 22, 41, and 19. What is the Range of these temperatures? Remember: Range equals Maximum minus Minimum.`,

  'sim_s3r0_question': `Seven students' heights are shown as bars. Click Animate Sort to sort the bars from shortest to tallest. Then identify the Maximum and Minimum to calculate the Range.`,

  'sim_s3r1_question': `Match each dataset to its correct Range value. Tap a dataset row, then tap the matching Range number. All 3 must be correctly matched.`,

  'sim_s3r2_question': `Three cricket players' scores are shown with their Ranges calculated. Which player is the most consistent? Choose the player with the smallest Range.`,

  'sim_s4r0_question': `Base data is 40, 45, 50, 55, 60 with Range equal to 20. Click Add Outlier 120 to see how the Range changes dramatically. What is the new Range with the outlier included?`,

  'sim_s4r1_question': `An outlier is added to a dataset. Which statistical measure changes the most — Mean, Median, or Range? Think about how each is calculated before choosing.`,

  'sim_s4r2_question': `6 employees have monthly salaries in thousands of rupees: 25, 28, 30, 32, 35, and 150 for the CEO. What is the salary Range? Notice how the CEO's salary affects the Range!`,

  'sim_s5r0_question': `Two datasets look different: Set A is 2, 5, 10 and Set B is 1, 5, 9. Calculate both Ranges. Type same if they are equal, or type the Range value if they are different.`,

  'sim_s5r1_question': `Class A scores: 55, 60, 65, 70, 75. Class B scores: 30, 50, 65, 80, 95. Which class performed more consistently based on their Range values?`,

  'sim_s5r2_question': `Mike's cricket scores this season are 22, 45, 70, 38, 61, and 15. Step 1: Find the Range. Step 2: How much must be added to the maximum to make the new Range equal 95?`,

  /* ── Practice Phase Intro (3 seconds) ── */
  'practice_intro': `Welcome to Practice Phase! Put your Range skills to the ultimate test. 8 exciting cards, 10 unique questions each. Earn XP, build streaks, and collect stars. Let's go!`,

  /* ── Reflect Phase — 4 questions ── */
  'reflect_q1': `Help Zeno the robot! He says Range equals Maximum plus Minimum. Is Zeno correct? Choose the right answer to teach him the correct formula!`,

  'reflect_q2': `Zeno sees the dataset: 5, 5, 5, 5, 5. He says the Range must be 5. Can you correct him? What is the actual Range when all values are the same?`,

  'reflect_q3': `Zeno thinks that a LARGE Range means the data is CONSISTENT. Is he right? What does a large Range actually tell us about the data?`,

  'reflect_q4': `Zeno adds 10 to ALL values in a dataset and says the Range increases by 10. Is he correct? What actually happens to the Range when you add the same number to every data point?`,
};

// ═══════════════════════════════════════════════════════════
//  API CALL
// ═══════════════════════════════════════════════════════════
function generateAudio(text, filename) {
  const outputPath = path.join(OUTPUT_DIR, `${filename}.mp3`);

  if (fs.existsSync(outputPath) && fs.statSync(outputPath).size > 1000) {
    console.log(`  ✓ skip (exists): ${filename}.mp3`);
    return Promise.resolve();
  }

  const body = JSON.stringify({
    text,
    model_id: MODEL,
    voice_settings: {
      stability: 0.55,
      similarity_boost: 0.75,
      style: 0.1,
      use_speaker_boost: true,
    },
  });

  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'api.elevenlabs.io',
      path: `/v1/text-to-speech/${VOICE_ID}`,
      method: 'POST',
      headers: {
        'xi-api-key': API_KEY,
        'Content-Type': 'application/json',
        'Accept': 'audio/mpeg',
        'Content-Length': Buffer.byteLength(body),
      },
    };

    const req = https.request(options, (res) => {
      if (res.statusCode !== 200) {
        let errData = '';
        res.on('data', (d) => { errData += d; });
        res.on('end', () => reject(new Error(`API ${res.statusCode}: ${errData.slice(0, 200)}`)));
        return;
      }
      const chunks = [];
      res.on('data', (chunk) => chunks.push(chunk));
      res.on('end', () => {
        const buf = Buffer.concat(chunks);
        fs.writeFileSync(outputPath, buf);
        console.log(`  ✓ generated (${(buf.length / 1024).toFixed(1)} KB): ${filename}.mp3`);
        resolve();
      });
    });

    req.on('error', reject);
    req.write(body);
    req.end();
  });
}

// ═══════════════════════════════════════════════════════════
//  MAIN
// ═══════════════════════════════════════════════════════════
async function main() {
  if (!fs.existsSync(OUTPUT_DIR)) {
    fs.mkdirSync(OUTPUT_DIR, { recursive: true });
  }

  const entries = Object.entries(TEXTS);
  console.log(`\n🎙️  Generating ${entries.length} audio files via ElevenLabs (Alice)...\n`);

  let success = 0;
  let skipped = 0;
  let failed  = 0;

  for (const [filename, text] of entries) {
    try {
      const before = fs.existsSync(path.join(OUTPUT_DIR, `${filename}.mp3`));
      await generateAudio(text, filename);
      if (before) skipped++; else success++;
    } catch (err) {
      console.error(`  ✗ FAILED: ${filename} — ${err.message}`);
      failed++;
    }
    // Throttle: 1.2s delay between requests to avoid rate limit
    await new Promise((r) => setTimeout(r, 1200));
  }

  console.log(`\n${'─'.repeat(50)}`);
  console.log(`✅ Done! Generated: ${success}  Skipped: ${skipped}  Failed: ${failed}`);
  console.log(`📁 Output: ${OUTPUT_DIR}`);
  console.log(`${'─'.repeat(50)}\n`);
}

main().catch((err) => { console.error('Fatal:', err); process.exit(1); });
