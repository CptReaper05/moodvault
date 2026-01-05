import { LinearGradient } from 'expo-linear-gradient';
import React, { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { getGlobalTrends } from '../services/community';

export default function CommunityTrends() {
  const [trends, setTrends] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const globalTrends = await getGlobalTrends();
      setTrends(globalTrends);
    } catch (error) {
      console.error('Error loading community data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading || !trends) {
    return (
      <View style={styles.container}>
        <LinearGradient
          colors={['#137fec', '#2563eb']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradient}
        >
          <View style={styles.content}>
            <Text style={styles.label}>Community Trends</Text>
            <Text style={styles.title}>Feeling: Optimistic</Text>
            <Text style={styles.subtitle}>45% of users feel better today.</Text>
            <View style={styles.iconContainer}>
              <Text style={styles.icon}>👥</Text>
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={['#137fec', '#2563eb']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 0 }}
        style={styles.gradient}
      >
        <View style={styles.content}>
          <Text style={styles.label}>Community Trends</Text>
          <Text style={styles.title}>Feeling: {trends.trendingMood || 'Optimistic'}</Text>
          <Text style={styles.subtitle}>
            {Math.round((trends.moodDistribution[trends.trendingMood] || 45))}% of users feel better today.
          </Text>
          <View style={styles.iconContainer}>
            <Text style={styles.icon}>👥</Text>
          </View>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  gradient: {
    padding: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  content: {
    position: 'relative',
    zIndex: 10,
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: 'rgba(255, 255, 255, 0.9)',
    marginBottom: 4,
  },
  title: {
    fontSize: 18,
    fontWeight: '700',
    color: '#ffffff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 12,
    color: 'rgba(255, 255, 255, 0.9)',
    marginTop: 4,
  },
  iconContainer: {
    position: 'absolute',
    right: 0,
    top: 0,
    width: 56,
    height: 56,
    borderRadius: 12,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    backdropFilter: 'blur(10px)',
  },
  icon: {
    fontSize: 28,
    color: '#ffffff',
  },
});
