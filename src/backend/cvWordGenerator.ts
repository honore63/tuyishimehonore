import {
  AlignmentType,
  BorderStyle,
  Document,
  HeadingLevel,
  Packer,
  Paragraph,
  TextRun
} from 'docx';
import type { CvPdfTemplate, PublicCvPayload } from '../database/cmsTypes';

interface WordPalette {
  headingHex: string;
  accentHex: string;
  bodyHex: string;
  mutedHex: string;
}

const PALETTES: Record<CvPdfTemplate, WordPalette> = {
  executive: {
    headingHex: '04152D',
    accentHex: 'B45309',
    bodyHex: '1E293B',
    mutedHex: '64748B'
  },
  'modern-emerald': {
    headingHex: '064E3B',
    accentHex: '059669',
    bodyHex: '1E293B',
    mutedHex: '64748B'
  },
  'academic-classic': {
    headingHex: '1E1B4B',
    accentHex: '4F46E5',
    bodyHex: '1E293B',
    mutedHex: '64748B'
  }
};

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

function sectionHeading(title: string, palette: WordPalette): Paragraph {
  return new Paragraph({
    heading: HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 100 },
    border: {
      bottom: {
        color: palette.accentHex,
        space: 4,
        style: BorderStyle.SINGLE,
        size: 8
      }
    },
    children: [
      new TextRun({
        text: title.toUpperCase(),
        font: 'Poppins',
        bold: true,
        size: 22,
        color: palette.headingHex
      })
    ]
  });
}

function bodyParagraph(
  text: string,
  palette: WordPalette,
  options?: { bold?: boolean; italic?: boolean; size?: number; color?: string; after?: number; bullet?: boolean }
): Paragraph {
  return new Paragraph({
    spacing: { after: options?.after ?? 80 },
    ...(options?.bullet ? { bullet: { level: 0 } } : {}),
    children: [
      new TextRun({
        text,
        font: 'Poppins',
        bold: options?.bold ?? false,
        italics: options?.italic ?? false,
        size: options?.size ?? 20,
        color: options?.color ?? palette.bodyHex
      })
    ]
  });
}

