import fs from 'fs';
import path from 'path';
import { pathToFileURL } from 'url';
import type PDFDocument from 'pdfkit';
import type { CvPdfTemplate, PublicCvPayload } from '../database/cmsTypes';

const dynamicImport = new Function('specifier', 'return import(specifier)') as <T>(
  specifier: string
) => Promise<T>;

type DocInstance = InstanceType<typeof PDFDocument>;
type IconKind = 'user' | 'pin' | 'phone' | 'globe' | 'mail' | 'gear' | 'edu' | 'work' | 'cert' | 'code' | 'lang' | 'refs';

interface CvPalette {
  sidebarBg: string;
  accent: string;
  accentInk: string;
  headingInk: string;
  bodyInk: string;
  mutedInk: string;
  sidebarText: string;
  sidebarMuted: string;
  subtleBorder: string;
}

const PALETTES: Record<CvPdfTemplate, CvPalette> = {
  executive: {
    sidebarBg: '#04152D',
    accent: '#F7B93E',
    accentInk: '#04152D',
    headingInk: '#04152D',
    bodyInk: '#334155',
    mutedInk: '#64748B',
    sidebarText: '#F8FAFC',
    sidebarMuted: '#CBD5E1',
    subtleBorder: '#E2E8F0'
  },
  'modern-emerald': {
    sidebarBg: '#04251C',
    accent: '#34D399',
    accentInk: '#04251C',
    headingInk: '#064E3B',
    bodyInk: '#334155',
    mutedInk: '#64748B',
    sidebarText: '#F8FAFC',
    sidebarMuted: '#CBD5E1',
    subtleBorder: '#D1FAE5'
  },
  'academic-classic': {
    sidebarBg: '#172554',
    accent: '#F59E0B',
    accentInk: '#172554',
    headingInk: '#1E3A8A',
    bodyInk: '#334155',
    mutedInk: '#64748B',
    sidebarText: '#F8FAFC',
    sidebarMuted: '#CBD5E1',
    subtleBorder: '#DBEAFE'
  }
};

const A4_W = 595.28;
const A4_H = 841.89;
const SPLIT_X = 212;
const SIDE_LEFT = 24;
const SIDE_W = 166;
const MAIN_LEFT = 234;
const MAIN_RIGHT = 552;
const MAIN_W = MAIN_RIGHT - MAIN_LEFT; // 318pt
const RIGHT_BOTTOM_LIMIT = 788;
const SIDE_BOTTOM_LIMIT = 795;

interface RegisteredFonts {
  headingBold: string;
  headingSemiBold: string;
  headingRegular: string;
  bodyRegular: string;
  bodyBold: string;
  bodyItalic: string;
}

function registerCvFonts(doc: DocInstance): RegisteredFonts {
  const fontsDir = path.resolve(process.cwd(), 'frontend', 'assets', 'fonts');
  const tryRegister = (alias: string, filename: string, fallback: string): string => {
    const fp = path.join(fontsDir, filename);
    try {
      if (fs.existsSync(fp)) {
        doc.registerFont(alias, fp);
        return alias;
      }
    } catch {
      // Fallback to built-in Helvetica if unreadable
    }
    return fallback;
  };

  return {
    headingBold: tryRegister('MontserratBold', 'Montserrat-Bold.ttf', 'Helvetica-Bold'),
    headingSemiBold: tryRegister('MontserratSemiBold', 'Montserrat-SemiBold.ttf', 'Helvetica-Bold'),
    headingRegular: tryRegister('MontserratRegular', 'Montserrat-Regular.ttf', 'Helvetica'),
    bodyRegular: tryRegister('ArialRegular', 'Arial-Regular.ttf', 'Helvetica'),
    bodyBold: tryRegister('ArialBold', 'Arial-Bold.ttf', 'Helvetica-Bold'),
    bodyItalic: tryRegister('ArialItalic', 'Arial-Italic.ttf', 'Helvetica-Oblique')
  };
}

function stripMarkup(raw: string): string {
  return String(raw || '')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/(p|li|div|h\d)>/gi, '\n')
    .replace(/<li[^>]*>/gi, '• ')
    .replace(/<[^>]+>/g, '')
    .replace(/!\[([^\]]*)\]\([^)]+\)/g, '')
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*(.+?)\*/g, '$1')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

function shortUrlLabel(raw: string): string {
  const s = String(raw || '').trim();
  if (!s) return '';
  return s.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
}

function fitText(doc: DocInstance, text: string, maxWidth: number): string {
  const clean = String(text || '').trim();
  if (!clean || doc.widthOfString(clean) <= maxWidth) return clean;
  let out = clean;
  while (out.length > 3 && doc.widthOfString(out + '...') > maxWidth) {
    out = out.slice(0, -1);
  }
  return out + '...';
}

async function loadPhotoBuffer(photoUrl: string): Promise<Buffer | null> {
  const clean = String(photoUrl || '').trim();
  if (!clean) return null;

  if (clean.startsWith('data:image/')) {
    const comma = clean.indexOf(',');
    if (comma > 0) {
      try {
        return Buffer.from(clean.slice(comma + 1), 'base64');
      } catch {
        return null;
      }
    }
  }

  if (/^https?:\/\//i.test(clean)) {
    try {
      const res = await fetch(clean);
      if (res.ok) return Buffer.from(await res.arrayBuffer());
    } catch {
      return null;
    }
  }

  const rel = clean.replace(/^(\.\.\/|\.\/|\/)+/, '');
  const candidates = [
    path.resolve(process.cwd(), 'frontend', rel),
    path.resolve(process.cwd(), rel),
    path.resolve(process.cwd(), 'frontend', 'assets', 'images', 'profile.jpg')
  ];
  for (const filePath of candidates) {
    try {
      if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
        return fs.readFileSync(filePath);
      }
    } catch {
      // try next
    }
  }
  return null;
}

