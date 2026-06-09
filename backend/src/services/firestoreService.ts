import { db } from '../config/firebase';
import { AnalysisDocument, AnalysisResult } from '../types';
import admin from 'firebase-admin';

const COLLECTION = 'analyses';

/** Convert Firestore Timestamp (or anything) to ISO string for safe JSON transport */
function toISOString(ts: unknown): string {
  if (!ts) return new Date().toISOString();
  if (ts instanceof admin.firestore.Timestamp) return ts.toDate().toISOString();
  // Firestore sometimes serialises as { _seconds, _nanoseconds }
  if (typeof ts === 'object' && '_seconds' in (ts as object)) {
    return new Date((ts as { _seconds: number })._seconds * 1000).toISOString();
  }
  return new Date(ts as string | number).toISOString();
}

export async function saveAnalysis(
  data: Omit<AnalysisDocument, 'createdAt'>
): Promise<string> {
  const docRef = await db.collection(COLLECTION).add({
    ...data,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });
  return docRef.id;
}

export async function getAnalysis(
  id: string,
  userId: string
): Promise<AnalysisResult | null> {
  const doc = await db.collection(COLLECTION).doc(id).get();
  if (!doc.exists) return null;

  const data = doc.data() as AnalysisDocument;
  // Ensure user can only access their own analyses
  if (data.userId !== userId) return null;

  return { ...data, id: doc.id, createdAt: toISOString(data.createdAt) };
}

export async function getUserAnalyses(userId: string): Promise<AnalysisResult[]> {
  const snapshot = await db
    .collection(COLLECTION)
    .where('userId', '==', userId)
    .orderBy('createdAt', 'desc')
    .limit(50)
    .get();

  return snapshot.docs.map((doc) => {
    const data = doc.data() as AnalysisDocument;
    return { ...data, id: doc.id, createdAt: toISOString(data.createdAt) };
  });
}

export async function deleteAnalysis(id: string, userId: string): Promise<boolean> {
  const doc = await db.collection(COLLECTION).doc(id).get();
  if (!doc.exists) return false;

  const data = doc.data() as AnalysisResult;
  if (data.userId !== userId) return false;

  await db.collection(COLLECTION).doc(id).delete();
  return true;
}
