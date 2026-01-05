import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { getProactiveSuggestions, predictTomorrowMood } from '../services/moodPrediction';

export default function MoodPrediction() {
  const [prediction, setPrediction] = useState(null);
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadPrediction();
  }, []);

  const loadPrediction = async () => {
    setLoading(true);
    try {
      const pred = await predictTomorrowMood();
      setPrediction(pred);
      
      if (pred && pred.prediction) {
        const suggs = await getProactiveSuggestions(pred);
        setSuggestions(suggs);
      }
    } catch (error) {
      console.error('Error loading prediction:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.container}>
        <ActivityIndicator size="large" color="#8b5cf6" />
      </View>
    );
  }

  // Mini bar chart data (7 bars representing week)
  const chartBars = [40, 60, 50, 70, 45, 80, 65]; // Heights in percentage
  const maxHeight = 96; // Container height

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <View style={styles.iconContainer}>
            <MaterialIcons name="bar-chart" size={20} color="#6366f1" />
          </View>
          <Text style={styles.title}>Emotional Forecast</Text>
        </View>
        <View style={styles.badge}>
          <Text style={styles.badgeText}>This Week</Text>
        </View>
      </View>
      
      <View style={styles.chartContainer}>
        {chartBars.map((height, index) => {
          const barHeight = (height / 100) * maxHeight;
          const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
          const isLast = index === chartBars.length - 1;
          let bgColor = '#dbeafe';
          if (height >= 70) bgColor = '#3b82f6';
          else if (height >= 50) bgColor = '#60a5fa';
          else if (height >= 40) bgColor = '#93c5fd';
          
          return (
            <View key={index} style={styles.barWrapper}>
              <View 
                style={[
                  styles.bar, 
                  { 
                    height: barHeight,
                    backgroundColor: bgColor,
                  }
                ]} 
              />
            </View>
          );
        })}
      </View>
      
      <Text style={styles.trendText}>
        Your mood is trending <Text style={styles.trendHighlight}>upwards</Text> compared to last week.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 12,
    backgroundColor: '#eef2ff',
    alignItems: 'center',
    justifyContent: 'center',
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#111827',
  },
  badge: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#4b5563',
  },
  chartContainer: {
    height: 128,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 2,
    marginBottom: 16,
    paddingHorizontal: 4,
  },
  barWrapper: {
    flex: 1,
    alignItems: 'center',
  },
  bar: {
    width: '100%',
    borderRadius: 4,
    minHeight: 8,
  },
  trendText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
  },
  trendHighlight: {
    fontWeight: '700',
    color: '#3b82f6',
  },
});
