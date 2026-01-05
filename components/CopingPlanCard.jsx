import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ScrollView } from 'react-native';

export default function CopingPlanCard({ plan, onClose }) {
  const [completedSteps, setCompletedSteps] = useState([]);

  if (!plan) return null;

  const toggleStep = (index) => {
    if (completedSteps.includes(index)) {
      setCompletedSteps(completedSteps.filter(i => i !== index));
    } else {
      setCompletedSteps([...completedSteps, index]);
    }
  };

  const progress = (completedSteps.length / plan.steps.length) * 100;

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>{plan.title}</Text>
        <TouchableOpacity onPress={onClose} style={styles.closeButton}>
          <Text style={styles.closeText}>✕</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.description}>{plan.description}</Text>

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={styles.progressBarBg}>
          <View style={[styles.progressBarFill, { width: `${progress}%` }]} />
        </View>
        <Text style={styles.progressText}>
          {completedSteps.length} / {plan.steps.length} completed
        </Text>
      </View>

      {/* Urgency/Bonus Notes */}
      {plan.urgencyNote && (
        <View style={styles.urgencyNote}>
          <Text style={styles.urgencyText}>{plan.urgencyNote}</Text>
        </View>
      )}
      
      {plan.streakBonus && (
        <View style={styles.bonusNote}>
          <Text style={styles.bonusText}>{plan.streakBonus}</Text>
        </View>
      )}

      {/* Steps */}
      <ScrollView style={styles.stepsContainer} showsVerticalScrollIndicator={false}>
        {plan.steps.map((step, index) => {
          const isCompleted = completedSteps.includes(index);
          return (
            <TouchableOpacity
              key={index}
              style={[styles.stepCard, isCompleted && styles.stepCardCompleted]}
              onPress={() => toggleStep(index)}
            >
              <View style={styles.stepHeader}>
                <Text style={styles.stepIcon}>{step.icon}</Text>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, isCompleted && styles.stepTitleCompleted]}>
                    {step.title}
                  </Text>
                  <Text style={[styles.stepDescription, isCompleted && styles.stepDescriptionCompleted]}>
                    {step.description}
                  </Text>
                </View>
                <Text style={styles.stepDuration}>{step.duration}</Text>
              </View>
              {isCompleted && (
                <View style={styles.completedBadge}>
                  <Text style={styles.completedBadgeText}>✓ Done</Text>
                </View>
              )}
            </TouchableOpacity>
          );
        })}

        {/* Tips Section */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>💡 Remember</Text>
          {plan.tips.map((tip, index) => (
            <Text key={index} style={styles.tipText}>
              • {tip}
            </Text>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    padding: 20,
    marginHorizontal: 16,
    marginVertical: 16,
    maxHeight: '80%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: '#1f2937',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    fontSize: 24,
    color: '#6b7280',
  },
  description: {
    fontSize: 15,
    color: '#6b7280',
    marginBottom: 16,
    lineHeight: 22,
  },
  progressContainer: {
    marginBottom: 16,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: '#e5e7eb',
    borderRadius: 4,
    overflow: 'hidden',
    marginBottom: 8,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: '#10b981',
    borderRadius: 4,
  },
  progressText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#10b981',
    textAlign: 'center',
  },
  urgencyNote: {
    backgroundColor: '#fef2f2',
    borderLeftWidth: 4,
    borderLeftColor: '#ef4444',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  urgencyText: {
    fontSize: 13,
    color: '#991b1b',
    lineHeight: 18,
  },
  bonusNote: {
    backgroundColor: '#fef3c7',
    borderLeftWidth: 4,
    borderLeftColor: '#f59e0b',
    padding: 12,
    borderRadius: 8,
    marginBottom: 12,
  },
  bonusText: {
    fontSize: 13,
    color: '#92400e',
    lineHeight: 18,
  },
  stepsContainer: {
    flex: 1,
  },
  stepCard: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: '#e5e7eb',
  },
  stepCardCompleted: {
    backgroundColor: '#f0fdf4',
    borderColor: '#86efac',
  },
  stepHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  stepIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  stepContent: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 4,
  },
  stepTitleCompleted: {
    color: '#059669',
  },
  stepDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  stepDescriptionCompleted: {
    color: '#047857',
  },
  stepDuration: {
    fontSize: 12,
    fontWeight: '600',
    color: '#6366f1',
    marginLeft: 8,
  },
  completedBadge: {
    marginTop: 8,
    alignSelf: 'flex-start',
    backgroundColor: '#10b981',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 12,
  },
  completedBadgeText: {
    fontSize: 12,
    fontWeight: '700',
    color: '#ffffff',
  },
  tipsSection: {
    backgroundColor: '#eff6ff',
    borderRadius: 12,
    padding: 16,
    marginTop: 8,
    marginBottom: 16,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e40af',
    marginBottom: 12,
  },
  tipText: {
    fontSize: 14,
    color: '#3b82f6',
    lineHeight: 22,
    marginBottom: 6,
  },
});
