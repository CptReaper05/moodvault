/**
 * Firebase Authentication Service
 * Handles user authentication with Firebase and JWT token management
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import { initializeApp } from 'firebase/app';
import {
    createUserWithEmailAndPassword,
    getAuth,
    GoogleAuthProvider,
    onAuthStateChanged,
    sendPasswordResetEmail,
    signInWithCredential,
    signInWithEmailAndPassword,
    signInWithPopup,
    signOut,
    updateProfile
} from 'firebase/auth';
import { Platform } from 'react-native';

// Complete web browser authentication for Expo
WebBrowser.maybeCompleteAuthSession();

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDnRhFrYtWy5RRjRSfE6vt1RIa2UtWPpDk",
  authDomain: "moodvault-234da.firebaseapp.com",
  projectId: "moodvault-234da",
  storageBucket: "moodvault-234da.firebasestorage.app",
  messagingSenderId: "640343183990",
  appId: "1:640343183990:web:6347e1e3e8b5742424c557",
  measurementId: "G-7Z0N4BSC9C"
};

// Google OAuth Web Client ID for mobile sign-in
// Get this from: Firebase Console > Authentication > Sign-in method > Google > Web client ID
// It should look like: "640343183990-xxxxxxxxxxxxx.apps.googleusercontent.com"
// TODO: Replace with your actual Web Client ID from Firebase Console
const GOOGLE_WEB_CLIENT_ID = '640343183990-2gehvto30svrcheb2trmhevjenplsc3h.apps.googleusercontent.com';

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);

// Initialize Firestore (exported for use in firestore.js)
export { app as firebaseApp };

// Initialize Analytics (web only)
let analytics = null;
if (Platform.OS === 'web' && typeof window !== 'undefined') {
  try {
    const { getAnalytics } = require('firebase/analytics');
    analytics = getAnalytics(app);
  } catch (error) {
    console.log('Analytics not available:', error);
  }
}

const TOKEN_KEY = '@auth_token';
const USER_KEY = '@user_data';

/**
 * Sign up a new user
 */
export const signUp = async (email, password, displayName) => {
  try {
    if (!auth) {
      return { success: false, error: 'Firebase is not initialized. Please check your configuration.' };
    }
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    
    // Update profile with display name
    if (displayName) {
      await updateProfile(userCredential.user, { displayName });
    }
    
    // Get ID token (JWT)
    const token = await userCredential.user.getIdToken();
    
    // Store signup date
    const signupDate = new Date().toISOString();
    
    // Store token and user data - ensure both complete
    await Promise.all([
      AsyncStorage.setItem(TOKEN_KEY, token),
      AsyncStorage.setItem(USER_KEY, JSON.stringify({
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: userCredential.user.displayName || displayName,
        signupDate: signupDate,
      }))
    ]);
    
    // Verify storage was successful
    const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
    if (!storedToken) {
      throw new Error('Failed to store authentication token');
    }
    
    return {
      success: true,
      user: {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: userCredential.user.displayName || displayName,
        signupDate: signupDate,
      },
      token,
    };
  } catch (error) {
    console.error('Sign up error:', error);
    return {
      success: false,
      error: getErrorMessage(error.code),
    };
  }
};

/**
 * Sign in an existing user
 */
export const signIn = async (email, password) => {
  try {
    if (!auth) {
      return { success: false, error: 'Firebase is not initialized. Please check your configuration.' };
    }
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    
    // Get ID token (JWT)
    const token = await userCredential.user.getIdToken();
    
    // Get existing user data to preserve signup date
    const existingUserData = await AsyncStorage.getItem(USER_KEY);
    const userData = existingUserData ? JSON.parse(existingUserData) : {};
    
    // Store token and user data - ensure both complete
    await Promise.all([
      AsyncStorage.setItem(TOKEN_KEY, token),
      AsyncStorage.setItem(USER_KEY, JSON.stringify({
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: userCredential.user.displayName,
        signupDate: userData.signupDate || new Date().toISOString(), // Preserve existing or set new
      }))
    ]);
    
    // Verify storage was successful
    const storedToken = await AsyncStorage.getItem(TOKEN_KEY);
    if (!storedToken) {
      throw new Error('Failed to store authentication token');
    }
    
    return {
      success: true,
      user: {
        uid: userCredential.user.uid,
        email: userCredential.user.email,
        displayName: userCredential.user.displayName,
      },
      token,
    };
  } catch (error) {
    console.error('Sign in error:', error);
    return {
      success: false,
      error: getErrorMessage(error.code),
    };
  }
};

