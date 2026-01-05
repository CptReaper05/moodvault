/**
 * Sentiment Analysis Service
 * Supports multiple backends: mock, transformers.js
 * Provides emotion detection with intensity and multi-label classification
 */

import { AI_BACKENDS, aiModelConfig } from './aiConfig';

class SentimentAnalyzer {
  constructor() {
    this.pipeline = null;
    this.isInitialized = false;
    this.isLoading = false;
  }

  /**
   * Initialize the sentiment analysis pipeline
   */
  async initialize() {
    if (this.isInitialized) return;
    if (this.isLoading) {
      // Wait for initialization to complete
      await new Promise(resolve => {
        const interval = setInterval(() => {
          if (this.isInitialized || !this.isLoading) {
            clearInterval(interval);
            resolve();
          }
        }, 100);
      });
      return;
    }

    this.isLoading = true;
    const config = aiModelConfig.getModelConfig('sentiment');
    
    try {
      if (config.backend === AI_BACKENDS.TRANSFORMERS_JS) {
        await this._initializeTransformersJS(config);
      } else if (config.backend === AI_BACKENDS.MOCK) {
        this._initializeMock();
      }
      
      this.isInitialized = true;
      console.log(`✅ Sentiment analyzer initialized: ${config.modelId}`);
    } catch (error) {
      console.error('Failed to initialize sentiment analyzer:', error);
      console.log('⚠️ Falling back to mock sentiment analyzer');
      this._initializeMock();
      this.isInitialized = true;
    } finally {
      this.isLoading = false;
    }
  }

  /**
   * Initialize transformers.js backend
   */
  async _initializeTransformersJS(config) {
    try {
      // Dynamically import transformers.js (only loads if available)
      const { pipeline } = await import('@xenova/transformers');
      
      // Create pipeline with caching
      this.pipeline = await pipeline(
        config.task,
        config.modelId,
        {
          quantized: config.quantized,
          progress_callback: (progress) => {
            if (progress.status === 'progress') {
              console.log(`Downloading model: ${Math.round(progress.progress)}%`);
            }
          },
        }
      );
      
      aiModelConfig.registerLoadedModel('sentiment', this.pipeline);
    } catch (error) {
      console.error('Transformers.js initialization failed:', error);
      throw error;
    }
  }

  /**
   * Initialize mock backend
   */
  _initializeMock() {
    this.pipeline = null;
    aiModelConfig.setModel('sentiment', 'mock');
  }

  /**
   * Analyze sentiment of text
   * Returns: { mood, confidence, intensity, emotionMix }
   */
  async analyze(text) {
    await this.initialize();
    
    const config = aiModelConfig.getModelConfig('sentiment');
    
    if (config.backend === AI_BACKENDS.TRANSFORMERS_JS && this.pipeline) {
      return await this._analyzeWithTransformers(text);
    } else {
      return this._analyzeWithMock(text);
    }
  }

  /**
   * Analyze using transformers.js
   */
  async _analyzeWithTransformers(text) {
    try {
      const results = await this.pipeline(text, { topk: 5 });
      
      // Map model outputs to our emotion categories
      const emotionMap = {
        'joy': 'happy',
        'happiness': 'happy',
        'positive': 'happy',
        'sadness': 'sad',
        'sad': 'sad',
        'negative': 'sad',
        'anger': 'angry',
        'angry': 'angry',
        'fear': 'stressed',
        'anxiety': 'stressed',
        'surprise': 'neutral',
        'neutral': 'neutral',
        'calm': 'calm',
        'relaxed': 'calm',
      };

      // Process results
      const emotions = results.map(result => ({
        emotion: emotionMap[result.label.toLowerCase()] || 'neutral',
        score: result.score,
      }));

      // Get primary emotion
      const primaryEmotion = emotions[0];
      const mood = primaryEmotion.emotion;
      // Keep confidence as decimal (0-1) for consistency
      const confidence = primaryEmotion.score;

      // Calculate intensity based on score distribution
      const topScore = emotions[0].score;
      const secondScore = emotions[1]?.score || 0;
      const scoreGap = topScore - secondScore;
      const intensity = Math.round(topScore * 100);

      // Build emotion mix
      const emotionMix = {};
      emotions.slice(0, 3).forEach(e => {
        if (e.score > 0.1) {
          emotionMix[e.emotion] = Math.round(e.score * 100);
        }
      });

      return {
        mood,
        confidence,
        intensity,
        emotionMix,
        rawResults: results,
      };
    } catch (error) {
      console.error('Transformers.js analysis failed:', error);
      return this._analyzeWithMock(text);
    }
  }

