/**
 * Personal Information Service
 * Handles storage and retrieval of user's personal information
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { getCurrentUser } from './firebaseAuth';
import { getPersonalInfoFromFirestore, syncPersonalInfoToFirestore } from './firestore';

const PERSONAL_INFO_KEY = '@personal_info';

let db = null;

/**
 * Initialize personal info table in database
 */
const initPersonalInfoTable = async () => {
  try {
    if (Platform.OS === 'web') {
      return; // Use AsyncStorage for web
    }

    if (!db) {
      const SQLite = require('expo-sqlite');
      db = await SQLite.openDatabaseAsync('pockettherapist.db');
    }

    // Create personal_info table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS personal_info (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        full_name TEXT,
        email TEXT,
        phone_number TEXT,
        date_of_birth TEXT,
        gender TEXT,
        address TEXT,
        city TEXT,
        state TEXT,
        zip_code TEXT,
        country TEXT,
        emergency_contact_name TEXT,
        emergency_contact_phone TEXT,
        emergency_contact_relation TEXT,
        updated_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);

    console.log('Personal info table initialized');
  } catch (error) {
    console.error('Error initializing personal info table:', error);
  }
};

/**
 * Save personal information
 * @param {Object} info - Personal information object
 * @returns {Promise<boolean>} Success status
 */
export const savePersonalInfo = async (info) => {
  try {
    const now = new Date().toISOString();
    const infoWithTimestamp = { ...info, updated_at: now };

    // Save locally first (for offline support)
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem(PERSONAL_INFO_KEY, JSON.stringify(infoWithTimestamp));
    } else {
      // Initialize table if needed
      await initPersonalInfoTable();

      // Check if record exists
      const existing = await db.getFirstAsync('SELECT id FROM personal_info LIMIT 1');

      if (existing) {
        // Update existing record
        await db.runAsync(
          `UPDATE personal_info SET
            full_name = ?,
            email = ?,
            phone_number = ?,
            date_of_birth = ?,
            gender = ?,
            updated_at = ?
          WHERE id = ?`,
          [
            info.fullName || null,
            info.email || null,
            info.phoneNumber || null,
            info.dateOfBirth || null,
            info.gender || null,
            now,
            existing.id,
          ]
        );
      } else {
        // Insert new record
        await db.runAsync(
          `INSERT INTO personal_info (
            full_name, email, phone_number, date_of_birth, gender,
            updated_at, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
          [
            info.fullName || null,
            info.email || null,
            info.phoneNumber || null,
            info.dateOfBirth || null,
            info.gender || null,
            now,
            now,
          ]
        );
      }
    }

    // Sync to Firestore (non-blocking, won't fail if offline)
    try {
      const user = await getCurrentUser();
      if (user) {
        await syncPersonalInfoToFirestore(info);
        console.log('☁️ Synced personal info to Firestore');
      }
    } catch (firestoreError) {
      console.warn('⚠️ Failed to sync personal info to Firestore (will retry later):', firestoreError);
      // Don't throw - local save succeeded
    }

    return true;
  } catch (error) {
    console.error('Error saving personal info:', error);
    throw error;
  }
};

/**
 * Get personal information
 * @returns {Promise<Object|null>} Personal information object or null
 */
export const getPersonalInfo = async () => {
  try {
    let localInfo = null;
    let firestoreInfo = null;

    // Get local info (always available, even offline)
    if (Platform.OS === 'web') {
      const data = await AsyncStorage.getItem(PERSONAL_INFO_KEY);
      localInfo = data ? JSON.parse(data) : null;
    } else {
      await initPersonalInfoTable();
      const result = await db.getFirstAsync('SELECT * FROM personal_info LIMIT 1');
      if (result) {
        localInfo = {
          fullName: result.full_name,
          email: result.email,
          phoneNumber: result.phone_number,
          dateOfBirth: result.date_of_birth,
          gender: result.gender,
          updatedAt: result.updated_at,
          createdAt: result.created_at,
        };
      }
    }

    // Try to get Firestore info (non-blocking, with short timeout)
    try {
      const user = await getCurrentUser();
      if (user) {
        firestoreInfo = await Promise.race([
          getPersonalInfoFromFirestore(),
          new Promise((resolve) => setTimeout(() => resolve(null), 1500)) // Return null after 1.5s
        ]);
        if (firestoreInfo) {
          console.log('☁️ Loaded personal info from Firestore');
        }
      }
    } catch (firestoreError) {
      console.warn('⚠️ Failed to load personal info from Firestore (using local):', firestoreError);
      firestoreInfo = null;
    }

    // Prefer Firestore (source of truth), fallback to local
    return firestoreInfo || localInfo;
  } catch (error) {
    console.error('Error getting personal info:', error);
    return null;
  }
};

/**
 * Delete personal information
 * @returns {Promise<boolean>} Success status
 */
export const deletePersonalInfo = async () => {
  try {
    // Web fallback: use AsyncStorage
    if (Platform.OS === 'web') {
      await AsyncStorage.removeItem(PERSONAL_INFO_KEY);
      return true;
    }

    // Initialize table if needed
    await initPersonalInfoTable();

    await db.runAsync('DELETE FROM personal_info');
    return true;
  } catch (error) {
    console.error('Error deleting personal info:', error);
    throw error;
  }
};

export default {
  savePersonalInfo,
  getPersonalInfo,
  deletePersonalInfo,
};

