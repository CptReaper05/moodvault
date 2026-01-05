/**
 * Firestore Service
 * Handles syncing user data to Firebase Firestore
 * Hybrid approach: Syncs important data to Firestore, keeps some data local
 */

import { collection, deleteDoc, doc, getDoc, getDocs, getFirestore, limit, orderBy, query, serverTimestamp, setDoc, where } from 'firebase/firestore';
import { firebaseApp, getCurrentUser } from './firebaseAuth';

// Initialize Firestore
let db = null;
if (firebaseApp) {
  db = getFirestore(firebaseApp);
}

/**
 * Get current user ID
 */
const getUserId = async () => {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('User not authenticated');
  }
  return user.uid;
};

/**
 * Sync journal entry to Firestore
 */
export const syncEntryToFirestore = async (entry) => {
  try {
    if (!db) {
      console.warn('Firestore not initialized, skipping sync');
      return null;
    }

    const userId = await getUserId();
    const entryRef = doc(db, 'users', userId, 'entries', entry.id?.toString() || Date.now().toString());
    
    await setDoc(entryRef, {
      text: entry.text,
      mood: entry.mood,
      confidence: entry.confidence || 0,
      intensity: entry.intensity || 0,
      reflection: entry.reflection || '',
      voice_entry: entry.voice_entry || false,
      created_at: entry.created_at || serverTimestamp(),
      updated_at: serverTimestamp(),
    }, { merge: true });

    return entryRef.id;
  } catch (error) {
    console.error('Error syncing entry to Firestore:', error);
    // Don't throw - allow local storage to continue
    return null;
  }
};

/**
 * Get entries from Firestore (with timeout to prevent blocking)
 */
export const getEntriesFromFirestore = async (limitCount = 50, startDate = null) => {
  try {
    if (!db) {
      return [];
    }

    const userId = await getUserId();
    const entriesRef = collection(db, 'users', userId, 'entries');
    
    let q = query(entriesRef, orderBy('created_at', 'desc'), limit(limitCount));
    
    if (startDate) {
      q = query(entriesRef, where('created_at', '>=', startDate), orderBy('created_at', 'desc'), limit(limitCount));
    }

    // Add timeout to prevent blocking UI (2 seconds max)
    const querySnapshot = await Promise.race([
      getDocs(q),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 2000))
    ]);
    
    const entries = [];
    
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      entries.push({
        id: doc.id,
        text: data.text,
        mood: data.mood,
        confidence: data.confidence || 0,
        intensity: data.intensity || 0,
        reflection: data.reflection || '',
        voice_entry: data.voice_entry || false,
        created_at: data.created_at?.toDate?.()?.toISOString() || data.created_at || new Date().toISOString(),
      });
    });

    return entries;
  } catch (error) {
    if (error.message === 'Firestore timeout') {
      console.warn('⚠️ Firestore query timed out, using local data only');
    } else {
      console.error('Error getting entries from Firestore:', error);
    }
    return [];
  }
};

/**
 * Sync personal information to Firestore
 */
export const syncPersonalInfoToFirestore = async (personalInfo) => {
  try {
    if (!db) {
      console.warn('Firestore not initialized, skipping sync');
      return null;
    }

    const userId = await getUserId();
    const infoRef = doc(db, 'users', userId, 'profile', 'personalInfo');
    
    await setDoc(infoRef, {
      ...personalInfo,
      updated_at: serverTimestamp(),
    }, { merge: true });

    return true;
  } catch (error) {
    console.error('Error syncing personal info to Firestore:', error);
    return null;
  }
};

/**
 * Get personal information from Firestore
 */
export const getPersonalInfoFromFirestore = async () => {
  try {
    if (!db) {
      return null;
    }

    const userId = await getUserId();
    const infoRef = doc(db, 'users', userId, 'profile', 'personalInfo');
    
    // Add timeout to prevent hanging (reduced to 1.5 seconds)
    const docSnap = await Promise.race([
      getDoc(infoRef),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 1500))
    ]);

    if (docSnap.exists()) {
      const data = docSnap.data();
      // Convert Firestore timestamps to ISO strings
      const result = { ...data };
      if (data.updated_at?.toDate) {
        result.updated_at = data.updated_at.toDate().toISOString();
      }
      return result;
    }
    return null;
  } catch (error) {
    console.error('Error getting personal info from Firestore:', error);
    return null;
  }
};

/**
 * Sync wellness goals to Firestore
 */
export const syncWellnessGoalsToFirestore = async (goals) => {
  try {
    if (!db) {
      console.warn('Firestore not initialized, skipping sync');
      return null;
    }

    const userId = await getUserId();
    const goalsRef = doc(db, 'users', userId, 'profile', 'wellnessGoals');
    
    await setDoc(goalsRef, {
      goals: goals,
      updated_at: serverTimestamp(),
    }, { merge: true });

    return true;
  } catch (error) {
    console.error('Error syncing wellness goals to Firestore:', error);
    return null;
  }
};

/**
 * Get wellness goals from Firestore
 */
export const getWellnessGoalsFromFirestore = async () => {
  try {
    if (!db) {
      return null;
    }

    const userId = await getUserId();
    const goalsRef = doc(db, 'users', userId, 'profile', 'wellnessGoals');
    
    // Add timeout to prevent hanging (reduced to 1.5 seconds)
    const docSnap = await Promise.race([
      getDoc(goalsRef),
      new Promise((_, reject) => setTimeout(() => reject(new Error('Firestore timeout')), 1500))
    ]);

    if (docSnap.exists()) {
      const data = docSnap.data();
      return data.goals || [];
    }
    return null;
  } catch (error) {
    console.error('Error getting wellness goals from Firestore:', error);
    return null;
  }
};

/**
 * Delete entry from Firestore
 */
export const deleteEntryFromFirestore = async (entryId) => {
  try {
    if (!db) {
      return false;
    }

    const userId = await getUserId();
    const entryRef = doc(db, 'users', userId, 'entries', entryId.toString());
    await deleteDoc(entryRef);
    return true;
  } catch (error) {
    console.error('Error deleting entry from Firestore:', error);
    return false;
  }
};

