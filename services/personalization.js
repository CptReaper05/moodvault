/**
 * Personalization Engine
 * Generates mood insights, habit correlations, and AI memory
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getEntries, getDailyMoodTrends } from './db';

/**
 * Generate weekly mood insights
 * @returns {Promise<Object>} Personalized insights
 */
export const generateWeeklyInsights = async () => {
  try {
    const entries = await getEntries(50);
    const now = new Date();
    const weekAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);
    
    // Filter last 7 days
    const weekEntries = entries.filter(e => new Date(e.created_at) >= weekAgo);
    
    if (weekEntries.length === 0) {
      return null;
    }
    
    // Calculate mood distribution
    const moodCounts = {};
    weekEntries.forEach(e => {
      moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
    });
    
    const dominantMood = Object.keys(moodCounts).reduce((a, b) => 
      moodCounts[a] > moodCounts[b] ? a : b
    );
    
    // Calculate average intensity
    const avgIntensity = weekEntries.reduce((sum, e) => sum + (e.intensity || 50), 0) / weekEntries.length;
    
    // Detect time patterns
    const timeOfDayPattern = detectTimePattern(weekEntries);
    
    // Detect journaling frequency
    const journalingFrequency = weekEntries.length;
    
    // Generate insight message
    const insight = {
      period: 'weekly',
      entriesCount: journalingFrequency,
      dominantMood: dominantMood,
      moodDistribution: moodCounts,
      avgIntensity: Math.round(avgIntensity),
      timePattern: timeOfDayPattern,
      message: generateInsightMessage(dominantMood, journalingFrequency, avgIntensity, timeOfDayPattern),
      generatedAt: new Date().toISOString()
    };
    
    // Save to AI memory
    await saveToAIMemory(insight);
    
    return insight;
  } catch (error) {
    console.error('Error generating weekly insights:', error);
    return null;
  }
};

/**
 * Detect time-of-day patterns
 */
const detectTimePattern = (entries) => {
  const hourCounts = { morning: 0, afternoon: 0, evening: 0, night: 0 };
  
  entries.forEach(e => {
    const hour = new Date(e.created_at).getHours();
    if (hour >= 5 && hour < 12) hourCounts.morning++;
    else if (hour >= 12 && hour < 17) hourCounts.afternoon++;
    else if (hour >= 17 && hour < 21) hourCounts.evening++;
    else hourCounts.night++;
  });
  
  const dominant = Object.keys(hourCounts).reduce((a, b) => 
    hourCounts[a] > hourCounts[b] ? a : b
  );
  
  return {
    distribution: hourCounts,
    dominant: dominant,
    percentage: Math.round((hourCounts[dominant] / entries.length) * 100)
  };
};

/**
 * Generate insight message
 */
const generateInsightMessage = (mood, frequency, intensity, timePattern) => {
  let message = `This week, you journaled ${frequency} times. `;
  
  // Mood insights
  if (mood === 'stressed' || mood === 'sad') {
    message += `I noticed you've been feeling mostly ${mood}. `;
    if (intensity > 70) {
      message += `The intensity has been high (${intensity}/100). Consider reaching out to someone or trying a calming activity. `;
    } else {
      message += `Remember, difficult feelings are temporary. `;
    }
  } else if (mood === 'happy' || mood === 'calm') {
    message += `You've been feeling mostly ${mood} — that's wonderful! `;
    message += `Keep doing what's working for you. `;
  } else {
    message += `Your mood has been mostly ${mood}. `;
  }
  
  // Time pattern insights
  if (timePattern.percentage >= 60) {
    message += `You tend to journal in the ${timePattern.dominant} (${timePattern.percentage}%). `;
    if (timePattern.dominant === 'evening') {
      message += `Evening reflection is a great way to process your day. `;
    } else if (timePattern.dominant === 'morning') {
      message += `Morning journaling sets a positive tone for your day. `;
    }
  }
  
  // Frequency insights
  if (frequency >= 5) {
    message += `You're building a strong journaling habit! 🌟`;
  } else if (frequency >= 3) {
    message += `You're making progress with consistent journaling.`;
  } else {
    message += `Try journaling more often to better track your patterns.`;
  }
  
  return message;
};

/**
 * Correlate mood with journaling frequency
 */