/**
 * Sign out the current user
 */
export const signOutUser = async () => {
  try {
    if (!auth) {
      await AsyncStorage.removeItem(TOKEN_KEY);
      await AsyncStorage.removeItem(USER_KEY);
      return { success: true };
    }
    await signOut(auth);
    await AsyncStorage.removeItem(TOKEN_KEY);
    await AsyncStorage.removeItem(USER_KEY);
    return { success: true };
  } catch (error) {
    console.error('Sign out error:', error);
    return { success: false, error: error.message };
  }
};

/**
 * Get current user
 */
export const getCurrentUser = async () => {
  try {
    const userData = await AsyncStorage.getItem(USER_KEY);
    if (userData) {
      return JSON.parse(userData);
    }
    return null;
  } catch (error) {
    console.error('Get current user error:', error);
    return null;
  }
};

/**
 * Get current auth token
 */
export const getAuthToken = async () => {
  try {
    const token = await AsyncStorage.getItem(TOKEN_KEY);
    return token;
  } catch (error) {
    console.error('Get token error:', error);
    return null;
  }
};

/**
 * Check if user is authenticated
 */
export const isAuthenticated = async () => {
  try {
    const token = await getAuthToken();
    const user = await getCurrentUser();
    return !!(token && user);
  } catch (error) {
    return false;
  }
};

/**
 * Refresh auth token
 */
export const refreshToken = async () => {
  try {
    if (auth.currentUser) {
      const token = await auth.currentUser.getIdToken(true);
      await AsyncStorage.setItem(TOKEN_KEY, token);
      return token;
    }
    return null;
  } catch (error) {
    console.error('Refresh token error:', error);
    return null;
  }
};

/**
 * Sign in with Google
 */
