/**
 * Voice Mood Analysis Pipeline
 * Transcribes voice to text, then analyzes sentiment
 * Supports: Native device speech recognition, Whisper (transformers.js)
 */

import { Platform } from 'react-native';
import { aiModelConfig, AI_BACKENDS } from './aiConfig';
import { sentimentAnalyzer } from './sentimentAnalyzer';

class VoiceAnalyzer {
  constructor() {
    this.isRecording = false;
    this.transcriber = null;
    this.isInitialized = false;
  }

  /**
   * Initialize voice analyzer
   */
  async initialize() {
    if (this.isInitialized) return;

    const config = aiModelConfig.getModelConfig('speech');
    
    try {
      if (config.backend === 'native') {
        await this._initializeNativeSpeech();
      } else if (config.backend === AI_BACKENDS.TRANSFORMERS_JS) {
        await this._initializeWhisper(config);
      }
      
      this.isInitialized = true;
      console.log(`✅ Voice analyzer initialized: ${config.modelId}`);
    } catch (error) {
      console.error('Failed to initialize voice analyzer:', error);
      console.log('⚠️ Falling back to native speech recognition');
      await this._initializeNativeSpeech();
      this.isInitialized = true;
    }
  }

  /**
   * Initialize native device speech recognition
   */
  async _initializeNativeSpeech() {
    try {
      // Check if expo-speech-recognition is available
      const { ExpoSpeechRecognitionModule } = await import('expo-speech-recognition');
      
      // Request permissions
      const { status } = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
      
      if (status !== 'granted') {
        throw new Error('Microphone permission not granted');
      }
      
      this.transcriber = 'native';
      aiModelConfig.setModel('speech', 'native');
    } catch (error) {
      console.error('Native speech recognition not available:', error);
      throw error;
    }
  }

  /**
   * Initialize Whisper model via transformers.js
   */
  async _initializeWhisper(config) {
    try {
      const { pipeline } = await import('@xenova/transformers');
      
      this.transcriber = await pipeline(
        config.task,
        config.modelId,
        {
          quantized: config.quantized,
          progress_callback: (progress) => {
            if (progress.status === 'progress') {
              console.log(`Downloading Whisper: ${Math.round(progress.progress)}%`);
            }
          },
        }
      );
      
      aiModelConfig.registerLoadedModel('speech', this.transcriber);
    } catch (error) {
      console.error('Whisper initialization failed:', error);
      throw error;
    }
  }

  /**
   * Start voice recording and return transcription
   */
  async startRecording(onPartialResult = null) {
    await this.initialize();
    
    if (this.isRecording) {
      throw new Error('Already recording');
    }

    this.isRecording = true;
    const config = aiModelConfig.getModelConfig('speech');

    try {
      if (config.backend === 'native') {
        return await this._recordWithNative(onPartialResult);
      } else if (config.backend === AI_BACKENDS.TRANSFORMERS_JS) {
        return await this._recordWithWhisper(onPartialResult);
      }
    } catch (error) {
      console.error('Recording failed:', error);
      throw error;
    } finally {
      this.isRecording = false;
    }
  }

  /**
   * Record using native speech recognition
   */
  async _recordWithNative(onPartialResult) {
    try {
      const { ExpoSpeechRecognitionModule } = await import('expo-speech-recognition');
      
      return new Promise((resolve, reject) => {
        let finalTranscript = '';
        
        ExpoSpeechRecognitionModule.start({
          lang: 'en-US',
          interimResults: true,
          maxAlternatives: 1,
        });

        const resultListener = ExpoSpeechRecognitionModule.addSpeechRecognitionResultListener(
          (event) => {
            const transcript = event.results[0]?.transcript || '';
            
            if (event.isFinal) {
              finalTranscript = transcript;
            } else if (onPartialResult) {
              onPartialResult(transcript);
            }
          }
        );

        const endListener = ExpoSpeechRecognitionModule.addSpeechRecognitionEndListener(() => {
          resultListener.remove();
          endListener.remove();
          resolve(finalTranscript);
        });

        const errorListener = ExpoSpeechRecognitionModule.addSpeechRecognitionErrorListener((event) => {
          resultListener.remove();
          endListener.remove();
          errorListener.remove();
          reject(new Error(event.error));
        });

        // Auto-stop after 30 seconds
        setTimeout(() => {
          ExpoSpeechRecognitionModule.stop();
        }, 30000);
      });
    } catch (error) {
      console.error('Native recording failed:', error);
      throw error;
    }
  }

