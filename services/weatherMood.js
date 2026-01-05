/**
 * Weather-Mood Correlation Service
 * Track weather patterns and correlate with mood
 */

import * as Location from 'expo-location';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getEntries } from './db';

const WEATHER_CACHE_KEY = '@weather_cache';
const WEATHER_HISTORY_KEY = '@weather_history';

// Free weather API (OpenWeatherMap requires API key, using mock for now)
export const getCurrentWeather = async () => {
  try {
    // Request location permission
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      return null;
    }

    // Get current location
    const location = await Location.getCurrentPositionAsync({});
    const { latitude, longitude } = location.coords;

    // In production, use: https://api.openweathermap.org/data/2.5/weather
    // For now, return mock data based on time/location
    const weather = generateMockWeather(latitude, longitude);
    
    // Cache weather data
    await cacheWeather(weather);
    
    return weather;
  } catch (error) {
    console.error('Error getting weather:', error);
    return getCachedWeather();
  }
};

const generateMockWeather = (lat, lon) => {
  const hour = new Date().getHours();
  const conditions = ['sunny', 'cloudy', 'rainy', 'partly-cloudy'];
  const condition = conditions[Math.floor(Math.random() * conditions.length)];
  
  // Simulate temperature based on time of day
  const baseTemp = 20;
  const tempVariation = Math.sin((hour - 6) / 12 * Math.PI) * 10;
  const temperature = Math.round(baseTemp + tempVariation);
  
  return {
    condition,
    temperature,
    humidity: Math.round(40 + Math.random() * 40),
    windSpeed: Math.round(Math.random() * 20),
    timestamp: new Date().toISOString(),
    location: { lat, lon },
  };
};

const cacheWeather = async (weather) => {
  try {
    await AsyncStorage.setItem(WEATHER_CACHE_KEY, JSON.stringify(weather));
    
    // Add to history
    const history = await getWeatherHistory();
    history.unshift(weather);
    await AsyncStorage.setItem(WEATHER_HISTORY_KEY, JSON.stringify(history.slice(0, 100)));
  } catch (error) {
    console.error('Error caching weather:', error);
  }
};

const getCachedWeather = async () => {
  try {
    const data = await AsyncStorage.getItem(WEATHER_CACHE_KEY);
    return data ? JSON.parse(data) : null;
  } catch (error) {
    return null;
  }
};

const getWeatherHistory = async () => {
  try {
    const data = await AsyncStorage.getItem(WEATHER_HISTORY_KEY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    return [];
  }
};

export const analyzeWeatherMoodCorrelation = async () => {
  try {
    const entries = await getEntries(60);
    const weatherHistory = await getWeatherHistory();
    
    if (entries.length < 5 || weatherHistory.length < 5) {
      return {
        hasData: false,
        message: 'Need more data to analyze weather-mood patterns',
      };
    }

    // Group moods by weather condition
    const weatherMoodMap = {};
    
    entries.forEach(entry => {
      // Find closest weather data by timestamp
      const entryTime = new Date(entry.created_at).getTime();
      const closestWeather = weatherHistory.reduce((closest, weather) => {
        const weatherTime = new Date(weather.timestamp).getTime();
        const closestTime = new Date(closest.timestamp).getTime();
        return Math.abs(weatherTime - entryTime) < Math.abs(closestTime - entryTime) 
          ? weather 
          : closest;
      });

      const condition = closestWeather.condition;
      if (!weatherMoodMap[condition]) {
        weatherMoodMap[condition] = [];
      }
      weatherMoodMap[condition].push(entry.mood);
    });

    // Calculate dominant mood per weather condition
    const correlations = Object.entries(weatherMoodMap).map(([condition, moods]) => {
      const moodCounts = {};
      moods.forEach(mood => {
        moodCounts[mood] = (moodCounts[mood] || 0) + 1;
      });
      
      const dominantMood = Object.entries(moodCounts)
        .sort((a, b) => b[1] - a[1])[0][0];
      
      return {
        condition,
        dominantMood,
        count: moods.length,
        percentage: Math.round((moodCounts[dominantMood] / moods.length) * 100),
      };
    });

    return {
      hasData: true,
      correlations,
      insight: generateWeatherInsight(correlations),
    };
  } catch (error) {
    console.error('Error analyzing weather-mood correlation:', error);
    return {
      hasData: false,
      message: 'Unable to analyze correlations',
    };
  }
};

const generateWeatherInsight = (correlations) => {
  const sunnyData = correlations.find(c => c.condition === 'sunny');
  const rainyData = correlations.find(c => c.condition === 'rainy');
  
  const insights = [];
  
  if (sunnyData && sunnyData.dominantMood === 'happy') {
    insights.push('☀️ Sunny weather tends to boost your mood!');
  }
  
  if (rainyData && rainyData.dominantMood === 'sad') {
    insights.push('🌧️ Rainy days seem to bring you down. Try indoor activities you enjoy!');
  } else if (rainyData && rainyData.dominantMood === 'calm') {
    insights.push('🌧️ You find peace in rainy weather. Embrace your cozy days!');
  }
  
  if (insights.length === 0) {
    insights.push('🌤️ Weather doesn\'t seem to strongly affect your mood - great emotional resilience!');
  }
  
  return insights;
};

export const getWeatherEmoji = (condition) => {
  const emojiMap = {
    sunny: '☀️',
    'partly-cloudy': '⛅',
    cloudy: '☁️',
    rainy: '🌧️',
    stormy: '⛈️',
    snowy: '❄️',
  };
  return emojiMap[condition] || '🌤️';
};
