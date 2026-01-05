import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as ImagePicker from 'expo-image-picker';
import { useRouter } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Alert, Image, Platform, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getEntries } from '../services/db';
import { getCurrentUser, signOutUser } from '../services/firebaseAuth';
import { getGratitudeStreak } from '../services/gratitude';

const PROFILE_IMAGE_KEY = '@profile_image';

// Generate cartoon-style avatar URL based on user ID using DiceBear API
const generateAvatarUrl = (userId, userName = 'User') => {
  if (!userId) {
    // Default cartoon avatar
    return `https://api.dicebear.com/7.x/avataaars/svg?seed=default&backgroundColor=b6e3f4,c0aede,ffd5dc,ffdfbf`;
  }
  // Use userId as seed for consistent avatar
  // Using avataaars style (cartoon avatars)
  const seed = userId.substring(0, 10); // Use first 10 chars as seed
  return `https://api.dicebear.com/7.x/avataaars/svg?seed=${seed}&backgroundColor=b6e3f4,c0aede,ffd5dc,ffdfbf&size=150`;
};

export default function Settings() {
  const router = useRouter();
  const fileInputRef = useRef(null);
  const [streak, setStreak] = useState(0);
  const [avgMood, setAvgMood] = useState('Good');
  const [memberSince, setMemberSince] = useState('Jan 2024');
  const [userName, setUserName] = useState('User');
  const [profileImage, setProfileImage] = useState(null);
  const [userId, setUserId] = useState(null);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      // Get user data from Firebase
      const user = await getCurrentUser();
      if (user) {
        setUserId(user.uid);
        setUserName(user.displayName || 'User');
        
        // Get member since from signup date
        if (user.signupDate) {
          const date = new Date(user.signupDate);
          const month = date.toLocaleString('default', { month: 'short' });
          const year = date.getFullYear();
          setMemberSince(`${month} ${year}`);
        }
      }

      // Load profile image
      const storedImage = await AsyncStorage.getItem(PROFILE_IMAGE_KEY);
      if (storedImage) {
        setProfileImage(storedImage);
      }

      // Calculate streak
      const gratitudeStreak = await getGratitudeStreak();
      setStreak(gratitudeStreak || 0);

      // Calculate average mood
      const entries = await getEntries(30);
      if (entries.length > 0) {
        const moodCounts = {};
        entries.forEach(entry => {
          moodCounts[entry.mood] = (moodCounts[entry.mood] || 0) + 1;
        });
        const mostCommonMood = Object.keys(moodCounts).reduce((a, b) => 
          moodCounts[a] > moodCounts[b] ? a : b
        );
        setAvgMood(mostCommonMood.charAt(0).toUpperCase() + mostCommonMood.slice(1));
      }
    } catch (error) {
      console.error('Error loading profile data:', error);
    }
  };

  const handlePickImage = async () => {
    try {
      // Web platform - use file input
      if (Platform.OS === 'web') {
        const input = document.createElement('input');
        input.type = 'file';
        input.accept = 'image/*';
        input.style.display = 'none';
        
        input.onchange = async (e) => {
          const file = e.target.files?.[0];
          if (file) {
            // Convert file to data URL
            const reader = new FileReader();
            reader.onload = async (event) => {
              const imageUri = event.target?.result;
              if (imageUri) {
                setProfileImage(imageUri);
                await AsyncStorage.setItem(PROFILE_IMAGE_KEY, imageUri);
              }
            };
            reader.readAsDataURL(file);
          }
          document.body.removeChild(input);
        };
        
        document.body.appendChild(input);
        input.click();
        return;
      }

      // Mobile platform - use ImagePicker
      // Request permissions
      const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'We need access to your photos to set a profile picture.');
        return;
      }

      // Show action sheet
      Alert.alert(
        'Select Profile Picture',
        'Choose an option',
        [
          {
            text: 'Camera',
            onPress: async () => {
              const result = await ImagePicker.launchCameraAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
              });

              if (!result.canceled && result.assets[0]) {
                const imageUri = result.assets[0].uri;
                setProfileImage(imageUri);
                await AsyncStorage.setItem(PROFILE_IMAGE_KEY, imageUri);
              }
            },
          },
          {
            text: 'Photo Library',
            onPress: async () => {
              const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: true,
                aspect: [1, 1],
                quality: 0.8,
              });

              if (!result.canceled && result.assets[0]) {
                const imageUri = result.assets[0].uri;
                setProfileImage(imageUri);
                await AsyncStorage.setItem(PROFILE_IMAGE_KEY, imageUri);
              }
            },
          },
          {
            text: 'Remove Photo',
            style: 'destructive',
            onPress: async () => {
              setProfileImage(null);
              await AsyncStorage.removeItem(PROFILE_IMAGE_KEY);
            },
          },
          { text: 'Cancel', style: 'cancel' },
        ]
      );
    } catch (error) {
      console.error('Error picking image:', error);
      Alert.alert('Error', 'Failed to pick image. Please try again.');
    }
  };

  const handleLogout = async () => {
    Alert.alert(
      'Log Out',
      'Are you sure you want to log out? You will need to sign in again to access your data.',
      [
        { 
          text: 'Cancel', 
          style: 'cancel' 
        },
        {
          text: 'Log Out',
          style: 'destructive',
          onPress: async () => {
            try {
              // Clear profile image from storage on logout
              await AsyncStorage.removeItem(PROFILE_IMAGE_KEY);
              
              const result = await signOutUser();
              if (result.success) {
                // On web, force full page reload to reset all state
                if (Platform.OS === 'web' && typeof window !== 'undefined') {
                  window.location.href = window.location.origin;
                } else {
                  // On mobile, navigate to root - _layout will detect logout via auth listener
                  router.replace('/');
                  // Small delay to ensure state is cleared
                  setTimeout(() => {
                    router.replace('/');
                  }, 200);
                }
              } else {
                Alert.alert('Error', result.error || 'Failed to log out. Please try again.');
              }
            } catch (error) {
              console.error('Logout error:', error);
              Alert.alert('Error', 'An error occurred while logging out. Please try again.');
            }
          },
        },
      ],
      { cancelable: true }
    );
  };

  const SettingItem = ({ icon, title, value, onPress, showArrow = true, isRed = false, showExternal = false }) => (
    <TouchableOpacity
      style={styles.settingItem}
      onPress={onPress}
      activeOpacity={0.7}
      disabled={!onPress}
    >
      <View style={styles.settingLeft}>
        <View style={[styles.iconContainer, isRed && styles.iconContainerRed]}>
          <MaterialIcons 
            name={icon} 
            size={20} 
            color={isRed ? "#ef4444" : "#137fec"} 
          />
        </View>
        <Text style={[styles.settingTitle, isRed && styles.settingTitleRed]}>{title}</Text>
      </View>
      <View style={styles.settingRight}>
        {value && <Text style={styles.settingValue}>{value}</Text>}
        {showArrow && onPress && (
          <MaterialIcons 
            name={showExternal ? "open-in-new" : "chevron-right"} 
            size={20} 
            color="#94a3b8" 
          />
        )}
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="#111418" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Profile</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Profile Section */}
        <View style={styles.profileSection}>
          {/* Avatar */}
          <View style={styles.avatarContainer}>
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                style={styles.avatar}
              />
            ) : (
              <Image
                source={{ uri: generateAvatarUrl(userId, userName) }}
                style={styles.avatar}
              />
            )}
            <TouchableOpacity 
              style={styles.editAvatarButton}
              onPress={handlePickImage}
              activeOpacity={0.8}
            >
              <MaterialIcons name="edit" size={16} color="white" />
            </TouchableOpacity>
          </View>

          {/* Name */}
          <Text style={styles.userName}>{userName}</Text>
              <Text style={styles.memberSince}>Member since {memberSince}</Text>
            </View>

        {/* Stats Cards */}
        <View style={styles.statsContainer}>
          {/* Streak Card */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <MaterialIcons name="local-fire-department" size={20} color="#f97316" />
              <Text style={styles.statLabel}>STREAK</Text>
            </View>
            <Text style={styles.statValue}>{streak} Days</Text>
          </View>

          {/* Avg Mood Card */}
          <View style={styles.statCard}>
            <View style={styles.statHeader}>
              <MaterialIcons name="sentiment-satisfied" size={20} color="#137fec" />
              <Text style={styles.statLabel}>AVG MOOD</Text>
            </View>
            <Text style={styles.statValue}>{avgMood}</Text>
          </View>
        </View>

        {/* Account & Preferences Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Account & Preferences</Text>
          <View style={styles.sectionContent}>
            <SettingItem
              icon="person"
              title="Personal Information"
              onPress={() => router.push('/personal-information')}
            />
            <SettingItem
              icon="flag"
              title="Wellness Goals"
              onPress={() => router.push('/wellness-goals')}
            />
          </View>
        </View>

        {/* Support Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Support</Text>
          <View style={styles.sectionContent}>
            <SettingItem
              icon="help-outline"
              title="Help Center"
              onPress={() => router.push('/help-center')}
            />
            <SettingItem
              icon="error-outline"
              title="Crisis Resources"
              isRed={true}
              onPress={() => router.push('/(tabs)/coping-tools')}
            />
          </View>
        </View>

        {/* Log Out Button */}
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Log Out</Text>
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
  profileSection: {
    alignItems: 'center',
    paddingVertical: 32,
    paddingHorizontal: 20,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 16,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#e5e7eb',
  },
  editAvatarButton: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#137fec',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#ffffff',
  },
  userName: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111418',
    marginBottom: 4,
  },
  memberSince: {
    fontSize: 14,
    color: '#64748b',
    marginBottom: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    marginBottom: 32,
    gap: 12,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  statHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
    gap: 6,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: '600',
    color: '#64748b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111418',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: '#111418',
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionContent: {
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#e5e7eb',
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 16,
    paddingHorizontal: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  iconContainer: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(19, 127, 236, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  iconContainerRed: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  settingTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111418',
  },
  settingTitleRed: {
    color: '#ef4444',
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    fontSize: 14,
    color: '#64748b',
  },
  logoutButton: {
    alignItems: 'center',
    paddingVertical: 16,
    marginHorizontal: 20,
    marginTop: 8,
  },
  logoutButtonText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#ef4444',
  },
});
