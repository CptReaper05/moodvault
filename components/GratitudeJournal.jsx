import { MaterialIcons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import {
    getGratitudeEntries,
    getGratitudeStreak,
    getTodaysPrompt,
    hasEntryToday,
    saveGratitudeEntry
} from '../services/gratitude';

export default function GratitudeJournal() {
  const [prompt, setPrompt] = useState('');
  const [text, setText] = useState('');
  const [entries, setEntries] = useState([]);
  const [streak, setStreak] = useState(0);
  const [todayCompleted, setTodayCompleted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    const todaysPrompt = getTodaysPrompt();
    setPrompt(todaysPrompt);
    
    const gratitudeEntries = await getGratitudeEntries(10);
    setEntries(gratitudeEntries);
    
    const currentStreak = await getGratitudeStreak();
    setStreak(currentStreak);
    
    const completed = await hasEntryToday();
    setTodayCompleted(completed);
  };

  const handleSubmit = async () => {
    if (text.trim().length < 5) {
      Alert.alert('Too short', 'Please write at least a few words.');
      return;
    }

    setIsLoading(true);
    try {
      await saveGratitudeEntry(text);
      setText('');
      await loadData();
      Alert.alert('✨ Saved!', 'Your gratitude entry has been recorded.');
    } catch (error) {
      Alert.alert('Error', 'Failed to save entry. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const renderEntry = ({ item }) => (
    <View style={styles.entryCard}>
      <Text style={styles.entryDate}>{formatDate(item.date)}</Text>
      <Text style={styles.entryText}>{item.text}</Text>
    </View>
  );

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Text style={styles.title}>Gratitude Journal</Text>
        <TouchableOpacity>
          <Text style={styles.viewAll}>View All</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.entriesContainer}>
        {/* New Entry Input */}
        <View style={styles.newEntryCard}>
          <View style={styles.entryIcon}>
            <MaterialIcons name="spa" size={18} color="#f97316" />
          </View>
          <TextInput
            style={styles.entryInput}
            placeholder="What went well today?"
            placeholderTextColor="#9ca3af"
            value={text}
            onChangeText={setText}
            onSubmitEditing={handleSubmit}
          />
          <TouchableOpacity 
            style={styles.addButton}
            onPress={handleSubmit}
            disabled={isLoading || !text.trim()}
          >
            <MaterialIcons name="add" size={20} color="#6b7280" />
          </TouchableOpacity>
        </View>
        
        {/* Past Entry */}
        {entries.length > 0 && (
          <View style={styles.pastEntryCard}>
            <View style={styles.pastEntryDot} />
            <View style={styles.pastEntryContent}>
              <Text style={styles.pastEntryText}>{entries[0].text}</Text>
              <Text style={styles.pastEntryDate}>Yesterday</Text>
            </View>
            <MaterialIcons name="chevron-right" size={16} color="#d1d5db" />
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginHorizontal: 20,
    marginBottom: 24,
    paddingTop: 8,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingHorizontal: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '700',
    color: '#0d141b',
  },
  viewAll: {
    fontSize: 12,
    fontWeight: '600',
    color: '#137fec',
  },
  entriesContainer: {
    gap: 12,
  },
  newEntryCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 8,
    paddingLeft: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  entryIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#fff7ed',
    alignItems: 'center',
    justifyContent: 'center',
  },
  entryInput: {
    flex: 1,
    fontSize: 14,
    color: '#111827',
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addButton: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#f9fafb',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  pastEntryCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
    gap: 12,
  },
  pastEntryDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#fbbf24',
    marginTop: 8,
  },
  pastEntryContent: {
    flex: 1,
    gap: 4,
  },
  pastEntryText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
  },
  pastEntryDate: {
    fontSize: 12,
    color: '#9ca3af',
    marginTop: 4,
  },
});
