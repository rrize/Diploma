export type IssueType = 'syntax' | 'logic' | 'performance' | 'style' | 'security';
export type IssueSeverity = 'error' | 'warning' | 'info';

export interface Issue {
  type: IssueType;
  severity: IssueSeverity;
  line: number | null;
  description: string;
  suggestion: string;
}

export interface AnalysisResult {
  id: string;
  userId: string;
  code: string;
  language: string;
  summary: string;
  issues: Issue[];
  improvedCode: string;
  overallScore: number;
  createdAt: { seconds: number; nanoseconds: number } | string;
}

export const SUPPORTED_LANGUAGES = [
  { value: 'javascript', label: 'JavaScript' },
  { value: 'typescript', label: 'TypeScript' },
  { value: 'python', label: 'Python' },
  { value: 'java', label: 'Java' },
  { value: 'csharp', label: 'C#' },
  { value: 'cpp', label: 'C++' },
  { value: 'c', label: 'C' },
  { value: 'go', label: 'Go' },
  { value: 'rust', label: 'Rust' },
  { value: 'php', label: 'PHP' },
  { value: 'ruby', label: 'Ruby' },
  { value: 'swift', label: 'Swift' },
  { value: 'kotlin', label: 'Kotlin' },
  { value: 'sql', label: 'SQL' },
  { value: 'html', label: 'HTML' },
  { value: 'css', label: 'CSS' },
] as const;
