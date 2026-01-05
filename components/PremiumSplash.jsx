import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useRef } from 'react';
import { Animated, Dimensions, StyleSheet, Text, View } from 'react-native';

const { width, height } = Dimensions.get('window');

// Gradient Text Component using SVG mask (simplified version)
// For now, using a solid color that represents the gradient
const GradientText = ({ children, style }) => {
  return (
    <Text style={[style, { color: '#137fec' }]}>
      {children}
    </Text>
  );
};

export default function PremiumSplash({ onFinish }) {
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const pulseAnim = useRef(new Animated.Value(0)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Start pulse animation
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(pulseAnim, {
          toValue: 0,
          duration: 2000,
          useNativeDriver: true,
        }),
      ])
    ).start();

    // Main animation sequence
    Animated.parallel([
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.timing(progressAnim, {
        toValue: 1,
        duration: 4000,
        useNativeDriver: false,
      }),
    ]).start();

    // Auto-dismiss after 4 seconds
    const timer = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 400,
        useNativeDriver: true,
      }).start(() => onFinish && onFinish());
    }, 4000);

    return () => clearTimeout(timer);
  }, []);

  const pulseOpacity = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.3, 0.6],
  });

  const pulseScale = pulseAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0.9, 1.1],
  });

  return (
    <View style={styles.container}>
      {/* Light background with gradient blurs */}
      <LinearGradient
        colors={['#f6f7f8', '#ffffff']}
        style={StyleSheet.absoluteFillObject}
      />
      
      {/* Gradient blur circles */}
      <Animated.View
        style={[
          styles.blurCircle1,
          {
            opacity: pulseOpacity,
            transform: [{ scale: pulseScale }],
          },
        ]}
      />
      <Animated.View
        style={[
          styles.blurCircle2,
          {
            opacity: pulseOpacity,
            transform: [{ scale: pulseScale }],
          },
        ]}
      />

      {/* Main content */}
      <Animated.View
        style={[
          styles.content,
          {
            opacity: fadeAnim,
            transform: [{ scale: scaleAnim }],
          },
        ]}
      >

        {/* Icon card with decorative elements */}
        <View style={styles.iconContainer}>
          {/* Background blur effects */}
          <Animated.View
            style={[
              styles.blurEffect1,
              {
                opacity: pulseOpacity,
              },
            ]}
          />
          <Animated.View
            style={[
              styles.blurEffect2,
              {
                opacity: pulseOpacity,
              },
            ]}
          />

          {/* Main icon card */}
          <LinearGradient
            colors={['#ffffff', '#eff6ff']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={[
              styles.iconCard,
              {
                transform: [{ rotate: '-6deg' }],
              },
            ]}
          >
            <MaterialIcons name="spa" size={64} color="#137fec" />
          </LinearGradient>

          {/* Decorative badges */}
          <Animated.View
            style={[
              styles.badge1,
              {
                transform: [{ rotate: '12deg' }],
              },
            ]}
          >
            <MaterialIcons name="wb_sunny" size={28} color="#f97316" />
          </Animated.View>

          <Animated.View
            style={[
              styles.badge2,
              {
                transform: [{ rotate: '-12deg' }],
              },
            ]}
          >
            <MaterialIcons name="favorite" size={28} color="#22c55e" />
          </Animated.View>

          <Animated.View
            style={[
              styles.badge3,
              {
                transform: [{ rotate: '4deg' }],
              },
            ]}
          >
            <MaterialIcons name="trending_up" size={16} color="#137fec" />
            <Text style={styles.badgeText}>Mood</Text>
          </Animated.View>
        </View>

        {/* Badge */}
        <View style={styles.pocketTherapistBadge}>
          <Animated.View
            style={[
              styles.badgeDot,
              {
                opacity: pulseAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [0.8, 1],
                }),
              },
            ]}
          />
          <Text style={styles.badgeLabel}>MoodVault</Text>
        </View>

        {/* Heading */}
        <View style={styles.headingContainer}>
          <Text style={styles.heading}>
            Your personal{'\n'}
          </Text>
          <GradientText style={styles.gradientText}>emotional guide</GradientText>
        </View>

        {/* Description */}
        <Text style={styles.description}>
          Track your moods, reflect on your day, and discover coping mechanisms tailored just for you.
        </Text>

        {/* Progress indicators */}
        <View style={styles.progressContainer}>
          <View style={styles.progressDotActive} />
          <View style={styles.progressDot} />
          <View style={styles.progressDot} />
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7f8',
  },
  blurCircle1: {
    position: 'absolute',
    top: -height * 0.2,
    right: -width * 0.1,
    width: 600,
    height: 600,
    borderRadius: 300,
    backgroundColor: 'rgba(19, 127, 236, 0.1)',
    // Note: blur effect would need react-native-blur or similar
  },
  blurCircle2: {
    position: 'absolute',
    bottom: -height * 0.1,
    left: -width * 0.1,
    width: 500,
    height: 500,
    borderRadius: 250,
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
  },
  content: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 24,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 10,
  },
  iconContainer: {
    width: 288,
    height: 288,
    marginTop: -40,
    marginBottom: 40,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  blurEffect1: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
    // Blur would be applied here in native
  },
  blurEffect2: {
    position: 'absolute',
    top: 0,
    right: -16,
    width: 208,
    height: 208,
    borderRadius: 104,
    backgroundColor: 'rgba(147, 51, 234, 0.2)',
    transform: [{ translateY: -16 }],
  },
  iconCard: {
    width: 144,
    height: 144,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 8,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.6)',
    zIndex: 10,
  },
  badge1: {
    position: 'absolute',
    top: 24,
    right: 32,
    width: 48,
    height: 48,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    zIndex: 20,
  },
  badge2: {
    position: 'absolute',
    bottom: 40,
    left: 32,
    width: 48,
    height: 48,
    borderRadius: 20,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    zIndex: 20,
  },
  badge3: {
    position: 'absolute',
    bottom: -8,
    right: 48,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    zIndex: 10,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#475569',
  },
  pocketTherapistBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: 'rgba(59, 130, 246, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(59, 130, 246, 0.2)',
    marginBottom: 16,
  },
  badgeDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#137fec',
  },
  badgeLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: '#137fec',
    letterSpacing: 0.5,
    textTransform: 'uppercase',
  },
  headingContainer: {
    alignItems: 'center',
    marginBottom: 12,
  },
  heading: {
    fontSize: 36,
    fontWeight: '700',
    color: '#0f172a',
    textAlign: 'center',
    lineHeight: 44,
    letterSpacing: -0.5,
  },
  gradientText: {
    fontSize: 36,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: 44,
    letterSpacing: -0.5,
  },
  description: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 16,
    marginBottom: 40,
    maxWidth: width - 64,
  },
  progressContainer: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 40,
    position: 'absolute',
    bottom: 24,
  },
  progressDotActive: {
    width: 32,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#137fec',
  },
  progressDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#e2e8f0',
  },
});
