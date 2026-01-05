import { MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef, useState } from 'react';
import { Animated, Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

const { width, height } = Dimensions.get('window');

const goals = [
  {
    id: 'stress',
    title: 'Reduce stress',
    description: 'Manage daily anxiety & worry',
    icon: 'spa',
    color: '#f97316',
    bgColor: 'rgba(249, 115, 22, 0.1)',
  },
  {
    id: 'mood',
    title: 'Improve mood',
    description: 'Feel happier and more positive',
    icon: 'sentiment-satisfied',
    color: '#3b82f6',
    bgColor: 'rgba(59, 130, 246, 0.1)',
  },
  {
    id: 'sleep',
    title: 'Sleep better',
    description: 'Build healthy sleep habits',
    icon: 'bedtime',
    color: '#6366f1',
    bgColor: 'rgba(99, 102, 241, 0.1)',
  },
  {
    id: 'emotions',
    title: 'Understand emotions',
    description: 'Track patterns & triggers',
    icon: 'psychology',
    color: '#ec4899',
    bgColor: 'rgba(236, 72, 153, 0.1)',
  },
  {
    id: 'resilience',
    title: 'Build resilience',
    description: 'Cope better with challenges',
    icon: 'shield',
    color: '#10b981',
    bgColor: 'rgba(16, 185, 129, 0.1)',
  },
];

const features = [
  {
    icon: 'create',
    title: 'Daily Journaling',
    description: 'Reflect on your day and tag emotions to track your mental journey.',
    color: '#9333ea',
    bgColor: 'rgba(147, 51, 234, 0.1)',
  },
  {
    icon: 'analytics',
    title: 'Mood Trends',
    description: 'Visualize patterns and understand what influences your well-being.',
    color: '#3b82f6',
    bgColor: 'rgba(59, 130, 246, 0.1)',
  },
  {
    icon: 'psychology',
    title: 'AI Therapist Chat',
    description: 'Get instant coping mechanisms and support from your AI companion.',
    color: '#14b8a6',
    bgColor: 'rgba(20, 184, 166, 0.1)',
  },
];

export default function NewOnboarding({ onComplete }) {
  const [currentPage, setCurrentPage] = useState(0); // 0 = goals, 1 = features
  const [selectedGoals, setSelectedGoals] = useState(['mood']); // Default selected
  const fadeAnim = useRef(new Animated.Value(1)).current;

  const handleGoalToggle = (goalId) => {
    setSelectedGoals((prev) => {
      if (prev.includes(goalId)) {
        return prev.filter((id) => id !== goalId);
      } else {
        return [...prev, goalId];
      }
    });
  };

  const handleNext = () => {
    if (currentPage === 0) {
      // Move to features page
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
      setCurrentPage(1);
    } else {
      // Complete onboarding
      onComplete();
    }
  };

  const handleBack = () => {
    if (currentPage === 1) {
      Animated.sequence([
        Animated.timing(fadeAnim, {
          toValue: 0,
          duration: 200,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start();
      setCurrentPage(0);
    }
  };

  return (
    <View style={styles.container}>
      {/* Background */}
      <LinearGradient
        colors={['#f6f7f8', '#ffffff']}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Header */}
      <View style={styles.header}>
        {currentPage === 1 && (
          <TouchableOpacity onPress={handleBack} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#0f172a" />
          </TouchableOpacity>
        )}
        <View style={styles.progressContainer}>
          <View style={[styles.progressDot, currentPage === 0 && styles.progressDotActive]} />
          <View style={[styles.progressDot, currentPage === 1 && styles.progressDotActive]} />
        </View>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <Animated.View style={[styles.content, { opacity: fadeAnim }]}>
          {currentPage === 0 ? (
            // Goals Page
            <>
              <View style={styles.goalsHeader}>
                <Text style={styles.goalsTitle}>What brings you here?</Text>
                <Text style={styles.goalsSubtitle}>
                  Select all the goals you'd like to focus on. We'll personalize your experience based on your choices.
                </Text>
              </View>

              <View style={styles.goalsList}>
                {goals.map((goal) => {
                  const isSelected = selectedGoals.includes(goal.id);
                  return (
                    <TouchableOpacity
                      key={goal.id}
                      style={[
                        styles.goalCard,
                        isSelected && styles.goalCardSelected,
                      ]}
                      onPress={() => handleGoalToggle(goal.id)}
                    >
                      <View
                        style={[
                          styles.goalIconContainer,
                          { backgroundColor: goal.bgColor },
                        ]}
                      >
                        <MaterialIcons
                          name={goal.icon}
                          size={28}
                          color={goal.color}
                        />
                      </View>
                      <View style={styles.goalContent}>
                        <Text style={styles.goalTitle}>{goal.title}</Text>
                        <Text style={styles.goalDescription}>{goal.description}</Text>
                      </View>
                      <View
                        style={[
                          styles.checkbox,
                          isSelected && styles.checkboxSelected,
                        ]}
                      >
                        {isSelected && (
                          <MaterialIcons name="check" size={16} color="#ffffff" />
                        )}
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          ) : (
            // Features Page
            <>
              <View style={styles.featuresHeader}>
                <View style={styles.featuresIconContainer}>
                  <View style={styles.featuresIconBlur} />
                  <View style={styles.featuresIconCircle}>
                    <MaterialIcons name="spa" size={56} color="#137fec" />
                  </View>
                  <View style={styles.featuresIconBadge1}>
                    <MaterialIcons name="favorite" size={20} color="#9333ea" />
                  </View>
                  <View style={styles.featuresIconBadge2}>
                    <MaterialIcons name="bolt" size={20} color="#f97316" />
                  </View>
                </View>
                <Text style={styles.featuresTitle}>
                  Meet your{'\n'}
                  <Text style={styles.featuresTitleHighlight}>MoodVault</Text>
                </Text>
                <Text style={styles.featuresSubtitle}>
                  Your all-in-one companion to track emotions, reflect daily, and find balance.
                </Text>
              </View>

              <View style={styles.featuresList}>
                {features.map((feature, index) => (
                  <View key={index} style={styles.featureCard}>
                    <View
                      style={[
                        styles.featureIconContainer,
                        { backgroundColor: feature.bgColor },
                      ]}
                    >
                      <MaterialIcons
                        name={feature.icon}
                        size={28}
                        color={feature.color}
                      />
                    </View>
                    <View style={styles.featureContent}>
                      <Text style={styles.featureTitle}>{feature.title}</Text>
                      <Text style={styles.featureDescription}>
                        {feature.description}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </>
          )}
        </Animated.View>
      </ScrollView>

      {/* Footer */}
      <View style={styles.footer}>
        <TouchableOpacity
          onPress={handleNext}
          style={styles.continueButton}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={['#137fec', '#2563eb']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.continueButtonGradient}
          >
            <Text style={styles.continueButtonText}>
              {currentPage === 0 ? 'Continue' : 'Start Using App'}
            </Text>
            <MaterialIcons name="arrow-forward" size={22} color="#ffffff" />
          </LinearGradient>
        </TouchableOpacity>
        {currentPage === 1 && (
          <View style={styles.footerLinks}>
            <Text style={styles.footerLink}>Privacy Policy</Text>
            <Text style={styles.footerSeparator}>•</Text>
            <Text style={styles.footerLink}>Terms of Service</Text>
          </View>
        )}
      </View>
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
    paddingHorizontal: 24,
    paddingTop: 48,
    paddingBottom: 16,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 20,
  },
  progressContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  progressDot: {
    width: 8,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#e2e8f0',
  },
  progressDotActive: {
    width: 32,
    backgroundColor: '#137fec',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
  },
  content: {
    flex: 1,
  },
  // Goals Page Styles
  goalsHeader: {
    marginTop: 16,
    marginBottom: 32,
  },
  goalsTitle: {
    fontSize: 30,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 12,
  },
  goalsSubtitle: {
    fontSize: 18,
    color: '#64748b',
    lineHeight: 26,
  },
  goalsList: {
    gap: 16,
    paddingBottom: 24,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  goalCardSelected: {
    borderColor: '#137fec',
    backgroundColor: 'rgba(19, 127, 236, 0.05)',
  },
  goalIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
  },
  goalContent: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  goalDescription: {
    fontSize: 14,
    color: '#64748b',
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkboxSelected: {
    backgroundColor: '#137fec',
    borderColor: '#137fec',
  },
  // Features Page Styles
  featuresHeader: {
    alignItems: 'center',
    marginTop: 16,
    marginBottom: 32,
  },
  featuresIconContainer: {
    width: 144,
    height: 144,
    marginBottom: 32,
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  featuresIconBlur: {
    position: 'absolute',
    width: 144,
    height: 144,
    borderRadius: 72,
    backgroundColor: 'rgba(59, 130, 246, 0.2)',
  },
  featuresIconCircle: {
    width: 144,
    height: 144,
    borderRadius: 72,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    shadowColor: '#3b82f6',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
    zIndex: 10,
  },
  featuresIconBadge1: {
    position: 'absolute',
    top: 8,
    right: -8,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(147, 51, 234, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ffffff',
    zIndex: 20,
  },
  featuresIconBadge2: {
    position: 'absolute',
    bottom: 24,
    left: -8,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(249, 115, 22, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#ffffff',
    zIndex: 20,
  },
  featuresTitle: {
    fontSize: 36,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
    marginBottom: 12,
    letterSpacing: -0.5,
  },
  featuresTitleHighlight: {
    color: '#137fec',
  },
  featuresSubtitle: {
    fontSize: 16,
    color: '#64748b',
    textAlign: 'center',
    lineHeight: 24,
    maxWidth: width - 96,
  },
  featuresList: {
    gap: 16,
    paddingBottom: 24,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    padding: 16,
    borderRadius: 16,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  featureIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0f172a',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
  // Footer
  footer: {
    padding: 24,
    paddingBottom: 32,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
  },
  continueButton: {
    borderRadius: 12,
    overflow: 'hidden',
    shadowColor: '#137fec',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  continueButtonGradient: {
    paddingVertical: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  continueButtonText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
  },
  footerLinks: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 24,
    marginTop: 16,
  },
  footerLink: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
  footerSeparator: {
    fontSize: 12,
    color: '#cbd5e1',
  },
});

