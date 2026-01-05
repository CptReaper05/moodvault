import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useRef, useState } from 'react';
import { Animated, Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width, height } = Dimensions.get('window');

export default function BreathingExercise({ mood, onClose }) {
  const [isActive, setIsActive] = useState(false);
  const [phase, setPhase] = useState('ready'); // ready, inhale, hold, exhale
  const [countdown, setCountdown] = useState(0);
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const opacityAnim = useRef(new Animated.Value(0.3)).current;

  // Breathing pattern based on mood
  const getPattern = () => {
    if (mood === 'stressed' || mood === 'angry') {
      return { inhale: 4, hold: 7, exhale: 8, name: '4-7-8 (Calming)' }; // 4-7-8 breathing
    }
    return { inhale: 4, hold: 4, exhale: 4, name: 'Box Breathing' }; // Box breathing
  };

  const pattern = getPattern();

  useEffect(() => {
    if (!isActive) return;

    const runCycle = async () => {
      // Inhale
      setPhase('inhale');
      animateCircle(1.8, pattern.inhale * 1000);
      animateOpacity(1, pattern.inhale * 1000);
      await countdownTimer(pattern.inhale);

      // Hold
      setPhase('hold');
      animateOpacity(0.7, pattern.hold * 1000);
      await countdownTimer(pattern.hold);

      // Exhale
      setPhase('exhale');
      animateCircle(1, pattern.exhale * 1000);
      animateOpacity(0.3, pattern.exhale * 1000);
      await countdownTimer(pattern.exhale);

      // Repeat if still active
      if (isActive) {
        runCycle();
      }
    };

    runCycle();

    return () => {
      setIsActive(false);
    };
  }, [isActive]);

  const countdownTimer = (seconds) => {
    return new Promise((resolve) => {
      let remaining = seconds;
      setCountdown(remaining);

      const interval = setInterval(() => {
        remaining--;
        setCountdown(remaining);

        if (remaining <= 0) {
          clearInterval(interval);
          resolve();
        }
      }, 1000);
    });
  };

  const animateCircle = (toValue, duration) => {
    Animated.timing(scaleAnim, {
      toValue,
      duration,
      useNativeDriver: true,
    }).start();
  };

  const animateOpacity = (toValue, duration) => {
    Animated.timing(opacityAnim, {
      toValue,
      duration,
      useNativeDriver: true,
    }).start();
  };

  const handleStart = () => {
    setIsActive(true);
  };

  const handleStop = () => {
    setIsActive(false);
    setPhase('ready');
    setCountdown(0);
    scaleAnim.setValue(1);
    opacityAnim.setValue(0.3);
  };

  const getPhaseText = () => {
    switch (phase) {
      case 'inhale':
        return 'Breathe In';
      case 'hold':
        return 'Hold';
      case 'exhale':
        return 'Breathe Out';
      default:
        return 'Ready';
    }
  };

  const getPhaseColor = () => {
    switch (phase) {
      case 'inhale':
        return '#137fec';
      case 'hold':
        return '#f97316';
      case 'exhale':
        return '#14b8a6';
      default:
        return '#94a3b8';
    }
  };

  const getPhaseDescription = () => {
    switch (phase) {
      case 'inhale':
        return 'Take a deep breath in';
      case 'hold':
        return 'Hold your breath';
      case 'exhale':
        return 'Slowly breathe out';
      default:
        return 'Follow the circle and breathe with the rhythm';
    }
  };

  return (
    <View style={styles.container}>
      {/* Background gradient circles */}
      <View style={styles.backgroundContainer}>
        <Animated.View
          style={[
            styles.backgroundCircle1,
            {
              backgroundColor: getPhaseColor(),
              opacity: opacityAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.backgroundCircle2,
            {
              backgroundColor: getPhaseColor(),
              opacity: opacityAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [0.1, 0.2],
              }),
              transform: [{ scale: scaleAnim }],
            },
          ]}
        />
      </View>

      {/* Main content */}
      <View style={styles.content}>
        {/* Phase indicator */}
        <View style={styles.phaseContainer}>
          <Text style={styles.phaseText}>{getPhaseText()}</Text>
          {isActive && (
            <View style={styles.countdownContainer}>
              <Text style={styles.countdownText}>{countdown}</Text>
            </View>
          )}
        </View>

        {/* Breathing circle */}
        <View style={styles.circleWrapper}>
          <Animated.View
            style={[
              styles.breathingCircle,
              {
                backgroundColor: getPhaseColor(),
                transform: [{ scale: scaleAnim }],
              },
            ]}
          >
            <View style={styles.innerCircle}>
              {!isActive && (
                <MaterialIcons name="play-arrow" size={48} color="white" />
              )}
            </View>
          </Animated.View>
        </View>

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionText}>{getPhaseDescription()}</Text>
          {!isActive && (
            <Text style={styles.patternText}>
              {pattern.name} • {pattern.inhale}-{pattern.hold}-{pattern.exhale} pattern
            </Text>
          )}
        </View>

        {/* Control buttons */}
        <View style={styles.controlsContainer}>
          {!isActive ? (
            <TouchableOpacity
              style={styles.startButton}
              onPress={handleStart}
              activeOpacity={0.8}
            >
              <MaterialIcons name="play-arrow" size={24} color="white" />
              <Text style={styles.startButtonText}>Start</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity
              style={styles.stopButton}
              onPress={handleStop}
              activeOpacity={0.8}
            >
              <MaterialIcons name="pause" size={24} color="white" />
              <Text style={styles.stopButtonText}>Pause</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7f8',
    justifyContent: 'center',
    alignItems: 'center',
    position: 'relative',
    overflow: 'hidden',
  },
  backgroundContainer: {
    position: 'absolute',
    width: width * 2,
    height: height * 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backgroundCircle1: {
    position: 'absolute',
    width: width * 1.5,
    height: width * 1.5,
    borderRadius: width * 0.75,
  },
  backgroundCircle2: {
    position: 'absolute',
    width: width * 1.8,
    height: width * 1.8,
    borderRadius: width * 0.9,
  },
  content: {
    flex: 1,
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 40,
    zIndex: 1,
  },
  phaseContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  phaseText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#111418',
    marginBottom: 12,
    textAlign: 'center',
  },
  countdownContainer: {
    marginTop: 8,
  },
  countdownText: {
    fontSize: 64,
    fontWeight: '900',
    color: '#111418',
    textAlign: 'center',
  },
  circleWrapper: {
    width: Math.min(width * 0.55, 220),
    height: Math.min(width * 0.55, 220),
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 30,
  },
  breathingCircle: {
    width: '100%',
    height: '100%',
    borderRadius: Math.min(width * 0.275, 110),
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  innerCircle: {
    width: '60%',
    height: '60%',
    borderRadius: Math.min(width * 0.165, 66),
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  instructionsContainer: {
    alignItems: 'center',
    marginTop: 40,
    marginBottom: 32,
    paddingHorizontal: 20,
  },
  instructionText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111418',
    textAlign: 'center',
    marginBottom: 8,
  },
  patternText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  controlsContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 'auto',
  },
  startButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#137fec',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 16,
    minWidth: 160,
    gap: 8,
    shadowColor: '#137fec',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  startButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
  },
  stopButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#64748b',
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 16,
    minWidth: 160,
    gap: 8,
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 6,
  },
  stopButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: 'white',
  },
});