  /**
   * Enhanced mock sentiment analysis with improved accuracy
   */
  _analyzeWithMock(text) {
    const lowerText = text.toLowerCase();
    const words = lowerText.split(/\s+/);
    const sentences = lowerText.split(/[.!?]+/).filter(s => s.trim().length > 0);
    
    // Expanded emotion keywords with weights (higher = stronger emotion)
    const emotionKeywords = {
      happy: {
        strong: ['ecstatic', 'thrilled', 'euphoric', 'blissful', 'jubilant', 'elated', 'overjoyed', 'delighted'],
        medium: ['happy', 'joy', 'joyful', 'excited', 'great', 'wonderful', 'amazing', 'fantastic', 'excellent', 'love', 'loved', 'loving', 'perfect', 'blessed', 'grateful', 'thankful', 'proud', 'accomplished', 'successful', 'fulfilled'],
        weak: ['good', 'nice', 'fine', 'okay', 'alright', 'pleased', 'content', 'satisfied', 'optimistic', 'hopeful']
      },
      sad: {
        strong: ['devastated', 'heartbroken', 'miserable', 'despair', 'hopeless', 'grief', 'mourning', 'sorrowful'],
        medium: ['sad', 'depressed', 'down', 'unhappy', 'lonely', 'crying', 'hurt', 'miss', 'disappointed', 'upset', 'melancholy', 'gloomy', 'blue', 'dejected', 'discouraged'],
        weak: ['low', 'tired', 'weary', 'empty', 'numb', 'flat', 'meh']
      },
      angry: {
        strong: ['furious', 'enraged', 'livid', 'outraged', 'seething', 'rage', 'wrath', 'hostile'],
        medium: ['angry', 'mad', 'annoyed', 'frustrated', 'irritated', 'aggravated', 'hate', 'resentful', 'bitter', 'disgusted'],
        weak: ['bothered', 'irked', 'miffed', 'peeved', 'grumpy', 'cranky']
      },
      stressed: {
        strong: ['overwhelmed', 'panicked', 'terrified', 'dread', 'panic', 'crisis', 'breakdown', 'collapse'],
        medium: ['stressed', 'anxious', 'worried', 'nervous', 'tense', 'pressure', 'strain', 'fear', 'afraid', 'scared', 'concerned', 'uneasy', 'apprehensive', 'restless'],
        weak: ['jittery', 'edgy', 'on edge', 'unsettled', 'uncomfortable', 'uncertain']
      },
      calm: {
        strong: ['serene', 'tranquil', 'zen', 'meditative', 'blissful', 'at peace', 'centered'],
        medium: ['calm', 'peaceful', 'relaxed', 'quiet', 'content', 'balanced', 'grounded', 'stable', 'steady', 'composed'],
        weak: ['okay', 'fine', 'neutral', 'stable', 'steady']
      }
    };

    // Negation words that flip emotion meaning
    const negations = ['not', 'no', 'never', 'n\'t', 'cannot', 'can\'t', 'won\'t', 'don\'t', 'didn\'t', 'isn\'t', 'wasn\'t', 'aren\'t', 'hardly', 'barely', 'scarcely'];
    
    // Intensity modifiers
    const intensifiers = {
      strong: ['very', 'extremely', 'incredibly', 'absolutely', 'completely', 'totally', 'utterly', 'deeply', 'intensely', 'profoundly'],
      medium: ['really', 'quite', 'pretty', 'rather', 'fairly', 'so', 'super', 'too'],
      weak: ['a bit', 'a little', 'somewhat', 'kind of', 'kinda', 'sort of', 'slightly', 'mildly']
    };

    // Score each emotion with weighted keywords
    const scores = {
      happy: 0,
      sad: 0,
      angry: 0,
      stressed: 0,
      calm: 0,
      neutral: 0
    };

    // Check for negations in context
    const hasNegation = (wordIndex) => {
      const context = words.slice(Math.max(0, wordIndex - 3), Math.min(words.length, wordIndex + 1));
      return negations.some(neg => context.includes(neg));
    };

    // Score emotions with context awareness
    Object.entries(emotionKeywords).forEach(([emotion, levels]) => {
      Object.entries(levels).forEach(([level, keywords]) => {
        const weight = level === 'strong' ? 3 : level === 'medium' ? 2 : 1;
        
        keywords.forEach(keyword => {
          // Check for exact word matches and phrase matches
          const keywordIndex = lowerText.indexOf(keyword);
          if (keywordIndex !== -1) {
            // Check if it's a whole word (not part of another word)
            const before = keywordIndex > 0 ? lowerText[keywordIndex - 1] : ' ';
            const after = keywordIndex + keyword.length < lowerText.length ? lowerText[keywordIndex + keyword.length] : ' ';
            const isWholeWord = /[\s\.,!?;:]/.test(before) && /[\s\.,!?;:]/.test(after);
            
            if (isWholeWord || keyword.length > 4) { // Allow longer keywords to match as substrings
              // Check for negation
              const wordIndex = words.findIndex(w => w.includes(keyword));
              const negated = wordIndex !== -1 && hasNegation(wordIndex);
              
              if (negated) {
                // Negation flips the emotion (e.g., "not happy" = sad)
                if (emotion === 'happy') scores.sad += weight;
                else if (emotion === 'sad') scores.happy += weight * 0.5;
                else if (emotion === 'calm') scores.stressed += weight * 0.5;
              } else {
                scores[emotion] += weight;
              }
            }
          }
        });
      });
    });

    // Apply intensity modifiers
    let intensityMultiplier = 1.0;
    Object.entries(intensifiers).forEach(([level, modifiers]) => {
      const multiplier = level === 'strong' ? 0.3 : level === 'medium' ? 0.15 : -0.1;
      modifiers.forEach(modifier => {
        if (lowerText.includes(modifier)) {
          intensityMultiplier += multiplier;
        }
      });
    });
    intensityMultiplier = Math.max(0.5, Math.min(2.0, intensityMultiplier));

    // Calculate total score
    const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);

