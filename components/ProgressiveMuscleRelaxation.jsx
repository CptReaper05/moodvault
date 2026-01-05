import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width, height } = Dimensions.get('window');
const isSmallScreen = width < 375;
const isTablet = width >= 768;

const muscleGroups = [
  {
    id: 'hands',
    name: 'Hands',
    instruction: 'Squeeze your hands',
    description: 'Make tight fists and hold the tension. Feel the tightness in your fingers and palms.',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB36ZX4PDCR8sD4KaARIIcJtmTZmt3KbhkobpkbA0YnF_xX9f-dj2Zo9pLkGzy8fpgNfyViv6fhZW_wcovZfUoGxaVCAa5gneiJnpaCcvXBnY20XWhmptXimQClDU0plFr51l5kvRFXzcVmzti3lyMhcOMctZ_yDaOabiw2ZtBRSAGh93ba8fUEuxbstYyf1taGzokiwxQ82mLG9491_Klxn_aQrmRwIiqrRzBtU4pdZnpqYOrcuP6yzkKRfVwy2_VQ9utK0vmBiCZE',
  },
  {
    id: 'arms',
    name: 'Arms',
    instruction: 'Tense your arms',
    description: 'Flex your biceps and hold. Feel the tension in your upper arms.',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB36ZX4PDCR8sD4KaARIIcJtmTZmt3KbhkobpkbA0YnF_xX9f-dj2Zo9pLkGzy8fpgNfyViv6fhZW_wcovZfUoGxaVCAa5gneiJnpaCcvXBnY20XWhmptXimQClDU0plFr51l5kvRFXzcVmzti3lyMhcOMctZ_yDaOabiw2ZtBRSAGh93ba8fUEuxbstYyf1taGzokiwxQ82mLG9491_Klxn_aQrmRwIiqrRzBtU4pdZnpqYOrcuP6yzkKRfVwy2_VQ9utK0vmBiCZE',
  },
  {
    id: 'face',
    name: 'Face',
    instruction: 'Scrunch your face',
    description: 'Tighten all your facial muscles. Squeeze your eyes, nose, and mouth.',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB36ZX4PDCR8sD4KaARIIcJtmTZmt3KbhkobpkbA0YnF_xX9f-dj2Zo9pLkGzy8fpgNfyViv6fhZW_wcovZfUoGxaVCAa5gneiJnpaCcvXBnY20XWhmptXimQClDU0plFr51l5kvRFXzcVmzti3lyMhcOMctZ_yDaOabiw2ZtBRSAGh93ba8fUEuxbstYyf1taGzokiwxQ82mLG9491_Klxn_aQrmRwIiqrRzBtU4pdZnpqYOrcuP6yzkKRfVwy2_VQ9utK0vmBiCZE',
  },
  {
    id: 'shoulders',
    name: 'Shoulders',
    instruction: 'Raise your shoulders',
    description: 'Lift your shoulders up toward your ears. Hold the tension.',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB36ZX4PDCR8sD4KaARIIcJtmTZmt3KbhkobpkbA0YnF_xX9f-dj2Zo9pLkGzy8fpgNfyViv6fhZW_wcovZfUoGxaVCAa5gneiJnpaCcvXBnY20XWhmptXimQClDU0plFr51l5kvRFXzcVmzti3lyMhcOMctZ_yDaOabiw2ZtBRSAGh93ba8fUEuxbstYyf1taGzokiwxQ82mLG9491_Klxn_aQrmRwIiqrRzBtU4pdZnpqYOrcuP6yzkKRfVwy2_VQ9utK0vmBiCZE',
  },
  {
    id: 'legs',
    name: 'Legs',
    instruction: 'Tense your legs',
    description: 'Tighten your thigh and calf muscles. Hold the tension firmly.',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB36ZX4PDCR8sD4KaARIIcJtmTZmt3KbhkobpkbA0YnF_xX9f-dj2Zo9pLkGzy8fpgNfyViv6fhZW_wcovZfUoGxaVCAa5gneiJnpaCcvXBnY20XWhmptXimQClDU0plFr51l5kvRFXzcVmzti3lyMhcOMctZ_yDaOabiw2ZtBRSAGh93ba8fUEuxbstYyf1taGzokiwxQ82mLG9491_Klxn_aQrmRwIiqrRzBtU4pdZnpqYOrcuP6yzkKRfVwy2_VQ9utK0vmBiCZE',
  },
];

const TENSE_DURATION = 5; // seconds
const RELEASE_DURATION = 5; // seconds

