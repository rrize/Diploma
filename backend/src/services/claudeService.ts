import Anthropic from '@anthropic-ai/sdk';
import { ClaudeAnalysisResponse } from '../types';

let _client: Anthropic | null = null;
function getClient() {
  if (!_client) _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return _client;
}

const ANALYSIS_SYSTEM_PROMPT = `You are an expert code review assistant. Analyze source code and return a structured JSON report.
Your response must be ONLY valid JSON — no markdown, no prose outside the JSON.

JSON structure:
{
  "summary": "2-3 sentence overview of code quality and main concerns",
  "issues": [
    {
      "type": "syntax|logic|performance|style|security",
      "severity": "error|warning|info",
      "line": <integer line number or null>,
      "description": "clear description of the issue",
      "suggestion": "specific actionable fix"
    }
  ],
  "improvedCode": "full rewritten code with all issues fixed",
  "overallScore": <integer 1-10, where 10 is perfect>
}

Rules:
- List ALL issues found, from critical errors to style suggestions
- improvedCode must be the complete corrected version, not a snippet
- overallScore: 1-3 broken, 4-5 major issues, 6-7 functional with problems, 8-9 good, 10 excellent
- Keep improvedCode concise — fix issues but do not add extra comments or docstrings`;

export async function analyzeCode(
  code: string,
  language: string
): Promise<ClaudeAnalysisResponse> {
  const client = getClient();
  const userMessage = `Analyze this ${language} code:\n\`\`\`${language}\n${code}\n\`\`\``;

  const message = await client.messages.create({
    model: 'claude-haiku-4-5-20251001',
    max_tokens: 8000,
    system: ANALYSIS_SYSTEM_PROMPT,
    messages: [{ role: 'user', content: userMessage }],
  });

  const content = message.content[0];
  if (content.type !== 'text') {
    throw new Error('Unexpected response type from Claude');
  }

  let text = content.text.trim();

  // Strip markdown code fences if present
  if (text.startsWith('```')) {
    text = text.replace(/^```(?:json)?\n?/, '').replace(/\n?```$/, '');
  }

  // If response was truncated (stop_reason === 'max_tokens'), try to salvage
  if (message.stop_reason === 'max_tokens') {
    // Close any open JSON structures so we can parse partial result
    const openBraces = (text.match(/\{/g) || []).length - (text.match(/\}/g) || []).length;
    const openBrackets = (text.match(/\[/g) || []).length - (text.match(/\]/g) || []).length;
    // Close unterminated string if any
    const lastQuote = text.lastIndexOf('"');
    const secondLastQuote = text.lastIndexOf('"', lastQuote - 1);
    if (lastQuote > secondLastQuote) {
      text += '"';
    }
    for (let i = 0; i < openBrackets; i++) text += ']';
    for (let i = 0; i < openBraces; i++) text += '}';
  }

  let parsed: ClaudeAnalysisResponse;
  try {
    parsed = JSON.parse(text) as ClaudeAnalysisResponse;
  } catch {
    throw new Error('Failed to parse Claude response as JSON');
  }

  if (
    typeof parsed.summary !== 'string' ||
    !Array.isArray(parsed.issues) ||
    typeof parsed.overallScore !== 'number'
  ) {
    throw new Error('Invalid response structure from Claude');
  }

  // improvedCode may be missing if truncated — fall back to original
  if (typeof parsed.improvedCode !== 'string') {
    parsed.improvedCode = code;
  }

  return parsed;
}
