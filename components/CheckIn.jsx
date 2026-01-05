import { MaterialIcons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { detectCrisis } from '../services/crisisDetection';
import { getEntries, saveEntry } from '../services/db';
import { analyzeEntry } from '../services/runAnywhere';
import CrisisAlert from './CrisisAlert';
import EmotionTag from './EmotionTag';
import InputCard from './InputCard';
import IntensityBar from './IntensityBar';
import ReflectionBox from './ReflectionBox';

export default function CheckIn({ onBack }) {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [crisisDetected, setCrisisDetected] = useState(null);

  const handleSubmit = async (text, isVoice) => {
    setIsAnalyzing(true);
    
    try {
      // Check for crisis keywords first
      const crisis = detectCrisis(text);
      setCrisisDetected(crisis);
      
      // Fetch past entries for context
      const pastEntries = await getEntries(10);
      
      // Analyze the entry
      const result = await analyzeEntry(text, pastEntries);
      
      // Save to local database
      await saveEntry({
        text,
        mood: result.mood,
        confidence: result.confidence,
        intensity: result.intensity,
        reflection: result.reflection,
        timestamp: result.timestamp,
        isVoice,
      });
      
      setAnalysisResult(result);
      Alert.alert('Check-in Saved', 'Your mood has been recorded.');
    } catch (error) {
      console.error('Error in check-in:', error);
      Alert.alert('Error', 'Failed to save check-in. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <MaterialIcons name="arrow-back-ios" size={24} color="#111418" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Mood Check-in</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Crisis Alert */}
        {crisisDetected && crisisDetected.isCrisis && (
          <CrisisAlert 
            crisis={crisisDetected} 
            onDismiss={() => setCrisisDetected(null)}
          />
        )}

        {/* Input Card */}
        <View style={styles.inputSection}>
          <Text style={styles.sectionTitle}>How are you feeling right now?</Text>
          <InputCard onSubmit={handleSubmit} isLoading={isAnalyzing} />
        </View>

        {/* Analysis Result */}
        {analysisResult && (
          <View style={styles.resultSection}>
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>YOUR MOOD</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.resultCard}>
              {/* Mood & Intensity */}
              <View style={styles.moodSection}>
                <View style={styles.moodHeader}>
                  <Text style={styles.detectedMoodTitle}>Detected Mood</Text>
                  <EmotionTag 
                    mood={analysisResult.mood} 
                    confidence={analysisResult.confidence}
                  />
                </View>
                
                <View style={styles.intensitySection}>
                  <View style={styles.intensityHeader}>
                    <Text style={styles.intensityLabel}>Intensity</Text>
                    <Text style={styles.intensityValue}>{analysisResult.intensity}%</Text>
                  </View>
                  <IntensityBar 
                    mood={analysisResult.mood}
                    intensity={analysisResult.intensity}
                  />
                </View>
              </View>

              {/* AI Reflection Box */}
              <ReflectionBox 
                reflection={analysisResult.reflection} 
                mood={analysisResult.mood}
              />
            </View>
          </View>
        )}

        {/* Empty State */}
        {!analysisResult && !isAnalyzing && (
          <View style={styles.emptyState}>
            <MaterialIcons name="sentiment-satisfied" size={64} color="#cbd5e1" />
            <Text style={styles.emptyTitle}>Track Your Mood</Text>
            <Text style={styles.emptyText}>
              Share how you're feeling to get insights and track your emotional patterns.
            </Text>
          </View>
        )}
      </ScrollView>
    </View>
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
    paddingTop: 48,
    paddingBottom: 12,
    paddingHorizontal: 16,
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
    textAlign: 'center',
    paddingRight: 40,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  inputSection: {
    paddingHorizontal: 20,
    paddingTop: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111418',
    marginBottom: 16,
    textAlign: 'center',
  },
  resultSection: {
    marginTop: 24,
    gap: 16,
  },
  dividerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginHorizontal: 20,
    marginTop: 8,
    marginBottom: 4,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#e5e7eb',
  },
  dividerText: {
    fontSize: 11,
    fontWeight: '600',
    color: '#4c739a',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginHorizontal: 12,
  },
  resultCard: {
    marginHorizontal: 20,
    borderRadius: 16,
    padding: 20,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  moodSection: {
    marginBottom: 20,
    gap: 12,
  },
  moodHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  detectedMoodTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#4c739a',
  },
  intensitySection: {
    gap: 6,
  },
  intensityHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  intensityLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4c739a',
  },
  intensityValue: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4c739a',
  },
  emptyState: {
    marginTop: 60,
    marginHorizontal: 20,
    padding: 40,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111418',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
  },
});