export default function ProgressiveMuscleRelaxation({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [phase, setPhase] = useState('tense'); // 'tense' or 'release'
  const [timeRemaining, setTimeRemaining] = useState(TENSE_DURATION);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  
  const timerRef = useRef(null);
  const progressAnim = useRef(new Animated.Value(0)).current;
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const currentGroup = muscleGroups[currentStep];
  
  // Calculate progress: completed steps + current phase progress
  const completedPhases = currentStep * 2 + (phase === 'release' ? 1 : 0);
  const currentPhaseDuration = phase === 'tense' ? TENSE_DURATION : RELEASE_DURATION;
  const currentPhaseElapsed = currentPhaseDuration - timeRemaining;
  const currentPhaseProgress = currentPhaseElapsed / currentPhaseDuration;
  const totalPhases = muscleGroups.length * 2;
  const progress = ((completedPhases + currentPhaseProgress) / totalPhases) * 100;

  useEffect(() => {
    if (isPlaying && !isComplete) {
      timerRef.current = setInterval(() => {
        setTimeRemaining((prev) => {
          if (prev <= 1) {
            // Phase complete
            if (phase === 'tense') {
              setPhase('release');
              return RELEASE_DURATION;
            } else {
              // Release complete, move to next step
              if (currentStep < muscleGroups.length - 1) {
                setCurrentStep((prev) => prev + 1);
                setPhase('tense');
                return TENSE_DURATION;
              } else {
                // All steps complete
                setIsComplete(true);
                setIsPlaying(false);
                return 0;
              }
            }
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [isPlaying, phase, currentStep, isComplete]);

  useEffect(() => {
    // Animate progress bar and circular progress
    const progressValue = Math.min(1, progress / 100);
    Animated.timing(progressAnim, {
      toValue: progressValue,
      duration: 300,
      useNativeDriver: false,
    }).start();
  }, [progress, timeRemaining]);

  useEffect(() => {
    // Animate phase transitions
    fadeAnim.setValue(0);
    scaleAnim.setValue(0.9);
    
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();
  }, [currentStep, phase]);

  const handlePlayPause = () => {
    if (isComplete) {
      // Restart
      setCurrentStep(0);
      setPhase('tense');
      setTimeRemaining(TENSE_DURATION);
      setIsComplete(false);
      setIsPlaying(true);
    } else {
      setIsPlaying(!isPlaying);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep((prev) => prev - 1);
      setPhase('tense');
      setTimeRemaining(TENSE_DURATION);
    }
  };

  const handleNext = () => {
    if (currentStep < muscleGroups.length - 1) {
      setCurrentStep((prev) => prev + 1);
      setPhase('tense');
      setTimeRemaining(TENSE_DURATION);
    }
  };

  const handleComplete = () => {
    setIsComplete(true);
    setIsPlaying(false);
    setTimeout(() => {
      if (onComplete) onComplete();
    }, 2000);
  };

  // Calculate circular progress for current phase
  const totalDuration = phase === 'tense' ? TENSE_DURATION : RELEASE_DURATION;
  const circularProgress = 1 - (timeRemaining / totalDuration);

  if (isComplete) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onComplete} style={styles.backButton}>
            <MaterialIcons name="arrow-back-ios" size={24} color="#111418" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Muscle Relaxation</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.completeContainer}>
          <Animated.View
            style={[
              styles.completeIcon,
              {
                transform: [{ scale: scaleAnim }],
                opacity: fadeAnim,
              },
            ]}
          >
            <MaterialIcons name="check-circle" size={80} color="#13ec37" />
          </Animated.View>
          <Text style={styles.completeTitle}>Great job!</Text>
          <Text style={styles.completeText}>You've completed the Progressive Muscle Relaxation exercise.</Text>
          <TouchableOpacity style={styles.doneButton} onPress={onComplete}>
            <Text style={styles.doneButtonText}>Done</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onComplete} style={styles.backButton}>
          <MaterialIcons name="arrow-back-ios" size={24} color="#111418" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Muscle Relaxation</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Meta Tag */}
        <View style={styles.metaContainer}>
          <View style={styles.metaTag}>
            <MaterialIcons name="timer" size={isSmallScreen ? 14 : 16} color="#4c9a59" />
            <Text style={styles.metaText}>2-3 Min • Tension Relief</Text>
          </View>
        </View>

        {/* Image/Visualization */}
        <View style={styles.imageContainer}>
          <Image
            source={{ uri: currentGroup.imageUrl }}
            style={styles.image}
            resizeMode="cover"
          />
          {/* Status Badge */}
          <View style={styles.statusBadge}>
            <View style={styles.statusDot} />
            <Text style={styles.statusText}>
              {phase === 'tense' ? 'Tense Phase' : 'Release Phase'}
            </Text>
          </View>
          {/* Volume Control */}
          <TouchableOpacity style={styles.volumeButton}>
            <MaterialIcons name="volume-up" size={isSmallScreen ? 16 : 18} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {/* Instruction */}
        <Animated.View
          style={[
            styles.instructionContainer,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          <Text style={styles.instructionTitle}>{currentGroup.instruction}</Text>
          <Text style={styles.instructionDescription}>{currentGroup.description}</Text>
        </Animated.View>

        {/* Timer & Controls */}
        <View style={styles.controlsContainer}>
          {/* Circular Timer */}
          <View style={styles.timerContainer}>
            {/* Progress Ring Background */}
            <View style={styles.progressRingBackground} />
            {/* Progress Ring Fill - shows current phase progress */}
            <View style={styles.progressRingContainer}>
              <View
                style={[
                  styles.progressRingFill,
                  {
                    transform: [{ rotate: `${circularProgress * 360}deg` }],
                  },
                ]}
              />
            </View>
            {/* Timer Circle */}
            <View style={styles.timerCircle}>
              <View style={styles.timerBackground}>
                <Text style={styles.timerText}>{String(timeRemaining).padStart(2, '0')}</Text>
                <Text style={styles.timerLabel}>Sec</Text>
              </View>
            </View>
          </View>

          {/* Playback Controls */}
          <View style={styles.playbackControls}>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={handlePrevious}
              disabled={currentStep === 0}
            >
              <MaterialIcons
                name="skip-previous"
                size={isSmallScreen ? 28 : 32}
                color={currentStep === 0 ? '#d1d5db' : '#6b7280'}
              />
            </TouchableOpacity>
            <TouchableOpacity style={styles.playButton} onPress={handlePlayPause} activeOpacity={0.8}>
              <LinearGradient
                colors={['#13ec37', '#10b981']}
                style={styles.playButtonGradient}
              >
                <MaterialIcons
                  name={isPlaying ? 'pause' : 'play-arrow'}
                  size={isSmallScreen ? 36 : 40}
                  color="#0d1b10"
                />
              </LinearGradient>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.controlButton}
              onPress={handleNext}
              disabled={currentStep === muscleGroups.length - 1}
            >
              <MaterialIcons
                name="skip-next"
                size={isSmallScreen ? 28 : 32}
                color={currentStep === muscleGroups.length - 1 ? '#d1d5db' : '#6b7280'}
              />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>

      {/* Progress Bar Bottom Sheet */}
      <View style={styles.progressSheet}>
        <View style={styles.progressHeader}>
          <View>
            <Text style={styles.progressTitle}>Session Progress</Text>
            <Text style={styles.progressSubtitle}>
              Step {currentStep + 1} of {muscleGroups.length}: {currentGroup.name}
            </Text>
          </View>
          <View style={styles.progressPercentage}>
            <Text style={styles.progressPercentageText}>{Math.min(100, Math.round(progress))}%</Text>
          </View>
        </View>
        <View style={styles.progressBarContainer}>
          <Animated.View
            style={[
              styles.progressBar,
              {
                width: progressAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: ['0%', '100%'],
                }),
              },
            ]}
          />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fcf9',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: isSmallScreen ? 16 : 24,
    paddingTop: isSmallScreen ? 44 : 48,
    paddingBottom: isSmallScreen ? 16 : 20,
    backgroundColor: '#f8fcf9',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: isSmallScreen ? 16 : 18,
    fontWeight: '700',
    color: '#0d1b10',
    flex: 1,
    textAlign: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: 140, // Space for bottom progress sheet
  },
  metaContainer: {
    alignItems: 'center',
    marginBottom: isSmallScreen ? 16 : 24,
    paddingHorizontal: isSmallScreen ? 16 : 24,
  },
  metaTag: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(19, 236, 55, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(19, 236, 55, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 999,
  },
  metaText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4c9a59',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: isSmallScreen ? 16 : 24,
    overflow: 'hidden',
    marginHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: isSmallScreen ? 16 : 24,
    shadowColor: '#13ec37',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 8,
    backgroundColor: '#ffffff',
  },
  image: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  statusBadge: {
    position: 'absolute',
    top: isSmallScreen ? 12 : 16,
    left: isSmallScreen ? 12 : 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: isSmallScreen ? 8 : 12,
    paddingVertical: isSmallScreen ? 4 : 6,
    borderRadius: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statusDot: {
    width: isSmallScreen ? 6 : 8,
    height: isSmallScreen ? 6 : 8,
    borderRadius: isSmallScreen ? 3 : 4,
    backgroundColor: '#13ec37',
  },
  statusText: {
    fontSize: isSmallScreen ? 10 : 12,
    fontWeight: '700',
    color: '#0d1b10',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  volumeButton: {
    position: 'absolute',
    top: isSmallScreen ? 12 : 16,
    right: isSmallScreen ? 12 : 16,
    width: isSmallScreen ? 28 : 32,
    height: isSmallScreen ? 28 : 32,
    borderRadius: isSmallScreen ? 14 : 16,
    backgroundColor: 'rgba(255, 255, 255, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
    backdropFilter: 'blur(10px)',
  },
  instructionContainer: {
    paddingHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: isSmallScreen ? 20 : 32,
    alignItems: 'center',
  },
  instructionTitle: {
    fontSize: isSmallScreen ? 22 : isTablet ? 32 : 28,
    fontWeight: '700',
    color: '#0d1b10',
    marginBottom: isSmallScreen ? 6 : 8,
    textAlign: 'center',
  },
  instructionDescription: {
    fontSize: isSmallScreen ? 14 : isTablet ? 20 : 18,
    fontWeight: '300',
    color: '#6b7280',
    lineHeight: isSmallScreen ? 20 : 28,
    textAlign: 'center',
    paddingHorizontal: isSmallScreen ? 8 : 0,
  },
  controlsContainer: {
    alignItems: 'center',
    marginBottom: isSmallScreen ? 20 : 40,
    paddingHorizontal: isSmallScreen ? 16 : 24,
  },
  timerContainer: {
    width: isSmallScreen ? 80 : 96,
    height: isSmallScreen ? 80 : 96,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: isSmallScreen ? 20 : 32,
    position: 'relative',
  },
  timerCircle: {
    width: isSmallScreen ? 80 : 96,
    height: isSmallScreen ? 80 : 96,
    borderRadius: isSmallScreen ? 40 : 48,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  timerBackground: {
    alignItems: 'center',
  },
  timerText: {
    fontSize: isSmallScreen ? 26 : 32,
    fontWeight: '700',
    color: '#0d1b10',
    fontFamily: 'System',
  },
  timerLabel: {
    fontSize: isSmallScreen ? 9 : 10,
    fontWeight: '500',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: 2,
    marginTop: 2,
  },
  progressRingBackground: {
    position: 'absolute',
    width: isSmallScreen ? 80 : 96,
    height: isSmallScreen ? 80 : 96,
    borderRadius: isSmallScreen ? 40 : 48,
    borderWidth: isSmallScreen ? 5 : 6,
    borderColor: '#e5e7eb',
  },
  progressRingContainer: {
    position: 'absolute',
    width: isSmallScreen ? 80 : 96,
    height: isSmallScreen ? 80 : 96,
    borderRadius: isSmallScreen ? 40 : 48,
  },
  progressRingFill: {
    position: 'absolute',
    width: isSmallScreen ? 80 : 96,
    height: isSmallScreen ? 80 : 96,
    borderRadius: isSmallScreen ? 40 : 48,
    borderWidth: isSmallScreen ? 5 : 6,
    borderColor: '#13ec37',
    borderTopColor: 'transparent',
    borderRightColor: 'transparent',
  },
  playbackControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: isSmallScreen ? 24 : 32,
    width: '100%',
  },
  controlButton: {
    padding: isSmallScreen ? 6 : 8,
  },
  playButton: {
    width: isSmallScreen ? 56 : 64,
    height: isSmallScreen ? 56 : 64,
    borderRadius: isSmallScreen ? 28 : 32,
    overflow: 'hidden',
    shadowColor: '#13ec37',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  playButtonGradient: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  progressSheet: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderTopLeftRadius: isSmallScreen ? 16 : 24,
    borderTopRightRadius: isSmallScreen ? 16 : 24,
    paddingHorizontal: isSmallScreen ? 16 : 24,
    paddingTop: isSmallScreen ? 16 : 20,
    paddingBottom: isSmallScreen ? 24 : 32,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.05)',
    maxHeight: height * 0.2,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: isSmallScreen ? 8 : 12,
  },
  progressTitle: {
    fontSize: isSmallScreen ? 14 : 16,
    fontWeight: '700',
    color: '#0d1b10',
    marginBottom: isSmallScreen ? 2 : 4,
  },
  progressSubtitle: {
    fontSize: isSmallScreen ? 11 : 12,
    fontWeight: '400',
    color: '#6b7280',
  },
  progressPercentage: {
    backgroundColor: 'rgba(19, 236, 55, 0.1)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
  },
  progressPercentageText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#13ec37',
  },
  progressBarContainer: {
    height: 10,
    width: '100%',
    borderRadius: 5,
    backgroundColor: '#e5e7eb',
    overflow: 'hidden',
  },
  progressBar: {
    height: '100%',
    backgroundColor: '#13ec37',
    borderRadius: 5,
  },
  completeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  completeIcon: {
    marginBottom: 24,
  },
  completeTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#0d1b10',
    marginBottom: 12,
    textAlign: 'center',
  },
  completeText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  doneButton: {
    backgroundColor: '#13ec37',
    paddingHorizontal: 32,
    paddingVertical: 14,
    borderRadius: 12,
    shadowColor: '#13ec37',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0d1b10',
  },
});

