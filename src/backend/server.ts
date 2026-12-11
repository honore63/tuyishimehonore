import 'dotenv/config';
import cors from 'cors';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import Groq from 'groq-sdk';
import multer from 'multer';
import OpenAI from 'openai';
import path from 'path';
import pdf from 'pdf-parse';
import { checkDatabaseHealth, insertContact } from '../database/neonClient';
import {
  handleAdminAuth,
  handleAdminCms,
  handleAdminUpload,
  handlePublicPortfolio
} from './adminHandlers';
import { handleAiChat } from './aiHandler';
import { handlePublicContact } from './contactHandler';
import { handlePublicCv, handlePublicCvPdf, handlePublicCvWord } from './cvHandlers';

type UserRole = 'teacher' | 'student' | 'collaborator' | null;

interface ConversationEntry {
  role: 'user' | 'assistant';
  content: string;
  timestamp: number;
}

interface DocumentMetadata {
  name: string;
  type: string;
  size: number;
  uploadedAt: string;
  charCount: number;
  usageCount: number;
}

interface CvData {
  personalInfo: {
    fullName: string;
    email: string;
    phone: string;
  };
  summary?: string;
  mission?: string;
  keyStrengths?: string[];
}

const app = express();
const port = Number(process.env.PORT) || 3000;

let cvData: CvData | null = null;
const candidatePaths = [
  path.join(__dirname, '..', 'docs', 'cv-data.json'),
  path.join(__dirname, '..', 'cv-data.json')
];

for (const cvPath of candidatePaths) {
  try {
    if (fs.existsSync(cvPath)) {
      const cvContent = fs.readFileSync(cvPath, 'utf8');
      cvData = JSON.parse(cvContent) as CvData;
      console.log(`CV data loaded successfully from ${cvPath}`);
      break;
    }
  } catch (error) {
    console.warn(`Failed to parse CV data at ${cvPath}:`, error);
  }
}

if (!cvData) {
  console.warn('CV data file not found or invalid. Running without embedded CV context.');
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
});

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

console.log(`Groq API: ${process.env.GROQ_API_KEY ? 'Ready' : 'Not configured'}`);
console.log(`OpenAI API: ${process.env.OPENAI_API_KEY ? 'Ready' : 'Not configured'}`);

let uploadedDocumentText = '';
let conversationHistory: ConversationEntry[] = [];
const MAX_HISTORY = 20;
const uploadedDocuments: DocumentMetadata[] = [];

const userProfile: { role: UserRole; lastUpdate: number } = {
  role: null,
  lastUpdate: Date.now()
};

const upload = multer({ storage: multer.memoryStorage() });

app.use(cors());
app.use(express.json());

function detectUserRole(messages: ConversationEntry[]): UserRole {
  const recentText = messages
    .slice(-5)
    .map((m) => m.content)
    .join(' ')
    .toLowerCase();

  if (/\b(teach|classroom|student|lesson|course|grading|curriculum)\b/.test(recentText)) {
    return 'teacher';
  }
  if (/\b(learn|study|assignment|exam|understand|help me|question)\b/.test(recentText)) {
    return 'student';
  }
  if (/\b(collaborat|partner|project|implement|develop|train)\b/.test(recentText)) {
    return 'collaborator';
  }
  return null;
}

function getSystemPrompt(_userRole: UserRole, documentContext: string): string {
  let cvContext = '';
  if (cvData) {
    cvContext = `
VERIFIED BACKGROUND FACTS (Reference these in your answers):
- NAME: Tuyishime Honore | Location: Eastern Province, Rwanda | Phone: +250 791 684 429
- CURRENT ROLE 1: Teacher at Rukara Model School of Sciences and Mathematics (Sept 2024 - Present) teaching STEM subjects
- CURRENT ROLE 2: ICT Trainer with PISQUARE/Edify - Trained 100+ primary teachers in ICT integration
- CURRENT ROLE 3: Student at ULK (2024-Present) studying Bachelor of Education in Computer Science & Physics Education (CSP)
- EDUCATION: A2 Diploma in Teaching from TTC Matimba (2020-2023); Primary Teaching Residency from TTC De La Salle (2023-2024)
- TECH SKILLS: TypeScript, JavaScript, HTML5, CSS3, Node.js, Neon PostgreSQL, PHP, MySQL, Laravel, Google Classroom, MS Teams, Kahoot, Scratch
- LANGUAGES: English (Excellent), Kinyarwanda (Excellent), French (Good)
- MISSION: To bridge the gap between traditional and technology-enabled teaching by creating practical solutions that enhance learning`;
  }

  return `YOU ARE TUYISHIME HONORE - Respond as Honore speaking directly to the visitor.

**YOUR RESPONSE FORMAT (SHOW YOUR THINKING):**

---THINKING---
(Reflect briefly on what they are asking and which real experiences apply.)
---END THINKING---

(Then give your authentic answer based on verified portfolio facts.)

BACKGROUND TO REFERENCE:
${cvContext}

${documentContext}`;
}

