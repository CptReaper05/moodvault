import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Dimensions, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');
const isTablet = width >= 768;
const isSmallScreen = width < 375;

import CommunityTrends from '@/components/CommunityTrends';
import MoodChart from '@/components/MoodChart';
import { getDailyMoodTrends, getEntries } from '../../services/db';
import { predictTomorrowMood } from '../../services/moodPrediction';
import {
    analyzeMoodFrequencyCorrelation,
    generateWeeklyInsights,
    getMoodStability
} from '../../services/personalization';
import { analyzeWeatherMoodCorrelation } from '../../services/weatherMood';

export default function TrendsScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const [trendData, setTrendData] = useState(null);
  const [recentEntries, setRecentEntries] = useState([]);
  const [selectedDays, setSelectedDays] = useState(7);
  const [isLoading, setIsLoading] = useState(true);
  const [weeklyInsights, setWeeklyInsights] = useState(null);
  const [correlation, setCorrelation] = useState(null);
  const [stability, setStability] = useState(null);
  const [prediction, setPrediction] = useState(null);
  const [streak, setStreak] = useState(0);
  const [weatherCorrelation, setWeatherCorrelation] = useState(null);

  useEffect(() => {
    loadData();
  }, [selectedDays]);

  // Reload data when screen comes into focus (in case new entries were added)
  useFocusEffect(
    useCallback(() => {
      loadData();
    }, [selectedDays])
  );

  const loadData = async () => {
    setIsLoading(true);
    try {
      // Get entries filtered by selectedDays for trends
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - selectedDays);
      startDate.setHours(0, 0, 0, 0);
      
      const entries = await Promise.race([
        getEntries(selectedDays * 5, startDate.toISOString()), // Get entries for trends
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
      ]).catch(() => []);
      
      const trendEntries = entries;
      
      // Get last 10 entries for recent entries section (no date filter)
      const recentEntriesList = await Promise.race([
        getEntries(10, null, null), // Get last 10 entries regardless of date
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 5000))
      ]).catch(() => []);
      
      setRecentEntries(recentEntriesList);
      
      // Generate trends from entries if getDailyMoodTrends returns empty
      let trends = await Promise.race([
        getDailyMoodTrends(selectedDays),
        new Promise((_, reject) => setTimeout(() => reject(new Error('Timeout')), 3000))
      ]).catch(() => null);
      
      // If no trends from DB, generate from entries
      if (!trends || trends.length === 0) {
        trends = generateTrendsFromEntries(trendEntries, selectedDays);
      }
      
      // Process trends for chart
      const chartData = processTrendsForChart(trends);
      setTrendData(chartData);
      
      // Load personalization insights with timeouts (non-blocking)
      if (selectedDays === 7) {
        // Load insights in parallel with timeouts
        Promise.allSettled([
          generateWeeklyInsights().catch(() => null),
          analyzeMoodFrequencyCorrelation().catch(() => null),
          getMoodStability().catch(() => null),
          predictTomorrowMood().catch(() => null),
          analyzeWeatherMoodCorrelation().catch(() => null),
        ]).then((results) => {
          setWeeklyInsights(results[0].status === 'fulfilled' ? results[0].value : null);
          setCorrelation(results[1].status === 'fulfilled' ? results[1].value : null);
          setStability(results[2].status === 'fulfilled' ? results[2].value : null);
          setPrediction(results[3].status === 'fulfilled' ? results[3].value : null);
          setWeatherCorrelation(results[4].status === 'fulfilled' ? results[4].value : null);
        });
      }
      
      
      // Calculate streak
      const calculateStreak = () => {
        const sortedEntries = [...entries].sort((a, b) => 
          new Date(b.created_at) - new Date(a.created_at)
        );
        
        let streak = 0;
        let currentDate = new Date();
        currentDate.setHours(0, 0, 0, 0);
        
        for (const entry of sortedEntries) {
          const entryDate = new Date(entry.created_at);
          entryDate.setHours(0, 0, 0, 0);
          
          const dayDiff = Math.floor((currentDate - entryDate) / (1000 * 60 * 60 * 24));
          
          if (dayDiff === streak) {
            streak++;
          } else if (dayDiff > streak) {
            break;
          }
        }
        
        return streak;
      };
      
      setStreak(calculateStreak());
    } catch (error) {
      console.error('Error loading data:', error);
      // Set defaults on error so UI still renders
      setTrendData(null);
      setRecentEntries([]);
      setStreak(0);
    } finally {
      setIsLoading(false);
    }
  };

  // Generate trends from entries if DB doesn't have them
  const generateTrendsFromEntries = (entries, days) => {
    if (!entries || entries.length === 0) return [];
    
    const now = new Date();
    const trends = [];
    
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      // Get entries for this day
      const dayEntries = entries.filter(entry => {
        const entryDate = new Date(entry.created_at);
        entryDate.setHours(0, 0, 0, 0);
        return entryDate.getTime() === date.getTime();
      });
      
      if (dayEntries.length > 0) {
        // Calculate average intensity for the day
        const avgIntensity = dayEntries.reduce((sum, e) => sum + (e.intensity || 50), 0) / dayEntries.length;
        const moodCounts = {};
        dayEntries.forEach(e => {
          moodCounts[e.mood] = (moodCounts[e.mood] || 0) + 1;
        });
        const primaryMood = Object.keys(moodCounts).reduce((a, b) => moodCounts[a] > moodCounts[b] ? a : b);
        
        trends.push({
          date: date.toISOString(),
          mood: primaryMood,
          avg_intensity: avgIntensity / 100, // Convert to 0-1 range
        });
      }
    }
    
    return trends;
  };

  const processTrendsForChart = (trends) => {
    if (!trends || trends.length === 0) return null;

    // Get last 7 days
    const now = new Date();
    const weekDays = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date(now);
      date.setDate(date.getDate() - i);
      weekDays.push(date);
    }

    // Map trends to days
    const dayMap = {};
    trends.forEach(trend => {
      const trendDate = new Date(trend.date);
      const dayKey = trendDate.toDateString();
      if (!dayMap[dayKey]) {
        dayMap[dayKey] = [];
      }
      dayMap[dayKey].push(trend.avg_intensity || 0.5);
    });

    // Create data for each day of the week
    const labels = [];
    const intensities = [];
    
    weekDays.forEach(date => {
      const dayKey = date.toDateString();
      const dayLabel = date.toLocaleDateString('en-US', { weekday: 'short' });
      labels.push(dayLabel);
      
      if (dayMap[dayKey] && dayMap[dayKey].length > 0) {
        const avg = dayMap[dayKey].reduce((a, b) => a + b, 0) / dayMap[dayKey].length;
        // avg_intensity is already in 0-1 range, convert to 0-100
        intensities.push(avg * 100);
      } else {
        // No data for this day - use 0 or previous value
        intensities.push(intensities.length > 0 ? intensities[intensities.length - 1] : 0);
      }
    });

    return { labels, intensities };
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const timeStr = date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true
    });
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    
    if (date.toDateString() === today.toDateString()) {
      return `Today, ${timeStr}`;
    } else if (date.toDateString() === yesterday.toDateString()) {
      return `Yesterday, ${timeStr}`;
    }
    return date.toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getMoodColor = (mood) => {
    const colors = {
      happy: '#22c55e',
      stressed: '#ef4444',
      calm: '#3b82f6',
      sad: '#6b7280',
      angry: '#f97316',
      neutral: '#9ca3af',
    };
    return colors[mood] || colors.neutral;
  };

  return (
    <View style={styles.container}>
      <View style={styles.background}>
        {/* Sticky Header */}
        <View style={styles.stickyHeader}>
          <View style={styles.headerTop}>
            <TouchableOpacity 
              style={styles.backButton}
              onPress={() => router.back()}
            >
              <Text style={styles.backIcon}>←</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Mood Trends</Text>
            <View style={styles.placeholder} />
          </View>
          <Text style={styles.subtitle}>Your emotional journey at a glance</Text>
          
          {/* Segmented Control */}
          <View style={styles.segmentedControl}>
            {[7, 14, 30].map(days => (
              <TouchableOpacity
                key={days}
                style={[
                  styles.segmentButton,
                  selectedDays === days && styles.segmentButtonActive
                ]}
                onPress={() => setSelectedDays(days)}
              >
                <Text style={[
                  styles.segmentText,
                  selectedDays === days && styles.segmentTextActive
                ]}>
                  {days}d
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <SafeAreaView style={styles.safeArea} edges={['top']}>
          <ScrollView 
            contentContainerStyle={[
              styles.scrollContent,
              { paddingBottom: 100 + Math.max(insets.bottom, 16) + 72 } // Account for navbar
            ]}
            showsVerticalScrollIndicator={false}
          >
            {/* Stats Row - Prediction & Streak */}
            <View style={styles.statsRow}>
              {/* Prediction Card */}
              <View style={styles.statCard}>
                <View style={styles.statHeader}>
                  <View style={[styles.statIcon, { backgroundColor: '#f3e8ff' }]}>
                    <Text style={[styles.statIconText, { color: '#9333ea' }]}>🧠</Text>
                  </View>
                  <Text style={styles.statLabel}>PREDICTION</Text>
                </View>
                {prediction && prediction.prediction ? (
                  <>
                    <Text style={styles.statValue}>
                      Outlook: {prediction.prediction.charAt(0).toUpperCase() + prediction.prediction.slice(1)}
                    </Text>
                    <View style={styles.statTrend}>
                      <Text style={styles.trendIcon}>
                        {prediction.trend === 'improving' ? '↑' : prediction.trend === 'declining' ? '↓' : '→'}
                      </Text>
                      <Text style={styles.statTrendText}>
                        {stability ? `${Math.round(stability.score)}% stability` : `${prediction.confidence}% confidence`}
                      </Text>
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={styles.statValue}>Keep journaling</Text>
                    <Text style={styles.statTrendText}>Need more data</Text>
                  </>
                )}
              </View>

              {/* Streak Card */}
              <View style={styles.statCard}>
                <View style={styles.statHeader}>
                  <View style={[styles.statIcon, { backgroundColor: '#ffedd5' }]}>
                    <Text style={[styles.statIconText, { color: '#ea580c' }]}>🔥</Text>
                  </View>
                  <Text style={styles.statLabel}>STREAK</Text>
                </View>
                <Text style={styles.statValue}>{streak} {streak === 1 ? 'Day' : 'Days'}</Text>
                <View style={styles.statTrend}>
                  <Text style={styles.trendIcon}>+</Text>
                  <Text style={styles.statTrendText}>
                    {streak === 0 ? 'Start today!' : streak < 7 ? 'Keep going!' : 'Amazing!'}
                  </Text>
                </View>
              </View>
            </View>

            {/* Mood Intensity Chart */}
            {!isLoading && trendData && (
              <View style={styles.chartCard}>
                <View style={styles.chartHeader}>
                  <Text style={styles.chartTitle}>Mood Intensity</Text>
                  <View style={styles.avgBadge}>
                    <Text style={styles.avgText}>Avg: </Text>
                    <Text style={styles.avgValue}>
                      {(() => {
                        if (!trendData.intensities || trendData.intensities.length === 0) return 'N/A';
                        const avg = trendData.intensities.reduce((a, b) => a + b, 0) / trendData.intensities.length;
                        if (avg > 70) return 'High';
                        if (avg > 40) return 'Moderate';
                        return 'Low';
                      })()}
                    </Text>
                  </View>
                </View>
                <MoodChart data={trendData} days={selectedDays} />
              </View>
            )}
            
            {/* Show message if no data */}
            {!isLoading && !trendData && (
              <View style={styles.emptyStateCard}>
                <Text style={styles.emptyStateText}>Start journaling to see your mood trends!</Text>
              </View>
            )}

            {/* Insights Grid */}
            {selectedDays === 7 && !isLoading && (
              <View style={styles.insightsGrid}>
                {/* Weekly Insight */}
                <View style={styles.insightCard}>
                  <View style={styles.insightCardContent}>
                    <View style={[styles.insightIconContainer, { backgroundColor: '#eef2ff' }]}>
                      <Text style={styles.insightIcon}>💡</Text>
                    </View>
                    <View style={styles.insightTextContainer}>
                      <Text style={styles.insightTitle}>Weekly Insight</Text>
                      <Text style={styles.insightText}>
                        {weeklyInsights?.message || 'Keep journaling to unlock personalized insights!'}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Weather Effect */}
                <View style={styles.insightCard}>
                  <View style={styles.insightCardContent}>
                    <View style={[styles.insightIconContainer, { backgroundColor: '#e0f2fe' }]}>
                      <Text style={styles.insightIcon}>🌧️</Text>
                    </View>
                    <View style={styles.insightTextContainer}>
                      <Text style={styles.insightTitle}>Weather Effect</Text>
                      <Text style={styles.insightText}>
                        {weatherCorrelation?.hasData && weatherCorrelation.insight 
                          ? (Array.isArray(weatherCorrelation.insight) 
                              ? weatherCorrelation.insight.join(' ') 
                              : weatherCorrelation.insight)
                          : weatherCorrelation?.message || 'More data needed to detect weather patterns.'}
                      </Text>
                    </View>
                  </View>
                </View>
              </View>
            )}

            {/* Community Trends */}
            <CommunityTrends />

            {/* Recent Entries Section */}
            {recentEntries.length > 0 && (
              <View style={styles.section}>
                <View style={styles.sectionHeader}>
                  <Text style={styles.sectionTitle}>Recent Entries</Text>
                  <Text style={styles.entryCount}>{recentEntries.length} entries</Text>
                </View>
                
                <View style={styles.entriesList}>
                  {recentEntries.slice(0, 10).map((entry, index) => {
                    if (!entry || !entry.id) return null;
                    
                    const getMoodColor = (mood) => {
                      const colors = {
                        happy: '#22c55e',
                        sad: '#3b82f6',
                        calm: '#3b82f6',
                        stressed: '#ef4444',
                        angry: '#f97316',
                        neutral: '#94a3b8',
                      };
                      return colors[mood] || colors.neutral;
                    };
                    
                    const getMoodLabel = (mood) => {
                      const labels = {
                        happy: '😊 Happy',
                        sad: '😢 Sad',
                        calm: '😌 Calm',
                        stressed: '😰 Stressed',
                        angry: '😠 Angry',
                        neutral: '😐 Neutral',
                      };
                      return labels[mood] || '😐 Neutral';
                    };
                    
                    const formatDate = (dateString) => {
                      const date = new Date(dateString);
                      const now = new Date();
                      const diffMs = now - date;
                      const diffMins = Math.floor(diffMs / 60000);
                      const diffHours = Math.floor(diffMs / 3600000);
                      const diffDays = Math.floor(diffMs / 86400000);
                      
                      if (diffMins < 1) return 'Just now';
                      if (diffMins < 60) return `${diffMins}m ago`;
                      if (diffHours < 24) return `${diffHours}h ago`;
                      if (diffDays === 1) return 'Yesterday';
                      if (diffDays < 7) return `${diffDays}d ago`;
                      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
                    };
                    
                    const moodColor = getMoodColor(entry.mood);
                    
                    return (
                      <View key={entry.id || index} style={styles.entryCard}>
                        <View style={[styles.entryAccent, { backgroundColor: moodColor }]} />
                        <View style={styles.entryContent}>
                          <View style={styles.entryHeader}>
                            <View style={[styles.moodBadge, { backgroundColor: `${moodColor}20` }]}>
                              <Text style={[styles.moodBadgeText, { color: moodColor }]}>
                                {getMoodLabel(entry.mood)}
                              </Text>
                            </View>
                            <Text style={styles.entryTime}>{formatDate(entry.created_at)}</Text>
                          </View>
                          <Text style={styles.entryText} numberOfLines={3}>
                            {entry.text || 'No text available'}
                          </Text>
                          {entry.intensity && (
                            <View style={styles.intensityIndicator}>
                              <Text style={styles.intensityLabel}>Intensity: </Text>
                              <View style={styles.intensityBarContainer}>
                                <View 
                                  style={[
                                    styles.intensityBar, 
                                    { 
                                      width: `${entry.intensity}%`,
                                      backgroundColor: moodColor 
                                    }
                                  ]} 
                                />
                              </View>
                              <Text style={styles.intensityValue}>{Math.round(entry.intensity)}%</Text>
                            </View>
                          )}
                        </View>
                      </View>
                    );
                  })}
                </View>
              </View>
            )}
          </ScrollView>
        </SafeAreaView>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7f8',
  },
  background: {
    flex: 1,
    backgroundColor: '#f6f7f8',
  },
  stickyHeader: {
    backgroundColor: '#f6f7f8',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    paddingTop: 12,
    paddingBottom: 16,
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 8,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backIcon: {
    fontSize: 24,
    color: '#0d141b',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0d141b',
    flex: 1,
    textAlign: 'center',
  },
  placeholder: {
    width: 40,
  },
  subtitle: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  segmentedControl: {
    flexDirection: 'row',
    backgroundColor: '#e2e8f0',
    borderRadius: 8,
    padding: 4,
    marginHorizontal: 16,
  },
  segmentButton: {
    flex: 1,
    paddingVertical: 6,
    borderRadius: 6,
    alignItems: 'center',
  },
  segmentButtonActive: {
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  segmentText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748b',
  },
  segmentTextActive: {
    fontSize: 14,
    fontWeight: '700',
    color: '#137fec',
  },
  safeArea: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 100,
    gap: 24,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 8,
  },
  statIcon: {
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statIconText: {
    fontSize: 16,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '700',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  statValue: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0d141b',
    marginBottom: 8,
  },
  statTrend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  trendIcon: {
    fontSize: 16,
    color: '#22c55e',
  },
  statTrendText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#22c55e',
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0d141b',
  },
  viewAllLink: {
    fontSize: 14,
    fontWeight: '600',
    color: '#137fec',
  },
  chartCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0d141b',
  },
  avgBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f1f5f9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  avgText: {
    fontSize: 12,
    color: '#64748b',
  },
  avgValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#137fec',
  },
  insightsGrid: {
    gap: 12,
    marginBottom: 24,
  },
  insightCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  insightCardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  insightIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
  },
  insightIcon: {
    fontSize: 24,
  },
  insightTextContainer: {
    flex: 1,
  },
  insightTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#0d141b',
    marginBottom: 4,
  },
  insightText: {
    fontSize: 12,
    color: '#64748b',
    lineHeight: 18,
  },
  emptyStateCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
  entryCount: {
    fontSize: 12,
    fontWeight: '500',
    color: '#94a3b8',
  },
  entriesList: {
    gap: 12,
  },
  entryCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    overflow: 'hidden',
    position: 'relative',
  },
  entryAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  entryContent: {
    padding: 16,
    paddingLeft: 20,
  },
  entryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  moodBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
  },
  moodBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  entryTime: {
    fontSize: 11,
    color: '#94a3b8',
    fontWeight: '500',
  },
  entryText: {
    fontSize: 14,
    color: '#111418',
    lineHeight: 20,
    marginBottom: 8,
  },
  intensityIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  intensityLabel: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  intensityBarContainer: {
    flex: 1,
    height: 4,
    backgroundColor: '#e5e7eb',
    borderRadius: 2,
    overflow: 'hidden',
  },
  intensityBar: {
    height: '100%',
    borderRadius: 2,
  },
  intensityValue: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '600',
    minWidth: 35,
  },
  journalCard: {
    position: 'relative',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    marginBottom: 12,
    overflow: 'hidden',
  },
  journalAccent: {
    position: 'absolute',
    left: 0,
    top: 0,
    bottom: 0,
    width: 4,
  },
  journalContent: {
    paddingLeft: 12,
    gap: 12,
  },
  journalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  journalTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    flex: 1,
  },
  moodTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9999,
  },
  moodTagText: {
    fontSize: 10,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  intensityTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 9999,
    backgroundColor: '#f1f5f9',
  },
  intensityTagText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#475569',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  journalTime: {
    fontSize: 12,
    color: '#94a3b8',
    fontWeight: '500',
  },
  journalText: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
  },
  emptyState: {
    paddingVertical: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
  },
});