  /**
   * Record and transcribe using Whisper
   */
  async _recordWithWhisper(onPartialResult) {
    try {
      // Use expo-av to record audio
      const { Audio } = await import('expo-av');
      
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: true,
        playsInSilentModeIOS: true,
      });

      const recording = new Audio.Recording();
      await recording.prepareToRecordAsync({
        android: {
          extension: '.wav',
          outputFormat: Audio.RECORDING_OPTION_ANDROID_OUTPUT_FORMAT_DEFAULT,
          audioEncoder: Audio.RECORDING_OPTION_ANDROID_AUDIO_ENCODER_DEFAULT,
          sampleRate: 16000,
          numberOfChannels: 1,
          bitRate: 128000,
        },
        ios: {
          extension: '.wav',
          audioQuality: Audio.RECORDING_OPTION_IOS_AUDIO_QUALITY_HIGH,
          sampleRate: 16000,
          numberOfChannels: 1,
          bitRate: 128000,
          linearPCMBitDepth: 16,
          linearPCMIsBigEndian: false,
          linearPCMIsFloat: false,
        },
      });

      await recording.startAsync();

      // Wait for user to stop or auto-stop after 30s
      await new Promise(resolve => setTimeout(resolve, 30000));
      
      await recording.stopAndUnloadAsync();
      const uri = recording.getURI();

      // Transcribe with Whisper
      if (this.transcriber && typeof this.transcriber === 'object') {
        const result = await this.transcriber(uri);
        return result.text;
      }

      throw new Error('Whisper transcriber not available');
    } catch (error) {
      console.error('Whisper recording failed:', error);
      throw error;
    }
  }

  /**
   * Stop current recording
   */
  async stopRecording() {
    if (!this.isRecording) return;

    const config = aiModelConfig.getModelConfig('speech');

    try {
      if (config.backend === 'native') {
        const { ExpoSpeechRecognitionModule } = await import('expo-speech-recognition');
        ExpoSpeechRecognitionModule.stop();
      }
      // Whisper recording stops automatically via timeout
    } catch (error) {
      console.error('Failed to stop recording:', error);
    }

    this.isRecording = false;
  }

  /**
   * Analyze voice input (transcribe + sentiment analysis)
   */
  async analyzeVoice(onProgress = null) {
    try {
      // Transcribe
      if (onProgress) onProgress({ stage: 'transcribing', progress: 0 });
      
      const transcript = await this.startRecording((partial) => {
        if (onProgress) {
          onProgress({ stage: 'transcribing', progress: 50, partial });
        }
      });

      if (!transcript || transcript.trim().length === 0) {
        throw new Error('No speech detected');
      }

      if (onProgress) onProgress({ stage: 'analyzing', progress: 75 });

      // Analyze sentiment
      const sentimentResult = await sentimentAnalyzer.analyze(transcript);

      if (onProgress) onProgress({ stage: 'complete', progress: 100 });

      return {
        text: transcript,
        ...sentimentResult,
        isVoice: true,
      };
    } catch (error) {
      console.error('Voice analysis failed:', error);
      throw error;
    }
  }

  /**
   * Check if voice recording is supported on this device
   */
  async isSupported() {
    try {
      await this.initialize();
      return true;
    } catch (error) {
      return false;
    }
  }

  /**
   * Dispose resources
   */
  async dispose() {
    if (this.transcriber && typeof this.transcriber === 'object' && typeof this.transcriber.dispose === 'function') {
      await this.transcriber.dispose();
    }
    this.transcriber = null;
    this.isInitialized = false;
  }
}

// Singleton instance
export const voiceAnalyzer = new VoiceAnalyzer();

// Export for testing
export { VoiceAnalyzer };
