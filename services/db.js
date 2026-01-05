/**
 * Local Database Utilities
 * Handles SQLite storage for journal entries and mood data
 * With web fallback using AsyncStorage
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { Platform } from 'react-native';
import { getCurrentUser } from './firebaseAuth';
import { getEntriesFromFirestore, syncEntryToFirestore } from './firestore';

let db = null;

// Helper functions for web AsyncStorage fallback
const getEntriesFromAsyncStorage = async () => {
  try {
    const data = await AsyncStorage.getItem('journal_entries');
    const entries = data ? JSON.parse(data) : [];
    console.log('📦 AsyncStorage READ:', entries.length, 'entries');
    return entries;
  } catch (error) {
    console.error('Error reading from AsyncStorage:', error);
    return [];
  }
};

/**
 * Initialize the database
 */
export const initDatabase = async () => {
  try {
    // Web fallback: use AsyncStorage
    if (Platform.OS === 'web') {
      console.log('Using AsyncStorage for web');
      return;
    }
    
    // Dynamically import SQLite only on native platforms
    const SQLite = require('expo-sqlite');
    db = await SQLite.openDatabaseAsync('pockettherapist.db');
    
    // Create entries table (id is TEXT to match Firestore IDs)
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS entries (
        id TEXT PRIMARY KEY,
        text TEXT NOT NULL,
        mood TEXT NOT NULL,
        confidence REAL,
        intensity REAL,
        reflection TEXT,
        created_at TEXT NOT NULL,
        voice_entry INTEGER DEFAULT 0
      );
      
      CREATE INDEX IF NOT EXISTS idx_entries_created_at ON entries(created_at);
      CREATE INDEX IF NOT EXISTS idx_entries_mood ON entries(mood);
    `);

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

    // Create wellness_goals table
    await db.execAsync(`
      CREATE TABLE IF NOT EXISTS wellness_goals (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        goal_id TEXT NOT NULL UNIQUE,
        updated_at TEXT NOT NULL,
        created_at TEXT NOT NULL
      );
    `);
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
    throw error;
  }
};

/**
 * Save a journal entry with its analysis
 * @param {Object} entry - Entry data
 * @returns {Promise<number>} Inserted entry ID
 */
export const saveEntry = async (entry) => {
  try {
    const entryId = Date.now().toString();
    const newEntry = {
      id: entryId,
      ...entry,
      voice_entry: entry.isVoice ? 1 : 0,
      created_at: entry.timestamp || new Date().toISOString(),
    };

    // Save locally first (for offline support)
    if (Platform.OS === 'web') {
      const entries = await getEntriesFromAsyncStorage();
      entries.push(newEntry);
      await AsyncStorage.setItem('journal_entries', JSON.stringify(entries));
      console.log('💾 AsyncStorage SAVED:', entries.length, 'total entries');
    } else {
      if (!db) await initDatabase();
      await db.runAsync(
        `INSERT INTO entries (id, text, mood, confidence, intensity, reflection, created_at, voice_entry) 
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          entryId,
          entry.text,
          entry.mood,
          entry.confidence || 0,
          entry.intensity || 0,
          entry.reflection || '',
          entry.timestamp || new Date().toISOString(),
          entry.isVoice ? 1 : 0
        ]
      );
    }

    // Sync to Firestore (non-blocking, won't fail if offline)
    try {
      const user = await getCurrentUser();
      if (user) {
        await syncEntryToFirestore(newEntry);
        console.log('☁️ Synced entry to Firestore');
      }
    } catch (firestoreError) {
      console.warn('⚠️ Failed to sync to Firestore (will retry later):', firestoreError);
      // Don't throw - local save succeeded
    }
    
    return entryId;
  } catch (error) {
    console.error('Error saving entry:', error);
    throw error;
  }
};

/**
 * Get all entries, optionally filtered by date range
 * @param {number} limit - Maximum number of entries to return
 * @param {string} startDate - Optional start date (ISO string)
 * @param {string} endDate - Optional end date (ISO string)
 * @returns {Promise<Array>} Array of entries
 */
