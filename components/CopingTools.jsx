import { MaterialIcons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Alert, Dimensions, Image, Linking, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { getEmergencyResources } from '../services/crisisDetection';
import { getEntries, saveEntry } from '../services/db';
import { analyzeEntry } from '../services/runAnywhere';
import Affirmations from './Affirmations';
import BreathingExercise from './BreathingExercise';
import CheckIn from './CheckIn';
import GroundingTechnique from './GroundingTechnique';
import InputCard from './InputCard';
import ProgressiveMuscleRelaxation from './ProgressiveMuscleRelaxation';
import ReframingExercise from './ReframingExercise';
import SoundPlayer from './SoundPlayer';

const { width } = Dimensions.get('window');

const relaxationSounds = [
  {
    id: 'rain',
    title: 'Gentle Rain',
    category: 'Nature Sounds',
    duration: '30 min',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDZxGxnkWvGz7h3rYiSNZ8i291y9GqTFJjliqpLsVANZ5A3wgqvY543m_rOgAofhjUeeIJZ8y5n_quvXKsG47tuQaUYhyxbd294MbWqeqOLbSjKvNG9D9j5PuWOeOUBpqyRz3JX867pX6iYSRsk3c9bIH5DrHLW7bCQ1uL1v9bx0QM_Cqfkt-6i-7XMKl3KseQjagj2Lmsnecu-v9yQMAwUbhlDFsuzx05WuzCPp06ZDL9AQhDNtqoN4rar5cnIFXrWeuW88Vn8HlGX',
    soundUrl: null, // Will generate programmatically
  },
  {
    id: 'white-noise',
    title: 'White Noise',
    category: 'Focus',
    duration: 'Continuous',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAP2KVR5L5-m2gqVXOD_QZ2Mc1SK3oaJ81_-L1IdIeAic5L74kUJeDIpZKvBrVPROwzdvFQ86EUASyzeootQqkkDniDyf1Zb82-6Os5Y3WY9xrAz6AtszBcYQapfJVwxJgv3goSuQfi5Mdvm0ua9OCpCm7ezmUG2e0k6eIkrRjeMmVp2rODgrGR7FcCcPjUi17b2g1Jw38cXe5FxEJF9T_apR2YUovG41Cq30oOi7UdSdm6TxLsYH9h9kOF2EOBIlAVhu1bJGZyHm_E',
    soundUrl: null, // Will generate white noise programmatically
  },
  {
    id: 'forest',
    title: 'Forest Ambience',
    category: 'Calm',
    duration: '15 min',
    imageUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDlLd601pyWr1KI0OWjwow0LGowq1VuhEngsm9BMZXUXR3OZzQDBx4XAE2BSnvL2EKdsZBTNhj9wUhvF3PCdK_gsyVDvYhEbn0pmop3m8PeOnYTZs19Lj_BAQotkPrznJVVcy0ex9WTnrsIZtslQLnx53aipO-TuOiDOjHqAiyCOxpz5bacDj7dbedIX2hqN6hxrn8Y3nLn5xJx_qXzFRCg_yC6O5LNvZwRKB-3pzDJWIN59RnJPWM03PSDWiDwan7AZ-ABOF9XOzGD',
    soundUrl: null, // Will generate forest ambience programmatically
  },
];

export default function CopingTools() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTool, setActiveTool] = useState(null);
  const [playingSound, setPlayingSound] = useState(null);

  const formatPhoneNumber = (phone) => {
    // Remove all non-digit characters except + for international numbers
    return phone.replace(/[^\d+]/g, '');
  };

  const handlePanicButton = async () => {
    try {
      // Default to India for Indian users
      let countryCode = 'India';
      
      // Try to detect country from device locale (but default to India)
      try {
        const locale = Intl.DateTimeFormat().resolvedOptions().locale;
        
        // Map locale to country codes
        if (locale.includes('US') || locale.includes('en-US')) {
          countryCode = 'US';
        } else if (locale.includes('GB') || locale.includes('en-GB')) {
          countryCode = 'UK';
        } else if (locale.includes('IN') || locale.includes('en-IN') || locale.includes('hi-IN')) {
          countryCode = 'India';
        } else if (locale.includes('CA') || locale.includes('en-CA')) {
          countryCode = 'Canada';
        } else if (locale.includes('AU') || locale.includes('en-AU')) {
          countryCode = 'Australia';
        }
      } catch (error) {
        // Default to India if locale detection fails
        countryCode = 'India';
      }

      // Try to get location for more accurate country detection
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status === 'granted') {
          const location = await Location.getCurrentPositionAsync({});
          // Reverse geocoding would be needed for exact country, but for now use locale
        }
      } catch (error) {
        console.log('Location permission denied, using locale');
      }

      const resource = getEmergencyResources(countryCode);
      
      if (resource.phone && resource.phone !== 'Visit website for local numbers') {
        const formattedPhone = formatPhoneNumber(resource.phone);
        Alert.alert(
          'Call Emergency Hotline?',
          `Call ${resource.name} at ${resource.phone}?`,
          [
            {
              text: 'Call Now',
              onPress: async () => {
                try {
                  const phoneUrl = `tel:${formattedPhone}`;
                  const canOpen = await Linking.canOpenURL(phoneUrl);
                  if (canOpen) {
                    await Linking.openURL(phoneUrl);
                  } else {
                    Alert.alert('Error', 'Unable to make phone calls on this device.');
                  }
                } catch (error) {
                  console.error('Error calling:', error);
                  Alert.alert('Error', 'Failed to initiate call. Please dial manually: ' + resource.phone);
                }
              },
              style: 'default',
            },
            {
              text: 'Choose Country',
              onPress: () => {
                showCountrySelector();
              },
            },
            { text: 'Cancel', style: 'cancel' },
          ]
        );
      } else {
        showCountrySelector();
      }
    } catch (error) {
      console.error('Error in panic button:', error);
      showCountrySelector();
    }
  };

  const showCountrySelector = () => {
    const countries = [
      { code: 'India', name: 'India', phone: '91-9820466726', formatted: '919820466726' },
      { code: 'US', name: 'United States', phone: '988', formatted: '988' },
      { code: 'UK', name: 'United Kingdom', phone: '116 123', formatted: '116123' },
      { code: 'Canada', name: 'Canada', phone: '1-833-456-4566', formatted: '18334564566' },
      { code: 'Australia', name: 'Australia', phone: '13 11 14', formatted: '131114' },
    ];

    Alert.alert(
      'Select Your Country',
      'Choose your country to call the appropriate crisis hotline:',
      [
        ...countries.map(country => ({
          text: `${country.name} (${country.phone})`,
          onPress: async () => {
            try {
              const phoneUrl = `tel:${country.formatted}`;
              const canOpen = await Linking.canOpenURL(phoneUrl);
              if (canOpen) {
                await Linking.openURL(phoneUrl);
              } else {
                Alert.alert('Error', 'Unable to make phone calls on this device.');
              }
            } catch (error) {
              console.error('Error calling:', error);
              Alert.alert('Error', `Failed to initiate call. Please dial manually: ${country.phone}`);
            }
          },
        })),
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const handleBoxBreathing = () => {
    setActiveTool('breathing');
  };

  const handleGrounding = () => {
    setActiveTool('grounding');
  };

  const handlePMR = () => {
    setActiveTool('pmr');
  };

  const handleAffirmations = () => {
    setActiveTool('affirmations');
  };

  const handleGratitude = () => {
    router.push('/(tabs)/explore');
    // Could also open a modal or navigate to gratitude section
  };

  const handleReframing = () => {
    setActiveTool('reframing');
  };

  const handleJournaling = () => {
    setActiveTool('journaling');
  };

  const handleCheckIn = () => {
    setActiveTool('checkin');
  };

  const handleProgress = () => {
    router.push('/(tabs)/explore');
  };

  const handleSoundPlay = (soundId) => {
    setPlayingSound(soundId);
  };

  const handleSoundStop = () => {
    setPlayingSound(null);
  };

  const filteredSounds = relaxationSounds.filter(sound =>
    sound.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    sound.category.toLowerCase().includes(searchQuery.toLowerCase())
  );

  if (activeTool === 'breathing') {
    return (
      <View style={styles.fullScreenContainer}>
        <View style={styles.headerOverlay}>
          <TouchableOpacity onPress={() => setActiveTool(null)} style={styles.backButtonOverlay}>
            <MaterialIcons name="arrow-back-ios" size={24} color="#111418" />
          </TouchableOpacity>
        </View>
        <BreathingExercise mood="calm" onClose={() => setActiveTool(null)} />
      </View>
    );
  }

  if (activeTool === 'grounding') {
    return (
      <GroundingTechnique onComplete={() => setActiveTool(null)} />
    );
  }

  if (activeTool === 'pmr') {
    return (
      <ProgressiveMuscleRelaxation onComplete={() => setActiveTool(null)} />
    );
  }

  if (activeTool === 'affirmations') {
    return (
      <Affirmations onComplete={() => setActiveTool(null)} />
    );
  }

  if (activeTool === 'reframing') {
    return (
      <ReframingExercise onComplete={() => setActiveTool(null)} />
    );
  }

  const handleJournalSubmit = async (text, isVoice) => {
    try {
      // Analyze and save the entry
      const pastEntries = await getEntries(10);
      const result = await analyzeEntry(text, pastEntries);
      
      await saveEntry({
        text,
        mood: result.mood,
        confidence: result.confidence,
        intensity: result.intensity,
        reflection: result.reflection,
        timestamp: result.timestamp,
        isVoice,
      });
      
      Alert.alert('Entry Saved', 'Your journal entry has been saved.');
      setActiveTool(null);
    } catch (error) {
      console.error('Error saving journal entry:', error);
      Alert.alert('Error', 'Failed to save entry. Please try again.');
    }
  };

  if (activeTool === 'journaling') {
    return (
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setActiveTool(null)} style={styles.backButton}>
            <MaterialIcons name="arrow-back-ios" size={24} color="#111418" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Journal Entry</Text>
          <View style={{ width: 40 }} />
        </View>
        <ScrollView style={styles.content} contentContainerStyle={{ padding: 20 }}>
          <InputCard onSubmit={handleJournalSubmit} />
        </ScrollView>
      </View>
    );
  }

  if (activeTool === 'checkin') {
    return (
      <CheckIn onBack={() => setActiveTool(null)} />
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.stickyHeader}>
        <View style={styles.headerTop}>
          <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
            <MaterialIcons name="arrow-back-ios-new" size={24} color="#111418" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Coping Tools</Text>
          <View style={{ width: 40 }} />
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchWrapper}>
          <MaterialIcons name="search" size={20} color="#6b7280" style={styles.searchIcon} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search exercises, sounds..."
            placeholderTextColor="#6b7280"
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
      </View>

      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Quick Relief */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Relief</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.horizontalScroll}>
            {/* Panic Button */}
            <TouchableOpacity style={styles.quickReliefCard} onPress={handlePanicButton} activeOpacity={0.8}>
              <View style={styles.quickReliefImageContainer}>
                <Image
                  source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuALE5GlxzGcYZ0gUypxYtPxOy67EXMerf-eQxk8fzhUg494p3wU4Ab1sQkJgBL5xS4o4DBPDffCNq7Swh4Vei0uA4Qo4CL2Iub4Iot0OT03Iy65CQD_v649PJHnrUmlPBVjXDR-gFopATIfkT9IPt41jaV6NDCB-BWA3waCYoC0DMVNysd-YXZjhvCq06Gt-L5tjraDc4sFZM8clS7ksejV1Xe-4bscWDZcThJP0gnOzr3LecKi1CBNO2nVgCnsx0lqX_973Bbp8kpS' }}
                  style={styles.quickReliefImage}
                />
                <View style={styles.quickReliefOverlay}>
                  <View style={styles.panicButtonIcon}>
                    <MaterialIcons name="emergency" size={32} color="#ffffff" />
                  </View>
                </View>
              </View>
              <View style={styles.quickReliefText}>
                <Text style={styles.quickReliefTitle}>Panic Button</Text>
                <Text style={styles.quickReliefSubtitle}>Immediate help</Text>
              </View>
            </TouchableOpacity>

            {/* Box Breathing */}
            <TouchableOpacity style={styles.quickReliefCard} onPress={handleBoxBreathing} activeOpacity={0.8}>
              <View style={styles.quickReliefImageContainer}>
                <Image
                  source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDFU9xpQdpbYNGlcGHnZde44Q5S_jLBC-tJGb7fSOpcpK-rIYgi4RylS0HPljgQgookrPGGmQ_mbtpJb9veFrgf2uhAE58YP0FTrXKTpmVLF4ZilWHU4TtKTmG1gElCX8eb8YCgXdoileSJKJCClSkZ5GPhwrjPZrBFBo_-s7DrmmtQHVb7R0OWKC-_UvDEMW-CEjUipjnikUYVck-0vxq4rfBN8raTo697KXE5VbcMLrOBH-NYORGm5ctKMSdtOGT7dZnni_NkolcS' }}
                  style={styles.quickReliefImage}
                />
                <View style={styles.quickReliefOverlay}>
                  <View style={styles.breathingIcon}>
                    <MaterialIcons name="air" size={32} color="#ffffff" />
                  </View>
                </View>
              </View>
              <View style={styles.quickReliefText}>
                <Text style={styles.quickReliefTitle}>Box Breathing</Text>
                <Text style={styles.quickReliefSubtitle}>4-4-4-4 Rhythm</Text>
              </View>
            </TouchableOpacity>

            {/* 5-4-3-2-1 Grounding */}
            <TouchableOpacity style={styles.quickReliefCard} onPress={handleGrounding} activeOpacity={0.8}>
              <View style={styles.quickReliefImageContainer}>
                <Image
                  source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAD_HE1dR66qyie5bNKNDiVS5eS8Gin1DhdYsR4GYU1tKxv2OAgXqQCjQuJDWCGHYPCdG7ezpGEnG0r_7gr1Rm_8EzxYxA82feh5LEVDssRI_qYKzSazP7djJ862fdTB4kcdn3OVf7xMB1Tr-aA14aTBArsRy3yHeL3ssarm-oVh3TW3SkfQdgN_CeAMeN23JGc7Hby6S7UakmEj-LkKwjsZTnqVu15KrTF9o3LWEplwcHGPaPbxVWiEJqaWCi7UXF9AYrZlNRz7Th9' }}
                  style={styles.quickReliefImage}
                />
                <View style={styles.quickReliefOverlay}>
                  <View style={styles.groundingIcon}>
                    <MaterialIcons name="touch-app" size={32} color="#ffffff" />
                  </View>
                </View>
              </View>
              <View style={styles.quickReliefText}>
                <Text style={styles.quickReliefTitle}>5-4-3-2-1</Text>
                <Text style={styles.quickReliefSubtitle}>Grounding tech</Text>
              </View>
            </TouchableOpacity>

            {/* Progressive Muscle Relaxation */}
            <TouchableOpacity style={styles.quickReliefCard} onPress={handlePMR} activeOpacity={0.8}>
              <View style={styles.quickReliefImageContainer}>
                <Image
                  source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB36ZX4PDCR8sD4KaARIIcJtmTZmt3KbhkobpkbA0YnF_xX9f-dj2Zo9pLkGzy8fpgNfyViv6fhZW_wcovZfUoGxaVCAa5gneiJnpaCcvXBnY20XWhmptXimQClDU0plFr51l5kvRFXzcVmzti3lyMhcOMctZ_yDaOabiw2ZtBRSAGh93ba8fUEuxbstYyf1taGzokiwxQ82mLG9491_Klxn_aQrmRwIiqrRzBtU4pdZnpqYOrcuP6yzkKRfVwy2_VQ9utK0vmBiCZE' }}
                  style={styles.quickReliefImage}
                />
                <View style={styles.quickReliefOverlay}>
                  <View style={styles.groundingIcon}>
                    <MaterialIcons name="fitness-center" size={32} color="#ffffff" />
                  </View>
                </View>
              </View>
              <View style={styles.quickReliefText}>
                <Text style={styles.quickReliefTitle}>PMR</Text>
                <Text style={styles.quickReliefSubtitle}>Muscle relaxation</Text>
              </View>
            </TouchableOpacity>

            {/* Affirmations */}
            <TouchableOpacity style={styles.quickReliefCard} onPress={handleAffirmations} activeOpacity={0.8}>
              <View style={styles.quickReliefImageContainer}>
                <Image
                  source={{ uri: 'https://lh3.googleusercontent.com/aida-public/AB6AXuCBfA1z_xEHdPFtT43b3hgM1vjtlbNgaVe7S5hQGxWxyNpzqNkBf5eLiwuQPk8EqzGheZzM2ngHa1-yjGCdBqFn_ePO8AlmM3mcq_u7pR8UrITJDVnw28IO98KPWz93-5m3ifCqiRcuCyiYZ98HQ9AG7a2xZrd-ZPpMlCh0w10rAfhwsm50X5PbzjH9Ue4pBpFB4JxuKXhFjydfZsk1T-9KvmRTT4BJ1BHfsUjAvM4Bkd-UDAF9yLkrBhnPVFgm-3SsQZvwd-60nEIv' }}
                  style={styles.quickReliefImage}
                />
                <View style={styles.quickReliefOverlay}>
                  <View style={styles.groundingIcon}>
                    <MaterialIcons name="format-quote" size={32} color="#ffffff" />
                  </View>
                </View>
              </View>
              <View style={styles.quickReliefText}>
                <Text style={styles.quickReliefTitle}>Affirmations</Text>
                <Text style={styles.quickReliefSubtitle}>Positive statements</Text>
              </View>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Build Resilience */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Build Resilience</Text>
          <View style={styles.resilienceGrid}>
            <TouchableOpacity style={styles.resilienceCard} onPress={handleGratitude} activeOpacity={0.7}>
              <View style={[styles.resilienceIcon, { backgroundColor: 'rgba(19, 127, 236, 0.1)' }]}>
                <MaterialIcons name="favorite" size={24} color="#137fec" />
              </View>
              <View style={styles.resilienceContent}>
                <Text style={styles.resilienceTitle}>Gratitude Jar</Text>
                <Text style={styles.resilienceDescription}>Log 3 good things from today</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.resilienceCard} onPress={handleReframing} activeOpacity={0.7}>
              <View style={[styles.resilienceIcon, { backgroundColor: 'rgba(249, 115, 22, 0.1)' }]}>
                <MaterialIcons name="psychology" size={24} color="#f97316" />
              </View>
              <View style={styles.resilienceContent}>
                <Text style={styles.resilienceTitle}>Reframing</Text>
                <Text style={styles.resilienceDescription}>Challenge negative thoughts</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.resilienceCard} onPress={handleProgress} activeOpacity={0.7}>
              <View style={[styles.resilienceIcon, { backgroundColor: 'rgba(147, 51, 234, 0.1)' }]}>
                <MaterialIcons name="insights" size={24} color="#9333ea" />
              </View>
              <View style={styles.resilienceContent}>
                <Text style={styles.resilienceTitle}>Progress</Text>
                <Text style={styles.resilienceDescription}>View your mood trends</Text>
              </View>
            </TouchableOpacity>

            <TouchableOpacity style={styles.resilienceCard} onPress={handleCheckIn} activeOpacity={0.7}>
              <View style={[styles.resilienceIcon, { backgroundColor: 'rgba(20, 184, 166, 0.1)' }]}>
                <MaterialIcons name="check-circle" size={24} color="#14b8a6" />
              </View>
              <View style={styles.resilienceContent}>
                <Text style={styles.resilienceTitle}>Check-in</Text>
                <Text style={styles.resilienceDescription}>Track your mood</Text>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* Relaxation Sounds */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Relaxation Sounds</Text>
          <View style={styles.soundsList}>
            {filteredSounds.map((sound) => (
              <View key={sound.id} style={styles.soundCard}>
                <Image source={{ uri: sound.imageUrl }} style={styles.soundImage} />
                <View style={styles.soundContent}>
                  <Text style={styles.soundTitle}>{sound.title}</Text>
                  <Text style={styles.soundCategory}>{sound.category} • {sound.duration}</Text>
                </View>
                <SoundPlayer
                  soundId={sound.id}
                  soundUrl={sound.soundUrl}
                  isPlaying={playingSound === sound.id}
                  onPlay={() => handleSoundPlay(sound.id)}
                  onStop={handleSoundStop}
                />
              </View>
            ))}
          </View>
        </View>

        <View style={{ height: 24 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f6f7f8',
  },
  stickyHeader: {
    backgroundColor: '#f6f7f8',
    paddingTop: 48,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'transparent',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
  },
  backButton: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: '#111418',
    flex: 1,
    textAlign: 'center',
    paddingRight: 48,
  },
  searchContainer: {
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  searchWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    height: 48,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  searchIcon: {
    marginLeft: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#111418',
    paddingLeft: 8,
    paddingRight: 16,
  },
  scrollView: {
    flex: 1,
  },
  section: {
    marginTop: 16,
  },
  sectionTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: '#111418',
    paddingHorizontal: 16,
    marginBottom: 12,
    paddingTop: 16,
  },
  horizontalScroll: {
    paddingLeft: 16,
    paddingRight: 16,
  },
  quickReliefCard: {
    width: 160,
    marginRight: 16,
  },
  quickReliefImageContainer: {
    width: '100%',
    aspectRatio: 4 / 3,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#ffffff',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  quickReliefImage: {
    width: '100%',
    height: '100%',
  },
  quickReliefOverlay: {
    position: 'absolute',
    inset: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  panicButtonIcon: {
    backgroundColor: 'rgba(239, 68, 68, 0.9)',
    padding: 12,
    borderRadius: 9999,
  },
  breathingIcon: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 9999,
  },
  groundingIcon: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    padding: 8,
    borderRadius: 9999,
  },
  quickReliefText: {
    marginTop: 12,
  },
  quickReliefTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111418',
    marginBottom: 4,
  },
  quickReliefSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  resilienceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    gap: 16,
  },
  resilienceCard: {
    width: (width - 48) / 2,
    backgroundColor: '#ffffff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    gap: 12,
  },
  resilienceIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  resilienceContent: {
    gap: 4,
  },
  resilienceTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111418',
  },
  resilienceDescription: {
    fontSize: 12,
    color: '#6b7280',
    lineHeight: 16,
  },
  soundsList: {
    paddingHorizontal: 16,
    gap: 12,
  },
  soundCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    gap: 16,
  },
  soundImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  soundContent: {
    flex: 1,
  },
  soundTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#111418',
    marginBottom: 4,
  },
  soundCategory: {
    fontSize: 14,
    color: '#6b7280',
  },
  content: {
    flex: 1,
  },
  fullScreenContainer: {
    flex: 1,
    position: 'relative',
  },
  headerOverlay: {
    position: 'absolute',
    top: 48,
    left: 0,
    right: 0,
    zIndex: 10,
    paddingHorizontal: 16,
  },
  backButtonOverlay: {
    width: 48,
    height: 48,
    justifyContent: 'center',
    alignItems: 'flex-start',
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: 24,
    paddingLeft: 12,
  },
});