function drawVectorIcon(
  doc: DocInstance,
  kind: IconKind,
  x: number,
  y: number,
  size: number,
  color: string
): void {
  doc.save();
  doc.fillColor(color).strokeColor(color).lineWidth(1.2);
  const cx = x + size / 2;
  const cy = y + size / 2;

  switch (kind) {
    case 'user':
    case 'refs':
      doc.circle(cx, y + size * 0.3, size * 0.22).fill();
      doc.roundedRect(x + size * 0.16, y + size * 0.58, size * 0.68, size * 0.36, 3).fill();
      break;
    case 'pin':
      doc.circle(cx, y + size * 0.36, size * 0.28).fill();
      doc.polygon([x + size * 0.26, y + size * 0.46], [x + size * 0.74, y + size * 0.46], [cx, y + size * 0.94]).fill();
      break;
    case 'phone':
      doc.roundedRect(x + size * 0.26, y + size * 0.1, size * 0.48, size * 0.8, 2).lineWidth(1.3).stroke();
      doc.circle(cx, y + size * 0.74, 1).fill();
      break;
    case 'globe':
      doc.circle(cx, cy, size * 0.42).stroke();
      doc.moveTo(x + size * 0.1, cy).lineTo(x + size * 0.9, cy).stroke();
      doc.ellipse(cx, cy, size * 0.2, size * 0.42).stroke();
      break;
    case 'mail':
      doc.roundedRect(x + size * 0.08, y + size * 0.2, size * 0.84, size * 0.6, 1.5).stroke();
      doc
        .moveTo(x + size * 0.1, y + size * 0.24)
        .lineTo(cx, cy + 1)
        .lineTo(x + size * 0.9, y + size * 0.24)
        .stroke();
      break;
    case 'gear':
      doc.circle(cx, cy, size * 0.24).lineWidth(1.5).stroke();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        doc
          .moveTo(cx + Math.cos(a) * size * 0.28, cy + Math.sin(a) * size * 0.28)
          .lineTo(cx + Math.cos(a) * size * 0.44, cy + Math.sin(a) * size * 0.44)
          .lineWidth(1.5)
          .stroke();
      }
      break;
    case 'edu':
      doc
        .polygon(
          [cx, y + size * 0.18],
          [x + size * 0.95, y + size * 0.42],
          [cx, y + size * 0.64],
          [x + size * 0.05, y + size * 0.42]
        )
        .fill();
      doc.rect(x + size * 0.26, y + size * 0.58, size * 0.48, size * 0.22).fill();
      break;
    case 'work':
      doc.roundedRect(x + size * 0.1, y + size * 0.28, size * 0.8, size * 0.56, 2).fill();
      doc.roundedRect(x + size * 0.34, y + size * 0.12, size * 0.32, size * 0.2, 1.5).lineWidth(1.4).stroke();
      break;
    case 'cert':
      doc.circle(cx, y + size * 0.4, size * 0.3).fill();
      doc.polygon([x + size * 0.3, y + size * 0.62], [cx, y + size * 0.96], [x + size * 0.46, y + size * 0.66]).fill();
      doc.polygon([x + size * 0.7, y + size * 0.62], [cx, y + size * 0.96], [x + size * 0.54, y + size * 0.66]).fill();
      break;
    case 'code':
      doc
        .moveTo(x + size * 0.36, y + size * 0.24)
        .lineTo(x + size * 0.14, cy)
        .lineTo(x + size * 0.36, y + size * 0.76)
        .lineWidth(1.6)
        .stroke();
      doc
        .moveTo(x + size * 0.64, y + size * 0.24)
        .lineTo(x + size * 0.86, cy)
        .lineTo(x + size * 0.64, y + size * 0.76)
        .lineWidth(1.6)
        .stroke();
      break;
    case 'lang':
      doc.roundedRect(x + size * 0.1, y + size * 0.16, size * 0.8, size * 0.58, 2.5).stroke();
      doc.polygon([x + size * 0.26, y + size * 0.74], [x + size * 0.22, y + size * 0.94], [x + size * 0.46, y + size * 0.74]).fill();
      break;
  }
  doc.restore();
}

function drawPageBackdrop(doc: DocInstance, palette: CvPalette, isFirstPage: boolean): void {
  // Right main white surface
  doc.rect(SPLIT_X, 0, A4_W - SPLIT_X, A4_H).fill('#FFFFFF');
  // Midnight Navy left sidebar
  doc.rect(0, 0, SPLIT_X, A4_H).fill(palette.sidebarBg);

  // Decorative accent bars mirroring the reference template
  if (isFirstPage) {
    doc.roundedRect(22, -6, 10, 74, 5).fill(palette.accent);
    doc.roundedRect(14, 152, 7, 28, 3.5).fill(palette.accent);
    doc.roundedRect(566, 24, 8, 28, 4).fill(palette.accent);
    doc.roundedRect(564, 754, 9, 94, 4.5).fill(palette.accent);
  } else {
    doc.roundedRect(22, -6, 8, 40, 4).fill(palette.accent);
    doc.roundedRect(564, 774, 9, 74, 4.5).fill(palette.accent);
  }
}

