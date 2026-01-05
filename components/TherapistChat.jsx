import { IconSymbol } from '@/components/ui/icon-symbol';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Image,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';
import { aiTherapist } from '../services/aiTherapist';
import { voiceAnalyzer } from '../services/voiceAnalyzer';

export default function TherapistChat() {
  const router = useRouter();
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [suggestedPrompts, setSuggestedPrompts] = useState([]);
  const scrollViewRef = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    loadSuggestedPrompts();
    
    // Add welcome message matching the design
    setMessages([{
      role: 'assistant',
      content: "Hello there. I'm here to listen without judgment. It's a safe space for you. How are you feeling right now?",
      timestamp: new Date().toISOString(),
    }]);
  }, []);

  useEffect(() => {
    // Scroll to bottom when messages change
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 100);
  }, [messages, isLoading]);

  const loadSuggestedPrompts = async () => {
    try {
      const prompts = await aiTherapist.getSuggestedPrompts();
      setSuggestedPrompts(prompts);
    } catch (error) {
      console.error('Failed to load prompts:', error);
    }
  };

  const sendMessage = async (text = inputText) => {
    if (!text.trim() || isLoading) return;

    const userMessage = {
      role: 'user',
      content: text.trim(),
      timestamp: new Date().toISOString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);

    try {
      const response = await aiTherapist.chat(text.trim());
      
      const assistantMessage = {
        role: 'assistant',
        content: response,
        timestamp: new Date().toISOString(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Chat error:', error);
      
      const errorMessage = {
        role: 'assistant',
        content: "I'm sorry, I'm having trouble responding right now. Please try again.",
        timestamp: new Date().toISOString(),
        isError: true,
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickAction = (action) => {
    let message = '';
    switch(action) {
      case 'guide':
        message = "I need guidance on how to manage my emotions better.";
        break;
      case 'vent':
        message = "I just need to vent about what's bothering me.";
        break;
      case 'breathe':
        message = "Help me with a breathing exercise to calm down.";
        break;
      case 'journal':
        message = "I'd like to switch to journal mode.";
        break;
      default:
        return;
    }
    sendMessage(message);
  };

  const handleVoiceInput = async () => {
    if (isRecording) {
      // Stop recording
      if (Platform.OS === 'web' && recognitionRef.current) {
        recognitionRef.current.stop();
        recognitionRef.current = null;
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
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsRecording(true);
      };

      recognition.onresult = (event) => {
        const transcript = event.results[0][0].transcript;
        setInputText(prev => prev + (prev ? ' ' : '') + transcript);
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
      // Native mobile - use voiceAnalyzer service
      try {
        setIsRecording(true);
        const transcription = await voiceAnalyzer.startRecording((partialResult) => {
          // Update input with partial results if available
          if (partialResult && typeof partialResult === 'string') {
            setInputText(partialResult);
          }
        });
        
        if (transcription && typeof transcription === 'string' && transcription.trim()) {
          setInputText(prev => prev + (prev ? ' ' : '') + transcription);
        }
        setIsRecording(false);
      } catch (error) {
        console.error('Voice recording error:', error);
        Alert.alert('Error', 'Failed to record voice. Please check microphone permissions.');
        setIsRecording(false);
      }
    }
  };

  const formatDate = (timestamp) => {
    const date = new Date(timestamp);
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      const time = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      return `Today, ${time}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      const time = date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: true });
      return `Yesterday, ${time}`;
    }
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getDateSeparator = (currentIndex) => {
    if (currentIndex === 0) return formatDate(messages[0].timestamp);
    
    const currentDate = new Date(messages[currentIndex].timestamp);
    const prevDate = new Date(messages[currentIndex - 1].timestamp);
    
    if (currentDate.toDateString() !== prevDate.toDateString()) {
      return formatDate(messages[currentIndex].timestamp);
    }
    
    return null;
  };

  return (
    <KeyboardAvoidingView 
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <IconSymbol name="arrow_back" size={24} color="#0d141b" />
        </TouchableOpacity>
        
        <View style={styles.headerCenter}>
          <View style={styles.avatarContainer}>
            <Image
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA36DmnMzPZNs6AHWTAX90rIiwKbxqFL9imgiJ9adsvO7jFsOTomC03cPnzJ0c2uCry8ka43o616lFYqLfUdaDmafgQxTMRbyr_vH9WGss4NIrjSU351ODDnRmxNpZ-jz2oXd1STER5LL8dX67MjHpEawqqv0OTR7ePOX0CYIFBj0HF9YCGBCkxdy25xIaKO0r-EnDcyhzE2PJE5-pwNsCWLiCnXIV1Q_7515wem8vRaoJoXEziBmItrnP5FIr9LS7Qr1e8ZsrD4eAp' }}
              style={styles.avatar}
            />
            <View style={styles.onlineIndicator} />
          </View>
          <View style={styles.headerText}>
            <Text style={styles.headerTitle}>AI Therapist</Text>
            <Text style={styles.headerSubtitle}>Online • Ready to listen</Text>
          </View>
        </View>
        
      </View>

      {/* Chat Messages */}
      <ScrollView 
        ref={scrollViewRef}
        style={styles.messagesContainer}
        contentContainerStyle={styles.messagesContent}
        showsVerticalScrollIndicator={false}
      >
        {messages.map((message, index) => {
          const dateSeparator = getDateSeparator(index);
          
          return (
            <React.Fragment key={index}>
              {dateSeparator && (
                <View style={styles.dateSeparator}>
                  <Text style={styles.dateText}>{dateSeparator}</Text>
                </View>
              )}
              
              {message.role === 'assistant' ? (
                <View style={styles.aiMessageContainer}>
                  <Image
                    source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCacSkKCUImmfh1n6bxbarxFskLtN4K4d-ycwVfVY3_ExvSbXYjp7mGfmHE1ma2kNNPTPv22AIsgCSUOfnT0o9xvOjvrXbbuA8id2yykdyxTImsvA0UMskSQAIc8pGTV09Vxos30z1F96gA3Cza_1OHOWLO6-uq2F7PwO2Kxf3xmMXXrHwOnzhIfuv1OER5EcgOO9PwsuXAjMNpuiIxaWlwvOQ_MkBv-_6XY_dCDiiW4rGhULygbTbQyFoPfrrlZziReRmhikhHLG00' }}
                    style={styles.messageAvatar}
                  />
                  <View style={styles.aiMessageContent}>
                    <Text style={styles.messageLabel}>AI Therapist</Text>
                    <View style={styles.aiBubble}>
                      <Text style={styles.aiMessageText}>{message.content}</Text>
                    </View>
                  </View>
                </View>
              ) : (
                <View style={styles.userMessageContainer}>
                  <View style={styles.userMessageContent}>
                    <Text style={styles.messageLabel}>You</Text>
                    <View style={styles.userBubble}>
                      <Text style={styles.userMessageText}>{message.content}</Text>
                    </View>
                  </View>
                </View>
              )}
            </React.Fragment>
          );
        })}

        {/* Typing Indicator */}
        {isLoading && (
          <View style={styles.aiMessageContainer}>
            <Image
              source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCacSkKCUImmfh1n6bxbarxFskLtN4K4d-ycwVfVY3_ExvSbXYjp7mGfmHE1ma2kNNPTPv22AIsgCSUOfnT0o9xvOjvrXbbuA8id2yykdyxTImsvA0UMskSQAIc8pGTV09Vxos30z1F96gA3Cza_1OHOWLO6-uq2F7PwO2Kxf3xmMXXrHwOnzhIfuv1OER5EcgOO9PwsuXAjMNpuiIxaWlwvOQ_MkBv-_6XY_dCDiiW4rGhULygbTbQyFoPfrrlZziReRmhikhHLG00' }}
              style={styles.messageAvatar}
            />
            <View style={styles.typingIndicator}>
              <ActivityIndicator size="small" color="#4c739a" />
            </View>
          </View>
        )}
        
        <View style={styles.spacer} />
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        {/* Quick Action Chips */}
        <ScrollView 
          horizontal 
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.quickActionsContainer}
        >
          <TouchableOpacity 
            style={[styles.quickActionChip, styles.quickActionChipActive]}
            onPress={() => handleQuickAction('guide')}
          >
            <IconSymbol name="self_improvement" size={18} color="#137fec" />
            <Text style={styles.quickActionTextActive}>Guide me</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickActionChip}
            onPress={() => handleQuickAction('vent')}
          >
            <Text style={styles.quickActionText}>I just need to vent</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickActionChip}
            onPress={() => handleQuickAction('breathe')}
          >
            <Text style={styles.quickActionText}>Help me breathe</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={styles.quickActionChip}
            onPress={() => handleQuickAction('journal')}
          >
            <Text style={styles.quickActionText}>Journal mode</Text>
          </TouchableOpacity>
        </ScrollView>

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={inputText}
              onChangeText={setInputText}
              placeholder="Type a message..."
              placeholderTextColor="#94a3b8"
              multiline
              maxLength={500}
              textAlignVertical="top"
            />
            
            <View style={styles.inputRight}>
              <TouchableOpacity 
                style={[styles.micButton, isRecording && styles.micButtonActive]}
                onPress={handleVoiceInput}
                disabled={isLoading}
              >
                {isRecording ? (
                  <ActivityIndicator size="small" color="#dc2626" />
                ) : (
                  <IconSymbol name="mic" size={20} color={isRecording ? "#dc2626" : "#4c739a"} />
                )}
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={[styles.sendButton, (!inputText.trim() || isLoading) && styles.sendButtonDisabled]}
                onPress={() => sendMessage()}
                disabled={!inputText.trim() || isLoading}
              >
                <IconSymbol name="send" size={20} color="#ffffff" />
              </TouchableOpacity>
            </View>
          </View>
          
          {/* Disclaimer */}
          <Text style={styles.disclaimer}>
            AI is not a doctor. For emergencies, please call Emergency Services.
          </Text>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7f8',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -8,
  },
  headerCenter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  onlineIndicator: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#22c55e',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  headerText: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0d141b',
  },
  headerSubtitle: {
    fontSize: 12,
    color: '#4c739a',
    fontWeight: '500',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
    gap: 24,
  },
  dateSeparator: {
    alignItems: 'center',
    marginVertical: 8,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4c739a',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  aiMessageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 12,
  },
  messageAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#e5e7eb',
  },
  aiMessageContent: {
    flex: 1,
    maxWidth: '85%',
    gap: 4,
  },
  messageLabel: {
    fontSize: 12,
    color: '#4c739a',
    marginLeft: 4,
    marginBottom: 2,
  },
  aiBubble: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderBottomLeftRadius: 0,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  aiMessageText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#0d141b',
  },
  userMessageContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    gap: 12,
  },
  userMessageContent: {
    flex: 1,
    maxWidth: '85%',
    alignItems: 'flex-end',
    gap: 4,
  },
  userBubble: {
    backgroundColor: '#137fec',
    borderRadius: 16,
    borderBottomRightRadius: 0,
    padding: 16,
    shadowColor: '#137fec',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },
  userMessageText: {
    fontSize: 14,
    lineHeight: 20,
    color: '#ffffff',
  },
  typingIndicator: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    borderBottomLeftRadius: 0,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    width: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  spacer: {
    height: 8,
  },
  footer: {
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    paddingTop: 8,
    paddingBottom: 16,
  },
  quickActionsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 8,
  },
  quickActionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
  },
  quickActionChipActive: {
    backgroundColor: 'rgba(19, 127, 236, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(19, 127, 236, 0.2)',
  },
  quickActionText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#0d141b',
  },
  quickActionTextActive: {
    fontSize: 12,
    fontWeight: '600',
    color: '#137fec',
  },
  inputContainer: {
    paddingHorizontal: 16,
    paddingTop: 8,
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    backgroundColor: '#f1f5f9',
    borderRadius: 16,
    padding: 8,
    gap: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#0d141b',
    maxHeight: 120,
    paddingVertical: 10,
    paddingHorizontal: 0,
  },
  inputRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingBottom: 4,
  },
  micButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
  },
  micButtonActive: {
    backgroundColor: '#fee2e2',
  },
  sendButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#137fec',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#137fec',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 3,
  },
  sendButtonDisabled: {
    opacity: 0.5,
  },
  disclaimer: {
    fontSize: 10,
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 8,
    opacity: 0.7,
  },
});
