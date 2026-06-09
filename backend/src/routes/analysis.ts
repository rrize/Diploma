import { Router, Request, Response } from 'express';
import { z } from 'zod';
import { analyzeCode } from '../services/claudeService';
import {
  saveAnalysis,
  getAnalysis,
  getUserAnalyses,
  deleteAnalysis,
} from '../services/firestoreService';

const router = Router();

const analysisSchema = z.object({
  code: z.string().min(1, 'Code is required').max(50000, 'Code too large (max 50 000 chars)'),
  language: z.string().min(1, 'Language is required').max(50),
});

const SUPPORTED_LANGUAGES = [
  'javascript', 'typescript', 'python', 'java', 'csharp', 'cpp', 'c',
  'go', 'rust', 'php', 'ruby', 'swift', 'kotlin', 'sql', 'html', 'css',
];

// POST /api/analysis — create new analysis
router.post('/', async (req: Request, res: Response): Promise<void> => {
  const validation = analysisSchema.safeParse(req.body);
  if (!validation.success) {
    res.status(400).json({ error: validation.error.issues[0].message });
    return;
  }

  const { code, language } = validation.data;
  const normalizedLang = language.toLowerCase();

  if (!SUPPORTED_LANGUAGES.includes(normalizedLang)) {
    res.status(400).json({
      error: `Unsupported language. Supported: ${SUPPORTED_LANGUAGES.join(', ')}`,
    });
    return;
  }

  try {
    const result = await analyzeCode(code, normalizedLang);

    const id = await saveAnalysis({
      userId: req.userId!,
      code,
      language: normalizedLang,
      summary: result.summary,
      issues: result.issues,
      improvedCode: result.improvedCode,
      overallScore: result.overallScore,
    });

    res.status(201).json({ id, ...result });
  } catch (err) {
    console.error('Analysis error:', err);
    res.status(500).json({ error: 'Analysis failed. Please try again.' });
  }
});

// GET /api/analysis — list user's analyses
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const analyses = await getUserAnalyses(req.userId!);
    res.json(analyses);
  } catch (err) {
    console.error('Fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch analyses' });
  }
});

// GET /api/analysis/:id — get single analysis
router.get('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const analysis = await getAnalysis(req.params.id, req.userId!);
    if (!analysis) {
      res.status(404).json({ error: 'Analysis not found' });
      return;
    }
    res.json(analysis);
  } catch (err) {
    console.error('Fetch error:', err);
    res.status(500).json({ error: 'Failed to fetch analysis' });
  }
});

// DELETE /api/analysis/:id
router.delete('/:id', async (req: Request, res: Response): Promise<void> => {
  try {
    const deleted = await deleteAnalysis(req.params.id, req.userId!);
    if (!deleted) {
      res.status(404).json({ error: 'Analysis not found' });
      return;
    }
    res.json({ success: true });
  } catch (err) {
    console.error('Delete error:', err);
    res.status(500).json({ error: 'Failed to delete analysis' });
  }
});

export default router;
