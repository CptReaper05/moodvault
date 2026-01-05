/**
 * RunAnywhere SDK Integration
 * Handles on-device AI model execution for sentiment analysis and reflection generation
 * Now supports multiple AI backends: Mock, Transformers.js, ONNX Runtime
 */

import { aiModelConfig } from './aiConfig';
import { sentimentAnalyzer } from './sentimentAnalyzer';

/**
 * Analyzes the emotional tone of journal entry text
 * Now uses modular AI backend (transformers.js or mock)
 * @param {string} text - User's journal entry
 * @returns {Promise<Object>} Emotion analysis result with mood and confidence
 */
export const analyzeMood = async (text) => {
  try {
    const config = aiModelConfig.getModelConfig('sentiment');
    console.log(`🤖 Using sentiment model: ${config.modelId} (${config.backend})`);
    
    // Use new sentiment analyzer (supports transformers.js and mock)
    const result = await sentimentAnalyzer.analyze(text);
    
    return {
      mood: result.mood,
      confidence: result.confidence,
      intensity: result.intensity,
      emotionMix: result.emotionMix,
      intensityMultiplier: 1.0, // Legacy compatibility
    };
  } catch (error) {
    console.error('Error analyzing mood:', error);
    throw new Error('Failed to analyze mood');
  }
};

/**
 * Generates a reflection or affirmation based on detected mood
 * @param {string} mood - Detected mood (happy, stressed, calm, sad, anxious)
 * @param {string} originalText - Original journal entry
 * @param {Array} pastEntries - Previous journal entries for context
 * @returns {Promise<string>} Generated reflection text
 */
export const generateReflection = async (mood, originalText, pastEntries = []) => {
  try {
    // TODO: Replace with actual RunAnywhere SDK call
    // const result = await runModel('reflection-generator', { 
    //   mood, 
    //   context: originalText 
    // });
    
    // Mock implementation for development
    const reflection = await mockReflectionGeneration(mood, originalText, pastEntries);
    return reflection;
  } catch (error) {
    console.error('Error generating reflection:', error);
    throw new Error('Failed to generate reflection');
  }
};

/**
 * Combined analysis - gets both mood and reflection in one call
 * @param {string} text - User's journal entry
 * @returns {Promise<Object>} Complete analysis with mood and reflection
 */
