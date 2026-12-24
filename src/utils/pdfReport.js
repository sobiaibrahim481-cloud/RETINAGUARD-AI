/**
 * Clinical PDF Report Generator powered by jsPDF.
 * Produces a structured, hospital-grade screening summary with patient metadata,
 * risk classification, multi-class probability bars, Grad-CAM & CLAHE imagery,
 * clinical guidance, and legal disclaimer.
 */

import { jsPDF } from 'jspdf';
import { DISEASE_GUIDE, DISEASE_KEYS, RISK_LEVELS } from '../data/diseases';
import {
  composeGradCamForPdf,
  generateClaheImage,
  generateGradCamHeatmap,
  toPdfDataUrl,
} from './imageProcessing';

export async function downloadClinicalPdfReport(result, gradCamOpacity = 0.55) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 15;
  const contentWidth = pageWidth - margin * 2;

  const diseaseInfo = DISEASE_GUIDE[result.predictedClass] || DISEASE_GUIDE.Normal;
  const riskMeta = RISK_LEVELS[result.riskLevel] || RISK_LEVELS[diseaseInfo.riskKey];
  const confidence = Number(result.confidence || 0);
  const isBorderline = confidence < 70;

  // --- Header Band ---
  doc.setFillColor(13, 148, 136); // #0d9488
  doc.rect(0, 0, pageWidth, 28, 'F');

  doc.setFillColor(2, 132, 199); // subtle accent strip
  doc.rect(0, 28, pageWidth, 2, 'F');

  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(17);
  doc.text('RetinaGuard AI', margin, 12.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Automated Ophthalmic Screening & Explainable Retinal Analysis Report', margin, 19);

  doc.setFontSize(8.5);
  doc.text(`Report ID: ${result.id || 'RG-REPORT'}`, pageWidth - margin, 12.5, { align: 'right' });
  const dateStr = result.timestamp
    ? new Date(result.timestamp).toLocaleString()
    : new Date().toLocaleString();
  doc.text(`Generated: ${dateStr}`, pageWidth - margin, 19, { align: 'right' });

  let y = 39;

  // --- Patient & Scan Metadata Box ---
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, y, contentWidth, 20, 2.5, 2.5, 'FD');

  doc.setFontSize(7.5);
  doc.setTextColor(100, 116, 139);
  doc.setFont('helvetica', 'bold');
  doc.text('PATIENT NAME', margin + 5, y + 6);
  doc.text('AGE', margin + 62, y + 6);
  doc.text('SOURCE FILE', margin + 88, y + 6);
  doc.text('MODEL ENGINE', margin + 135, y + 6);

  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'normal');
  doc.text(String(result.patientName || 'Anonymous Patient').slice(0, 28), margin + 5, y + 13);
  doc.text(String(result.patientAge || 'N/A'), margin + 62, y + 13);
  doc.text(String(result.fileName || 'fundus_scan.jpg').slice(0, 22), margin + 88, y + 13);
  doc.text('DenseNet121 + Grad-CAM', margin + 135, y + 13);

  y += 27;

  // --- Primary Finding Highlight Card ---
  doc.setFillColor(255, 255, 255);
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(margin, y, contentWidth, 26, 2.5, 2.5, 'FD');

  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(100, 116, 139);
  doc.text('PRIMARY AI SCREENING FINDING', margin + 5, y + 7);

  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text(result.predictedClass, margin + 5, y + 16);

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(71, 85, 105);
  doc.text(`Model Confidence: ${confidence.toFixed(1)}%`, margin + 5, y + 22);

  // Risk badge pill
  const [br, bg, bb] = riskMeta.badgeHex;
  doc.setFillColor(br, bg, bb);
  doc.roundedRect(pageWidth - margin - 42, y + 7, 37, 10, 2, 2, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.text(riskMeta.label, pageWidth - margin - 23.5, y + 13.5, { align: 'center' });

  y += 32;

  // --- Optional Borderline Warning ---
  if (isBorderline) {
    doc.setFillColor(255, 247, 237);
    doc.setDrawColor(251, 146, 60);
    doc.roundedRect(margin, y, contentWidth, 12, 2, 2, 'FD');
    doc.setTextColor(154, 52, 18);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.text(
      'BORDERLINE CONFIDENCE ALERT (< 70%): Manual ophthalmologist review is strongly recommended.',
      margin + 4,
      y + 7.5
    );
    y += 17;
  }

  // --- Visual Explainability Trio (Original | Grad-CAM | CLAHE) ---
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Visual Explainability & Preprocessing', margin, y);
  y += 4;

  const boxSize = 55;
  const gap = (contentWidth - boxSize * 3) / 2;

  try {
    const srcImg = result.sourceImage || diseaseInfo.image;
    const origUrl = await toPdfDataUrl(srcImg, 360);
    const heatRaw =
      result.gradcamImage || (await generateGradCamHeatmap(srcImg, result.predictedClass, 360));
    const gradUrl = result.gradcamImage
      ? result.gradcamImage
      : await composeGradCamForPdf(srcImg, heatRaw, gradCamOpacity, 360);
    const claheUrl = result.claheImage || (await generateClaheImage(srcImg, 360));

    const panels = [
      { title: 'Original Fundus Scan', img: origUrl },
      { title: `Grad-CAM Heatmap (${Math.round(gradCamOpacity * 100)}%)`, img: gradUrl },
      { title: 'CLAHE Enhanced Vessels', img: claheUrl },
    ];

    panels.forEach((panel, i) => {
      const px = margin + i * (boxSize + gap);
      doc.setFillColor(15, 23, 42);
      doc.roundedRect(px, y, boxSize, boxSize, 2, 2, 'F');
      doc.addImage(panel.img, 'JPEG', px + 1.5, y + 1.5, boxSize - 3, boxSize - 3);
      doc.setTextColor(71, 85, 105);
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(8);
      doc.text(panel.title, px + boxSize / 2, y + boxSize + 5, { align: 'center' });
    });
    y += boxSize + 13;
  } catch {
    doc.setFontSize(8.5);
    doc.setTextColor(100, 116, 139);
    doc.text('Image snapshots could not be embedded in this offline export.', margin, y + 8);
    y += 16;
  }

  // --- Multi-Class Probability Distribution ---
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Multi-Class Probability Distribution', margin, y);
  y += 6;

  DISEASE_KEYS.forEach((key) => {
    const val = Number(result.probabilities?.[key] ?? 0);
    const isTop = key === result.predictedClass;
    doc.setFont('helvetica', isTop ? 'bold' : 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);
    doc.text(key, margin, y + 3.5);

    const barX = margin + 45;
    const barW = contentWidth - 65;
    doc.setFillColor(241, 245, 249);
    doc.roundedRect(barX, y, barW, 4.5, 1.5, 1.5, 'F');

    if (isTop) {
      doc.setFillColor(13, 148, 136);
    } else {
      doc.setFillColor(148, 163, 184);
    }
    const fillW = Math.max(1.5, (Math.min(100, val) / 100) * barW);
    doc.roundedRect(barX, y, fillW, 4.5, 1.5, 1.5, 'F');

    doc.text(`${val.toFixed(1)}%`, pageWidth - margin, y + 3.5, { align: 'right' });
    y += 7.5;
  });

  y += 4;

  // --- Clinical Summary ---
  doc.setTextColor(15, 23, 42);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.text('Clinical Summary', margin, y);
  y += 5;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(51, 65, 85);
  const summaryLines = doc.splitTextToSize(
    result.clinicalSummary || diseaseInfo.overview,
    contentWidth
  );
  doc.text(summaryLines, margin, y);
  y += summaryLines.length * 4.2 + 5;

  // --- Two-Column Symptoms & Recommended Next Steps ---
  const colW = (contentWidth - 8) / 2;
  const colStartY = y;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9.5);
  doc.setTextColor(15, 23, 42);
  doc.text('Symptoms to Watch', margin, colStartY);
  doc.text('Recommended Next Steps', margin + colW + 8, colStartY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(51, 65, 85);

  let ly = colStartY + 5;
  const symptoms = result.symptoms || diseaseInfo.symptoms;
  symptoms.slice(0, 4).forEach((s) => {
    const lines = doc.splitTextToSize(`• ${s}`, colW);
    doc.text(lines, margin, ly);
    ly += lines.length * 3.8 + 1.5;
  });

  let ry = colStartY + 5;
  const steps = result.nextSteps || diseaseInfo.nextSteps;
  steps.slice(0, 4).forEach((s) => {
    const lines = doc.splitTextToSize(`• ${s}`, colW);
    doc.text(lines, margin + colW + 8, ry);
    ry += lines.length * 3.8 + 1.5;
  });

  // --- Medical Disclaimer Footer ---
  const footerY = 272;
  doc.setFillColor(248, 250, 252);
  doc.setDrawColor(226, 232, 240);
  doc.roundedRect(margin, footerY, contentWidth, 15, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7);
  doc.setTextColor(71, 85, 105);
  doc.text('MEDICAL DISCLAIMER:', margin + 3, footerY + 5.5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.8);
  doc.text(
    'RetinaGuard AI is an academic & screening-support tool intended solely for preliminary informational use. It is NOT a substitute for professional medical diagnosis, clinical examination, or treatment by a qualified ophthalmologist.',
    margin + 3,
    footerY + 10,
    { maxWidth: contentWidth - 6 }
  );

  const safeName = (result.patientName || 'patient').replace(/[^a-z0-9]/gi, '_').toLowerCase();
  doc.save(`RetinaGuard_AI_${safeName}_${result.id || 'report'}.pdf`);
}
