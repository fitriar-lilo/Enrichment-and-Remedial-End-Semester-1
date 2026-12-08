import React, { useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  EyeOff,
  Mail,
  RotateCcw,
  Send,
  ShieldAlert,
  TrendingUp,
} from 'lucide-react';
import { TOPIC_ORDER, type TopicName, type WorksheetQuestion } from '../data/questions';
import { MathText } from './MathText';
import { generateWorksheetPdf, type QuestionAttemptState } from '../utils/pdfReport';

export interface EmailSubmissionResult {
  ok: boolean;
  submissionId?: string;
  emailStatus?: 'sent' | 'client_relay_needed' | 'activation_required' | 'fallback_ready' | 'failed';
  recipientEmail?: string;
  message?: string;
  error?: string;
}

interface AnalysisDashboardProps {
  studentName: string;
  studentClass: string;
  dateStr: string;
  elapsedSeconds: number;
  questions: WorksheetQuestion[];
  attempts: Record<number, QuestionAttemptState>;
  emailResult: EmailSubmissionResult | null;
  isSubmittingEmail: boolean;
  onRetryEmail: () => void;
  onRestartWorksheet: () => void;
}

type FilterMode = 'all' | 'remedial' | 'tab_exits' | TopicName;

export const AnalysisDashboard: React.FC<AnalysisDashboardProps> = ({
  studentName,
  studentClass,
  dateStr,
  elapsedSeconds,
  questions,
  attempts,
  emailResult,
  isSubmittingEmail,
  onRetryEmail,
  onRestartWorksheet,
}) => {
  const [filter, setFilter] = useState<FilterMode>('all');
  const [copiedReport, setCopiedReport] = useState(false);

  const stats = useMemo(() => {
    let totalScore = 0;
    let firstTryCount = 0;
    let multiTryCount = 0;
    let unansweredCount = 0;
    let totalTabExits = 0;

    questions.forEach((q) => {
      const a = attempts[q.id];
      if (!a || !a.isCorrect) {
        unansweredCount++;
      } else {
        totalScore += a.pointsEarned;
        if (a.trialsUsed === 1) firstTryCount++;
        else multiTryCount++;
      }
      totalTabExits += a?.tabExits ?? 0;
    });

    const maxScore = questions.length * 2.2;
    const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;

    return {
      totalScore,
      maxScore,
      percentage,
      firstTryCount,
      multiTryCount,
      unansweredCount,
      totalTabExits,
    };
  }, [attempts, questions]);

  const topicStats = useMemo(() => {
    return TOPIC_ORDER.map((topic) => {
      const qs = questions.filter((q) => q.topic === topic);
      const score = qs.reduce((s, q) => s + (attempts[q.id]?.pointsEarned ?? 0), 0);
      const max = qs.length * 2.2;
      const pct = max > 0 ? (score / max) * 100 : 0;
      const firstTry = qs.filter((q) => {
        const a = attempts[q.id];
        return a?.isCorrect && a.trialsUsed === 1;
      }).length;
      const tabExits = qs.reduce((s, q) => s + (attempts[q.id]?.tabExits ?? 0), 0);
      const status =
        pct >= 90
          ? 'Enrichment Ready'
          : pct >= 75
          ? 'Consolidate Concepts'
          : 'Targeted Remedial';
      return { topic, count: qs.length, score, max, pct, firstTry, tabExits, status };
    });
  }, [attempts, questions]);

  const filteredQuestions = useMemo(() => {
    return questions
      .map((q, idx) => ({ q, displayNum: idx + 1 }))
      .filter(({ q }) => {
        const a = attempts[q.id];
        if (filter === 'all') return true;
        if (filter === 'remedial') return !a?.isCorrect || (a?.trialsUsed ?? 0) >= 2;
        if (filter === 'tab_exits') return (a?.tabExits ?? 0) > 0;
        return q.topic === filter;
      });
  }, [attempts, filter, questions]);

  const handleDownloadPdf = () => {
    generateWorksheetPdf({
      studentName,
      studentClass,
      dateStr,
      elapsedSeconds,
      attempts,
      questions,
      submissionId: emailResult?.submissionId,
    });
  };

  const reportSummaryText = useMemo(() => {
    return [
      `IGCSE 0580 Remedial & Enrichment Worksheet Report`,
      `Student: ${studentName} (Class ${studentClass})`,
      `Date: ${dateStr}`,
      `Final Score: ${stats.totalScore.toFixed(1)} / ${stats.maxScore.toFixed(1)} (${stats.percentage.toFixed(1)}%)`,
      `1st-Trial Mastery: ${stats.firstTryCount} / ${questions.length}`,
      `Total Tab Exits: ${stats.totalTabExits}`,
      ``,
      `Per-Question Tab Exits & Scores:`,
      ...questions.map((q, idx) => {
        const a = attempts[q.id];
        const pts = (a?.pointsEarned ?? 0).toFixed(1);
        const tries = a?.isCorrect ? `Trial ${a.trialsUsed}` : 'Incomplete';
        const exits = a?.tabExits ?? 0;
        return `Q${idx + 1} (${q.subtopic}): ${tries} | ${pts} pts | Tab Exits: ${exits}`;
      }),
    ].join('\n');
  }, [attempts, dateStr, questions, stats, studentClass, studentName]);

  const emailSubject = `[IGCSE 0580] ${studentName} (Class ${studentClass}) — Score ${stats.totalScore.toFixed(1)}/${stats.maxScore.toFixed(1)}`;
  const recipient = emailResult?.recipientEmail || 'fitriar@semesta.sch.id';

  const gmailComposeHref = useMemo(() => {
    const body = encodeURIComponent(reportSummaryText.slice(0, 1750));
    return `https://mail.google.com/mail/?view=cm&fs=1&to=${encodeURIComponent(
      recipient
    )}&su=${encodeURIComponent(emailSubject)}&body=${body}`;
  }, [emailSubject, recipient, reportSummaryText]);

  const mailtoHref = useMemo(() => {
    return `mailto:${recipient}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(
      reportSummaryText.slice(0, 1750)
    )}`;
  }, [emailSubject, recipient, reportSummaryText]);

  const handleCopyReport = async () => {
    try {
      await navigator.clipboard.writeText(reportSummaryText);
      setCopiedReport(true);
      window.setTimeout(() => setCopiedReport(false), 2500);
    } catch {
      setCopiedReport(false);
    }
  };

  const elapsedMins = Math.floor(elapsedSeconds / 60);
  const elapsedSecs = elapsedSeconds % 60;

  return (
    <div className="max-w-[1160px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Top Diagnostic Banner */}
      <section className="bg-white border border-[#B7B09E]/60 rounded-xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#525B63]">
              <span>IGCSE Mathematics 0580</span>
              <span aria-hidden="true">·</span>
              <span>Chapters 18–20 Analysis</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{dateStr}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{elapsedMins}m {elapsedSecs}s</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#1C242B]">
              {studentName} — {studentClass}
            </h1>
            <p className="text-sm text-[#525B63] max-w-2xl">
              Complete remedial and enrichment diagnostic covering multi-trial accuracy, topic mastery, and question-by-question tab-focus records.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPdf}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#174942] hover:bg-[#113832] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Download PDF Report
            </button>
            <button
              type="button"
              onClick={onRestartWorksheet}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#B7B09E] bg-[#FAF9F6] hover:bg-[#F3F0EA] text-[#1C242B] text-sm font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              New Attempt
            </button>
          </div>
        </div>

        {/* 4-Column KPI Strip */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mt-8 pt-6 border-t border-[#E5E0D5]">
          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E5E0D5]">
            <div className="text-xs font-medium text-[#525B63]">Final Score</div>
            <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-2xl font-bold text-[#174942]">{stats.totalScore.toFixed(1)}</span>
              <span className="text-sm text-[#525B63]">/ {stats.maxScore.toFixed(1)}</span>
            </div>
            <div className="mt-1 text-xs font-medium text-[#174942] tabular-nums">
              {stats.percentage.toFixed(1)}% weighted mastery
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E5E0D5]">
            <div className="text-xs font-medium text-[#525B63]">1st-Trial Accuracy (2.2 pts)</div>
            <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
              <span className="text-2xl font-bold text-[#1C242B]">{stats.firstTryCount}</span>
              <span className="text-sm text-[#525B63]">/ {questions.length} questions</span>
            </div>
            <div className="mt-1 text-xs text-[#525B63] tabular-nums">
              {stats.multiTryCount} solved in 2–4 trials
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E5E0D5]">
            <div className="text-xs font-medium text-[#525B63]">Tab Exits Recorded</div>
            <div className="mt-1 flex items-baseline gap-2 font-mono tabular-nums">
              <span
                className={`text-2xl font-bold ${
                  stats.totalTabExits > 0 ? 'text-[#B45309]' : 'text-[#174942]'
                }`}
              >
                {stats.totalTabExits}
              </span>
              <span className="text-sm text-[#525B63]">total switches</span>
            </div>
            <div className="mt-1 text-xs text-[#525B63]">
              {stats.totalTabExits === 0 ? 'Full session focus maintained' : 'Tracked per question below'}
            </div>
          </div>

          <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E5E0D5]">
            <div className="text-xs font-medium text-[#525B63]">Teacher Report Dispatch</div>
            <div className="mt-1 text-sm font-semibold text-[#1C242B] truncate">
              fitriar@semesta.sch.id
            </div>
            <div className="mt-1 text-xs text-[#525B63]">
              {isSubmittingEmail
                ? 'Sending report...'
                : emailResult?.emailStatus === 'sent'
                ? 'Automatically delivered'
                : emailResult?.emailStatus === 'activation_required'
                ? 'Activation link sent'
                : 'Ready to send'}
            </div>
          </div>
        </div>

        {/* Email Dispatch Status Notice */}
        <div className="mt-6 p-4 rounded-lg border border-[#D9A066]/60 bg-[#FAF4EB] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="flex items-start gap-3">
            {emailResult?.emailStatus === 'sent' ? (
              <CheckCircle2 className="w-5 h-5 text-[#174942] shrink-0 mt-0.5" />
            ) : (
              <Mail className="w-5 h-5 text-[#A66A2B] shrink-0 mt-0.5" />
            )}
            <div className="text-sm">
              <div className="font-semibold text-[#1C242B]">
                {isSubmittingEmail
                  ? 'Sending final score to fitriar@semesta.sch.id...'
                  : emailResult?.emailStatus === 'sent'
                  ? 'Score automatically sent to fitriar@semesta.sch.id'
                  : 'Send Final Score to fitriar@semesta.sch.id'}
              </div>
              <p className="text-xs text-[#525B63] mt-0.5">
                {emailResult?.message ||
                  'Click "Send Score Now" or "Open in Gmail" to deliver your results directly to fitriar@semesta.sch.id.'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={onRetryEmail}
              disabled={isSubmittingEmail}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#174942] hover:bg-[#113832] text-white text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <Send className="w-3.5 h-3.5" />
              {isSubmittingEmail
                ? 'Sending...'
                : emailResult?.emailStatus === 'sent'
                ? 'Resend Score'
                : 'Send Score Now'}
            </button>
            <a
              href={gmailComposeHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#D9A066] hover:bg-[#C68D53] text-[#1C242B] text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              Open in Gmail
            </a>
            <a
              href={mailtoHref}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#B7B09E] bg-white hover:bg-[#F3F0EA] text-[#1C242B] text-xs font-medium transition-colors whitespace-nowrap shrink-0"
            >
              Mail App
            </a>
            <button
              type="button"
              onClick={() => void handleCopyReport()}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#B7B09E] bg-white hover:bg-[#F3F0EA] text-[#1C242B] text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              {copiedReport ? <Check className="w-3.5 h-3.5 text-[#174942]" /> : <Copy className="w-3.5 h-3.5" />}
              {copiedReport ? 'Copied' : 'Copy Report'}
            </button>
          </div>
        </div>
      </section>

      {/* Topic Mastery Breakdown */}
      <section className="bg-white border border-[#B7B09E]/60 rounded-xl p-6 sm:p-8 shadow-sm">
        <div className="flex items-center gap-2 mb-5">
          <TrendingUp className="w-5 h-5 text-[#174942]" />
          <h2 className="text-lg font-bold text-[#1C242B]">Topic Mastery &amp; Remedial Focus</h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          {topicStats.map((t) => (
            <div key={t.topic} className="p-4 rounded-lg border border-[#E5E0D5] bg-[#FAF9F6] flex flex-col justify-between">
              <div>
                <div className="text-xs font-medium text-[#525B63]">{t.count} Questions</div>
                <h3 className="text-sm font-bold text-[#1C242B] mt-0.5 leading-snug">{t.topic}</h3>
              </div>
              <div className="mt-4 space-y-2">
                <div className="flex items-baseline justify-between font-mono tabular-nums text-xs">
                  <span className="font-bold text-[#174942]">{t.score.toFixed(1)} / {t.max.toFixed(1)}</span>
                  <span className="text-[#525B63]">{t.pct.toFixed(0)}%</span>
                </div>
                <div className="w-full h-2 rounded-full bg-[#E5E0D5] overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-300"
                    style={{
                      width: `${Math.min(100, t.pct)}%`,
                      backgroundColor: t.pct >= 90 ? '#174942' : t.pct >= 75 ? '#D9A066' : '#B45309',
                    }}
                  />
                </div>
                <div className="flex items-center justify-between text-[11px] text-[#525B63] pt-1">
                  <span>1st Try: {t.firstTry}/{t.count}</span>
                  <span>Exits: {t.tabExits}</span>
                </div>
                <div className="text-xs font-semibold text-[#174942] pt-1 border-t border-[#E5E0D5]">
                  {t.status}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Tab-Exit Matrix Across All 45 Questions */}
      <section className="bg-white border border-[#B7B09E]/60 rounded-xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <EyeOff className="w-5 h-5 text-[#A66A2B]" />
            <h2 className="text-lg font-bold text-[#1C242B]">Tab-Exit Monitor per Question (Q1–Q45)</h2>
          </div>
          <span className="text-xs text-[#525B63] font-mono tabular-nums">
            Total Exits: {stats.totalTabExits}
          </span>
        </div>
        <p className="text-xs text-[#525B63] mb-4">
          Number of times the student navigated away from the worksheet tab while each question was active.
        </p>

        <div className="grid grid-cols-5 sm:grid-cols-9 lg:grid-cols-15 gap-2">
          {questions.map((q, idx) => {
            const exits = attempts[q.id]?.tabExits ?? 0;
            return (
              <div
                key={q.id}
                className={`p-2 rounded-md border text-center font-mono tabular-nums ${
                  exits > 0
                    ? 'bg-[#FAF4EB] border-[#D9A066] text-[#92400E]'
                    : 'bg-[#FAF9F6] border-[#E5E0D5] text-[#525B63]'
                }`}
              >
                <div className="text-[11px] font-semibold">Q{idx + 1}</div>
                <div className="text-sm font-bold mt-0.5">{exits}</div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Per-Question Detailed Analysis */}
      <section className="bg-white border border-[#B7B09E]/60 rounded-xl p-6 sm:p-8 shadow-sm">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div>
            <h2 className="text-lg font-bold text-[#1C242B]">Per-Question Diagnostic Analysis</h2>
            <p className="text-xs text-[#525B63] mt-0.5">
              Review trials used, points earned, tab exits, and complete integer worked solutions for every question.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#F3F0EA] rounded-lg">
            {(
              [
                { id: 'all', label: `All (${questions.length})` },
                { id: 'remedial', label: 'Needs Review' },
                { id: 'tab_exits', label: 'With Tab Exits' },
                ...TOPIC_ORDER.map((t) => ({ id: t, label: t })),
              ] as Array<{ id: FilterMode; label: string }>
            ).map((btn) => (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === btn.id
                    ? 'bg-white text-[#1C242B] shadow-sm'
                    : 'text-[#525B63] hover:text-[#1C242B]'
                }`}
              >
                {btn.label}
              </button>
            ))}
          </div>
        </div>

        {filteredQuestions.length === 0 ? (
          <div className="py-12 text-center text-sm text-[#525B63] border border-dashed border-[#B7B09E] rounded-lg">
            No questions match this filter.
          </div>
        ) : (
          <div className="divide-y divide-[#E5E0D5]">
            {filteredQuestions.map(({ q, displayNum }) => {
              const a = attempts[q.id];
              const isCorrect = a?.isCorrect ?? false;
              const trials = a?.trialsUsed ?? 0;
              const pts = a?.pointsEarned ?? 0;
              const exits = a?.tabExits ?? 0;

              return (
                <article key={q.id} className="py-5 first:pt-2 last:pb-2">
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#525B63]">
                      <span className="font-mono font-bold text-sm text-[#174942]">Q{displayNum}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-medium text-[#1C242B]">{q.topic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.subtopic}</span>
                      <span aria-hidden="true">·</span>
                      <span>{q.track}</span>
                    </div>

                    <div className="flex flex-wrap items-center gap-3 text-xs font-mono tabular-nums">
                      <span
                        className={`font-semibold ${
                          isCorrect && trials === 1
                            ? 'text-[#174942]'
                            : isCorrect
                            ? 'text-[#A66A2B]'
                            : 'text-[#B91C1C]'
                        }`}
                      >
                        {isCorrect ? `Solved in ${trials} ${trials === 1 ? 'trial' : 'trials'}` : 'Incomplete'}
                      </span>
                      <span aria-hidden="true" className="text-[#B7B09E]">|</span>
                      <span className="font-bold text-[#1C242B]">{pts.toFixed(1)} pts</span>
                      <span aria-hidden="true" className="text-[#B7B09E]">|</span>
                      <span className={exits > 0 ? 'font-bold text-[#B45309] inline-flex items-center gap-1' : 'text-[#525B63]'}>
                        {exits > 0 && <ShieldAlert className="w-3.5 h-3.5" />}
                        Tab Exits: {exits}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2 text-sm font-medium text-[#1C242B]">
                    <MathText text={q.prompt} />
                  </p>

                  <div className="mt-2 grid grid-cols-1 lg:grid-cols-2 gap-3 text-xs">
                    <div className="p-3 rounded-md bg-[#FAF9F6] border border-[#E5E0D5]">
                      <span className="font-semibold text-[#1C242B]">Answer Path: </span>
                      <span className="text-[#525B63]">
                        Key is <strong className="text-[#174942]">{q.correctOption}</strong> (
                        <MathText text={q.options.find((o) => o.label === q.correctOption)?.text ?? ''} />
                        ).
                        {a?.wrongOptions.length
                          ? ` Earlier incorrect trials: ${a.wrongOptions.join(', ')}.`
                          : isCorrect
                          ? ' Zero incorrect trials.'
                          : ' Not answered.'}
                      </span>
                    </div>
                    <div className="p-3 rounded-md bg-[#FAF9F6] border border-[#E5E0D5]">
                      <span className="font-semibold text-[#174942]">Worked Solution: </span>
                      <span className="text-[#525B63]">
                        <MathText text={q.workedSolution} />
                      </span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
