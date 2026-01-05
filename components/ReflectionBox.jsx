import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';

export default function ReflectionBox({ reflection, mood }) {
  // Extract words that should be bold (like "can" in the example)
  const formatReflection = (text) => {
    // Simple formatting - make words in **bold** actually bold
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return (
      <Text>
        {parts.map((part, index) => {
          if (part.startsWith('**') && part.endsWith('**')) {
            return (
              <Text key={index} style={styles.boldText}>
                {part.replace(/\*\*/g, '')}
              </Text>
            );
          }
          return <Text key={index}>{part}</Text>;
        })}
      </Text>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.iconContainer}>
        <LinearGradient
          colors={['#137fec', '#60a5fa']}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.iconGradient}
        >
          <Text style={styles.iconText}>🤖</Text>
        </LinearGradient>
      </View>
      <View style={styles.textContainer}>
        {formatReflection(reflection)}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'relative',
    borderRadius: 12,
    padding: 16,
    paddingTop: 20,
    paddingLeft: 20,
    backgroundColor: 'rgba(19, 127, 236, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(19, 127, 236, 0.1)',
  },
  iconContainer: {
    position: 'absolute',
    top: -10,
    left: -8,
  },
  iconGradient: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  iconText: {
    fontSize: 16,
    color: '#ffffff',
  },
  textContainer: {
    paddingLeft: 8,
    paddingTop: 4,
  },
  reflection: {
    fontSize: 14,
    color: '#0d141b',
    lineHeight: 22,
  },
  boldText: {
    fontWeight: '700',
    color: '#137fec',
  },
});
