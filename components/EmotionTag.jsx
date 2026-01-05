import React from 'react';
import { Dimensions, StyleSheet, Text, View } from 'react-native';

const { width } = Dimensions.get('window');
const isTablet = width >= 768;

export default function EmotionTag({ mood, confidence, showEmoji = true }) {
  return (
    <View style={styles.container}>
      <View style={styles.dot} />
      <Text style={styles.text}>
        {mood.charAt(0).toUpperCase() + mood.slice(1)}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 9999,
    backgroundColor: 'rgba(19, 127, 236, 0.1)',
    borderWidth: 1,
    borderColor: 'rgba(19, 127, 236, 0.2)',
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#137fec',
  },
  text: {
    fontSize: 12,
    fontWeight: '700',
    color: '#137fec',
    textTransform: 'capitalize',
  },
});
