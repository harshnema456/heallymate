/**
 * Seed script — populates the CopingExercise collection with evidence-based exercises.
 * 
 * Usage: npx tsx --env-file=.env src/scripts/seedCoping.ts
 */
import mongoose from 'mongoose';
import { CopingExerciseModel } from '../modules/coping/coping.model.js';

const MONGODB_URI = process.env['MONGODB_URI'] ?? 'mongodb://localhost:27017/healymate';

const exercises = [
  // ── Breathing ──────────────────────────────────────────────
  {
    title: 'Box Breathing',
    description: 'A simple 4-count breathing technique used by Navy SEALs to calm the nervous system and reduce stress.',
    category: 'breathing',
    durationMinutes: 5,
    steps: [
      'Inhale slowly through your nose for 4 counts',
      'Hold your breath for 4 counts',
      'Exhale slowly through your mouth for 4 counts',
      'Hold empty for 4 counts',
      'Repeat 4–6 cycles',
    ],
    tags: ['stress', 'anxiety', 'calm', 'focus'],
  },
  {
    title: '4-7-8 Breathing',
    description: 'A relaxation technique developed by Dr. Andrew Weil that acts as a natural tranquiliser for the nervous system.',
    category: 'breathing',
    durationMinutes: 4,
    steps: [
      'Place the tip of your tongue behind your upper front teeth',
      'Exhale completely through your mouth with a whoosh sound',
      'Close your mouth and inhale through your nose for 4 counts',
      'Hold your breath for 7 counts',
      'Exhale completely through your mouth for 8 counts',
      'Repeat 3–4 cycles',
    ],
    tags: ['sleep', 'anxiety', 'relaxation'],
  },
  {
    title: 'Diaphragmatic Breathing',
    description: 'Deep belly breathing that activates the parasympathetic nervous system and promotes full oxygen exchange.',
    category: 'breathing',
    durationMinutes: 6,
    steps: [
      'Sit comfortably or lie down with knees bent',
      'Place one hand on your chest and one on your belly',
      'Inhale slowly through your nose — feel your belly rise',
      'Your chest should stay relatively still',
      'Exhale slowly through pursed lips — feel your belly lower',
      'Continue for 5–10 minutes, focusing on the belly movement',
    ],
    tags: ['calm', 'stress', 'relaxation', 'anxiety'],
  },

  // ── Grounding ──────────────────────────────────────────────
  {
    title: '5-4-3-2-1 Grounding',
    description: 'Use your five senses to anchor yourself in the present moment. Effective for panic attacks and dissociation.',
    category: 'grounding',
    durationMinutes: 3,
    steps: [
      'Name 5 things you can SEE around you',
      'Name 4 things you can TOUCH — feel their texture',
      'Name 3 things you can HEAR right now',
      'Name 2 things you can SMELL',
      'Name 1 thing you can TASTE',
    ],
    tags: ['panic', 'anxiety', 'dissociation', 'present-moment'],
  },
  {
    title: 'Body Scan',
    description: 'A mindfulness practice that systematically brings awareness to each part of your body.',
    category: 'grounding',
    durationMinutes: 10,
    steps: [
      'Lie down or sit comfortably. Close your eyes.',
      'Start at the top of your head — notice any sensations',
      'Slowly move attention down: forehead, eyes, jaw, neck',
      'Continue to shoulders, arms, hands — notice tension',
      'Move through chest, belly, hips',
      'Finish with legs, feet, and toes',
      'After scanning, take 3 deep breaths and gently open your eyes',
    ],
    tags: ['mindfulness', 'tension', 'awareness', 'relaxation'],
  },
  {
    title: 'STOP Technique',
    description: 'A quick mindfulness intervention to interrupt automatic stress reactions.',
    category: 'grounding',
    durationMinutes: 2,
    steps: [
      'S — STOP what you are doing. Pause.',
      'T — TAKE a breath. One slow, deep breath.',
      'O — OBSERVE. What thoughts, feelings, and sensations are present?',
      'P — PROCEED with awareness. Choose your next action intentionally.',
    ],
    tags: ['quick', 'stress', 'mindfulness', 'awareness'],
  },

  // ── CBT ────────────────────────────────────────────────────
  {
    title: 'Thought Record',
    description: 'Identify and challenge unhelpful automatic thoughts using evidence-based cognitive restructuring.',
    category: 'cbt',
    durationMinutes: 10,
    steps: [
      'Write down the situation triggering distress',
      'Identify the automatic thought — what went through your mind?',
      'Rate how strongly you believe it (0–100%)',
      'Name the emotion and rate its intensity (0–100%)',
      'List evidence FOR the thought',
      'List evidence AGAINST the thought',
      'Write a balanced alternative thought',
      'Re-rate your belief in the original thought and emotion intensity',
    ],
    tags: ['cognitive', 'thoughts', 'reframe', 'distortion'],
  },
  {
    title: 'Cognitive Distortion Spotter',
    description: 'Learn to identify common thinking traps that amplify negative emotions.',
    category: 'cbt',
    durationMinutes: 8,
    steps: [
      'Write down a recent negative thought you had',
      'Check: Is it ALL-OR-NOTHING thinking? (seeing things in black/white)',
      'Check: Is it CATASTROPHIZING? (jumping to worst-case scenario)',
      'Check: Is it MIND READING? (assuming you know what others think)',
      'Check: Is it SHOULD STATEMENTS? ("I should have…")',
      'Check: Is it EMOTIONAL REASONING? (feeling = fact)',
      'Identify which distortion(s) apply',
      'Rewrite the thought without the distortion',
    ],
    tags: ['cognitive', 'distortions', 'reframe', 'awareness'],
  },
  {
    title: 'Worry Time',
    description: 'A CBT technique to contain worry by scheduling a specific time to process anxious thoughts.',
    category: 'cbt',
    durationMinutes: 15,
    steps: [
      'Set a specific 15-minute "worry window" — same time daily',
      'When worries arise outside this window, note them down briefly',
      'Tell yourself: "I\'ll think about this during worry time"',
      'During worry time, review each noted worry',
      'For each: Is this within my control? If yes, plan one action step',
      'If no, practise accepting uncertainty',
      'After 15 minutes, stop and move on to a pleasant activity',
    ],
    tags: ['anxiety', 'worry', 'control', 'schedule'],
  },

  // ── Journaling ─────────────────────────────────────────────
  {
    title: 'Gratitude Journal',
    description: 'Write three things you are grateful for to shift attention from negative to positive aspects of life.',
    category: 'journaling',
    durationMinutes: 5,
    steps: [
      'Find a quiet moment — morning or before bed works well',
      'Write down 3 specific things you are grateful for today',
      'For each, write WHY it matters to you',
      'Notice how you feel after writing',
    ],
    tags: ['gratitude', 'positive', 'perspective', 'wellbeing'],
  },
  {
    title: 'Emotional Check-In',
    description: 'A structured writing exercise to process and understand your current emotional state.',
    category: 'journaling',
    durationMinutes: 7,
    steps: [
      'Ask yourself: "What am I feeling right now?"',
      'Name the emotion(s) — be as specific as possible',
      'Rate the intensity of each emotion (1–10)',
      'Write: "What triggered this feeling?"',
      'Write: "Where do I feel this in my body?"',
      'Write: "What do I need right now?"',
    ],
    tags: ['emotions', 'awareness', 'check-in', 'processing'],
  },

  // ── Movement ───────────────────────────────────────────────
  {
    title: 'Progressive Muscle Relaxation',
    description: 'Systematically tense and release muscle groups to reduce physical tension and promote calm.',
    category: 'movement',
    durationMinutes: 12,
    steps: [
      'Find a quiet, comfortable place. Sit or lie down.',
      'Start with your feet — tense the muscles for 5 seconds',
      'Release and notice the contrast for 15 seconds',
      'Move to calves — tense for 5, release for 15',
      'Continue upward: thighs, buttocks, abdomen, chest',
      'Then hands, forearms, biceps, shoulders',
      'Finally: neck, jaw, face, forehead',
      'Finish with 3 slow breaths, noticing your whole body',
    ],
    tags: ['tension', 'relaxation', 'body', 'stress'],
  },
  {
    title: 'Mindful Walking',
    description: 'A gentle movement practice that combines walking with mindful awareness.',
    category: 'movement',
    durationMinutes: 10,
    steps: [
      'Choose a safe, quiet path — indoors or outdoors',
      'Walk slowly and deliberately',
      'Focus on the sensation of your feet touching the ground',
      'Notice the rhythm: lift, move, place',
      'When your mind wanders, gently return focus to your steps',
      'Gradually expand awareness to sounds, air, surroundings',
      'Continue for 10 minutes',
    ],
    tags: ['mindfulness', 'movement', 'gentle', 'outdoors'],
  },
];

async function seed() {
  console.log('🌱 Connecting to MongoDB…');
  await mongoose.connect(MONGODB_URI);
  console.log('✅ Connected');

  const existing = await CopingExerciseModel.countDocuments();
  if (existing > 0) {
    console.log(`ℹ️  Found ${existing} existing exercises. Skipping seed.`);
    console.log('   To re-seed, drop the copingexercises collection first.');
    await mongoose.disconnect();
    process.exit(0);
  }

  console.log(`🌱 Inserting ${exercises.length} coping exercises…`);
  await CopingExerciseModel.insertMany(exercises);
  console.log('✅ Seed complete!');

  await mongoose.disconnect();
  process.exit(0);
}

seed().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});