export const getEntries = async (limit = 50, startDate = null, endDate = null) => {
  try {
    let localEntries = [];
    let firestoreEntries = [];

    // Get local entries (always available, even offline)
    if (Platform.OS === 'web') {
      localEntries = await getEntriesFromAsyncStorage();
      console.log('📦 Web: Raw entries from AsyncStorage:', localEntries.length);
      
      // Filter by date range if provided
      if (startDate) {
        const start = new Date(startDate);
        const beforeFilter = localEntries.length;
        localEntries = localEntries.filter(e => {
          if (!e || !e.created_at) return false;
          return new Date(e.created_at) >= start;
        });
        console.log('📦 Web: After date filter (startDate):', beforeFilter, '->', localEntries.length);
      }
      if (endDate) {
        const end = new Date(endDate);
        const beforeFilter = localEntries.length;
        localEntries = localEntries.filter(e => {
          if (!e || !e.created_at) return false;
          return new Date(e.created_at) <= end;
        });
        console.log('📦 Web: After date filter (endDate):', beforeFilter, '->', localEntries.length);
      }
      
      // Sort by date (most recent first)
      localEntries.sort((a, b) => {
        if (!a || !a.created_at) return 1;
        if (!b || !b.created_at) return -1;
        return new Date(b.created_at) - new Date(a.created_at);
      });
      
      // Don't slice here - let merging happen first, then slice at the end
      console.log('📦 Web: Loaded', localEntries.length, 'local entries (before limit)');
    } else {
      if (!db) await initDatabase();
      let query = 'SELECT * FROM entries';
      const params = [];
      
      if (startDate && endDate) {
        query += ' WHERE created_at BETWEEN ? AND ?';
        params.push(startDate, endDate);
      } else if (startDate) {
        query += ' WHERE created_at >= ?';
        params.push(startDate);
      }
      
      query += ' ORDER BY created_at DESC LIMIT ?';
      params.push(limit * 2); // Get more to merge with Firestore
      localEntries = await db.getAllAsync(query, params);
      console.log('📦 Native: Loaded', localEntries.length, 'local entries');
    }

    // Try to get Firestore entries (non-blocking, with timeout)
    // Don't wait for Firestore - return local data immediately, merge Firestore in background
    const firestorePromise = (async () => {
      try {
        const user = await getCurrentUser();
        if (user) {
          const entries = await getEntriesFromFirestore(limit, startDate);
          console.log('☁️ Loaded', entries.length, 'entries from Firestore');
          return entries;
        }
      } catch (firestoreError) {
        console.warn('⚠️ Failed to load from Firestore (using local only):', firestoreError);
      }
      return [];
    })();

    // Wait for Firestore with a short timeout (1.5 seconds max)
    // If it takes longer, proceed with local data only
    try {
      firestoreEntries = await Promise.race([
        firestorePromise,
        new Promise((resolve) => setTimeout(() => resolve([]), 1500))
      ]);
    } catch (error) {
      console.warn('⚠️ Firestore fetch timed out, using local data');
      firestoreEntries = [];
    }

    // Merge entries from both sources (deduplicate by ID)
    const entryMap = new Map();
    
    console.log('🔄 Merging entries: Firestore:', firestoreEntries.length, 'Local:', localEntries.length);
    
    // Add Firestore entries first (they're the source of truth)
    firestoreEntries.forEach(entry => {
      if (entry && entry.id) {
        entryMap.set(entry.id.toString(), entry);
      }
    });
    
    // Add local entries (fill in gaps, prefer Firestore if duplicate)
    localEntries.forEach(entry => {
      if (entry && entry.id) {
        const entryId = entry.id.toString();
        if (!entryMap.has(entryId)) {
          entryMap.set(entryId, entry);
        }
      } else {
        console.warn('⚠️ Skipping invalid entry:', entry);
      }
    });
    
    console.log('🔄 After merge:', entryMap.size, 'unique entries');

    // Convert map to array and sort
    let mergedEntries = Array.from(entryMap.values());
    
    // Filter by date range if provided
    if (startDate) {
      const start = new Date(startDate);
      mergedEntries = mergedEntries.filter(e => {
        if (!e || !e.created_at) return false;
        return new Date(e.created_at) >= start;
      });
    }
    if (endDate) {
      const end = new Date(endDate);
      mergedEntries = mergedEntries.filter(e => {
        if (!e || !e.created_at) return false;
        return new Date(e.created_at) <= end;
      });
    }
    
    // Sort by date (most recent first)
    mergedEntries.sort((a, b) => {
      if (!a || !a.created_at) return 1;
      if (!b || !b.created_at) return -1;
      return new Date(b.created_at) - new Date(a.created_at);
    });
    
    const result = mergedEntries.slice(0, limit);
    console.log('📦 getEntries returning:', result.length, 'entries');
    return result;
  } catch (error) {
    console.error('Error getting entries:', error);
    throw error;
  }
};

