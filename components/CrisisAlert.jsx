import React from 'react';
import { Alert, Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { getAllEmergencyResources, getEmergencyResources } from '../services/crisisDetection';

export default function CrisisAlert({ crisis, onDismiss }) {
  if (!crisis || !crisis.isCrisis) return null;

  const callHotline = (phone) => {
    if (phone && phone !== 'Visit website for local numbers') {
      Linking.openURL(`tel:${phone}`);
    } else {
      Alert.alert('Information', 'Please visit the website for phone numbers in your country.');
    }
  };

  const openWebsite = (url) => {
    Linking.openURL(url);
  };

  const resources = getAllEmergencyResources();

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <View style={styles.iconBackground}>
          <Text style={styles.icon}>⚠️</Text>
        </View>
      </View>
      <View style={styles.content}>
        <Text style={styles.title}>We're here for you</Text>
        <Text style={styles.message}>
          It looks like you might be going through a hard time. Immediate support is available.
        </Text>
        <TouchableOpacity style={styles.supportButton} onPress={() => {
          // Get Indian resources first
          const indiaResource = getEmergencyResources('India');
          if (indiaResource && indiaResource.phone && indiaResource.phone !== 'Visit website for local numbers') {
            const formattedPhone = indiaResource.phone.replace(/[^\d+]/g, '');
            Linking.openURL(`tel:${formattedPhone}`);
          } else {
            const resources = getAllEmergencyResources();
            if (resources.length > 0 && resources[0].phone) {
              const formattedPhone = resources[0].phone.replace(/[^\d+]/g, '');
              Linking.openURL(`tel:${formattedPhone}`);
            }
          }
        }}>
          <Text style={styles.supportButtonIcon}>📞</Text>
          <Text style={styles.supportButtonText}>Get Immediate Support</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#fef2f2',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: '#fecaca',
    gap: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  iconContainer: {
    alignItems: 'flex-start',
  },
  iconBackground: {
    backgroundColor: '#fee2e2',
    padding: 8,
    borderRadius: 20,
  },
  icon: {
    fontSize: 20,
    color: '#dc2626',
  },
  content: {
    flex: 1,
    gap: 12,
  },
  title: {
    fontSize: 14,
    fontWeight: '700',
    color: '#991b1b',
    marginBottom: 4,
  },
  message: {
    fontSize: 12,
    color: '#7f1d1d',
    lineHeight: 18,
    marginBottom: 12,
  },
  supportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: '#dc2626',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    width: '100%',
  },
  supportButtonIcon: {
    fontSize: 16,
    color: '#ffffff',
  },
  supportButtonText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#ffffff',
  },
  urgentNote: {
    backgroundColor: '#ffffff',
    padding: 12,
    borderRadius: 12,
    marginBottom: 16,
    borderLeftWidth: 4,
    borderLeftColor: '#dc2626',
  },
  urgentText: {
    fontSize: 14,
    color: '#1f2937',
    fontWeight: '500',
  },
  resourcesTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: '#7f1d1d',
    marginBottom: 12,
  },
  resourcesList: {
    maxHeight: 200,
  },
  resourceCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  resourceCountry: {
    fontSize: 10,
    fontWeight: '700',
    color: '#6b7280',
    marginBottom: 2,
  },
  resourceName: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
  },
  contactButton: {
    backgroundColor: '#dc2626',
    padding: 12,
    borderRadius: 8,
    marginBottom: 6,
  },
  contactButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '700',
    textAlign: 'center',
  },
  textOption: {
    fontSize: 12,
    color: '#6b7280',
    marginBottom: 6,
  },
  websiteButton: {
    borderWidth: 1,
    borderColor: '#dc2626',
    padding: 8,
    borderRadius: 8,
  },
  websiteButtonText: {
    color: '#dc2626',
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#fca5a5',
  },
  footerText: {
    fontSize: 14,
    color: '#7f1d1d',
    textAlign: 'center',
    fontWeight: '600',
    marginBottom: 12,
  },
  dismissButton: {
    backgroundColor: '#6b7280',
    padding: 12,
    borderRadius: 8,
  },
  dismissButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
  },
});
