/**
 * Wellness Goals Service
 * Handles storage and retrieval of user's wellness goals
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { getCurrentUser } from './firebaseAuth';
import { getWellnessGoalsFromFirestore, syncWellnessGoalsToFirestore } from './firestore';

const WELLNESS_GOALS_KEY = '@wellness_goals';

let db = null;

/**
 * Initialize wellness goals table in database
 */
const initWellnessGoalsTable = async () => {
  try {
    if (Platform.OS === 'web') {
      return; // Use AsyncStorage for web
    }

    if (!db) {
      const SQLite = require('expo-sqlite');
      db = await SQLite.openDatabaseAsync('pockettherapist.db');
    }

    // Create wellness_goals table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS wellness_goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goal_id TEXT NOT NULL UNIQUE,
        updated_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);

    console.log('Wellness goals table initialized');
  } catch (error) {
    console.error('Error initializing wellness goals table:', error);
  }
};

/**
 * Save wellness goals
 * @param {Array<string>} goalIds - Array of goal IDs
 * @returns {Promise<boolean>} Success status
 */
export const saveWellnessGoals = async (goalIds) => {
  try {
    // Save locally first (for offline support)
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem(WELLNESS_GOALS_KEY, JSON.stringify(goalIds));
    } else {
      // Initialize table if needed
      await initWellnessGoalsTable();

      // Clear existing goals
      await db.runAsync('DELETE FROM wellness_goals');

      // Insert new goals
      const now = new Date().toISOString();
      for (const goalId of goalIds) {
        await db.runAsync(
          `INSERT INTO wellness_goals (goal_id, updated_at, created_at) VALUES (?, ?, ?)`,
          [goalId, now, now]
        );
      }
    }

    // Sync to Firestore (non-blocking, won't fail if offline)
    try {
      const user = await getCurrentUser();
      if (user) {
        await syncWellnessGoalsToFirestore(goalIds);
        console.log('☁️ Synced wellness goals to Firestore');
      }
    } catch (firestoreError) {
      console.warn('⚠️ Failed to sync wellness goals to Firestore (will retry later):', firestoreError);
      // Don't throw - local save succeeded
    }

    return true;
  } catch (error) {
    console.error('Error saving wellness goals:', error);
    throw error;
  }
};

/**
 * Get wellness goals
 * @returns {Promise<Array<string>>} Array of goal IDs
 */
export const getWellnessGoals = async () => {
  try {
    let localGoals = [];
    let firestoreGoals = null;

    // Get local goals (always available, even offline)
    if (Platform.OS === 'web') {
      const data = await AsyncStorage.getItem(WELLNESS_GOALS_KEY);
      localGoals = data ? JSON.parse(data) : [];
    } else {
      await initWellnessGoalsTable();
      const results = await db.getAllAsync('SELECT goal_id FROM wellness_goals');
      localGoals = results.map(row => row.goal_id);
    }

    // Try to get Firestore goals (non-blocking, with short timeout)
    try {
      const user = await getCurrentUser();
      if (user) {
        firestoreGoals = await Promise.race([
          getWellnessGoalsFromFirestore(),
          new Promise((resolve) => setTimeout(() => resolve(null), 1500)) // Return null after 1.5s
        ]);
        if (firestoreGoals) {
          console.log('☁️ Loaded wellness goals from Firestore');
        }
      }
    } catch (firestoreError) {
      console.warn('⚠️ Failed to load wellness goals from Firestore (using local):', firestoreError);
      firestoreGoals = null;
    }

    // Prefer Firestore (source of truth), fallback to local
    return firestoreGoals || localGoals;
  } catch (error) {
    console.error('Error getting wellness goals:', error);
    return [];
  }
};

/**
 * Delete all wellness goals
 * @returns {Promise<boolean>} Success status
 */
export const deleteWellnessGoals = async () => {
  try {
    // Web fallback: use AsyncStorage
    if (Platform.OS === 'web') {
      await AsyncStorage.removeItem(WELLNESS_GOALS_KEY);
      return true;
    }

    // Initialize table if needed
    await initWellnessGoalsTable();

    await db.runAsync('DELETE FROM wellness_goals');
    return true;
  } catch (error) {
    console.error('Error deleting wellness goals:', error);
    throw error;
  }
};

export default {
  saveWellnessGoals,
  getWellnessGoals,
  deleteWellnessGoals,
};

