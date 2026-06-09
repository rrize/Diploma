export type IssueType = 'syntax' | 'logic' | 'performance' | 'style' | 'security';
export type IssueSeverity = 'error' | 'warning' | 'info';

export interface Issue {
  type: IssueType;
  severity: IssueSeverity;
  line: number | null;
  description: string;
  suggestion: string;
}

/** Shape stored in Firestore (createdAt is a server timestamp) */
export interface AnalysisDocument {
  userId: string;
  code: string;
  language: string;
  summary: string;
  issues: Issue[];
  improvedCode: string;
  overallScore: number;
  createdAt: FirebaseFirestore.Timestamp | FirebaseFirestore.FieldValue | null;
}

/** Shape returned by the API (createdAt serialised to ISO string) */
export interface AnalysisResult {
  id: string;
  userId: string;
  code: string;
  language: string;
  summary: string;
  issues: Issue[];
  improvedCode: string;
  overallScore: number;
  createdAt: string;
}

export interface AnalysisRequest {
  code: string;
  language: string;
}

export interface ClaudeAnalysisResponse {
  summary: string;
  issues: Issue[];
  improvedCode: string;
  overallScore: number;
}

declare global {
  namespace Express {
    interface Request {
      userId?: string;
    }
  }
}
