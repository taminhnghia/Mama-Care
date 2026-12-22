import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import {
  doc,
  getDoc,
  getDocFromServer,
  getFirestore,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import firebaseConfig from '../../firebase-applet-config.json';

const app = initializeApp(firebaseConfig);
export const db = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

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
): never {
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

export async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
  }
}

export interface SyncedMemberProfile {
  uid: string;
  displayName: string;
  photoURL?: string;
  email: string;
  membershipTier: 'Mama Bronze' | 'Mama Silver' | 'Mama Gold' | 'Mama Platinum';
  pointsBalance: number;
  tenantId: string;
  marketingConsent: boolean;
}

const TENANT_ID = 'tenant-quochung-mamacare';

function sanitizeDisplayName(raw: string | null | undefined, email: string | null | undefined): string {
  const fallback = (email?.split('@')[0] || 'Thành viên').slice(0, 80);
  const cleaned = (raw || fallback).trim().slice(0, 80);
  return cleaned.length >= 1 ? cleaned : fallback;
}

export async function upsertGoogleMemberProfile(firebaseUser: {
  uid: string;
  displayName: string | null;
  email: string | null;
  photoURL: string | null;
}): Promise<SyncedMemberProfile> {
  const userPath = `users/${firebaseUser.uid}`;
  const privatePath = `users/${firebaseUser.uid}/private/info`;
  const userRef = doc(db, 'users', firebaseUser.uid);
  const privateRef = doc(db, 'users', firebaseUser.uid, 'private', 'info');
  const displayName = sanitizeDisplayName(firebaseUser.displayName, firebaseUser.email);
  const safePhoto = firebaseUser.photoURL ? firebaseUser.photoURL.slice(0, 512) : undefined;
  const email = (firebaseUser.email || '').trim().slice(0, 255);

  try {
    const snap = await getDoc(userRef);
    if (!snap.exists()) {
      const batch = writeBatch(db);
      const profilePayload: Record<string, unknown> = {
        uid: firebaseUser.uid,
        displayName,
        membershipTier: 'Mama Bronze',
        pointsBalance: 0,
        tenantId: TENANT_ID,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
      if (safePhoto) profilePayload.photoURL = safePhoto;

      batch.set(userRef, profilePayload);
      batch.set(privateRef, {
        uid: firebaseUser.uid,
        email,
        marketingConsent: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      return {
        uid: firebaseUser.uid,
        displayName,
        photoURL: safePhoto,
        email,
        membershipTier: 'Mama Bronze',
        pointsBalance: 0,
        tenantId: TENANT_ID,
        marketingConsent: false,
      };
    }

    const data = snap.data();
    const updatePayload: Record<string, unknown> = {
      displayName,
      updatedAt: serverTimestamp(),
    };
    if (safePhoto) updatePayload.photoURL = safePhoto;
    if (data.displayName !== displayName || (safePhoto && data.photoURL !== safePhoto)) {
      await updateDoc(userRef, updatePayload);
    }

    let marketingConsent = false;
    try {
      const privSnap = await getDoc(privateRef);
      if (privSnap.exists()) {
        marketingConsent = Boolean(privSnap.data().marketingConsent);
      } else {
        await setDoc(privateRef, {
          uid: firebaseUser.uid,
          email,
          marketingConsent: false,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (privErr) {
      handleFirestoreError(privErr, OperationType.GET, privatePath);
    }

    return {
      uid: firebaseUser.uid,
      displayName,
      photoURL: (data.photoURL as string | undefined) || safePhoto,
      email,
      membershipTier: (data.membershipTier as SyncedMemberProfile['membershipTier']) || 'Mama Bronze',
      pointsBalance: typeof data.pointsBalance === 'number' ? data.pointsBalance : 0,
      tenantId: (data.tenantId as string) || TENANT_ID,
      marketingConsent,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function updateMemberMarketingConsent(uid: string, consent: boolean): Promise<void> {
  const path = `users/${uid}/private/info`;
  try {
    await updateDoc(doc(db, 'users', uid, 'private', 'info'), {
      marketingConsent: consent,
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
