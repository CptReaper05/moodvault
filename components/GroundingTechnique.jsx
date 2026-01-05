import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';

const steps = [
  {
    number: 5,
    sense: 'SEE',
    senseIcon: 'visibility',
    instruction: 'Acknowledge 5 things',
    description: 'Look around you. Notice and name 5 things you can see right now.',
    placeholder: 'I see a...',
  },
  {
    number: 4,
    sense: 'TOUCH',
    senseIcon: 'touch_app',
    instruction: 'Acknowledge 4 things',
    description: 'Feel different textures around you. Name 4 things you can touch.',
    placeholder: 'I feel...',
  },
  {
    number: 3,
    sense: 'HEAR',
    senseIcon: 'hearing',
    instruction: 'Acknowledge 3 things',
    description: 'Listen to sounds near and far. Name 3 things you can hear.',
    placeholder: 'I hear...',
  },
  {
    number: 2,
    sense: 'SMELL',
    senseIcon: 'sensors',
    instruction: 'Acknowledge 2 things',
    description: 'Notice scents in your environment. Name 2 things you can smell.',
    placeholder: 'I smell...',
  },
  {
    number: 1,
    sense: 'TASTE',
    senseIcon: 'restaurant',
    instruction: 'Acknowledge 1 thing',
    description: 'Notice the taste in your mouth. Name 1 thing you can taste.',
    placeholder: 'I taste...',
  },
];

