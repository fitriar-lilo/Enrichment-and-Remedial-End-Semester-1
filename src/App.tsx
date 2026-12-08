import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  EyeOff,
  FileCheck2,
  HelpCircle,
  Send,
  XCircle,
} from 'lucide-react';
import {
  buildRandomizedQuestions,
  TOPIC_ORDER,
  type OptionLetter,
  type WorksheetQuestion,
} from './data/questions';
import { MathDiagram } from './components/MathDiagram';
import { MathText } from './components/MathText';
import { AnalysisDashboard, type EmailSubmissionResult } from './components/AnalysisDashboard';
import { generateWorksheetPdf, type QuestionAttemptState } from './utils/pdfReport';

type WorksheetPhase = 'setup' | 'active' | 'completed';

const CLASS_CHOICES = ['10D', '10E'] as const;

function createInitialAttempts(questions: WorksheetQuestion[]): Record<number, QuestionAttemptState> {
  const initial: Record<number, QuestionAttemptState> = {};
  for (const q of questions) {
    initial[q.id] = {
      trialsUsed: 0,
      wrongOptions: [],
      selectedOption: null,
      isCorrect: false,
      pointsEarned: 0,
      tabExits: 0,
    };
  }
  return initial;
}

function getPointsForTrialNumber(trialNumber: number): number {
  if (trialNumber === 1) return 2.2;
  if (trialNumber === 2) return 2.0;
  if (trialNumber === 3) return 1.9;
  if (trialNumber === 4) return 1.8;
  return 0;
}