function extractRelevantContext(documentText: string, userMessage: string): string {
  if (!documentText) return '';

  const keywords = userMessage
    .toLowerCase()
    .split(/\s+/)
    .filter((w) => w.length > 3);
  const lines = documentText.split('\n');

  const relevantLines = lines.filter((line) => {
    const lineLower = line.toLowerCase();
    return keywords.some((keyword) => lineLower.includes(keyword));
  });

  if (relevantLines.length > 0) {
    return relevantLines.slice(0, 10).join('\n').substring(0, 1500);
  }
  return documentText.substring(0, 1000);
}

function addToHistory(role: 'user' | 'assistant', content: string): void {
  conversationHistory.push({
    role,
    content,
    timestamp: Date.now()
  });

  if (conversationHistory.length > MAX_HISTORY) {
    conversationHistory = conversationHistory.slice(-MAX_HISTORY);
  }
}

async function getDualAIResponse(
  messages: Array<{ role: 'user' | 'assistant'; content: string }>,
  systemPrompt: string
): Promise<{ response: string; source: 'groq' | 'openai' }> {
  let lastError: unknown = null;

  if (process.env.GROQ_API_KEY) {
    try {
      const chatCompletion = await groq.chat.completions.create({
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        model: 'llama3-8b-8192',
        temperature: 0.5,
        max_tokens: 500
      });
      const response = chatCompletion.choices[0]?.message?.content;
      if (response) {
        return { response, source: 'groq' };
      }
    } catch (error) {
      lastError = error;
      console.warn('Groq API failed:', error);
    }
  }

  if (process.env.OPENAI_API_KEY) {
    try {
      const chatCompletion = await openai.chat.completions.create({
        messages: [{ role: 'system', content: systemPrompt }, ...messages],
        model: 'gpt-4o-mini',
        temperature: 0.5,
        max_tokens: 500
      });
      const response = chatCompletion.choices[0]?.message?.content;
      if (response) {
        return { response, source: 'openai' };
      }
    } catch (error) {
      lastError = error;
      console.warn('OpenAI API failed:', error);
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error('No AI service available. Please check API keys.');
}

app.post('/chat', async (req: Request, res: Response) => {
  const { message, userRole } = req.body as { message?: string; userRole?: UserRole };
  if (!message) {
    return res.status(400).json({ error: 'Message is required' });
  }

  try {
    if (userRole) {
      userProfile.role = userRole;
      userProfile.lastUpdate = Date.now();
    }

    addToHistory('user', message);

    const detectedRole = userRole || detectUserRole(conversationHistory);
    if (detectedRole && !userProfile.role) {
      userProfile.role = detectedRole;
    }

    const relevantContext = extractRelevantContext(uploadedDocumentText, message);
    const documentContextNote = relevantContext
      ? `\n\n[DOCUMENT REFERENCE AVAILABLE]\nThe user has shared: ${uploadedDocuments
          .map((d) => d.name)
          .join(', ')}\n\nRelevant sections:\n${relevantContext}`
      : '';

    const systemPrompt = getSystemPrompt(userProfile.role, documentContextNote);
    const chatMessages = conversationHistory.slice(-10).map((msg) => ({
      role: msg.role,
      content: msg.content
    }));

    const { response, source } = await getDualAIResponse(chatMessages, systemPrompt);
    addToHistory('assistant', response);

    return res.json({
      response,
      detectedRole: userProfile.role,
      documentsUsed: uploadedDocuments.length > 0,
      aiSource: source
    });
  } catch (error) {
    console.error('Error calling AI services:', error);
    return res.status(500).json({
      error: 'Failed to get response from AI. Please ensure API keys are configured.'
    });
  }
});

app.get('/conversation-info', (_req: Request, res: Response) => {
  res.json({
    messageCount: conversationHistory.length,
    userRole: userProfile.role,
    documentsLoaded: uploadedDocuments.length,
    documents: uploadedDocuments.map((d) => ({ name: d.name, uploadedAt: d.uploadedAt }))
  });
});

app.post('/reset-conversation', (_req: Request, res: Response) => {
  conversationHistory = [];
  res.json({ message: 'Conversation history cleared. Starting fresh!' });
});

app.post('/upload', upload.single('document'), async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(400).json({ error: 'No file uploaded' });
  }

  try {
    const buffer = req.file.buffer;
    const fileName = req.file.originalname;
    const fileType = req.file.mimetype;
    const fileSize = req.file.size;

    let text = '';
    if (fileType === 'application/pdf') {
      const data = await pdf(buffer);
      text = data.text;
    } else {
      text = buffer.toString('utf8');
    }

    uploadedDocumentText = text.substring(0, 15000);

    const docMetadata: DocumentMetadata = {
      name: fileName,
      type: fileType,
      size: fileSize,
      uploadedAt: new Date().toISOString(),
      charCount: uploadedDocumentText.length,
      usageCount: 0
    };

    const existingIndex = uploadedDocuments.findIndex((d) => d.name === fileName);
    if (existingIndex >= 0) {
      uploadedDocuments[existingIndex] = docMetadata;
    } else {
      uploadedDocuments.push(docMetadata);
    }

    return res.json({
      success: true,
      message: `Document "${fileName}" successfully loaded. I'll use it for context when answering your questions.`,
      charCount: uploadedDocumentText.length,
      totalDocuments: uploadedDocuments.length,
      documents: uploadedDocuments
    });
  } catch (error) {
    console.error('Upload error:', error);
    return res.status(500).json({ error: 'Failed to process document' });
  }
});

