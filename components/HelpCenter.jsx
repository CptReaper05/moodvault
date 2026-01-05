import { MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React from 'react';
import { Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function HelpCenter() {
  const router = useRouter();

  const helpSections = [
    {
      title: 'Getting Started',
      items: [
        {
          question: 'How do I start journaling?',
          answer: 'Simply tap the input field on the home screen and write about how you\'re feeling. Our AI will analyze your mood and provide personalized insights.',
        },
        {
          question: 'What are wellness goals?',
          answer: 'Wellness goals help us personalize your experience. Set them in your Profile to receive tailored recommendations.',
        },
      ],
    },
    {
      title: 'Features',
      items: [
        {
          question: 'How does mood tracking work?',
          answer: 'Our AI analyzes your journal entries to detect emotions, intensity, and patterns. This helps you understand your emotional journey over time.',
        },
        {
          question: 'What are coping tools?',
          answer: 'Coping tools include breathing exercises, grounding techniques, and relaxation sounds to help you manage stress and anxiety in the moment.',
        },
      ],
    },
    {
      title: 'Privacy & Security',
      items: [
        {
          question: 'Is my data private?',
          answer: 'Yes! Your journal entries are stored locally on your device. We use on-device AI processing, so your thoughts never leave your device unless you choose to sync.',
        },
        {
          question: 'Can I delete my data?',
          answer: 'Yes, you can delete individual entries or your entire account. All data is permanently removed when you delete your account.',
        },
      ],
    },
    {
      title: 'Troubleshooting',
      items: [
        {
          question: 'The app is not syncing',
          answer: 'Make sure you\'re logged in and have an internet connection. Syncing happens automatically in the background.',
        },
        {
          question: 'I forgot my password',
          answer: 'Use the "Forgot Password" option on the login screen to reset your password via email.',
        },
      ],
    },
  ];

  const contactOptions = [
    {
      title: 'Email Support',
      icon: 'email',
      action: () => Linking.openURL('mailto:support@pockettherapist.app?subject=Help Request'),
    },
    {
      title: 'Visit Our Website',
      icon: 'language',
      action: () => Linking.openURL('https://pockettherapist.app'),
    },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backButton}>
          <MaterialIcons name="arrow-back" size={24} color="#111418" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Help Center</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {helpSections.map((section, sectionIndex) => (
          <View key={sectionIndex} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            {section.items.map((item, itemIndex) => (
              <View key={itemIndex} style={styles.faqItem}>
                <Text style={styles.question}>{item.question}</Text>
                <Text style={styles.answer}>{item.answer}</Text>
              </View>
            ))}
          </View>
        ))}

        {/* Contact Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Need More Help?</Text>
          {contactOptions.map((option, index) => (
            <TouchableOpacity
              key={index}
              style={styles.contactOption}
              onPress={option.action}
              activeOpacity={0.7}
            >
              <MaterialIcons name={option.icon} size={24} color="#137fec" />
              <Text style={styles.contactText}>{option.title}</Text>
              <MaterialIcons name="chevron-right" size={24} color="#94a3b8" />
            </TouchableOpacity>
          ))}
        </View>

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
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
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
  section: {
    paddingHorizontal: 20,
    paddingTop: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#111418',
    marginBottom: 16,
  },
  faqItem: {
    marginBottom: 20,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  question: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111418',
    marginBottom: 8,
  },
  answer: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
  },
  contactOption: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f6f7f8',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
  },
  contactText: {
    flex: 1,
    fontSize: 16,
    fontWeight: '500',
    color: '#111418',
    marginLeft: 12,
  },
});