/**
 * Get a single entry by ID
 * @param {number} id - Entry ID
 * @returns {Promise<Object>} Entry object
 */
export const getEntryById = async (id) => {
  try {
    // Web fallback
    if (Platform.OS === 'web') {
      const entries = await getEntriesFromAsyncStorage();
      return entries.find(e => e.id === id);
    }
    
    if (!db) await initDatabase();
    
    const entry = await db.getFirstAsync(
      'SELECT * FROM entries WHERE id = ?',
      [id]
    );
    
    return entry;
  } catch (error) {
    console.error('Error getting entry:', error);
    throw error;
  }
};

/**
 * Get mood statistics for a date range
 * @param {number} days - Number of days to look back
 * @returns {Promise<Array>} Mood statistics
 */
export const getMoodStats = async (days = 7) => {
  try {
    // Web fallback
    if (Platform.OS === 'web') {
      const entries = await getEntriesFromAsyncStorage();
      // Simple stats for web
      return entries.map(e => ({
        mood: e.mood,
        count: 1,
        avg_intensity: e.intensity || 0.5,
        date: e.created_at
      }));
    }
    
    if (!db) await initDatabase();
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const stats = await db.getAllAsync(`
      SELECT 
        mood,
        COUNT(*) as count,
        AVG(intensity) as avg_intensity,
        DATE(created_at) as date
      FROM entries
      WHERE created_at >= ?
      GROUP BY mood, DATE(created_at)
      ORDER BY created_at DESC
    `, [startDate.toISOString()]);
    
    return stats;
  } catch (error) {
    console.error('Error getting mood stats:', error);
    throw error;
  }
};

/**
 * Get daily mood trends for charting
 * @param {number} days - Number of days to look back
 * @returns {Promise<Array>} Daily mood data
 */
export const getDailyMoodTrends = async (days = 7) => {
  try {
    // Web fallback
    if (Platform.OS === 'web') {
      const entries = await getEntriesFromAsyncStorage();
      const startDate = new Date();
      startDate.setDate(startDate.getDate() - days);
      
      const filtered = entries.filter(e => new Date(e.created_at) >= startDate);
      return filtered.map(e => ({
        date: e.created_at,
        mood: e.mood,
        avg_intensity: e.intensity || 0.5,
        entry_count: 1,
      }));
    }
    
    if (!db) await initDatabase();
    
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);
    
    const trends = await db.getAllAsync(`
      SELECT 
        DATE(created_at) as date,
        mood,
        AVG(intensity) as avg_intensity,
        COUNT(*) as entry_count
      FROM entries
      WHERE created_at >= ?
      GROUP BY DATE(created_at), mood
      ORDER BY created_at ASC
    `, [startDate.toISOString()]);
    
    return trends;
  } catch (error) {
    console.error('Error getting mood trends:', error);
    throw error;
  }
};

/**
 * Delete an entry
 * @param {number} id - Entry ID
 * @returns {Promise<boolean>} Success status
 */
export const deleteEntry = async (id) => {
  try {
    // Web fallback
    if (Platform.OS === 'web') {
      const entries = await getEntriesFromAsyncStorage();
      const filtered = entries.filter(e => e.id !== id);
      await AsyncStorage.setItem('journal_entries', JSON.stringify(filtered));
      return true;
    }
    
    if (!db) await initDatabase();
    
    await db.runAsync('DELETE FROM entries WHERE id = ?', [id]);
    return true;
  } catch (error) {
    console.error('Error deleting entry:', error);
    throw error;
  }
};

/**
 * Clear all entries (use with caution!)
 * @returns {Promise<boolean>} Success status
 */
export const clearAllEntries = async () => {
  try {
    // Web fallback
    if (Platform.OS === 'web') {
      await AsyncStorage.setItem('journal_entries', JSON.stringify([]));
      return true;
    }
    
    if (!db) await initDatabase();
    
    await db.runAsync('DELETE FROM entries');
    return true;
  } catch (error) {
    console.error('Error clearing entries:', error);
    throw error;
  }
};

export default {
  initDatabase,
  saveEntry,
  getEntries,
  getEntryById,
  getMoodStats,
  getDailyMoodTrends,
  deleteEntry,
  clearAllEntries
};