export const signInWithGoogle = async () => {
  try {
    if (!auth) {
      return { success: false, error: 'Firebase is not initialized. Please check your configuration.' };
    }

    if (Platform.OS === 'web') {
      // Web: Use signInWithPopup
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;
      
      // Get ID token (JWT)
      const token = await user.getIdToken();
      
      // Get existing user data to preserve signup date
      const existingUserData = await AsyncStorage.getItem(USER_KEY);
      const userData = existingUserData ? JSON.parse(existingUserData) : {};
      
      // Store token and user data
      const signupDate = userData.signupDate || new Date().toISOString();
      await Promise.all([
        AsyncStorage.setItem(TOKEN_KEY, token),
        AsyncStorage.setItem(USER_KEY, JSON.stringify({
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          signupDate: signupDate,
        }))
      ]);
      
      return {
        success: true,
        user: {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName,
          signupDate: signupDate,
        },
        token,
      };
    } else {
      // Mobile (Android/iOS): Use Expo Auth Session with Google OAuth
      try {
        // Get the Web Client ID from the configuration
        const webClientId = GOOGLE_WEB_CLIENT_ID;
        
        // Check if client ID is configured
        if (webClientId.includes('xxxxxxxxxxxxx')) {
          return {
            success: false,
            error: 'Google sign-in is not configured. Please set GOOGLE_WEB_CLIENT_ID in firebaseAuth.js. See GOOGLE_SIGNIN_SETUP.md for instructions.',
          };
        }
        
        // Google OAuth discovery endpoints
        const discovery = {
          authorizationEndpoint: 'https://accounts.google.com/o/oauth2/v2/auth',
          tokenEndpoint: 'https://oauth2.googleapis.com/token',
          revocationEndpoint: 'https://oauth2.googleapis.com/revoke',
        };

        // Determine redirect URI based on build type
        // For standalone APK builds, use custom scheme
        // For Expo Go, use proxy
        const redirectUri = AuthSession.makeRedirectUri({
          scheme: 'moodvault',
          path: 'oauth',
          useProxy: false, // Don't use proxy for standalone builds
        });

        console.log('Google Sign-In - Redirect URI:', redirectUri);

        // Create auth request
        const request = new AuthSession.AuthRequest({
          clientId: webClientId,
          scopes: ['openid', 'profile', 'email'],
          responseType: AuthSession.ResponseType.IdToken,
          redirectUri: redirectUri,
          additionalParameters: {},
          usePKCE: false,
        });

        // Prompt for authentication
        // For standalone APK, don't use proxy
        const result = await request.promptAsync(discovery, {
          useProxy: false, // Disable proxy for standalone APK builds
        });

        if (result.type === 'success') {
          // Get the ID token from the result
          const { id_token } = result.params;
          
          if (!id_token) {
            return {
              success: false,
              error: 'Failed to get Google ID token. Please try again.',
            };
          }

          // Create Firebase credential with Google ID token
          const googleCredential = GoogleAuthProvider.credential(id_token);
          const userCredential = await signInWithCredential(auth, googleCredential);
          const user = userCredential.user;
          
          // Get ID token (JWT)
          const token = await user.getIdToken();
          
          // Get existing user data to preserve signup date
          const existingUserData = await AsyncStorage.getItem(USER_KEY);
          const userData = existingUserData ? JSON.parse(existingUserData) : {};
          
          // Store token and user data
          const signupDate = userData.signupDate || new Date().toISOString();
          await Promise.all([
            AsyncStorage.setItem(TOKEN_KEY, token),
            AsyncStorage.setItem(USER_KEY, JSON.stringify({
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              signupDate: signupDate,
            }))
          ]);
          
          return {
            success: true,
            user: {
              uid: user.uid,
              email: user.email,
              displayName: user.displayName,
              signupDate: signupDate,
            },
            token,
          };
        } else if (result.type === 'cancel') {
          return {
            success: false,
            error: 'Sign-in was cancelled.',
          };
        } else {
          return {
            success: false,
            error: 'Failed to sign in with Google. Please try again.',
          };
        }
      } catch (mobileError) {
        console.error('Mobile Google sign-in error:', mobileError);
        // Check if it's a configuration error
        if (mobileError.message && mobileError.message.includes('clientId')) {
          return {
            success: false,
            error: 'Google sign-in is not configured. Please set the Web Client ID in firebaseAuth.js',
          };
        }
        return {
          success: false,
          error: mobileError.message || 'Failed to sign in with Google. Please try again.',
        };
      }
    }
  } catch (error) {
    console.error('Google sign-in error:', error);
    return {
      success: false,
      error: getErrorMessage(error.code) || 'Failed to sign in with Google. Please try again.',
    };
  }
};

/**
 * Send password reset email
 */
export const resetPassword = async (email) => {
  try {
    await sendPasswordResetEmail(auth, email);
    return { success: true };
  } catch (error) {
    console.error('Password reset error:', error);
    return {
      success: false,
      error: getErrorMessage(error.code),
    };
  }
};

/**
 * Auth state observer
 */
export const onAuthStateChange = (callback) => {
  if (!auth) return () => {};
  return onAuthStateChanged(auth, callback);
};

/**
 * Get user-friendly error messages
 */
const getErrorMessage = (errorCode) => {
  switch (errorCode) {
    case 'auth/email-already-in-use':
      return 'This email is already registered.';
    case 'auth/invalid-email':
      return 'Invalid email address.';
    case 'auth/operation-not-allowed':
      return 'Email/password accounts are not enabled.';
    case 'auth/weak-password':
      return 'Password should be at least 6 characters.';
    case 'auth/user-disabled':
      return 'This account has been disabled.';
    case 'auth/user-not-found':
      return 'No account found with this email.';
    case 'auth/wrong-password':
      return 'Incorrect password.';
    case 'auth/network-request-failed':
      return 'Network error. Please check your connection.';
    case 'auth/too-many-requests':
      return 'Too many failed attempts. Please try again later.';
    case 'auth/popup-closed-by-user':
      return 'Sign-in popup was closed. Please try again.';
    case 'auth/cancelled-popup-request':
      return 'Only one popup request is allowed at a time.';
    case 'auth/popup-blocked':
      return 'Popup was blocked by your browser. Please allow popups and try again.';
    default:
      return 'An error occurred. Please try again.';
  }
};

