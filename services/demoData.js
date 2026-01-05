/**
 * Demo Data Seeding Service
 * Use this to populate the app with sample data for hackathon demos
 */

import { saveEntry } from './db';

const demoEntries = [
  {
    text: "Had a great day today! Finished my project and went for a walk in the park. Feeling really accomplished and peaceful.",
    mood: "happy",
    confidence: 0.92,
    intensity: 75,
    reflection: "You're experiencing positive emotions from achieving goals and connecting with nature. This is a healthy pattern.",
    timestamp: new Date(Date.now() - 0 * 24 * 60 * 60 * 1000).toISOString(),
    isVoice: false,
  },
  {
    text: "Feeling a bit stressed about the upcoming deadline. There's so much to do and I'm worried I won't finish in time.",
    mood: "stressed",
    confidence: 0.88,
    intensity: 65,
    reflection: "Deadline stress is common. Consider breaking tasks into smaller chunks and prioritizing what's most important.",
    timestamp: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    isVoice: false,
  },
  {
    text: "Just finished a meditation session. Feeling calm and centered. The breathing exercises really helped me relax.",
    mood: "calm",
    confidence: 0.90,
    intensity: 70,
    reflection: "Meditation and breathing exercises are effective tools for managing stress. Keep this practice going.",
    timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    isVoice: false,
  },
  {
    text: "Had a difficult conversation with a friend today. Feeling a bit down but also relieved that we talked it through.",
    mood: "sad",
    confidence: 0.85,
    intensity: 45,
    reflection: "Difficult conversations can be emotionally draining, but addressing issues is important for healthy relationships.",
    timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    isVoice: false,
  },
  {
    text: "Woke up feeling neutral today. Nothing particularly exciting or stressful. Just a regular day ahead.",
    mood: "neutral",
    confidence: 0.80,
    intensity: 50,
    reflection: "Neutral days are normal and healthy. Not every day needs to be extraordinary.",
    timestamp: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    isVoice: false,
  },
  {
    text: "Feeling frustrated with traffic and delays. Everything seems to be taking longer than expected today.",
    mood: "angry",
    confidence: 0.82,
    intensity: 55,
    reflection: "External factors like traffic can trigger frustration. Try to focus on what you can control.",
    timestamp: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    isVoice: false,
  },
  {
    text: "Great workout session! Feeling energized and positive. Exercise really boosts my mood.",
    mood: "happy",
    confidence: 0.91,
    intensity: 80,
    reflection: "Physical activity is excellent for mental health. Regular exercise can significantly improve mood.",
    timestamp: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    isVoice: false,
  },
  {
    text: "Feeling overwhelmed with work and personal responsibilities. Need to find better balance.",
    mood: "stressed",
    confidence: 0.87,
    intensity: 70,
    reflection: "Work-life balance is challenging. Consider time management strategies and setting boundaries.",
    timestamp: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    isVoice: false,
  },
];

/**
 * Seed demo data into the database
 * @returns {Promise<number>} Number of entries seeded
 */
export const seedDemoData = async () => {
  try {
    let count = 0;
    for (const entry of demoEntries) {
      await saveEntry(entry);
      count++;
    }
    console.log(`✅ Seeded ${count} demo entries`);
    return count;
  } catch (error) {
    console.error('Error seeding demo data:', error);
    throw error;
  }
};

/**
 * Check if demo data already exists
 * @returns {Promise<boolean>}
 */
export const hasDemoData = async () => {
  try {
    const { getEntries } = await import('./db');
    const entries = await getEntries(1);
    return entries.length > 0;
  } catch (error) {
    return false;
  }
};

export { demoEntries };




