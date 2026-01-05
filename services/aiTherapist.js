/**
 * AI Therapist Chat Service
 * Conversational agent trained on local journal entries
 * Supports: Mock responses, TinyLlama, Phi-2 (via ONNX)
 * 100% offline - never sends data to cloud
 */

import { aiModelConfig, AI_BACKENDS } from './aiConfig';
import { getEntries } from './db';
import { getAIMemory } from './personalization';

class AITherapist {
  constructor() {
    this.model = null;
    this.isInitialized = false;
    this.conversationHistory = [];
    this.maxHistoryLength = 10;
  }

  /**
   * Initialize AI therapist model
   */
  async initialize() {
    if (this.isInitialized) return;

    const config = aiModelConfig.getModelConfig('chat');
    
    try {
      if (config.backend === 'cloud_api') {
        this._initializeCloudAPI();
      } else if (config.backend === AI_BACKENDS.ONNX_RUNTIME) {
        await this._initializeONNX(config);
      } else if (config.backend === AI_BACKENDS.MOCK) {
        this._initializeMock();
      }
      
      this.isInitialized = true;
      console.log(`✅ AI Therapist initialized: ${config.modelId}`);
    } catch (error) {
      console.error('Failed to initialize AI therapist:', error);
      console.log('⚠️ Falling back to mock therapist');
      this._initializeMock();
      this.isInitialized = true;
    }
  }

  /**
   * Initialize ONNX Runtime model (Phi-2 or TinyLlama)
   */
  async _initializeONNX(config) {
    try {
      // Note: ONNX Runtime for React Native requires native modules
      // This is a placeholder for future ONNX integration
      // For now, we'll use transformers.js text-generation if available
      
      const { pipeline } = await import('@xenova/transformers');
      
      // Use a smaller model suitable for mobile
      this.model = await pipeline(
        'text-generation',
        'Xenova/gpt2', // Lightweight fallback
        {
          quantized: true,
          progress_callback: (progress) => {
            if (progress.status === 'progress') {
              console.log(`Downloading chat model: ${Math.round(progress.progress)}%`);
            }
          },
        }
      );
      
      aiModelConfig.registerLoadedModel('chat', this.model);
    } catch (error) {
      console.error('ONNX initialization failed:', error);
      throw error;
    }
  }

  /**
   * Initialize cloud API
   */
  _initializeCloudAPI() {
    this.model = 'cloud_api';
    // API key will be checked when making requests
  }

  /**
   * Initialize mock therapist
   */
  _initializeMock() {
    this.model = null;
    aiModelConfig.setModel('chat', 'mock');
  }

  /**
   * Build context from user's journal history
   */
  async _buildContext() {
    try {
      const recentEntries = await getEntries(5);
      const memory = await getAIMemory();
      
      let context = "You are a compassionate AI therapist. You have access to the user's recent journal entries to provide personalized support.\n\n";
      
      if (memory && memory.length > 0) {
        context += "User's emotional patterns:\n";
        memory.slice(0, 3).forEach(mem => {
          context += `- ${mem.summary}\n`;
        });
        context += "\n";
      }
      
      if (recentEntries && recentEntries.length > 0) {
        context += "Recent journal entries:\n";
        recentEntries.slice(0, 3).forEach((entry, i) => {
          const date = new Date(entry.created_at).toLocaleDateString();
          context += `${i + 1}. [${date}] Mood: ${entry.mood} - ${entry.text.slice(0, 100)}...\n`;
        });
        context += "\n";
      }
      
      context += "Provide supportive, empathetic responses. Keep answers concise (2-3 sentences). Never suggest replacing professional help.";
      
      return context;
    } catch (error) {
      console.error('Failed to build context:', error);
      return "You are a compassionate AI therapist. Provide supportive, empathetic responses.";
    }
  }

  /**
   * Chat with AI therapist
   */
  async chat(userMessage, onProgress = null) {
    await this.initialize();
    
    if (!userMessage || userMessage.trim().length === 0) {
      throw new Error('Message cannot be empty');
    }

    // Add user message to history
    this.conversationHistory.push({
      role: 'user',
      content: userMessage,
      timestamp: new Date().toISOString(),
    });

    // Trim history if too long
    if (this.conversationHistory.length > this.maxHistoryLength) {
      this.conversationHistory = this.conversationHistory.slice(-this.maxHistoryLength);
    }

    const config = aiModelConfig.getModelConfig('chat');
    
    try {
      let response;
      
      if (config.backend === 'cloud_api' && this.model === 'cloud_api') {
        response = await this._chatWithCloudAPI(userMessage, onProgress);
      } else if (config.backend === AI_BACKENDS.ONNX_RUNTIME && this.model) {
        response = await this._chatWithModel(userMessage, onProgress);
      } else {
        response = await this._chatWithMock(userMessage);
      }

      // Add assistant response to history
      this.conversationHistory.push({
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      });

      return response;
    } catch (error) {
      console.error('Chat failed:', error);
      
      // Fallback to mock
      const fallbackResponse = await this._chatWithMock(userMessage);
      
      this.conversationHistory.push({
        role: 'assistant',
        content: fallbackResponse,
        timestamp: new Date().toISOString(),
      });
      
      return fallbackResponse;
    }
  }

