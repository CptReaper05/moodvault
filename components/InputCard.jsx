import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Platform, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { getCurrentUser } from '../services/firebaseAuth';

export default function InputCard({ onSubmit, isLoading = false }) {
  const [text, setText] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [userName, setUserName] = useState('');
  const recognitionRef = useRef(null);

  useEffect(() => {
    loadUserName();
  }, []);

  const loadUserName = async () => {
    try {
      const user = await getCurrentUser();
      if (user && user.displayName) {
        // Get first name only
        const firstName = user.displayName.split(' ')[0];
        setUserName(firstName);
      }
    } catch (error) {
      console.error('Error loading user name:', error);
    }
  };

  const handleSubmit = () => {
    if (text.trim() && !isLoading) {
      onSubmit(text.trim(), false);
      setText('');
    }
  };

  const handleVoiceInput = async () => {
    if (isRecording) {
      // Stop recording if already recording
      try {
        if (Platform.OS === 'web' && recognitionRef.current) {
          recognitionRef.current.stop();
          recognitionRef.current = null;
        } else if (Platform.OS !== 'web') {
          const { ExpoSpeechRecognitionModule } = await import('expo-speech-recognition');
          ExpoSpeechRecognitionModule.stop();
        }
      } catch (error) {
        console.error('Error stopping recording:', error);
      }
      setIsRecording(false);
      return;
    }

    if (Platform.OS === 'web') {
      // Use Web Speech API
      if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
        Alert.alert('Not Supported', 'Voice input is not supported in this browser. Please use Chrome.');
        return;
      }

      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      
      recognition.lang = 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setText(transcript);
        setIsRecording(false);
        recognitionRef.current = null;
      };

      recognition.onerror = (event) => {
        console.error('Speech recognition error:', event.error);
        if (event.error !== 'no-speech') {
          Alert.alert('Error', 'Failed to recognize speech. Please try again.');
        }
        setIsRecording(false);
        recognitionRef.current = null;
      };

      recognition.onend = () => {
        setIsRecording(false);
        recognitionRef.current = null;
      };

      try {
        recognitionRef.current = recognition;
        recognition.start();
      } catch (error) {
        console.error('Failed to start recognition:', error);
        Alert.alert('Error', 'Failed to start voice input.');
        setIsRecording(false);
        recognitionRef.current = null;
      }
    } else {
      // Native mobile - use expo-speech-recognition
      try {
        const { ExpoSpeechRecognitionModule } = await import('expo-speech-recognition');
        
        // Request permissions first
        const { status } = await ExpoSpeechRecognitionModule.requestPermissionsAsync();
        if (status !== 'granted') {
          Alert.alert(
            'Permission Required',
            'Microphone permission is required for voice input. Please enable it in your device settings.',
            [{ text: 'OK' }]
          );
          return;
        }

        setIsRecording(true);
        let finalTranscript = '';

        // Start recognition
        ExpoSpeechRecognitionModule.start({
          lang: 'en-US',
          interimResults: true,
          maxAlternatives: 1,
        });

        // Listen for results
        const resultListener = ExpoSpeechRecognitionModule.addSpeechRecognitionResultListener(
          (event) => {
            const transcript = event.results[0]?.transcript || '';
            if (event.isFinal) {
              finalTranscript = transcript;
            } else {
              // Show interim results
              setText(transcript);
            }
          }
        );

        // Listen for end
        const endListener = ExpoSpeechRecognitionModule.addSpeechRecognitionEndListener(() => {
          resultListener.remove();
          endListener.remove();
          setIsRecording(false);
          if (finalTranscript) {
            setText(finalTranscript);
          }
        });

        // Listen for errors
        const errorListener = ExpoSpeechRecognitionModule.addSpeechRecognitionErrorListener((event) => {
          resultListener.remove();
          endListener.remove();
          errorListener.remove();
          setIsRecording(false);
          console.error('Speech recognition error:', event.error);
          Alert.alert('Error', 'Failed to recognize speech. Please try again.');
        });

        // Auto-stop after 30 seconds
        setTimeout(() => {
          try {
            ExpoSpeechRecognitionModule.stop();
          } catch (error) {
            console.error('Error stopping recognition:', error);
          }
        }, 30000);

      } catch (error) {
        console.error('Voice input error:', error);
        setIsRecording(false);
        Alert.alert(
          'Error',
          'Failed to start voice input. Please make sure microphone permissions are granted.',
          [{ text: 'OK' }]
        );
      }
    }
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.container}>
        <TextInput
          style={styles.input}
          placeholder={userName ? `How are you feeling today, ${userName}?` : "How are you feeling today?"}
          placeholderTextColor="#9ca3af"
          multiline
          numberOfLines={4}
          value={text}
          onChangeText={setText}
          textAlignVertical="top"
          editable={!isLoading}
        />
        
        <View style={styles.toolbar}>
          <TouchableOpacity
            style={[styles.micButton, isRecording && styles.micButtonRecording]}
            onPress={handleVoiceInput}
            disabled={isLoading}
          >
            <MaterialIcons name="mic" size={20} color={isRecording ? "#ef4444" : "#6b7280"} />
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.analyzeButton, (!text.trim() || isLoading) && styles.analyzeButtonDisabled]}
            onPress={handleSubmit}
            disabled={!text.trim() || isLoading}
          >
            {isLoading ? (
              <ActivityIndicator color="#ffffff" size="small" />
            ) : (
              <>
                <Text style={styles.analyzeButtonText}>Analyze</Text>
                <MaterialIcons name="arrow-upward" size={16} color="#ffffff" />
              </>
            )}
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={styles.privacyNote}>
        <MaterialIcons name="lock" size={14} color="#fbbf24" />
        <Text style={styles.privacyText}>Your entries are private and encrypted locally.</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 20,
    marginBottom: 24,
  },
  container: {
    borderRadius: 24,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 2,
    padding: 24,
  },
  input: {
    fontSize: 18,
    color: '#111827',
    minHeight: 96,
    lineHeight: 28,
    padding: 0,
    marginBottom: 24,
  },
  toolbar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  micButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
    justifyContent: 'center',
  },
  micButtonRecording: {
    backgroundColor: '#fee2e2',
  },
  analyzeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#1e293b',
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 16,
    shadowColor: '#1e293b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  analyzeButtonDisabled: {
    backgroundColor: '#9ca3af',
    shadowOpacity: 0,
    elevation: 0,
  },
  analyzeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
  privacyNote: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginTop: 12,
  },
  privacyText: {
    fontSize: 12,
    color: '#9ca3af',
  },
});
