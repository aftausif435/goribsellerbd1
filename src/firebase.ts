import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { doc, getDocFromServer, initializeFirestore } from 'firebase/firestore';

export const ADMIN_EMAIL = 'aftausif435@gmail.com';

const firebaseConfig = {
  apiKey: 'AIzaSyDOs0EwQXrzLdDsyKUOH1QqbD5PQ20G1W8',
  authDomain: 'gemini-helium-42a6c.firebaseapp.com',
  projectId: 'gemini-helium-42a6c',
  storageBucket: 'gemini-helium-42a6c.firebasestorage.app',
  messagingSenderId: '20255895834',
  appId: '1:20255895834:web:4e014b0ba383989e173ca3',
};

const app = initializeApp(firebaseConfig);
export const db = initializeFirestore(app, {
  experimentalAutoDetectLongPolling: true,
});
export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });

export function isOwnerAdminUser(
  user: { email?: string | null; emailVerified?: boolean | null } | null
): boolean {
  if (!user || !user.email) return false;
  return (
    user.emailVerified === true &&
    user.email.toLowerCase() === ADMIN_EMAIL.toLowerCase()
  );
}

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
  const message = error instanceof Error ? error.message : String(error);
  const errInfo = {
    error: message,
    operationType,
    path,
  };
  console.error('Firestore Error:', errInfo.operationType, errInfo.path, errInfo.error);
  throw new Error(message || 'Database request could not be completed.');
}

async function testConnection() {
  try {
    await getDocFromServer(doc(db, 'settings', 'store'));
  } catch (error) {
    if (
      error instanceof Error &&
      error.message.includes('the client is offline')
    ) {
      console.warn(
        'Firestore is currently unreachable; using fallback catalog until connection is restored.'
      );
    }
  }
}

void testConnection();