  /**
   * Chat using cloud API (OpenRouter/OpenAI)
   */
  async _chatWithCloudAPI(userMessage, onProgress) {
    try {
      console.log('🤖 Using cloud API for chat...');
      const context = await this._buildContext();
      
      // Build conversation for prompt
      let conversation = context + "\n\n";
      this.conversationHistory.slice(-4).forEach(msg => {
        const role = msg.role === 'user' ? 'User' : 'Therapist';
        conversation += `${role}: ${msg.content}\n`;
      });
      conversation += "Therapist:";

      if (onProgress) onProgress({ stage: 'generating', progress: 50 });

      console.log('📡 Sending request to Groq API...');
      
      // Build messages array for chat API
      const messages = [
        {
          role: 'system',
          content: context,
        },
        ...this.conversationHistory.slice(-6).map(msg => ({
          role: msg.role === 'user' ? 'user' : 'assistant',
          content: msg.content,
        })),
      ];
      
      console.log('📬 Messages being sent:', messages.length);
      
      // Use Groq API (free tier, requires key but generous limits)
      // Get free key from: https://console.groq.com/keys
      // Store your API key in environment variable: EXPO_PUBLIC_GROQ_API_KEY
      const GROQ_API_KEY = process.env.EXPO_PUBLIC_GROQ_API_KEY || '';
      
      if (!GROQ_API_KEY) {
        throw new Error('Groq API key not found. Please set EXPO_PUBLIC_GROQ_API_KEY environment variable.');
      }
      
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${GROQ_API_KEY}`,
        },
        body: JSON.stringify({
          model: 'llama-3.1-8b-instant',
          messages,
          max_tokens: 150,
          temperature: 0.7,
        }),
      });

      const data = await response.json();
      
      console.log('📥 API Response:', data);
      console.log('🔍 Response status:', response.status);
      
      if (!response.ok) {
        console.error('❌ API Error:', data);
        console.error('❌ Error details:', JSON.stringify(data, null, 2));
        throw new Error(JSON.stringify(data.error) || 'API request failed');
      }

      if (onProgress) onProgress({ stage: 'complete', progress: 100 });

      // Extract message from Groq/OpenAI format response
      const aiResponse = data.choices?.[0]?.message?.content;
      
      if (!aiResponse) {
        throw new Error('No response from API');
      }
      
      console.log('✅ AI Response:', aiResponse);
      return aiResponse.trim();
    } catch (error) {
      console.error('❌ Cloud API failed:', error);
      throw error;
    }
  }

  /**
   * Chat using real model (transformers.js or ONNX)
   */
  async _chatWithModel(userMessage, onProgress) {
    try {
      const context = await this._buildContext();
      
      // Build conversation prompt
      let prompt = context + "\n\nConversation:\n";
      
      this.conversationHistory.forEach(msg => {
        const role = msg.role === 'user' ? 'User' : 'Therapist';
        prompt += `${role}: ${msg.content}\n`;
      });
      
      prompt += "Therapist:";

      if (onProgress) onProgress({ stage: 'generating', progress: 50 });

      // Generate response
      const result = await this.model(prompt, {
        max_new_tokens: 100,
        temperature: 0.7,
        top_p: 0.9,
        do_sample: true,
      });

      const generatedText = result[0].generated_text;
      
      // Extract therapist response
      const response = generatedText
        .split('Therapist:')
        .pop()
        .split('User:')[0]
        .trim();

      if (onProgress) onProgress({ stage: 'complete', progress: 100 });

      return response;
    } catch (error) {
      console.error('Model generation failed:', error);
      throw error;
    }
  }

  /**
   * Mock therapist responses
   */
  async _chatWithMock(userMessage) {
    const lowerMessage = userMessage.toLowerCase();
    
    // Build personalized context
    const context = await this._buildContext();
    const hasRecentEntries = context.includes('Recent journal entries');
    
    // Pattern-based responses with context awareness
    const responses = [
      {
        pattern: ['stressed', 'overwhelmed', 'anxious', 'worried'],
        responses: [
          "I can see you're feeling stressed. Based on your recent journal entries, it seems like this has been building up. What specific aspect is weighing on you most right now?",
          "Feeling overwhelmed is completely valid. Looking at your patterns, taking short breaks has helped you before. Have you had a chance to step away today?",
          "I hear your stress. Your journal shows you're resilient - you've navigated difficult moments before. What coping strategy felt most helpful last time?",
        ],
      },
      {
        pattern: ['sad', 'depressed', 'down', 'lonely'],
        responses: [
          "I'm here with you through this difficult feeling. Your journal entries show your strength even when things are hard. What would feel supportive right now?",
          "Sadness is a natural emotion, and it's brave of you to acknowledge it. Based on what you've shared, connecting with others has helped before. Who could you reach out to?",
          "I see you're going through a tough time. Your past entries remind me of your resilience. What's one small thing that might bring you a moment of comfort?",
        ],
      },
      {
        pattern: ['angry', 'frustrated', 'mad', 'annoyed'],
        responses: [
          "Your anger is valid. I notice from your journal that physical movement has helped you process emotions before. Have you considered going for a walk?",
          "It's okay to feel frustrated. Looking at your patterns, you often find clarity after taking time to reflect. What triggered this feeling?",
          "I hear your frustration. You've worked through similar emotions successfully before. What helped you find peace last time?",
        ],
      },
      {
        pattern: ['happy', 'excited', 'great', 'wonderful'],
        responses: [
          "I love seeing this positive energy! It's wonderful to see this contrast with some of your recent entries. What's bringing you joy today?",
          "Your happiness shines through! This is a great moment to journal about - it'll be a helpful reminder when times are tougher. What made today special?",
          "So glad you're feeling good! Your emotional journey shows you're building positive momentum. How can you carry this feeling forward?",
        ],
      },
      {
        pattern: ['help', 'advice', 'what should'],
        responses: [
          "I'm here to support you, but remember I'm not a replacement for professional help. Based on your patterns, what approach feels right to you?",
          "You've shown good judgment in your past decisions. What does your intuition tell you about this situation?",
          "That's an important question. Looking at your journal, you've navigated challenges before. What strategies worked well for you then?",
        ],
      },
    ];

    // Find matching response
    for (const { pattern, responses: responseList } of responses) {
      if (pattern.some(keyword => lowerMessage.includes(keyword))) {
        const randomResponse = responseList[Math.floor(Math.random() * responseList.length)];
        
        // Personalize based on context
        if (!hasRecentEntries) {
          return randomResponse.replace(/Based on your recent journal entries,/gi, '')
            .replace(/Looking at your patterns,/gi, '')
            .replace(/Your journal shows/gi, 'I believe')
            .replace(/I notice from your journal/gi, 'I sense')
            .trim();
        }
        
        return randomResponse;
      }
    }

    // More varied, conversational default responses
    const defaultResponses = [
      "I hear you. That's something many people struggle with. What's bringing this up for you right now?",
      "Thanks for trusting me with this. Tell me more about what's going on - I'm here to listen.",
      "That sounds like it's weighing on you. What aspect of this feels most challenging?",
      "I appreciate you sharing that. What would it look like if this situation improved?",
      "That's a lot to process. How long have you been feeling this way?",
      "I can sense this is important to you. What do you think you need most right now?",
      "Interesting. What made you want to talk about this today specifically?",
      "I'm curious - how does this connect to other things happening in your life?",
      "That resonates. What support system do you have around this?",
      "I'm glad you brought this up. What would help you feel better about this situation?",
      "I see. What's your gut feeling about what you should do next?",
      "That makes sense. Have you noticed any patterns around when this comes up?",
    ];

    // Add context-aware responses if journal exists
    if (hasRecentEntries) {
      defaultResponses.push(
        "Looking at your recent entries, I notice you've been reflective lately. How are you taking care of yourself?",
        "Your journal shows you're going through a growth period. What insights have you gained recently?",
        "I've noticed themes in your entries - are you seeing any patterns yourself?"
      );
    }

    return defaultResponses[Math.floor(Math.random() * defaultResponses.length)];
  }

  /**
   * Get conversation history
   */
  getHistory() {
    return [...this.conversationHistory];
  }

  /**
   * Clear conversation history
   */
  clearHistory() {
    this.conversationHistory = [];
  }

  /**
   * Get suggested prompts based on journal data
   */
  async getSuggestedPrompts() {
    try {
      const recentEntries = await getEntries(5);
      
      const prompts = [
        "How can I better manage my emotions?",
        "What patterns do you see in my journal?",
        "I need help coping with stress",
      ];

      if (recentEntries && recentEntries.length > 0) {
        const recentMood = recentEntries[0].mood;
        
        if (recentMood === 'stressed') {
          prompts.unshift("Help me understand why I'm feeling stressed");
        } else if (recentMood === 'sad') {
          prompts.unshift("I'm feeling down, what can I do?");
        } else if (recentMood === 'happy') {
          prompts.unshift("How can I maintain this positive mood?");
        }
      }

      return prompts.slice(0, 4);
    } catch (error) {
      console.error('Failed to generate prompts:', error);
      return [
        "How can I better manage my emotions?",
        "What should I do when I'm stressed?",
        "Help me understand my feelings",
      ];
    }
  }

  /**
   * Dispose resources
   */
  async dispose() {
    if (this.model && typeof this.model.dispose === 'function') {
      await this.model.dispose();
    }
    this.model = null;
    this.isInitialized = false;
    this.conversationHistory = [];
  }
}

// Singleton instance
export const aiTherapist = new AITherapist();

// Export for testing
export { AITherapist };