    // Determine primary emotion
    let mood = 'neutral';
    let maxScore = 0;
    
    Object.entries(scores).forEach(([emotion, score]) => {
      if (score > maxScore) {
        maxScore = score;
        mood = emotion;
      }
    });

    // If no clear emotion, check for neutral indicators
    if (totalScore === 0 || maxScore < 1) {
      const neutralIndicators = ['okay', 'fine', 'alright', 'normal', 'same', 'nothing', 'neutral'];
      const hasNeutral = neutralIndicators.some(indicator => lowerText.includes(indicator));
      if (hasNeutral || totalScore === 0) {
        mood = 'neutral';
        scores.neutral = 1;
      }
    }

    // Calculate intensity (0-100)
    // Base intensity on emotion strength and context
    let baseIntensity = 50; // Default neutral
    
    if (maxScore > 0) {
      // Intensity based on score strength
      const maxPossibleScore = 15; // 5 strong keywords = 15 points
      baseIntensity = Math.min(100, 30 + (maxScore / maxPossibleScore) * 70);
      
      // Boost intensity for strong emotion words
      const strongEmotionCount = Object.entries(emotionKeywords[mood]?.strong || []).length;
      if (strongEmotionCount > 0) {
        baseIntensity = Math.min(100, baseIntensity + 15);
      }
    }

    // Apply intensity multiplier
    let intensity = Math.round(baseIntensity * intensityMultiplier);
    intensity = Math.max(10, Math.min(100, intensity));

    // Calculate confidence (0-1 range)
    let confidence = 0.60; // Base confidence
    
    if (totalScore > 0) {
      // Higher score = higher confidence
      const scoreRatio = maxScore / Math.max(totalScore, 1);
      confidence = 0.60 + (scoreRatio * 0.30); // 0.60 to 0.90
      
      // Boost confidence if emotion is clear (one dominant emotion)
      if (maxScore > totalScore * 0.6) {
        confidence = Math.min(0.95, confidence + 0.1);
      }
      
      // Reduce confidence if emotions are mixed
      const emotionCount = Object.values(scores).filter(s => s > 0).length;
      if (emotionCount > 2) {
        confidence = Math.max(0.50, confidence - 0.15);
      }
    } else {
      confidence = 0.40; // Lower confidence for neutral/no emotion
    }

    // Build emotion mix (top 3 emotions)
    const emotionMix = {};
    const sortedEmotions = Object.entries(scores)
      .filter(([_, score]) => score > 0)
      .sort(([_, a], [__, b]) => b - a)
      .slice(0, 3);

    if (sortedEmotions.length > 0) {
      const totalEmotionScore = sortedEmotions.reduce((sum, [_, score]) => sum + score, 0);
      sortedEmotions.forEach(([emotion, score]) => {
        emotionMix[emotion] = Math.round((score / totalEmotionScore) * 100);
      });
    } else {
      emotionMix[mood] = 100;
    }

    return {
      mood,
      confidence: Math.round(confidence * 100) / 100, // Round to 2 decimals
      intensity,
      emotionMix,
      rawResults: null,
    };
  }

  /**
   * Dispose resources
   */
  async dispose() {
    if (this.pipeline && typeof this.pipeline.dispose === 'function') {
      await this.pipeline.dispose();
    }
    this.pipeline = null;
    this.isInitialized = false;
  }
}

// Singleton instance
export const sentimentAnalyzer = new SentimentAnalyzer();

// Export for testing
export { SentimentAnalyzer };

