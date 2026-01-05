/**
 * Anonymous Community Sharing
 * Share anonymized mood insights and see global trends
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getEntries, getDailyMoodTrends } from './db';

const SHARING_ENABLED_KEY = '@sharing_enabled';
const SHARED_DATA_KEY = '@shared_data';

// In production, this would connect to a backend API
// For now, we'll use mock data and local storage

export const setSharingEnabled = async (enabled) => {
  try {
    await AsyncStorage.setItem(SHARING_ENABLED_KEY, JSON.stringify(enabled));
    return true;
  } catch (error) {
    console.error('Error setting sharing preference:', error);
    return false;
  }
};

export const isSharingEnabled = async () => {
  try {
    const data = await AsyncStorage.getItem(SHARING_ENABLED_KEY);
    return data ? JSON.parse(data) : false;
  } catch (error) {
    return false;
  }
};

export const shareAnonymizedData = async () => {
  try {
    const enabled = await isSharingEnabled();
    if (!enabled) return null;

    const entries = await getEntries(30);
    if (entries.length === 0) return null;

    // Anonymize data - remove all identifying information
    const anonymizedData = {
      moodDistribution: calculateMoodDistribution(entries),
      avgIntensity: calculateAvgIntensity(entries),
      mostCommonMood: getMostCommonMood(entries),
      entryCount: entries.length,
      timestamp: new Date().toISOString(),
      region: 'anonymous', // In production, could use region without exact location
    };

    // In production, send to backend API
    // For now, store locally
    await AsyncStorage.setItem(SHARED_DATA_KEY, JSON.stringify(anonymizedData));

    return anonymizedData;
  } catch (error) {
    console.error('Error sharing data:', error);
    return null;
  }
};

const calculateMoodDistribution = (entries) => {
  const distribution = {};
  entries.forEach(entry => {
    distribution[entry.mood] = (distribution[entry.mood] || 0) + 1;
  });
  
  // Convert to percentages
  const total = entries.length;
  Object.keys(distribution).forEach(mood => {
    distribution[mood] = Math.round((distribution[mood] / total) * 100);
  });
  
  return distribution;
};

const calculateAvgIntensity = (entries) => {
  const sum = entries.reduce((acc, e) => acc + (e.intensity || 50), 0);
  return Math.round(sum / entries.length);
};

const getMostCommonMood = (entries) => {
  const counts = {};
  entries.forEach(entry => {
    counts[entry.mood] = (counts[entry.mood] || 0) + 1;
  });
  
  return Object.entries(counts)
    .sort((a, b) => b[1] - a[1])[0]?.[0] || 'neutral';
};

export const getGlobalTrends = async () => {
  // In production, fetch from backend API
  // For now, return mock aggregated data
  
  // Generate realistic mock data
  const moods = ['happy', 'calm', 'neutral', 'stressed', 'sad', 'angry'];
  const distribution = {};
  let remaining = 100;
  
  moods.slice(0, -1).forEach(mood => {
    const percentage = Math.floor(Math.random() * (remaining / 2));
    distribution[mood] = percentage;
    remaining -= percentage;
  });
  distribution[moods[moods.length - 1]] = remaining;

  return {
    totalUsers: Math.floor(Math.random() * 10000) + 5000,
    moodDistribution: distribution,
    trendingMood: moods[Math.floor(Math.random() * moods.length)],
    avgIntensity: Math.floor(Math.random() * 30) + 40,
    insights: generateGlobalInsights(distribution),
    lastUpdated: new Date().toISOString(),
  };
};

const generateGlobalInsights = (distribution) => {
  const insights = [];
  
  const sortedMoods = Object.entries(distribution)
    .sort((a, b) => b[1] - a[1]);
  
  const topMood = sortedMoods[0];
  const moodEmojis = {
    happy: '😊',
    calm: '🧘',
    neutral: '😐',
    stressed: '😰',
    sad: '😢',
    angry: '😠',
  };
  
  insights.push({
    icon: moodEmojis[topMood[0]] || '💭',
    text: `${topMood[1]}% of the community is feeling ${topMood[0]} today`,
  });
  
  if (distribution.stressed > 25) {
    insights.push({
      icon: '🤗',
      text: 'Many are experiencing stress. Remember to practice self-care!',
    });
  }
  
  if (distribution.happy > 30) {
    insights.push({
      icon: '✨',
      text: 'Lots of positive vibes in the community today!',
    });
  }
  
  insights.push({
    icon: '🌍',
    text: 'You\'re part of a global community supporting each other\'s mental health',
  });
  
  return insights;
};

export const getMyContribution = async () => {
  try {
    const data = await AsyncStorage.getItem(SHARED_DATA_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    return null;
  }
};