export async function generateCvPdfBuffer(data: PublicCvPayload): Promise<Buffer> {
  const palette = PALETTES[data.cv.pdfTemplate] || PALETTES.executive;
  const photoBuffer = await loadPhotoBuffer(data.cv.photoUrl || data.profile.profile_image_url);

  const pdfkitEsmUrl = pathToFileURL(
    path.join(path.dirname(require.resolve('pdfkit')), 'pdfkit.node.mjs')
  ).href;
  const { default: PdfDocCtor } = await dynamicImport<{ default: typeof PDFDocument }>(
    pdfkitEsmUrl
  );
  const doc = new PdfDocCtor({
    size: 'A4',
    margin: 0,
    bufferPages: true,
    info: {
      Title: `${data.cv.cvTitle || 'TUYISHIME HONORE'} — Curriculum Vitae`,
      Author: data.profile.full_name || 'Honore Tuyishime',
      Subject: data.cv.headline || 'Professional Curriculum Vitae'
    }
  });

  const chunks: Buffer[] = [];
  doc.on('data', (chunk: Buffer) => chunks.push(chunk));

  const fonts = registerCvFonts(doc);

  // Page 1 Backdrop
  drawPageBackdrop(doc, palette, true);

  // ==================== LEFT SIDEBAR (PAGE 1) ====================
  const photoSize = 114;
  const photoX = (SPLIT_X - photoSize) / 2;
  const photoY = 46;

  if (photoBuffer) {
    try {
      doc.save();
      if (data.cv.photoShape === 'rounded') {
        doc.roundedRect(photoX, photoY, photoSize, photoSize, 20).clip();
      } else {
        doc.circle(SPLIT_X / 2, photoY + photoSize / 2, photoSize / 2).clip();
      }
      doc.image(photoBuffer, photoX, photoY, {
        cover: [photoSize, photoSize],
        align: 'center',
        valign: 'center'
      });
      doc.restore();
    } catch {
      // Fallback handled by outline stroke
    }
  }

  // Thick Golden-Amber border frame around portrait
  doc.save();
  if (data.cv.photoShape === 'rounded') {
    doc
      .roundedRect(photoX, photoY, photoSize, photoSize, 20)
      .lineWidth(5)
      .strokeColor(palette.accent)
      .stroke();
  } else {
    doc
      .circle(SPLIT_X / 2, photoY + photoSize / 2, photoSize / 2)
      .lineWidth(5)
      .strokeColor(palette.accent)
      .stroke();
  }
  doc.restore();

  let sideY = photoY + photoSize + 24;

  const drawSidebarHeader = (title: string, icon: IconKind, targetPageDoc: DocInstance, yPos: number): number => {
    drawVectorIcon(targetPageDoc, icon, SIDE_LEFT, yPos, 13, palette.accent);
    targetPageDoc
      .font(fonts.headingSemiBold)
      .fontSize(11.5)
      .fillColor(palette.accent)
      .text(title, SIDE_LEFT + 20, yPos - 0.5, { width: SIDE_W - 20, lineBreak: false });
    return yPos + 22;
  };

  // Sidebar Section 1: My Contact
  sideY = drawSidebarHeader('My Contact', 'user', doc, sideY);

  const contactItems: Array<[IconKind, string]> = [
    ['pin', data.profile.location || 'Rwanda'],
    ['phone', data.profile.phone || ''],
    ['globe', shortUrlLabel(data.profile.github_url || data.profile.linkedin_url)],
    ['mail', data.profile.email || '']
  ].filter((pair): pair is [IconKind, string] => Boolean(pair[1]));

  for (const [icon, text] of contactItems) {
    drawVectorIcon(doc, icon, SIDE_LEFT + 1, sideY + 1, 11, palette.accent);
    doc.font(fonts.bodyRegular).fontSize(8.2).fillColor(palette.sidebarText);
    const h = doc.heightOfString(text, { width: SIDE_W - 20, lineGap: 1.8 });
    doc.text(text, SIDE_LEFT + 18, sideY, { width: SIDE_W - 20, lineGap: 1.8 });
    sideY += Math.max(17, h + 7);
  }

  sideY += 10;

  // Sidebar Section 2: My Skills (fit neatly on Page 1; overflow goes cleanly to Page 2 sidebar)
  const groupedSkills = new Map<string, typeof data.skills>();
  for (const sk of data.skills) {
    const arr = groupedSkills.get(sk.category) || [];
    arr.push(sk);
    groupedSkills.set(sk.category, arr);
  }

  const sidebarOverflowGroups: Array<[string, typeof data.skills]> = [];
  sideY = drawSidebarHeader('My Skills', 'gear', doc, sideY);

  if (data.cv.showSkillLevels) {
    for (const sk of data.skills) {
      if (sideY + 26 > SIDE_BOTTOM_LIMIT) {
        const cat = sk.category || 'Technical Skills';
        const existing = sidebarOverflowGroups.find(([c]) => c === cat);
        if (existing) existing[1].push(sk);
        else sidebarOverflowGroups.push([cat, [sk]]);
        continue;
      }
      doc.font(fonts.bodyRegular).fontSize(8.3).fillColor(palette.sidebarText);
      doc.text(fitText(doc, sk.name, SIDE_W - 28), SIDE_LEFT, sideY, { width: SIDE_W - 28, lineBreak: false });
      doc
        .font(fonts.headingSemiBold)
        .fontSize(7.5)
        .fillColor(palette.accent)
        .text(`${sk.proficiency}%`, SIDE_LEFT + SIDE_W - 26, sideY, { width: 26, align: 'right', lineBreak: false });
      const barY = sideY + 12;
      doc.roundedRect(SIDE_LEFT, barY, SIDE_W - 6, 6, 3).lineWidth(0.8).strokeColor(palette.accent).stroke();
      const fillW = Math.max(8, Math.round(((SIDE_W - 8) * Math.min(100, sk.proficiency)) / 100));
      doc.roundedRect(SIDE_LEFT + 1, barY + 1, fillW, 4, 2).fill(palette.accent);
      sideY += 24;
    }
  } else {
    // Group cleanly without invented percentage bars
    for (const [cat, items] of groupedSkills) {
      const joined = items.map((i) => i.name).join(' • ');
      doc.font(fonts.headingSemiBold).fontSize(7.9);
      const catH = doc.heightOfString(cat, { width: SIDE_W });
      doc.font(fonts.bodyRegular).fontSize(7.8);
      const itemsH = doc.heightOfString(joined, { width: SIDE_W, lineGap: 1.8 });
      const needed = catH + itemsH + 10;

      if (sideY + needed > SIDE_BOTTOM_LIMIT) {
        sidebarOverflowGroups.push([cat, items]);
        continue;
      }

      doc
        .font(fonts.headingSemiBold)
        .fontSize(7.9)
        .fillColor(palette.accent)
        .text(cat, SIDE_LEFT, sideY, { width: SIDE_W });
      sideY += catH + 2;
      doc
        .font(fonts.bodyRegular)
        .fontSize(7.8)
        .fillColor(palette.sidebarMuted)
        .text(joined, SIDE_LEFT, sideY, { width: SIDE_W, lineGap: 1.8 });
      sideY += itemsH + 8;
    }
  }

  // ==================== RIGHT MAIN COLUMN ====================
  let rightY = 40;
  let currentPageIdx = 0;

  // Prominent, elegant display Name header (Montserrat Bold + Regular contrast)
  const rawName = (data.cv.cvTitle || 'TUYISHIME HONORE').trim();
  const words = rawName.split(/\s+/);
  const firstName = words[0] || 'TUYISHIME';
  const restName = words.slice(1).join(' ') || 'HONORE';

  doc.font(fonts.headingBold).fontSize(24).fillColor(palette.headingInk).text(firstName, MAIN_LEFT, rightY, {
    width: MAIN_W,
    characterSpacing: 0.4
  });
  rightY += doc.heightOfString(firstName, { width: MAIN_W }) - 3;

  doc.font(fonts.headingRegular).fontSize(22).fillColor(palette.headingInk).text(restName, MAIN_LEFT, rightY, {
    width: MAIN_W,
    characterSpacing: 0.6
  });
  rightY += doc.heightOfString(restName, { width: MAIN_W }) + 3;

  const headline = data.cv.headline || data.profile.headline;
  doc.font(fonts.headingSemiBold).fontSize(9.2).fillColor(palette.bodyInk);
  const headH = doc.heightOfString(headline, { width: MAIN_W, lineGap: 2 });
  doc.text(headline, MAIN_LEFT, rightY, { width: MAIN_W, lineGap: 2 });
  rightY += headH + 4;

  if (data.cv.statement) {
    doc.font(fonts.bodyItalic).fontSize(8.4).fillColor(palette.mutedInk);
    const stText = `"${data.cv.statement}"`;
    const stH = doc.heightOfString(stText, { width: MAIN_W, lineGap: 2 });
    doc.text(stText, MAIN_LEFT, rightY, { width: MAIN_W, lineGap: 2 });
    rightY += stH + 11;
  } else {
    rightY += 9;
  }

  const startNewPage = (): void => {
    doc.addPage();
    currentPageIdx++;
    drawPageBackdrop(doc, palette, false);
    rightY = 48;
  };

  const ensureRightSpace = (needed: number): void => {
    if (rightY + needed > RIGHT_BOTTOM_LIMIT) {
      startNewPage();
    }
  };

  const drawOverlappingSectionPill = (title: string, icon: IconKind): void => {
    ensureRightSpace(76);
    rightY += 6;
    const pillX = SPLIT_X - 16; // overlaps Midnight Navy / White edge just like reference
    const pillW = 248;
    const pillH = 24;
    doc.roundedRect(pillX, rightY, pillW, pillH, 12).fill(palette.accent);
    drawVectorIcon(doc, icon, pillX + 14, rightY + 6, 12, palette.accentInk);
    doc
      .font(fonts.headingSemiBold)
      .fontSize(10.5)
      .fillColor(palette.accentInk)
      .text(title, pillX + 34, rightY + 6, { width: pillW - 44, lineBreak: false });
    rightY += pillH + 12;
  };

  const drawEntryWithBadge = (
    title: string,
    leftSub: string,
    badgeLabel: string,
    desc: string,
    bullets: string[] = []
  ): void => {
    doc.font(fonts.headingSemiBold).fontSize(9.5);
    const tH = doc.heightOfString(title, { width: MAIN_W - 14 });
    doc.font(fonts.bodyRegular).fontSize(8.5);
    const dH = desc ? doc.heightOfString(desc, { width: MAIN_W - 14, lineGap: 2.2 }) : 0;

    let bH = 0;
    doc.font(fonts.bodyRegular).fontSize(8.2);
    for (const b of bullets) {
      bH += doc.heightOfString(`• ${b}`, { width: MAIN_W - 22, lineGap: 1.9 }) + 2;
    }

    const totalNeed = tH + 22 + dH + bH + 10;
    ensureRightSpace(Math.min(totalNeed, 140));

    // Amber dot bullet
    doc.circle(MAIN_LEFT + 4, rightY + 5, 3).fill(palette.accent);

    // Montserrat SemiBold entry title
    doc
      .font(fonts.headingSemiBold)
      .fontSize(9.5)
      .fillColor(palette.headingInk)
      .text(title, MAIN_LEFT + 14, rightY, { width: MAIN_W - 14 });
    rightY += tH + 3;

    // Row 2: period on left + golden-amber badge pill on right
    const rowY = rightY;
    doc.font(fonts.headingSemiBold).fontSize(7.1);
    const maxBadgeW = 160;
    const badgeTxt = fitText(doc, badgeLabel, maxBadgeW - 16);
    const badgeW = Math.min(maxBadgeW, doc.widthOfString(badgeTxt) + 16);
    const badgeX = MAIN_RIGHT - badgeW;

    doc
      .font(fonts.bodyRegular)
      .fontSize(8.2)
      .fillColor(palette.mutedInk)
      .text(fitText(doc, leftSub, badgeX - (MAIN_LEFT + 14) - 8), MAIN_LEFT + 14, rowY + 2, {
        width: Math.max(80, badgeX - (MAIN_LEFT + 14) - 6),
        lineBreak: false
      });

    if (badgeTxt) {
      doc.roundedRect(badgeX, rowY, badgeW, 13.5, 6.5).fill(palette.accent);
      doc
        .font(fonts.headingSemiBold)
        .fontSize(7.1)
        .fillColor(palette.accentInk)
        .text(badgeTxt, badgeX + 8, rowY + 2.8, { width: badgeW - 16, lineBreak: false });
    }
    rightY += 18;

    if (desc) {
      ensureRightSpace(dH + 6);
      doc
        .font(fonts.bodyRegular)
        .fontSize(8.5)
        .fillColor(palette.bodyInk)
        .text(desc, MAIN_LEFT + 14, rightY, { width: MAIN_W - 14, lineGap: 2.2 });
      rightY += dH + 4;
    }

    for (const b of bullets) {
      const line = `• ${b}`;
      doc.font(fonts.bodyRegular).fontSize(8.2);
      const lh = doc.heightOfString(line, { width: MAIN_W - 22, lineGap: 1.9 });
      ensureRightSpace(lh + 4);
      doc
        .font(fonts.bodyRegular)
        .fontSize(8.2)
        .fillColor(palette.bodyInk)
        .text(line, MAIN_LEFT + 20, rightY, { width: MAIN_W - 22, lineGap: 1.9 });
      rightY += lh + 2.5;
    }

    rightY += 7;
  };

  // Follow admin-configured CV section order strictly
  const orderedSections =
    Array.isArray(data.cv.sections) && data.cv.sections.length > 0
      ? data.cv.sections
      : [
          { id: 'profile', label: 'Profile', visible: true },
          { id: 'personal', label: 'Personal Information', visible: true },
          { id: 'summary', label: 'Professional Summary', visible: true },
          { id: 'experience', label: 'Work Experience', visible: true },
          { id: 'education', label: 'Education Background', visible: true },
          { id: 'skills', label: 'Technical Skills', visible: true },
          { id: 'certifications', label: 'Certifications & Training', visible: true },
          { id: 'languages', label: 'Languages', visible: true },
          { id: 'hobbies', label: 'Hobbies & Interests', visible: true },
          { id: 'projects', label: 'Selected Projects', visible: true },
          { id: 'references', label: 'References', visible: false }
        ];

  let languagesSectionEnabled = false;

  for (const sec of orderedSections) {
    if (sec.id === 'profile') continue; // Rendered cleanly in left sidebar & header
    if (sec.id === 'skills') {
      if (sec.visible && data.skills.length > 0) {
        const domainEntries = Array.from(groupedSkills.entries());
        const maxCount = Math.max(1, ...domainEntries.map(([, items]) => items.length));
        ensureRightSpace(Math.min(48 + domainEntries.length * 18, 180));
        drawOverlappingSectionPill('Competency Domains Overview', 'gear');
        const labelW = 148;
        const countW = 46;
        const barW = MAIN_W - labelW - countW - 16;
        for (const [cat, items] of domainEntries) {
          ensureRightSpace(18);
          doc
            .font(fonts.headingSemiBold)
            .fontSize(7.8)
            .fillColor(palette.headingInk)
            .text(fitText(doc, cat, labelW), MAIN_LEFT, rightY + 1, { width: labelW, lineBreak: false });
          const trackX = MAIN_LEFT + labelW + 6;
          doc.roundedRect(trackX, rightY + 2.5, barW, 6.5, 3.2).fill(palette.subtleBorder);
          const fillW = Math.max(10, Math.round((barW * items.length) / maxCount));
          doc.roundedRect(trackX, rightY + 2.5, fillW, 6.5, 3.2).fill(palette.accent);
          doc
            .font(fonts.bodyBold)
            .fontSize(7.6)
            .fillColor(palette.mutedInk)
            .text(`${items.length} skills`, trackX + barW + 6, rightY + 1, {
              width: countW,
              align: 'right',
              lineBreak: false
            });
          rightY += 16.5;
        }
        rightY += 8;
      }
      continue;
    }
    if (sec.id === 'languages') {
      languagesSectionEnabled = sec.visible;
      continue;
    }
    if (!sec.visible && sec.id !== 'references') continue;

    if (sec.id === 'personal' && data.cv.personalInfo) {
      const p = data.cv.personalInfo;
      const gridPairs: Array<[string, string]> = [
        ['Full Names', p.fullName],
        ['Date of Birth', p.dateOfBirth],
        ['Gender', p.gender],
        ['Nationality', p.nationality],
        ['Marital Status', p.maritalStatus],
        ["Father's Name", p.fatherName],
        ["Mother's Name", p.motherName],
        ['Telephone', p.phone],
        ['Email Address', p.email]
      ].filter((pair): pair is [string, string] => Boolean(pair[1] && pair[1].trim()));
      const residenceVal = (p.residence || '').trim();

      if (gridPairs.length > 0 || residenceVal) {
        const rows = Math.ceil(gridPairs.length / 2);
        ensureRightSpace(Math.min(48 + rows * 24 + (residenceVal ? 28 : 0), 220));
        drawOverlappingSectionPill('Personal Information', 'user');
        const colW = (MAIN_W - 14) / 2;
        for (let idx = 0; idx < gridPairs.length; idx += 2) {
          ensureRightSpace(25);
          for (let col = 0; col < 2; col++) {
            const item = gridPairs[idx + col];
            if (!item) continue;
            const x = MAIN_LEFT + col * (colW + 14);
            doc
              .font(fonts.headingSemiBold)
              .fontSize(7.2)
              .fillColor(palette.mutedInk)
              .text(item[0].toUpperCase(), x, rightY, { width: colW, lineBreak: false });
            doc
              .font(fonts.bodyBold)
              .fontSize(8.4)
              .fillColor(palette.headingInk)
              .text(fitText(doc, item[1], colW), x, rightY + 9.5, { width: colW, lineBreak: false });
          }
          rightY += 23.5;
        }
        if (residenceVal) {
          doc.font(fonts.bodyBold).fontSize(8.4);
          const resH = doc.heightOfString(residenceVal, { width: MAIN_W });
          ensureRightSpace(resH + 16);
          doc
            .font(fonts.headingSemiBold)
            .fontSize(7.2)
            .fillColor(palette.mutedInk)
            .text('PLACE OF RESIDENCE', MAIN_LEFT, rightY, { width: MAIN_W, lineBreak: false });
          doc
            .font(fonts.bodyBold)
            .fontSize(8.4)
            .fillColor(palette.headingInk)
            .text(residenceVal, MAIN_LEFT, rightY + 9.5, { width: MAIN_W });
          rightY += resH + 14;
        }
        rightY += 5;
      }
    }

    if (sec.id === 'summary') {
      const cleanSummary = stripMarkup(data.cv.summaryHtml || data.profile.intro);
      if (!cleanSummary) continue;
      drawOverlappingSectionPill('Professional Summary', 'user');
      doc.font(fonts.bodyRegular).fontSize(8.7).fillColor(palette.bodyInk);
      const sumH = doc.heightOfString(cleanSummary, { width: MAIN_W, lineGap: 2.3 });
      ensureRightSpace(Math.min(sumH, 160));
      doc.text(cleanSummary, MAIN_LEFT, rightY, { width: MAIN_W, lineGap: 2.3 });
      rightY += sumH + 10;
    }

    if (sec.id === 'experience' && data.experiences.length > 0) {
      drawOverlappingSectionPill('Work Experience', 'work');
      for (const exp of data.experiences) {
        const period = `${exp.start_date} – ${exp.is_current ? 'Present' : exp.end_date}`;
        const bullets = [
          ...(Array.isArray(exp.responsibilities) ? exp.responsibilities : []),
          ...(Array.isArray(exp.achievements) ? exp.achievements.map((a) => `Achievement: ${a}`) : [])
        ].slice(0, 4);
        drawEntryWithBadge(exp.job_title, period, exp.organization, exp.summary, bullets);
      }
    }

    if (sec.id === 'education' && data.education.length > 0) {
      drawOverlappingSectionPill('Education Background', 'edu');
      for (const edu of data.education) {
        drawEntryWithBadge(
          edu.degree_title,
          `${edu.period} • ${edu.status}`,
          edu.institution,
          edu.description
        );
      }
    }

    if (sec.id === 'certifications' && data.certificates.length > 0) {
      const certs = data.certificates.filter((c) => (c.category || '').toUpperCase() !== 'CV');
      if (certs.length > 0) {
        drawOverlappingSectionPill('Certifications & Training', 'cert');
        for (const c of certs) {
          drawEntryWithBadge(
            c.title,
            c.issue_period || c.category || 'Verified Credential',
            c.issuer,
            c.description
          );
        }
      }
    }

    if (sec.id === 'hobbies' && Array.isArray(data.cv.hobbies) && data.cv.hobbies.length > 0) {
      const hobbies = data.cv.hobbies.map((h) => String(h || '').trim()).filter(Boolean);
      if (hobbies.length > 0) {
        const rows = Math.ceil(hobbies.length / 2);
        ensureRightSpace(Math.min(48 + rows * 17, 130));
        drawOverlappingSectionPill('Hobbies & Interests', 'gear');
        const colW = (MAIN_W - 14) / 2;
        for (let idx = 0; idx < hobbies.length; idx += 2) {
          ensureRightSpace(18);
          for (let col = 0; col < 2; col++) {
            const h = hobbies[idx + col];
            if (!h) continue;
            const x = MAIN_LEFT + col * (colW + 14);
            doc.circle(x + 4, rightY + 4.5, 2.3).fill(palette.accent);
            doc
              .font(fonts.bodyRegular)
              .fontSize(8.5)
              .fillColor(palette.bodyInk)
              .text(fitText(doc, h, colW - 14), x + 12, rightY, { width: colW - 14, lineBreak: false });
          }
          rightY += 16;
        }
        rightY += 8;
      }
    }

    if (sec.id === 'projects' && data.projects.length > 0) {
      drawOverlappingSectionPill('Selected Projects', 'code');
      for (const p of data.projects) {
        const meta = [p.technologies?.length ? p.technologies.join(', ') : '', p.live_url || '']
          .filter(Boolean)
          .join(' • ');
        drawEntryWithBadge(
          p.title,
          fitText(doc, meta || p.category, 150),
          p.category || 'Project',
          p.description
        );
      }
    }

    if (sec.id === 'references' && data.references.length > 0) {
      drawOverlappingSectionPill('Professional References', 'refs');
      for (const r of data.references) {
        const contact = [r.phone ? `Tel: ${r.phone}` : '', r.email || ''].filter(Boolean).join(' • ');
        drawEntryWithBadge(r.name, contact || r.position, r.organization, r.position);
      }
    }
  }

  // Fallback for 1-page compact CVs: include Languages in right column if Page 2 wasn't created
  if (currentPageIdx === 0 && languagesSectionEnabled && data.languages.length > 0) {
    drawOverlappingSectionPill('Languages', 'lang');
    for (const lang of data.languages) {
      drawEntryWithBadge(
        lang.language,
        `Speaking: ${lang.speaking} • Listening: ${lang.listening}`,
        `${lang.reading} / ${lang.writing}`,
        ''
      );
    }
  }

  // ==================== MANDATORY FINAL DECLARATION SECTION ====================
  const mandatoryDecl =
    (data.cv.declarationText || '').trim() ||
    'I, Tuyishime Honore, declare that the information I provided is true and accurate.';
  doc.font(fonts.bodyRegular).fontSize(9.2);
  const declTextH = doc.heightOfString(mandatoryDecl, { width: MAIN_W - 24, lineGap: 2.5 });
  const declBoxH = declTextH + 58;
  // Keep Declaration pill + statement + Signature/Date together so it never splits across pages
  ensureRightSpace(44 + declBoxH + 12);
  drawOverlappingSectionPill('Declaration', 'cert');

  const boxY = rightY;
  doc.roundedRect(MAIN_LEFT, boxY, MAIN_W, declBoxH, 8).fill('#F8FAFC');
  doc
    .roundedRect(MAIN_LEFT, boxY, MAIN_W, declBoxH, 8)
    .lineWidth(0.8)
    .strokeColor(palette.subtleBorder)
    .stroke();
  doc.rect(MAIN_LEFT, boxY, 4, declBoxH).fill(palette.accent);

  doc
    .font(fonts.bodyBold)
    .fontSize(9.2)
    .fillColor(palette.headingInk)
    .text(mandatoryDecl, MAIN_LEFT + 14, boxY + 11, {
      width: MAIN_W - 24,
      lineGap: 2.5
    });

  const sigY = boxY + 11 + declTextH + 22;
  const sigColW = (MAIN_W - 36) / 2;
  doc
    .moveTo(MAIN_LEFT + 14, sigY)
    .lineTo(MAIN_LEFT + 14 + sigColW, sigY)
    .lineWidth(0.75)
    .strokeColor(palette.mutedInk)
    .stroke();
  doc
    .font(fonts.headingSemiBold)
    .fontSize(7.5)
    .fillColor(palette.mutedInk)
    .text(`Signature  (${data.cv.personalInfo?.fullName || 'TUYISHIME Honore'})`, MAIN_LEFT + 14, sigY + 4, {
      width: sigColW,
      lineBreak: false
    });

  const dateX = MAIN_LEFT + 22 + sigColW;
  doc
    .moveTo(dateX, sigY)
    .lineTo(dateX + sigColW, sigY)
    .lineWidth(0.75)
    .strokeColor(palette.mutedInk)
    .stroke();
  doc
    .font(fonts.headingSemiBold)
    .fontSize(7.5)
    .fillColor(palette.mutedInk)
    .text('Date', dateX, sigY + 4, {
      width: sigColW,
      lineBreak: false
    });

  rightY = boxY + declBoxH + 10;

  // ==================== SECONDARY SIDEBAR CONTENT ON PAGE 2 (IF PAGE 2 EXISTS) ====================
  if (currentPageIdx >= 1) {
    doc.switchToPage(1);
    let side2Y = 52;

    if (sidebarOverflowGroups.length > 0) {
      side2Y = drawSidebarHeader('More Skills & Tools', 'gear', doc, side2Y);
      for (const [cat, items] of sidebarOverflowGroups) {
        const joined = items.map((i) => i.name).join(' • ');
        doc.font(fonts.headingSemiBold).fontSize(7.9);
        const catH = doc.heightOfString(cat, { width: SIDE_W });
        doc.font(fonts.bodyRegular).fontSize(7.8);
        const itemsH = doc.heightOfString(joined, { width: SIDE_W, lineGap: 1.8 });
        if (side2Y + catH + itemsH + 10 > SIDE_BOTTOM_LIMIT) break;
        doc.font(fonts.headingSemiBold).fontSize(7.9).fillColor(palette.accent).text(cat, SIDE_LEFT, side2Y, { width: SIDE_W });
        side2Y += catH + 2;
        doc.font(fonts.bodyRegular).fontSize(7.8).fillColor(palette.sidebarMuted).text(joined, SIDE_LEFT, side2Y, { width: SIDE_W, lineGap: 1.8 });
        side2Y += itemsH + 9;
      }
      side2Y += 8;
    }

    if (languagesSectionEnabled && data.languages.length > 0 && side2Y + 80 < SIDE_BOTTOM_LIMIT) {
      side2Y = drawSidebarHeader('Languages', 'lang', doc, side2Y);
      for (const lang of data.languages) {
        if (side2Y + 34 > SIDE_BOTTOM_LIMIT) break;
        doc
          .font(fonts.headingSemiBold)
          .fontSize(8.5)
          .fillColor(palette.sidebarText)
          .text(lang.language, SIDE_LEFT, side2Y, { width: SIDE_W - 60, lineBreak: false });
        doc
          .font(fonts.bodyRegular)
          .fontSize(7.6)
          .fillColor(palette.accent)
          .text(lang.speaking, SIDE_LEFT + SIDE_W - 60, side2Y, { width: 60, align: 'right', lineBreak: false });

        const barRatio = /excellent|native/i.test(lang.speaking) ? 1 : /good|fluent/i.test(lang.speaking) ? 0.78 : 0.6;
        const barY = side2Y + 12;
        doc.roundedRect(SIDE_LEFT, barY, SIDE_W - 6, 6, 3).lineWidth(0.8).strokeColor(palette.accent).stroke();
        doc.roundedRect(SIDE_LEFT + 1, barY + 1, Math.round((SIDE_W - 8) * barRatio), 4, 2).fill(palette.accent);
        doc
          .font(fonts.bodyRegular)
          .fontSize(7)
          .fillColor(palette.sidebarMuted)
          .text(
            `R: ${lang.reading} • W: ${lang.writing}`,
            SIDE_LEFT,
            barY + 8,
            { width: SIDE_W, lineBreak: false }
          );
        side2Y += 34;
      }
      side2Y += 10;
    }

    if (side2Y + 95 < SIDE_BOTTOM_LIMIT) {
      side2Y = drawSidebarHeader('Core Focus', 'code', doc, side2Y);
      const pillars = [
        'ICT & EdTech Leadership',
        'Mathematics & Science Teaching',
        'Full-Stack Web Development',
        'Theology & Christian Education',
        'Christian Ministry & Evangelism'
      ];
      for (const pil of pillars) {
        if (side2Y + 16 > SIDE_BOTTOM_LIMIT) break;
        doc.circle(SIDE_LEFT + 4, side2Y + 4, 2.2).fill(palette.accent);
        doc
          .font(fonts.bodyRegular)
          .fontSize(8)
          .fillColor(palette.sidebarText)
          .text(pil, SIDE_LEFT + 12, side2Y, { width: SIDE_W - 12, lineBreak: false });
        side2Y += 15;
      }
    }
  }

  // ==================== FOOTERS & PAGE NUMBERS ON ALL PAGES ====================
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(i);
    if (i > 0) {
      doc
        .font(fonts.headingSemiBold)
        .fontSize(7.5)
        .fillColor(palette.mutedInk)
        .text(`${data.cv.cvTitle || 'TUYISHIME HONORE'} — CURRICULUM VITAE`, MAIN_LEFT, 22, {
          width: MAIN_W,
          lineBreak: false
        });
      doc
        .moveTo(MAIN_LEFT, 33)
        .lineTo(MAIN_RIGHT, 33)
        .lineWidth(0.6)
        .strokeColor(palette.subtleBorder)
        .stroke();
    }

    doc
      .font(fonts.bodyRegular)
      .fontSize(7.5)
      .fillColor(palette.mutedInk)
      .text(`${data.profile.email}  •  ${data.profile.location}`, MAIN_LEFT, 814, {
        width: MAIN_W - 75,
        lineBreak: false
      });

    doc
      .font(fonts.headingSemiBold)
      .fontSize(7.8)
      .fillColor(palette.headingInk)
      .text(`Page ${i + 1} of ${range.count}`, MAIN_RIGHT - 70, 814, {
        width: 70,
        align: 'right',
        lineBreak: false
      });
  }

  doc.end();

  return new Promise<Buffer>((resolve, reject) => {
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
}
