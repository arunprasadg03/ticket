import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signOut,
  onAuthStateChanged,
  User,
  signInAnonymously,
} from 'firebase/auth';
import {
  getFirestore,
  doc,
  collection,
  setDoc,
  getDocs,
  getDocFromServer,
  onSnapshot,
  query,
  orderBy,
  deleteDoc,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';
import { ConfirmedBooking } from '../types';

// Initialize Firebase
const apps = getApps();
const app = apps.length === 0 ? initializeApp(firebaseConfig) : apps[0];

export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

// Test Connection Mandatory Step
export async function testFirestoreConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

// Sign in with Google Popup
export async function loginWithGoogle() {
  try {
    return await signInWithPopup(auth, googleProvider);
  } catch (error) {
    console.error('Google Sign-in Error:', error);
    throw error;
  }
}

// Sign out
export async function logoutUser() {
  try {
    await signOut(auth);
  } catch (error) {
    console.error('Sign-out Error:', error);
  }
}

// Save or Update Confirmed Booking in Firestore
export async function saveBookingToFirestore(booking: ConfirmedBooking) {
  const pathName = `bookings/${booking.id}`;
  try {
    const payload = {
      ...booking,
      userId: auth.currentUser?.uid || booking.userId || null,
      updatedAt: new Date().toISOString(),
    };
    await setDoc(doc(db, 'bookings', booking.id), payload);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, pathName);
  }
}

// Delete Booking from Firestore
export async function deleteBookingFromFirestore(bookingId: string) {
  const pathName = `bookings/${bookingId}`;
  try {
    await deleteDoc(doc(db, 'bookings', bookingId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, pathName);
  }
}

// Realtime Bookings Listener
export function subscribeToBookings(
  onData: (bookings: ConfirmedBooking[]) => void,
  onError?: (err: any) => void
) {
  const pathName = 'bookings';
  try {
    const q = query(collection(db, 'bookings'));
    return onSnapshot(
      q,
      (snapshot) => {
        const list: ConfirmedBooking[] = [];
        snapshot.forEach((docSnap) => {
          list.push(docSnap.data() as ConfirmedBooking);
        });
        // Sort descending by bookedAt
        list.sort((a, b) => new Date(b.bookedAt || 0).getTime() - new Date(a.bookedAt || 0).getTime());
        onData(list);
      },
      (error) => {
        handleFirestoreError(error, OperationType.GET, pathName);
        if (onError) onError(error);
      }
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, pathName);
  }
}