export default function GroundingTechnique({ onComplete }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [userInputs, setUserInputs] = useState({});
  const [isComplete, setIsComplete] = useState(false);
  
  // Animation values - ALL hooks must be declared before any conditional returns
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const slideAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const inputAnimations = useRef(
    steps.map(() => new Animated.Value(0))
  ).current;
  // Completion screen animation
  const completeScale = useRef(new Animated.Value(0)).current;
  const completeFade = useRef(new Animated.Value(0)).current;
  // Progress bar animation
  const progressBarWidth = useRef(new Animated.Value(20)).current; // Start at 20% (1/5)

  useEffect(() => {
    // Reset and animate when step changes
    fadeAnim.setValue(0);
    slideAnim.setValue(30);
    scaleAnim.setValue(0.9);
    
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Animate input fields appearing with stagger
    const currentStepData = steps[currentStep];
    inputAnimations.forEach((anim, index) => {
      if (index < currentStepData.number) {
        anim.setValue(0);
        Animated.timing(anim, {
          toValue: 1,
          duration: 300,
          delay: index * 100,
          useNativeDriver: true,
        }).start();
      }
    });
  }, [currentStep]);

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      // Animate out
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: -30,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentStep(currentStep + 1);
      });
    } else {
      // On last step, complete and navigate back
      setIsComplete(true);
      // Navigate back to coping tools after showing completion briefly
      setTimeout(() => {
        if (onComplete) {
          onComplete();
        }
      }, 1500); // Show completion screen for 1.5 seconds
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      // Animate out
      Animated.parallel([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(slideAnim, {
          toValue: 30,
          duration: 200,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setCurrentStep(currentStep - 1);
      });
    }
  };

  const handleReset = () => {
    setCurrentStep(0);
    setUserInputs({});
    setIsComplete(false);
    fadeAnim.setValue(1);
    slideAnim.setValue(0);
    scaleAnim.setValue(1);
  };

  const handleInputChange = (stepIndex, inputIndex, value) => {
    const key = `${stepIndex}-${inputIndex}`;
    setUserInputs({ ...userInputs, [key]: value });
  };

  useEffect(() => {
    if (isComplete) {
      Animated.parallel([
        Animated.spring(completeScale, {
          toValue: 1,
          tension: 50,
          friction: 7,
          useNativeDriver: true,
        }),
        Animated.timing(completeFade, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      completeScale.setValue(0);
      completeFade.setValue(0);
    }
  }, [isComplete]);

  // Progress bar animation
  useEffect(() => {
    const newPercentage = ((currentStep + 1) / steps.length) * 100;
    Animated.timing(progressBarWidth, {
      toValue: newPercentage,
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [currentStep]);

  const currentStepData = steps[currentStep];

  if (isComplete) {
    return (
      <View style={styles.container}>
        <Animated.View 
          style={[
            styles.completeContainer,
            {
              opacity: completeFade,
              transform: [{ scale: completeScale }],
            },
          ]}
        >
          <Animated.View 
            style={[
              styles.completeIcon,
              {
                transform: [{ scale: completeScale }],
              },
            ]}
          >
            <MaterialIcons name="check-circle" size={64} color="#22c55e" />
          </Animated.View>
          <Text style={styles.completeTitle}>Great job!</Text>
          <Text style={styles.completeText}>
            You've completed the 5-4-3-2-1 grounding technique. How are you feeling now?
          </Text>
          <TouchableOpacity 
            style={styles.resetButton} 
            onPress={() => {
              handleReset();
              if (onComplete) {
                onComplete();
              }
            }}
            activeOpacity={0.8}
          >
            <Text style={styles.resetButtonText}>Done</Text>
          </TouchableOpacity>
        </Animated.View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity 
            onPress={() => {
              if (onComplete) {
                onComplete();
              }
            }}
            style={{ width: 48, justifyContent: 'center', alignItems: 'flex-start' }}
          >
            <MaterialIcons name="arrow-back-ios-new" size={24} color="#111418" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>5-4-3-2-1 Grounding</Text>
          <View style={{ width: 48 }} />
        </View>
        
        {/* Step Progress */}
        <View style={styles.stepProgressContainer}>
          <View style={styles.stepProgressTop}>
            <Text style={styles.stepProgressText}>STEP {currentStep + 1} OF {steps.length}</Text>
            <Text style={styles.techniqueLabel}>GROUNDING TECHNIQUE</Text>
          </View>
          <View style={styles.progressBarContainer}>
            <Animated.View
              style={[
                styles.progressBarFill,
                {
                  width: progressBarWidth.interpolate({
                    inputRange: [0, 100],
                    outputRange: ['0%', '100%'],
                  }),
                },
              ]}
            />
          </View>
        </View>
      </View>

      <ScrollView 
        style={styles.scrollView} 
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Main Card */}
        <Animated.View
          style={[
            styles.card,
            {
              opacity: fadeAnim,
              transform: [
                { translateY: slideAnim },
                { scale: scaleAnim },
              ],
            },
          ]}
        >
          {/* Card Header Section */}
          <View style={styles.cardHeader}>
            <View style={styles.blurCircle1} />
            <View style={styles.blurCircle2} />
            
            <Animated.View
              style={[
                styles.numberBadge,
                {
                  transform: [{ scale: scaleAnim }],
                },
              ]}
            >
              <Text style={styles.numberBadgeText}>{currentStepData.number}</Text>
            </Animated.View>

            <View style={styles.senseBadge}>
              <MaterialIcons name={currentStepData.senseIcon} size={16} color="#137fec" />
              <Text style={styles.senseBadgeText}>{currentStepData.sense}</Text>
            </View>

            <Text style={styles.cardInstruction}>{currentStepData.instruction}</Text>
            <Text style={styles.cardDescription}>{currentStepData.description}</Text>
          </View>

          {/* Input Fields */}
          <View style={styles.inputsContainer}>
            {Array.from({ length: currentStepData.number }).map((_, index) => {
              const inputKey = `${currentStep}-${index}`;
              const inputValue = userInputs[inputKey] || '';
              
              return (
                <Animated.View
                  key={index}
                  style={[
                    styles.inputWrapper,
                    {
                      opacity: inputAnimations[index],
                      transform: [
                        {
                          translateX: inputAnimations[index].interpolate({
                            inputRange: [0, 1],
                            outputRange: [-20, 0],
                          }),
                        },
                      ],
                    },
                  ]}
                >
                  <View style={styles.inputNumberLabel}>
                    <Text style={styles.inputNumberText}>{index + 1}.</Text>
                  </View>
                  <TextInput
                    style={[
                      styles.inputField,
                      inputValue && styles.inputFieldFilled,
                    ]}
                    placeholder={currentStepData.placeholder}
                    placeholderTextColor="#9ca3af"
                    value={inputValue}
                    onChangeText={(value) => handleInputChange(currentStep, index, value)}
                    multiline={false}
                    autoFocus={index === 0}
                  />
                </Animated.View>
              );
            })}
          </View>

          {/* Card Footer Navigation */}
          <View style={styles.cardFooter}>
            <TouchableOpacity
              style={[styles.footerBackButton, currentStep === 0 && styles.footerBackButtonDisabled]}
              onPress={handleBack}
              disabled={currentStep === 0}
            >
              <Text style={[styles.footerBackButtonText, currentStep === 0 && styles.footerBackButtonTextDisabled]}>
                Back
              </Text>
            </TouchableOpacity>

            <View style={styles.footerProgressDots}>
              {steps.map((_, index) => {
                const isActive = index <= currentStep;
                const isCurrent = index === currentStep;
                
                return (
                  <View
                    key={index}
                    style={[
                      styles.footerProgressDot,
                      isActive && styles.footerProgressDotActive,
                      isCurrent && styles.footerProgressDotCurrent,
                    ]}
                  />
                );
              })}
            </View>

            <TouchableOpacity
              style={styles.footerNextButton}
              onPress={handleNext}
              activeOpacity={0.8}
            >
              <Text style={styles.footerNextButtonText}>
                {currentStep === steps.length - 1 ? 'Complete' : 'Next'}
              </Text>
              <MaterialIcons name="arrow-forward" size={18} color="#ffffff" />
            </TouchableOpacity>
          </View>
        </Animated.View>

        {/* Footer Description */}
        <Text style={styles.footerDescription}>
          This grounding technique helps you focus on the present moment by engaging your five senses.
        </Text>

        <View style={{ height: 32 }} />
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
    backgroundColor: '#f6f7f8',
    paddingTop: 48,
    paddingBottom: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111418',
    textAlign: 'center',
    flex: 1,
    letterSpacing: -0.015,
  },
  stepProgressContainer: {
    width: '100%',
    paddingHorizontal: 4,
  },
  stepProgressTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 8,
  },
  stepProgressText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#137fec',
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  techniqueLabel: {
    fontSize: 10,
    fontWeight: '500',
    color: '#9ca3af',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  progressBarContainer: {
    height: 6,
    width: '100%',
    backgroundColor: '#e5e7eb',
    borderRadius: 9999,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#137fec',
    borderRadius: 9999,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 24,
    alignItems: 'center',
  },
  card: {
    width: '100%',
    maxWidth: 600,
    backgroundColor: '#ffffff',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#f3f4f6',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 30,
    elevation: 8,
    overflow: 'hidden',
    marginBottom: 24,
  },
  cardHeader: {
    backgroundColor: 'rgba(59, 130, 246, 0.05)',
    padding: 24,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(59, 130, 246, 0.1)',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  blurCircle1: {
    position: 'absolute',
    top: -24,
    right: -24,
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(147, 197, 253, 0.6)',
    opacity: 0.6,
  },
  blurCircle2: {
    position: 'absolute',
    bottom: -24,
    left: -24,
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(199, 210, 254, 0.6)',
    opacity: 0.6,
  },
  numberBadge: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  numberBadgeText: {
    fontSize: 24,
    fontWeight: '900',
    color: '#137fec',
  },
  senseBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    marginBottom: 8,
  },
  senseBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#137fec',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  cardInstruction: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111418',
    marginBottom: 4,
    textAlign: 'center',
  },
  cardDescription: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 20,
    maxWidth: 260,
  },
  inputsContainer: {
    padding: 20,
    backgroundColor: '#ffffff',
    gap: 12,
  },
  inputWrapper: {
    position: 'relative',
    flexDirection: 'row',
    alignItems: 'center',
  },
  inputNumberLabel: {
    position: 'absolute',
    left: 12,
    zIndex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  inputNumberText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#9ca3af',
    width: 16,
  },
  inputField: {
    flex: 1,
    paddingLeft: 36,
    paddingRight: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: '#111418',
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    minHeight: 44,
  },
  inputFieldFilled: {
    backgroundColor: '#ffffff',
    borderColor: '#137fec',
    borderWidth: 1,
  },
  cardFooter: {
    padding: 16,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#f9fafb',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  footerBackButton: {
    paddingLeft: 8,
    paddingRight: 16,
    paddingVertical: 8,
  },
  footerBackButtonDisabled: {
    opacity: 0.5,
  },
  footerBackButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#9ca3af',
  },
  footerBackButtonTextDisabled: {
    color: '#d1d5db',
  },
  footerProgressDots: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  footerProgressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#e5e7eb',
  },
  footerProgressDotActive: {
    backgroundColor: '#137fec',
    width: 24,
  },
  footerProgressDotCurrent: {
    width: 24,
    shadowColor: '#137fec',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  footerNextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingLeft: 24,
    paddingRight: 20,
    paddingVertical: 10,
    backgroundColor: '#137fec',
    borderRadius: 12,
    shadowColor: '#137fec',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  footerNextButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#ffffff',
  },
  footerDescription: {
    fontSize: 12,
    color: '#9ca3af',
    textAlign: 'center',
    maxWidth: 320,
    lineHeight: 16,
  },
  completeContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  completeIcon: {
    marginBottom: 24,
  },
  completeTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111418',
    marginBottom: 12,
  },
  completeText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
    lineHeight: 24,
    marginBottom: 32,
  },
  resetButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: '#137fec',
  },
  resetButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
  },
});