export default function App() {
  const [phase, setPhase] = useState<WorksheetPhase>('setup');
  const [studentName, setStudentName] = useState('');
  const [studentClass, setStudentClass] = useState('');
  const [dateStr, setDateStr] = useState(() => new Date().toISOString().slice(0, 10));
  const [setupError, setSetupError] = useState('');

  const [activeQuestions, setActiveQuestions] = useState<WorksheetQuestion[]>(() => buildRandomizedQuestions());
  const [currentIdx, setCurrentIdx] = useState(0);
  const [attempts, setAttempts] = useState<Record<number, QuestionAttemptState>>(() =>
    createInitialAttempts(activeQuestions)
  );
  const [pendingOption, setPendingOption] = useState<OptionLetter | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [confirmEarlySubmit, setConfirmEarlySubmit] = useState(false);
  const [tabNotice, setTabNotice] = useState<string | null>(null);

  const [emailResult, setEmailResult] = useState<EmailSubmissionResult | null>(null);
  const [isSubmittingEmail, setIsSubmittingEmail] = useState(false);

  const currentQuestion = activeQuestions[currentIdx];
  const currentAttempt = attempts[currentQuestion.id];

  // Refs to ensure event listeners always see latest active question without re-binding
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const currentQuestionIdRef = useRef(currentQuestion.id);
  currentQuestionIdRef.current = currentQuestion.id;
  const currentDisplayNumRef = useRef(currentIdx + 1);
  currentDisplayNumRef.current = currentIdx + 1;
  const lastTabExitAtRef = useRef(0);

  // Elapsed timer while worksheet is active
  useEffect(() => {
    if (phase !== 'active') return;
    const timer = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => window.clearInterval(timer);
  }, [phase]);

  // Tab-exit / focus-leave tracker attributed to currentQuestionId
  useEffect(() => {
    const recordTabExit = () => {
      if (phaseRef.current !== 'active') return;
      const now = Date.now();
      if (now - lastTabExitAtRef.current < 500) return;
      lastTabExitAtRef.current = now;
      const qId = currentQuestionIdRef.current;
      const displayNum = currentDisplayNumRef.current;

      setAttempts((prev) => {
        const existing = prev[qId];
        if (!existing) return prev;
        return {
          ...prev,
          [qId]: {
            ...existing,
            tabExits: existing.tabExits + 1,
          },
        };
      });
      setTabNotice(`Tab switch recorded on Question ${displayNum}. Please remain on the worksheet tab.`);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        recordTabExit();
      }
    };

    const handleWindowBlur = () => {
      recordTabExit();
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('blur', handleWindowBlur);

    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('blur', handleWindowBlur);
    };
  }, []);

  // Sync pendingOption when changing question
  useEffect(() => {
    setPendingOption(null);
    setConfirmEarlySubmit(false);
  }, [currentIdx]);

  const summaryMetrics = useMemo(() => {
    let answeredCount = 0;
    let totalScore = 0;
    let totalTabExits = 0;
    activeQuestions.forEach((q) => {
      const a = attempts[q.id];
      if (a?.isCorrect) answeredCount++;
      totalScore += a?.pointsEarned ?? 0;
      totalTabExits += a?.tabExits ?? 0;
    });
    return {
      answeredCount,
      totalScore,
      maxScore: activeQuestions.length * 2.2,
      totalTabExits,
    };
  }, [activeQuestions, attempts]);

  const handleStartWorksheet = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = studentName.trim();
    const cleanClass = studentClass.trim();
    if (!cleanName || (cleanClass !== '10D' && cleanClass !== '10E')) {
      setSetupError('Please enter your full name and select class 10D or 10E before starting.');
      return;
    }
    setSetupError('');
    setStudentName(cleanName);
    setStudentClass(cleanClass);
    setPhase('active');
    setTabNotice(null);
  };

  const handleCheckAnswer = () => {
    if (!pendingOption || currentAttempt.isCorrect) return;
    if (currentAttempt.wrongOptions.includes(pendingOption)) return;

    const nextTrial = currentAttempt.trialsUsed + 1;
    const isMatch = pendingOption === currentQuestion.correctOption;

    setAttempts((prev) => {
      const curr = prev[currentQuestion.id];
      if (!curr || curr.isCorrect) return prev;
      if (isMatch) {
        const pts = getPointsForTrialNumber(nextTrial);
        return {
          ...prev,
          [currentQuestion.id]: {
            ...curr,
            trialsUsed: nextTrial,
            selectedOption: pendingOption,
            isCorrect: true,
            pointsEarned: pts,
          },
        };
      }
      return {
        ...prev,
        [currentQuestion.id]: {
          ...curr,
          trialsUsed: nextTrial,
          selectedOption: pendingOption,
          wrongOptions: [...curr.wrongOptions, pendingOption],
        },
      };
    });
    setPendingOption(null);
  };

  const submitResultsToServer = useCallback(
    async (snapshotAttempts: Record<number, QuestionAttemptState>, snapshotSeconds: number) => {
      setIsSubmittingEmail(true);
      const cleanName = studentName.trim();
      const cleanClass = studentClass.trim();

      let totalScore = 0;
      let firstTryCount = 0;
      let totalTabExits = 0;
      const perQuestionLines: string[] = [];

      const questionResults = activeQuestions.map((q, idx) => {
        const a = snapshotAttempts[q.id];
        const trials = a?.trialsUsed ?? 0;
        const isCorrect = a?.isCorrect ?? false;
        const pts = a?.pointsEarned ?? 0;
        const exits = a?.tabExits ?? 0;
        totalScore += pts;
        if (isCorrect && trials === 1) firstTryCount++;
        totalTabExits += exits;

        perQuestionLines.push(
          `Q${idx + 1} (${q.topic} - ${q.subtopic}): ${isCorrect ? `Trial ${trials}` : 'Incomplete'} | ${pts.toFixed(1)} pts | Tab Exits: ${exits}`
        );

        const analysisNote = isCorrect
          ? trials === 1
            ? 'Mastered on 1st trial.'
            : `Solved on trial ${trials}; remedial review recommended.`
          : 'Not completed.';
        return {
          id: idx + 1,
          topic: q.topic,
          trialsUsed: trials,
          isCorrect,
          selectedOption: a?.selectedOption ?? '',
          correctOption: q.correctOption,
          tabExits: exits,
          analysisNote,
        };
      });

      const maxScore = activeQuestions.length * 2.2;
      const pct = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;

      let serverData: EmailSubmissionResult = {
        ok: false,
        emailStatus: 'client_relay_needed',
        recipientEmail: 'fitriar@semesta.sch.id',
      };

      try {
        const response = await fetch('/api/submit-worksheet', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            studentName: cleanName,
            studentClass: cleanClass,
            dateStr,
            elapsedSeconds: snapshotSeconds,
            questionResults,
          }),
        });
        serverData = (await response.json()) as EmailSubmissionResult;
      } catch {
        // Proceed to direct client email relay below
      }

      if (serverData.emailStatus === 'sent') {
        setEmailResult(serverData);
        setIsSubmittingEmail(false);
        return;
      }

      // Attempt automatic browser-side email relay to fitriar@semesta.sch.id
      try {
        const relayRes = await fetch('https://formsubmit.co/ajax/fitriar@semesta.sch.id', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
          },
          body: JSON.stringify({
            _subject: `[IGCSE 0580] ${cleanName} (Class ${cleanClass}) — Score ${totalScore.toFixed(1)}/${maxScore.toFixed(1)}`,
            _template: 'table',
            _captcha: 'false',
            Student_Name: cleanName,
            Class: cleanClass,
            Date: dateStr,
            Final_Score: `${totalScore.toFixed(1)} / ${maxScore.toFixed(1)} (${pct.toFixed(1)}%)`,
            First_Try_Mastery: `${firstTryCount} / ${activeQuestions.length}`,
            Total_Tab_Exits: String(totalTabExits),
            Submission_Ref: serverData.submissionId || 'DIRECT',
            Question_Breakdown: perQuestionLines.join('\n'),
          }),
        });

        const relayJson = (await relayRes.json()) as { success?: string | boolean; message?: string };
        const isSuccess = relayJson.success === true || relayJson.success === 'true';

        if (relayRes.ok && isSuccess) {
          setEmailResult({
            ok: true,
            submissionId: serverData.submissionId,
            emailStatus: 'sent',
            recipientEmail: 'fitriar@semesta.sch.id',
            message: `Final score and per-question tab-exit report automatically sent to fitriar@semesta.sch.id.`,
          });
          setIsSubmittingEmail(false);
          return;
        }

        const relayMsg = relayJson.message || '';
        if (relayMsg.toLowerCase().includes('activate')) {
          setEmailResult({
            ok: true,
            submissionId: serverData.submissionId,
            emailStatus: 'activation_required',
            recipientEmail: 'fitriar@semesta.sch.id',
            message: `One-time teacher activation required: check fitriar@semesta.sch.id for the FormSubmit confirmation link and click "Activate Form", then click "Send Score Now". You can also send immediately using Open in Gmail below.`,
          });
          setIsSubmittingEmail(false);
          return;
        }
      } catch {
        // Fallback cleanly to Gmail Web / Mail App / Copy buttons
      }

      setEmailResult({
        ok: serverData.ok,
        submissionId: serverData.submissionId,
        emailStatus: 'fallback_ready',
        recipientEmail: 'fitriar@semesta.sch.id',
        message: `${
          serverData.submissionId ? `Saved on server (Ref ${serverData.submissionId}). ` : ''
        }Use "Open in Gmail" or "Copy Report" below to deliver immediately to fitriar@semesta.sch.id.`,
      });
      setIsSubmittingEmail(false);
    },
    [activeQuestions, dateStr, studentClass, studentName]
  );

  const jumpToTopic = (topics: string[]) => {
    const targetIdx = activeQuestions.findIndex((q) => topics.includes(q.topic));
    if (targetIdx >= 0) {
      setCurrentIdx(targetIdx);
    }
  };

  const handleFinishWorksheet = (force = false) => {
    if (!force && summaryMetrics.answeredCount < activeQuestions.length) {
      setConfirmEarlySubmit(true);
      return;
    }
    setConfirmEarlySubmit(false);
    setPhase('completed');
    void submitResultsToServer(attempts, elapsedSeconds);
  };

  const handleRestart = () => {
    const freshQuestions = buildRandomizedQuestions();
    setActiveQuestions(freshQuestions);
    setAttempts(createInitialAttempts(freshQuestions));
    setCurrentIdx(0);
    setPendingOption(null);
    setElapsedSeconds(0);
    setConfirmEarlySubmit(false);
    setTabNotice(null);
    setEmailResult(null);
    setPhase('setup');
  };

  const nextTrialPreviewPts = getPointsForTrialNumber(currentAttempt.trialsUsed + 1);
  const formattedTimer = `${String(Math.floor(elapsedSeconds / 60)).padStart(2, '0')}:${String(
    elapsedSeconds % 60
  ).padStart(2, '0')}`;

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#1C242B]">
      {/* 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-[#B7B09E]/50">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              if (phase === 'completed') setPhase('setup');
            }}
            className="font-display text-lg font-bold tracking-tight text-[#174942] whitespace-nowrap shrink-0"
          >
            IGCSE 0580 Worksheet
          </a>

          {/* Zone 2: Concise single-line navigation links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#525B63]">
            {phase === 'setup' && (
              <>
                <a href="#overview" className="hover:text-[#174942] transition-colors whitespace-nowrap shrink-0">
                  Overview
                </a>
                <a href="#topics" className="hover:text-[#174942] transition-colors whitespace-nowrap shrink-0">
                  Topics
                </a>
                <a href="#scoring" className="hover:text-[#174942] transition-colors whitespace-nowrap shrink-0">
                  Scoring Rules
                </a>
                <a href="#student-entry" className="hover:text-[#174942] transition-colors whitespace-nowrap shrink-0">
                  Student Details
                </a>
              </>
            )}
            {phase === 'active' && (
              <>
                <button
                  type="button"
                  onClick={() => jumpToTopic(['Curved Graphs & Calculus'])}
                  className="hover:text-[#174942] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Graphs
                </button>
                <button
                  type="button"
                  onClick={() => jumpToTopic(['Symmetry'])}
                  className="hover:text-[#174942] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Symmetry
                </button>
                <button
                  type="button"
                  onClick={() => jumpToTopic(['Circle Theorems'])}
                  className="hover:text-[#174942] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Circles
                </button>
                <button
                  type="button"
                  onClick={() => jumpToTopic(['Histograms', 'Cumulative Frequency'])}
                  className="hover:text-[#174942] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Statistics
                </button>
              </>
            )}
            {phase === 'completed' && (
              <>
                <span className="text-[#1C242B] font-semibold whitespace-nowrap shrink-0">
                  Diagnostic Complete
                </span>
                <span className="font-mono tabular-nums whitespace-nowrap shrink-0">
                  {summaryMetrics.totalScore.toFixed(1)} / {summaryMetrics.maxScore.toFixed(1)}
                </span>
              </>
            )}
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="flex items-center shrink-0">
            {phase === 'setup' && (
              <a
                href="#student-entry"
                className="px-4 py-2 rounded-lg bg-[#174942] hover:bg-[#113832] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                Begin Worksheet
              </a>
            )}
            {phase === 'active' && (
              <button
                type="button"
                onClick={() => handleFinishWorksheet(false)}
                className="px-4 py-2 rounded-lg bg-[#174942] hover:bg-[#113832] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Submit Worksheet
              </button>
            )}
            {phase === 'completed' && (
              <button
                type="button"
                onClick={() =>
                  generateWorksheetPdf({
                    studentName,
                    studentClass,
                    dateStr,
                    elapsedSeconds,
                    attempts,
                    questions: activeQuestions,
                    submissionId: emailResult?.submissionId,
                  })
                }
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#174942] hover:bg-[#113832] text-white text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Download className="w-4 h-4" />
                Download PDF
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main id="top" className="flex-1">
        {phase === 'setup' && (
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-12">
            {/* Hero & Student Identity Split */}
            <section id="overview" className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 bg-white border border-[#B7B09E]/60 rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-sm">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#525B63]">
                    <span>Cambridge IGCSE Mathematics 0580</span>
                    <span aria-hidden="true">·</span>
                    <span>Grade 10 Chapters 18–20</span>
                    <span aria-hidden="true">·</span>
                    <span>45 Integer-Result Questions</span>
                  </div>

                  <h1 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-[#1C242B] text-balance">
                    Remedial &amp; Enrichment Interactive Worksheet
                  </h1>

                  <p className="mt-4 text-base text-[#525B63] leading-relaxed max-w-2xl">
                    Practice every key topic from Chapters 18–20 with refreshed numerical problems engineered to produce clean integer solutions. Question order and answer choices are uniquely randomized for every attempt.
                  </p>

                  <div id="topics" className="mt-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E5E0D5]">
                      <div className="text-xs font-semibold text-[#174942]">01. Curved Graphs &amp; Calculus</div>
                      <p className="mt-1 text-xs text-[#525B63]">
                        Parabola turning points, simultaneous intersections, tangents, and derivatives (10 questions).
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E5E0D5]">
                      <div className="text-xs font-semibold text-[#174942]">02. Symmetry &amp; 3D Solids</div>
                      <p className="mt-1 text-xs text-[#525B63]">
                        2D reflection lines, rotational order, and planes of symmetry in prisms (5 questions).
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E5E0D5]">
                      <div className="text-xs font-semibold text-[#174942]">03. Circle Theorems</div>
                      <p className="mt-1 text-xs text-[#525B63]">
                        Chords, semicircles, tangents, cyclic quadrilaterals, and alternate segments (17 questions).
                      </p>
                    </div>
                    <div className="p-4 rounded-lg bg-[#FAF9F6] border border-[#E5E0D5]">
                      <div className="text-xs font-semibold text-[#174942]">04. Histograms &amp; Cumulative Frequency</div>
                      <p className="mt-1 text-xs text-[#525B63]">
                        Frequency density, ogives, quartiles, interquartile range, and percentiles (13 questions).
                      </p>
                    </div>
                  </div>
                </div>

                {/* Scoring System Summary */}
                <div id="scoring" className="mt-8 pt-6 border-t border-[#E5E0D5]">
                  <div className="text-xs font-semibold text-[#1C242B] mb-3">
                    Mastery Scoring System (Max 99.0 Points across 45 Questions)
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 font-mono tabular-nums">
                    <div className="p-3 rounded-lg bg-[#FAF9F6] border border-[#B7B09E]/60">
                      <div className="text-[11px] text-[#525B63]">1st Trial</div>
                      <div className="text-lg font-bold text-[#174942]">2.2 pts</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#FAF9F6] border border-[#B7B09E]/60">
                      <div className="text-[11px] text-[#525B63]">2nd Trial</div>
                      <div className="text-lg font-bold text-[#1C242B]">2.0 pts</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#FAF9F6] border border-[#B7B09E]/60">
                      <div className="text-[11px] text-[#525B63]">3rd Trial</div>
                      <div className="text-lg font-bold text-[#A66A2B]">1.9 pts</div>
                    </div>
                    <div className="p-3 rounded-lg bg-[#FAF9F6] border border-[#B7B09E]/60">
                      <div className="text-[11px] text-[#525B63]">4th Trial</div>
                      <div className="text-lg font-bold text-[#525B63]">1.8 pts</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Student Entry Form */}
              <form
                id="student-entry"
                onSubmit={handleStartWorksheet}
                className="lg:col-span-5 bg-white border border-[#B7B09E]/60 rounded-xl p-6 sm:p-8 flex flex-col justify-between shadow-sm"
              >
                <div className="space-y-5">
                  <div>
                    <div className="text-xs font-semibold text-[#A66A2B]">Student Identification</div>
                    <h2 className="mt-1 text-xl font-bold text-[#1C242B]">Enter Your Name &amp; Class</h2>
                    <p className="mt-1 text-xs text-[#525B63]">
                      Your details appear on the downloadable PDF report and are submitted automatically to <span className="font-medium text-[#1C242B]">fitriar@semesta.sch.id</span>.
                    </p>
                  </div>

                  <div>
                    <label htmlFor="student-name" className="block text-xs font-semibold text-[#1C242B] mb-1.5">
                      Student Full Name
                    </label>
                    <input
                      id="student-name"
                      type="text"
                      required
                      value={studentName}
                      onChange={(e) => setStudentName(e.target.value)}
                      placeholder="e.g., Aisyah Putri Pratama"
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#B7B09E] bg-[#FAF9F6] text-sm text-[#1C242B] placeholder:text-[#8A8476] focus:outline-none focus:ring-2 focus:ring-[#174942] focus:bg-white"
                    />
                  </div>

                  <div>
                    <span className="block text-xs font-semibold text-[#1C242B] mb-1.5">
                      Class / Section
                    </span>
                    <div className="grid grid-cols-2 gap-3" role="radiogroup" aria-label="Class selection">
                      {CLASS_CHOICES.map((cls) => {
                        const isSelected = studentClass === cls;
                        return (
                          <button
                            key={cls}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            onClick={() => setStudentClass(cls)}
                            className={`py-2.5 px-4 rounded-lg border text-sm font-semibold transition-colors flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer ${
                              isSelected
                                ? 'bg-[#174942] text-white border-[#174942]'
                                : 'bg-[#FAF9F6] text-[#1C242B] border-[#B7B09E] hover:border-[#174942] hover:bg-white'
                            }`}
                          >
                            {isSelected && <CheckCircle2 className="w-4 h-4 shrink-0" />}
                            <span>Class {cls}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div>
                    <label htmlFor="worksheet-date" className="block text-xs font-semibold text-[#1C242B] mb-1.5">
                      Date
                    </label>
                    <input
                      id="worksheet-date"
                      type="date"
                      value={dateStr}
                      onChange={(e) => setDateStr(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#B7B09E] bg-[#FAF9F6] text-sm font-mono text-[#1C242B] focus:outline-none focus:ring-2 focus:ring-[#174942] focus:bg-white"
                    />
                  </div>

                  <div className="p-3.5 rounded-lg bg-[#FAF4EB] border border-[#D9A066]/60 text-xs text-[#525B63] space-y-1">
                    <div className="font-semibold text-[#1C242B]">Session Focus Monitoring</div>
                    <p>
                      Switching tabs or leaving this window during the worksheet is automatically logged per question and included in your final teacher analysis.
                    </p>
                  </div>

                  {setupError && (
                    <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700 font-medium">
                      {setupError}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  className="mt-6 w-full py-3 px-5 rounded-lg bg-[#174942] hover:bg-[#113832] text-white text-sm font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                >
                  Start 45-Question Worksheet
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>
            </section>
          </div>
        )}

        {phase === 'active' && (
          <div className="max-w-[1280px] mx-auto px-4 sm:px-6 py-6 space-y-6">
            {/* Student Identity & Live Metrics Bar */}
            <div className="bg-white border border-[#B7B09E]/60 rounded-xl px-5 py-3.5 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3 text-sm">
                <span className="font-bold text-[#1C242B]">{studentName}</span>
                <span aria-hidden="true" className="text-[#B7B09E]">·</span>
                <span className="font-medium text-[#525B63]">{studentClass}</span>
                <span aria-hidden="true" className="text-[#B7B09E]">·</span>
                <span className="font-mono text-xs text-[#525B63] tabular-nums">{dateStr}</span>
              </div>

              <div className="flex flex-wrap items-center gap-5 text-xs font-mono tabular-nums">
                <div className="flex items-center gap-1.5 text-[#525B63]">
                  <Clock className="w-3.5 h-3.5 text-[#D9A066]" />
                  <span>{formattedTimer}</span>
                </div>
                <div>
                  <span className="text-[#525B63]">Completed: </span>
                  <span className="font-bold text-[#1C242B]">
                    {summaryMetrics.answeredCount}/{activeQuestions.length}
                  </span>
                </div>
                <div>
                  <span className="text-[#525B63]">Score: </span>
                  <span className="font-bold text-[#174942]">{summaryMetrics.totalScore.toFixed(1)}</span>
                </div>
                <div className={summaryMetrics.totalTabExits > 0 ? 'text-[#B45309] font-bold' : 'text-[#525B63]'}>
                  Tab Exits: {summaryMetrics.totalTabExits}
                </div>
              </div>
            </div>

            {/* Subtle Focus Exit Notice */}
            {tabNotice && (
              <div className="bg-[#FAF4EB] border border-[#D9A066] rounded-lg px-4 py-2.5 flex items-center justify-between gap-3 text-xs text-[#7C3E0A]">
                <div className="flex items-center gap-2">
                  <EyeOff className="w-4 h-4 shrink-0" />
                  <span>{tabNotice}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setTabNotice(null)}
                  className="text-xs font-semibold underline cursor-pointer shrink-0"
                >
                  Dismiss
                </button>
              </div>
            )}

            {/* Early Submit Warning Banner */}
            {confirmEarlySubmit && (
              <div className="bg-[#FAF4EB] border border-[#D9A066] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                <div className="flex items-start gap-2.5 text-sm text-[#1C242B]">
                  <AlertCircle className="w-5 h-5 text-[#B45309] shrink-0 mt-0.5" />
                  <div>
                    <span className="font-semibold">
                      You have completed {summaryMetrics.answeredCount} of {activeQuestions.length} questions.
                    </span>{' '}
                    <span className="text-[#525B63]">
                      Unanswered questions receive 0 points. Do you want to submit now?
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setConfirmEarlySubmit(false)}
                    className="px-3.5 py-2 rounded-lg border border-[#B7B09E] bg-white text-xs font-medium text-[#1C242B] cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Keep Working
                  </button>
                  <button
                    type="button"
                    onClick={() => handleFinishWorksheet(true)}
                    className="px-3.5 py-2 rounded-lg bg-[#174942] text-white text-xs font-semibold cursor-pointer whitespace-nowrap shrink-0"
                  >
                    Confirm Submit
                  </button>
                </div>
              </div>
            )}

            {/* Two-Zone Interactive Workspace */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Stage: Active Question */}
              <section className="lg:col-span-8 bg-white border border-[#B7B09E]/60 rounded-xl p-6 sm:p-8 shadow-sm space-y-6">
                {/* Question Metadata Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pb-4 border-b border-[#E5E0D5]">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#525B63]">
                    <span className="font-mono font-bold text-sm text-[#174942]">
                      Question {currentIdx + 1} of {activeQuestions.length}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span className="font-medium text-[#1C242B]">{currentQuestion.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{currentQuestion.subtopic}</span>
                    <span aria-hidden="true">·</span>
                    <span>{currentQuestion.track}</span>
                  </div>

                  <div className="text-xs font-mono tabular-nums text-[#525B63]">
                    {currentAttempt.isCorrect ? (
                      <span className="font-semibold text-[#174942]">
                        Earned +{currentAttempt.pointsEarned.toFixed(1)} pts (Trial {currentAttempt.trialsUsed})
                      </span>
                    ) : (
                      <span>
                        Trial {currentAttempt.trialsUsed + 1} value:{' '}
                        <strong className="text-[#A66A2B]">{nextTrialPreviewPts.toFixed(1)} pts</strong>
                      </span>
                    )}
                  </div>
                </div>

                {/* Question Text */}
                <div className="space-y-5">
                  <p className="text-base sm:text-lg font-medium text-[#1C242B] leading-relaxed">
                    <MathText text={currentQuestion.prompt} />
                  </p>

                  {currentQuestion.diagram !== 'none' && (
                    <div className="py-2">
                      <MathDiagram kind={currentQuestion.diagram} />
                    </div>
                  )}
                </div>

                {/* Options Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {currentQuestion.options.map((opt) => {
                    const isWrongTried = currentAttempt.wrongOptions.includes(opt.label);
                    const isSolvedOption =
                      currentAttempt.isCorrect && opt.label === currentQuestion.correctOption;
                    const isSelected = pendingOption === opt.label;
                    const isDisabled = currentAttempt.isCorrect || isWrongTried;

                    let cardStyle =
                      'bg-[#FAF9F6] border-[#B7B09E]/70 hover:border-[#174942] hover:bg-white text-[#1C242B]';
                    if (isSolvedOption) {
                      cardStyle = 'bg-[#EDF5F3] border-[#174942] text-[#174942] ring-1 ring-[#174942]';
                    } else if (isWrongTried) {
                      cardStyle = 'bg-[#F5F2EC] border-[#E5E0D5] text-[#8A8476] opacity-75';
                    } else if (isSelected) {
                      cardStyle = 'bg-[#FAF4EB] border-[#D9A066] ring-2 ring-[#D9A066] text-[#1C242B]';
                    }

                    return (
                      <button
                        key={opt.label}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => setPendingOption(opt.label)}
                        className={`min-h-[52px] p-4 rounded-lg border text-left transition-all flex items-center justify-between gap-3 ${cardStyle} ${
                          isDisabled ? 'cursor-default' : 'cursor-pointer'
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <span
                            className={`w-7 h-7 rounded-md font-mono text-xs font-bold flex items-center justify-center shrink-0 ${
                              isSolvedOption
                                ? 'bg-[#174942] text-white'
                                : isWrongTried
                                ? 'bg-[#E5E0D5] text-[#6B7280]'
                                : isSelected
                                ? 'bg-[#D9A066] text-[#1C242B]'
                                : 'bg-white border border-[#B7B09E] text-[#1C242B]'
                            }`}
                          >
                            {opt.label}
                          </span>
                          <span className={`text-sm font-medium ${isWrongTried ? 'line-through' : ''}`}>
                            <MathText text={opt.text} />
                          </span>
                        </div>

                        {isSolvedOption && (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#174942] shrink-0">
                            <CheckCircle2 className="w-4 h-4" />
                            Correct
                          </span>
                        )}
                        {isWrongTried && (
                          <span className="inline-flex items-center gap-1 text-xs font-medium text-[#991B1B] shrink-0">
                            <XCircle className="w-4 h-4" />
                            Incorrect
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Remedial Feedback / Worked Solution */}
                {!currentAttempt.isCorrect && currentAttempt.trialsUsed > 0 && (
                  <div className="p-4 rounded-lg bg-[#FAF4EB] border border-[#D9A066] text-sm space-y-1">
                    <div className="flex items-center gap-2 font-semibold text-[#92400E]">
                      <HelpCircle className="w-4 h-4 shrink-0" />
                      <span>
                        Trial {currentAttempt.trialsUsed} was incorrect. Try again for{' '}
                        {nextTrialPreviewPts.toFixed(1)} points:
                      </span>
                    </div>
                    <p className="text-xs text-[#525B63] pl-6">
                      <MathText text={currentQuestion.hint} />
                    </p>
                  </div>
                )}

                {currentAttempt.isCorrect && (
                  <div className="p-4 rounded-lg bg-[#EDF5F3] border border-[#174942]/40 text-sm space-y-1">
                    <div className="flex items-center gap-2 font-semibold text-[#174942]">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>
                        Correct on Trial {currentAttempt.trialsUsed} (+{currentAttempt.pointsEarned.toFixed(1)} pts)
                      </span>
                    </div>
                    <p className="text-xs text-[#1C242B] pl-6 leading-relaxed">
                      <strong>Worked Solution:</strong> <MathText text={currentQuestion.workedSolution} />
                    </p>
                  </div>
                )}

                {/* Navigation & Check Bar */}
                <div className="pt-4 border-t border-[#E5E0D5] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      disabled={currentIdx === 0}
                      onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#B7B09E] bg-white hover:bg-[#F3F0EA] text-xs font-medium text-[#1C242B] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" />
                      Previous
                    </button>
                    <button
                      type="button"
                      disabled={currentIdx === activeQuestions.length - 1}
                      onClick={() => setCurrentIdx((i) => Math.min(activeQuestions.length - 1, i + 1))}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#B7B09E] bg-white hover:bg-[#F3F0EA] text-xs font-medium text-[#1C242B] disabled:opacity-40 transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                    >
                      Next
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  {!currentAttempt.isCorrect ? (
                    <button
                      type="button"
                      disabled={!pendingOption}
                      onClick={handleCheckAnswer}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#174942] hover:bg-[#113832] disabled:bg-[#B7B09E] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <FileCheck2 className="w-4 h-4" />
                      Check Answer ({nextTrialPreviewPts.toFixed(1)} pts)
                    </button>
                  ) : currentIdx < activeQuestions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIdx((i) => i + 1)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#D9A066] hover:bg-[#C68D53] text-[#1C242B] text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Continue to Question {currentIdx + 2}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => handleFinishWorksheet(false)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#174942] hover:bg-[#113832] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Send className="w-4 h-4" />
                      Finish &amp; View Analysis
                    </button>
                  )}
                </div>
              </section>

              {/* Right Panel: 45-Question Navigator & Focus Telemetry */}
              <aside className="lg:col-span-4 space-y-5">
                <div className="bg-white border border-[#B7B09E]/60 rounded-xl p-5 shadow-sm space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4 text-[#174942]" />
                      <h2 className="text-sm font-bold text-[#1C242B]">Question Map (1–45)</h2>
                    </div>
                    <span className="text-xs font-mono tabular-nums text-[#525B63]">
                      {summaryMetrics.answeredCount}/{activeQuestions.length}
                    </span>
                  </div>

                  {/* Topic Quick Filter Labels */}
                  <div className="grid grid-cols-9 gap-1.5">
                    {activeQuestions.map((q, idx) => {
                      const a = attempts[q.id];
                      const isActive = idx === currentIdx;
                      let btnClass = 'bg-[#FAF9F6] border-[#E5E0D5] text-[#525B63] hover:border-[#B7B09E]';
                      if (a?.isCorrect && a.trialsUsed === 1) {
                        btnClass = 'bg-[#174942] border-[#174942] text-white';
                      } else if (a?.isCorrect) {
                        btnClass = 'bg-[#D9A066] border-[#D9A066] text-[#1C242B]';
                      } else if ((a?.trialsUsed ?? 0) > 0) {
                        btnClass = 'bg-[#FAF4EB] border-[#D9A066] text-[#92400E]';
                      }

                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setCurrentIdx(idx)}
                          title={`Q${idx + 1}: ${q.topic} (Exits: ${a?.tabExits ?? 0})`}
                          className={`h-8 rounded-md border text-xs font-mono font-semibold tabular-nums transition-all cursor-pointer ${btnClass} ${
                            isActive ? 'ring-2 ring-offset-1 ring-[#1C242B]' : ''
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>

                  {/* Explicit Legend */}
                  <div className="pt-2 border-t border-[#E5E0D5] grid grid-cols-2 gap-2 text-[11px] text-[#525B63]">
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-[#174942] inline-block shrink-0" />
                      <span>1st Try (2.2 pts)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-[#D9A066] inline-block shrink-0" />
                      <span>2nd–4th Try (1.8–2.0)</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-[#FAF4EB] border border-[#D9A066] inline-block shrink-0" />
                      <span>In Progress</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <span className="w-3 h-3 rounded-sm bg-[#FAF9F6] border border-[#E5E0D5] inline-block shrink-0" />
                      <span>Unanswered</span>
                    </div>
                  </div>
                </div>

                {/* Active Question Focus Counter & Topic Overview */}
                <div className="bg-white border border-[#B7B09E]/60 rounded-xl p-5 shadow-sm space-y-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-[#1C242B]">Current Question Focus</span>
                    <span
                      className={`font-mono font-bold tabular-nums ${
                        currentAttempt.tabExits > 0 ? 'text-[#B45309]' : 'text-[#174942]'
                      }`}
                    >
                      {currentAttempt.tabExits} tab {currentAttempt.tabExits === 1 ? 'exit' : 'exits'}
                    </span>
                  </div>
                  <p className="text-xs text-[#525B63]">
                    Leaving this browser tab increments the exit count for the active question and is reported to <span className="font-medium text-[#1C242B]">fitriar@semesta.sch.id</span>.
                  </p>

                  <div className="pt-3 border-t border-[#E5E0D5] space-y-1.5">
                    <div className="text-xs font-semibold text-[#1C242B]">Chapter Progress</div>
                    {TOPIC_ORDER.map((topic) => {
                      const qs = activeQuestions.filter((q) => q.topic === topic);
                      const done = qs.filter((q) => attempts[q.id]?.isCorrect).length;
                      return (
                        <div key={topic} className="flex items-center justify-between text-xs">
                          <span className="text-[#525B63] truncate pr-2">{topic}</span>
                          <span className="font-mono tabular-nums font-semibold text-[#1C242B]">
                            {done}/{qs.length}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleFinishWorksheet(false)}
                    className="mt-2 w-full py-2.5 px-4 rounded-lg bg-[#174942] hover:bg-[#113832] text-white text-xs font-semibold transition-colors flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" />
                    Finish &amp; Submit to Teacher
                  </button>
                </div>
              </aside>
            </div>
          </div>
        )}

        {phase === 'completed' && (
          <AnalysisDashboard
            studentName={studentName}
            studentClass={studentClass}
            dateStr={dateStr}
            elapsedSeconds={elapsedSeconds}
            questions={activeQuestions}
            attempts={attempts}
            emailResult={emailResult}
            isSubmittingEmail={isSubmittingEmail}
            onRetryEmail={() => void submitResultsToServer(attempts, elapsedSeconds)}
            onRestartWorksheet={handleRestart}
          />
        )}
      </main>

      <footer className="border-t border-[#E5E0D5] bg-white py-4 mt-10">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#525B63]">
          <span>IGCSE Mathematics 0580 · Chapters 18–20 Remedial &amp; Enrichment Program</span>
          <span>Reports dispatched to fitriar@semesta.sch.id</span>
        </div>
      </footer>
    </div>
  );
}
