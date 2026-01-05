import { MaterialIcons } from '@expo/vector-icons';
import { Audio } from 'expo-av';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, TouchableOpacity } from 'react-native';

export default function SoundPlayer({ soundId, soundUrl, isPlaying, onPlay, onStop }) {
  const [sound, setSound] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    return () => {
      if (sound) {
        sound.unloadAsync();
      }
    };
  }, [sound]);

  useEffect(() => {
    if (!isPlaying && sound) {
      stopSound();
    }
  }, [isPlaying]);

  const playSound = async () => {
    try {
      setLoading(true);
      
      // Request audio permissions
      await Audio.requestPermissionsAsync();
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
      });

      if (soundUrl) {
        // Load and play the sound from URL
        try {
          const { sound: newSound } = await Audio.Sound.createAsync(
            { uri: soundUrl },
            { shouldPlay: true, isLooping: true }
          );
          setSound(newSound);
          onPlay();
          setLoading(false);
          return;
        } catch (urlError) {
          console.log('Failed to load from URL, using generated sound:', urlError);
        }
      }
      
      // Generate sound programmatically based on soundId
      await generateSound(soundId);
      onPlay();
      setLoading(false);
      
    } catch (error) {
      console.error('Error playing sound:', error);
      setLoading(false);
    }
  };

  const generateSound = async (soundId) => {
    try {
      if (typeof window !== 'undefined' && window.AudioContext) {
        // Web: Use Web Audio API
        const audioContext = new (window.AudioContext || window.webkitAudioContext)();
        const oscillator = audioContext.createOscillator();
        const gainNode = audioContext.createGain();
        const filter = audioContext.createBiquadFilter();
        
        oscillator.connect(filter);
        filter.connect(gainNode);
        gainNode.connect(audioContext.destination);
        
        // Different sounds based on ID
        if (soundId === 'rain') {
          // Gentle rain - low frequency noise
          oscillator.type = 'sawtooth';
          oscillator.frequency.value = 100;
          filter.type = 'lowpass';
          filter.frequency.value = 500;
          gainNode.gain.value = 0.15;
        } else if (soundId === 'white-noise') {
          // White noise - random noise
          const bufferSize = 4096;
          const buffer = audioContext.createBuffer(1, bufferSize, audioContext.sampleRate);
          const data = buffer.getChannelData(0);
          for (let i = 0; i < bufferSize; i++) {
            data[i] = Math.random() * 2 - 1;
          }
          const whiteNoise = audioContext.createBufferSource();
          whiteNoise.buffer = buffer;
          whiteNoise.loop = true;
          const noiseGain = audioContext.createGain();
          noiseGain.gain.value = 0.1;
          whiteNoise.connect(noiseGain);
          noiseGain.connect(audioContext.destination);
          whiteNoise.start();
          setSound({ stop: () => whiteNoise.stop(), unloadAsync: () => whiteNoise.stop() });
          return;
        } else if (soundId === 'forest') {
          // Forest ambience - multiple low frequencies
          oscillator.type = 'sine';
          oscillator.frequency.value = 150;
          filter.type = 'lowpass';
          filter.frequency.value = 800;
          gainNode.gain.value = 0.12;
        }
        
        oscillator.start();
        setSound({ stop: () => oscillator.stop(), unloadAsync: () => oscillator.stop() });
      } else {
        // Mobile: Use expo-av to generate a simple tone
        // For now, just mark as playing
        onPlay();
      }
    } catch (error) {
      console.error('Error generating sound:', error);
      onPlay(); // Still show as playing for UI
    }
  };

  const stopSound = async () => {
    try {
      if (sound) {
        // Check if it's an expo-av Sound object or Web Audio API object
        if (sound.stopAsync && sound.unloadAsync) {
          // expo-av Sound object
          await sound.stopAsync();
          await sound.unloadAsync();
        } else if (sound.stop) {
          // Web Audio API object (oscillator or buffer source)
          sound.stop();
        }
        setSound(null);
      }
      onStop();
    } catch (error) {
      console.error('Error stopping sound:', error);
      onStop();
    }
  };

  const handleToggle = () => {
    if (isPlaying) {
      stopSound();
    } else {
      playSound();
    }
  };

  return (
    <TouchableOpacity
      style={[styles.playButton, isPlaying && styles.playButtonActive]}
      onPress={handleToggle}
      disabled={loading}
    >
      {loading ? (
        <ActivityIndicator size="small" color="#137fec" />
      ) : isPlaying ? (
        <MaterialIcons name="pause" size={20} color="#137fec" />
      ) : (
        <MaterialIcons name="play-arrow" size={20} color="#137fec" />
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  playButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(19, 127, 236, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  playButtonActive: {
    backgroundColor: 'rgba(19, 127, 236, 0.2)',
  },
});

