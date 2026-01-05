import { DarkTheme, ThemeProvider } from '@react-navigation/native';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { Platform, View } from 'react-native';
// Reanimated is now mocked on web via metro.config.js
import 'react-native-reanimated';

// Suppress worklets warnings on web and create global error handler
if (Platform.OS === 'web') {
  // Suppress console errors for worklets
  const originalError = console.error;
  console.error = (...args) => {
    if (args[0] && typeof args[0] === 'string' && args[0].includes('Worklets')) {
      return; // Suppress worklets errors on web
    }
    originalError.apply(console, args);
  };

  // Catch and suppress worklets runtime errors
  if (typeof window !== 'undefined') {
    const originalOnError = window.onerror;
    window.onerror = (message, source, lineno, colno, error) => {
      if (message && typeof message === 'string' && message.includes('Worklets')) {
        return true; // Suppress worklets errors
      }
      if (originalOnError) {
        return originalOnError(message, source, lineno, colno, error);
      }
      return false;
    };

    // Also catch unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      if (event.reason && event.reason.message && event.reason.message.includes('Worklets')) {
        event.preventDefault();
      }
    });
  }
}

import ErrorBoundary from '@/components/ErrorBoundary';
import Login from '@/components/Login';
import LogoSplash from '@/components/LogoSplash';
import NewOnboarding from '@/components/NewOnboarding';
import PremiumSplash from '@/components/PremiumSplash';
import Signup from '@/components/Signup';
import { migrateLocalDataToFirestore } from '../services/dataMigration';
import { initDatabase } from '../services/db';
import { isAuthenticated as checkAuth, onAuthStateChange } from '../services/firebaseAuth';
import { completeOnboarding, isOnboardingCompleted } from '../services/onboarding';

// Keep splash screen visible while loading
SplashScreen.preventAutoHideAsync();

export const unstable_settings = {
  anchor: '(tabs)',
};

export default function RootLayout() {
  const [showLogoSplash, setShowLogoSplash] = useState(true);
  const [showSplash, setShowSplash] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showLogin, setShowLogin] = useState(false);
  const [showSignup, setShowSignup] = useState(false);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    checkInitialState();
    
    // Listen for auth state changes (e.g., logout)
    const unsubscribe = onAuthStateChange(async (user) => {
      if (!user) {
        // User logged out
        const authenticated = await checkAuth();
        if (!authenticated) {
          setShowLogin(true);
          setShowSignup(false);
          setIsAuthenticated(false);
          setShowLogoSplash(false);
          setIsLoading(false);
        }
      } else {
        // User logged in
        const authenticated = await checkAuth();
        if (authenticated) {
          setShowLogin(false);
          setShowSignup(false);
          setShowLogoSplash(false);
          setIsAuthenticated(true);
          setIsLoading(false);
          // Trigger data migration on login (runs once per user)
          migrateLocalDataToFirestore().catch(console.error);
        }
      }
    });
    
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, []);

  // Debug logging removed for production

  const checkInitialState = async () => {
    try {
      // Initialize database first
      await initDatabase();
      
      const onboardingComplete = await isOnboardingCompleted();
      const authenticated = await checkAuth();

      await SplashScreen.hideAsync();

      // If already authenticated, skip splash and go straight to app
      if (authenticated) {
        setShowLogoSplash(false);
        setShowLogin(false);
        setShowSignup(false);
        setIsAuthenticated(true);
        setIsLoading(false);
        return;
      }

      // Wait for logo splash to finish (5 seconds) before proceeding
      // The LogoSplash component will call onFinish after 5 seconds
      setTimeout(() => {
        // Only show splash on first launch (when onboarding is not completed)
        if (!onboardingComplete) {
          setShowSplash(true);
        } else {
          setShowLogin(true);
          setShowSignup(false);
        }
        setIsLoading(false);
      }, 5000); // Wait for full 5 seconds
    } catch (error) {
      console.error('Error checking initial state:', error);
      setShowLogin(true);
      setShowSignup(false);
      setShowLogoSplash(false);
      setIsLoading(false);
    }
  };

  const handleOnboardingComplete = () => {
    completeOnboarding();
    setShowOnboarding(false);
    setShowLogin(true);
    setShowSignup(false);
  };

  const handleLoginSuccess = async () => {
    try {
      // Immediately hide login/signup screens
      setShowLogin(false);
      setShowSignup(false);
      setShowLogoSplash(false);
      
      // Use a small delay to ensure AsyncStorage is fully written
      await new Promise(resolve => setTimeout(resolve, 200));
      
      // Verify auth before setting
      const authenticated = await checkAuth();
      
      if (authenticated) {
        // Set authenticated state - this will trigger app to show
        setIsAuthenticated(true);
        setIsLoading(false);
      } else {
        setShowLogin(true);
        setIsLoading(false);
      }
    } catch (error) {
      console.error('Error in handleLoginSuccess:', error);
      setShowLogin(true);
      setIsLoading(false);
    }
  };

  const handleShowSignup = () => {
    setShowLogin(false);
    setShowSignup(true);
  };

  const handleShowLogin = () => {
    setShowSignup(false);
    setShowLogin(true);
  };

  const handleLogoSplashFinish = () => {
    setShowLogoSplash(false);
    setIsLoading(false);
  };

  const handleSplashFinish = () => {
    setShowSplash(false);
    setShowOnboarding(true);
  };

  // Show logo splash first - always show for 5 seconds (only on initial load)
  if (showLogoSplash && isLoading) {
    return <LogoSplash onFinish={handleLogoSplashFinish} />;
  }

  if (showSplash) {
    return <PremiumSplash onFinish={handleSplashFinish} />;
  }

  if (isLoading && !isAuthenticated) {
    return <LogoSplash onFinish={handleLogoSplashFinish} />;
  }

  if (showOnboarding) {
    return <NewOnboarding onComplete={handleOnboardingComplete} />;
  }

  if (!isAuthenticated) {
    if (showSignup) {
      return <Signup onSignupSuccess={handleLoginSuccess} onShowLogin={handleShowLogin} />;
    }
    if (showLogin) {
      return <Login onLoginSuccess={handleLoginSuccess} onShowSignup={handleShowSignup} />;
    }
    return null;
  }

  return (
    <ErrorBoundary>
      <ThemeProvider value={DarkTheme}>
        <View style={{ flex: 1, backgroundColor: '#000000' }}>
          <Stack screenOptions={{ contentStyle: { backgroundColor: '#000000' }, headerShown: false }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="personal-information" options={{ headerShown: false }} />
            <Stack.Screen name="wellness-goals" options={{ headerShown: false }} />
            <Stack.Screen name="help-center" options={{ headerShown: false }} />
            <Stack.Screen name="login" options={{ headerShown: false }} />
            <Stack.Screen name="signup" options={{ headerShown: false }} />
          </Stack>
          <StatusBar style="light" />
        </View>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

