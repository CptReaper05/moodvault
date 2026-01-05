/**
 * Gratitude Journal Service
 * Daily gratitude prompts and tracking
 */

import AsyncStorage from '@react-native-async-storage/async-storage';

const GRATITUDE_KEY = '@gratitude_entries';

export const GRATITUDE_PROMPTS = [
  "What made you smile today?",
  "Who are you grateful for and why?",
  "What's something good that happened this week?",
  "Name three small things that brought you joy today.",
  "What's a challenge you're grateful to have overcome?",
  "What's something about your body you're thankful for?",
  "What's a skill or talent you appreciate having?",
  "Who helped you recently? How did they help?",
  "What's something beautiful you noticed today?",
  "What's a comfort or privilege you're grateful for?",
  "What's something you're looking forward to?",
  "What's a lesson you're grateful to have learned?",
];

export const getTodaysPrompt = () => {
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0)) / 86400000);
  return GRATITUDE_PROMPTS[dayOfYear % GRATITUDE_PROMPTS.length];
};

export const saveGratitudeEntry = async (text) => {
  try {
    const entries = await getGratitudeEntries();
    const newEntry = {
      id: Date.now().toString(),
      text,
      date: new Date().toISOString(),
    };
    
    entries.unshift(newEntry);
    await AsyncStorage.setItem(GRATITUDE_KEY, JSON.stringify(entries));
    
    return newEntry;
  } catch (error) {
    console.error('Failed to save gratitude entry:', error);
    throw error;
  }
};

export const getGratitudeEntries = async (limit = 30) => {
  try {
    const data = await AsyncStorage.getItem(GRATITUDE_KEY);
    const entries = data ? JSON.parse(data) : [];
    return limit ? entries.slice(0, limit) : entries;
  } catch (error) {
    console.error('Failed to get gratitude entries:', error);
    return [];
  }
};

export const getGratitudeStreak = async () => {
  try {
    const entries = await getGratitudeEntries();
    
    let streak = 0;
    let currentDate = new Date();
    currentDate.setHours(0, 0, 0, 0);
    
    for (const entry of entries) {
      const entryDate = new Date(entry.date);
      entryDate.setHours(0, 0, 0, 0);
      
      const dayDiff = Math.floor((currentDate - entryDate) / (1000 * 60 * 60 * 24));
      
      if (dayDiff === streak) {
        streak++;
      } else if (dayDiff > streak) {
        break;
      }
    }
    
    return streak;
  } catch (error) {
    console.error('Failed to calculate streak:', error);
    return 0;
  }
};

export const hasEntryToday = async () => {
  try {
    const entries = await getGratitudeEntries(1);
    if (entries.length === 0) return false;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const lastEntry = new Date(entries[0].date);
    lastEntry.setHours(0, 0, 0, 0);
    
    return today.getTime() === lastEntry.getTime();
  } catch (error) {
    return false;
  }
};
