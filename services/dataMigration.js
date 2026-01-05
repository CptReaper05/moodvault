/**
 * Data Migration Service
 * Syncs existing local data to Firestore when user first logs in
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { getEntries } from './db';
import { getCurrentUser } from './firebaseAuth';
import { syncEntryToFirestore, syncPersonalInfoToFirestore, syncWellnessGoalsToFirestore } from './firestore';
import { getPersonalInfo } from './personalInfo';
import { getWellnessGoals } from './wellnessGoals';

const MIGRATION_KEY = '@data_migrated_to_firestore';

/**
 * Check if data has already been migrated
 */
export const hasDataBeenMigrated = async () => {
  try {
    const migrated = await AsyncStorage.getItem(MIGRATION_KEY);
    return migrated === 'true';
  } catch (error) {
    return false;
  }
};

/**
 * Mark data as migrated
 */
const markDataAsMigrated = async () => {
  try {
    await AsyncStorage.setItem(MIGRATION_KEY, 'true');
  } catch (error) {
    console.error('Error marking data as migrated:', error);
  }
};

/**
 * Migrate all local data to Firestore
 * This runs once per user when they first log in
 */
export const migrateLocalDataToFirestore = async () => {
  try {
    // Check if user is logged in
    const user = await getCurrentUser();
    if (!user) {
      console.log('No user logged in, skipping migration');
      return;
    }

    // Check if already migrated
    const alreadyMigrated = await hasDataBeenMigrated();
    if (alreadyMigrated) {
      console.log('Data already migrated to Firestore');
      return;
    }

    console.log('🔄 Starting data migration to Firestore...');

    // Migrate journal entries
    try {
      const entries = await getEntries(1000); // Get all entries
      let migratedCount = 0;
      for (const entry of entries) {
        try {
          await syncEntryToFirestore(entry);
          migratedCount++;
        } catch (error) {
          console.warn(`Failed to migrate entry ${entry.id}:`, error);
        }
      }
      console.log(`✅ Migrated ${migratedCount} journal entries to Firestore`);
    } catch (error) {
      console.error('Error migrating entries:', error);
    }

    // Migrate personal information
    try {
      const personalInfo = await getPersonalInfo();
      if (personalInfo) {
        await syncPersonalInfoToFirestore(personalInfo);
        console.log('✅ Migrated personal information to Firestore');
      }
    } catch (error) {
      console.error('Error migrating personal info:', error);
    }

    // Migrate wellness goals
    try {
      const wellnessGoals = await getWellnessGoals();
      if (wellnessGoals && wellnessGoals.length > 0) {
        await syncWellnessGoalsToFirestore(wellnessGoals);
        console.log('✅ Migrated wellness goals to Firestore');
      }
    } catch (error) {
      console.error('Error migrating wellness goals:', error);
    }

    // Mark as migrated
    await markDataAsMigrated();
    console.log('✅ Data migration completed');
  } catch (error) {
    console.error('Error during data migration:', error);
    // Don't throw - migration is non-critical
  }
};

