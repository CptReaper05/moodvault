/**
 * Simple Mood Prediction ML
 * Predicts tomorrow's mood based on patterns
 */

import { getEntries, getDailyMoodTrends } from './db';

const MOOD_SCORES = {
  happy: 5,
  calm: 4,
  neutral: 3,
  sad: 2,
  stressed: 2,
  angry: 1,
};

export const predictTomorrowMood = async () => {
  try {
    const entries = await getEntries(30);
    
    if (entries.length < 3) {
      return {
        prediction: null,
        confidence: 0,
        message: 'Need more entries to make predictions. Keep journaling!',
      };
    }

    // Simple pattern recognition based on recent trends
    const recentEntries = entries.slice(0, 7);
    const moodScores = recentEntries.map(e => MOOD_SCORES[e.mood] || 3);
    
    // Calculate trend (improving or declining)
    let trend = 0;
    for (let i = 0; i < moodScores.length - 1; i++) {
      trend += moodScores[i] - moodScores[i + 1];
    }
    trend = trend / (moodScores.length - 1);
    
    // Calculate average recent mood
    const avgScore = moodScores.reduce((a, b) => a + b, 0) / moodScores.length;
    
    // Predict tomorrow's score
    let predictedScore = avgScore + (trend * 0.3); // Weight trend less heavily
    predictedScore = Math.max(1, Math.min(5, predictedScore)); // Clamp to 1-5
    
    // Convert score back to mood
    const predictedMood = scoresToMood(Math.round(predictedScore));
    
    // Calculate confidence based on consistency
    const variance = moodScores.reduce((sum, score) => sum + Math.pow(score - avgScore, 2), 0) / moodScores.length;
    const confidence = Math.max(0.3, Math.min(0.95, 1 - (variance / 4)));
    
    // Day of week pattern
    const today = new Date().getDay();
    const tomorrow = (today + 1) % 7;
    const dayPattern = await analyzeDayOfWeekPattern(tomorrow);
    
    return {
      prediction: predictedMood,
      confidence: Math.round(confidence * 100),
      trend: trend > 0.2 ? 'improving' : trend < -0.2 ? 'declining' : 'stable',
      message: generatePredictionMessage(predictedMood, trend, dayPattern),
      dayPattern,
    };
  } catch (error) {
    console.error('Error predicting mood:', error);
    return {
      prediction: null,
      confidence: 0,
      message: 'Unable to make prediction at this time.',
    };
  }
};

const scoresToMood = (score) => {
  const moodMap = {
    5: 'happy',
    4: 'calm',
    3: 'neutral',
    2: 'stressed',
    1: 'sad',
  };
  return moodMap[score] || 'neutral';
};

const analyzeDayOfWeekPattern = async (dayOfWeek) => {
  try {
    const entries = await getEntries(60);
    const dayEntries = entries.filter(e => {
      const date = new Date(e.created_at);
      return date.getDay() === dayOfWeek;
    });
    
    if (dayEntries.length < 2) return null;
    
    const avgScore = dayEntries.reduce((sum, e) => sum + (MOOD_SCORES[e.mood] || 3), 0) / dayEntries.length;
    const dayName = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'][dayOfWeek];
    
    return {
      dayName,
      avgScore,
      count: dayEntries.length,
    };
  } catch (error) {
    return null;
  }
};

const generatePredictionMessage = (mood, trend, dayPattern) => {
  let message = `Based on your recent patterns, tomorrow is likely to be a ${mood} day`;
  
  if (trend > 0.3) {
    message += '. Your mood has been trending upward! 📈';
  } else if (trend < -0.3) {
    message += '. You might need extra self-care. 💙';
  } else {
    message += '. Your mood has been fairly consistent. ✨';
  }
  
  if (dayPattern && dayPattern.count > 2) {
    const dayScore = dayPattern.avgScore;
    if (dayScore > 4) {
      message += ` ${dayPattern.dayName}s are usually good days for you!`;
    } else if (dayScore < 2.5) {
      message += ` ${dayPattern.dayName}s tend to be challenging. Plan some self-care activities.`;
    }
  }
  
  return message;
};

export const getProactiveSuggestions = async (prediction) => {
  if (!prediction || !prediction.prediction) return [];
  
  const suggestions = [];
  
  if (prediction.trend === 'declining') {
    suggestions.push({
      icon: '🛡️',
      title: 'Schedule Self-Care',
      description: 'Block time tomorrow for activities that uplift you',
    });
    suggestions.push({
      icon: '👥',
      title: 'Connect',
      description: 'Reach out to a friend or loved one',
    });
  }
  
  if (prediction.prediction === 'stressed') {
    suggestions.push({
      icon: '🧘',
      title: 'Morning Breathing',
      description: 'Start tomorrow with a 5-minute breathing exercise',
    });
    suggestions.push({
      icon: '📝',
      title: 'To-Do List',
      description: 'Prepare a realistic task list tonight to reduce morning stress',
    });
  }
  
  if (prediction.prediction === 'sad') {
    suggestions.push({
      icon: '☀️',
      title: 'Get Sunlight',
      description: 'Plan a morning walk or time outside',
    });
    suggestions.push({
      icon: '💪',
      title: 'Small Wins',
      description: 'Set one easy, achievable goal for tomorrow',
    });
  }
  
  return suggestions;
};
