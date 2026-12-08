import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { QUESTIONS, TOPIC_ORDER, type OptionLetter, type TopicName, type WorksheetQuestion } from '../data/questions';
import { latexToPdfText } from '../components/MathText';

export interface QuestionAttemptState {
  trialsUsed: number;
  wrongOptions: OptionLetter[];
  selectedOption: OptionLetter | null;
  isCorrect: boolean;
  pointsEarned: number;
  tabExits: number;
}

export interface PdfReportInput {
  studentName: string;
  studentClass: string;
  dateStr: string;
  elapsedSeconds: number;
  attempts: Record<number, QuestionAttemptState>;
  questions?: WorksheetQuestion[];
  submissionId?: string;
}

interface JsPdfWithAutoTable extends jsPDF {
  lastAutoTable?: {
    finalY: number;
  };
}

export function generateWorksheetPdf(input: PdfReportInput): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' }) as JsPdfWithAutoTable;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 14;
  const questionList = input.questions && input.questions.length > 0 ? input.questions : QUESTIONS;

  const totalScore = questionList.reduce((sum, q) => sum + (input.attempts[q.id]?.pointsEarned ?? 0), 0);
  const maxScore = questionList.length * 2.2;
  const percentage = maxScore > 0 ? (totalScore / maxScore) * 100 : 0;
  const totalTabExits = questionList.reduce((sum, q) => sum + (input.attempts[q.id]?.tabExits ?? 0), 0);
  const firstTryCount = questionList.filter((q) => {
    const a = input.attempts[q.id];
    return a?.isCorrect && a.trialsUsed === 1;
  }).length;
  const elapsedMin = Math.floor(input.elapsedSeconds / 60);
  const elapsedSec = input.elapsedSeconds % 60;

  // 1. Header Banner (Page 1)
  doc.setFillColor(23, 73, 66); // #174942
  doc.rect(0, 0, pageWidth, 31, 'F');
  doc.setFillColor(217, 160, 102); // #D9A066
  doc.rect(0, 31, pageWidth, 1.5, 'F');

  doc.setTextColor(217, 160, 102);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.text('IGCSE MATHEMATICS 0580  |  CHAPTERS 18-20 REMEDIAL & ENRICHMENT REPORT', margin, 11);

  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('Student Diagnostic & Tab-Focus Report', margin, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(235, 232, 224);
  doc.text(
    'Scoring System: 1st Trial = 2.2 pts  |  2nd Trial = 2.0 pts  |  3rd Trial = 1.9 pts  |  4th Trial = 1.8 pts',
    margin,
    27
  );

  // 2. Student Summary Table (prevents any long-name overlap)
  autoTable(doc, {
    startY: 38,
    margin: { left: margin, right: margin, top: 16, bottom: 18 },
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 8.8,
      cellPadding: 2.6,
      textColor: [28, 36, 43],
      lineColor: [183, 176, 158],
      lineWidth: 0.25,
      overflow: 'linebreak',
    },
    columnStyles: {
      0: { cellWidth: 32, fontStyle: 'bold', fillColor: [243, 240, 234] },
      1: { cellWidth: 59, fillColor: [250, 249, 246] },
      2: { cellWidth: 34, fontStyle: 'bold', fillColor: [243, 240, 234] },
      3: { cellWidth: 57, fillColor: [250, 249, 246] },
    },
    body: [
      ['Student Name', input.studentName, 'Class / Section', input.studentClass],
      ['Date', input.dateStr, 'Time Spent', `${elapsedMin}m ${elapsedSec}s`],
      [
        'Final Score',
        `${totalScore.toFixed(1)} / ${maxScore.toFixed(1)} (${percentage.toFixed(1)}%)`,
        '1st-Try Mastery',
        `${firstTryCount} / ${questionList.length} questions`,
      ],
      [
        'Total Tab Exits',
        `${totalTabExits} switches recorded`,
        'Teacher Email',
        'fitriar@semesta.sch.id',
      ],
    ],
  });

  let nextY = (doc.lastAutoTable?.finalY ?? 76) + 8;

  // 3. Topic Mastery Breakdown Table
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(23, 73, 66);
  doc.text('1. Topic Mastery & Remedial Recommendation', margin, nextY);

  const topicRows = TOPIC_ORDER.map((topic: TopicName) => {
    const qs = questionList.filter((q) => q.topic === topic);
    const topicScore = qs.reduce((s, q) => s + (input.attempts[q.id]?.pointsEarned ?? 0), 0);
    const topicMax = qs.length * 2.2;
    const topicFirst = qs.filter((q) => {
      const a = input.attempts[q.id];
      return a?.isCorrect && a.trialsUsed === 1;
    }).length;
    const topicExits = qs.reduce((s, q) => s + (input.attempts[q.id]?.tabExits ?? 0), 0);
    const pct = topicMax > 0 ? (topicScore / topicMax) * 100 : 0;
    const status = pct >= 90 ? 'Enrichment Ready' : pct >= 75 ? 'Consolidate' : 'Remedial Focus';

    return [
      topic,
      `${topicScore.toFixed(1)} / ${topicMax.toFixed(1)} (${pct.toFixed(0)}%)`,
      `${topicFirst} / ${qs.length}`,
      `${topicExits}`,
      status,
    ];
  });

  autoTable(doc, {
    startY: nextY + 3,
    margin: { left: margin, right: margin, top: 16, bottom: 18 },
    theme: 'grid',
    head: [['Topic', 'Score', '1st Try', 'Tab Exits', 'Recommendation']],
    body: topicRows,
    styles: {
      font: 'helvetica',
      fontSize: 8.3,
      cellPadding: 2.4,
      textColor: [28, 36, 43],
      lineColor: [214, 209, 196],
      lineWidth: 0.25,
      overflow: 'linebreak',
      valign: 'middle',
    },
    headStyles: {
      fillColor: [23, 73, 66],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [250, 249, 246],
    },
    columnStyles: {
      0: { cellWidth: 56, fontStyle: 'bold' },
      1: { cellWidth: 36, halign: 'center' },
      2: { cellWidth: 22, halign: 'center' },
      3: { cellWidth: 22, halign: 'center' },
      4: { cellWidth: 46, halign: 'left' },
    },
  });

  nextY = (doc.lastAutoTable?.finalY ?? nextY + 45) + 8;

  // 4. Compact 45-Question Tab-Exit Matrix
  if (nextY + 48 > pageHeight - 18) {
    doc.addPage();
    nextY = 18;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(23, 73, 66);
  doc.text('2. Tab-Exit Count per Question (Q1-Q45)', margin, nextY);

  const matrixRows: string[][] = [];
  for (let rowStart = 0; rowStart < questionList.length; rowStart += 9) {
    const rowCells: string[] = [];
    for (let col = 0; col < 9; col++) {
      const idx = rowStart + col;
      if (idx < questionList.length) {
        const q = questionList[idx];
        const exits = input.attempts[q.id]?.tabExits ?? 0;
        rowCells.push(`Q${idx + 1}: ${exits}`);
      } else {
        rowCells.push('');
      }
    }
    matrixRows.push(rowCells);
  }

  autoTable(doc, {
    startY: nextY + 3,
    margin: { left: margin, right: margin, top: 16, bottom: 18 },
    theme: 'grid',
    body: matrixRows,
    styles: {
      font: 'helvetica',
      fontSize: 7.8,
      cellPadding: 2,
      halign: 'center',
      valign: 'middle',
      lineColor: [214, 209, 196],
      lineWidth: 0.25,
      textColor: [28, 36, 43],
      fillColor: [250, 249, 246],
    },
    columnStyles: {
      0: { cellWidth: 20.2 },
      1: { cellWidth: 20.2 },
      2: { cellWidth: 20.2 },
      3: { cellWidth: 20.2 },
      4: { cellWidth: 20.2 },
      5: { cellWidth: 20.2 },
      6: { cellWidth: 20.2 },
      7: { cellWidth: 20.2 },
      8: { cellWidth: 20.4 },
    },
    didParseCell: (data) => {
      const txt = String(data.cell.raw ?? '');
      const parts = txt.split(':');
      const count = parts.length === 2 ? Number(parts[1].trim()) : 0;
      if (count > 0) {
        data.cell.styles.fillColor = [250, 244, 235];
        data.cell.styles.textColor = [146, 64, 14];
        data.cell.styles.fontStyle = 'bold';
      }
    },
  });

  nextY = (doc.lastAutoTable?.finalY ?? nextY + 35) + 8;

  // 5. Detailed Per-Question Diagnostic Analysis Table
  if (nextY + 26 > pageHeight - 18) {
    doc.addPage();
    nextY = 18;
  }

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(23, 73, 66);
  doc.text('3. Per-Question Diagnostic Analysis & Worked Solutions', margin, nextY);

  const detailRows = questionList.map((q, idx) => {
    const attempt = input.attempts[q.id];
    const trials = attempt?.trialsUsed ?? 0;
    const pts = attempt?.pointsEarned ?? 0;
    const exits = attempt?.tabExits ?? 0;
    const isCorrect = attempt?.isCorrect ?? false;

    const resultStr = isCorrect ? `Try ${trials}` : 'Unans.';
    const ansStr = attempt?.selectedOption
      ? `${attempt.selectedOption} / ${q.correctOption}`
      : `- / ${q.correctOption}`;
    const statusNote =
      isCorrect && trials === 1
        ? 'Mastered on 1st trial.'
        : isCorrect
        ? `Solved in ${trials} trials (remedial review advised).`
        : 'Not completed.';

    const cleanPrompt = latexToPdfText(q.prompt);
    const cleanSolution = latexToPdfText(q.workedSolution);

    return [
      `Q${idx + 1}`,
      `${q.topic}\n(${q.subtopic})`,
      resultStr,
      pts.toFixed(1),
      `${exits}`,
      ansStr,
      `${cleanPrompt}\n[${statusNote}] Solution: ${cleanSolution}`,
    ];
  });

  autoTable(doc, {
    startY: nextY + 3,
    margin: { left: margin, right: margin, top: 16, bottom: 18 },
    theme: 'grid',
    showHead: 'everyPage',
    rowPageBreak: 'avoid',
    head: [['Q#', 'Topic / Subtopic', 'Result', 'Pts', 'Exits', 'Ans/Key', 'Question & Diagnostic Solution']],
    body: detailRows,
    styles: {
      font: 'helvetica',
      fontSize: 7.5,
      cellPadding: 2.2,
      textColor: [28, 36, 43],
      lineColor: [214, 209, 196],
      lineWidth: 0.22,
      overflow: 'linebreak',
      valign: 'top',
    },
    headStyles: {
      fillColor: [23, 73, 66],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
      fontSize: 7.8,
      valign: 'middle',
    },
    alternateRowStyles: {
      fillColor: [250, 249, 246],
    },
    columnStyles: {
      0: { cellWidth: 11, halign: 'center', fontStyle: 'bold' },
      1: { cellWidth: 34, halign: 'left' },
      2: { cellWidth: 16, halign: 'center' },
      3: { cellWidth: 12, halign: 'right' },
      4: { cellWidth: 12, halign: 'center' },
      5: { cellWidth: 16, halign: 'center' },
      6: { cellWidth: 81, halign: 'left' },
    },
    didParseCell: (data) => {
      if (data.section === 'body' && data.column.index === 4) {
        const exitsVal = Number(data.cell.raw ?? 0);
        if (exitsVal > 0) {
          data.cell.styles.textColor = [146, 64, 14];
          data.cell.styles.fillColor = [250, 244, 235];
          data.cell.styles.fontStyle = 'bold';
        } else {
          data.cell.styles.textColor = [23, 73, 66];
        }
      }
      if (data.section === 'body' && data.column.index === 2) {
        const txt = String(data.cell.raw ?? '');
        if (txt === 'Try 1') {
          data.cell.styles.textColor = [23, 73, 66];
          data.cell.styles.fontStyle = 'bold';
        } else if (txt === 'Unans.') {
          data.cell.styles.textColor = [185, 28, 28];
        } else {
          data.cell.styles.textColor = [166, 106, 43];
        }
      }
    },
  });

  // 6. Clean Footers on All Pages
  const totalPages = doc.getNumberOfPages();
  for (let p = 1; p <= totalPages; p++) {
    doc.setPage(p);
    doc.setDrawColor(214, 209, 196);
    doc.line(margin, pageHeight - 13, pageWidth - margin, pageHeight - 13);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(110, 108, 102);
    doc.text(
      `IGCSE 0580 Worksheet  |  ${input.studentName} (${input.studentClass})  |  Sent to fitriar@semesta.sch.id${
        input.submissionId ? `  |  Ref: ${input.submissionId}` : ''
      }`,
      margin,
      pageHeight - 8.5
    );
    doc.text(`Page ${p} of ${totalPages}`, pageWidth - margin, pageHeight - 8.5, { align: 'right' });
  }

  const safeName = input.studentName.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'Student';
  const safeClass = input.studentClass.replace(/[^a-z0-9]+/gi, '_').replace(/^_|_$/g, '') || 'Grade10';
  doc.save(`${safeName}_${safeClass}_IGCSE0580_Report.pdf`);
}
