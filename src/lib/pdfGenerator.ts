import { DEVELOPER_CREDITS, type CertificateRecord } from '../shared/engineering';

function sanitizePdfText(input: string): string {
  return input
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/\u2265/g, '>=')
    .replace(/\u00b7/g, '|')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)');
}

function wrapText(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= maxChars) {
      current = `${current} ${word}`;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);
  return lines;
}

function estimateTextWidth(text: string, fontSize: number, font: 'F1' | 'F2' | 'F3' = 'F1'): number {
  const avgFactor = font === 'F3' ? 0.6 : font === 'F2' ? 0.54 : 0.49;
  return text.length * fontSize * avgFactor;
}

function rgbColor(hex: string): string {
  const clean = hex.replace('#', '');
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  return `${r.toFixed(3)} ${g.toFixed(3)} ${b.toFixed(3)}`;
}

export function buildCertificatePdfBytes(params: {
  certificate: CertificateRecord;
  badges: string[];
}): Uint8Array {
  const { certificate, badges } = params;
  const pageWidth = 841.89; // A4 Landscape (297 mm) in pt
  const pageHeight = 595.28; // A4 Landscape (210 mm) in pt
  const centerX = pageWidth / 2;

  const ops: string[] = [];

  const fillRect = (x: number, y: number, w: number, h: number, hex: string) => {
    ops.push(`${rgbColor(hex)} rg`);
    ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re f`);
  };

  const strokeRect = (x: number, y: number, w: number, h: number, hex: string, lineWidth = 1) => {
    ops.push(`${lineWidth.toFixed(2)} w`);
    ops.push(`${rgbColor(hex)} RG`);
    ops.push(`${x.toFixed(2)} ${y.toFixed(2)} ${w.toFixed(2)} ${h.toFixed(2)} re S`);
  };

  const drawLine = (x1: number, y1: number, x2: number, y2: number, hex: string, lineWidth = 0.8) => {
    ops.push(`${lineWidth.toFixed(2)} w`);
    ops.push(`${rgbColor(hex)} RG`);
    ops.push(`${x1.toFixed(2)} ${y1.toFixed(2)} m ${x2.toFixed(2)} ${y2.toFixed(2)} l S`);
  };

  const drawText = (
    text: string,
    x: number,
    y: number,
    size: number,
    font: 'F1' | 'F2' | 'F3' = 'F1',
    hex = '#0F172A'
  ) => {
    const safe = sanitizePdfText(text);
    ops.push('BT');
    ops.push(`/${font} ${size} Tf`);
    ops.push(`${rgbColor(hex)} rg`);
    ops.push(`1 0 0 1 ${x.toFixed(2)} ${y.toFixed(2)} Tm`);
    ops.push(`(${safe}) Tj`);
    ops.push('ET');
  };

  const drawCenteredAt = (
    text: string,
    cx: number,
    y: number,
    size: number,
    font: 'F1' | 'F2' | 'F3' = 'F1',
    hex = '#0F172A'
  ) => {
    const safe = sanitizePdfText(text);
    const width = estimateTextWidth(safe, size, font);
    drawText(text, Math.max(36, cx - width / 2), y, size, font, hex);
  };

  // White paper background & double formal certificate border
  fillRect(0, 0, pageWidth, pageHeight, '#FFFFFF');
  const outerMargin = 22;
  const innerMargin = 30;
  const innerW = pageWidth - outerMargin * 2;
  strokeRect(outerMargin, outerMargin, innerW, pageHeight - outerMargin * 2, '#0F172A', 1.8);
  strokeRect(
    innerMargin,
    innerMargin,
    pageWidth - innerMargin * 2,
    pageHeight - innerMargin * 2,
    '#CBD5E1',
    0.75
  );

  // Clean architectural corner brackets inside frame
  const cornerInset = 36;
  const cornerLen = 14;
  const topY = pageHeight - cornerInset;
  const rightX = pageWidth - cornerInset;
  drawLine(cornerInset, topY, cornerInset + cornerLen, topY, '#0E7490', 1.4);
  drawLine(cornerInset, topY, cornerInset, topY - cornerLen, '#0E7490', 1.4);
  drawLine(rightX, topY, rightX - cornerLen, topY, '#0E7490', 1.4);
  drawLine(rightX, topY, rightX, topY - cornerLen, '#0E7490', 1.4);
  drawLine(cornerInset, cornerInset, cornerInset + cornerLen, cornerInset, '#0E7490', 1.4);
  drawLine(cornerInset, cornerInset, cornerInset, cornerInset + cornerLen, '#0E7490', 1.4);
  drawLine(rightX, cornerInset, rightX - cornerLen, cornerInset, '#0E7490', 1.4);
  drawLine(rightX, cornerInset, rightX, cornerInset + cornerLen, '#0E7490', 1.4);

  // Top & bottom tri-color brand accent stripes (#2DCED9, #75C98A, #EFC62D)
  fillRect(outerMargin, pageHeight - outerMargin - 6, innerW / 3, 6, '#2DCED9');
  fillRect(outerMargin + innerW / 3, pageHeight - outerMargin - 6, innerW / 3, 6, '#75C98A');
  fillRect(outerMargin + (innerW * 2) / 3, pageHeight - outerMargin - 6, innerW / 3, 6, '#EFC62D');

  fillRect(outerMargin, outerMargin, innerW / 3, 5, '#2DCED9');
  fillRect(outerMargin + innerW / 3, outerMargin, innerW / 3, 5, '#75C98A');
  fillRect(outerMargin + (innerW * 2) / 3, outerMargin, innerW / 3, 5, '#EFC62D');

  // Formal Academic Header
  drawCenteredAt(
    'PRODUCT MATCH  |  INDUSTRIAL ENGINEERING SIMULATION',
    centerX,
    pageHeight - 54,
    8.5,
    'F2',
    '#0E7490'
  );
  drawCenteredAt(
    'IISE Body of Knowledge - Area 13: Product Design and Development',
    centerX,
    pageHeight - 68,
    8,
    'F1',
    '#475569'
  );
  drawCenteredAt(
    'CERTIFICATE OF COMPLETION',
    centerX,
    pageHeight - 100,
    24,
    'F2',
    '#0F172A'
  );
  drawLine(centerX - 110, pageHeight - 112, centerX + 110, pageHeight - 112, '#CBD5E1', 1.0);

  // Recipient Recognition
  drawCenteredAt(
    'This certificate is proudly awarded to',
    centerX,
    pageHeight - 132,
    10.5,
    'F1',
    '#475569'
  );
  drawCenteredAt(certificate.playerName, centerX, pageHeight - 164, 25, 'F2', '#0F172A');
  drawLine(centerX - 150, pageHeight - 174, centerX + 150, pageHeight - 174, '#2DCED9', 1.4);

  // Formal Achievement Citation
  const citation =
    'For successfully completing all three Industrial Engineering product-design challenges (Water Bottle, Study Lamp, and School Bag) using the Weighted Scoring Model (WSM) while satisfying all customer requirements and production budget limits.';
  const citationLines = wrapText(citation, 108);
  citationLines.slice(0, 2).forEach((line, idx) => {
    drawCenteredAt(line, centerX, pageHeight - 194 - idx * 14, 9.5, 'F1', '#334155');
  });

  // Completion Details Strip (4 aligned columns)
  const contentX = 48;
  const contentW = pageWidth - contentX * 2;
  const metricsY = 324;
  const metricsH = 46;
  fillRect(contentX, metricsY, contentW, metricsH, '#F8FAFC');
  strokeRect(contentX, metricsY, contentW, metricsH, '#CBD5E1', 0.8);

  const formattedDate = new Date(certificate.completedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const metricCols = [
    { label: 'COMPLETION DATE', value: formattedDate },
    { label: 'AVERAGE WSM SCORE', value: `${certificate.averageWsm.toFixed(2)} / 10.00` },
    { label: 'TOTAL BUDGET SAVED', value: `$${certificate.totalCostSaved.toFixed(2)}` },
    { label: 'CERTIFICATE REFERENCE', value: certificate.certificateRef },
  ];
  const colW = contentW / 4;
  metricCols.forEach((m, idx) => {
    const colCenter = contentX + idx * colW + colW / 2;
    if (idx > 0) {
      drawLine(contentX + idx * colW, metricsY + 8, contentX + idx * colW, metricsY + metricsH - 8, '#E2E8F0', 0.7);
    }
    drawCenteredAt(m.label, colCenter, metricsY + 29, 7.2, 'F2', '#64748B');
    drawCenteredAt(m.value, colCenter, metricsY + 12, 10, 'F3', idx === 1 ? '#0E7490' : '#0F172A');
  });

  // Verified Mission Performance (3 side-by-side level cards)
  drawText('VERIFIED MISSION PERFORMANCE', contentX, 304, 8.5, 'F2', '#475569');

  const productNames: Record<string, string> = {
    bottle: 'Water Bottle',
    lamp: 'Study Lamp',
    bag: 'School Bag',
  };
  const cardTopColors = ['#2DCED9', '#75C98A', '#EFC62D'];
  const cardGap = 14;
  const cardW = (contentW - cardGap * 2) / 3;
  const cardY = 204;
  const cardH = 92;

  const sortedResults = [...certificate.levelResults].sort((a, b) => a.level - b.level);
  sortedResults.forEach((res, idx) => {
    const cx = contentX + idx * (cardW + cardGap);
    fillRect(cx, cardY, cardW, cardH, '#F8FAFC');
    strokeRect(cx, cardY, cardW, cardH, '#CBD5E1', 0.75);
    fillRect(cx, cardY + cardH - 3, cardW, 3, cardTopColors[idx % cardTopColors.length]);

    const prodTitle = productNames[res.productType] ?? res.productType;
    drawText(`Level ${res.level}: ${prodTitle}`, cx + 10, cardY + 72, 9, 'F2', '#0F172A');
    const missionLabel =
      res.missionTitle.length > 38 ? `${res.missionTitle.slice(0, 35)}...` : res.missionTitle;
    drawText(missionLabel, cx + 10, cardY + 59, 7.8, 'F1', '#0E7490');
    drawLine(cx + 10, cardY + 50, cx + cardW - 10, cardY + 50, '#E2E8F0', 0.6);

    drawText(`WSM Score: ${res.wsmScore.toFixed(2)} / 10.00`, cx + 10, cardY + 36, 8.5, 'F3', '#0F172A');
    drawText(
      `Cost: $${res.totalCost.toFixed(2)} / $${res.budget.toFixed(2)}`,
      cx + 10,
      cardY + 23,
      8.2,
      'F3',
      '#334155'
    );
    drawText(
      `F ${res.functionalityScore.toFixed(1)} | Q ${res.materialQualityScore.toFixed(1)} | C ${res.costEfficiencyScore.toFixed(1)}`,
      cx + 10,
      cardY + 10,
      7.8,
      'F3',
      '#475569'
    );
  });

  // Earned Achievements Band (wrap all badges cleanly across lines without truncation)
  const uniqueBadges = Array.from(new Set(badges));
  const displayBadges =
    uniqueBadges.length > 0
      ? uniqueBadges
      : ['Hydration Engineer', 'Illumination Architect', 'Ergonomic Carry Specialist'];

  const badgeFontSize = 8.4;
  const badgePrefix = 'EARNED ACHIEVEMENTS:';
  const badgePrefixX = contentX + 12;
  const badgeTextX = contentX + 132;
  const maxBadgeLineWidth = contentX + contentW - 12 - badgeTextX;
  const separator = '  |  ';

  const fitsWidth = (text: string) =>
    estimateTextWidth(sanitizePdfText(text), badgeFontSize, 'F1') <= maxBadgeLineWidth;

  const badgeLines: string[] = [];
  const singleLine = displayBadges.join(separator);
  if (fitsWidth(singleLine)) {
    badgeLines.push(singleLine);
  } else {
    // Try an even 2-line split first so all badges look balanced inside the box
    const mid = Math.ceil(displayBadges.length / 2);
    const firstHalf = displayBadges.slice(0, mid).join(separator);
    const secondHalf = displayBadges.slice(mid).join(separator);
    if (fitsWidth(firstHalf) && fitsWidth(secondHalf)) {
      badgeLines.push(firstHalf, secondHalf);
    } else {
      let current = '';
      for (const badge of displayBadges) {
        const candidate = current ? `${current}${separator}${badge}` : badge;
        if (fitsWidth(candidate)) {
          current = candidate;
        } else {
          if (current) badgeLines.push(current);
          current = badge;
        }
      }
      if (current) badgeLines.push(current);
    }
  }

  const lineStep = 13.5;
  const badgeBoxH = badgeLines.length > 1 ? 40 : 32;
  const badgeBoxY = badgeLines.length > 1 ? 152 : 158;
  fillRect(contentX, badgeBoxY, contentW, badgeBoxH, '#F8FAFC');
  strokeRect(contentX, badgeBoxY, contentW, badgeBoxH, '#CBD5E1', 0.75);

  const firstLineY =
    badgeLines.length > 1
      ? badgeBoxY + badgeBoxH - 15.5
      : badgeBoxY + 12;

  drawText(badgePrefix, badgePrefixX, firstLineY, 8, 'F2', '#0F172A');
  badgeLines.forEach((line, idx) => {
    drawText(line, badgeTextX, firstLineY - idx * lineStep, badgeFontSize, 'F1', '#334155');
  });

  // Simulation Developers Footer (3 evenly balanced centered columns)
  drawCenteredAt('SIMULATION DEVELOPERS', centerX, 134, 8, 'F2', '#64748B');
  const sigColW = contentW / 3;
  DEVELOPER_CREDITS.forEach((dev, idx) => {
    const colCenter = contentX + idx * sigColW + sigColW / 2;
    drawLine(colCenter - 85, 96, colCenter + 85, 96, '#94A3B8', 0.8);
    drawCenteredAt(`${idx + 1}. ${dev.name}`, colCenter, 80, 9, 'F2', '#0F172A');
    drawCenteredAt(`NIM ${dev.nim}`, colCenter, 66, 8.2, 'F3', '#64748B');
  });

  const contentStream = ops.join('\n');
  const encoder = new TextEncoder();
  const streamByteLength = encoder.encode(contentStream).length;

  const objects: string[] = [
    '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
    '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
    `3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] /Resources << /Font << /F1 4 0 R /F2 5 0 R /F3 6 0 R >> >> /Contents 7 0 R >>\nendobj\n`,
    '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>\nendobj\n',
    '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>\nendobj\n',
    '6 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Courier /Encoding /WinAnsiEncoding >>\nendobj\n',
    `7 0 obj\n<< /Length ${streamByteLength} >>\nstream\n${contentStream}\nendstream\nendobj\n`,
  ];

  const header = '%PDF-1.4\n';
  const parts: Uint8Array[] = [encoder.encode(header)];
  const offsets: number[] = [0];
  let currentOffset = parts[0].length;

  for (const objStr of objects) {
    offsets.push(currentOffset);
    const bytes = encoder.encode(objStr);
    parts.push(bytes);
    currentOffset += bytes.length;
  }

  const xrefOffset = currentOffset;
  let xref = `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i < offsets.length; i++) {
    xref += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  const trailer = `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  parts.push(encoder.encode(xref + trailer));

  const totalBytes = parts.reduce((sum, p) => sum + p.length, 0);
  const output = new Uint8Array(totalBytes);
  let pos = 0;
  for (const p of parts) {
    output.set(p, pos);
    pos += p.length;
  }

  return output;
}

export function downloadCertificatePdf(params: {
  certificate: CertificateRecord;
  badges: string[];
  filename?: string;
}): void {
  const bytes = buildCertificatePdfBytes(params);
  const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
  const blob = new Blob([buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);

  const safeName = params.certificate.playerName
    .trim()
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const downloadName =
    params.filename ??
    (safeName ? `Product_Match_${safeName}_Results.pdf` : 'Product_Match_Player_Results.pdf');

  const link = document.createElement('a');
  link.href = url;
  link.download = downloadName;
  link.rel = 'noopener';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 4000);
}
