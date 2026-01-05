import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';

const { width } = Dimensions.get('window');
const isTablet = width >= 768;

export default function IntensityBar({ mood, intensity }) {
  // Ensure intensity is valid (0-100)
  const validIntensity = Math.max(0, Math.min(100, intensity || 0));
  const widthPercentage = Math.max(0, validIntensity);
  
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>Intensity</Text>
        <Text style={styles.intensityValue}>{Math.round(validIntensity)}%</Text>
      </View>
      
      <View style={styles.barContainer}>
        <View 
          style={[
            styles.barFill, 
            { 
              width: `${widthPercentage}%`,
            }
          ]} 
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: 6,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  label: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4c739a',
  },
  intensityValue: {
    fontSize: 12,
    fontWeight: '500',
    color: '#4c739a',
  },
  barContainer: {
    height: 8,
    backgroundColor: '#f1f5f9',
    borderRadius: 4,
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#137fec',
    borderRadius: 4,
  },
});
