import { auth } from './firebase';
import { AnalysisResult } from '@/types';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

async function getAuthHeaders(): Promise<HeadersInit> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not authenticated');
  const token = await user.getIdToken();
  return {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${token}`,
  };
}

async function handleResponse<T>(res: Response): Promise<T> {
  if (!res.ok) {
    const body = await res.json().catch(() => ({ error: res.statusText }));
    throw new Error(body.error || 'Request failed');
  }
  return res.json() as Promise<T>;
}

export async function createAnalysis(
  code: string,
  language: string
): Promise<AnalysisResult & { id: string }> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/analysis`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ code, language }),
  });
  return handleResponse(res);
}

export async function fetchAnalysis(id: string): Promise<AnalysisResult> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/analysis/${id}`, { headers });
  return handleResponse(res);
}

export async function fetchUserAnalyses(): Promise<AnalysisResult[]> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/analysis`, { headers });
  return handleResponse(res);
}

export async function deleteAnalysis(id: string): Promise<void> {
  const headers = await getAuthHeaders();
  const res = await fetch(`${API_URL}/api/analysis/${id}`, {
    method: 'DELETE',
    headers,
  });
  await handleResponse(res);
}
