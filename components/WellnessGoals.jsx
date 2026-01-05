import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getWellnessGoals, saveWellnessGoals } from '../services/wellnessGoals';

export default function WellnessGoals() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [selectedGoals, setSelectedGoals] = useState([]);

  // Wellness goals matching onboarding style
  const wellnessGoals = [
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

  useEffect(() => {
    loadGoals();
  }, []);

  const loadGoals = async () => {
    try {
      setIsLoading(true);
      // Add timeout to prevent infinite loading
      const goals = await Promise.race([
        getWellnessGoals(),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
      ]);
      if (goals && Array.isArray(goals) && goals.length > 0) {
        setSelectedGoals(goals);
      }
    } catch (error) {
      console.error('Error loading wellness goals:', error);
      // Set empty array on error so UI still renders
      setSelectedGoals([]);
    } finally {
      setIsLoading(false);
    }
  };

  const toggleGoal = (goalId) => {
    setSelectedGoals(prev => {
      if (prev.includes(goalId)) {
        return prev.filter(id => id !== goalId);
      } else {
        return [...prev, goalId];
      }
    });
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await saveWellnessGoals(selectedGoals);
      Alert.alert('Success', 'Wellness goals saved successfully.');
    } catch (error) {
      console.error('Error saving wellness goals:', error);
      Alert.alert('Error', 'Failed to save wellness goals. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialIcons name="arrow-back" size={24} color="#111418" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Wellness Goals</Text>
          <View style={{ width: 40 }} />
        </View>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="#111418" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Wellness Goals</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        <View style={styles.goalsHeader}>
          <Text style={styles.goalsTitle}>What brings you here?</Text>
          <Text style={styles.goalsSubtitle}>
            Select all the goals you'd like to focus on. We'll personalize your experience based on your choices.
          </Text>
        </View>

        <View style={styles.goalsList}>
          {wellnessGoals.map((goal) => {
            const isSelected = selectedGoals.includes(goal.id);
            return (
              <TouchableOpacity
                key={goal.id}
                style={[styles.goalCard, isSelected && styles.goalCardSelected]}
                onPress={() => toggleGoal(goal.id)}
                activeOpacity={0.7}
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

        {/* Save Button */}
        <TouchableOpacity
          style={[styles.saveButton, isSaving && styles.saveButtonDisabled]}
          onPress={handleSave}
          disabled={isSaving}
        >
          <Text style={styles.saveButtonText}>
            {isSaving ? 'Saving...' : 'Save Goals'}
          </Text>
        </TouchableOpacity>

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 48,
    paddingBottom: 16,
    paddingHorizontal: 20,
    backgroundColor: '#ffffff',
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#64748b',
  },
  goalsHeader: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 24,
  },
  goalsTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: '#111418',
    marginBottom: 8,
  },
  goalsSubtitle: {
    fontSize: 16,
    color: '#64748b',
    lineHeight: 24,
  },
  goalsList: {
    paddingHorizontal: 20,
  },
  goalCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  goalCardSelected: {
    borderColor: '#137fec',
    backgroundColor: '#f8fafc',
  },
  goalIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  goalContent: {
    flex: 1,
  },
  goalTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111418',
    marginBottom: 4,
  },
  goalDescription: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#cbd5e1',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  checkboxSelected: {
    backgroundColor: '#137fec',
    borderColor: '#137fec',
  },
  saveButton: {
    backgroundColor: '#137fec',
    borderRadius: 12,
    paddingVertical: 16,
    marginHorizontal: 20,
    marginTop: 24,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#137fec',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#ffffff',
  },
});

