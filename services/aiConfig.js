/**
 * AI Model Configuration
 * Defines available AI backends and their configurations
 * Supports graceful fallback from real models to mock
 */

export const AI_BACKENDS = {
  MOCK: 'mock',
  TRANSFORMERS_JS: 'transformers_js',
  ONNX_RUNTIME: 'onnx_runtime',
};

export const AI_MODELS = {
  // Sentiment Analysis Models
  sentiment: {
    distilbert: {
      backend: AI_BACKENDS.TRANSFORMERS_JS,
      modelId: 'Xenova/distilbert-base-uncased-finetuned-sst-2-english',
      task: 'sentiment-analysis',
      quantized: true,
      size: '65MB',
      accuracy: 'high',
    },
    miniLM: {
      backend: AI_BACKENDS.TRANSFORMERS_JS,
      modelId: 'Xenova/distilroberta-base-go-emotions',
      task: 'text-classification',
      quantized: true,
      size: '82MB',
      accuracy: 'very-high',
      emotions: ['joy', 'sadness', 'anger', 'fear', 'surprise', 'disgust', 'neutral'],
    },
    mock: {
      backend: AI_BACKENDS.MOCK,
      modelId: 'mock-sentiment',
      task: 'sentiment-analysis',
      size: '0MB',
      accuracy: 'demo',
    },
  },

  // Speech Recognition Models
  speech: {
    whisperTiny: {
      backend: AI_BACKENDS.TRANSFORMERS_JS,
      modelId: 'Xenova/whisper-tiny',
      task: 'automatic-speech-recognition',
      quantized: true,
      size: '40MB',
      accuracy: 'medium',
    },
    whisperBase: {
      backend: AI_BACKENDS.TRANSFORMERS_JS,
      modelId: 'Xenova/whisper-base',
      task: 'automatic-speech-recognition',
      quantized: true,
      size: '74MB',
      accuracy: 'high',
    },
    native: {
      backend: 'native',
      modelId: 'expo-speech-recognition',
      task: 'automatic-speech-recognition',
      size: '0MB',
      accuracy: 'high',
      note: 'Uses device built-in speech recognition',
    },
  },

  // Conversational AI Models (for chat feature)
  chat: {
    cloudAPI: {
      backend: 'cloud_api',
      modelId: 'openrouter', // or 'openai'
      task: 'text-generation',
      size: '0MB',
      accuracy: 'very-high',
      contextWindow: 4096,
      note: 'Uses cloud API - requires internet and API key',
    },
    phi2Quantized: {
      backend: AI_BACKENDS.ONNX_RUNTIME,
      modelId: 'microsoft/phi-2-onnx-int4',
      task: 'text-generation',
      quantized: true,
      size: '1.5GB',
      accuracy: 'high',
      contextWindow: 2048,
    },
    tinyLlama: {
      backend: AI_BACKENDS.ONNX_RUNTIME,
      modelId: 'TinyLlama/TinyLlama-1.1B-Chat-v1.0-ONNX',
      task: 'text-generation',
      quantized: true,
      size: '650MB',
      accuracy: 'medium',
      contextWindow: 2048,
    },
    mock: {
      backend: AI_BACKENDS.MOCK,
      modelId: 'mock-chat',
      task: 'text-generation',
      size: '0MB',
      accuracy: 'demo',
    },
  },
};

export const DEFAULT_CONFIG = {
  sentiment: 'mock', // Use mock for now (transformers.js has bundler issues on web)
  speech: 'native', // Native device speech recognition
  chat: 'cloudAPI', // Real AI via cloud API
  autoDownload: true, // Auto-download models on first use
  cacheModels: true,
  offlineOnly: false, // Cloud API requires internet
};

export class AIModelConfig {
  constructor() {
    this.config = { ...DEFAULT_CONFIG };
    this.loadedModels = new Map();
  }

  /**
   * Get current model configuration for a task
   */
  getModelConfig(taskType) {
    const modelName = this.config[taskType];
    const models = AI_MODELS[taskType];
    
    if (!models || !models[modelName]) {
      console.warn(`Model ${modelName} not found for task ${taskType}, using mock`);
      return models.mock || { backend: AI_BACKENDS.MOCK };
    }
    
    return models[modelName];
  }

  /**
   * Set model for a specific task
   */
  setModel(taskType, modelName) {
    if (!AI_MODELS[taskType] || !AI_MODELS[taskType][modelName]) {
      throw new Error(`Invalid model ${modelName} for task ${taskType}`);
    }
    
    this.config[taskType] = modelName;
    return this.getModelConfig(taskType);
  }

  /**
   * Check if a model is loaded in memory
   */
  isModelLoaded(taskType) {
    return this.loadedModels.has(taskType);
  }

  /**
   * Register a loaded model instance
   */
  registerLoadedModel(taskType, modelInstance) {
    this.loadedModels.set(taskType, modelInstance);
  }

  /**
   * Get loaded model instance
   */
  getLoadedModel(taskType) {
    return this.loadedModels.get(taskType);
  }

  /**
   * Unload model from memory
   */
  unloadModel(taskType) {
    const model = this.loadedModels.get(taskType);
    if (model && typeof model.dispose === 'function') {
      model.dispose();
    }
    this.loadedModels.delete(taskType);
  }

  /**
   * Get list of available models for a task
   */
  getAvailableModels(taskType) {
    return Object.entries(AI_MODELS[taskType] || {}).map(([name, config]) => ({
      name,
      ...config,
    }));
  }

  /**
   * Calculate total size of configured models
   */
  getTotalModelSize() {
    let totalMB = 0;
    
    for (const taskType of Object.keys(this.config)) {
      const modelConfig = this.getModelConfig(taskType);
      const sizeStr = modelConfig.size || '0MB';
      const sizeMB = parseFloat(sizeStr.replace(/[^0-9.]/g, '')) || 0;
      totalMB += sizeMB;
    }
    
    return totalMB;
  }
}

// Singleton instance
export const aiModelConfig = new AIModelConfig();
