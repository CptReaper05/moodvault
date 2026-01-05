import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Alert, Dimensions, Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const { width, height } = Dimensions.get('window');
const isTablet = width >= 768;
const isSmallScreen = width < 375;

import CopingPlanCard from '@/components/CopingPlanCard';
import CrisisAlert from '@/components/CrisisAlert';
import EmotionTag from '@/components/EmotionTag';
import GratitudeJournal from '@/components/GratitudeJournal';
import InputCard from '@/components/InputCard';
import IntensityBar from '@/components/IntensityBar';
import MoodPrediction from '@/components/MoodPrediction';
import ReflectionBox from '@/components/ReflectionBox';
import { generateCopingPlan } from '../../services/copingPlans';
import { detectCrisis } from '../../services/crisisDetection';
import { getEntries, saveEntry } from '../../services/db';
import { getCurrentUser } from '../../services/firebaseAuth';
import { analyzeEntry } from '../../services/runAnywhere';

const PROFILE_IMAGE_KEY = '@profile_image';

// Generate cartoon-style avatar URL based on user ID using DiceBear API
const generateAvatarUrl = (userId, userName = 'User') => {
  if (!userId) {
    // Default cartoon avatar
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=default&backgroundColor=b6e3f4,c0aede,ffd5dc,ffdfbf`;
  }
  // Use userId as seed for consistent avatar
  // Using avataaars style (cartoon avatars)
  const seed = userId.substring(0, 10); // Use first 10 chars as seed
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,ffd5dc,ffdfbf&size=150`;
};

export default function HomeScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisResult, setAnalysisResult] = useState(null);
  const [journalText, setJournalText] = useState('');
  const [crisisDetected, setCrisisDetected] = useState(null);
  const [copingPlan, setCopingPlan] = useState(null);
  const [showCopingPlan, setShowCopingPlan] = useState(false);
  const [profileImage, setProfileImage] = useState(null);
  const [userId, setUserId] = useState(null);
  const [userName, setUserName] = useState(null);
  const [greeting, setGreeting] = useState('GOOD MORNING');

  // Get time-based greeting
  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) {
      return 'GOOD MORNING';
    } else if (hour >= 12 && hour < 17) {
      return 'GOOD AFTERNOON';
    } else if (hour >= 17 && hour < 21) {
      return 'GOOD EVENING';
    } else {
      return 'GOOD NIGHT';
    }
  };

  useEffect(() => {
    setGreeting(getTimeBasedGreeting());
    // Update greeting every minute to handle day transitions
    const interval = setInterval(() => {
      setGreeting(getTimeBasedGreeting());
    }, 60000); // Check every minute
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    loadProfileAvatar();
  }, []);

  // Reload avatar when screen comes into focus (e.g., after updating profile)
  useFocusEffect(
    useCallback(() => {
      loadProfileAvatar();
    }, [])
  );

  const loadProfileAvatar = async () => {
    try {
      // Get user data from Firebase
      const user = await getCurrentUser();
      if (user) {
        setUserId(user.uid);
        setUserName(user.displayName || 'User');
      }

      // Load profile image
      const storedImage = await AsyncStorage.getItem(PROFILE_IMAGE_KEY);
      if (storedImage) {
        setProfileImage(storedImage);
      }
    } catch (error) {
      console.error('Error loading profile avatar:', error);
    }
  };

  const handleSubmit = async (text, isVoice) => {
    setIsAnalyzing(true);
    setJournalText(text);
    
    try {
      // Check for crisis keywords first (instant)
      const crisis = detectCrisis(text);
      setCrisisDetected(crisis);
      
      // Fetch past entries in parallel with analysis (non-blocking)
      const pastEntriesPromise = getEntries(10).catch(() => []); // Don't block on this
      
      // Start analysis immediately (don't wait for past entries)
      const analysisPromise = analyzeEntry(text, []); // Start with empty context
      
      // Wait for analysis (this is the main bottleneck)
      const result = await analysisPromise;
      
      // Show result immediately
      setAnalysisResult(result);
      
      // Save to local database (non-blocking)
      saveEntry({
        text,
        mood: result.mood,
        confidence: result.confidence,
        intensity: result.intensity,
        reflection: result.reflection,
        timestamp: result.timestamp,
        isVoice,
      }).catch(console.error);
      
      // Generate coping plan in background (non-blocking)
      pastEntriesPromise.then(pastEntries => {
        generateCopingPlan(result.mood, pastEntries)
          .then(plan => setCopingPlan(plan))
          .catch(console.error);
      });
      
    } catch (error) {
      console.error('Error analyzing entry:', error);
      Alert.alert('Error', 'Failed to analyze your entry. Please try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.background}>
        <SafeAreaView style={styles.safeArea} edges={['top']}>
              <ScrollView
                contentContainerStyle={[
                  styles.scrollContent,
                  { paddingBottom: isTablet ? 32 : (24 + Math.max(insets.bottom, 16) + 72) }
                ]}
                showsVerticalScrollIndicator={false}
              >
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.headerContent}>
                <View style={styles.headerText}>
                  <Text style={styles.greeting}>{greeting}</Text>
                  <Text style={styles.title}>MoodVault</Text>
                </View>
                <TouchableOpacity 
                  style={styles.avatarContainer}
                  onPress={() => router.push('/(tabs)/settings')}
                  activeOpacity={0.7}
                >
                  {profileImage ? (
                    <Image 
                      source={{ uri: profileImage }} 
                      style={styles.avatar}
                    />
                  ) : (
                    <Image 
                      source={{ uri: generateAvatarUrl(userId, userName) }} 
                      style={styles.avatar}
                    />
                  )}
                  <View style={styles.statusDot} />
                </TouchableOpacity>
              </View>
            </View>

        {/* Input Card */}
        <InputCard onSubmit={handleSubmit} isLoading={isAnalyzing} />

        {/* Crisis Alert */}
        {crisisDetected && crisisDetected.isCrisis && (
          <CrisisAlert 
            crisis={crisisDetected} 
            onDismiss={() => setCrisisDetected(null)}
          />
        )}

        {/* Analysis Result */}
        {analysisResult && (
          <View style={styles.resultContainer}>
            {/* JUST NOW Divider */}
            <View style={styles.dividerContainer}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>JUST NOW</Text>
              <View style={styles.dividerLine} />
            </View>

            <View style={styles.card}>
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

              {/* Coping Plan Button */}
              {copingPlan && (
                <TouchableOpacity 
                  style={styles.copingPlanButton}
                  onPress={() => setShowCopingPlan(true)}
                >
                  <View style={styles.copingPlanContent}>
                    <View style={styles.copingPlanLeft}>
                      <View style={styles.copingPlanIcon}>
                        <Text style={styles.copingPlanIconText}>🧘</Text>
                      </View>
                      <View>
                        <Text style={styles.copingPlanTitle}>Suggested Coping Plan</Text>
                        <Text style={styles.copingPlanSubtitle}>5 min grounding exercise</Text>
                      </View>
                    </View>
                    <Text style={styles.copingPlanArrow}>›</Text>
                  </View>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        {/* Mood Prediction */}
        <MoodPrediction />

        {/* Gratitude Journal */}
        <GratitudeJournal />

          </ScrollView>
        </SafeAreaView>
      </View>

      {/* Coping Plan Modal */}
      {showCopingPlan && copingPlan && (
        <View style={styles.modalOverlay}>
          <CopingPlanCard 
            plan={copingPlan} 
            onClose={() => setShowCopingPlan(false)} 
          />
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  background: {
    flex: 1,
    backgroundColor: '#f3f4f6',
  },
  safeArea: {
    flex: 1,
  },
      scrollContent: {
        paddingBottom: isTablet ? 32 : 24,
      },
  header: {
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerText: {
    flex: 1,
  },
  greeting: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6b7280',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  title: {
    fontSize: 30,
    fontWeight: '700',
    color: '#111827',
    fontFamily: Platform.OS === 'ios' ? 'System' : 'sans-serif-medium',
  },
  avatarContainer: {
    position: 'relative',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#ffffff',
    resizeMode: 'cover',
  },
  statusDot: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: '#22c55e',
    borderWidth: 2,
    borderColor: '#ffffff',
  },
  resultContainer: {
    marginTop: 8,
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
  card: {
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
  copingPlanButton: {
    marginTop: 0,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    backgroundColor: '#f9fafb',
    overflow: 'hidden',
  },
  copingPlanContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
  },
  copingPlanLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    flex: 1,
  },
  copingPlanIcon: {
    width: 40,
    height: 40,
    borderRadius: 8,
    backgroundColor: '#d1fae5',
    alignItems: 'center',
    justifyContent: 'center',
  },
  copingPlanIconText: {
    fontSize: 20,
  },
  copingPlanTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0d141b',
    marginBottom: 2,
  },
  copingPlanSubtitle: {
    fontSize: 12,
    color: '#4c739a',
  },
  copingPlanArrow: {
    fontSize: 20,
    color: '#4c739a',
    fontWeight: '300',
  },
  emptyState: {
    marginTop: isTablet ? 40 : 32,
    marginHorizontal: isTablet ? 24 : isSmallScreen ? 16 : 20,
    padding: isTablet ? 40 : 32,
    alignItems: 'center',
  },
  emptyTitle: {
    fontSize: isTablet ? 24 : isSmallScreen ? 20 : 22,
    fontWeight: '600',
    color: '#FFFFFF',
    marginBottom: isTablet ? 12 : 8,
    textAlign: 'center',
    letterSpacing: -0.5,
  },
  emptyText: {
    fontSize: isTablet ? 16 : isSmallScreen ? 13 : 14,
    color: '#666666',
    textAlign: 'center',
    lineHeight: isTablet ? 24 : 20,
  },
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
});