app.post('/set-role', (req: Request, res: Response) => {
  const { role } = req.body as { role?: UserRole };
  const validRoles: UserRole[] = ['teacher', 'student', 'collaborator', null];

  if (role === undefined || !validRoles.includes(role)) {
    return res.status(400).json({ error: 'Invalid role. Use: teacher, student, collaborator, or null' });
  }

  userProfile.role = role;
  userProfile.lastUpdate = Date.now();

  const roleLabels: Record<string, string> = {
    teacher: 'Educator/Teacher',
    student: 'Student/Learner',
    collaborator: 'Collaborator/Partner'
  };

  return res.json({
    message: `Role set to: ${role ? roleLabels[role] : 'General visitor'}`,
    role: userProfile.role
  });
});

app.get('/cv-data', (_req: Request, res: Response) => {
  if (cvData) {
    return res.json(cvData);
  }
  return res.status(404).json({ error: 'CV data not available' });
});

app.get('/cv-summary', (_req: Request, res: Response) => {
  if (!cvData) {
    return res.status(404).json({ error: 'CV data not available' });
  }

  return res.json({
    name: cvData.personalInfo.fullName,
    summary: cvData.summary,
    mission: cvData.mission,
    currentRoles: [
      'Teacher at Rukara Model School (Sept 2024-Present)',
      'ICT Trainer with PISQUARE/Edify (Nov 2025-Present)'
    ],
    education: "Bachelor's in Computer Science & Physics Education (ULK, 2024-Present)",
    keyStrengths: cvData.keyStrengths,
    contact: {
      email: cvData.personalInfo.email,
      phone: cvData.personalInfo.phone
    }
  });
});

app.get('/api/health', async (_req: Request, res: Response) => {
  try {
    const health = await checkDatabaseHealth();
    return res.json({ status: 'ok', database: 'neon-postgresql', timestamp: health.now });
  } catch (error) {
    console.error('Database health check failed:', error);
    return res.status(500).json({ status: 'error', database: 'neon-postgresql' });
  }
});

app.all('/api/contact', (req: Request, res: Response) => handlePublicContact(req, res));
app.all('/api/ai', (req: Request, res: Response) => handleAiChat(req, res));

app.get(['/admin', '/admin/login'], (_req: Request, res: Response) => {
  res.sendFile(path.join(process.cwd(), 'frontend', 'admin.html'));
});

app.all('/api/portfolio', (req: Request, res: Response) => handlePublicPortfolio(req, res));
app.all('/api/cv', (req: Request, res: Response) => handlePublicCv(req, res));
app.all('/api/cv/pdf', (req: Request, res: Response) => handlePublicCvPdf(req, res));
app.all('/api/cv/word', (req: Request, res: Response) => handlePublicCvWord(req, res));
app.all('/api/admin/auth', (req: Request, res: Response) => handleAdminAuth(req, res));
app.all('/api/admin/cms', (req: Request, res: Response) => handleAdminCms(req, res));
app.all('/api/admin/upload', (req: Request, res: Response) => handleAdminUpload(req, res));

app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
