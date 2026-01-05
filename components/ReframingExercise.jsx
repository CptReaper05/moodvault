import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const reframingPrompts = [
  {
    category: 'All-or-Nothing Thinking',
    example: 'I failed this test, so I\'m a complete failure.',
    reframe: 'This test was challenging, but one test doesn\'t define my abilities. I can learn from this and improve.',
  },
  {
    category: 'Catastrophizing',
    example: 'If I make a mistake, everything will fall apart.',
    reframe: 'Mistakes are part of learning. I can handle challenges and find solutions.',
  },
  {
    category: 'Overgeneralization',
    example: 'I always mess things up.',
    reframe: 'I\'ve had some setbacks, but I\'ve also had successes. This is one moment, not my entire life.',
  },
  {
    category: 'Mental Filter',
    example: 'Everyone noticed my mistake and thinks I\'m incompetent.',
    reframe: 'People are focused on their own lives. Most people didn\'t even notice, and those who did likely understand.',
  },
  {
    category: 'Jumping to Conclusions',
    example: 'They didn\'t text back, they must be angry with me.',
    reframe: 'There could be many reasons they haven\'t responded yet. I\'ll wait for more information before assuming.',
  },
];

export default function ReframingExercise({ onComplete }) {
  const [negativeThought, setNegativeThought] = useState('');
  const [reframedThought, setReframedThought] = useState('');
  const [showPrompts, setShowPrompts] = useState(false);
  const [selectedPrompt, setSelectedPrompt] = useState(null);

  const handleGenerateReframe = () => {
    if (!negativeThought.trim()) {
      Alert.alert('Please enter a thought', 'Write down a negative thought you\'d like to reframe.');
      return;
    }

    // Simple reframing logic - in a real app, this could use AI
    const reframe = generateReframe(negativeThought);
    setReframedThought(reframe);
  };

  const generateReframe = (thought) => {
    // Basic pattern matching for common negative thought patterns
    const lowerThought = thought.toLowerCase();
    
    if (lowerThought.includes('always') || lowerThought.includes('never')) {
      return `This is one situation, not a pattern. I can change my approach and see different outcomes.`;
    }
    if (lowerThought.includes('should') || lowerThought.includes('must')) {
      return `I'm doing my best. It's okay to have limitations and make mistakes.`;
    }
    if (lowerThought.includes('failure') || lowerThought.includes('fail')) {
      return `This is a learning opportunity. Setbacks help me grow and improve.`;
    }
    if (lowerThought.includes('hate') || lowerThought.includes('terrible')) {
      return `This is challenging, but I can find ways to cope and move forward.`;
    }
    
    // Default reframe
    return `There's another way to look at this. This thought might not be entirely accurate. What evidence supports a more balanced perspective?`;
  };

  const handleUsePrompt = (prompt) => {
    setNegativeThought(prompt.example);
    setReframedThought(prompt.reframe);
    setShowPrompts(false);
    setSelectedPrompt(prompt);
  };

  const handleClear = () => {
    setNegativeThought('');
    setReframedThought('');
    setSelectedPrompt(null);
  };

  return (
    <View style={styles.container}>
      {/* Header with back button */}
      <View style={styles.topHeader}>
        <TouchableOpacity 
          onPress={() => {
            if (onComplete) {
              onComplete();
            }
          }} 
          style={styles.backButton}
        >
          <MaterialIcons name="arrow-back-ios-new" size={24} color="#111418" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Reframing Exercise</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          
          <Text style={styles.subtitle}>
            Challenge negative thoughts by finding more balanced perspectives
          </Text>
        </View>

      {/* Example Prompts */}
      <TouchableOpacity
        style={styles.promptsButton}
        onPress={() => setShowPrompts(!showPrompts)}
      >
        <MaterialIcons name="lightbulb" size={20} color="#137fec" />
        <Text style={styles.promptsButtonText}>
          {showPrompts ? 'Hide Examples' : 'View Examples'}
        </Text>
      </TouchableOpacity>

      {showPrompts && (
        <View style={styles.promptsContainer}>
          <Text style={styles.promptsTitle}>Common Thought Patterns</Text>
          {reframingPrompts.map((prompt, index) => (
            <TouchableOpacity
              key={index}
              style={styles.promptCard}
              onPress={() => handleUsePrompt(prompt)}
            >
              <Text style={styles.promptCategory}>{prompt.category}</Text>
              <Text style={styles.promptExample}>"{prompt.example}"</Text>
              <View style={styles.promptArrow}>
                <MaterialIcons name="arrow-downward" size={16} color="#137fec" />
              </View>
              <Text style={styles.promptReframe}>{prompt.reframe}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* Negative Thought Input */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>1. Identify the Negative Thought</Text>
        <TextInput
          style={styles.thoughtInput}
          placeholder="What negative thought are you having?"
          placeholderTextColor="#9ca3af"
          value={negativeThought}
          onChangeText={setNegativeThought}
          multiline
          numberOfLines={4}
        />
      </View>

      {/* Generate Reframe Button */}
      {negativeThought.trim() && (
        <TouchableOpacity
          style={styles.generateButton}
          onPress={handleGenerateReframe}
        >
          <LinearGradient
            colors={['#137fec', '#2563eb']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.generateButtonGradient}
          >
            <MaterialIcons name="auto-fix-high" size={20} color="#ffffff" />
            <Text style={styles.generateButtonText}>Generate Reframe</Text>
          </LinearGradient>
        </TouchableOpacity>
      )}

      {/* Reframed Thought */}
      {reframedThought && (
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>2. Reframed Perspective</Text>
          <View style={styles.reframedContainer}>
            <MaterialIcons name="lightbulb" size={24} color="#22c55e" style={styles.reframedIcon} />
            <Text style={styles.reframedText}>{reframedThought}</Text>
          </View>
          <TouchableOpacity style={styles.clearButton} onPress={handleClear}>
            <Text style={styles.clearButtonText}>Clear & Start Over</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Tips */}
      <View style={styles.tipsContainer}>
        <Text style={styles.tipsTitle}>💡 Tips for Reframing</Text>
        <View style={styles.tipItem}>
          <Text style={styles.tipText}>• Look for evidence that challenges your negative thought</Text>
        </View>
        <View style={styles.tipItem}>
          <Text style={styles.tipText}>• Consider alternative explanations</Text>
        </View>
        <View style={styles.tipItem}>
          <Text style={styles.tipText}>• Ask: "What would I tell a friend in this situation?"</Text>
        </View>
        <View style={styles.tipItem}>
          <Text style={styles.tipText}>• Focus on what you can control</Text>
        </View>
      </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7f8',
  },
  topHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: '#f6f7f8',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111418',
    flex: 1,
    textAlign: 'left',
    paddingLeft: 8,
  },
  scrollView: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 24,
    alignItems: 'center',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111418',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 22,
  },
  promptsButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  promptsButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#137fec',
  },
  promptsContainer: {
    marginBottom: 24,
    gap: 12,
  },
  promptsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111418',
    marginBottom: 8,
  },
  promptCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  promptCategory: {
    fontSize: 12,
    fontWeight: '600',
    color: '#137fec',
    marginBottom: 8,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  promptExample: {
    fontSize: 14,
    color: '#dc2626',
    fontStyle: 'italic',
    marginBottom: 8,
  },
  promptArrow: {
    alignItems: 'center',
    marginVertical: 8,
  },
  promptReframe: {
    fontSize: 14,
    color: '#22c55e',
    fontWeight: '500',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111418',
    marginBottom: 12,
  },
  thoughtInput: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#111418',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    minHeight: 100,
    textAlignVertical: 'top',
  },
  generateButton: {
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 24,
    shadowColor: '#137fec',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  generateButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
    paddingHorizontal: 24,
  },
  generateButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
  reframedContainer: {
    backgroundColor: '#f0fdf4',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#bbf7d0',
    flexDirection: 'row',
    gap: 12,
  },
  reframedIcon: {
    marginTop: 2,
  },
  reframedText: {
    flex: 1,
    fontSize: 16,
    color: '#166534',
    lineHeight: 24,
    fontWeight: '500',
  },
  clearButton: {
    marginTop: 12,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: '#f1f5f9',
    alignSelf: 'flex-start',
  },
  clearButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#64748b',
  },
  tipsContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111418',
    marginBottom: 12,
  },
  tipItem: {
    marginBottom: 8,
  },
  tipText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },
});

