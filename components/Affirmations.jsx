import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import { Alert, Dimensions, Image, Modal, ScrollView, Share, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { getCurrentUser } from '../services/firebaseAuth';

const { width } = Dimensions.get('window');
const isSmallScreen = width < 375;

const AFFIRMATIONS_KEY = '@affirmations';

const defaultAffirmations = {
  'Daily Focus': [
    { id: '1', text: 'I am capable of handling whatever comes my way.', category: 'Daily Focus', saved: false },
    { id: '2', text: 'Today I choose to focus on what I can control.', category: 'Daily Focus', saved: false },
    { id: '3', text: 'I am resilient and can overcome any challenge.', category: 'Daily Focus', saved: false },
  ],
  'Anxiety Relief': [
    { id: '4', text: 'I choose peace over worry.', category: 'Anxiety Relief', saved: false },
    { id: '5', text: 'I breathe in calm and breathe out tension.', category: 'Anxiety Relief', saved: false },
    { id: '6', text: 'I am safe in this moment.', category: 'Anxiety Relief', saved: false },
  ],
  'Self-Love': [
    { id: '7', text: 'My feelings are valid.', category: 'Self-Love', saved: false },
    { id: '8', text: 'I am enough just as I am.', category: 'Self-Love', saved: true },
    { id: '9', text: 'I deserve kindness and compassion.', category: 'Self-Love', saved: false },
  ],
  'Motivation': [
    { id: '10', text: 'I am capable of achieving my goals.', category: 'Motivation', saved: false },
    { id: '11', text: 'Every step forward is progress.', category: 'Motivation', saved: false },
    { id: '12', text: 'I have the strength to keep going.', category: 'Motivation', saved: false },
  ],
  'Personal': [],
};

const categoryIcons = {
  'Daily Focus': 'lightbulb',
  'Anxiety Relief': 'water_drop',
  'Self-Love': 'self_improvement',
  'Motivation': 'trending_up',
  'Personal': 'edit',
};

const categoryColors = {
  'Daily Focus': { bg: '#e0f2fe', icon: '#0ea5e9' },
  'Anxiety Relief': { bg: '#dbeafe', icon: '#3b82f6' },
  'Self-Love': { bg: '#f3e8ff', icon: '#9333ea' },
  'Motivation': { bg: '#fff7ed', icon: '#f97316' },
  'Personal': { bg: '#f0fdf4', icon: '#13ec37' },
};

export default function Affirmations({ onComplete }) {
  const [selectedCategory, setSelectedCategory] = useState('Daily Focus');
  const [affirmations, setAffirmations] = useState(defaultAffirmations);
  const [userName, setUserName] = useState('User');
  const [showAddModal, setShowAddModal] = useState(false);
  const [customText, setCustomText] = useState('');
  const [editingAffirmation, setEditingAffirmation] = useState(null);

  React.useEffect(() => {
    loadUserData();
    loadSavedAffirmations();
  }, []);

  const loadUserData = async () => {
    try {
      const user = await getCurrentUser();
      if (user && user.displayName) {
        const firstName = user.displayName.split(' ')[0];
        setUserName(firstName);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadSavedAffirmations = async () => {
    try {
      const saved = await AsyncStorage.getItem(AFFIRMATIONS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        setAffirmations(prev => {
          const updated = { ...prev };
          Object.keys(parsed).forEach(category => {
            if (updated[category]) {
              updated[category] = updated[category].map(aff => {
                const savedAff = parsed[category]?.find(s => s.id === aff.id);
                return savedAff ? { ...aff, ...savedAff } : aff;
              });
            }
            if (parsed[category]) {
              parsed[category].forEach(savedAff => {
                if (!updated[category]?.find(a => a.id === savedAff.id)) {
                  if (!updated[category]) updated[category] = [];
                  updated[category].push(savedAff);
                }
              });
            }
          });
          return updated;
        });
      }
    } catch (error) {
      console.error('Error loading affirmations:', error);
    }
  };

  const saveAffirmations = async (updated) => {
    try {
      await AsyncStorage.setItem(AFFIRMATIONS_KEY, JSON.stringify(updated));
    } catch (error) {
      console.error('Error saving affirmations:', error);
    }
  };

  const getCurrentAffirmation = () => {
    const categoryAffirmations = affirmations[selectedCategory] || [];
    return categoryAffirmations[0] || null;
  };

  const handleSave = (affirmation) => {
    const updated = { ...affirmations };
    const category = updated[affirmation.category];
    const index = category.findIndex(a => a.id === affirmation.id);
    if (index !== -1) {
      category[index] = { ...category[index], saved: !category[index].saved };
      setAffirmations(updated);
      saveAffirmations(updated);
    }
  };

  const handleEdit = (affirmation) => {
    setEditingAffirmation(affirmation);
    setCustomText(affirmation.text);
    setShowAddModal(true);
  };

  const handleShare = async (affirmation) => {
    try {
      await Share.share({
        message: affirmation.text,
      });
    } catch (error) {
      console.error('Error sharing:', error);
    }
  };

  const handleAddCustom = () => {
    setEditingAffirmation(null);
    setCustomText('');
    setShowAddModal(true);
  };

  const handleSaveCustom = () => {
    if (!customText.trim()) {
      Alert.alert('Error', 'Please enter an affirmation text.');
      return;
    }

    const updated = { ...affirmations };
    if (!updated['Personal']) {
      updated['Personal'] = [];
    }

    if (editingAffirmation) {
      // Update existing
      const category = updated[editingAffirmation.category];
      const index = category.findIndex(a => a.id === editingAffirmation.id);
      if (index !== -1) {
        category[index] = { ...category[index], text: customText.trim() };
      }
    } else {
      // Add new
      const newId = Date.now().toString();
      updated['Personal'].unshift({
        id: newId,
        text: customText.trim(),
        category: 'Personal',
        saved: false,
      });
    }

    setAffirmations(updated);
    saveAffirmations(updated);
    setShowAddModal(false);
    setCustomText('');
    setEditingAffirmation(null);
    
    if (!editingAffirmation) {
      setSelectedCategory('Personal');
    }
  };

  const getTimeBasedGreeting = () => {
    const hour = new Date().getHours();
    if (hour >= 5 && hour < 12) return 'Good Morning';
    if (hour >= 12 && hour < 17) return 'Good Afternoon';
    if (hour >= 17 && hour < 21) return 'Good Evening';
    return 'Good Night';
  };

  const currentAffirmation = getCurrentAffirmation();
  const categoryAffirmations = affirmations[selectedCategory] || [];
  const otherAffirmations = categoryAffirmations.slice(1);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={onComplete} style={styles.backButton}>
          <MaterialIcons name="arrow-back-ios" size={24} color="#111418" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Today's Focus</Text>
        <TouchableOpacity onPress={handleAddCustom} style={styles.addButton}>
          <MaterialIcons name="add" size={24} color="#111418" />
        </TouchableOpacity>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Greeting */}
        <View style={styles.greetingContainer}>
          <Text style={styles.greetingTitle}>
            {getTimeBasedGreeting()}, {userName}.{'\n'}
            <Text style={styles.greetingSubtitle}>Here is your strength for today.</Text>
          </Text>
        </View>

        {/* Category Chips */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          style={styles.categoriesScroll}
          contentContainerStyle={styles.categoriesContainer}
        >
          {Object.keys(affirmations).map((category) => (
            <TouchableOpacity
              key={category}
              style={[
                styles.categoryChip,
                selectedCategory === category && styles.categoryChipActive,
              ]}
              onPress={() => setSelectedCategory(category)}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.categoryChipText,
                  selectedCategory === category && styles.categoryChipTextActive,
                ]}
              >
                {category}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>

        {/* Hero Affirmation Card */}
        {currentAffirmation && (
          <View style={styles.heroCard}>
            <LinearGradient
              colors={['rgba(19, 236, 55, 0.05)', 'transparent', 'transparent']}
              style={styles.heroGradient}
            />
            <View style={styles.heroImageContainer}>
              <Image
                source={{
                  uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBfA1z_xEHdPFtT43b3hgM1vjtlbNgaVe7S5hQGxWxyNpzqNkBf5eLiwuQPk8EqzGheZzM2ngHa1-yjGCdBqFn_ePO8AlmM3mcq_u7pR8UrITJDVnw28IO98KPWz93-5m3ifCqiRcuCyiYZ98HQ9AG7a2xZrd-ZPpMlCh0w10rAfhwsm50X5PbzjH9Ue4pBpFB4JxuKXhFjydfZsk1T-9KvmRTT4BJ1BHfsUjAvM4Bkd-UDAF9yLkrBhnPVFgm-3SsQZvwd-60nEIv',
                }}
                style={styles.heroImage}
                resizeMode="cover"
              />
              <View style={styles.heroBadge}>
                <Text style={styles.heroBadgeText}>Daily Mantra</Text>
              </View>
            </View>
            <View style={styles.heroContent}>
              <MaterialIcons name="format-quote" size={40} color="rgba(19, 236, 55, 0.4)" />
              <Text style={styles.heroText}>{currentAffirmation.text}</Text>
              
              {/* Action Buttons */}
              <View style={styles.actionBar}>
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleSave(currentAffirmation)}
                  activeOpacity={0.7}
                >
                  <View style={[styles.actionIconContainer, currentAffirmation.saved && styles.actionIconContainerActive]}>
                    <MaterialIcons
                      name="favorite"
                      size={20}
                      color={currentAffirmation.saved ? '#ef4444' : '#9ca3af'}
                    />
                  </View>
                  <Text style={[styles.actionLabel, currentAffirmation.saved && styles.actionLabelActive]}>
                    Save
                  </Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleEdit(currentAffirmation)}
                  activeOpacity={0.7}
                >
                  <View style={styles.actionIconContainer}>
                    <MaterialIcons name="edit" size={20} color="#9ca3af" />
                  </View>
                  <Text style={styles.actionLabel}>Edit</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={styles.actionButton}
                  onPress={() => handleShare(currentAffirmation)}
                  activeOpacity={0.7}
                >
                  <View style={styles.actionIconContainer}>
                    <MaterialIcons name="ios-share" size={20} color="#9ca3af" />
                  </View>
                  <Text style={styles.actionLabel}>Share</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        )}

        {/* More Affirmations List */}
        {otherAffirmations.length > 0 && (
          <View style={styles.moreSection}>
            <Text style={styles.moreTitle}>More for you</Text>
            {otherAffirmations.map((affirmation) => {
              const categoryColor = categoryColors[affirmation.category] || categoryColors['Personal'];
              return (
                <TouchableOpacity
                  key={affirmation.id}
                  style={styles.affirmationItem}
                  activeOpacity={0.7}
                >
                  <View style={[styles.affirmationIcon, { backgroundColor: categoryColor.bg }]}>
                    <MaterialIcons
                      name={categoryIcons[affirmation.category] || 'edit'}
                      size={20}
                      color={categoryColor.icon}
                    />
                  </View>
                  <View style={styles.affirmationContent}>
                    <Text style={styles.affirmationText}>{affirmation.text}</Text>
                    <Text style={styles.affirmationCategory}>{affirmation.category}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleSave(affirmation)}
                    style={styles.favoriteButton}
                  >
                    <MaterialIcons
                      name="favorite"
                      size={20}
                      color={affirmation.saved ? '#ef4444' : '#d1d5db'}
                    />
                  </TouchableOpacity>
                </TouchableOpacity>
              );
            })}
          </View>
        )}

        {/* Empty State for Personal */}
        {selectedCategory === 'Personal' && categoryAffirmations.length === 0 && (
          <View style={styles.emptyState}>
            <MaterialIcons name="edit-note" size={48} color="#9ca3af" />
            <Text style={styles.emptyStateText}>Write your own truth</Text>
            <TouchableOpacity style={styles.emptyStateButton} onPress={handleAddCustom}>
              <Text style={styles.emptyStateButtonText}>Add Affirmation</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Add/Edit Modal */}
      <Modal
        visible={showAddModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAddModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editingAffirmation ? 'Edit Affirmation' : 'Add Custom Affirmation'}
              </Text>
              <TouchableOpacity onPress={() => setShowAddModal(false)}>
                <MaterialIcons name="close" size={24} color="#111418" />
              </TouchableOpacity>
            </View>
            <TextInput
              style={styles.modalInput}
              placeholder="Enter your affirmation..."
              placeholderTextColor="#9ca3af"
              value={customText}
              onChangeText={setCustomText}
              multiline
              autoFocus
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => {
                  setShowAddModal(false);
                  setCustomText('');
                  setEditingAffirmation(null);
                }}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSaveButton} onPress={handleSaveCustom}>
                <Text style={styles.modalSaveText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: isSmallScreen ? 16 : 24,
    paddingTop: isSmallScreen ? 44 : 48,
    paddingBottom: 16,
    backgroundColor: '#FAFAFA',
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: '700',
    color: '#0d1b10',
    flex: 1,
    textAlign: 'center',
  },
  addButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  scrollView: {
    flex: 1,
  },
  greetingContainer: {
    paddingHorizontal: isSmallScreen ? 16 : 24,
    paddingTop: 8,
    paddingBottom: 8,
  },
  greetingTitle: {
    fontSize: isSmallScreen ? 24 : 28,
    fontWeight: '700',
    color: '#0d1b10',
    lineHeight: isSmallScreen ? 30 : 34,
  },
  greetingSubtitle: {
    fontSize: isSmallScreen ? 18 : 20,
    fontWeight: '500',
    color: '#9ca3af',
  },
  categoriesScroll: {
    marginVertical: 24,
  },
  categoriesContainer: {
    paddingHorizontal: isSmallScreen ? 16 : 24,
    gap: 12,
  },
  categoryChip: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
  },
  categoryChipActive: {
    backgroundColor: '#13ec37',
    borderColor: 'transparent',
    shadowColor: '#13ec37',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  categoryChipText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#6b7280',
  },
  categoryChipTextActive: {
    color: '#0d1b10',
    fontWeight: '600',
  },
  heroCard: {
    marginHorizontal: isSmallScreen ? 16 : 24,
    marginBottom: 32,
    borderRadius: 32,
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.04,
    shadowRadius: 30,
    elevation: 4,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    overflow: 'hidden',
  },
  heroGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    opacity: 0.5,
  },
  heroImageContainer: {
    height: 192,
    width: '100%',
    backgroundColor: '#f3f4f6',
    overflow: 'hidden',
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
    opacity: 0.9,
  },
  heroBadge: {
    position: 'absolute',
    top: 16,
    right: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  heroBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#4c9a59',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroContent: {
    padding: 24,
    alignItems: 'center',
    gap: 24,
  },
  heroText: {
    fontSize: isSmallScreen ? 20 : 24,
    fontWeight: '700',
    color: '#0d1b10',
    textAlign: 'center',
    lineHeight: isSmallScreen ? 28 : 32,
  },
  actionBar: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'center',
    gap: 32,
    paddingTop: 20,
    marginTop: 8,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
  },
  actionButton: {
    alignItems: 'center',
    gap: 4,
  },
  actionIconContainer: {
    padding: 8,
    borderRadius: 999,
  },
  actionIconContainerActive: {
    backgroundColor: '#fee2e2',
  },
  actionLabel: {
    fontSize: 12,
    fontWeight: '500',
    color: '#9ca3af',
  },
  actionLabelActive: {
    color: '#ef4444',
  },
  moreSection: {
    paddingHorizontal: isSmallScreen ? 16 : 24,
    paddingBottom: 24,
  },
  moreTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#0d1b10',
    marginBottom: 16,
  },
  affirmationItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 24,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.05)',
    gap: 16,
  },
  affirmationIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    flexShrink: 0,
  },
  affirmationContent: {
    flex: 1,
    gap: 4,
  },
  affirmationText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0d1b10',
    lineHeight: 24,
  },
  affirmationCategory: {
    fontSize: 14,
    color: '#9ca3af',
    marginTop: 4,
  },
  favoriteButton: {
    padding: 4,
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 64,
    paddingHorizontal: 24,
    marginHorizontal: isSmallScreen ? 16 : 24,
    backgroundColor: '#f9fafb',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#e5e7eb',
    borderStyle: 'dashed',
    gap: 12,
  },
  emptyStateText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#6b7280',
  },
  emptyStateButton: {
    marginTop: 8,
    backgroundColor: '#13ec37',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  emptyStateButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0d1b10',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 24,
    paddingBottom: 32,
    paddingHorizontal: 24,
    maxHeight: '80%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#0d1b10',
  },
  modalInput: {
    backgroundColor: '#f9fafb',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#0d1b10',
    minHeight: 120,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#e5e7eb',
    marginBottom: 24,
  },
  modalActions: {
    flexDirection: 'row',
    gap: 12,
  },
  modalCancelButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#f3f4f6',
    alignItems: 'center',
  },
  modalCancelText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  modalSaveButton: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    backgroundColor: '#13ec37',
    alignItems: 'center',
  },
  modalSaveText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0d1b10',
  },
});

