import 'dotenv/config';
import express, { type Request, type Response } from 'express';
import fs from 'fs';
import path from 'path';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';

const PORT = 3000;
const DEFAULT_TEACHER_EMAIL = 'fitriar@semesta.sch.id';
const DATA_DIR = path.resolve(process.cwd(), 'data');
const SUBMISSIONS_FILE = path.resolve(DATA_DIR, 'submissions.json');

interface QuestionSubmissionItem {
  id: number;
  topic: string;
  trialsUsed: number;
  isCorrect: boolean;
  selectedOption: string;
  correctOption: string;
  tabExits: number;
  analysisNote: string;
}

interface WorksheetSubmissionBody {
  studentName: string;
  studentClass: string;
  dateStr: string;
  elapsedSeconds: number;
  questionResults: QuestionSubmissionItem[];
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function pointsForTrial(trialsUsed: number, isCorrect: boolean): number {
  if (!isCorrect) return 0;
  if (trialsUsed === 1) return 2.2;
  if (trialsUsed === 2) return 2.0;
  if (trialsUsed === 3) return 1.9;
  if (trialsUsed === 4) return 1.8;
  return 0;
}

function roundOneDecimal(val: number): number {
  return Math.round(val * 10) / 10;
}

function ensureSafeDataFile(): void {
  if (!SUBMISSIONS_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid submissions file path');
  }
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function saveSubmissionRecord(record: Record<string, unknown>): void {
  ensureSafeDataFile();
  let existing: Record<string, unknown>[] = [];
  if (fs.existsSync(SUBMISSIONS_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(SUBMISSIONS_FILE, 'utf-8'));
      if (Array.isArray(parsed)) {
        existing = parsed;
      }
    } catch {
      existing = [];
    }
  }
  existing.push(record);
  fs.writeFileSync(SUBMISSIONS_FILE, JSON.stringify(existing, null, 2), 'utf-8');
}

function buildEmailHtml(params: {
  studentName: string;
  studentClass: string;
  dateStr: string;
  elapsedMinutes: string;
  totalScore: number;
  maxScore: number;
  percentage: number;
  totalTabExits: number;
  items: Array<QuestionSubmissionItem & { verifiedPoints: number }>;
}): string {
  const rowsHtml = params.items
    .map((item) => {
      const statusText = item.isCorrect
        ? `Correct (Trial ${item.trialsUsed})`
        : 'Unanswered / Incomplete';
      return `
        <tr>
          <td style="padding:6px 10px;border-bottom:1px solid #e6e2d8;font-family:monospace;">Q${item.id}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #e6e2d8;">${escapeHtml(item.topic)}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #e6e2d8;">${escapeHtml(statusText)}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #e6e2d8;font-family:monospace;text-align:right;">${item.verifiedPoints.toFixed(1)}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #e6e2d8;font-family:monospace;text-align:right;color:${item.tabExits > 0 ? '#b45309' : '#174942'};">${item.tabExits}</td>
          <td style="padding:6px 10px;border-bottom:1px solid #e6e2d8;font-size:12px;color:#475569;">${escapeHtml(item.analysisNote)}</td>
        </tr>
      `;
    })
    .join('');

  return `
    <div style="font-family:'Segoe UI',Arial,sans-serif;max-width:860px;margin:0 auto;color:#1c242b;background:#faf9f6;padding:24px;">
      <div style="background:#174942;color:#ffffff;padding:20px 24px;border-radius:10px 10px 0 0;">
        <div style="font-size:12px;letter-spacing:0.06em;color:#d9a066;font-weight:600;">IGCSE MATHEMATICS 0580 · REMEDIAL &amp; ENRICHMENT REPORT</div>
        <h1 style="margin:6px 0 0;font-size:22px;">Worksheet Submission: ${escapeHtml(params.studentName)}</h1>
      </div>
      <div style="background:#ffffff;padding:20px 24px;border:1px solid #b7b09e;border-top:none;border-radius:0 0 10px 10px;">
        <table style="width:100%;border-collapse:collapse;margin-bottom:20px;">
          <tr>
            <td style="padding:6px 0;"><strong>Student Name:</strong> ${escapeHtml(params.studentName)}</td>
            <td style="padding:6px 0;"><strong>Class / Section:</strong> ${escapeHtml(params.studentClass)}</td>
          </tr>
          <tr>
            <td style="padding:6px 0;"><strong>Date:</strong> ${escapeHtml(params.dateStr)}</td>
            <td style="padding:6px 0;"><strong>Time Spent:</strong> ${escapeHtml(params.elapsedMinutes)} min</td>
          </tr>
          <tr>
            <td style="padding:6px 0;"><strong>Final Score:</strong> <span style="font-size:18px;font-weight:700;color:#174942;">${params.totalScore.toFixed(1)} / ${params.maxScore.toFixed(1)} (${params.percentage.toFixed(1)}%)</span></td>
            <td style="padding:6px 0;"><strong>Total Tab Exits:</strong> <span style="font-weight:700;color:${params.totalTabExits > 0 ? '#b45309' : '#174942'};">${params.totalTabExits}</span></td>
          </tr>
        </table>
        <h2 style="font-size:16px;margin:18px 0 8px;color:#174942;">Per-Question Performance &amp; Tab-Switch Log</h2>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          <thead>
            <tr style="background:#f3f0ea;text-align:left;">
              <th style="padding:8px 10px;border-bottom:2px solid #b7b09e;">Q#</th>
              <th style="padding:8px 10px;border-bottom:2px solid #b7b09e;">Topic</th>
              <th style="padding:8px 10px;border-bottom:2px solid #b7b09e;">Result</th>
              <th style="padding:8px 10px;border-bottom:2px solid #b7b09e;text-align:right;">Pts</th>
              <th style="padding:8px 10px;border-bottom:2px solid #b7b09e;text-align:right;">Tab Exits</th>
              <th style="padding:8px 10px;border-bottom:2px solid #b7b09e;">Diagnostic Note</th>
            </tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
      </div>
    </div>
  `;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/submit-worksheet', async (req: Request, res: Response) => {
    try {
      const body = req.body as Partial<WorksheetSubmissionBody>;
      const studentName = typeof body.studentName === 'string' ? body.studentName.trim().slice(0, 100) : '';
      const studentClass = typeof body.studentClass === 'string' ? body.studentClass.trim().slice(0, 40) : '';
      const dateStr = typeof body.dateStr === 'string' ? body.dateStr.trim().slice(0, 40) : new Date().toISOString().slice(0, 10);
      const elapsedSeconds = typeof body.elapsedSeconds === 'number' && Number.isFinite(body.elapsedSeconds) && body.elapsedSeconds >= 0
        ? Math.floor(body.elapsedSeconds)
        : 0;

      if (!studentName || !studentClass) {
        res.status(400).json({ ok: false, error: 'Student name and class are required.' });
        return;
      }

      if (!Array.isArray(body.questionResults) || body.questionResults.length === 0 || body.questionResults.length > 60) {
        res.status(400).json({ ok: false, error: 'Invalid question results payload.' });
        return;
      }

      const verifiedItems = body.questionResults.map((raw) => {
        const id = Number.isInteger(raw.id) ? raw.id : 0;
        const trialsUsed = Number.isInteger(raw.trialsUsed) ? Math.max(0, Math.min(4, raw.trialsUsed)) : 0;
        const isCorrect = Boolean(raw.isCorrect);
        const tabExits = Number.isInteger(raw.tabExits) && raw.tabExits >= 0 ? raw.tabExits : 0;
        const verifiedPoints = pointsForTrial(trialsUsed, isCorrect);

        return {
          id,
          topic: typeof raw.topic === 'string' ? raw.topic.slice(0, 80) : 'IGCSE 0580',
          trialsUsed,
          isCorrect,
          selectedOption: typeof raw.selectedOption === 'string' ? raw.selectedOption.slice(0, 10) : '',
          correctOption: typeof raw.correctOption === 'string' ? raw.correctOption.slice(0, 10) : '',
          tabExits,
          analysisNote: typeof raw.analysisNote === 'string' ? raw.analysisNote.slice(0, 400) : '',
          verifiedPoints,
        };
      });

      const totalScore = roundOneDecimal(verifiedItems.reduce((sum, item) => sum + item.verifiedPoints, 0));
      const maxScore = roundOneDecimal(verifiedItems.length * 2.2);
      const percentage = maxScore > 0 ? roundOneDecimal((totalScore / maxScore) * 100) : 0;
      const totalTabExits = verifiedItems.reduce((sum, item) => sum + item.tabExits, 0);
      const elapsedMinutes = (elapsedSeconds / 60).toFixed(1);
      const submissionId = `SUB-${Date.now().toString(36).toUpperCase()}`;

      const recipientEmail = process.env.TEACHER_EMAIL?.trim() || DEFAULT_TEACHER_EMAIL;

      saveSubmissionRecord({
        submissionId,
        submittedAt: new Date().toISOString(),
        studentName,
        studentClass,
        dateStr,
        elapsedSeconds,
        totalScore,
        maxScore,
        percentage,
        totalTabExits,
        recipientEmail,
        questionResults: verifiedItems,
      });

      const smtpHost = process.env.SMTP_HOST?.trim();
      const smtpUser = process.env.SMTP_USER?.trim();
      const smtpPass = process.env.SMTP_PASS?.trim();
      const smtpPort = Number(process.env.SMTP_PORT || '587');
      const smtpSecure = process.env.SMTP_SECURE === 'true' || smtpPort === 465;
      const resendApiKey = process.env.RESEND_API_KEY?.trim();

      const emailSubject = `[IGCSE 0580] ${studentName} (Class ${studentClass}) — Score ${totalScore.toFixed(1)}/${maxScore.toFixed(1)}`;
      const plainTextLines = [
        `IGCSE 0580 Remedial & Enrichment Worksheet Report`,
        `Submission ID: ${submissionId}`,
        `Student: ${studentName} (Class ${studentClass})`,
        `Date: ${dateStr}`,
        `Final Score: ${totalScore.toFixed(1)} / ${maxScore.toFixed(1)} (${percentage.toFixed(1)}%)`,
        `Total Tab Exits: ${totalTabExits}`,
        ``,
        `Per-Question Breakdown:`,
        ...verifiedItems.map(
          (item) =>
            `Q${item.id} [${item.topic}]: ${item.isCorrect ? `Correct (Trial ${item.trialsUsed})` : 'Incomplete'} | ${item.verifiedPoints.toFixed(1)} pts | Tab Exits: ${item.tabExits}`
        ),
      ].join('\n');

      const emailHtml = buildEmailHtml({
        studentName,
        studentClass,
        dateStr,
        elapsedMinutes,
        totalScore,
        maxScore,
        percentage,
        totalTabExits,
        items: verifiedItems,
      });

      let emailStatus: 'sent' | 'client_relay_needed' | 'failed' = 'client_relay_needed';
      let emailMessage = `Submission saved (${submissionId}). Preparing email dispatch to ${recipientEmail}...`;

      if (smtpHost && smtpUser && smtpPass) {
        try {
          const transporter = nodemailer.createTransport({
            host: smtpHost,
            port: Number.isFinite(smtpPort) ? smtpPort : 587,
            secure: smtpSecure,
            auth: {
              user: smtpUser,
              pass: smtpPass,
            },
          });

          await transporter.sendMail({
            from: process.env.SMTP_FROM?.trim() || smtpUser,
            to: recipientEmail,
            subject: emailSubject,
            text: plainTextLines,
            html: emailHtml,
          });

          emailStatus = 'sent';
          emailMessage = `Final score and full diagnostic report automatically sent to ${recipientEmail}.`;
        } catch (err) {
          console.error('SMTP email dispatch error:', err);
          emailStatus = 'failed';
          emailMessage = `Submission saved (${submissionId}), but server SMTP delivery encountered an error.`;
        }
      } else if (resendApiKey) {
        try {
          const resendRes = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
              Authorization: `Bearer ${resendApiKey}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              from: process.env.RESEND_FROM?.trim() || 'IGCSE 0580 Worksheet <onboarding@resend.dev>',
              to: [recipientEmail],
              subject: emailSubject,
              html: emailHtml,
              text: plainTextLines,
            }),
          });
          if (resendRes.ok) {
            emailStatus = 'sent';
            emailMessage = `Final score and full diagnostic report automatically sent to ${recipientEmail}.`;
          } else {
            emailStatus = 'failed';
            emailMessage = `Submission saved (${submissionId}), but Resend API returned an error.`;
          }
        } catch (err) {
          console.error('Resend API dispatch error:', err);
          emailStatus = 'failed';
          emailMessage = `Submission saved (${submissionId}), but email API delivery encountered an error.`;
        }
      }

      res.json({
        ok: true,
        submissionId,
        verifiedTotalScore: totalScore,
        maxScore,
        percentage,
        totalTabExits,
        recipientEmail,
        emailStatus,
        message: emailMessage,
      });
    } catch (error) {
      console.error('Error handling /api/submit-worksheet:', error);
      res.status(500).json({ ok: false, error: 'Failed to process worksheet submission.' });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('/{*splat}', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`IGCSE 0580 Worksheet Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