/** Generates a print-ready Word (.docx) CV buffer styled with Poppins from live CV data. */
export async function generateCvDocxBuffer(data: PublicCvPayload): Promise<Buffer> {
  const palette = PALETTES[data.cv.pdfTemplate] || PALETTES.executive;
  const { cv, profile } = data;
  const children: Paragraph[] = [];

  // Header
  const fullName = (cv.cvTitle || profile.full_name || 'TUYISHIME HONORE').trim();
  children.push(
    new Paragraph({
      alignment: AlignmentType.LEFT,
      spacing: { after: 60 },
      children: [
        new TextRun({
          text: fullName,
          font: 'Poppins',
          bold: true,
          size: 38,
          color: palette.headingHex
        })
      ]
    })
  );

  if (cv.headline) {
    children.push(
      bodyParagraph(cv.headline, palette, {
        bold: true,
        size: 21,
        color: palette.accentHex,
        after: 60
      })
    );
  }

  if (cv.statement) {
    children.push(
      bodyParagraph(cv.statement, palette, {
        italic: true,
        size: 19,
        color: palette.mutedHex,
        after: 80
      })
    );
  }

  const contactParts = [
    cv.personalInfo.phone || profile.phone,
    cv.personalInfo.email || profile.email,
    cv.personalInfo.residence || profile.location,
    profile.github_url,
    profile.linkedin_url
  ].filter(Boolean);

  if (contactParts.length > 0) {
    children.push(
      new Paragraph({
        spacing: { after: 180 },
        border: {
          bottom: {
            color: 'CBD5E1',
            space: 6,
            style: BorderStyle.SINGLE,
            size: 6
          }
        },
        children: [
          new TextRun({
            text: contactParts.join('  |  '),
            font: 'Poppins',
            size: 18,
            color: palette.mutedHex
          })
        ]
      })
    );
  }

  const visibleSections = (cv.sections || []).filter((s) => s.visible);

  for (const sec of visibleSections) {
    if (sec.id === 'profile') continue;

    if (sec.id === 'personal') {
      const p = cv.personalInfo;
      const rows = [
        ['Full Name', p.fullName],
        ['Date of Birth', p.dateOfBirth],
        ['Gender', p.gender],
        ['Nationality', p.nationality],
        ['Marital Status', p.maritalStatus],
        ['Residence', p.residence],
        ['Phone', p.phone],
        ['Email', p.email]
      ].filter(([, val]) => Boolean(val && val.trim()));

      if (rows.length > 0) {
        children.push(sectionHeading(sec.label || 'Personal Information', palette));
        for (const [label, val] of rows) {
          children.push(
            new Paragraph({
              spacing: { after: 50 },
              children: [
                new TextRun({ text: `${label}: `, font: 'Poppins', bold: true, size: 19, color: palette.headingHex }),
                new TextRun({ text: val, font: 'Poppins', size: 19, color: palette.bodyHex })
              ]
            })
          );
        }
      }
      continue;
    }

    if (sec.id === 'summary') {
      const text = stripMarkup(cv.summaryHtml);
      if (text) {
        children.push(sectionHeading(sec.label || 'Professional Summary', palette));
        for (const para of text.split(/\n{2,}/)) {
          if (para.trim()) children.push(bodyParagraph(para.trim(), palette));
        }
      }
      continue;
    }

    if (sec.id === 'experience' && data.experiences.length > 0) {
      children.push(sectionHeading(sec.label || 'Professional Experience', palette));
      for (const exp of data.experiences) {
        const period = `${exp.start_date} – ${exp.is_current ? 'Present' : exp.end_date}`;
        children.push(
          new Paragraph({
            spacing: { before: 100, after: 30 },
            children: [
              new TextRun({ text: exp.job_title, font: 'Poppins', bold: true, size: 21, color: palette.headingHex }),
              new TextRun({ text: `  •  ${exp.organization}`, font: 'Poppins', bold: true, size: 20, color: palette.accentHex })
            ]
          })
        );
        children.push(
          bodyParagraph([period, exp.location].filter(Boolean).join('  |  '), palette, {
            italic: true,
            size: 18,
            color: palette.mutedHex,
            after: 50
          })
        );
        if (exp.summary) {
          children.push(bodyParagraph(stripMarkup(exp.summary), palette, { after: 50 }));
        }
        for (const resp of exp.responsibilities || []) {
          if (resp.trim()) children.push(bodyParagraph(stripMarkup(resp), palette, { bullet: true, size: 19, after: 40 }));
        }
        for (const ach of exp.achievements || []) {
          if (ach.trim()) children.push(bodyParagraph(`Achievement: ${stripMarkup(ach)}`, palette, { bullet: true, size: 19, after: 40 }));
        }
      }
      continue;
    }

    if (sec.id === 'education' && data.education.length > 0) {
      children.push(sectionHeading(sec.label || 'Education', palette));
      for (const edu of data.education) {
        children.push(
          new Paragraph({
            spacing: { before: 80, after: 30 },
            children: [
              new TextRun({ text: edu.degree_title, font: 'Poppins', bold: true, size: 20, color: palette.headingHex }),
              new TextRun({ text: `  •  ${edu.institution}`, font: 'Poppins', bold: true, size: 19, color: palette.accentHex })
            ]
          })
        );
        children.push(
          bodyParagraph([edu.period, edu.status].filter(Boolean).join('  |  '), palette, {
            italic: true,
            size: 18,
            color: palette.mutedHex,
            after: 40
          })
        );
        if (edu.description) {
          children.push(bodyParagraph(stripMarkup(edu.description), palette, { size: 19, after: 50 }));
        }
      }
      continue;
    }

    if (sec.id === 'skills' && data.skills.length > 0) {
      children.push(sectionHeading(sec.label || 'Technical Skills', palette));
      const grouped = new Map<string, string[]>();
      for (const sk of data.skills) {
        const list = grouped.get(sk.category) || [];
        list.push(cv.showSkillLevels && sk.proficiency > 0 ? `${sk.name} (${sk.proficiency}%)` : sk.name);
        grouped.set(sk.category, list);
      }
      for (const [cat, items] of grouped.entries()) {
        children.push(
          new Paragraph({
            spacing: { after: 60 },
            children: [
              new TextRun({ text: `${cat}: `, font: 'Poppins', bold: true, size: 19, color: palette.headingHex }),
              new TextRun({ text: items.join(', '), font: 'Poppins', size: 19, color: palette.bodyHex })
            ]
          })
        );
      }
      continue;
    }

    if (sec.id === 'certifications' && data.certificates.length > 0) {
      children.push(sectionHeading(sec.label || 'Certifications', palette));
      for (const cert of data.certificates) {
        const meta = [cert.issuer, cert.issue_period].filter(Boolean).join(' • ');
        children.push(
          bodyParagraph(meta ? `${cert.title} (${meta})` : cert.title, palette, {
            bullet: true,
            size: 19,
            after: 40
          })
        );
      }
      continue;
    }

    if (sec.id === 'languages' && data.languages.length > 0) {
      children.push(sectionHeading(sec.label || 'Languages', palette));
      for (const lang of data.languages) {
        children.push(
          bodyParagraph(
            `${lang.language} — Speaking: ${lang.speaking}, Listening: ${lang.listening}, Reading: ${lang.reading}, Writing: ${lang.writing}`,
            palette,
            { bullet: true, size: 19, after: 40 }
          )
        );
      }
      continue;
    }

    if (sec.id === 'hobbies' && cv.hobbies.length > 0) {
      children.push(sectionHeading(sec.label || 'Hobbies & Interests', palette));
      children.push(bodyParagraph(cv.hobbies.join('  •  '), palette, { size: 19 }));
      continue;
    }

    if (sec.id === 'projects' && data.projects.length > 0) {
      children.push(sectionHeading(sec.label || 'Selected Projects', palette));
      for (const proj of data.projects) {
        children.push(
          new Paragraph({
            spacing: { before: 70, after: 25 },
            children: [
              new TextRun({ text: proj.title, font: 'Poppins', bold: true, size: 20, color: palette.headingHex }),
              ...(proj.category
                ? [new TextRun({ text: `  (${proj.category})`, font: 'Poppins', size: 18, color: palette.accentHex })]
                : [])
            ]
          })
        );
        if (proj.description) {
          children.push(bodyParagraph(stripMarkup(proj.description), palette, { size: 19, after: 35 }));
        }
        const meta = [
          proj.technologies?.length ? `Tech: ${proj.technologies.join(', ')}` : '',
          proj.live_url
        ].filter(Boolean);
        if (meta.length > 0) {
          children.push(bodyParagraph(meta.join('  |  '), palette, { size: 18, color: palette.mutedHex, after: 50 }));
        }
      }
      continue;
    }

    if (sec.id === 'references' && cv.includeReferencesInPdf && data.references.length > 0) {
      children.push(sectionHeading(sec.label || 'References', palette));
      for (const ref of data.references) {
        const contact = [ref.phone, ref.email].filter(Boolean).join(' • ');
        children.push(
          bodyParagraph(
            `${ref.name} — ${ref.position}, ${ref.organization}${contact ? ` (${contact})` : ''}`,
            palette,
            { bullet: true, size: 19, after: 40 }
          )
        );
      }
    }
  }

  if (cv.declarationText) {
    children.push(sectionHeading('Declaration', palette));
    children.push(bodyParagraph(cv.declarationText, palette, { italic: true, size: 19 }));
  }

  const doc = new Document({
    creator: profile.full_name || 'Honore Tuyishime',
    title: `${fullName} — Curriculum Vitae`,
    description: cv.headline || 'Professional Curriculum Vitae',
    styles: {
      default: {
        document: {
          run: {
            font: 'Poppins',
            size: 20,
            color: palette.bodyHex
          }
        }
      }
    },
    sections: [
      {
        properties: {
          page: {
            margin: {
              top: 720,
              right: 820,
              bottom: 720,
              left: 820
            }
          }
        },
        children
      }
    ]
  });

  return Packer.toBuffer(doc);
}