export const analyzeMoodFrequencyCorrelation = async () => {
  try {
    const entries = await getEntries(100);
    
    if (entries.length < 10) {
      return null;
    }
    
    // Group by week
    const weeklyData = {};
    entries.forEach(e => {
      const date = new Date(e.created_at);
      const weekKey = `${date.getFullYear()}-W${getWeekNumber(date)}`;
      
      if (!weeklyData[weekKey]) {
        weeklyData[weekKey] = { count: 0, totalIntensity: 0, positiveCount: 0 };
      }
      
      weeklyData[weekKey].count++;
      weeklyData[weekKey].totalIntensity += e.intensity || 50;
      if (['happy', 'calm'].includes(e.mood)) {
        weeklyData[weekKey].positiveCount++;
      }
    });
    
    // Analyze correlation
    const weeks = Object.values(weeklyData);
    const avgFrequencyHigh = weeks.filter(w => w.count >= 5);
    const avgFrequencyLow = weeks.filter(w => w.count < 3);
    
    if (avgFrequencyHigh.length === 0 || avgFrequencyLow.length === 0) {
      return null;
    }
    
    const highFreqPositiveRate = avgFrequencyHigh.reduce((sum, w) => 
      sum + (w.positiveCount / w.count), 0) / avgFrequencyHigh.length;
    
    const lowFreqPositiveRate = avgFrequencyLow.reduce((sum, w) => 
      sum + (w.positiveCount / w.count), 0) / avgFrequencyLow.length;
    
    const correlation = highFreqPositiveRate > lowFreqPositiveRate ? 'positive' : 'neutral';
    
    return {
      correlation,
      message: correlation === 'positive' 
        ? '📊 Insight: You tend to feel better during weeks when you journal more frequently!'
        : '📊 Keep journaling to track your patterns over time.'
    };
  } catch (error) {
    console.error('Error analyzing correlation:', error);
    return null;
  }
};

/**
 * Get week number
 */
const getWeekNumber = (date) => {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
  const dayNum = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - dayNum);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  return Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
};

/**
 * AI Memory - Store lightweight summaries instead of full logs
 */
export const saveToAIMemory = async (insight) => {
  try {
    const memory = await getAIMemory();
    
    // Keep only last 4 weeks of summaries
    memory.push({
      type: 'weekly_insight',
      summary: {
        mood: insight.dominantMood,
        intensity: insight.avgIntensity,
        frequency: insight.entriesCount,
        timeOfDay: insight.timePattern.dominant
      },
      date: insight.generatedAt
    });
    
    // Trim to last 4 entries
    const trimmed = memory.slice(-4);
    
    await AsyncStorage.setItem('ai_memory', JSON.stringify(trimmed));
    console.log('💾 AI Memory saved:', trimmed.length, 'summaries');
  } catch (error) {
    console.error('Error saving AI memory:', error);
  }
};

/**
 * Retrieve AI memory
 */
export const getAIMemory = async () => {
  try {
    const data = await AsyncStorage.getItem('ai_memory');
    return data ? JSON.parse(data) : [];
  } catch (error) {
    console.error('Error reading AI memory:', error);
    return [];
  }
};

/**
 * Generate personalized greeting based on AI memory
 */
export const generatePersonalizedGreeting = async () => {
  try {
    const memory = await getAIMemory();
    const entries = await getEntries(5);
    
    if (memory.length === 0) {
      return "Welcome! Start journaling to get personalized insights.";
    }
    
    const lastMemory = memory[memory.length - 1];
    const lastEntry = entries[0];
    
    // Check if user hasn't journaled today
    if (lastEntry) {
      const lastEntryDate = new Date(lastEntry.created_at);
      const today = new Date();
      const daysSinceLastEntry = Math.floor((today - lastEntryDate) / (1000 * 60 * 60 * 24));
      
      if (daysSinceLastEntry >= 2) {
        return `Welcome back! It's been ${daysSinceLastEntry} days. How are you feeling?`;
      }
    }
    
    // Personalized based on memory
    if (lastMemory.summary.mood === 'stressed' && lastMemory.summary.intensity > 70) {
      return "Welcome back. I remember you've been dealing with stress. How are things today?";
    } else if (['happy', 'calm'].includes(lastMemory.summary.mood)) {
      return "Welcome back! Last time you were feeling good. How's your mood today?";
    }
    
    return "Welcome back! Ready to check in with yourself?";
  } catch (error) {
    console.error('Error generating greeting:', error);
    return "Welcome back!";
  }
};

/**
 * Get mood stability score (0-100)
 */
export const getMoodStability = async () => {
  try {
    const entries = await getEntries(20);
    
    if (entries.length < 5) {
      return null;
    }
    
    // Calculate variance in intensity
    const intensities = entries.map(e => e.intensity || 50);
    const avg = intensities.reduce((a, b) => a + b, 0) / intensities.length;
    const variance = intensities.reduce((sum, val) => sum + Math.pow(val - avg, 2), 0) / intensities.length;
    const stdDev = Math.sqrt(variance);
    
    // Stability score (lower variance = higher stability)
    const stability = Math.max(0, Math.min(100, 100 - stdDev));
    
    return {
      score: Math.round(stability),
      message: stability > 70 
        ? '🌟 Your emotional state has been quite stable recently.'
        : stability > 40
        ? '🌊 Your emotions have been fluctuating moderately.'
        : '🎢 Your emotions have been quite variable. That\'s okay - ups and downs are normal.'
    };
  } catch (error) {
    console.error('Error calculating stability:', error);
    return null;
  }
};

export default {
  generateWeeklyInsights,
  analyzeMoodFrequencyCorrelation,
  generatePersonalizedGreeting,
  getMoodStability,
  getAIMemory,
  saveToAIMemory
};
