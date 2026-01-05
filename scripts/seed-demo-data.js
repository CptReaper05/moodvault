#!/usr/bin/env node

/**
 * Seed demo data for hackathon presentation
 * This creates sample journal entries to showcase the app's features
 * 
 * Note: This script should be run from within the React Native app context
 * For now, it's a template - you'll need to integrate it into the app
 */

const demoEntries = [
  {
    text: "Had a great day today! Finished my project and went for a walk in the park. Feeling really accomplished and peaceful.",
    mood: "happy",
    confidence: 0.92,
    intensity: 75,
    reflection: "You're experiencing positive emotions from achieving goals and connecting with nature. This is a healthy pattern.",
    created_at: new Date(Date.now() - 0 * 24 * 60 * 60 * 1000).toISOString(),
    voice_entry: 0,
  },
  {
    text: "Feeling a bit stressed about the upcoming deadline. There's so much to do and I'm worried I won't finish in time.",
    mood: "stressed",
    confidence: 0.88,
    intensity: 65,
    reflection: "Deadline stress is common. Consider breaking tasks into smaller chunks and prioritizing what's most important.",
    created_at: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    voice_entry: 0,
  },
  {
    text: "Just finished a meditation session. Feeling calm and centered. The breathing exercises really helped me relax.",
    mood: "calm",
    confidence: 0.90,
    intensity: 70,
    reflection: "Meditation and breathing exercises are effective tools for managing stress. Keep this practice going.",
    created_at: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    voice_entry: 0,
  },
  {
    text: "Had a difficult conversation with a friend today. Feeling a bit down but also relieved that we talked it through.",
    mood: "sad",
    confidence: 0.85,
    intensity: 45,
    reflection: "Difficult conversations can be emotionally draining, but addressing issues is important for healthy relationships.",
    created_at: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    voice_entry: 0,
  },
  {
    text: "Woke up feeling neutral today. Nothing particularly exciting or stressful. Just a regular day ahead.",
    mood: "neutral",
    confidence: 0.80,
    intensity: 50,
    reflection: "Neutral days are normal and healthy. Not every day needs to be extraordinary.",
    created_at: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
    voice_entry: 0,
  },
  {
    text: "Feeling frustrated with traffic and delays. Everything seems to be taking longer than expected today.",
    mood: "angry",
    confidence: 0.82,
    intensity: 55,
    reflection: "External factors like traffic can trigger frustration. Try to focus on what you can control.",
    created_at: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    voice_entry: 0,
  },
  {
    text: "Great workout session! Feeling energized and positive. Exercise really boosts my mood.",
    mood: "happy",
    confidence: 0.91,
    intensity: 80,
    reflection: "Physical activity is excellent for mental health. Regular exercise can significantly improve mood.",
    created_at: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString(),
    voice_entry: 0,
  },
  {
    text: "Feeling overwhelmed with work and personal responsibilities. Need to find better balance.",
    mood: "stressed",
    confidence: 0.87,
    intensity: 70,
    reflection: "Work-life balance is challenging. Consider time management strategies and setting boundaries.",
    created_at: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    voice_entry: 0,
  },
];

// Export for use in the app
module.exports = { demoEntries };

console.log('📝 Demo data template ready!');
console.log('💡 To seed demo data, create a button in your app that calls:');
console.log('   import { saveEntry } from "../services/db";');
console.log('   import { demoEntries } from "../scripts/seed-demo-data";');
console.log('   demoEntries.forEach(entry => await saveEntry(entry));');
