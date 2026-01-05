/**
 * AI-Powered Coping Plans Generator
 * Creates personalized action plans based on mood patterns
 */

import { getEntries, getDailyMoodTrends } from './db';

export const generateCopingPlan = async (currentMood, recentEntries = []) => {
  // Analyze recent patterns
  const patterns = await analyzeMoodPatterns();
  
  // Generate plan based on mood and patterns
  const plan = createPlanForMood(currentMood, patterns);
  
  return plan;
};

const analyzeMoodPatterns = async () => {
  try {
    const entries = await getEntries(30);
    const trends = await getDailyMoodTrends(7);
    
    // Count mood occurrences
    const moodCounts = {};
    entries.forEach(entry => {
      moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
    });
    
    // Find most common moods
    const sortedMoods = Object.entries(moodCounts)
      .sort((a, b) => b[1] - a[1])
      .map(([mood]) => mood);
    
    // Calculate average intensity
    const avgIntensity = entries.reduce((sum, e) => sum + (e.intensity || 50), 0) / entries.length;
    
    // Identify time patterns
    const hourCounts = {};
    entries.forEach(entry => {
      const hour = new Date(entry.created_at).getHours();
      hourCounts[hour] = (hourCounts[hour] || 0) + 1;
    });
    
    return {
      dominantMoods: sortedMoods.slice(0, 3),
      avgIntensity,
      entryCount: entries.length,
      peakHours: Object.keys(hourCounts).sort((a, b) => hourCounts[b] - hourCounts[a]).slice(0, 3),
    };
  } catch (error) {
    console.error('Error analyzing patterns:', error);
    return {
      dominantMoods: [],
      avgIntensity: 50,
      entryCount: 0,
      peakHours: [],
    };
  }
};

const createPlanForMood = (mood, patterns) => {
  const basePlans = {
    stressed: {
      title: '🧘 Stress Relief Action Plan',
      description: 'A step-by-step plan to manage and reduce your stress',
      steps: [
        {
          title: 'Deep Breathing',
          description: 'Practice 4-7-8 breathing for 5 minutes',
          duration: '5 min',
          icon: '🫁',
        },
        {
          title: 'Physical Release',
          description: 'Take a 10-minute walk or do light stretching',
          duration: '10 min',
          icon: '🚶',
        },
        {
          title: 'Prioritize Tasks',
          description: 'List 3 most important tasks, defer the rest',
          duration: '5 min',
          icon: '📝',
        },
        {
          title: 'Relaxation',
          description: 'Listen to calming music or nature sounds',
          duration: '15 min',
          icon: '🎵',
        },
      ],
      tips: [
        'Remember: You can only do what you can do',
        'Break large tasks into smaller, manageable steps',
        'It\'s okay to say no to non-essential commitments',
      ],
    },
    sad: {
      title: '🌈 Mood Lifting Action Plan',
      description: 'Gentle steps to help lift your spirits',
      steps: [
        {
          title: 'Express Yourself',
          description: 'Write or talk about what you\'re feeling',
          duration: '10 min',
          icon: '✍️',
        },
        {
          title: 'Movement',
          description: 'Get outside for fresh air and sunlight',
          duration: '15 min',
          icon: '☀️',
        },
        {
          title: 'Connection',
          description: 'Reach out to a friend or loved one',
          duration: '20 min',
          icon: '💬',
        },
        {
          title: 'Self-Care',
          description: 'Do something kind for yourself',
          duration: '15 min',
          icon: '💆',
        },
      ],
      tips: [
        'It\'s okay to not be okay',
        'Small steps forward are still progress',
        'Your feelings are valid and temporary',
      ],
    },
    angry: {
      title: '🔥 Anger Management Plan',
      description: 'Healthy ways to process and release anger',
      steps: [
        {
          title: 'Cool Down',
          description: 'Take 5 deep breaths, count to 10 slowly',
          duration: '3 min',
          icon: '❄️',
        },
        {
          title: 'Physical Release',
          description: 'Exercise, punch a pillow, or squeeze stress ball',
          duration: '10 min',
          icon: '💪',
        },
        {
          title: 'Perspective',
          description: 'Ask: Will this matter in a week? A month?',
          duration: '5 min',
          icon: '🤔',
        },
        {
          title: 'Communicate',
          description: 'Express your feelings using "I" statements',
          duration: '15 min',
          icon: '🗣️',
        },
      ],
      tips: [
        'Anger is a valid emotion - it\'s how you express it that matters',
        'Take a break before responding to avoid escalation',
        'Physical activity can help burn off angry energy',
      ],
    },
    happy: {
      title: '✨ Joy Amplification Plan',
      description: 'Ways to savor and extend your positive mood',
      steps: [
        {
          title: 'Gratitude Practice',
          description: 'List 5 things you\'re grateful for today',
          duration: '5 min',
          icon: '🙏',
        },
        {
          title: 'Share Joy',
          description: 'Tell someone about something good',
          duration: '10 min',
          icon: '😊',
        },
        {
          title: 'Creative Expression',
          description: 'Draw, write, sing, or create something',
          duration: '20 min',
          icon: '🎨',
        },
        {
          title: 'Pay It Forward',
          description: 'Do something kind for someone else',
          duration: '15 min',
          icon: '💝',
        },
      ],
      tips: [
        'Savoring positive moments makes them last longer',
        'Sharing joy multiplies it',
        'Creating memories helps you relive happy moments',
      ],
    },
    calm: {
      title: '🧘 Mindfulness Maintenance Plan',
      description: 'Sustain and deepen your sense of calm',
      steps: [
        {
          title: 'Meditation',
          description: 'Practice 10 minutes of mindful breathing',
          duration: '10 min',
          icon: '🧘',
        },
        {
          title: 'Nature Connection',
          description: 'Spend time observing nature mindfully',
          duration: '15 min',
          icon: '🌿',
        },
        {
          title: 'Journaling',
          description: 'Reflect on what\'s contributing to your calm',
          duration: '10 min',
          icon: '📔',
        },
        {
          title: 'Gentle Activity',
          description: 'Yoga, tai chi, or slow walking',
          duration: '20 min',
          icon: '🌸',
        },
      ],
      tips: [
        'Calm is your natural state - you\'re returning home',
        'Notice and appreciate moments of peace',
        'Calmness is a skill that grows with practice',
      ],
    },
  };

  // Get base plan or default to calm
  const plan = basePlans[mood] || basePlans.calm;
  
  // Personalize based on patterns
  if (patterns.avgIntensity > 70) {
    plan.urgencyNote = '⚠️ Your recent entries show high intensity. Consider reaching out to a professional if feelings persist.';
  }
  
  if (patterns.entryCount > 20) {
    plan.streakBonus = `🌟 You've been consistently journaling! Your self-awareness is growing.`;
  }
  
  return plan;
};

export const getCopingPlanHistory = async () => {
  // This could track which plans were used and their effectiveness
  // For now, return recent moods that could have plans
  try {
    const entries = await getEntries(10);
    return entries.map(entry => ({
      mood: entry.mood,
      date: entry.created_at,
      intensity: entry.intensity,
    }));
  } catch (error) {
    return [];
  }
};