export const analyzeEntry = async (text, pastEntries = []) => {
  try {
    // Analyze mood first (fast)
    const moodResult = await analyzeMood(text);
    
    // Generate reflection in parallel (non-blocking for initial result)
    // Start reflection generation but don't wait if it's slow
    const reflectionPromise = generateReflection(moodResult.mood, text, pastEntries);
    
    // Return result immediately with mood, reflection will be added when ready
    // For now, we'll wait for reflection but with timeout
    const reflection = await Promise.race([
      reflectionPromise,
      new Promise((resolve) => setTimeout(() => resolve('Take a moment to reflect on your feelings.'), 800))
    ]);
    
    return {
      mood: moodResult.mood,
      confidence: moodResult.confidence,
      intensity: moodResult.intensity,
      emotionMix: moodResult.emotionMix,
      intensityMultiplier: moodResult.intensityMultiplier,
      reflection: reflection,
      timestamp: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error analyzing entry:', error);
    throw new Error('Failed to analyze entry');
  }
};

// ============= MOCK IMPLEMENTATIONS (Remove when integrating real SDK) =============

const mockSentimentAnalysis = async (text) => {
  // Simulate processing delay
  await new Promise(resolve => setTimeout(resolve, 300));
  
  const lowerText = text.toLowerCase();
  const words = lowerText.split(/\s+/);
  
  // Emotion detection with scoring
  const emotions = {
    happy: 0,
    stressed: 0,
    calm: 0,
    sad: 0,
    angry: 0,
    neutral: 0
  };
  
  // Keywords with weights
  const keywords = {
    happy: ['happy', 'great', 'excited', 'joy', 'wonderful', 'amazing', 'love', 'blessed'],
    stressed: ['stressed', 'anxious', 'worried', 'pressure', 'overwhelmed', 'nervous', 'tense'],
    calm: ['calm', 'peaceful', 'relax', 'serene', 'tranquil', 'quiet', 'meditate'],
    sad: ['sad', 'down', 'depressed', 'unhappy', 'lonely', 'crying', 'hurt', 'miss'],
    angry: ['angry', 'frustrated', 'mad', 'furious', 'annoyed', 'irritated', 'rage'],
  };
  
  // Score each emotion
  Object.keys(keywords).forEach(emotion => {
    keywords[emotion].forEach(keyword => {
      if (lowerText.includes(keyword)) {
        emotions[emotion] += 1;
      }
    });
  });
  
  // Add intensity modifiers
  const intensifiers = ['very', 'extremely', 'really', 'so', 'super', 'incredibly'];
  const diminishers = ['little', 'bit', 'slightly', 'somewhat', 'kinda'];
  
  let intensityMultiplier = 1.0;
  intensifiers.forEach(word => {
    if (lowerText.includes(word)) intensityMultiplier += 0.2;
  });
  diminishers.forEach(word => {
    if (lowerText.includes(word)) intensityMultiplier -= 0.2;
  });
  intensityMultiplier = Math.max(0.3, Math.min(1.5, intensityMultiplier));
  
  // Calculate total and percentages
  const totalScore = Object.values(emotions).reduce((a, b) => a + b, 0);
  
  if (totalScore === 0) {
    emotions.neutral = 1;
  }
  
  // Convert to percentages
  const emotionMix = {};
  Object.keys(emotions).forEach(emotion => {
    const percentage = (emotions[emotion] / Math.max(totalScore, 1)) * 100;
    if (percentage > 5) {
      emotionMix[emotion] = Math.round(percentage);
    }
  });
  
  // Get primary emotion
  const primaryEmotion = Object.keys(emotions).reduce((a, b) => 
    emotions[a] > emotions[b] ? a : b
  );
  
  // Calculate intensity (0-100) - based on emotion strength, not word count
  // Base intensity: how many emotion keywords found (max 5 = 100%)
  const maxPossibleScore = 5; // Reasonable max for a single entry
  const baseIntensity = Math.min(100, (totalScore / maxPossibleScore) * 100);
  
  // Apply multiplier from intensifiers/diminishers
  let intensity = Math.round(baseIntensity * intensityMultiplier);
  
  // Ensure minimum intensity if emotion keywords found
  if (totalScore > 0 && intensity < 20) {
    intensity = 20; // Minimum 20% if any emotion detected
  }
  
  // Cap at 100
  intensity = Math.min(100, Math.max(0, intensity));
  
  // Calculate confidence (0-1 range) - based on emotion keyword strength
  // More keywords = higher confidence, but cap at reasonable max
  let confidence = 0.70; // Base confidence
  if (totalScore > 0) {
    // Add confidence based on keyword matches (max +0.25)
    const keywordBonus = Math.min(0.25, (totalScore / 5) * 0.25);
    confidence = Math.min(0.95, 0.70 + keywordBonus);
  } else {
    // No keywords found = lower confidence
    confidence = 0.50;
  }
  
  return {
    mood: primaryEmotion,
    confidence: confidence, // Always 0-1 range
    intensity: intensity,
    emotionMix: emotionMix,
    intensityMultiplier: intensityMultiplier
  };
};

const mockReflectionGeneration = async (mood, text, pastEntries = []) => {
      // Reduced processing delay for faster response
      await new Promise(resolve => setTimeout(resolve, 150));
  
  const lowerText = text.toLowerCase();
  
  // Safeguard: ensure pastEntries is an array
  if (!pastEntries || !Array.isArray(pastEntries)) {
    pastEntries = [];
  }
  
  // Analyze current entry for specific themes
  const themes = {
    work: ['work', 'job', 'boss', 'colleague', 'meeting', 'deadline', 'project', 'office'],
    relationships: ['friend', 'family', 'partner', 'relationship', 'breakup', 'argument', 'fight', 'love'],
    health: ['sick', 'pain', 'tired', 'sleep', 'exercise', 'doctor', 'health', 'illness'],
    achievement: ['accomplished', 'achieved', 'success', 'won', 'completed', 'finished', 'goal'],
    loss: ['lost', 'death', 'grief', 'mourning', 'miss', 'gone', 'passed'],
    future: ['worried about', 'anxious about', 'scared of', 'afraid of', 'concerned about', 'future'],
    past: ['remember', 'regret', 'wish', 'should have', 'could have', 'past'],
  };

  let detectedThemes = [];
  Object.entries(themes).forEach(([theme, keywords]) => {
    if (keywords.some(keyword => lowerText.includes(keyword))) {
      detectedThemes.push(theme);
    }
  });

  // Analyze past patterns
  const recentEntries = pastEntries.slice(0, 5);
  const pastMoods = recentEntries.map(e => e.mood);
  const hasSimilarMood = pastMoods.filter(m => m === mood).length > 0;
  
  // Extract coping activities from past entries
  const copingActivities = {
    walk: ['walk', 'walking', 'walked', 'stroll'],
    exercise: ['exercise', 'gym', 'workout', 'run', 'yoga', 'fitness', 'sport'],
    social: ['talk', 'friend', 'call', 'chat', 'visit', 'hangout', 'social'],
    creative: ['write', 'draw', 'music', 'paint', 'create', 'art', 'craft'],
    rest: ['sleep', 'rest', 'nap', 'relax', 'meditate', 'breathe'],
    nature: ['outside', 'park', 'nature', 'beach', 'hike', 'outdoor'],
  };
  
  let mentionedActivities = [];
  Object.entries(copingActivities).forEach(([activity, keywords]) => {
    const mentioned = recentEntries.some(entry => 
      keywords.some(keyword => entry.text.toLowerCase().includes(keyword))
    );
    if (mentioned) mentionedActivities.push(activity);
  });
  
  // Check for emotional growth
  const hasImproved = recentEntries.length > 0 && 
    pastMoods[0] === mood && 
    ['happy', 'calm'].includes(mood);
  
  // Check for recurring patterns
  const hasRecurringStress = pastMoods.slice(0, 4).filter(m => m === 'stressed').length >= 3;
  const hasRecurringSad = pastMoods.slice(0, 4).filter(m => m === 'sad').length >= 3;
  
  // Generate context-aware reflection
  let reflection = '';
  
  // Pattern-based reflections (prioritized - specific patterns first)
  if (hasRecurringStress && mood === 'stressed') {
    reflection = `I notice you've been feeling stressed frequently. This pattern suggests we should explore deeper coping strategies. What's one small change you can make today?`;
  } else if (hasRecurringSad && mood === 'sad') {
    reflection = `You've been feeling down several times recently. It's okay to feel this way, but consider reaching out to someone you trust or trying a coping tool that's helped before.`;
  } else if (detectedThemes.includes('work') && mood === 'stressed') {
    reflection = `Work stress can be overwhelming. Remember to take breaks and set boundaries. Your well-being matters more than any deadline.`;
  } else if (detectedThemes.includes('relationships') && (mood === 'sad' || mood === 'angry')) {
    reflection = `Relationship challenges are tough. Your feelings are valid. Consider having an open conversation when you're ready, or take time to process your emotions first.`;
  } else if (detectedThemes.includes('health') && mood === 'stressed') {
    reflection = `Health concerns can be anxiety-provoking. Be gentle with yourself and remember that taking care of your mental health is just as important as physical health.`;
  } else if (detectedThemes.includes('achievement') && mood === 'happy') {
    reflection = `Congratulations on your achievement! Celebrate this win and recognize the effort you put in. Successes like this deserve to be savored.`;
  } else if (detectedThemes.includes('loss') && mood === 'sad') {
    reflection = `Grief is a natural response to loss. Allow yourself to feel these emotions. There's no timeline for healing, and it's okay to take all the time you need.`;
  } else if (detectedThemes.includes('future') && mood === 'stressed') {
    reflection = `Worrying about the future is understandable, but remember: you can only control the present moment. Focus on what you can do today, one step at a time.`;
  } else if (mentionedActivities.length > 0 && (mood === 'stressed' || mood === 'sad')) {
    const activity = mentionedActivities[0];
    const activityPhrases = {
      walk: 'taking a walk',
      exercise: 'exercising',
      social: 'talking to someone',
      creative: 'doing something creative',
      rest: 'resting',
      nature: 'spending time in nature',
    };
    reflection = `I notice you felt similar recently. Last time, ${activityPhrases[activity]} seemed to help. Would that work for you now?`;
  } else if (hasImproved) {
    reflection = `I'm noticing a positive pattern! You've been feeling ${mood} more frequently. Keep doing what's working for you.`;
  } else if (recentEntries.length >= 3) {
    const journeyMoods = pastMoods.slice(0, 3).reverse();
    reflection = `Your emotional journey: ${journeyMoods.join(' → ')} → ${mood}. You're learning to navigate these shifts, and that's growth.`;
  } else {
    // Context-aware default reflections
    const baseReflections = {
      happy: [
        "Your positive energy shines through! Keep embracing these joyful moments.",
        "It's wonderful to see you in such high spirits. Savor this feeling.",
        "Your happiness is contagious. Remember this moment when times get tough.",
        "This joy you're experiencing is well-deserved. Let it fill you up."
      ],
      stressed: [
        "Take a deep breath. Remember, you've overcome challenges before.",
        "Stress is temporary. Focus on one small step at a time.",
        "It's okay to feel overwhelmed. Be kind to yourself as you navigate this.",
        "When stress feels heavy, break it down into smaller, manageable pieces. You've got this."
      ],
      calm: [
        "Your inner peace is a strength. Carry this serenity with you.",
        "This calmness you feel is a gift. Return to it whenever you need grounding.",
        "Beautiful. Your tranquility reflects emotional balance and mindfulness.",
        "This sense of peace is something you can return to. Notice what helped you get here."
      ],
      sad: [
        "It's okay to feel this way. Your emotions are valid and temporary.",
        "Be gentle with yourself. Sadness is part of the human experience.",
        "This feeling will pass. You're stronger than you know.",
        "Sadness doesn't define you. It's just one part of your emotional landscape."
      ],
      angry: [
        "Your feelings are valid. Consider what's beneath the anger.",
        "Take time to cool down before making decisions. You've got this.",
        "Channel this energy constructively when you're ready.",
        "Anger often signals that something important to you has been affected. What needs to be addressed?"
      ],
      neutral: [
        "Sometimes a quiet mind is exactly what we need.",
        "Balance is beautiful. You're exactly where you need to be.",
        "Embrace this moment of equilibrium. It's a form of peace.",
        "Neutral isn't nothing—it's a state of balance. That's valuable too."
      ]
    };
    
    const moodReflections = baseReflections[mood] || baseReflections.neutral;
    reflection = moodReflections[Math.floor(Math.random() * moodReflections.length)];
  }
  
  return reflection;
};

export default {
  analyzeMood,
  generateReflection,
  analyzeEntry
};
