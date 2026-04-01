import { collection, doc, query, where, getDocs, updateDoc, deleteDoc, setDoc, addDoc, serverTimestamp, writeBatch } from 'firebase/firestore';
import { db } from './firebase';

export interface WorkoutEntry {
  id: string;
  movementName: string;
  reps: number;
  weight: number;
  unit: 'kg' | 'lbs';
  notes?: string;
  createdAt: number;
}

export interface Workout {
  id: string;
  date: string; // YYYY-MM-DD
  entries: WorkoutEntry[];
  createdAt: number;
  completed: boolean;
}

export interface Movement {
  id: string;
  name: string;
  category: 'Legs'|'Back'|'Chest'|'Shoulders'|'Arms'|'Core'|'Cardio'|'Other';
  isCustom: boolean;
}

export interface TemplateEntry {
  movementName: string;
  reps: number;
  weight: number;
  unit: 'kg' | 'lbs';
}

export interface Template {
  id: string;
  name: string;
  entries: TemplateEntry[];
  createdAt: number;
  order: number;
}

export interface Settings {
  unit: 'kg' | 'lbs';
  theme: 'system' | 'light' | 'dark';
}

// ---- WORKOUTS ----

export async function getWorkouts(userId: string): Promise<Workout[]> {
  const workoutsRef = collection(db, `users/${userId}/workouts`);
  const q = query(workoutsRef);
  const snapshot = await getDocs(q);
  const workouts = snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Workout));
  
  // getWorkouts filters out workouts with 0 entries before returning
  return workouts.filter(w => w.entries && w.entries.length > 0).sort((a,b) => b.createdAt - a.createdAt);
}

export async function getWorkoutByDate(userId: string, date: string): Promise<Workout | null> {
  const workoutsRef = collection(db, `users/${userId}/workouts`);
  const q = query(workoutsRef, where('date', '==', date));
  const snapshot = await getDocs(q);
  if (snapshot.empty) return null;
  const doc = snapshot.docs[0];
  return { id: doc.id, ...doc.data() } as Workout;
}

export async function createWorkout(userId: string, date: string): Promise<Workout> {
  const workoutRef = doc(collection(db, `users/${userId}/workouts`));
  const newWorkout: Omit<Workout, 'id'> = {
    date,
    entries: [],
    createdAt: Date.now(),
    completed: false
  };
  await setDoc(workoutRef, newWorkout);
  return { id: workoutRef.id, ...newWorkout };
}

export async function addEntriesToWorkout(userId: string, workoutId: string, additionalEntries: WorkoutEntry[]): Promise<void> {
  const workoutRef = doc(db, `users/${userId}/workouts/${workoutId}`);
  // Read first
  const docSnap = await getDocs(query(collection(db, `users/${userId}/workouts`), where('__name__', '==', workoutId)));
  if (docSnap.empty) return;
  const currentEntries = (docSnap.docs[0].data() as Workout).entries || [];
  
  await updateDoc(workoutRef, {
    entries: [...currentEntries, ...additionalEntries]
  });
}

export async function addEntryToWorkout(userId: string, workoutId: string, entry: WorkoutEntry): Promise<void> {
  return addEntriesToWorkout(userId, workoutId, [entry]);
}

export async function updateWorkoutEntries(userId: string, workoutId: string, newEntries: WorkoutEntry[]): Promise<void> {
  const workoutRef = doc(db, `users/${userId}/workouts/${workoutId}`);
  
  // When deleting entries, if the workout becomes empty (0 entries), delete the whole workout document
  if (newEntries.length === 0) {
    await deleteDoc(workoutRef);
  } else {
    await updateDoc(workoutRef, { entries: newEntries });
  }
}

export async function completeWorkout(userId: string, workoutId: string): Promise<void> {
  const workoutRef = doc(db, `users/${userId}/workouts/${workoutId}`);
  await updateDoc(workoutRef, { completed: true });
}

export async function deleteWorkout(userId: string, workoutId: string): Promise<void> {
  const workoutRef = doc(db, `users/${userId}/workouts/${workoutId}`);
  await deleteDoc(workoutRef);
}

// ---- MOVEMENTS ----

export async function getMovements(userId: string): Promise<Movement[]> {
  const movementsRef = collection(db, `users/${userId}/movements`);
  const snapshot = await getDocs(movementsRef);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Movement));
}

export async function saveMovement(userId: string, movement: Omit<Movement, 'id'>): Promise<Movement> {
  const movementsRef = collection(db, `users/${userId}/movements`);
  const docRef = await addDoc(movementsRef, movement);
  return { id: docRef.id, ...movement };
}

export async function deleteMovement(userId: string, movementId: string): Promise<void> {
  await deleteDoc(doc(db, `users/${userId}/movements/${movementId}`));
}

// ---- TEMPLATES ----

export async function getTemplates(userId: string): Promise<Template[]> {
  const templatesRef = collection(db, `users/${userId}/templates`);
  const snapshot = await getDocs(templatesRef);
  return snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Template)).sort((a,b) => a.order - b.order);
}

export async function saveTemplate(userId: string, template: Omit<Template, 'id'>, templateId?: string): Promise<Template> {
  if (templateId) {
    const ref = doc(db, `users/${userId}/templates/${templateId}`);
    await setDoc(ref, template);
    return { id: templateId, ...template };
  } else {
    const ref = collection(db, `users/${userId}/templates`);
    const docRef = await addDoc(ref, template);
    return { id: docRef.id, ...template };
  }
}

export async function deleteTemplate(userId: string, templateId: string): Promise<void> {
  await deleteDoc(doc(db, `users/${userId}/templates/${templateId}`));
}

// ---- SETTINGS ----

export async function getSettings(userId: string): Promise<Settings> {
  const settingsRef = doc(db, `users/${userId}/settings/current`);
  const snapshot = await getDocs(query(collection(db, `users/${userId}/settings`), where('__name__', '==', 'current')));
  if (snapshot.empty) {
    const defaultSettings: Settings = { unit: 'kg', theme: 'system' };
    await setDoc(settingsRef, defaultSettings);
    return defaultSettings;
  }
  return snapshot.docs[0].data() as Settings;
}

export async function updateSettings(userId: string, newSettings: Partial<Settings>): Promise<void> {
  const settingsRef = doc(db, `users/${userId}/settings/current`);
  await updateDoc(settingsRef, newSettings);
}
