"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// src/backend/cvPdfGenerator.ts
var cvPdfGenerator_exports = {};
__export(cvPdfGenerator_exports, {
  generateCvPdfBuffer: () => generateCvPdfBuffer
});
function registerCvFonts(doc) {
  const fontsDir = import_path2.default.resolve(process.cwd(), "frontend", "assets", "fonts");
  const tryRegister = (alias, filename, fallback) => {
    const fp = import_path2.default.join(fontsDir, filename);
    try {
      if (import_fs2.default.existsSync(fp)) {
        doc.registerFont(alias, fp);
        return alias;
      }
    } catch {
    }
    return fallback;
  };
  return {
    headingBold: tryRegister("PoppinsBold", "Poppins-Bold.ttf", "Helvetica-Bold"),
    headingSemiBold: tryRegister("PoppinsSemiBold", "Poppins-SemiBold.ttf", "Helvetica-Bold"),
    headingRegular: tryRegister("PoppinsRegular", "Poppins-Regular.ttf", "Helvetica"),
    bodyRegular: tryRegister("PoppinsRegular", "Poppins-Regular.ttf", "Helvetica"),
    bodyBold: tryRegister("PoppinsBold", "Poppins-Bold.ttf", "Helvetica-Bold"),
    bodyItalic: tryRegister("PoppinsItalic", "Poppins-Italic.ttf", "Helvetica-Oblique")
  };
}
function stripMarkup(raw) {
  return String(raw || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|li|div|h\d)>/gi, "\n").replace(/<li[^>]*>/gi, "\u2022 ").replace(/<[^>]+>/g, "").replace(/!\[([^\]]*)\]\([^)]+\)/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}
function shortUrlLabel(raw) {
  const s = String(raw || "").trim();
  if (!s) return "";
  return s.replace(/^https?:\/\/(www\.)?/i, "").replace(/\/$/, "");
}
function fitText(doc, text, maxWidth) {
  const clean = String(text || "").trim();
  if (!clean || doc.widthOfString(clean) <= maxWidth) return clean;
  let out = clean;
  while (out.length > 3 && doc.widthOfString(out + "...") > maxWidth) {
    out = out.slice(0, -1);
  }
  return out + "...";
}
async function loadPhotoBuffer(photoUrl) {
  const clean = String(photoUrl || "").trim();
  if (!clean) return null;
  if (clean.startsWith("data:image/")) {
    const comma = clean.indexOf(",");
    if (comma > 0) {
      try {
        return Buffer.from(clean.slice(comma + 1), "base64");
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
  const rel = clean.replace(/^(\.\.\/|\.\/|\/)+/, "");
  const candidates = [
    import_path2.default.resolve(process.cwd(), "frontend", rel),
    import_path2.default.resolve(process.cwd(), rel),
    import_path2.default.resolve(process.cwd(), "frontend", "assets", "images", "profile.jpg")
  ];
  for (const filePath of candidates) {
    try {
      if (import_fs2.default.existsSync(filePath) && import_fs2.default.statSync(filePath).isFile()) {
        return import_fs2.default.readFileSync(filePath);
      }
    } catch {
    }
  }
  return null;
}
function drawVectorIcon(doc, kind, x, y, size, color) {
  doc.save();
  doc.fillColor(color).strokeColor(color).lineWidth(1.2);
  const cx = x + size / 2;
  const cy = y + size / 2;
  switch (kind) {
    case "user":
    case "refs":
      doc.circle(cx, y + size * 0.3, size * 0.22).fill();
      doc.roundedRect(x + size * 0.16, y + size * 0.58, size * 0.68, size * 0.36, 3).fill();
      break;
    case "pin":
      doc.circle(cx, y + size * 0.36, size * 0.28).fill();
      doc.polygon([x + size * 0.26, y + size * 0.46], [x + size * 0.74, y + size * 0.46], [cx, y + size * 0.94]).fill();
      break;
    case "phone":
      doc.roundedRect(x + size * 0.26, y + size * 0.1, size * 0.48, size * 0.8, 2).lineWidth(1.3).stroke();
      doc.circle(cx, y + size * 0.74, 1).fill();
      break;
    case "globe":
      doc.circle(cx, cy, size * 0.42).stroke();
      doc.moveTo(x + size * 0.1, cy).lineTo(x + size * 0.9, cy).stroke();
      doc.ellipse(cx, cy, size * 0.2, size * 0.42).stroke();
      break;
    case "mail":
      doc.roundedRect(x + size * 0.08, y + size * 0.2, size * 0.84, size * 0.6, 1.5).stroke();
      doc.moveTo(x + size * 0.1, y + size * 0.24).lineTo(cx, cy + 1).lineTo(x + size * 0.9, y + size * 0.24).stroke();
      break;
    case "gear":
      doc.circle(cx, cy, size * 0.24).lineWidth(1.5).stroke();
      for (let i = 0; i < 8; i++) {
        const a = i * Math.PI / 4;
        doc.moveTo(cx + Math.cos(a) * size * 0.28, cy + Math.sin(a) * size * 0.28).lineTo(cx + Math.cos(a) * size * 0.44, cy + Math.sin(a) * size * 0.44).lineWidth(1.5).stroke();
      }
      break;
    case "edu":
      doc.polygon(
        [cx, y + size * 0.18],
        [x + size * 0.95, y + size * 0.42],
        [cx, y + size * 0.64],
        [x + size * 0.05, y + size * 0.42]
      ).fill();
      doc.rect(x + size * 0.26, y + size * 0.58, size * 0.48, size * 0.22).fill();
      break;
    case "work":
      doc.roundedRect(x + size * 0.1, y + size * 0.28, size * 0.8, size * 0.56, 2).fill();
      doc.roundedRect(x + size * 0.34, y + size * 0.12, size * 0.32, size * 0.2, 1.5).lineWidth(1.4).stroke();
      break;
    case "cert":
      doc.circle(cx, y + size * 0.4, size * 0.3).fill();
      doc.polygon([x + size * 0.3, y + size * 0.62], [cx, y + size * 0.96], [x + size * 0.46, y + size * 0.66]).fill();
      doc.polygon([x + size * 0.7, y + size * 0.62], [cx, y + size * 0.96], [x + size * 0.54, y + size * 0.66]).fill();
      break;
    case "code":
      doc.moveTo(x + size * 0.36, y + size * 0.24).lineTo(x + size * 0.14, cy).lineTo(x + size * 0.36, y + size * 0.76).lineWidth(1.6).stroke();
      doc.moveTo(x + size * 0.64, y + size * 0.24).lineTo(x + size * 0.86, cy).lineTo(x + size * 0.64, y + size * 0.76).lineWidth(1.6).stroke();
      break;
    case "lang":
      doc.roundedRect(x + size * 0.1, y + size * 0.16, size * 0.8, size * 0.58, 2.5).stroke();
      doc.polygon([x + size * 0.26, y + size * 0.74], [x + size * 0.22, y + size * 0.94], [x + size * 0.46, y + size * 0.74]).fill();
      break;
  }
  doc.restore();
}
function drawPageBackdrop(doc, palette, isFirstPage) {
  doc.rect(SPLIT_X, 0, A4_W - SPLIT_X, A4_H).fill("#FFFFFF");
  doc.rect(0, 0, SPLIT_X, A4_H).fill(palette.sidebarBg);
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
async function generateCvPdfBuffer(data) {
  const palette = PALETTES[data.cv.pdfTemplate] || PALETTES.executive;
  const photoBuffer = await loadPhotoBuffer(data.cv.photoUrl || data.profile.profile_image_url);
  const pdfkitEsmUrl = (0, import_url.pathToFileURL)(
    import_path2.default.join(import_path2.default.dirname(require.resolve("pdfkit")), "pdfkit.node.mjs")
  ).href;
  const { default: PdfDocCtor } = await dynamicImport(
    pdfkitEsmUrl
  );
  const doc = new PdfDocCtor({
    size: "A4",
    margin: 0,
    bufferPages: true,
    info: {
      Title: `${data.cv.cvTitle || "TUYISHIME HONORE"} \u2014 Curriculum Vitae`,
      Author: data.profile.full_name || "Honore Tuyishime",
      Subject: data.cv.headline || "Professional Curriculum Vitae"
    }
  });
  const chunks = [];
  doc.on("data", (chunk) => chunks.push(chunk));
  const fonts = registerCvFonts(doc);
  drawPageBackdrop(doc, palette, true);
  const photoSize = 114;
  const photoX = (SPLIT_X - photoSize) / 2;
  const photoY = 46;
  if (photoBuffer) {
    try {
      doc.save();
      if (data.cv.photoShape === "rounded") {
        doc.roundedRect(photoX, photoY, photoSize, photoSize, 20).clip();
      } else {
        doc.circle(SPLIT_X / 2, photoY + photoSize / 2, photoSize / 2).clip();
      }
      doc.image(photoBuffer, photoX, photoY, {
        cover: [photoSize, photoSize],
        align: "center",
        valign: "center"
      });
      doc.restore();
    } catch {
    }
  }
  doc.save();
  if (data.cv.photoShape === "rounded") {
    doc.roundedRect(photoX, photoY, photoSize, photoSize, 20).lineWidth(5).strokeColor(palette.accent).stroke();
  } else {
    doc.circle(SPLIT_X / 2, photoY + photoSize / 2, photoSize / 2).lineWidth(5).strokeColor(palette.accent).stroke();
  }
  doc.restore();
  let sideY = photoY + photoSize + 24;
  const drawSidebarHeader = (title, icon, targetPageDoc, yPos) => {
    drawVectorIcon(targetPageDoc, icon, SIDE_LEFT, yPos, 13, palette.accent);
    targetPageDoc.font(fonts.headingSemiBold).fontSize(11.5).fillColor(palette.accent).text(title, SIDE_LEFT + 20, yPos - 0.5, { width: SIDE_W - 20, lineBreak: false });
    return yPos + 22;
  };
  sideY = drawSidebarHeader("My Contact", "user", doc, sideY);
  const contactItems = [
    ["pin", data.profile.location || "Rwanda"],
    ["phone", data.profile.phone || ""],
    ["globe", shortUrlLabel(data.profile.github_url || data.profile.linkedin_url)],
    ["mail", data.profile.email || ""]
  ].filter((pair) => Boolean(pair[1]));
  for (const [icon, text] of contactItems) {
    drawVectorIcon(doc, icon, SIDE_LEFT + 1, sideY + 1, 11, palette.accent);
    doc.font(fonts.bodyRegular).fontSize(8.2).fillColor(palette.sidebarText);
    const h = doc.heightOfString(text, { width: SIDE_W - 20, lineGap: 1.8 });
    doc.text(text, SIDE_LEFT + 18, sideY, { width: SIDE_W - 20, lineGap: 1.8 });
    sideY += Math.max(17, h + 7);
  }
  sideY += 10;
  const groupedSkills = /* @__PURE__ */ new Map();
  for (const sk of data.skills) {
    const arr = groupedSkills.get(sk.category) || [];
    arr.push(sk);
    groupedSkills.set(sk.category, arr);
  }
  const sidebarOverflowGroups = [];
  sideY = drawSidebarHeader("My Skills", "gear", doc, sideY);
  if (data.cv.showSkillLevels) {
    for (const sk of data.skills) {
      if (sideY + 26 > SIDE_BOTTOM_LIMIT) {
        const cat = sk.category || "Technical Skills";
        const existing = sidebarOverflowGroups.find(([c]) => c === cat);
        if (existing) existing[1].push(sk);
        else sidebarOverflowGroups.push([cat, [sk]]);
        continue;
      }
      doc.font(fonts.bodyRegular).fontSize(8.3).fillColor(palette.sidebarText);
      doc.text(fitText(doc, sk.name, SIDE_W - 28), SIDE_LEFT, sideY, { width: SIDE_W - 28, lineBreak: false });
      doc.font(fonts.headingSemiBold).fontSize(7.5).fillColor(palette.accent).text(`${sk.proficiency}%`, SIDE_LEFT + SIDE_W - 26, sideY, { width: 26, align: "right", lineBreak: false });
      const barY = sideY + 12;
      doc.roundedRect(SIDE_LEFT, barY, SIDE_W - 6, 6, 3).lineWidth(0.8).strokeColor(palette.accent).stroke();
      const fillW = Math.max(8, Math.round((SIDE_W - 8) * Math.min(100, sk.proficiency) / 100));
      doc.roundedRect(SIDE_LEFT + 1, barY + 1, fillW, 4, 2).fill(palette.accent);
      sideY += 24;
    }
  } else {
    for (const [cat, items] of groupedSkills) {
      const joined = items.map((i) => i.name).join(" \u2022 ");
      doc.font(fonts.headingSemiBold).fontSize(7.9);
      const catH = doc.heightOfString(cat, { width: SIDE_W });
      doc.font(fonts.bodyRegular).fontSize(7.8);
      const itemsH = doc.heightOfString(joined, { width: SIDE_W, lineGap: 1.8 });
      const needed = catH + itemsH + 10;
      if (sideY + needed > SIDE_BOTTOM_LIMIT) {
        sidebarOverflowGroups.push([cat, items]);
        continue;
      }
      doc.font(fonts.headingSemiBold).fontSize(7.9).fillColor(palette.accent).text(cat, SIDE_LEFT, sideY, { width: SIDE_W });
      sideY += catH + 2;
      doc.font(fonts.bodyRegular).fontSize(7.8).fillColor(palette.sidebarMuted).text(joined, SIDE_LEFT, sideY, { width: SIDE_W, lineGap: 1.8 });
      sideY += itemsH + 8;
    }
  }
  let rightY = 40;
  let currentPageIdx = 0;
  const rawName = (data.cv.cvTitle || "TUYISHIME HONORE").trim();
  const words = rawName.split(/\s+/);
  const firstName = words[0] || "TUYISHIME";
  const restName = words.slice(1).join(" ") || "HONORE";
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
  const startNewPage = () => {
    doc.addPage();
    currentPageIdx++;
    drawPageBackdrop(doc, palette, false);
    rightY = 48;
  };
  const ensureRightSpace = (needed) => {
    if (rightY + needed > RIGHT_BOTTOM_LIMIT) {
      startNewPage();
    }
  };
  const drawOverlappingSectionPill = (title, icon) => {
    ensureRightSpace(76);
    rightY += 6;
    const pillX = SPLIT_X - 16;
    const pillW = 248;
    const pillH = 24;
    doc.roundedRect(pillX, rightY, pillW, pillH, 12).fill(palette.accent);
    drawVectorIcon(doc, icon, pillX + 14, rightY + 6, 12, palette.accentInk);
    doc.font(fonts.headingSemiBold).fontSize(10.5).fillColor(palette.accentInk).text(title, pillX + 34, rightY + 6, { width: pillW - 44, lineBreak: false });
    rightY += pillH + 12;
  };
  const drawEntryWithBadge = (title, leftSub, badgeLabel, desc, bullets = []) => {
    doc.font(fonts.headingSemiBold).fontSize(9.5);
    const tH = doc.heightOfString(title, { width: MAIN_W - 14 });
    doc.font(fonts.bodyRegular).fontSize(8.5);
    const dH = desc ? doc.heightOfString(desc, { width: MAIN_W - 14, lineGap: 2.2 }) : 0;
    let bH = 0;
    doc.font(fonts.bodyRegular).fontSize(8.2);
    for (const b of bullets) {
      bH += doc.heightOfString(`\u2022 ${b}`, { width: MAIN_W - 22, lineGap: 1.9 }) + 2;
    }
    const totalNeed = tH + 22 + dH + bH + 10;
    ensureRightSpace(Math.min(totalNeed, 140));
    doc.circle(MAIN_LEFT + 4, rightY + 5, 3).fill(palette.accent);
    doc.font(fonts.headingSemiBold).fontSize(9.5).fillColor(palette.headingInk).text(title, MAIN_LEFT + 14, rightY, { width: MAIN_W - 14 });
    rightY += tH + 3;
    const rowY = rightY;
    doc.font(fonts.headingSemiBold).fontSize(7.1);
    const maxBadgeW = 160;
    const badgeTxt = fitText(doc, badgeLabel, maxBadgeW - 16);
    const badgeW = Math.min(maxBadgeW, doc.widthOfString(badgeTxt) + 16);
    const badgeX = MAIN_RIGHT - badgeW;
    doc.font(fonts.bodyRegular).fontSize(8.2).fillColor(palette.mutedInk).text(fitText(doc, leftSub, badgeX - (MAIN_LEFT + 14) - 8), MAIN_LEFT + 14, rowY + 2, {
      width: Math.max(80, badgeX - (MAIN_LEFT + 14) - 6),
      lineBreak: false
    });
    if (badgeTxt) {
      doc.roundedRect(badgeX, rowY, badgeW, 13.5, 6.5).fill(palette.accent);
      doc.font(fonts.headingSemiBold).fontSize(7.1).fillColor(palette.accentInk).text(badgeTxt, badgeX + 8, rowY + 2.8, { width: badgeW - 16, lineBreak: false });
    }
    rightY += 18;
    if (desc) {
      ensureRightSpace(dH + 6);
      doc.font(fonts.bodyRegular).fontSize(8.5).fillColor(palette.bodyInk).text(desc, MAIN_LEFT + 14, rightY, { width: MAIN_W - 14, lineGap: 2.2 });
      rightY += dH + 4;
    }
    for (const b of bullets) {
      const line = `\u2022 ${b}`;
      doc.font(fonts.bodyRegular).fontSize(8.2);
      const lh = doc.heightOfString(line, { width: MAIN_W - 22, lineGap: 1.9 });
      ensureRightSpace(lh + 4);
      doc.font(fonts.bodyRegular).fontSize(8.2).fillColor(palette.bodyInk).text(line, MAIN_LEFT + 20, rightY, { width: MAIN_W - 22, lineGap: 1.9 });
      rightY += lh + 2.5;
    }
    rightY += 7;
  };
  const orderedSections = Array.isArray(data.cv.sections) && data.cv.sections.length > 0 ? data.cv.sections : [
    { id: "profile", label: "Profile", visible: true },
    { id: "personal", label: "Personal Information", visible: true },
    { id: "summary", label: "Professional Summary", visible: true },
    { id: "experience", label: "Work Experience", visible: true },
    { id: "education", label: "Education Background", visible: true },
    { id: "skills", label: "Technical Skills", visible: true },
    { id: "certifications", label: "Certifications & Training", visible: true },
    { id: "languages", label: "Languages", visible: true },
    { id: "hobbies", label: "Hobbies & Interests", visible: true },
    { id: "projects", label: "Selected Projects", visible: true },
    { id: "references", label: "References", visible: false }
  ];
  let languagesSectionEnabled = false;
  for (const sec of orderedSections) {
    if (sec.id === "profile") continue;
    if (sec.id === "skills") {
      if (sec.visible && data.skills.length > 0) {
        const domainEntries = Array.from(groupedSkills.entries());
        const maxCount = Math.max(1, ...domainEntries.map(([, items]) => items.length));
        ensureRightSpace(Math.min(48 + domainEntries.length * 18, 180));
        drawOverlappingSectionPill("Competency Domains Overview", "gear");
        const labelW = 148;
        const countW = 46;
        const barW = MAIN_W - labelW - countW - 16;
        for (const [cat, items] of domainEntries) {
          ensureRightSpace(18);
          doc.font(fonts.headingSemiBold).fontSize(7.8).fillColor(palette.headingInk).text(fitText(doc, cat, labelW), MAIN_LEFT, rightY + 1, { width: labelW, lineBreak: false });
          const trackX = MAIN_LEFT + labelW + 6;
          doc.roundedRect(trackX, rightY + 2.5, barW, 6.5, 3.2).fill(palette.subtleBorder);
          const fillW = Math.max(10, Math.round(barW * items.length / maxCount));
          doc.roundedRect(trackX, rightY + 2.5, fillW, 6.5, 3.2).fill(palette.accent);
          doc.font(fonts.bodyBold).fontSize(7.6).fillColor(palette.mutedInk).text(`${items.length} skills`, trackX + barW + 6, rightY + 1, {
            width: countW,
            align: "right",
            lineBreak: false
          });
          rightY += 16.5;
        }
        rightY += 8;
      }
      continue;
    }
    if (sec.id === "languages") {
      languagesSectionEnabled = sec.visible;
      continue;
    }
    if (!sec.visible && sec.id !== "references") continue;
    if (sec.id === "personal" && data.cv.personalInfo) {
      const p = data.cv.personalInfo;
      const gridPairs = [
        ["Full Names", p.fullName],
        ["Date of Birth", p.dateOfBirth],
        ["Gender", p.gender],
        ["Nationality", p.nationality],
        ["Marital Status", p.maritalStatus],
        ["Father's Name", p.fatherName],
        ["Mother's Name", p.motherName],
        ["Telephone", p.phone],
        ["Email Address", p.email]
      ].filter((pair) => Boolean(pair[1] && pair[1].trim()));
      const residenceVal = (p.residence || "").trim();
      if (gridPairs.length > 0 || residenceVal) {
        const rows = Math.ceil(gridPairs.length / 2);
        ensureRightSpace(Math.min(48 + rows * 24 + (residenceVal ? 28 : 0), 220));
        drawOverlappingSectionPill("Personal Information", "user");
        const colW = (MAIN_W - 14) / 2;
        for (let idx = 0; idx < gridPairs.length; idx += 2) {
          ensureRightSpace(25);
          for (let col = 0; col < 2; col++) {
            const item = gridPairs[idx + col];
            if (!item) continue;
            const x = MAIN_LEFT + col * (colW + 14);
            doc.font(fonts.headingSemiBold).fontSize(7.2).fillColor(palette.mutedInk).text(item[0].toUpperCase(), x, rightY, { width: colW, lineBreak: false });
            doc.font(fonts.bodyBold).fontSize(8.4).fillColor(palette.headingInk).text(fitText(doc, item[1], colW), x, rightY + 9.5, { width: colW, lineBreak: false });
          }
          rightY += 23.5;
        }
        if (residenceVal) {
          doc.font(fonts.bodyBold).fontSize(8.4);
          const resH = doc.heightOfString(residenceVal, { width: MAIN_W });
          ensureRightSpace(resH + 16);
          doc.font(fonts.headingSemiBold).fontSize(7.2).fillColor(palette.mutedInk).text("PLACE OF RESIDENCE", MAIN_LEFT, rightY, { width: MAIN_W, lineBreak: false });
          doc.font(fonts.bodyBold).fontSize(8.4).fillColor(palette.headingInk).text(residenceVal, MAIN_LEFT, rightY + 9.5, { width: MAIN_W });
          rightY += resH + 14;
        }
        rightY += 5;
      }
    }
    if (sec.id === "summary") {
      const cleanSummary = stripMarkup(data.cv.summaryHtml || data.profile.intro);
      if (!cleanSummary) continue;
      drawOverlappingSectionPill("Professional Summary", "user");
      doc.font(fonts.bodyRegular).fontSize(8.7).fillColor(palette.bodyInk);
      const sumH = doc.heightOfString(cleanSummary, { width: MAIN_W, lineGap: 2.3 });
      ensureRightSpace(Math.min(sumH, 160));
      doc.text(cleanSummary, MAIN_LEFT, rightY, { width: MAIN_W, lineGap: 2.3 });
      rightY += sumH + 10;
    }
    if (sec.id === "experience" && data.experiences.length > 0) {
      drawOverlappingSectionPill("Work Experience", "work");
      for (const exp of data.experiences) {
        const period = `${exp.start_date} \u2013 ${exp.is_current ? "Present" : exp.end_date}`;
        const bullets = [
          ...Array.isArray(exp.responsibilities) ? exp.responsibilities : [],
          ...Array.isArray(exp.achievements) ? exp.achievements.map((a) => `Achievement: ${a}`) : []
        ].slice(0, 4);
        drawEntryWithBadge(exp.job_title, period, exp.organization, exp.summary, bullets);
      }
    }
    if (sec.id === "education" && data.education.length > 0) {
      drawOverlappingSectionPill("Education Background", "edu");
      for (const edu of data.education) {
        drawEntryWithBadge(
          edu.degree_title,
          `${edu.period} \u2022 ${edu.status}`,
          edu.institution,
          edu.description
        );
      }
    }
    if (sec.id === "certifications" && data.certificates.length > 0) {
      const certs = data.certificates.filter((c) => (c.category || "").toUpperCase() !== "CV");
      if (certs.length > 0) {
        drawOverlappingSectionPill("Certifications & Training", "cert");
        for (const c of certs) {
          drawEntryWithBadge(
            c.title,
            c.issue_period || c.category || "Verified Credential",
            c.issuer,
            c.description
          );
        }
      }
    }
    if (sec.id === "hobbies" && Array.isArray(data.cv.hobbies) && data.cv.hobbies.length > 0) {
      const hobbies = data.cv.hobbies.map((h) => String(h || "").trim()).filter(Boolean);
      if (hobbies.length > 0) {
        const rows = Math.ceil(hobbies.length / 2);
        ensureRightSpace(Math.min(48 + rows * 17, 130));
        drawOverlappingSectionPill("Hobbies & Interests", "gear");
        const colW = (MAIN_W - 14) / 2;
        for (let idx = 0; idx < hobbies.length; idx += 2) {
          ensureRightSpace(18);
          for (let col = 0; col < 2; col++) {
            const h = hobbies[idx + col];
            if (!h) continue;
            const x = MAIN_LEFT + col * (colW + 14);
            doc.circle(x + 4, rightY + 4.5, 2.3).fill(palette.accent);
            doc.font(fonts.bodyRegular).fontSize(8.5).fillColor(palette.bodyInk).text(fitText(doc, h, colW - 14), x + 12, rightY, { width: colW - 14, lineBreak: false });
          }
          rightY += 16;
        }
        rightY += 8;
      }
    }
    if (sec.id === "projects" && data.projects.length > 0) {
      drawOverlappingSectionPill("Selected Projects", "code");
      for (const p of data.projects) {
        const meta = [p.technologies?.length ? p.technologies.join(", ") : "", p.live_url || ""].filter(Boolean).join(" \u2022 ");
        drawEntryWithBadge(
          p.title,
          fitText(doc, meta || p.category, 150),
          p.category || "Project",
          p.description
        );
      }
    }
    if (sec.id === "references" && data.references.length > 0) {
      drawOverlappingSectionPill("Professional References", "refs");
      for (const r of data.references) {
        const contact = [r.phone ? `Tel: ${r.phone}` : "", r.email || ""].filter(Boolean).join(" \u2022 ");
        drawEntryWithBadge(r.name, contact || r.position, r.organization, r.position);
      }
    }
  }
  if (currentPageIdx === 0 && languagesSectionEnabled && data.languages.length > 0) {
    drawOverlappingSectionPill("Languages", "lang");
    for (const lang of data.languages) {
      drawEntryWithBadge(
        lang.language,
        `Speaking: ${lang.speaking} \u2022 Listening: ${lang.listening}`,
        `${lang.reading} / ${lang.writing}`,
        ""
      );
    }
  }
  const mandatoryDecl = (data.cv.declarationText || "").trim() || "I, Tuyishime Honore, declare that the information I provided is true and accurate.";
  doc.font(fonts.bodyRegular).fontSize(9.2);
  const declTextH = doc.heightOfString(mandatoryDecl, { width: MAIN_W - 24, lineGap: 2.5 });
  const declBoxH = declTextH + 58;
  ensureRightSpace(44 + declBoxH + 12);
  drawOverlappingSectionPill("Declaration", "cert");
  const boxY = rightY;
  doc.roundedRect(MAIN_LEFT, boxY, MAIN_W, declBoxH, 8).fill("#F8FAFC");
  doc.roundedRect(MAIN_LEFT, boxY, MAIN_W, declBoxH, 8).lineWidth(0.8).strokeColor(palette.subtleBorder).stroke();
  doc.rect(MAIN_LEFT, boxY, 4, declBoxH).fill(palette.accent);
  doc.font(fonts.bodyBold).fontSize(9.2).fillColor(palette.headingInk).text(mandatoryDecl, MAIN_LEFT + 14, boxY + 11, {
    width: MAIN_W - 24,
    lineGap: 2.5
  });
  const sigY = boxY + 11 + declTextH + 22;
  const sigColW = (MAIN_W - 36) / 2;
  doc.moveTo(MAIN_LEFT + 14, sigY).lineTo(MAIN_LEFT + 14 + sigColW, sigY).lineWidth(0.75).strokeColor(palette.mutedInk).stroke();
  doc.font(fonts.headingSemiBold).fontSize(7.5).fillColor(palette.mutedInk).text(`Signature  (${data.cv.personalInfo?.fullName || "TUYISHIME Honore"})`, MAIN_LEFT + 14, sigY + 4, {
    width: sigColW,
    lineBreak: false
  });
  const dateX = MAIN_LEFT + 22 + sigColW;
  doc.moveTo(dateX, sigY).lineTo(dateX + sigColW, sigY).lineWidth(0.75).strokeColor(palette.mutedInk).stroke();
  doc.font(fonts.headingSemiBold).fontSize(7.5).fillColor(palette.mutedInk).text("Date", dateX, sigY + 4, {
    width: sigColW,
    lineBreak: false
  });
  rightY = boxY + declBoxH + 10;
  if (currentPageIdx >= 1) {
    doc.switchToPage(1);
    let side2Y = 52;
    if (sidebarOverflowGroups.length > 0) {
      side2Y = drawSidebarHeader("More Skills & Tools", "gear", doc, side2Y);
      for (const [cat, items] of sidebarOverflowGroups) {
        const joined = items.map((i) => i.name).join(" \u2022 ");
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
      side2Y = drawSidebarHeader("Languages", "lang", doc, side2Y);
      for (const lang of data.languages) {
        if (side2Y + 34 > SIDE_BOTTOM_LIMIT) break;
        doc.font(fonts.headingSemiBold).fontSize(8.5).fillColor(palette.sidebarText).text(lang.language, SIDE_LEFT, side2Y, { width: SIDE_W - 60, lineBreak: false });
        doc.font(fonts.bodyRegular).fontSize(7.6).fillColor(palette.accent).text(lang.speaking, SIDE_LEFT + SIDE_W - 60, side2Y, { width: 60, align: "right", lineBreak: false });
        const barRatio = /excellent|native/i.test(lang.speaking) ? 1 : /good|fluent/i.test(lang.speaking) ? 0.78 : 0.6;
        const barY = side2Y + 12;
        doc.roundedRect(SIDE_LEFT, barY, SIDE_W - 6, 6, 3).lineWidth(0.8).strokeColor(palette.accent).stroke();
        doc.roundedRect(SIDE_LEFT + 1, barY + 1, Math.round((SIDE_W - 8) * barRatio), 4, 2).fill(palette.accent);
        doc.font(fonts.bodyRegular).fontSize(7).fillColor(palette.sidebarMuted).text(
          `R: ${lang.reading} \u2022 W: ${lang.writing}`,
          SIDE_LEFT,
          barY + 8,
          { width: SIDE_W, lineBreak: false }
        );
        side2Y += 34;
      }
      side2Y += 10;
    }
    if (side2Y + 95 < SIDE_BOTTOM_LIMIT) {
      side2Y = drawSidebarHeader("Core Focus", "code", doc, side2Y);
      const pillars = [
        "ICT & EdTech Leadership",
        "Mathematics & Science Teaching",
        "Full-Stack Web Development",
        "Theology & Christian Education",
        "Christian Ministry & Evangelism"
      ];
      for (const pil of pillars) {
        if (side2Y + 16 > SIDE_BOTTOM_LIMIT) break;
        doc.circle(SIDE_LEFT + 4, side2Y + 4, 2.2).fill(palette.accent);
        doc.font(fonts.bodyRegular).fontSize(8).fillColor(palette.sidebarText).text(pil, SIDE_LEFT + 12, side2Y, { width: SIDE_W - 12, lineBreak: false });
        side2Y += 15;
      }
    }
  }
  const range = doc.bufferedPageRange();
  for (let i = 0; i < range.count; i++) {
    doc.switchToPage(i);
    if (i > 0) {
      doc.font(fonts.headingSemiBold).fontSize(7.5).fillColor(palette.mutedInk).text(`${data.cv.cvTitle || "TUYISHIME HONORE"} \u2014 CURRICULUM VITAE`, MAIN_LEFT, 22, {
        width: MAIN_W,
        lineBreak: false
      });
      doc.moveTo(MAIN_LEFT, 33).lineTo(MAIN_RIGHT, 33).lineWidth(0.6).strokeColor(palette.subtleBorder).stroke();
    }
    doc.font(fonts.bodyRegular).fontSize(7.5).fillColor(palette.mutedInk).text(`${data.profile.email}  \u2022  ${data.profile.location}`, MAIN_LEFT, 814, {
      width: MAIN_W - 75,
      lineBreak: false
    });
    doc.font(fonts.headingSemiBold).fontSize(7.8).fillColor(palette.headingInk).text(`Page ${i + 1} of ${range.count}`, MAIN_RIGHT - 70, 814, {
      width: 70,
      align: "right",
      lineBreak: false
    });
  }
  doc.end();
  return new Promise((resolve, reject) => {
    doc.on("end", () => resolve(Buffer.concat(chunks)));
    doc.on("error", reject);
  });
}
var import_fs2, import_path2, import_url, dynamicImport, PALETTES, A4_W, A4_H, SPLIT_X, SIDE_LEFT, SIDE_W, MAIN_LEFT, MAIN_RIGHT, MAIN_W, RIGHT_BOTTOM_LIMIT, SIDE_BOTTOM_LIMIT;
var init_cvPdfGenerator = __esm({
  "src/backend/cvPdfGenerator.ts"() {
    "use strict";
    import_fs2 = __toESM(require("fs"));
    import_path2 = __toESM(require("path"));
    import_url = require("url");
    dynamicImport = new Function("specifier", "return import(specifier)");
    PALETTES = {
      executive: {
        sidebarBg: "#04152D",
        accent: "#F7B93E",
        accentInk: "#04152D",
        headingInk: "#04152D",
        bodyInk: "#334155",
        mutedInk: "#64748B",
        sidebarText: "#F8FAFC",
        sidebarMuted: "#CBD5E1",
        subtleBorder: "#E2E8F0"
      },
      "modern-emerald": {
        sidebarBg: "#04251C",
        accent: "#34D399",
        accentInk: "#04251C",
        headingInk: "#064E3B",
        bodyInk: "#334155",
        mutedInk: "#64748B",
        sidebarText: "#F8FAFC",
        sidebarMuted: "#CBD5E1",
        subtleBorder: "#D1FAE5"
      },
      "academic-classic": {
        sidebarBg: "#172554",
        accent: "#F59E0B",
        accentInk: "#172554",
        headingInk: "#1E3A8A",
        bodyInk: "#334155",
        mutedInk: "#64748B",
        sidebarText: "#F8FAFC",
        sidebarMuted: "#CBD5E1",
        subtleBorder: "#DBEAFE"
      }
    };
    A4_W = 595.28;
    A4_H = 841.89;
    SPLIT_X = 212;
    SIDE_LEFT = 24;
    SIDE_W = 166;
    MAIN_LEFT = 234;
    MAIN_RIGHT = 552;
    MAIN_W = MAIN_RIGHT - MAIN_LEFT;
    RIGHT_BOTTOM_LIMIT = 788;
    SIDE_BOTTOM_LIMIT = 795;
  }
});

// src/backend/cvWordGenerator.ts
var cvWordGenerator_exports = {};
__export(cvWordGenerator_exports, {
  generateCvDocxBuffer: () => generateCvDocxBuffer
});
function stripMarkup2(raw) {
  return String(raw || "").replace(/<br\s*\/?>/gi, "\n").replace(/<\/(p|li|div|h\d)>/gi, "\n").replace(/<li[^>]*>/gi, "\u2022 ").replace(/<[^>]+>/g, "").replace(/!\[([^\]]*)\]\([^)]+\)/g, "").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").replace(/\*\*(.+?)\*\*/g, "$1").replace(/\*(.+?)\*/g, "$1").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&nbsp;/g, " ").replace(/\n{3,}/g, "\n\n").trim();
}
function sectionHeading(title, palette) {
  return new import_docx.Paragraph({
    heading: import_docx.HeadingLevel.HEADING_2,
    spacing: { before: 240, after: 100 },
    border: {
      bottom: {
        color: palette.accentHex,
        space: 4,
        style: import_docx.BorderStyle.SINGLE,
        size: 8
      }
    },
    children: [
      new import_docx.TextRun({
        text: title.toUpperCase(),
        font: "Poppins",
        bold: true,
        size: 22,
        color: palette.headingHex
      })
    ]
  });
}
function bodyParagraph(text, palette, options) {
  return new import_docx.Paragraph({
    spacing: { after: options?.after ?? 80 },
    ...options?.bullet ? { bullet: { level: 0 } } : {},
    children: [
      new import_docx.TextRun({
        text,
        font: "Poppins",
        bold: options?.bold ?? false,
        italics: options?.italic ?? false,
        size: options?.size ?? 20,
        color: options?.color ?? palette.bodyHex
      })
    ]
  });
}
async function generateCvDocxBuffer(data) {
  const palette = PALETTES2[data.cv.pdfTemplate] || PALETTES2.executive;
  const { cv, profile } = data;
  const children = [];
  const fullName = (cv.cvTitle || profile.full_name || "TUYISHIME HONORE").trim();
  children.push(
    new import_docx.Paragraph({
      alignment: import_docx.AlignmentType.LEFT,
      spacing: { after: 60 },
      children: [
        new import_docx.TextRun({
          text: fullName,
          font: "Poppins",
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
      new import_docx.Paragraph({
        spacing: { after: 180 },
        border: {
          bottom: {
            color: "CBD5E1",
            space: 6,
            style: import_docx.BorderStyle.SINGLE,
            size: 6
          }
        },
        children: [
          new import_docx.TextRun({
            text: contactParts.join("  |  "),
            font: "Poppins",
            size: 18,
            color: palette.mutedHex
          })
        ]
      })
    );
  }
  const visibleSections = (cv.sections || []).filter((s) => s.visible);
  for (const sec of visibleSections) {
    if (sec.id === "profile") continue;
    if (sec.id === "personal") {
      const p = cv.personalInfo;
      const rows = [
        ["Full Name", p.fullName],
        ["Date of Birth", p.dateOfBirth],
        ["Gender", p.gender],
        ["Nationality", p.nationality],
        ["Marital Status", p.maritalStatus],
        ["Residence", p.residence],
        ["Phone", p.phone],
        ["Email", p.email]
      ].filter(([, val]) => Boolean(val && val.trim()));
      if (rows.length > 0) {
        children.push(sectionHeading(sec.label || "Personal Information", palette));
        for (const [label, val] of rows) {
          children.push(
            new import_docx.Paragraph({
              spacing: { after: 50 },
              children: [
                new import_docx.TextRun({ text: `${label}: `, font: "Poppins", bold: true, size: 19, color: palette.headingHex }),
                new import_docx.TextRun({ text: val, font: "Poppins", size: 19, color: palette.bodyHex })
              ]
            })
          );
        }
      }
      continue;
    }
    if (sec.id === "summary") {
      const text = stripMarkup2(cv.summaryHtml);
      if (text) {
        children.push(sectionHeading(sec.label || "Professional Summary", palette));
        for (const para of text.split(/\n{2,}/)) {
          if (para.trim()) children.push(bodyParagraph(para.trim(), palette));
        }
      }
      continue;
    }
    if (sec.id === "experience" && data.experiences.length > 0) {
      children.push(sectionHeading(sec.label || "Professional Experience", palette));
      for (const exp of data.experiences) {
        const period = `${exp.start_date} \u2013 ${exp.is_current ? "Present" : exp.end_date}`;
        children.push(
          new import_docx.Paragraph({
            spacing: { before: 100, after: 30 },
            children: [
              new import_docx.TextRun({ text: exp.job_title, font: "Poppins", bold: true, size: 21, color: palette.headingHex }),
              new import_docx.TextRun({ text: `  \u2022  ${exp.organization}`, font: "Poppins", bold: true, size: 20, color: palette.accentHex })
            ]
          })
        );
        children.push(
          bodyParagraph([period, exp.location].filter(Boolean).join("  |  "), palette, {
            italic: true,
            size: 18,
            color: palette.mutedHex,
            after: 50
          })
        );
        if (exp.summary) {
          children.push(bodyParagraph(stripMarkup2(exp.summary), palette, { after: 50 }));
        }
        for (const resp of exp.responsibilities || []) {
          if (resp.trim()) children.push(bodyParagraph(stripMarkup2(resp), palette, { bullet: true, size: 19, after: 40 }));
        }
        for (const ach of exp.achievements || []) {
          if (ach.trim()) children.push(bodyParagraph(`Achievement: ${stripMarkup2(ach)}`, palette, { bullet: true, size: 19, after: 40 }));
        }
      }
      continue;
    }
    if (sec.id === "education" && data.education.length > 0) {
      children.push(sectionHeading(sec.label || "Education", palette));
      for (const edu of data.education) {
        children.push(
          new import_docx.Paragraph({
            spacing: { before: 80, after: 30 },
            children: [
              new import_docx.TextRun({ text: edu.degree_title, font: "Poppins", bold: true, size: 20, color: palette.headingHex }),
              new import_docx.TextRun({ text: `  \u2022  ${edu.institution}`, font: "Poppins", bold: true, size: 19, color: palette.accentHex })
            ]
          })
        );
        children.push(
          bodyParagraph([edu.period, edu.status].filter(Boolean).join("  |  "), palette, {
            italic: true,
            size: 18,
            color: palette.mutedHex,
            after: 40
          })
        );
        if (edu.description) {
          children.push(bodyParagraph(stripMarkup2(edu.description), palette, { size: 19, after: 50 }));
        }
      }
      continue;
    }
    if (sec.id === "skills" && data.skills.length > 0) {
      children.push(sectionHeading(sec.label || "Technical Skills", palette));
      const grouped = /* @__PURE__ */ new Map();
      for (const sk of data.skills) {
        const list = grouped.get(sk.category) || [];
        list.push(cv.showSkillLevels && sk.proficiency > 0 ? `${sk.name} (${sk.proficiency}%)` : sk.name);
        grouped.set(sk.category, list);
      }
      for (const [cat, items] of grouped.entries()) {
        children.push(
          new import_docx.Paragraph({
            spacing: { after: 60 },
            children: [
              new import_docx.TextRun({ text: `${cat}: `, font: "Poppins", bold: true, size: 19, color: palette.headingHex }),
              new import_docx.TextRun({ text: items.join(", "), font: "Poppins", size: 19, color: palette.bodyHex })
            ]
          })
        );
      }
      continue;
    }
    if (sec.id === "certifications" && data.certificates.length > 0) {
      children.push(sectionHeading(sec.label || "Certifications", palette));
      for (const cert of data.certificates) {
        const meta = [cert.issuer, cert.issue_period].filter(Boolean).join(" \u2022 ");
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
    if (sec.id === "languages" && data.languages.length > 0) {
      children.push(sectionHeading(sec.label || "Languages", palette));
      for (const lang of data.languages) {
        children.push(
          bodyParagraph(
            `${lang.language} \u2014 Speaking: ${lang.speaking}, Listening: ${lang.listening}, Reading: ${lang.reading}, Writing: ${lang.writing}`,
            palette,
            { bullet: true, size: 19, after: 40 }
          )
        );
      }
      continue;
    }
    if (sec.id === "hobbies" && cv.hobbies.length > 0) {
      children.push(sectionHeading(sec.label || "Hobbies & Interests", palette));
      children.push(bodyParagraph(cv.hobbies.join("  \u2022  "), palette, { size: 19 }));
      continue;
    }
    if (sec.id === "projects" && data.projects.length > 0) {
      children.push(sectionHeading(sec.label || "Selected Projects", palette));
      for (const proj of data.projects) {
        children.push(
          new import_docx.Paragraph({
            spacing: { before: 70, after: 25 },
            children: [
              new import_docx.TextRun({ text: proj.title, font: "Poppins", bold: true, size: 20, color: palette.headingHex }),
              ...proj.category ? [new import_docx.TextRun({ text: `  (${proj.category})`, font: "Poppins", size: 18, color: palette.accentHex })] : []
            ]
          })
        );
        if (proj.description) {
          children.push(bodyParagraph(stripMarkup2(proj.description), palette, { size: 19, after: 35 }));
        }
        const meta = [
          proj.technologies?.length ? `Tech: ${proj.technologies.join(", ")}` : "",
          proj.live_url
        ].filter(Boolean);
        if (meta.length > 0) {
          children.push(bodyParagraph(meta.join("  |  "), palette, { size: 18, color: palette.mutedHex, after: 50 }));
        }
      }
      continue;
    }
    if (sec.id === "references" && cv.includeReferencesInPdf && data.references.length > 0) {
      children.push(sectionHeading(sec.label || "References", palette));
      for (const ref of data.references) {
        const contact = [ref.phone, ref.email].filter(Boolean).join(" \u2022 ");
        children.push(
          bodyParagraph(
            `${ref.name} \u2014 ${ref.position}, ${ref.organization}${contact ? ` (${contact})` : ""}`,
            palette,
            { bullet: true, size: 19, after: 40 }
          )
        );
      }
    }
  }
  if (cv.declarationText) {
    children.push(sectionHeading("Declaration", palette));
    children.push(bodyParagraph(cv.declarationText, palette, { italic: true, size: 19 }));
  }
  const doc = new import_docx.Document({
    creator: profile.full_name || "Honore Tuyishime",
    title: `${fullName} \u2014 Curriculum Vitae`,
    description: cv.headline || "Professional Curriculum Vitae",
    styles: {
      default: {
        document: {
          run: {
            font: "Poppins",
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
  return import_docx.Packer.toBuffer(doc);
}
var import_docx, PALETTES2;
var init_cvWordGenerator = __esm({
  "src/backend/cvWordGenerator.ts"() {
    "use strict";
    import_docx = require("docx");
    PALETTES2 = {
      executive: {
        headingHex: "04152D",
        accentHex: "B45309",
        bodyHex: "1E293B",
        mutedHex: "64748B"
      },
      "modern-emerald": {
        headingHex: "064E3B",
        accentHex: "059669",
        bodyHex: "1E293B",
        mutedHex: "64748B"
      },
      "academic-classic": {
        headingHex: "1E1B4B",
        accentHex: "4F46E5",
        bodyHex: "1E293B",
        mutedHex: "64748B"
      }
    };
  }
});

// src/backend/server.ts
var import_config = require("dotenv/config");
var import_cors = __toESM(require("cors"));
var import_express = __toESM(require("express"));
var import_fs3 = __toESM(require("fs"));
var import_groq_sdk = __toESM(require("groq-sdk"));
var import_multer = __toESM(require("multer"));
var import_openai = __toESM(require("openai"));
var import_path3 = __toESM(require("path"));
var import_pdf_parse = __toESM(require("pdf-parse"));

// src/database/neonClient.ts
var import_pg = require("pg");
var pool = null;
function getPool() {
  if (pool) return pool;
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not set.");
  }
  pool = new import_pg.Pool({
    connectionString,
    ssl: { rejectUnauthorized: false },
    max: 4,
    idleTimeoutMillis: 6e4,
    connectionTimeoutMillis: 3e4,
    keepAlive: true,
    keepAliveInitialDelayMillis: 5e3
  });
  pool.on("error", (err) => {
    console.error("[NeonPool] Idle client error handled:", err.message);
  });
  const rawQuery = pool.query.bind(pool);
  pool.query = (async (...args) => {
    const maxAttempts = 3;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await rawQuery(...args);
      } catch (err) {
        const code = err?.code || "";
        const msg = err?.message || "";
        const isTransient = code === "ECONNRESET" || code === "ETIMEDOUT" || code === "EPIPE" || code === "57P01" || code === "EAI_AGAIN" || /timeout exceeded|ECONNRESET|ETIMEDOUT|Connection terminated|Client has encountered a connection error/i.test(msg);
        if (!isTransient || attempt >= maxAttempts) {
          throw err;
        }
        await new Promise((r) => setTimeout(r, 250 * attempt));
      }
    }
    throw new Error("Neon query retry exhausted");
  });
  return pool;
}
async function checkDatabaseHealth() {
  const db = getPool();
  const result = await db.query("SELECT NOW()::text AS now");
  return {
    ok: true,
    now: result.rows[0]?.now ?? (/* @__PURE__ */ new Date()).toISOString()
  };
}

// src/backend/adminHandlers.ts
var import_crypto3 = __toESM(require("crypto"));
var import_fs = __toESM(require("fs"));
var import_path = __toESM(require("path"));

// src/database/auth.ts
var import_bcryptjs = __toESM(require("bcryptjs"));
var import_crypto = __toESM(require("crypto"));
var BCRYPT_ROUNDS = 12;
var SESSION_COOKIE_NAME = "honore_admin_session";
var SESSION_TTL_HOURS = 24;
var loginAttempts = /* @__PURE__ */ new Map();
function hashPassword(password) {
  return import_bcryptjs.default.hashSync(password, BCRYPT_ROUNDS);
}
function verifyPassword(password, storedHash) {
  if (!storedHash) return false;
  if (storedHash.startsWith("$2a$") || storedHash.startsWith("$2b$") || storedHash.startsWith("$2y$")) {
    return import_bcryptjs.default.compareSync(password, storedHash);
  }
  const parts = storedHash.split(":");
  if (parts.length !== 2) return false;
  const [salt, expectedHex] = parts;
  const actualBuf = import_crypto.default.scryptSync(password, salt, 64);
  const expectedBuf = Buffer.from(expectedHex, "hex");
  if (actualBuf.length !== expectedBuf.length) return false;
  return import_crypto.default.timingSafeEqual(actualBuf, expectedBuf);
}
function hashSessionToken(token) {
  return import_crypto.default.createHash("sha256").update(token).digest("hex");
}
function parseCookies(req) {
  const header = req.headers.cookie || "";
  const cookies = {};
  for (const part of header.split(";")) {
    const idx = part.indexOf("=");
    if (idx <= 0) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    cookies[key] = val;
  }
  return cookies;
}
function getClientIp(req) {
  const forwarded = req.headers["x-forwarded-for"];
  if (typeof forwarded === "string" && forwarded.length > 0) {
    return forwarded.split(",")[0].trim();
  }
  return req.socket?.remoteAddress || "unknown";
}
function checkLoginRateLimit(ip) {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    return { allowed: true, retryAfterSec: 0 };
  }
  if (entry.count >= 10) {
    return {
      allowed: false,
      retryAfterSec: Math.ceil((entry.resetAt - now) / 1e3)
    };
  }
  return { allowed: true, retryAfterSec: 0 };
}
function recordFailedLogin(ip) {
  const now = Date.now();
  const windowMs = 15 * 60 * 1e3;
  const existing = loginAttempts.get(ip);
  if (!existing || now > existing.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + windowMs });
  } else {
    existing.count += 1;
  }
}
function clearFailedLogins(ip) {
  loginAttempts.delete(ip);
}
async function createAdminSession(adminId, ipAddress) {
  const rawToken = import_crypto.default.randomBytes(32).toString("hex");
  const tokenHash = hashSessionToken(rawToken);
  const csrfToken = import_crypto.default.randomBytes(24).toString("hex");
  const expiresAt = new Date(Date.now() + SESSION_TTL_HOURS * 3600 * 1e3);
  const db = getPool();
  await db.query(
    `INSERT INTO admin_sessions (token_hash, admin_id, csrf_token, expires_at, ip_address)
     VALUES ($1, $2, $3, $4, $5)`,
    [tokenHash, adminId, csrfToken, expiresAt.toISOString(), ipAddress]
  );
  await db.query("DELETE FROM admin_sessions WHERE expires_at < NOW()");
  return { rawToken, csrfToken, expiresAt };
}
function setSessionCookie(res, rawToken, expiresAt) {
  const isProd = process.env.NODE_ENV === "production" || Boolean(process.env.VERCEL);
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(rawToken)}`,
    "Path=/",
    "HttpOnly",
    "SameSite=Lax",
    `Expires=${expiresAt.toUTCString()}`
  ];
  if (isProd) parts.push("Secure");
  res.setHeader("Set-Cookie", parts.join("; "));
}
function clearSessionCookie(res) {
  res.setHeader(
    "Set-Cookie",
    `${SESSION_COOKIE_NAME}=; Path=/; HttpOnly; SameSite=Lax; Expires=Thu, 01 Jan 1970 00:00:00 GMT`
  );
}
async function authenticateAdminRequest(req) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return null;
  const tokenHash = hashSessionToken(rawToken);
  const db = getPool();
  const res = await db.query(
    `SELECT u.id, u.username, u.email, u.role, s.csrf_token
     FROM admin_sessions s
     JOIN admin_users u ON u.id = s.admin_id
     WHERE s.token_hash = $1 AND s.expires_at > NOW()
     LIMIT 1`,
    [tokenHash]
  );
  if (res.rows.length === 0) return null;
  const row = res.rows[0];
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    role: row.role,
    csrfToken: row.csrf_token
  };
}
async function destroyAdminSession(req) {
  const cookies = parseCookies(req);
  const rawToken = cookies[SESSION_COOKIE_NAME];
  if (!rawToken) return;
  const db = getPool();
  await db.query("DELETE FROM admin_sessions WHERE token_hash = $1", [hashSessionToken(rawToken)]);
}
function verifyCsrfHeader(req, admin) {
  const method = (req.method || "GET").toUpperCase();
  if (method === "GET" || method === "HEAD" || method === "OPTIONS") return true;
  const headerToken = req.headers["x-csrf-token"];
  if (typeof headerToken !== "string" || !headerToken) return false;
  const a = Buffer.from(headerToken);
  const b = Buffer.from(admin.csrfToken);
  if (a.length !== b.length) return false;
  return import_crypto.default.timingSafeEqual(a, b);
}
async function logAdminAudit(adminUsername, action, entityType, entityId, details) {
  const db = getPool();
  await db.query(
    `INSERT INTO audit_logs (admin_username, action, entity_type, entity_id, details)
     VALUES ($1, $2, $3, $4, $5)`,
    [adminUsername, action, entityType, String(entityId), details]
  );
}

// src/database/cmsSeed.ts
var import_crypto2 = __toESM(require("crypto"));

// src/database/cmsSchema.ts
var cmsSchemaPromise = null;
async function ensureFullCmsSchema() {
  if (cmsSchemaPromise) return cmsSchemaPromise;
  cmsSchemaPromise = (async () => {
    const db = getPool();
    await db.query(`
      CREATE TABLE IF NOT EXISTS contacts (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        email TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS status TEXT NOT NULL DEFAULT 'unread';
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS archived BOOLEAN NOT NULL DEFAULT FALSE;
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS replied_at TIMESTAMPTZ;
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS organization TEXT NOT NULL DEFAULT '';
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS subject TEXT NOT NULL DEFAULT 'General Inquiry';
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS email_delivery_status TEXT NOT NULL DEFAULT 'pending';
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS email_provider_message_id TEXT NOT NULL DEFAULT '';
      ALTER TABLE contacts ADD COLUMN IF NOT EXISTS email_delivery_error TEXT NOT NULL DEFAULT '';
      CREATE INDEX IF NOT EXISTS idx_contacts_created_at ON contacts (created_at DESC);

      CREATE TABLE IF NOT EXISTS admin_users (
        id SERIAL PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        email TEXT NOT NULL,
        password_hash TEXT NOT NULL,
        role TEXT NOT NULL DEFAULT 'super_admin',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        last_login_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS admin_sessions (
        token_hash TEXT PRIMARY KEY,
        admin_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
        csrf_token TEXT NOT NULL,
        ip_address TEXT NOT NULL DEFAULT '',
        expires_at TIMESTAMPTZ NOT NULL,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_admin_sessions_expires ON admin_sessions (expires_at);

      CREATE TABLE IF NOT EXISTS site_profile (
        id INTEGER PRIMARY KEY DEFAULT 1,
        full_name TEXT NOT NULL,
        headline TEXT NOT NULL,
        subtitle TEXT NOT NULL,
        intro TEXT NOT NULL,
        bio_paragraphs JSONB NOT NULL DEFAULT '[]'::jsonb,
        current_title TEXT NOT NULL,
        current_organization TEXT NOT NULL,
        current_period TEXT NOT NULL,
        email TEXT NOT NULL,
        phone TEXT NOT NULL,
        location TEXT NOT NULL,
        github_url TEXT NOT NULL,
        linkedin_url TEXT NOT NULL,
        twitter_url TEXT NOT NULL,
        youtube_ict_url TEXT NOT NULL,
        youtube_ministry_url TEXT NOT NULL,
        whatsapp_channel_url TEXT NOT NULL,
        profile_image_url TEXT NOT NULL,
        hero_image_url TEXT NOT NULL,
        cv_file_url TEXT NOT NULL,
        footer_about TEXT NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS experiences (
        id SERIAL PRIMARY KEY,
        organization TEXT NOT NULL,
        job_title TEXT NOT NULL,
        start_date TEXT NOT NULL,
        end_date TEXT NOT NULL DEFAULT '',
        is_current BOOLEAN NOT NULL DEFAULT FALSE,
        location TEXT NOT NULL DEFAULT 'Rwanda',
        summary TEXT NOT NULL DEFAULT '',
        responsibilities JSONB NOT NULL DEFAULT '[]'::jsonb,
        achievements JSONB NOT NULL DEFAULT '[]'::jsonb,
        logo_url TEXT NOT NULL DEFAULT '',
        image_url TEXT NOT NULL DEFAULT '',
        accent_color TEXT NOT NULL DEFAULT '#10b981',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS education_items (
        id SERIAL PRIMARY KEY,
        institution TEXT NOT NULL,
        degree_title TEXT NOT NULL,
        period TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'Completed',
        description TEXT NOT NULL DEFAULT '',
        highlights JSONB NOT NULL DEFAULT '[]'::jsonb,
        certificate_url TEXT NOT NULL DEFAULT '',
        accent_color TEXT NOT NULL DEFAULT '#0ea5e9',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS skills (
        id SERIAL PRIMARY KEY,
        category TEXT NOT NULL,
        name TEXT NOT NULL,
        proficiency INTEGER NOT NULL DEFAULT 85,
        icon TEXT NOT NULL DEFAULT 'fa-solid fa-code',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_published BOOLEAN NOT NULL DEFAULT TRUE
      );

      CREATE TABLE IF NOT EXISTS projects (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Web Application',
        description TEXT NOT NULL,
        technologies JSONB NOT NULL DEFAULT '[]'::jsonb,
        live_url TEXT NOT NULL DEFAULT '',
        github_url TEXT NOT NULL DEFAULT '',
        screenshot_url TEXT NOT NULL DEFAULT '',
        screenshots JSONB NOT NULL DEFAULT '[]'::jsonb,
        video_url TEXT NOT NULL DEFAULT '',
        document_url TEXT NOT NULL DEFAULT '',
        is_featured BOOLEAN NOT NULL DEFAULT FALSE,
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE projects ADD COLUMN IF NOT EXISTS screenshots JSONB NOT NULL DEFAULT '[]'::jsonb;

      CREATE TABLE IF NOT EXISTS certificates (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        issuer TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Certification',
        issue_period TEXT NOT NULL DEFAULT '',
        description TEXT NOT NULL DEFAULT '',
        file_url TEXT NOT NULL DEFAULT '',
        accent_color TEXT NOT NULL DEFAULT '#10b981',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_published BOOLEAN NOT NULL DEFAULT TRUE
      );

      CREATE TABLE IF NOT EXISTS publications (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Ministry & Leadership',
        summary TEXT NOT NULL DEFAULT '',
        body TEXT NOT NULL DEFAULT '',
        external_url TEXT NOT NULL DEFAULT '',
        video_url TEXT NOT NULL DEFAULT '',
        published_date TEXT NOT NULL DEFAULT '',
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INTEGER NOT NULL DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS media_items (
        id SERIAL PRIMARY KEY,
        title TEXT NOT NULL,
        category TEXT NOT NULL DEFAULT 'Image',
        mime_type TEXT NOT NULL DEFAULT 'image/jpeg',
        file_url TEXT NOT NULL,
        caption TEXT NOT NULL DEFAULT '',
        album TEXT NOT NULL DEFAULT 'General',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_featured BOOLEAN NOT NULL DEFAULT FALSE,
        is_published BOOLEAN NOT NULL DEFAULT TRUE,
        size_bytes INTEGER NOT NULL DEFAULT 0,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      ALTER TABLE media_items ADD COLUMN IF NOT EXISTS caption TEXT NOT NULL DEFAULT '';
      ALTER TABLE media_items ADD COLUMN IF NOT EXISTS album TEXT NOT NULL DEFAULT 'General';
      ALTER TABLE media_items ADD COLUMN IF NOT EXISTS sort_order INTEGER NOT NULL DEFAULT 0;
      ALTER TABLE media_items ADD COLUMN IF NOT EXISTS is_featured BOOLEAN NOT NULL DEFAULT FALSE;
      ALTER TABLE media_items ADD COLUMN IF NOT EXISTS is_published BOOLEAN NOT NULL DEFAULT TRUE;

      CREATE TABLE IF NOT EXISTS admin_reset_tokens (
        token_hash TEXT PRIMARY KEY,
        admin_id INTEGER NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
        expires_at TIMESTAMPTZ NOT NULL,
        used BOOLEAN NOT NULL DEFAULT FALSE,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS page_settings (
        slug TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        nav_label TEXT NOT NULL,
        meta_description TEXT NOT NULL DEFAULT '',
        hero_title TEXT NOT NULL DEFAULT '',
        hero_subtitle TEXT NOT NULL DEFAULT '',
        background_image TEXT NOT NULL DEFAULT '',
        overlay_opacity DOUBLE PRECISION NOT NULL DEFAULT 0.62,
        is_visible BOOLEAN NOT NULL DEFAULT TRUE,
        sort_order INTEGER NOT NULL DEFAULT 0,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS site_settings (
        key TEXT PRIMARY KEY,
        value JSONB NOT NULL,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS visitor_events (
        id SERIAL PRIMARY KEY,
        page_path TEXT NOT NULL,
        user_agent TEXT NOT NULL DEFAULT '',
        referrer TEXT NOT NULL DEFAULT '',
        visited_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_visitor_events_visited ON visitor_events (visited_at DESC);

      CREATE TABLE IF NOT EXISTS cv_languages (
        id SERIAL PRIMARY KEY,
        language TEXT NOT NULL,
        speaking TEXT NOT NULL DEFAULT 'Excellent',
        listening TEXT NOT NULL DEFAULT 'Excellent',
        reading TEXT NOT NULL DEFAULT 'Excellent',
        writing TEXT NOT NULL DEFAULT 'Excellent',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_published BOOLEAN NOT NULL DEFAULT TRUE
      );

      CREATE TABLE IF NOT EXISTS cv_references (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        position TEXT NOT NULL DEFAULT '',
        organization TEXT NOT NULL DEFAULT '',
        phone TEXT NOT NULL DEFAULT '',
        email TEXT NOT NULL DEFAULT '',
        sort_order INTEGER NOT NULL DEFAULT 0,
        is_visible_public BOOLEAN NOT NULL DEFAULT FALSE,
        include_in_pdf BOOLEAN NOT NULL DEFAULT FALSE
      );

      CREATE TABLE IF NOT EXISTS cv_versions (
        id SERIAL PRIMARY KEY,
        version_label TEXT NOT NULL,
        status TEXT NOT NULL DEFAULT 'published',
        snapshot JSONB NOT NULL,
        created_by TEXT NOT NULL DEFAULT 'admin',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
        published_at TIMESTAMPTZ
      );

      CREATE TABLE IF NOT EXISTS audit_logs (
        id SERIAL PRIMARY KEY,
        admin_username TEXT NOT NULL,
        action TEXT NOT NULL,
        entity_type TEXT NOT NULL,
        entity_id TEXT NOT NULL DEFAULT '',
        details TEXT NOT NULL DEFAULT '',
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
      CREATE INDEX IF NOT EXISTS idx_audit_logs_created ON audit_logs (created_at DESC);
    `);
  })().catch((err) => {
    cmsSchemaPromise = null;
    throw err;
  });
  return cmsSchemaPromise;
}

// src/database/cmsSeed.ts
var seedPromise = null;
var DEFAULT_APPEARANCE = {
  primaryColor: "#064e3b",
  accentColor: "#10b981",
  fontFamily: "Poppins",
  glassBlurPx: 16,
  animationsEnabled: true,
  showImpactStrip: true,
  showPillars: true,
  showQuotes: true,
  showMilestoneCard: true,
  footerCopyright: "\xA9 2026 Honore Tuyishime. All rights reserved. | Transforming Education & Lives in Rwanda"
};
var DEFAULT_CV_CONFIG = {
  cvTitle: "TUYISHIME HONORE",
  headline: "ICT Educator | IT Manager | Full-Stack Developer | Theology & Christian Ministry",
  statement: "Empowering Education Through Technology, Innovation, and Christ-Centered Service.",
  summaryHtml: "Educator, IT manager, full-stack web developer, and committed Christian integrating technology, STEM education, and biblical ministry to serve learners and communities. Currently serving as ICT Teacher & IT Manager at Excel International Academy (October 2026 \u2013 Present) after teaching Science, Elementary Technology (SET), and Mathematics at Rukara Model School (September 2024 \u2013 October 2026) and facilitating teacher digital literacy with PISQUARE/Edify. Pursuing a Bachelor of Education in Computer Science and Physics (CSP) at Kigali Independent University (ULK), building full-stack educational web platforms, and actively growing in theology, biblical knowledge, preaching, evangelism, and Christian service through theological education at Promise Bible Centre (PBC) and Africa Multination for Christ College (AMCC).",
  photoUrl: "assets/images/profile.jpg",
  photoShape: "rounded",
  photoPosition: "50% 20%",
  photoZoom: 1,
  selectedProjectIds: [],
  confirmPisquareDates: false,
  showReferencesPublic: false,
  showReferenceContactsPublic: false,
  includeReferencesInPdf: false,
  showSensitivePersonalPublic: true,
  showSkillLevels: false,
  personalInfo: {
    fullName: "TUYISHIME Honore",
    dateOfBirth: "28 February 2002",
    gender: "Male",
    nationality: "Rwandan",
    maritalStatus: "Single",
    fatherName: "KWITONDA Gaspard",
    motherName: "MUKANKUNDIYE Philomene",
    phone: "+250 791 684 429",
    email: "tuyishimehonore63@gmail.com",
    residence: "Eastern Province, Nyagatare District, Matimba Sector, Kagitumba Cell, Rwanda"
  },
  hobbies: [
    "Reading books",
    "Playing football",
    "Listening to spiritual songs",
    "Praying",
    "Preaching and evangelism",
    "AI training and continuous learning"
  ],
  declarationText: "I, Tuyishime Honore, declare that the information I provided is true and accurate.",
  pdfTemplate: "executive",
  pdfFilename: "Honore_Tuyishime_Professional_CV.pdf",
  isPublished: true,
  sections: [
    { id: "profile", label: "Profile", visible: true },
    { id: "personal", label: "Personal Information", visible: true },
    { id: "summary", label: "Professional Summary", visible: true },
    { id: "experience", label: "Experience", visible: true },
    { id: "education", label: "Education", visible: true },
    { id: "skills", label: "Technical Skills", visible: true },
    { id: "certifications", label: "Certifications", visible: true },
    { id: "languages", label: "Languages", visible: true },
    { id: "hobbies", label: "Hobbies & Interests", visible: true },
    { id: "projects", label: "Projects", visible: true },
    { id: "references", label: "References", visible: false }
  ],
  updatedAt: (/* @__PURE__ */ new Date()).toISOString()
};
var DEFAULT_CONTACT_SETTINGS = {
  destinationEmail: process.env.CONTACT_EMAIL || "tuyishimehonore63@gmail.com",
  availabilityText: "Open to professional collaboration, educational technology projects, digital innovation, ICT training and meaningful partnerships.",
  heroTitle: "Let's Connect & Create Something Meaningful.",
  heroSubtitle: "Have a project in mind, an opportunity to discuss, or an idea that could make a difference? I would love to hear from you. Let's connect, collaborate and explore possibilities together.",
  introText: "Direct communication channel for schools, recruiters, technology partners, and ministries.",
  organizationName: "Excel International Academy",
  roleTitle: "ICT Teacher & IT Manager",
  locationText: "Rwanda",
  showContactForm: true,
  emailNotificationsEnabled: true,
  sendConfirmationEmail: true
};
async function seedInitialCmsData() {
  if (seedPromise) return seedPromise;
  seedPromise = (async () => {
    await ensureFullCmsSchema();
    const db = getPool();
    const adminCount = await db.query(
      "SELECT COUNT(*)::int AS count FROM admin_users"
    );
    if ((adminCount.rows[0]?.count ?? 0) === 0) {
      const email = process.env.ADMIN_EMAIL || "tuyishimehonore63@gmail.com";
      const username = process.env.ADMIN_USERNAME || email;
      const password = process.env.ADMIN_PASSWORD || import_crypto2.default.randomBytes(16).toString("base64url");
      await db.query(
        `INSERT INTO admin_users (username, email, password_hash, role)
         VALUES ($1, $2, $3, 'super_admin')
         ON CONFLICT (username) DO NOTHING`,
        [username, email, hashPassword(password)]
      );
    }
    const profileCount = await db.query(
      "SELECT COUNT(*)::int AS count FROM site_profile"
    );
    if ((profileCount.rows[0]?.count ?? 0) === 0) {
      await db.query(
        `INSERT INTO site_profile (
          id, full_name, headline, subtitle, intro, bio_paragraphs,
          current_title, current_organization, current_period,
          email, phone, location, github_url, linkedin_url, twitter_url,
          youtube_ict_url, youtube_ministry_url, whatsapp_channel_url,
          profile_image_url, hero_image_url, cv_file_url, footer_about
        ) VALUES (
          1,
          $1, $2, $3, $4, $5::jsonb,
          $6, $7, $8,
          $9, $10, $11, $12, $13, $14,
          $15, $16, $17,
          $18, $19, $20, $21
        ) ON CONFLICT (id) DO NOTHING`,
        [
          "Honore Tuyishime",
          "Empowering Education Through Technology, Innovation, and Christ-Centered Service.",
          "ICT Educator & IT Manager | Full-Stack Developer | STEM & Theology",
          "I am Honore Tuyishime, an ICT educator, IT manager, full-stack web developer, and committed Christian integrating technology, mathematics and science education, theology, and Christian ministry to serve learners and communities.",
          JSON.stringify([
            "I am a multidisciplinary educator, IT manager, full-stack web developer, and committed Christian whose personal and professional purpose unites educational technology, mathematics and science instruction, theology, and biblical service.",
            "I currently serve as ICT Teacher & IT Manager at Excel International Academy (EIA) since October 2026, teaching ICT, administering school IT infrastructure, and driving digital innovation and classroom technology integration.",
            "Previously, I taught Science, Elementary Technology (SET), and Mathematics at Rukara Model School of Sciences and Mathematics (September 2024 \u2013 October 2026) and trained teachers in digital literacy with PISQUARE/Edify, while designing and building full-stack school and educator web platforms.",
            "Alongside pursuing a Bachelor of Education in Computer Science and Physics (CSP) at Kigali Independent University (ULK), I am dedicated to Christian education, theology, biblical knowledge, preaching, evangelism, and spiritual service through Promise Bible Centre (PBC) and Africa Multination for Christ College (AMCC), seeking to honor God in both classroom leadership and Gospel ministry."
          ]),
          "ICT Teacher & IT Manager",
          "Excel International Academy (EIA)",
          "October 2026 \u2013 Present",
          "tuyishimehonore63@gmail.com",
          "+250 791 684 429",
          "Nyagatare, Eastern Province, Rwanda",
          "https://github.com/honore63",
          "https://www.linkedin.com/in/tuyishime-honore-212bb62a5",
          "https://x.com/THonore78575",
          "https://www.youtube.com/@TuyishimeHonore-qt9hd",
          "https://www.youtube.com/@tuyishimehonore9611",
          "https://whatsapp.com/channel/0029Vb8NbJZ3AzNOPKJiLX3O",
          "assets/images/profile.jpg",
          "assets/images/backgrounds/bg-home.jpg",
          "../docs/Certicifacates/Honore curriculum vitae ORG.pdf",
          "Honore Tuyishime is an ICT Teacher & IT Manager, full-stack developer, STEM educator, ICT trainer, student of Computer Science & Physics Education and Theology, and servant of God dedicated to transforming education through technology, empowering communities, and fulfilling Acts 1:8 and Matthew 28:19."
        ]
      );
    }
    const expCount = await db.query(
      "SELECT COUNT(*)::int AS count FROM experiences"
    );
    if ((expCount.rows[0]?.count ?? 0) === 0) {
      const experiences = [
        {
          organization: "Excel International Academy (EIA)",
          job_title: "ICT Teacher & IT Manager",
          start_date: "October 2026",
          end_date: "Present",
          is_current: true,
          location: "Rwanda",
          summary: "Leading school-wide ICT instruction, IT infrastructure administration, systems reliability, and educational technology transformation.",
          responsibilities: [
            "Teaching Information and Communication Technology (ICT) with practical, 21st-century project-based instruction.",
            "Managing and maintaining the school's IT infrastructure, networks, and computer lab systems.",
            "Supporting teachers and administrative staff in daily technology integration and instructional design.",
            "Managing ICT equipment, software systems, and institutional digital learning resources.",
            "Driving school digital transformation initiatives and modern workflow automation.",
            "Providing timely technical support, hardware/software troubleshooting, and preventative maintenance.",
            "Promoting innovative, AI-literate, and technology-enhanced teaching and learning across classrooms.",
            "Supporting the development and implementation of custom digital school solutions."
          ],
          achievements: [
            "Established reliable ICT management workflows and staff digital support standards.",
            "Championed hands-on ICT curriculum delivery and campus-wide digital innovation."
          ],
          accent_color: "#10b981",
          sort_order: 1
        },
        {
          organization: "PISQUARE (Partnership in ICT, facilitated by Edify)",
          job_title: "Senior ICT Trainer & Facilitator",
          start_date: "November 2023",
          end_date: "Present",
          is_current: true,
          location: "Rwanda",
          summary: "Capacity-building facilitator empowering primary and secondary educators across partner schools to integrate ICT into pedagogy.",
          responsibilities: [
            "Training 100+ primary school teachers in digital literacy, online pedagogy, and classroom ICT integration.",
            "Leading ICT implementation across partner schools with Edify support.",
            "Facilitating Continuous Professional Development (CPD) in modern educational technology tools."
          ],
          achievements: [
            "Trained 100+ teachers in practical digital skills and technology-enhanced teaching."
          ],
          accent_color: "#f97316",
          sort_order: 2
        },
        {
          organization: "Rukara Model School of Sciences and Mathematics",
          job_title: "STEM Educator & Pedagogical Lead",
          start_date: "September 2024",
          end_date: "October 2026",
          is_current: false,
          location: "Eastern Province, Rwanda",
          summary: "Delivered high-impact STEM instruction, managed the Digital Science Lab, led school CPD sessions, and engineered the RMS Marks Information System (RMS MIS).",
          responsibilities: [
            "Orchestrated 5Es Model STEM lesson delivery for 200+ science and mathematics students.",
            "Managed the school's Digital Science Lab, ICT equipment, and classroom technology infrastructure.",
            "Implemented Blended Learning initiatives via Google Classroom and interactive EdTech tools.",
            "Facilitated Continuous Professional Development (CPD) helping fellow teachers adopt ICT in instruction.",
            "Built and deployed RMS Marks Information System (RMS MIS) for assessments and report cards."
          ],
          achievements: [
            "Built the RMS Marks Information System (RMS MIS) featuring Examination Centre, Digital Library, and automated report card analytics.",
            "Strengthened school-wide STEM digital literacy and blended learning practices."
          ],
          accent_color: "#0ea5e9",
          sort_order: 3
        },
        {
          organization: "GS Gacurabwenge (PTRP Residency Pilot)",
          job_title: "Resident Teacher",
          start_date: "2023",
          end_date: "2024",
          is_current: false,
          location: "Rwanda",
          summary: "Completed one-year intensive Primary Teaching Residency Program (PTRP) pilot focusing on learner-centered pedagogy and technology.",
          responsibilities: [
            "Delivered curriculum for Mathematics, Science & Technology, Languages, Sports, and Social Studies.",
            "Implemented 5Es instructional strategies and formative digital assessment in the classroom."
          ],
          achievements: [
            "Graduated from the national PTRP Residency Pilot facilitated by FSU, Bridge2Rwanda, IEE, MINEDUC & REB."
          ],
          accent_color: "#6366f1",
          sort_order: 4
        },
        {
          organization: "GS Kagitumba",
          job_title: "Teaching Intern",
          start_date: "October 2022",
          end_date: "December 2022",
          is_current: false,
          location: "Nyagatare, Rwanda",
          summary: "Foundational classroom internship focused on STEM instruction, lesson preparation, and student assessment.",
          responsibilities: [
            "Supported classroom teaching and STEM assessment delivery.",
            "Assisted with lesson plan design, instructional aids, and classroom management."
          ],
          achievements: [
            "Completed TTC practicum internship with strong pedagogical evaluations."
          ],
          accent_color: "#64748b",
          sort_order: 5
        }
      ];
      for (const exp of experiences) {
        await db.query(
          `INSERT INTO experiences (
            organization, job_title, start_date, end_date, is_current, location,
            summary, responsibilities, achievements, accent_color, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10,$11)`,
          [
            exp.organization,
            exp.job_title,
            exp.start_date,
            exp.end_date,
            exp.is_current,
            exp.location,
            exp.summary,
            JSON.stringify(exp.responsibilities),
            JSON.stringify(exp.achievements),
            exp.accent_color,
            exp.sort_order
          ]
        );
      }
    }
    const eduCount = await db.query(
      "SELECT COUNT(*)::int AS count FROM education_items"
    );
    if ((eduCount.rows[0]?.count ?? 0) === 0) {
      const eduList = [
        {
          institution: "Kigali Independent University (ULK) \u2013 Gisenyi Campus",
          degree_title: "Bachelor of Education in Computer Science and Physics (CSP)",
          period: "2024 \u2013 Present",
          status: "In Progress",
          description: "Combining computer science, software development, hardware systems, and physics pedagogy to lead STEM & ICT innovation in Rwanda.",
          highlights: [
            "Computer Science & Software Engineering",
            "Physics Education & Laboratory Pedagogy",
            "Educational Leadership & ICT Systems"
          ],
          certificate_url: "",
          accent_color: "#10b981",
          sort_order: 1
        },
        {
          institution: "Africa Multination for Christ College (AMCC)",
          degree_title: "Foundational Certificate in Discipleship & Ministry",
          period: "2024 \u2013 Present",
          status: "In Progress",
          description: "International theological studies covering Christian Ethics, Missiology, Doctrinal Foundations, Counseling, Leadership, and Expository Preaching.",
          highlights: [
            "Bible Synthesis & Doctrinal Foundations",
            "Laws of Leadership & Effective Preaching",
            "Pneumatology & Pastoral Counseling"
          ],
          certificate_url: "",
          accent_color: "#d97706",
          sort_order: 2
        },
        {
          institution: "Promise Bible Centre (PBC)",
          degree_title: "Certificate in Theology (34-Course Program \u2013 90% Aggregate)",
          period: "2024",
          status: "Completed",
          description: "Comprehensive 34-course theology program encompassing Biblical Hermeneutics, Systematic Theology, Homiletics, Greek/Hebrew intro, and Pastoral Ministry.",
          highlights: [
            "90% Aggregate Distinction",
            "34 Courses in Biblical Studies & Homiletics",
            "Graduated at Dove Hotel, Kigali"
          ],
          certificate_url: "../docs/Certicifacates/Certificate in Theology .pdf",
          accent_color: "#d97706",
          sort_order: 3
        },
        {
          institution: "University of Rwanda \u2013 College of Education (UR-CE)",
          degree_title: "CPD ITMS Certificate (Innovative Teaching Methodologies for Sciences)",
          period: "2024",
          status: "Certified",
          description: "Continuous Professional Development in Innovative Teaching Methodologies for Sciences in collaboration with REB.",
          highlights: [
            "STEM Digital Integration",
            "Student-Centered Science Instruction"
          ],
          certificate_url: "../docs/Certicifacates/CERTIFICATE URCE _ CPD ITMS .pdf",
          accent_color: "#0284c7",
          sort_order: 4
        },
        {
          institution: "TTC De La Salle (Byumba)",
          degree_title: "Primary Teaching Residency Program Pilot (PTRP)",
          period: "2023 \u2013 2024",
          status: "Completed",
          description: "National residency pilot facilitated by Florida State University, Bridge2Rwanda, IEE Rwanda, Rainwater Charitable Foundation, MINEDUC, and REB.",
          highlights: [
            "5Es Instructional Model Mastery",
            "ICT Integration & English Pedagogy"
          ],
          certificate_url: "../docs/Document/PTR P Certificate .pdf",
          accent_color: "#f97316",
          sort_order: 5
        },
        {
          institution: "TTC Matimba (Teacher Training College)",
          degree_title: "A2 Diploma in Education \u2013 Science & Mathematics Education (SME)",
          period: "2020 \u2013 2023",
          status: "Completed",
          description: "Specialized in Science and Mathematics Education, establishing deep subject mastery and professional pedagogical practice.",
          highlights: ["Science & Mathematics Education (SME)", "Classroom Practicum"],
          certificate_url: "../docs/Document/A2 TTC _SME_CERTIFICATE .pdf",
          accent_color: "#0ea5e9",
          sort_order: 6
        },
        {
          institution: "GS Kagitumba",
          degree_title: "Ordinary Level (O-Level) Secondary Certificate",
          period: "2017 \u2013 2019",
          status: "Completed",
          description: "Completed national lower-secondary curriculum with strong performance in core sciences and mathematics.",
          highlights: ["Core Sciences & Mathematics"],
          certificate_url: "",
          accent_color: "#64748b",
          sort_order: 7
        },
        {
          institution: "GS Kagitumba",
          degree_title: "Primary Education Certificate",
          period: "2011 \u2013 2016",
          status: "Completed",
          description: "Completed primary education building core literacy, numeracy, and early curiosity in science and technology.",
          highlights: ["Foundational Literacy & Numeracy"],
          certificate_url: "",
          accent_color: "#94a3b8",
          sort_order: 8
        }
      ];
      for (const edu of eduList) {
        await db.query(
          `INSERT INTO education_items (
            institution, degree_title, period, status, description, highlights, certificate_url, accent_color, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9)`,
          [
            edu.institution,
            edu.degree_title,
            edu.period,
            edu.status,
            edu.description,
            JSON.stringify(edu.highlights),
            edu.certificate_url,
            edu.accent_color,
            edu.sort_order
          ]
        );
      }
    }
    const skillCount = await db.query(
      "SELECT COUNT(*)::int AS count FROM skills"
    );
    if ((skillCount.rows[0]?.count ?? 0) === 0) {
      const skills = [
        ["Software & Web Development", "TypeScript", 92, "fa-solid fa-code"],
        ["Software & Web Development", "JavaScript (ES2022+)", 94, "fa-brands fa-js"],
        ["Software & Web Development", "HTML5 & CSS3 (Glassmorphism)", 96, "fa-brands fa-html5"],
        ["Software & Web Development", "Node.js & Express", 88, "fa-brands fa-node-js"],
        ["Software & Web Development", "Neon PostgreSQL & MySQL", 88, "fa-solid fa-database"],
        ["Software & Web Development", "PHP & Laravel", 85, "fa-brands fa-laravel"],
        ["Software & Web Development", "WordPress & Joomla", 84, "fa-brands fa-wordpress"],
        ["Software & Web Development", "Scratch & Turtle Art", 92, "fa-solid fa-puzzle-piece"],
        ["ICT Management & Systems", "IT Infrastructure & Networking", 92, "fa-solid fa-server"],
        ["ICT Management & Systems", "Hardware & Lab Administration", 94, "fa-solid fa-desktop"],
        ["ICT Management & Systems", "Technical Support & Troubleshooting", 95, "fa-solid fa-screwdriver-wrench"],
        ["ICT Management & Systems", "XO Laptop Programming", 88, "fa-solid fa-laptop"],
        ["EdTech & Instructional Design", "Google Classroom & MS Teams", 96, "fa-solid fa-chalkboard-user"],
        ["EdTech & Instructional Design", "GeoGebra, Kahoot & Quizlet", 94, "fa-solid fa-shapes"],
        ["EdTech & Instructional Design", "Khan Academy, EduPuzzle & Mentimeter", 90, "fa-solid fa-graduation-cap"],
        ["EdTech & Instructional Design", "AI Tools & Prompt Engineering", 92, "fa-solid fa-robot"],
        ["Productivity & Media", "Microsoft Office & Google Workspace", 96, "fa-solid fa-file-excel"],
        ["Productivity & Media", "Video Production & Graphic Design", 88, "fa-solid fa-film"],
        ["Languages", "English (Excellent)", 95, "fa-solid fa-language"],
        ["Languages", "Kinyarwanda (Native)", 100, "fa-solid fa-language"],
        ["Languages", "French (Good)", 75, "fa-solid fa-language"]
      ];
      let order = 1;
      for (const [category, name, proficiency, icon] of skills) {
        await db.query(
          `INSERT INTO skills (category, name, proficiency, icon, sort_order)
           VALUES ($1,$2,$3,$4,$5)`,
          [category, name, proficiency, icon, order++]
        );
      }
    }
    const portfolioProjects = [
      {
        title: "Excel International Academy (EIA) Official Website",
        category: "Institutional Platform",
        description: "Official digital platform for Excel International Academy (EIA) in Kigali, Rwanda \u2014 presenting Cambridge International education, admissions, academics, and school life.",
        technologies: ["TypeScript", "Web Platform", "Responsive UI", "EdTech"],
        live_url: "https://www.excelinternationalacademy.ac.rw/",
        github_url: "https://github.com/honore63",
        screenshot_url: "",
        video_url: "",
        document_url: "",
        is_featured: true,
        sort_order: 1
      },
      {
        title: "EIA Cambridge Report Card & Academic Management System",
        category: "Academic Management",
        description: "Cambridge report card and academic management system built for Excel International Academy to streamline student grading, assessment tracking, and institutional reporting.",
        technologies: ["TypeScript", "Next.js / React", "PostgreSQL", "Academic MIS"],
        live_url: "https://rexcel-eport-system.vercel.app/",
        github_url: "https://github.com/honore63",
        screenshot_url: "",
        video_url: "",
        document_url: "",
        is_featured: true,
        sort_order: 2
      },
      {
        title: "RMS Marks Information System (RMS MIS)",
        category: "Academic Management",
        description: "Comprehensive school portal for Rukara Model School providing access to RMS-MIS, student marks, the Digital Library, Continuous Assessment, and the Examination Centre.",
        technologies: ["TypeScript", "JavaScript", "PostgreSQL", "Vercel"],
        live_url: "https://rukaramodelschool-mms.vercel.app/",
        github_url: "https://github.com/honore63",
        screenshot_url: "",
        video_url: "",
        document_url: "",
        is_featured: true,
        sort_order: 3
      },
      {
        title: "21st Century Lesson Plan Generator",
        category: "EdTech & AI Platform",
        description: "AI-powered lesson planning platform for Rwandan schools that automates REB-standard lesson plans using the 5Es instructional model with one click.",
        technologies: ["TypeScript", "AI Generation", "5Es Model", "REB Curriculum"],
        live_url: "https://digitallessonplan.vercel.app/",
        github_url: "https://github.com/honore63",
        screenshot_url: "",
        video_url: "",
        document_url: "",
        is_featured: true,
        sort_order: 4
      },
      {
        title: "21st Century Teacher Assistance (21st CTA)",
        category: "EdTech & AI Platform",
        description: "Digital teacher assistance platform empowering educators with 21st-century classroom workflows, instructional tools, and technology-enhanced teaching support.",
        technologies: ["TypeScript", "Full-Stack Web", "EdTech", "AI"],
        live_url: "https://21cta.nexastack.net/",
        github_url: "https://github.com/honore63",
        screenshot_url: "",
        video_url: "",
        document_url: "",
        is_featured: true,
        sort_order: 5
      },
      {
        title: "PTR Alumni Network (PTRP Rwanda)",
        category: "Community & EdTech",
        description: "Official digital community for the Primary Teacher Residency Program (PTRP) in Rwanda \u2014 connecting resident teachers, alumni, mentors, and model schools.",
        technologies: ["TypeScript", "Community Platform", "Vercel", "Education"],
        live_url: "https://ptrprogram.vercel.app/",
        github_url: "https://github.com/honore63",
        screenshot_url: "",
        video_url: "",
        document_url: "",
        is_featured: true,
        sort_order: 6
      },
      {
        title: "ICT Education Hub",
        category: "Educational Media",
        description: "A dedicated YouTube channel and digital training repository delivering practical tutorials, technology walkthroughs, and classroom ICT integration guides for teachers across Rwanda.",
        technologies: ["YouTube", "EdTech", "Teacher CPD", "Video Production"],
        live_url: "https://www.youtube.com/@TuyishimeHonore-qt9hd",
        github_url: "",
        screenshot_url: "",
        video_url: "https://www.youtube.com/embed/jv8X55ZbY-E",
        document_url: "",
        is_featured: false,
        sort_order: 7
      },
      {
        title: "ICT Integration in Teaching (Classroom Demo)",
        category: "Educational Media",
        description: "Practical classroom demonstration showing hands-on integration of Information and Communication Technology (ICT) tools, digital aids, and learner-centered 5Es strategies.",
        technologies: ["5Es Pedagogy", "STEM", "ICT Integration"],
        live_url: "https://www.youtube.com/watch?v=jv8X55ZbY-E",
        github_url: "",
        screenshot_url: "",
        video_url: "https://www.youtube.com/embed/jv8X55ZbY-E",
        document_url: "",
        is_featured: false,
        sort_order: 8
      }
    ];
    await db.query(
      `UPDATE projects
       SET title = $1, category = $2, description = $3, technologies = $4::jsonb, live_url = $5, sort_order = 4
       WHERE live_url = 'https://digital-lesson-plan.vercel.app/'`,
      [
        "21st Century Lesson Plan Generator",
        "EdTech & AI Platform",
        "AI-powered lesson planning platform for Rwandan schools that automates REB-standard lesson plans using the 5Es instructional model with one click.",
        JSON.stringify(["TypeScript", "AI Generation", "5Es Model", "REB Curriculum"]),
        "https://digitallessonplan.vercel.app/"
      ]
    );
    const existingUrlsRes = await db.query("SELECT live_url FROM projects");
    const existingUrls = new Set(existingUrlsRes.rows.map((r) => r.live_url));
    for (const proj of portfolioProjects) {
      if (existingUrls.has(proj.live_url)) continue;
      await db.query(
        `INSERT INTO projects (
          title, category, description, technologies, live_url, github_url,
          screenshot_url, video_url, document_url, is_featured, sort_order
        ) VALUES ($1,$2,$3,$4::jsonb,$5,$6,$7,$8,$9,$10,$11)`,
        [
          proj.title,
          proj.category,
          proj.description,
          JSON.stringify(proj.technologies),
          proj.live_url,
          proj.github_url,
          proj.screenshot_url,
          proj.video_url,
          proj.document_url,
          proj.is_featured,
          proj.sort_order
        ]
      );
    }
    const certCount = await db.query(
      "SELECT COUNT(*)::int AS count FROM certificates"
    );
    if ((certCount.rows[0]?.count ?? 0) === 0) {
      const certs = [
        [
          "Curriculum Vitae (Official PDF)",
          "Honore Tuyishime",
          "CV",
          "2026",
          "Up-to-date professional CV detailing ICT management, STEM teaching, full-stack development, education, and references.",
          "../docs/Certicifacates/Honore curriculum vitae ORG.pdf",
          "#ff5e13"
        ],
        [
          "Primary Teaching Residency Program (PTRP) Certificate",
          "TTC De La Salle / FSU / MINEDUC / REB",
          "Teaching",
          "2024",
          "Certificate of Completion for the Primary Teaching Residency Program focusing on 5Es pedagogy, ICT integration, and English instruction.",
          "../docs/Document/PTR P Certificate .pdf",
          "#10b981"
        ],
        [
          "A2 Teaching Diploma (SME)",
          "TTC Matimba",
          "Academic",
          "2023",
          "A2 Diploma in Teaching specializing in Science and Mathematics Education (SME).",
          "../docs/Document/A2 TTC _SME_CERTIFICATE .pdf",
          "#0ea5e9"
        ],
        [
          "Certificate in Theology (90% Aggregate)",
          "Promise Bible Centre (PBC)",
          "Theology",
          "2024",
          "34-Course Theology Program certificate with 90% aggregate score in Biblical Hermeneutics, Systematic Theology, and Pastoral Ministry.",
          "../docs/Certicifacates/Certificate in Theology .pdf",
          "#d97706"
        ],
        [
          "CPD ITMS Certificate",
          "University of Rwanda \u2013 College of Education (UR-CE) & REB",
          "STEM & EdTech",
          "2024",
          "Continuous Professional Development in Innovative Teaching Methodologies for Sciences.",
          "../docs/Certicifacates/CERTIFICATE URCE _ CPD ITMS .pdf",
          "#0284c7"
        ],
        [
          "Microsoft Certified Educator",
          "Microsoft / UNESCO ICT Framework",
          "EdTech",
          "2024",
          "Global technology literacy credential validating classroom ICT integration competency.",
          "../docs/Certicifacates/240102_RECRUITMENT_2311140955_26_001.pdf",
          "#4f46e5"
        ],
        [
          "AI Literacy Digital Credential",
          "IBM SkillsBuild",
          "Artificial Intelligence",
          "2025",
          "Professional validation of AI fundamentals, machine ethics, and practical AI literacy.",
          "../docs/Certicifacates/Completion Certificate _ SkillsBuild_Accepting the AI Literacy Digital Credential.pdf",
          "#0f172a"
        ],
        [
          "One Million Prompts Certificate",
          "Prompters Initiative",
          "Artificial Intelligence",
          "2026",
          "Specialized AI prompting certificate validating advanced prompt engineering workflows.",
          "../docs/Certicifacates/260110_RECRUITMENT_2311140955_26_001.pdf",
          "#f97316"
        ],
        [
          "AI Impact Policy & Training Certificate",
          "Professional AI Development",
          "Artificial Intelligence",
          "2026",
          "Training certificate in AI policy, educational impact, and digital instruction.",
          "../docs/Certicifacates/260108_RECRUITMENT_2311140955_26_001.pdf",
          "#db2777"
        ],
        [
          "Introduction to Artificial Intelligence",
          "IBM SkillsBuild",
          "Artificial Intelligence",
          "2025",
          "Foundation certificate covering AI concepts, logic, and core principles.",
          "../docs/Certicifacates/Completion Certificate _ SkillsBuild_Introduction to Artificial Intelligence.pdf",
          "#64748b"
        ],
        [
          "Exploring Artificial Intelligence",
          "IBM SkillsBuild",
          "Artificial Intelligence",
          "2025",
          "Intermediate certification on real-world implications and applications of AI.",
          "../docs/Certicifacates/Completion Certificate _ SkillsBuild_Exploring Artificial Intelligence.pdf",
          "#f97316"
        ],
        [
          "Interacting with Artificial Intelligence",
          "IBM SkillsBuild",
          "Artificial Intelligence",
          "2025",
          "Practical module validating effective human-AI interaction workflows.",
          "../docs/Certicifacates/Completion Certificate _ SkillsBuild_Interacting with AI.pdf",
          "#f97316"
        ],
        [
          "SkillsBuild Foundation & Credly Identity",
          "IBM SkillsBuild",
          "Digital Literacy",
          "2025",
          "Verified IBM SkillsBuild digital credentialing and foundation completion.",
          "../docs/Certicifacates/Completion Certificate _ SkillsBuild.pdf",
          "#334155"
        ],
        [
          "Day of AI Rwanda Certificate",
          "Day of AI Rwanda",
          "Artificial Intelligence",
          "2025",
          "Certificate of participation and commitment to AI literacy in Rwandan education.",
          "../docs/Certicifacates/Honore_TUYISHIME_FAP5HA_Certificate (1).pdf",
          "#0ea5e9"
        ],
        [
          "Personal Christian Testimony",
          "Honore Tuyishime",
          "Ministry",
          "2024",
          "Written testimony detailing faith, discipleship, and service to the Gospel.",
          "../docs/Certicifacates/CHRISTIAN TESTIMONY OF HONORE TUYISHIME.pdf",
          "#d97706"
        ]
      ];
      let order = 1;
      for (const [title, issuer, category, issue_period, description, file_url, accent_color] of certs) {
        await db.query(
          `INSERT INTO certificates (title, issuer, category, issue_period, description, file_url, accent_color, sort_order)
           VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [title, issuer, category, issue_period, description, file_url, accent_color, order++]
        );
      }
    }
    const pubCount = await db.query(
      "SELECT COUNT(*)::int AS count FROM publications"
    );
    if ((pubCount.rows[0]?.count ?? 0) === 0) {
      const pubs = [
        {
          title: "Integrating ICT in Classroom Teaching (5Es Pedagogical Approach)",
          category: "EdTech & Pedagogy",
          summary: "Practical demonstration and teaching methodology for bringing digital tools, interactive media, and student-centered inquiry into Rwandan STEM classrooms.",
          body: "Focuses on bridging traditional instruction with technology-enabled learning using Google Classroom, GeoGebra, and interactive formative assessment.",
          external_url: "https://www.youtube.com/watch?v=jv8X55ZbY-E",
          video_url: "https://www.youtube.com/embed/jv8X55ZbY-E",
          published_date: "2025",
          sort_order: 1
        },
        {
          title: "PBC Preaching & Homiletics Lesson",
          category: "Theology & Ministry",
          summary: "Homiletics teaching and sermon preparation delivered at Promise Bible Centre (PBC) in Kigali, Rwanda.",
          body: "Rooted in Matthew 28:19 and Acts 1:8, equipping believers in biblical exposition and Christ-centered service.",
          external_url: "https://youtu.be/9FSDNYlUieU?si=j-H62Ybqfr5esCMJ",
          video_url: "https://www.youtube.com/embed/9FSDNYlUieU?rel=0&modestbranding=1",
          published_date: "2025",
          sort_order: 2
        },
        {
          title: "Personal Christian Testimony of Honore Tuyishime",
          category: "Faith & Biography",
          summary: "A personal account of conversion, discipleship, and integrating Christian integrity into education and technology leadership.",
          body: "Available as a full readable PDF document in the Interactive Document Center and Ministry page.",
          external_url: "../docs/Certicifacates/CHRISTIAN TESTIMONY OF HONORE TUYISHIME.pdf",
          video_url: "",
          published_date: "2024",
          sort_order: 3
        }
      ];
      for (const pub of pubs) {
        await db.query(
          `INSERT INTO publications (
            title, category, summary, body, external_url, video_url, published_date, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
          [
            pub.title,
            pub.category,
            pub.summary,
            pub.body,
            pub.external_url,
            pub.video_url,
            pub.published_date,
            pub.sort_order
          ]
        );
      }
    }
    const pageCount = await db.query(
      "SELECT COUNT(*)::int AS count FROM page_settings"
    );
    if ((pageCount.rows[0]?.count ?? 0) === 0) {
      const pages = [
        ["index", "Honore Tuyishime | ICT Educator, IT Manager & Full-Stack Developer", "Home", "Official portfolio of Honore Tuyishime \u2014 ICT Teacher & IT Manager at Excel International Academy, Full-Stack Developer, and EdTech Innovator.", "Honore Tuyishime", "Empowering Education Through Technology, Innovation and Digital Transformation.", "assets/images/backgrounds/bg-home.jpg", 0.65, 1],
        ["about", "About Me | Honore Tuyishime", "About Me", "Discover the multidisciplinary journey of Honore Tuyishime across ICT, STEM education, software engineering, and theology.", "About Honore Tuyishime", "Multidisciplinary Educator, ICT Leader & Software Developer", "assets/images/backgrounds/bg-about.jpg", 0.68, 2],
        ["roles", "Professional Experience | Honore Tuyishime", "Experience", "Professional leadership roles including ICT Teacher & IT Manager at Excel International Academy and prior tenure at Rukara Model School.", "Professional Experience", "ICT Management, STEM Instruction & Teacher Capacity Building", "assets/images/backgrounds/bg-experience.jpg", 0.68, 3],
        ["education", "Educational Background | Honore Tuyishime", "Education", "Academic qualifications and theological studies from ULK, TTC De La Salle, TTC Matimba, and Promise Bible Centre.", "Educational Background", "Academic Excellence & Continuous Learning", "assets/images/backgrounds/bg-education.jpg", 0.68, 4],
        ["development", "Skills & Expertise | Honore Tuyishime", "Skills", "Technical proficiency in TypeScript, JavaScript, Node.js, Neon PostgreSQL, IT management, AI tools, and EdTech.", "Skills & Professional Development", "Technology Stack, ICT Mastery & Teacher CPD", "assets/images/backgrounds/bg-development.jpg", 0.68, 5],
        ["projects", "Projects & Innovations | Honore Tuyishime", "Projects", "Explore full-stack software systems and educational technology platforms built by Honore Tuyishime.", "Projects & Digital Innovations", "Software Engineering & EdTech Platforms", "assets/images/backgrounds/bg-projects.jpg", 0.68, 6],
        ["cv", "Achievements & Certifications | Honore Tuyishime", "CV", "Curriculum Vitae, verified academic diplomas, IBM & Microsoft credentials, and professional references.", "Achievements & Certifications", "Verified Credentials, Diplomas & References", "assets/images/backgrounds/bg-cv.jpg", 0.68, 7],
        ["ministry", "Publications & Ministry | Honore Tuyishime", "Publications", "Christian ministry archives, homiletics teachings, theological reflections, and educational demonstrations.", "Publications & Ministry", "Transformational Teaching, Discipleship & Media Archives", "assets/images/backgrounds/bg-ministry.jpg", 0.68, 8],
        ["contact", "Contact | Honore Tuyishime", "Contact", "Connect with Honore Tuyishime for ICT consulting, software development, education partnerships, or speaking.", "Get in Touch", "Collaborate on EdTech, Software Systems & Training", "assets/images/backgrounds/bg-contact.jpg", 0.68, 9]
      ];
      for (const [slug, title, nav_label, meta_description, hero_title, hero_subtitle, background_image, overlay_opacity, sort_order] of pages) {
        await db.query(
          `INSERT INTO page_settings (
            slug, title, nav_label, meta_description, hero_title, hero_subtitle,
            background_image, overlay_opacity, is_visible, sort_order
          ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,TRUE,$9)
          ON CONFLICT (slug) DO NOTHING`,
          [slug, title, nav_label, meta_description, hero_title, hero_subtitle, background_image, overlay_opacity, sort_order]
        );
      }
    }
    const mediaCount = await db.query(
      "SELECT COUNT(*)::int AS count FROM media_items"
    );
    if ((mediaCount.rows[0]?.count ?? 0) === 0) {
      const mediaSeeds = [
        ["Official Profile Portrait", "Image", "image/jpeg", "assets/images/profile.jpg"],
        ["Milestone & Classroom Portrait", "Image", "image/jpeg", "assets/images/WhatsApp Image 2026-10-12 at 5.53.36 PM.jpeg"],
        ["Home Background (AI)", "Background", "image/jpeg", "assets/images/backgrounds/bg-home.jpg"],
        ["About Background (AI)", "Background", "image/jpeg", "assets/images/backgrounds/bg-about.jpg"],
        ["Experience Background (AI)", "Background", "image/jpeg", "assets/images/backgrounds/bg-experience.jpg"],
        ["Projects Background (AI)", "Background", "image/jpeg", "assets/images/backgrounds/bg-projects.jpg"],
        ["Education Background (AI)", "Background", "image/jpeg", "assets/images/backgrounds/bg-education.jpg"],
        ["Skills Background (AI)", "Background", "image/jpeg", "assets/images/backgrounds/bg-development.jpg"],
        ["Achievements Background (AI)", "Background", "image/jpeg", "assets/images/backgrounds/bg-cv.jpg"],
        ["Ministry Background (AI)", "Background", "image/jpeg", "assets/images/backgrounds/bg-ministry.jpg"],
        ["Contact Background (AI)", "Background", "image/jpeg", "assets/images/backgrounds/bg-contact.jpg"],
        ["Gallery Photo 1 \u2013 Portrait", "Gallery", "image/jpeg", "assets/images/gallery/photo-1.jpeg"],
        ["Gallery Photo 2 \u2013 PBC Award Ceremony", "Gallery", "image/jpeg", "assets/images/gallery/photo-2.jpeg"],
        ["Gallery Photo 3 \u2013 PBC Class Cohort", "Gallery", "image/jpeg", "assets/images/gallery/photo-3.jpeg"],
        ["Gallery Photo 4 \u2013 Graduation Gown", "Gallery", "image/jpeg", "assets/images/gallery/photo-4.jpeg"],
        ["Gallery Photo 5 \u2013 Full Celebration", "Gallery", "image/jpeg", "assets/images/gallery/photo-5.jpeg"],
        ["Gallery Photo 6 \u2013 Hat Toss", "Gallery", "image/jpeg", "assets/images/gallery/photo-6.jpeg"],
        ["Gallery Photo 7 \u2013 Certificates Group", "Gallery", "image/jpeg", "assets/images/gallery/photo-7.jpeg"],
        ["Gallery Photo 8 \u2013 Certificate Presentation", "Gallery", "image/jpeg", "assets/images/gallery/photo-8.jpeg"],
        ["Gallery Photo 9 \u2013 Family Moment", "Gallery", "image/jpeg", "assets/images/gallery/photo-9.jpeg"],
        ["Official Curriculum Vitae", "Certificate", "application/pdf", "../docs/Certicifacates/Honore curriculum vitae ORG.pdf"],
        ["PTRP Certificate", "Certificate", "application/pdf", "../docs/Document/PTR P Certificate .pdf"],
        ["A2 Teaching Diploma (SME)", "Certificate", "application/pdf", "../docs/Document/A2 TTC _SME_CERTIFICATE .pdf"],
        ["Certificate in Theology (PBC)", "Certificate", "application/pdf", "../docs/Certicifacates/Certificate in Theology .pdf"]
      ];
      for (const [title, category, mime_type, file_url] of mediaSeeds) {
        await db.query(
          `INSERT INTO media_items (title, category, mime_type, file_url)
           VALUES ($1,$2,$3,$4)`,
          [title, category, mime_type, file_url]
        );
      }
    }
    await db.query(
      `INSERT INTO site_settings (key, value)
       VALUES ('appearance', $1::jsonb)
       ON CONFLICT (key) DO NOTHING`,
      [JSON.stringify(DEFAULT_APPEARANCE)]
    );
    await db.query(
      `INSERT INTO site_settings (key, value)
       VALUES ('contact_settings', $1::jsonb)
       ON CONFLICT (key) DO NOTHING`,
      [JSON.stringify(DEFAULT_CONTACT_SETTINGS)]
    );
    const existingProjects = await db.query(
      "SELECT id FROM projects WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC"
    );
    const defaultCvWithProjects = {
      ...DEFAULT_CV_CONFIG,
      selectedProjectIds: existingProjects.rows.slice(0, 6).map((r) => r.id)
    };
    const cvPubInserted = await db.query(
      `INSERT INTO site_settings (key, value)
       VALUES ('cv_published', $1::jsonb)
       ON CONFLICT (key) DO NOTHING
       RETURNING key`,
      [JSON.stringify(defaultCvWithProjects)]
    );
    if (cvPubInserted.rowCount && cvPubInserted.rowCount > 0) {
      await db.query(
        `INSERT INTO cv_versions (version_label, status, snapshot, created_by, published_at)
         VALUES ('v1.0 Initial Release', 'published', $1::jsonb, 'system', NOW())`,
        [JSON.stringify(defaultCvWithProjects)]
      );
    }
    const langCount = await db.query(
      "SELECT COUNT(*)::int AS count FROM cv_languages"
    );
    if ((langCount.rows[0]?.count ?? 0) === 0) {
      const langs = [
        ["English", "Excellent", "Excellent", "Excellent", "Excellent", 1],
        ["Kinyarwanda", "Excellent", "Excellent", "Excellent", "Excellent", 2]
      ];
      for (const [language, speaking, listening, reading, writing, sort_order] of langs) {
        await db.query(
          `INSERT INTO cv_languages (language, speaking, listening, reading, writing, sort_order, is_published)
           VALUES ($1,$2,$3,$4,$5,$6,TRUE)`,
          [language, speaking, listening, reading, writing, sort_order]
        );
      }
    }
    const refCount = await db.query(
      "SELECT COUNT(*)::int AS count FROM cv_references"
    );
    if ((refCount.rows[0]?.count ?? 0) === 0) {
      const refs = [
        ["Br. BIZIYAREMYE Ferdinand", "Coordinator of Primary Teacher Residence Program (PTRP)", "TTC De La Salle Byumba", "+250 789 139 618", "", 1],
        ["Dr. Barnabas Muyengwa", "Principal", "Rukara Model School of Sciences & Mathematics", "+250 792 045 452", "", 2],
        ["Erick Iyamuremyi", "Head of PISQUARE & Director of Studies", "Rukara Model School", "+250 788 244 491", "", 3],
        ["MURWANYI Isaie", "Principal", "TTC Matimba", "+250 785 368 119", "", 4],
        ["MANIRIHO Eldad Willy", "Director of Studies", "GS Kagitumba", "+250 782 463 210", "", 5]
      ];
      for (const [name, position, organization, phone, email, sort_order] of refs) {
        await db.query(
          `INSERT INTO cv_references (name, position, organization, phone, email, sort_order, is_visible_public, include_in_pdf)
           VALUES ($1,$2,$3,$4,$5,$6,FALSE,FALSE)`,
          [name, position, organization, phone, email, sort_order]
        );
      }
    }
  })().catch((err) => {
    seedPromise = null;
    throw err;
  });
  return seedPromise;
}

// src/database/cmsRepository.ts
async function getPublicPortfolioData() {
  await seedInitialCmsData();
  const db = getPool();
  const [
    profileRes,
    expRes,
    eduRes,
    skillsRes,
    projRes,
    certRes,
    pubRes,
    mediaRes,
    pagesRes,
    settingsRes,
    contactSettingsRes
  ] = await Promise.all([
    db.query("SELECT * FROM site_profile WHERE id = 1 LIMIT 1"),
    db.query(
      "SELECT * FROM experiences WHERE is_published = TRUE ORDER BY is_current DESC, sort_order ASC, id ASC"
    ),
    db.query(
      "SELECT * FROM education_items WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC"
    ),
    db.query(
      "SELECT * FROM skills WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC"
    ),
    db.query(
      "SELECT * FROM projects WHERE is_published = TRUE ORDER BY is_featured DESC, sort_order ASC, id ASC"
    ),
    db.query(
      "SELECT * FROM certificates WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC"
    ),
    db.query(
      "SELECT * FROM publications WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC"
    ),
    db.query(
      "SELECT * FROM media_items WHERE is_published = TRUE ORDER BY is_featured DESC, sort_order ASC, id ASC"
    ),
    db.query(
      "SELECT * FROM page_settings WHERE is_visible = TRUE ORDER BY sort_order ASC"
    ),
    db.query(
      "SELECT value FROM site_settings WHERE key = 'appearance' LIMIT 1"
    ),
    db.query(
      "SELECT value FROM site_settings WHERE key = 'contact_settings' LIMIT 1"
    )
  ]);
  const rawContact = {
    ...DEFAULT_CONTACT_SETTINGS,
    ...contactSettingsRes.rows[0]?.value ?? {}
  };
  const publicContactSettings = {
    ...rawContact,
    destinationEmail: profileRes.rows[0]?.email || "tuyishimehonore63@gmail.com"
  };
  return {
    profile: profileRes.rows[0],
    experiences: expRes.rows,
    education: eduRes.rows,
    skills: skillsRes.rows,
    projects: projRes.rows,
    certificates: certRes.rows,
    publications: pubRes.rows,
    media: mediaRes.rows,
    pages: pagesRes.rows,
    appearance: {
      ...DEFAULT_APPEARANCE,
      ...settingsRes.rows[0]?.value ?? {}
    },
    contactSettings: publicContactSettings
  };
}
async function getContactSettingsServer() {
  await seedInitialCmsData();
  const db = getPool();
  const res = await db.query(
    "SELECT value FROM site_settings WHERE key = 'contact_settings' LIMIT 1"
  );
  return {
    ...DEFAULT_CONTACT_SETTINGS,
    ...res.rows[0]?.value ?? {}
  };
}
var MANDATORY_CV_DECLARATION = "I, Tuyishime Honore, declare that the information I provided is true and accurate.";
function mergeCvConfigWithDefaults(raw) {
  const baseSections = DEFAULT_CV_CONFIG.sections;
  const incomingSections = Array.isArray(raw?.sections) ? raw.sections : [];
  const mergedSections = incomingSections.length > 0 ? [...incomingSections] : [...baseSections];
  for (const def of baseSections) {
    if (!mergedSections.some((s) => s.id === def.id)) {
      if (def.id === "personal") {
        const profIdx = mergedSections.findIndex((s) => s.id === "profile");
        mergedSections.splice(profIdx >= 0 ? profIdx + 1 : 0, 0, { ...def });
      } else if (def.id === "hobbies") {
        const refIdx = mergedSections.findIndex((s) => s.id === "references");
        mergedSections.splice(refIdx >= 0 ? refIdx : mergedSections.length, 0, { ...def });
      } else {
        mergedSections.push({ ...def });
      }
    }
  }
  return {
    ...DEFAULT_CV_CONFIG,
    ...raw ?? {},
    personalInfo: {
      ...DEFAULT_CV_CONFIG.personalInfo,
      ...raw?.personalInfo ?? {}
    },
    hobbies: Array.isArray(raw?.hobbies) && raw.hobbies.length > 0 ? raw.hobbies : [...DEFAULT_CV_CONFIG.hobbies],
    declarationText: MANDATORY_CV_DECLARATION,
    sections: mergedSections
  };
}
async function getCvData(options) {
  await seedInitialCmsData();
  const db = getPool();
  const useDraft = Boolean(options?.useDraft);
  const forPdf = Boolean(options?.forPdf);
  const fullMode = Boolean(options?.fullMode);
  const [
    portfolio,
    cvPubRes,
    cvDraftRes,
    langRes,
    refRes
  ] = await Promise.all([
    getPublicPortfolioData(),
    db.query("SELECT value FROM site_settings WHERE key = 'cv_published' LIMIT 1"),
    useDraft ? db.query("SELECT value FROM site_settings WHERE key = 'cv_draft' LIMIT 1") : Promise.resolve({ rows: [] }),
    db.query(
      "SELECT * FROM cv_languages WHERE is_published = TRUE ORDER BY sort_order ASC, id ASC"
    ),
    db.query(
      "SELECT * FROM cv_references ORDER BY sort_order ASC, id ASC"
    )
  ]);
  const publishedCv = mergeCvConfigWithDefaults(cvPubRes.rows[0]?.value);
  const draftCv = useDraft && cvDraftRes.rows[0]?.value ? mergeCvConfigWithDefaults({ ...publishedCv, ...cvDraftRes.rows[0].value }) : publishedCv;
  const activeCv = useDraft ? draftCv : publishedCv;
  const exposedPersonal = forPdf || useDraft || fullMode || activeCv.showSensitivePersonalPublic ? activeCv.personalInfo : {
    ...activeCv.personalInfo,
    dateOfBirth: "",
    maritalStatus: "",
    fatherName: "",
    motherName: ""
  };
  const experiences = portfolio.experiences.map((exp) => {
    if (exp.organization.toLowerCase().includes("pisquare")) {
      return {
        ...exp,
        start_date: activeCv.confirmPisquareDates ? "November 2025" : exp.start_date,
        end_date: activeCv.confirmPisquareDates ? "October 2026" : exp.end_date,
        is_current: activeCv.confirmPisquareDates ? false : exp.is_current
      };
    }
    return exp;
  });
  const selectedProjects = Array.isArray(activeCv.selectedProjectIds) && activeCv.selectedProjectIds.length > 0 && !fullMode ? portfolio.projects.filter((p) => activeCv.selectedProjectIds.includes(p.id)) : portfolio.projects.filter((p) => p.is_featured || p.sort_order <= 6 || fullMode);
  const references = refRes.rows.filter((r) => {
    if (forPdf && fullMode) return true;
    if (forPdf) return activeCv.includeReferencesInPdf && r.include_in_pdf;
    return activeCv.showReferencesPublic && r.is_visible_public;
  }).map((r) => {
    if (forPdf || useDraft || fullMode || activeCv.showReferenceContactsPublic) {
      return r;
    }
    return { ...r, phone: "", email: "" };
  });
  return {
    profile: portfolio.profile,
    cv: {
      ...activeCv,
      personalInfo: exposedPersonal,
      declarationText: MANDATORY_CV_DECLARATION
    },
    experiences,
    education: portfolio.education,
    skills: portfolio.skills,
    certificates: portfolio.certificates,
    languages: langRes.rows,
    projects: selectedProjects,
    references,
    appearance: portfolio.appearance,
    isDraftPreview: useDraft && Boolean(cvDraftRes.rows[0]?.value)
  };
}
async function recordVisitorEvent(pagePath, userAgent, referrer) {
  await seedInitialCmsData();
  const db = getPool();
  await db.query(
    `INSERT INTO visitor_events (page_path, user_agent, referrer)
     VALUES ($1, $2, $3)`,
    [pagePath.slice(0, 200), userAgent.slice(0, 300), referrer.slice(0, 300)]
  );
}
async function getAdminOverviewStats() {
  await seedInitialCmsData();
  const db = getPool();
  const [countsRes, trendRes, activityRes] = await Promise.all([
    db.query(`
      SELECT
        (SELECT COUNT(*)::int FROM visitor_events) AS total_visitors,
        (SELECT COUNT(*)::int FROM visitor_events WHERE visited_at >= CURRENT_DATE) AS visitors_today,
        (SELECT COUNT(*)::int FROM projects) AS total_projects,
        (SELECT COUNT(*)::int FROM projects WHERE is_published = TRUE) AS published_projects,
        (SELECT COUNT(*)::int FROM projects WHERE is_published = FALSE) AS draft_projects,
        (SELECT COUNT(*)::int FROM experiences) AS total_experiences,
        (SELECT COUNT(*)::int FROM education_items) AS total_education,
        (SELECT COUNT(*)::int FROM skills) AS total_skills,
        (SELECT COUNT(*)::int FROM certificates) AS total_certificates,
        (SELECT COUNT(*)::int FROM publications) AS total_publications,
        (SELECT COUNT(*)::int FROM media_items WHERE (category = 'Gallery' OR mime_type LIKE 'image/%') AND category <> 'Background') AS total_gallery_images,
        (SELECT COUNT(*)::int FROM media_items) AS total_media,
        (SELECT COUNT(*)::int FROM contacts WHERE archived = FALSE) AS total_contacts,
        (SELECT COUNT(*)::int FROM contacts WHERE status = 'unread' AND archived = FALSE) AS unread_contacts,
        (SELECT MAX(created_at)::text FROM audit_logs) AS last_updated_at
    `),
    db.query(`
      SELECT TO_CHAR(visited_at::date, 'Mon DD') AS day, COUNT(*)::int AS views
      FROM visitor_events
      WHERE visited_at >= NOW() - INTERVAL '7 days'
      GROUP BY visited_at::date
      ORDER BY visited_at::date ASC
    `),
    db.query(
      "SELECT * FROM audit_logs ORDER BY created_at DESC LIMIT 20"
    )
  ]);
  const c = countsRes.rows[0];
  return {
    totalVisitors: c.total_visitors,
    visitorsToday: c.visitors_today,
    totalProjects: c.total_projects,
    publishedProjects: c.published_projects,
    draftProjects: c.draft_projects,
    totalExperiences: c.total_experiences,
    totalEducation: c.total_education,
    totalSkills: c.total_skills,
    totalCertificates: c.total_certificates,
    totalPublications: c.total_publications,
    totalGalleryImages: c.total_gallery_images,
    totalMedia: c.total_media,
    totalContacts: c.total_contacts,
    unreadContacts: c.unread_contacts,
    lastUpdatedAt: c.last_updated_at || (/* @__PURE__ */ new Date()).toISOString(),
    recentVisitors: trendRes.rows,
    recentActivity: activityRes.rows
  };
}
async function getAllAdminCollections() {
  await seedInitialCmsData();
  const db = getPool();
  const [
    profileRes,
    expRes,
    eduRes,
    skillsRes,
    projRes,
    certRes,
    pubRes,
    mediaRes,
    pagesRes,
    settingsRes,
    contactsRes,
    contactSettingsRes,
    cvPubRes,
    cvDraftRes,
    cvLangRes,
    cvRefRes,
    cvVerRes
  ] = await Promise.all([
    db.query("SELECT * FROM site_profile WHERE id = 1 LIMIT 1"),
    db.query("SELECT * FROM experiences ORDER BY is_current DESC, sort_order ASC, id ASC"),
    db.query("SELECT * FROM education_items ORDER BY sort_order ASC, id ASC"),
    db.query("SELECT * FROM skills ORDER BY sort_order ASC, id ASC"),
    db.query("SELECT * FROM projects ORDER BY sort_order ASC, id ASC"),
    db.query("SELECT * FROM certificates ORDER BY sort_order ASC, id ASC"),
    db.query("SELECT * FROM publications ORDER BY sort_order ASC, id ASC"),
    db.query("SELECT * FROM media_items ORDER BY sort_order ASC, created_at DESC, id DESC"),
    db.query("SELECT * FROM page_settings ORDER BY sort_order ASC"),
    db.query(
      "SELECT value FROM site_settings WHERE key = 'appearance' LIMIT 1"
    ),
    db.query("SELECT * FROM contacts ORDER BY created_at DESC"),
    db.query(
      "SELECT value FROM site_settings WHERE key = 'contact_settings' LIMIT 1"
    ),
    db.query("SELECT value FROM site_settings WHERE key = 'cv_published' LIMIT 1"),
    db.query("SELECT value FROM site_settings WHERE key = 'cv_draft' LIMIT 1"),
    db.query("SELECT * FROM cv_languages ORDER BY sort_order ASC, id ASC"),
    db.query("SELECT * FROM cv_references ORDER BY sort_order ASC, id ASC"),
    db.query("SELECT * FROM cv_versions ORDER BY created_at DESC LIMIT 20")
  ]);
  const cvPublished = {
    ...DEFAULT_CV_CONFIG,
    ...cvPubRes.rows[0]?.value ?? {}
  };
  return {
    profile: profileRes.rows[0],
    experiences: expRes.rows,
    education: eduRes.rows,
    skills: skillsRes.rows,
    projects: projRes.rows,
    certificates: certRes.rows,
    publications: pubRes.rows,
    media: mediaRes.rows,
    pages: pagesRes.rows,
    appearance: {
      ...DEFAULT_APPEARANCE,
      ...settingsRes.rows[0]?.value ?? {}
    },
    contacts: contactsRes.rows,
    contactSettings: {
      ...DEFAULT_CONTACT_SETTINGS,
      ...contactSettingsRes.rows[0]?.value ?? {}
    },
    cvPublished,
    cvDraft: cvDraftRes.rows[0]?.value ? { ...cvPublished, ...cvDraftRes.rows[0].value } : null,
    cvLanguages: cvLangRes.rows,
    cvReferences: cvRefRes.rows,
    cvVersions: cvVerRes.rows
  };
}

// src/backend/emailService.ts
var import_nodemailer = __toESM(require("nodemailer"));
function stripHeaderCrlf(value) {
  return String(value || "").replace(/[\r\n]+/g, " ").trim();
}
function escapeHtml(raw) {
  return String(raw ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
function getActiveEmailProviderName() {
  if (process.env.RESEND_API_KEY) return "resend";
  if (process.env.BREVO_API_KEY) return "brevo";
  if (process.env.SENDGRID_API_KEY) return "sendgrid";
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) return "smtp";
  return "none";
}
function isEmailProviderConfigured() {
  return getActiveEmailProviderName() !== "none";
}
async function withRetries(fn, maxAttempts = 3) {
  let lastError;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastError = err;
      const errMsg = err instanceof Error ? err.message : String(err);
      if (/\b(400|401|403|422)\b/.test(errMsg)) {
        throw err;
      }
      if (attempt < maxAttempts) {
        await new Promise((r) => setTimeout(r, 350 * attempt));
      }
    }
  }
  throw lastError;
}
async function dispatchEmail(payload) {
  const provider = getActiveEmailProviderName();
  if (provider === "none") {
    return {
      delivered: false,
      status: "pending_configuration",
      provider: "none",
      messageId: "",
      error: "No server email provider (RESEND_API_KEY, BREVO_API_KEY, SENDGRID_API_KEY, or SMTP credentials) is configured."
    };
  }
  const cleanTo = stripHeaderCrlf(payload.to);
  const cleanReplyTo = payload.replyTo ? stripHeaderCrlf(payload.replyTo) : void 0;
  const cleanSubject = stripHeaderCrlf(payload.subject);
  const fromAddress = stripHeaderCrlf(
    process.env.CONTACT_FROM_EMAIL || process.env.SMTP_USER || ""
  );
  if (!fromAddress && provider !== "smtp") {
    return {
      delivered: false,
      status: "pending_configuration",
      provider,
      messageId: "",
      error: "CONTACT_FROM_EMAIL must be configured with a provider-verified sender address."
    };
  }
  try {
    return await withRetries(async () => {
      if (provider === "resend") {
        const res = await fetch("https://api.resend.com/emails", {
          method: "POST",
          signal: AbortSignal.timeout(12e3),
          headers: {
            Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            from: fromAddress,
            to: [cleanTo],
            reply_to: cleanReplyTo,
            subject: cleanSubject,
            html: payload.html,
            text: payload.text
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(`Resend HTTP ${res.status}: ${data.message || "Delivery failed"}`);
        }
        return {
          delivered: true,
          status: "delivered",
          provider: "resend",
          messageId: data.id || "",
          error: ""
        };
      }
      if (provider === "brevo") {
        const res = await fetch("https://api.brevo.com/v3/smtp/email", {
          method: "POST",
          signal: AbortSignal.timeout(12e3),
          headers: {
            "api-key": String(process.env.BREVO_API_KEY),
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            sender: { email: fromAddress, name: "Honore Tuyishime Portfolio" },
            to: [{ email: cleanTo }],
            replyTo: cleanReplyTo ? { email: cleanReplyTo } : void 0,
            subject: cleanSubject,
            htmlContent: payload.html,
            textContent: payload.text
          })
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok) {
          throw new Error(`Brevo HTTP ${res.status}: ${data.message || "Delivery failed"}`);
        }
        return {
          delivered: true,
          status: "delivered",
          provider: "brevo",
          messageId: data.messageId || "",
          error: ""
        };
      }
      if (provider === "sendgrid") {
        const res = await fetch("https://api.sendgrid.com/v3/mail/send", {
          method: "POST",
          signal: AbortSignal.timeout(12e3),
          headers: {
            Authorization: `Bearer ${process.env.SENDGRID_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            personalizations: [{ to: [{ email: cleanTo }] }],
            from: { email: fromAddress, name: "Honore Tuyishime Portfolio" },
            reply_to: cleanReplyTo ? { email: cleanReplyTo } : void 0,
            subject: cleanSubject,
            content: [
              { type: "text/plain", value: payload.text },
              { type: "text/html", value: payload.html }
            ]
          })
        });
        if (!res.ok) {
          const textErr = await res.text().catch(() => "Delivery failed");
          throw new Error(`SendGrid HTTP ${res.status}: ${textErr.slice(0, 200)}`);
        }
        return {
          delivered: true,
          status: "delivered",
          provider: "sendgrid",
          messageId: res.headers.get("x-message-id") || "",
          error: ""
        };
      }
      const port2 = Number(process.env.SMTP_PORT || 587);
      const transporter = import_nodemailer.default.createTransport({
        host: process.env.SMTP_HOST,
        port: port2,
        secure: port2 === 465 || process.env.SMTP_SECURE === "true",
        connectionTimeout: 1e4,
        greetingTimeout: 1e4,
        socketTimeout: 15e3,
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS
        }
      });
      const info = await transporter.sendMail({
        from: fromAddress || String(process.env.SMTP_USER),
        to: cleanTo,
        replyTo: cleanReplyTo,
        subject: cleanSubject,
        text: payload.text,
        html: payload.html
      });
      return {
        delivered: true,
        status: "delivered",
        provider: "smtp",
        messageId: info.messageId || "",
        error: ""
      };
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown email delivery error";
    console.error("[EmailDelivery] Failed:", message);
    return {
      delivered: false,
      status: "failed",
      provider,
      messageId: "",
      error: message.slice(0, 300)
    };
  }
}
async function sendInquiryNotificationEmail(params) {
  const safeSubject = stripHeaderCrlf(params.subject || "General Inquiry");
  const mailSubject = `New Portfolio Inquiry \u2013 ${safeSubject}`;
  const html = `
    <div style="font-family:'Aptos','Calibri','Arial',sans-serif;background:#041510;color:#e2e8f0;padding:24px;border-radius:12px;">
      <h2 style="font-family:'Montserrat','Aptos','Arial',sans-serif;margin:0 0 16px;color:#6ee7b7;font-size:18px;">NEW PROFESSIONAL PORTFOLIO INQUIRY</h2>
      <table style="width:100%;border-collapse:collapse;margin-bottom:18px;font-size:14px;">
        <tr><td style="padding:6px 0;color:#94a3b8;width:140px;">Sender Name:</td><td style="padding:6px 0;color:#ffffff;font-weight:700;">${escapeHtml(params.visitorName)}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Sender Email:</td><td style="padding:6px 0;"><a href="mailto:${escapeHtml(params.visitorEmail)}" style="color:#6ee7b7;">${escapeHtml(params.visitorEmail)}</a></td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Organization:</td><td style="padding:6px 0;color:#f1f5f9;">${escapeHtml(params.organization || "Not specified")}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Purpose:</td><td style="padding:6px 0;color:#f1f5f9;">${escapeHtml(safeSubject)}</td></tr>
        <tr><td style="padding:6px 0;color:#94a3b8;">Date Submitted:</td><td style="padding:6px 0;color:#f1f5f9;">${escapeHtml(params.submittedAt)}</td></tr>
      </table>
      <div style="background:rgba(255,255,255,0.06);border:1px solid rgba(110,231,183,0.28);padding:16px;border-radius:10px;white-space:pre-wrap;line-height:1.6;color:#f8fafc;">${escapeHtml(params.message)}</div>
      <p style="margin:18px 0 0;font-size:12px;color:#94a3b8;">Tip: Reply directly to this email to respond to ${escapeHtml(params.visitorName)} (${escapeHtml(params.visitorEmail)}).</p>
    </div>
  `;
  const text = [
    "NEW PROFESSIONAL PORTFOLIO INQUIRY",
    `Sender Name: ${params.visitorName}`,
    `Sender Email: ${params.visitorEmail}`,
    `Organization: ${params.organization || "Not specified"}`,
    `Purpose: ${safeSubject}`,
    `Date Submitted: ${params.submittedAt}`,
    "",
    "MESSAGE:",
    params.message
  ].join("\n");
  return dispatchEmail({
    to: params.destinationEmail,
    replyTo: params.visitorEmail,
    subject: mailSubject,
    html,
    text
  });
}
async function sendVisitorConfirmationEmail(params) {
  const html = `
    <div style="font-family:'Aptos','Calibri','Arial',sans-serif;background:#041510;color:#e2e8f0;padding:24px;border-radius:12px;">
      <h2 style="font-family:'Montserrat','Aptos','Arial',sans-serif;margin:0 0 12px;color:#6ee7b7;font-size:18px;">Thank You for Contacting Honore Tuyishime</h2>
      <p style="line-height:1.65;color:#f1f5f9;">Dear ${escapeHtml(params.visitorName)},</p>
      <p style="line-height:1.65;color:#e2e8f0;">Thank you for reaching out regarding <strong>${escapeHtml(params.subject)}</strong>. Your message has been successfully received. I appreciate your interest and will get back to you as soon as possible.</p>
      <hr style="border:0;border-top:1px solid rgba(255,255,255,0.14);margin:18px 0;" />
      <p style="margin:0;font-size:12px;color:#94a3b8;">Honore Tuyishime &bull; ICT Teacher &amp; IT Manager | Excel International Academy, Rwanda</p>
    </div>
  `;
  const text = `Dear ${params.visitorName},

Thank you for reaching out. Your message has been successfully received. I appreciate your interest and will get back to you as soon as possible.

Best regards,
Honore Tuyishime`;
  return dispatchEmail({
    to: params.visitorEmail,
    replyTo: params.replyToEmail,
    subject: "Thank You for Contacting Honore Tuyishime",
    html,
    text
  });
}

// src/backend/httpUtils.ts
function sendJson(res, statusCode, payload) {
  res.statusCode = statusCode;
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Cache-Control", "no-store");
  res.end(JSON.stringify(payload));
}
function setCorsHeaders(req, res) {
  const origin = req.headers.origin;
  if (origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Access-Control-Allow-Credentials", "true");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type, X-CSRF-Token");
}
async function readJsonBody(req, maxBytes = 10 * 1024 * 1024) {
  if (req.body && typeof req.body === "object" && !Buffer.isBuffer(req.body)) {
    return req.body;
  }
  if (typeof req.body === "string") {
    return req.body.trim() ? JSON.parse(req.body) : {};
  }
  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error("Request payload exceeds maximum allowed size.");
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString("utf8").trim();
  return raw ? JSON.parse(raw) : {};
}
function str(val, fallback = "") {
  return typeof val === "string" ? val.trim() : fallback;
}
function num(val, fallback = 0) {
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}
function bool(val, fallback = false) {
  if (typeof val === "boolean") return val;
  if (val === "true") return true;
  if (val === "false") return false;
  return fallback;
}
function strArray(val) {
  if (Array.isArray(val)) {
    return val.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof val === "string") {
    return val.split(/\r?\n|,/).map((item) => item.trim()).filter(Boolean);
  }
  return [];
}
function strLines(val) {
  if (Array.isArray(val)) {
    return val.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof val === "string") {
    return val.split(/\r?\n/).map((item) => item.trim()).filter(Boolean);
  }
  return [];
}

// src/backend/adminHandlers.ts
var VALID_CV_SECTIONS = /* @__PURE__ */ new Set([
  "profile",
  "personal",
  "summary",
  "experience",
  "education",
  "skills",
  "certifications",
  "languages",
  "hobbies",
  "projects",
  "references"
]);
function normalizeCvConfig(raw, base) {
  const sectionsRaw = Array.isArray(raw.sections) ? raw.sections : base.sections;
  const sections = sectionsRaw.map((s) => {
    const obj = s;
    const id = str(obj.id);
    if (!VALID_CV_SECTIONS.has(id)) return null;
    return {
      id,
      label: str(obj.label, id),
      visible: obj.visible !== false
    };
  }).filter((s) => s !== null);
  const rawPersonal = raw.personalInfo && typeof raw.personalInfo === "object" ? raw.personalInfo : {};
  const basePersonal = base.personalInfo || {
    fullName: "TUYISHIME Honore",
    dateOfBirth: "28 February 2002",
    gender: "Male",
    nationality: "Rwandan",
    maritalStatus: "Single",
    fatherName: "KWITONDA Gaspard",
    motherName: "MUKANKUNDIYE Philomene",
    phone: "+250 791 684 429",
    email: "tuyishimehonore63@gmail.com",
    residence: "Eastern Province, Nyagatare District, Matimba Sector, Kagitumba Cell, Rwanda"
  };
  const hobbiesParsed = raw.hobbies !== void 0 ? strLines(raw.hobbies) : Array.isArray(base.hobbies) ? base.hobbies : [];
  return {
    cvTitle: str(raw.cvTitle, base.cvTitle),
    headline: str(raw.headline, base.headline),
    statement: str(raw.statement, base.statement),
    summaryHtml: str(raw.summaryHtml, base.summaryHtml),
    photoUrl: str(raw.photoUrl, base.photoUrl),
    photoShape: raw.photoShape === "circle" ? "circle" : "rounded",
    photoPosition: str(raw.photoPosition, base.photoPosition),
    photoZoom: Math.min(2, Math.max(0.8, Number(raw.photoZoom ?? base.photoZoom) || 1)),
    selectedProjectIds: Array.isArray(raw.selectedProjectIds) ? raw.selectedProjectIds.map((x) => Number(x)).filter((x) => Number.isFinite(x) && x > 0) : base.selectedProjectIds,
    confirmPisquareDates: bool(raw.confirmPisquareDates, base.confirmPisquareDates),
    showReferencesPublic: bool(raw.showReferencesPublic, base.showReferencesPublic),
    showReferenceContactsPublic: bool(raw.showReferenceContactsPublic, Boolean(base.showReferenceContactsPublic)),
    includeReferencesInPdf: bool(raw.includeReferencesInPdf, base.includeReferencesInPdf),
    showSensitivePersonalPublic: raw.showSensitivePersonalPublic === void 0 ? base.showSensitivePersonalPublic !== false : bool(raw.showSensitivePersonalPublic, true),
    showSkillLevels: bool(raw.showSkillLevels, base.showSkillLevels),
    personalInfo: {
      fullName: str(rawPersonal.fullName, basePersonal.fullName),
      dateOfBirth: str(rawPersonal.dateOfBirth, basePersonal.dateOfBirth),
      gender: str(rawPersonal.gender, basePersonal.gender),
      nationality: str(rawPersonal.nationality, basePersonal.nationality),
      maritalStatus: str(rawPersonal.maritalStatus, basePersonal.maritalStatus),
      fatherName: str(rawPersonal.fatherName, basePersonal.fatherName),
      motherName: str(rawPersonal.motherName, basePersonal.motherName),
      phone: str(rawPersonal.phone, basePersonal.phone),
      email: str(rawPersonal.email, basePersonal.email),
      residence: str(rawPersonal.residence, basePersonal.residence)
    },
    hobbies: hobbiesParsed.length > 0 ? hobbiesParsed : base.hobbies || [],
    declarationText: "I, Tuyishime Honore, declare that the information I provided is true and accurate.",
    pdfTemplate: raw.pdfTemplate === "modern-emerald" || raw.pdfTemplate === "academic-classic" ? raw.pdfTemplate : "executive",
    pdfFilename: str(raw.pdfFilename, base.pdfFilename) || "Honore_Tuyishime_Professional_CV.pdf",
    isPublished: raw.isPublished === void 0 ? base.isPublished : bool(raw.isPublished, base.isPublished),
    sections: sections.length > 0 ? sections : base.sections,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
}
async function toggleTablePublish(table, id, explicitVal, adminUsername, entityType) {
  const db = getPool();
  const hasExplicit = explicitVal !== void 0;
  const res = hasExplicit ? await db.query(
    `UPDATE ${table} SET is_published = $1 WHERE id = $2 RETURNING is_published`,
    [bool(explicitVal, true), id]
  ) : await db.query(
    `UPDATE ${table} SET is_published = NOT is_published WHERE id = $1 RETURNING is_published`,
    [id]
  );
  const next = res.rows[0]?.is_published ?? true;
  await logAdminAudit(adminUsername, next ? "PUBLISH" : "UNPUBLISH", entityType, id, `Toggled ${entityType} visibility`);
}
async function handlePublicPortfolio(req, res) {
  setCorsHeaders(req, res);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  try {
    if (req.method === "GET") {
      const data = await getPublicPortfolioData();
      const urlObj = new URL(req.url || "/api/portfolio", "http://localhost");
      if (urlObj.searchParams.get("preview") === "draft") {
        const admin = await authenticateAdminRequest(req);
        if (admin) {
          const db = getPool();
          const draftRes = await db.query(
            "SELECT value FROM site_settings WHERE key = 'appearance_draft' LIMIT 1"
          );
          if (draftRes.rows[0]?.value) {
            data.appearance = { ...data.appearance, ...draftRes.rows[0].value };
          }
        }
      }
      sendJson(res, 200, data);
      return;
    }
    if (req.method === "POST") {
      const body = await readJsonBody(req, 64 * 1024);
      const pagePath = str(body.pagePath, "/");
      const userAgent = String(req.headers["user-agent"] || "");
      const referrer = str(body.referrer, "");
      await recordVisitorEvent(pagePath, userAgent, referrer);
      sendJson(res, 201, { ok: true });
      return;
    }
    sendJson(res, 405, { error: "Method not allowed" });
  } catch (error) {
    console.error("Public portfolio API error:", error);
    sendJson(res, 500, { error: "Failed to load portfolio data." });
  }
}
async function handleAdminAuth(req, res) {
  setCorsHeaders(req, res);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  try {
    await seedInitialCmsData();
    if (req.method === "GET") {
      const admin = await authenticateAdminRequest(req);
      if (!admin) {
        sendJson(res, 401, { authenticated: false });
        return;
      }
      sendJson(res, 200, {
        authenticated: true,
        admin: {
          id: admin.id,
          username: admin.username,
          email: admin.email,
          role: admin.role
        },
        csrfToken: admin.csrfToken
      });
      return;
    }
    if (req.method === "POST") {
      const ip = getClientIp(req);
      const rateCheck = checkLoginRateLimit(ip);
      if (!rateCheck.allowed) {
        sendJson(res, 429, {
          error: `Too many login attempts. Try again in ${rateCheck.retryAfterSec} seconds.`
        });
        return;
      }
      const body = await readJsonBody(req, 32 * 1024);
      const authAction = str(body.action, "login");
      if (authAction === "request_reset") {
        const emailInput = str(body.email);
        if (!emailInput) {
          sendJson(res, 400, { error: "Email address is required." });
          return;
        }
        const db2 = getPool();
        const userRes2 = await db2.query(
          "SELECT id, username, email FROM admin_users WHERE LOWER(email) = LOWER($1) LIMIT 1",
          [emailInput]
        );
        if (userRes2.rows[0]) {
          const resetCode = import_crypto3.default.randomBytes(16).toString("hex");
          const tokenHash = hashSessionToken(resetCode);
          const expiresAt = new Date(Date.now() + 15 * 60 * 1e3);
          await db2.query(
            `INSERT INTO admin_reset_tokens (token_hash, admin_id, expires_at, used)
             VALUES ($1, $2, $3, FALSE)`,
            [tokenHash, userRes2.rows[0].id, expiresAt.toISOString()]
          );
          await logAdminAudit(userRes2.rows[0].username, "RESET_REQUESTED", "auth", userRes2.rows[0].id, `IP: ${ip}`);
          console.info(`[ADMIN RESET] One-time reset token generated for ${userRes2.rows[0].email} (valid 15m): ${resetCode}`);
        }
        sendJson(res, 200, {
          ok: true,
          message: "If that admin email exists, a one-time reset token has been generated on the server (or sent via configured mail)."
        });
        return;
      }
      if (authAction === "reset_password") {
        const emailInput = str(body.email);
        const tokenInput = str(body.token);
        const newPassword = typeof body.newPassword === "string" ? body.newPassword : "";
        if (!emailInput || !tokenInput || newPassword.length < 8) {
          sendJson(res, 400, { error: "Email, reset token, and new password (8+ chars) are required." });
          return;
        }
        const db2 = getPool();
        const userRes2 = await db2.query(
          "SELECT id, username FROM admin_users WHERE LOWER(email) = LOWER($1) LIMIT 1",
          [emailInput]
        );
        const user2 = userRes2.rows[0];
        if (!user2) {
          recordFailedLogin(ip);
          sendJson(res, 401, { error: "Invalid email or reset token." });
          return;
        }
        const tokenHash = hashSessionToken(tokenInput);
        const tokenRes = await db2.query(
          `SELECT token_hash FROM admin_reset_tokens
           WHERE token_hash = $1 AND admin_id = $2 AND used = FALSE AND expires_at > NOW()
           LIMIT 1`,
          [tokenHash, user2.id]
        );
        const envKey = process.env.ADMIN_RECOVERY_KEY || "";
        const matchesRecoveryKey = envKey.length >= 8 && tokenInput.length === envKey.length && import_crypto3.default.timingSafeEqual(Buffer.from(tokenInput), Buffer.from(envKey));
        if (tokenRes.rows.length === 0 && !matchesRecoveryKey) {
          recordFailedLogin(ip);
          sendJson(res, 401, { error: "Invalid or expired reset token." });
          return;
        }
        await db2.query("UPDATE admin_users SET password_hash = $1 WHERE id = $2", [
          hashPassword(newPassword),
          user2.id
        ]);
        if (tokenRes.rows.length > 0) {
          await db2.query("UPDATE admin_reset_tokens SET used = TRUE WHERE token_hash = $1", [tokenHash]);
        }
        await db2.query("DELETE FROM admin_sessions WHERE admin_id = $1", [user2.id]);
        await logAdminAudit(user2.username, "PASSWORD_RESET", "auth", user2.id, `IP: ${ip}`);
        sendJson(res, 200, { ok: true, message: "Password reset completed. Please sign in." });
        return;
      }
      const username = str(body.username);
      const password = typeof body.password === "string" ? body.password : "";
      if (!username || !password) {
        sendJson(res, 400, { error: "Username and password are required." });
        return;
      }
      const db = getPool();
      const userRes = await db.query(
        "SELECT id, username, email, password_hash, role FROM admin_users WHERE LOWER(username) = LOWER($1) OR LOWER(email) = LOWER($1) LIMIT 1",
        [username]
      );
      const user = userRes.rows[0];
      if (!user || !verifyPassword(password, user.password_hash)) {
        recordFailedLogin(ip);
        await logAdminAudit(username || "unknown", "LOGIN_FAILED", "auth", "-", `IP: ${ip}`);
        sendJson(res, 401, { error: "Invalid username or password." });
        return;
      }
      clearFailedLogins(ip);
      await db.query("UPDATE admin_users SET last_login_at = NOW() WHERE id = $1", [user.id]);
      const session = await createAdminSession(user.id, ip);
      setSessionCookie(res, session.rawToken, session.expiresAt);
      await logAdminAudit(user.username, "LOGIN_SUCCESS", "auth", user.id, `IP: ${ip}`);
      sendJson(res, 200, {
        authenticated: true,
        admin: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role
        },
        csrfToken: session.csrfToken
      });
      return;
    }
    if (req.method === "DELETE") {
      const admin = await authenticateAdminRequest(req);
      if (admin && !verifyCsrfHeader(req, admin)) {
        sendJson(res, 403, { error: "Invalid CSRF token." });
        return;
      }
      await destroyAdminSession(req);
      clearSessionCookie(res);
      if (admin) {
        await logAdminAudit(admin.username, "LOGOUT", "auth", admin.id, "Signed out");
      }
      sendJson(res, 200, { authenticated: false });
      return;
    }
    sendJson(res, 405, { error: "Method not allowed" });
  } catch (error) {
    console.error("Admin auth error:", error);
    sendJson(res, 500, { error: "Authentication service error." });
  }
}
async function handleAdminCms(req, res) {
  setCorsHeaders(req, res);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  try {
    const admin = await authenticateAdminRequest(req);
    if (!admin) {
      sendJson(res, 401, { error: "Authentication required." });
      return;
    }
    if (!["super_admin", "admin", "editor"].includes(admin.role)) {
      sendJson(res, 403, { error: "Insufficient permissions." });
      return;
    }
    if (!verifyCsrfHeader(req, admin)) {
      sendJson(res, 403, { error: "Invalid or missing CSRF token." });
      return;
    }
    const db = getPool();
    const urlObj = new URL(req.url || "/api/admin/cms", "http://localhost");
    if (req.method === "GET") {
      if (urlObj.searchParams.get("action") === "backup") {
        const collections3 = await getAllAdminCollections();
        await logAdminAudit(admin.username, "BACKUP_EXPORT", "database", "all", "Exported full JSON backup");
        res.statusCode = 200;
        res.setHeader("Content-Type", "application/json; charset=utf-8");
        res.setHeader("Cache-Control", "no-store");
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="honore-portfolio-backup-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json"`
        );
        res.end(
          JSON.stringify(
            {
              exportedAt: (/* @__PURE__ */ new Date()).toISOString(),
              version: "2.0.0",
              data: collections3
            },
            null,
            2
          )
        );
        return;
      }
      const [stats2, collections2, extraRes2] = await Promise.all([
        getAdminOverviewStats(),
        getAllAdminCollections(),
        db.query(
          "SELECT key, value FROM site_settings WHERE key IN ('appearance_draft', 'appearance_previous')"
        )
      ]);
      const draftRow2 = extraRes2.rows.find((r) => r.key === "appearance_draft");
      const prevRow2 = extraRes2.rows.find((r) => r.key === "appearance_previous");
      sendJson(res, 200, {
        stats: stats2,
        collections: collections2,
        admin,
        appearanceDraft: draftRow2?.value ?? null,
        hasPreviousAppearance: Boolean(prevRow2?.value),
        smtpConfigured: isEmailProviderConfigured(),
        emailProvider: getActiveEmailProviderName()
      });
      return;
    }
    if (req.method !== "POST" && req.method !== "PUT") {
      sendJson(res, 405, { error: "Method not allowed" });
      return;
    }
    const body = await readJsonBody(req);
    const entity = str(body.entity);
    const action = str(body.action, "upsert");
    const payload = body.data && typeof body.data === "object" ? body.data : {};
    switch (entity) {
      case "profile": {
        await db.query(
          `UPDATE site_profile SET
            full_name = $1, headline = $2, subtitle = $3, intro = $4,
            bio_paragraphs = $5::jsonb, current_title = $6, current_organization = $7,
            current_period = $8, email = $9, phone = $10, location = $11,
            github_url = $12, linkedin_url = $13, twitter_url = $14,
            youtube_ict_url = $15, youtube_ministry_url = $16, whatsapp_channel_url = $17,
            profile_image_url = $18, hero_image_url = $19, cv_file_url = $20,
            footer_about = $21, updated_at = NOW()
           WHERE id = 1`,
          [
            str(payload.full_name),
            str(payload.headline),
            str(payload.subtitle),
            str(payload.intro),
            JSON.stringify(strLines(payload.bio_paragraphs)),
            str(payload.current_title),
            str(payload.current_organization),
            str(payload.current_period),
            str(payload.email),
            str(payload.phone),
            str(payload.location),
            str(payload.github_url),
            str(payload.linkedin_url),
            str(payload.twitter_url),
            str(payload.youtube_ict_url),
            str(payload.youtube_ministry_url),
            str(payload.whatsapp_channel_url),
            str(payload.profile_image_url),
            str(payload.hero_image_url),
            str(payload.cv_file_url),
            str(payload.footer_about)
          ]
        );
        await logAdminAudit(admin.username, "UPDATE", "profile", 1, "Updated site profile");
        break;
      }
      case "appearance": {
        const client = await db.connect();
        try {
          await client.query("BEGIN");
          if (action === "save_draft") {
            await client.query(
              `INSERT INTO site_settings (key, value, updated_at)
               VALUES ('appearance_draft', $1::jsonb, NOW())
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
              [JSON.stringify(payload)]
            );
            await logAdminAudit(admin.username, "DRAFT_SAVE", "appearance", "draft", "Saved appearance draft");
          } else if (action === "discard_draft") {
            await client.query("DELETE FROM site_settings WHERE key = 'appearance_draft'");
            await logAdminAudit(admin.username, "DRAFT_DISCARD", "appearance", "draft", "Discarded appearance draft");
          } else if (action === "revert") {
            const prev = await client.query(
              "SELECT value FROM site_settings WHERE key = 'appearance_previous' LIMIT 1"
            );
            if (!prev.rows[0]?.value) {
              await client.query("ROLLBACK");
              sendJson(res, 400, { error: "No previous saved appearance version found." });
              return;
            }
            await client.query(
              `INSERT INTO site_settings (key, value, updated_at)
               VALUES ('appearance', $1::jsonb, NOW())
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
              [JSON.stringify(prev.rows[0].value)]
            );
            await logAdminAudit(admin.username, "REVERT", "appearance", "theme", "Reverted appearance to previous version");
          } else {
            const cur = await client.query(
              "SELECT value FROM site_settings WHERE key = 'appearance' LIMIT 1"
            );
            if (cur.rows[0]?.value) {
              await client.query(
                `INSERT INTO site_settings (key, value, updated_at)
                 VALUES ('appearance_previous', $1::jsonb, NOW())
                 ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
                [JSON.stringify(cur.rows[0].value)]
              );
            }
            const valueToPublish = action === "publish_draft" ? (await client.query(
              "SELECT value FROM site_settings WHERE key = 'appearance_draft' LIMIT 1"
            )).rows[0]?.value ?? payload : payload;
            await client.query(
              `INSERT INTO site_settings (key, value, updated_at)
               VALUES ('appearance', $1::jsonb, NOW())
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
              [JSON.stringify(valueToPublish)]
            );
            await client.query("DELETE FROM site_settings WHERE key = 'appearance_draft'");
            await logAdminAudit(admin.username, "PUBLISH", "appearance", "theme", "Published appearance settings");
          }
          await client.query("COMMIT");
        } catch (err) {
          await client.query("ROLLBACK");
          throw err;
        } finally {
          client.release();
        }
        break;
      }
      case "page": {
        const slug = str(payload.slug);
        if (!slug) {
          sendJson(res, 400, { error: "Page slug is required." });
          return;
        }
        await db.query(
          `UPDATE page_settings SET
            title = $1, nav_label = $2, meta_description = $3,
            hero_title = $4, hero_subtitle = $5, background_image = $6,
            overlay_opacity = $7, is_visible = $8, sort_order = $9, updated_at = NOW()
           WHERE slug = $10`,
          [
            str(payload.title),
            str(payload.nav_label),
            str(payload.meta_description),
            str(payload.hero_title),
            str(payload.hero_subtitle),
            str(payload.background_image),
            num(payload.overlay_opacity, 0.65),
            bool(payload.is_visible, true),
            num(payload.sort_order, 1),
            slug
          ]
        );
        await logAdminAudit(admin.username, "UPDATE", "page", slug, `Updated page "${slug}"`);
        break;
      }
      case "experience": {
        const id = num(payload.id, 0);
        if (action === "delete" && id > 0) {
          await db.query("DELETE FROM experiences WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "DELETE", "experience", id, "Deleted experience record");
        } else if (action === "toggle_publish" && id > 0) {
          await toggleTablePublish("experiences", id, payload.is_published, admin.username, "experience");
        } else {
          const client = await db.connect();
          try {
            await client.query("BEGIN");
            const isCurr = bool(payload.is_current);
            if (isCurr && bool(payload.clearOtherCurrent)) {
              await client.query(
                id > 0 ? "UPDATE experiences SET is_current = FALSE WHERE id <> $1" : "UPDATE experiences SET is_current = FALSE",
                id > 0 ? [id] : []
              );
            }
            if (id > 0) {
              await client.query(
                `UPDATE experiences SET
                  organization=$1, job_title=$2, start_date=$3, end_date=$4,
                  is_current=$5, location=$6, summary=$7, responsibilities=$8::jsonb,
                  achievements=$9::jsonb, logo_url=$10, image_url=$11, accent_color=$12,
                  sort_order=$13, is_published=$14, updated_at=NOW()
                 WHERE id=$15`,
                [
                  str(payload.organization),
                  str(payload.job_title),
                  str(payload.start_date),
                  str(payload.end_date),
                  isCurr,
                  str(payload.location, "Rwanda"),
                  str(payload.summary),
                  JSON.stringify(strLines(payload.responsibilities)),
                  JSON.stringify(strLines(payload.achievements)),
                  str(payload.logo_url),
                  str(payload.image_url),
                  str(payload.accent_color, "#10b981"),
                  num(payload.sort_order, 1),
                  bool(payload.is_published, true),
                  id
                ]
              );
              await logAdminAudit(admin.username, "UPDATE", "experience", id, str(payload.organization));
            } else {
              const ins = await client.query(
                `INSERT INTO experiences (
                  organization, job_title, start_date, end_date, is_current, location,
                  summary, responsibilities, achievements, logo_url, image_url,
                  accent_color, sort_order, is_published
                ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8::jsonb,$9::jsonb,$10,$11,$12,$13,$14)
                RETURNING id`,
                [
                  str(payload.organization),
                  str(payload.job_title),
                  str(payload.start_date),
                  str(payload.end_date),
                  isCurr,
                  str(payload.location, "Rwanda"),
                  str(payload.summary),
                  JSON.stringify(strLines(payload.responsibilities)),
                  JSON.stringify(strLines(payload.achievements)),
                  str(payload.logo_url),
                  str(payload.image_url),
                  str(payload.accent_color, "#10b981"),
                  num(payload.sort_order, 1),
                  bool(payload.is_published, true)
                ]
              );
              await logAdminAudit(admin.username, "CREATE", "experience", ins.rows[0].id, str(payload.organization));
            }
            await client.query("COMMIT");
          } catch (err) {
            await client.query("ROLLBACK");
            throw err;
          } finally {
            client.release();
          }
        }
        break;
      }
      case "education": {
        const id = num(payload.id, 0);
        if (action === "delete" && id > 0) {
          await db.query("DELETE FROM education_items WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "DELETE", "education", id, "Deleted education item");
        } else if (action === "toggle_publish" && id > 0) {
          await toggleTablePublish("education_items", id, payload.is_published, admin.username, "education");
        } else if (id > 0) {
          await db.query(
            `UPDATE education_items SET
              institution=$1, degree_title=$2, period=$3, status=$4,
              description=$5, highlights=$6::jsonb, certificate_url=$7,
              accent_color=$8, sort_order=$9, is_published=$10
             WHERE id=$11`,
            [
              str(payload.institution),
              str(payload.degree_title),
              str(payload.period),
              str(payload.status, "Completed"),
              str(payload.description),
              JSON.stringify(strArray(payload.highlights)),
              str(payload.certificate_url),
              str(payload.accent_color, "#0ea5e9"),
              num(payload.sort_order, 1),
              bool(payload.is_published, true),
              id
            ]
          );
          await logAdminAudit(admin.username, "UPDATE", "education", id, str(payload.institution));
        } else {
          const ins = await db.query(
            `INSERT INTO education_items (
              institution, degree_title, period, status, description, highlights,
              certificate_url, accent_color, sort_order, is_published
            ) VALUES ($1,$2,$3,$4,$5,$6::jsonb,$7,$8,$9,$10) RETURNING id`,
            [
              str(payload.institution),
              str(payload.degree_title),
              str(payload.period),
              str(payload.status, "Completed"),
              str(payload.description),
              JSON.stringify(strArray(payload.highlights)),
              str(payload.certificate_url),
              str(payload.accent_color, "#0ea5e9"),
              num(payload.sort_order, 1),
              bool(payload.is_published, true)
            ]
          );
          await logAdminAudit(admin.username, "CREATE", "education", ins.rows[0].id, str(payload.institution));
        }
        break;
      }
      case "skill": {
        const id = num(payload.id, 0);
        if (action === "delete" && id > 0) {
          await db.query("DELETE FROM skills WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "DELETE", "skill", id, "Deleted skill");
        } else if (action === "toggle_publish" && id > 0) {
          await toggleTablePublish("skills", id, payload.is_published, admin.username, "skill");
        } else if (id > 0) {
          await db.query(
            `UPDATE skills SET category=$1, name=$2, proficiency=$3, icon=$4, sort_order=$5, is_published=$6 WHERE id=$7`,
            [
              str(payload.category),
              str(payload.name),
              Math.min(100, Math.max(10, num(payload.proficiency, 85))),
              str(payload.icon, "fa-solid fa-code"),
              num(payload.sort_order, 1),
              bool(payload.is_published, true),
              id
            ]
          );
          await logAdminAudit(admin.username, "UPDATE", "skill", id, str(payload.name));
        } else {
          const ins = await db.query(
            `INSERT INTO skills (category, name, proficiency, icon, sort_order, is_published)
             VALUES ($1,$2,$3,$4,$5,$6) RETURNING id`,
            [
              str(payload.category),
              str(payload.name),
              Math.min(100, Math.max(10, num(payload.proficiency, 85))),
              str(payload.icon, "fa-solid fa-code"),
              num(payload.sort_order, 1),
              bool(payload.is_published, true)
            ]
          );
          await logAdminAudit(admin.username, "CREATE", "skill", ins.rows[0].id, str(payload.name));
        }
        break;
      }
      case "project": {
        const id = num(payload.id, 0);
        if (action === "delete" && id > 0) {
          await db.query("DELETE FROM projects WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "DELETE", "project", id, "Deleted project");
        } else if (action === "toggle_publish" && id > 0) {
          await toggleTablePublish("projects", id, payload.is_published, admin.username, "project");
        } else if (id > 0) {
          await db.query(
            `UPDATE projects SET
              title=$1, category=$2, description=$3, technologies=$4::jsonb,
              live_url=$5, github_url=$6, screenshot_url=$7, screenshots=$8::jsonb,
              video_url=$9, document_url=$10, is_featured=$11, is_published=$12, sort_order=$13
             WHERE id=$14`,
            [
              str(payload.title),
              str(payload.category, "Web Application"),
              str(payload.description),
              JSON.stringify(strArray(payload.technologies)),
              str(payload.live_url),
              str(payload.github_url),
              str(payload.screenshot_url),
              JSON.stringify(strArray(payload.screenshots)),
              str(payload.video_url),
              str(payload.document_url),
              bool(payload.is_featured),
              bool(payload.is_published, true),
              num(payload.sort_order, 1),
              id
            ]
          );
          await logAdminAudit(admin.username, "UPDATE", "project", id, str(payload.title));
        } else {
          const ins = await db.query(
            `INSERT INTO projects (
              title, category, description, technologies, live_url, github_url,
              screenshot_url, screenshots, video_url, document_url, is_featured, is_published, sort_order
            ) VALUES ($1,$2,$3,$4::jsonb,$5,$6,$7,$8::jsonb,$9,$10,$11,$12,$13) RETURNING id`,
            [
              str(payload.title),
              str(payload.category, "Web Application"),
              str(payload.description),
              JSON.stringify(strArray(payload.technologies)),
              str(payload.live_url),
              str(payload.github_url),
              str(payload.screenshot_url),
              JSON.stringify(strArray(payload.screenshots)),
              str(payload.video_url),
              str(payload.document_url),
              bool(payload.is_featured),
              bool(payload.is_published, true),
              num(payload.sort_order, 1)
            ]
          );
          await logAdminAudit(admin.username, "CREATE", "project", ins.rows[0].id, str(payload.title));
        }
        break;
      }
      case "certificate": {
        const id = num(payload.id, 0);
        if (action === "delete" && id > 0) {
          await db.query("DELETE FROM certificates WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "DELETE", "certificate", id, "Deleted certificate");
        } else if (action === "toggle_publish" && id > 0) {
          await toggleTablePublish("certificates", id, payload.is_published, admin.username, "certificate");
        } else if (id > 0) {
          await db.query(
            `UPDATE certificates SET
              title=$1, issuer=$2, category=$3, issue_period=$4, description=$5,
              file_url=$6, accent_color=$7, sort_order=$8, is_published=$9
             WHERE id=$10`,
            [
              str(payload.title),
              str(payload.issuer),
              str(payload.category, "Certification"),
              str(payload.issue_period),
              str(payload.description),
              str(payload.file_url),
              str(payload.accent_color, "#10b981"),
              num(payload.sort_order, 1),
              bool(payload.is_published, true),
              id
            ]
          );
          await logAdminAudit(admin.username, "UPDATE", "certificate", id, str(payload.title));
        } else {
          const ins = await db.query(
            `INSERT INTO certificates (
              title, issuer, category, issue_period, description, file_url,
              accent_color, sort_order, is_published
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
            [
              str(payload.title),
              str(payload.issuer),
              str(payload.category, "Certification"),
              str(payload.issue_period),
              str(payload.description),
              str(payload.file_url),
              str(payload.accent_color, "#10b981"),
              num(payload.sort_order, 1),
              bool(payload.is_published, true)
            ]
          );
          await logAdminAudit(admin.username, "CREATE", "certificate", ins.rows[0].id, str(payload.title));
        }
        break;
      }
      case "publication": {
        const id = num(payload.id, 0);
        if (action === "delete" && id > 0) {
          await db.query("DELETE FROM publications WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "DELETE", "publication", id, "Deleted publication");
        } else if (action === "toggle_publish" && id > 0) {
          await toggleTablePublish("publications", id, payload.is_published, admin.username, "publication");
        } else if (id > 0) {
          await db.query(
            `UPDATE publications SET
              title=$1, category=$2, summary=$3, body=$4, external_url=$5,
              video_url=$6, published_date=$7, is_published=$8, sort_order=$9
             WHERE id=$10`,
            [
              str(payload.title),
              str(payload.category, "Ministry & Leadership"),
              str(payload.summary),
              str(payload.body),
              str(payload.external_url),
              str(payload.video_url),
              str(payload.published_date),
              bool(payload.is_published, true),
              num(payload.sort_order, 1),
              id
            ]
          );
          await logAdminAudit(admin.username, "UPDATE", "publication", id, str(payload.title));
        } else {
          const ins = await db.query(
            `INSERT INTO publications (
              title, category, summary, body, external_url, video_url,
              published_date, is_published, sort_order
            ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING id`,
            [
              str(payload.title),
              str(payload.category, "Ministry & Leadership"),
              str(payload.summary),
              str(payload.body),
              str(payload.external_url),
              str(payload.video_url),
              str(payload.published_date),
              bool(payload.is_published, true),
              num(payload.sort_order, 1)
            ]
          );
          await logAdminAudit(admin.username, "CREATE", "publication", ins.rows[0].id, str(payload.title));
        }
        break;
      }
      case "contact": {
        const id = num(payload.id, 0);
        if (id <= 0) {
          sendJson(res, 400, { error: "Contact ID is required." });
          return;
        }
        if (action === "delete") {
          await db.query("DELETE FROM contacts WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "DELETE", "contact", id, "Deleted contact message");
        } else if (action === "retry_email") {
          const msgRes = await db.query("SELECT name, email, organization, subject, message, created_at FROM contacts WHERE id = $1", [id]);
          const row = msgRes.rows[0];
          if (!row) {
            sendJson(res, 404, { error: "Contact message not found." });
            return;
          }
          const csRes = await db.query(
            "SELECT value FROM site_settings WHERE key = 'contact_settings' LIMIT 1"
          );
          const dest = csRes.rows[0]?.value?.destinationEmail || DEFAULT_CONTACT_SETTINGS.destinationEmail;
          const result = await sendInquiryNotificationEmail({
            destinationEmail: dest,
            visitorName: row.name,
            visitorEmail: row.email,
            organization: row.organization || "",
            subject: row.subject || "General Inquiry",
            message: row.message,
            submittedAt: new Date(row.created_at).toUTCString()
          });
          await db.query(
            `UPDATE contacts SET email_delivery_status=$1, email_provider_message_id=$2, email_delivery_error=$3 WHERE id=$4`,
            [result.status, result.messageId, result.error, id]
          );
          await logAdminAudit(admin.username, "RETRY_EMAIL", "contact", id, `Status=${result.status}`);
        } else {
          const nextStatus = payload.status === "unread" ? "unread" : "read";
          const archived = bool(payload.archived, false);
          await db.query(
            "UPDATE contacts SET status = $1, archived = $2 WHERE id = $3",
            [nextStatus, archived, id]
          );
          await logAdminAudit(
            admin.username,
            "UPDATE",
            "contact",
            id,
            `Status=${nextStatus}, Archived=${archived}`
          );
        }
        break;
      }
      case "contact_settings": {
        const curRes = await db.query(
          "SELECT value FROM site_settings WHERE key = 'contact_settings' LIMIT 1"
        );
        const cur = { ...DEFAULT_CONTACT_SETTINGS, ...curRes.rows[0]?.value ?? {} };
        const nextDest = str(payload.destinationEmail, cur.destinationEmail);
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(nextDest)) {
          sendJson(res, 400, { error: "Destination email must be a valid email address." });
          return;
        }
        const updated = {
          destinationEmail: nextDest,
          availabilityText: str(payload.availabilityText, cur.availabilityText),
          heroTitle: str(payload.heroTitle, cur.heroTitle),
          heroSubtitle: str(payload.heroSubtitle, cur.heroSubtitle),
          introText: str(payload.introText, cur.introText),
          organizationName: str(payload.organizationName, cur.organizationName),
          roleTitle: str(payload.roleTitle, cur.roleTitle),
          locationText: str(payload.locationText, cur.locationText),
          showContactForm: bool(payload.showContactForm, cur.showContactForm),
          emailNotificationsEnabled: bool(payload.emailNotificationsEnabled, cur.emailNotificationsEnabled),
          sendConfirmationEmail: bool(payload.sendConfirmationEmail, cur.sendConfirmationEmail)
        };
        await db.query(
          `INSERT INTO site_settings (key, value, updated_at)
           VALUES ('contact_settings', $1::jsonb, NOW())
           ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
          [JSON.stringify(updated)]
        );
        await logAdminAudit(admin.username, "UPDATE", "contact_settings", "protected", `Updated contact settings (${nextDest})`);
        break;
      }
      case "cv_config": {
        const curRes = await db.query(
          "SELECT value FROM site_settings WHERE key = 'cv_published' LIMIT 1"
        );
        const base = { ...DEFAULT_CV_CONFIG, ...curRes.rows[0]?.value ?? {} };
        if (action === "discard_draft") {
          await db.query("DELETE FROM site_settings WHERE key = 'cv_draft'");
          await logAdminAudit(admin.username, "DISCARD_DRAFT", "cv", "draft", "Discarded CV draft");
        } else if (action === "restore_version") {
          const versionId = num(payload.versionId, 0);
          const vRes = await db.query(
            "SELECT snapshot, version_label FROM cv_versions WHERE id = $1 LIMIT 1",
            [versionId]
          );
          const snap = vRes.rows[0]?.snapshot;
          if (!snap) {
            sendJson(res, 404, { error: "CV version not found." });
            return;
          }
          const restored = normalizeCvConfig(snap, base);
          await db.query(
            `INSERT INTO site_settings (key, value, updated_at)
             VALUES ('cv_published', $1::jsonb, NOW())
             ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
            [JSON.stringify(restored)]
          );
          await db.query("DELETE FROM site_settings WHERE key = 'cv_draft'");
          await logAdminAudit(admin.username, "RESTORE", "cv", versionId, `Restored CV ${vRes.rows[0].version_label}`);
        } else if (action === "save_draft") {
          const draft = normalizeCvConfig(payload, base);
          await db.query(
            `INSERT INTO site_settings (key, value, updated_at)
             VALUES ('cv_draft', $1::jsonb, NOW())
             ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
            [JSON.stringify(draft)]
          );
          await logAdminAudit(admin.username, "SAVE_DRAFT", "cv", "draft", "Saved CV draft");
        } else {
          const published = normalizeCvConfig(payload, base);
          const label = str(payload.versionLabel, `v${(/* @__PURE__ */ new Date()).toISOString().slice(0, 16).replace("T", " ")}`);
          const client = await db.connect();
          try {
            await client.query("BEGIN");
            await client.query(
              `INSERT INTO site_settings (key, value, updated_at)
               VALUES ('cv_published', $1::jsonb, NOW())
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
              [JSON.stringify(published)]
            );
            await client.query("DELETE FROM site_settings WHERE key = 'cv_draft'");
            await client.query(
              `INSERT INTO cv_versions (version_label, status, snapshot, created_by, published_at)
               VALUES ($1, 'published', $2::jsonb, $3, NOW())`,
              [label, JSON.stringify(published), admin.username]
            );
            await client.query("COMMIT");
          } catch (err) {
            await client.query("ROLLBACK");
            throw err;
          } finally {
            client.release();
          }
          await logAdminAudit(admin.username, published.isPublished ? "PUBLISH" : "UNPUBLISH", "cv", "published", `Saved & ${published.isPublished ? "published" : "unpublished"} CV (${label})`);
        }
        break;
      }
      case "cv_language": {
        const id = num(payload.id, 0);
        if (action === "delete" && id > 0) {
          await db.query("DELETE FROM cv_languages WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "DELETE", "cv_language", id, "Deleted CV language");
        } else if (action === "toggle_publish" && id > 0) {
          await db.query("UPDATE cv_languages SET is_published = NOT is_published WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "TOGGLE", "cv_language", id, "Toggled CV language visibility");
        } else if (id > 0) {
          await db.query(
            `UPDATE cv_languages SET language=$1, speaking=$2, listening=$3, reading=$4, writing=$5, sort_order=$6, is_published=$7 WHERE id=$8`,
            [
              str(payload.language),
              str(payload.speaking, "Excellent"),
              str(payload.listening, "Excellent"),
              str(payload.reading, "Excellent"),
              str(payload.writing, "Excellent"),
              num(payload.sort_order, 1),
              bool(payload.is_published, true),
              id
            ]
          );
          await logAdminAudit(admin.username, "UPDATE", "cv_language", id, str(payload.language));
        } else {
          const ins = await db.query(
            `INSERT INTO cv_languages (language, speaking, listening, reading, writing, sort_order, is_published)
             VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING id`,
            [
              str(payload.language),
              str(payload.speaking, "Excellent"),
              str(payload.listening, "Excellent"),
              str(payload.reading, "Excellent"),
              str(payload.writing, "Excellent"),
              num(payload.sort_order, 1),
              bool(payload.is_published, true)
            ]
          );
          await logAdminAudit(admin.username, "CREATE", "cv_language", ins.rows[0].id, str(payload.language));
        }
        break;
      }
      case "cv_reference": {
        const id = num(payload.id, 0);
        if (action === "delete" && id > 0) {
          await db.query("DELETE FROM cv_references WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "DELETE", "cv_reference", id, "Deleted CV reference");
        } else if (action === "toggle_public" && id > 0) {
          await db.query("UPDATE cv_references SET is_visible_public = NOT is_visible_public WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "TOGGLE_PUBLIC", "cv_reference", id, "Toggled reference public visibility");
        } else if (action === "toggle_pdf" && id > 0) {
          await db.query("UPDATE cv_references SET include_in_pdf = NOT include_in_pdf WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "TOGGLE_PDF", "cv_reference", id, "Toggled reference PDF inclusion");
        } else if (id > 0) {
          await db.query(
            `UPDATE cv_references SET name=$1, position=$2, organization=$3, phone=$4, email=$5, sort_order=$6, is_visible_public=$7, include_in_pdf=$8 WHERE id=$9`,
            [
              str(payload.name),
              str(payload.position),
              str(payload.organization),
              str(payload.phone),
              str(payload.email),
              num(payload.sort_order, 1),
              bool(payload.is_visible_public, false),
              bool(payload.include_in_pdf, false),
              id
            ]
          );
          await logAdminAudit(admin.username, "UPDATE", "cv_reference", id, str(payload.name));
        } else {
          const ins = await db.query(
            `INSERT INTO cv_references (name, position, organization, phone, email, sort_order, is_visible_public, include_in_pdf)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8) RETURNING id`,
            [
              str(payload.name),
              str(payload.position),
              str(payload.organization),
              str(payload.phone),
              str(payload.email),
              num(payload.sort_order, 1),
              bool(payload.is_visible_public, false),
              bool(payload.include_in_pdf, false)
            ]
          );
          await logAdminAudit(admin.username, "CREATE", "cv_reference", ins.rows[0].id, str(payload.name));
        }
        break;
      }
      case "media": {
        const id = num(payload.id, 0);
        if (action === "delete" && id > 0) {
          await db.query("DELETE FROM media_items WHERE id = $1", [id]);
          await logAdminAudit(admin.username, "DELETE", "media", id, "Deleted media item");
        } else if (action === "toggle_publish" && id > 0) {
          const nextPub = bool(payload.is_published, true);
          await db.query("UPDATE media_items SET is_published = $1 WHERE id = $2", [nextPub, id]);
          await logAdminAudit(admin.username, nextPub ? "PUBLISH" : "UNPUBLISH", "media", id, "Toggled media visibility");
        } else if (action === "replace" && id > 0) {
          const mimeType = str(payload.mimeType);
          const base64Data = str(payload.base64Data);
          const ext = ALLOWED_MIME_EXTENSIONS[mimeType];
          if (!ext) {
            sendJson(res, 400, { error: "Unsupported file type for replacement." });
            return;
          }
          const cleanBase64 = base64Data.replace(/^data:[^;]+;base64,/, "");
          const buffer = Buffer.from(cleanBase64, "base64");
          if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
            sendJson(res, 400, { error: "Replacement file must be under 8 MB." });
            return;
          }
          let fileUrl = `data:${mimeType};base64,${cleanBase64}`;
          if (!process.env.VERCEL) {
            try {
              const uploadsDir = import_path.default.join(process.cwd(), "frontend", "assets", "uploads");
              import_fs.default.mkdirSync(uploadsDir, { recursive: true });
              const fileName = `${Date.now()}-replaced-${id}${ext}`;
              import_fs.default.writeFileSync(import_path.default.join(uploadsDir, fileName), buffer);
              fileUrl = `assets/uploads/${fileName}`;
            } catch {
            }
          }
          await db.query(
            "UPDATE media_items SET file_url = $1, mime_type = $2, size_bytes = $3 WHERE id = $4",
            [fileUrl, mimeType, buffer.length, id]
          );
          await logAdminAudit(admin.username, "REPLACE", "media", id, `Replaced file (${mimeType})`);
        } else if ((action === "rename" || action === "upsert") && id > 0) {
          await db.query(
            `UPDATE media_items SET
              title = $1, category = $2, caption = $3, album = $4,
              sort_order = $5, is_featured = $6, is_published = $7
             WHERE id = $8`,
            [
              str(payload.title),
              str(payload.category, "Image"),
              str(payload.caption),
              str(payload.album, "General"),
              num(payload.sort_order, 0),
              bool(payload.is_featured, false),
              bool(payload.is_published, true),
              id
            ]
          );
          await logAdminAudit(admin.username, "UPDATE", "media", id, str(payload.title));
        }
        break;
      }
      case "password": {
        const currentPassword = typeof payload.currentPassword === "string" ? payload.currentPassword : "";
        const newPassword = typeof payload.newPassword === "string" ? payload.newPassword : "";
        if (newPassword.length < 8) {
          sendJson(res, 400, { error: "New password must be at least 8 characters." });
          return;
        }
        const uRes = await db.query(
          "SELECT password_hash FROM admin_users WHERE id = $1",
          [admin.id]
        );
        if (!uRes.rows[0] || !verifyPassword(currentPassword, uRes.rows[0].password_hash)) {
          sendJson(res, 400, { error: "Current password is incorrect." });
          return;
        }
        await db.query("UPDATE admin_users SET password_hash = $1 WHERE id = $2", [
          hashPassword(newPassword),
          admin.id
        ]);
        await logAdminAudit(admin.username, "PASSWORD_CHANGE", "auth", admin.id, "Updated admin password");
        break;
      }
      case "restore": {
        const backup = payload.data && typeof payload.data === "object" ? payload.data : payload;
        const client = await db.connect();
        try {
          await client.query("BEGIN");
          if (backup.profile && typeof backup.profile === "object") {
            const p = backup.profile;
            await client.query(
              `UPDATE site_profile SET
                full_name=$1, headline=$2, subtitle=$3, intro=$4, bio_paragraphs=$5::jsonb,
                current_title=$6, current_organization=$7, current_period=$8,
                email=$9, phone=$10, location=$11, github_url=$12, linkedin_url=$13,
                twitter_url=$14, youtube_ict_url=$15, youtube_ministry_url=$16,
                whatsapp_channel_url=$17, profile_image_url=$18, hero_image_url=$19,
                cv_file_url=$20, footer_about=$21, updated_at=NOW()
               WHERE id=1`,
              [
                str(p.full_name),
                str(p.headline),
                str(p.subtitle),
                str(p.intro),
                JSON.stringify(strArray(p.bio_paragraphs)),
                str(p.current_title),
                str(p.current_organization),
                str(p.current_period),
                str(p.email),
                str(p.phone),
                str(p.location),
                str(p.github_url),
                str(p.linkedin_url),
                str(p.twitter_url),
                str(p.youtube_ict_url),
                str(p.youtube_ministry_url),
                str(p.whatsapp_channel_url),
                str(p.profile_image_url),
                str(p.hero_image_url),
                str(p.cv_file_url),
                str(p.footer_about)
              ]
            );
          }
          if (backup.appearance && typeof backup.appearance === "object") {
            await client.query(
              `INSERT INTO site_settings (key, value, updated_at)
               VALUES ('appearance', $1::jsonb, NOW())
               ON CONFLICT (key) DO UPDATE SET value = EXCLUDED.value, updated_at = NOW()`,
              [JSON.stringify(backup.appearance)]
            );
          }
          if (Array.isArray(backup.pages)) {
            for (const pg of backup.pages) {
              const slug = str(pg.slug);
              if (!slug) continue;
              await client.query(
                `UPDATE page_settings SET
                  title=$1, nav_label=$2, meta_description=$3, hero_title=$4,
                  hero_subtitle=$5, background_image=$6, overlay_opacity=$7,
                  is_visible=$8, sort_order=$9, updated_at=NOW()
                 WHERE slug=$10`,
                [
                  str(pg.title),
                  str(pg.nav_label),
                  str(pg.meta_description),
                  str(pg.hero_title),
                  str(pg.hero_subtitle),
                  str(pg.background_image),
                  num(pg.overlay_opacity, 0.65),
                  bool(pg.is_visible, true),
                  num(pg.sort_order, 1),
                  slug
                ]
              );
            }
          }
          await client.query("COMMIT");
          await logAdminAudit(admin.username, "BACKUP_RESTORE", "database", "settings", "Restored profile, appearance, and page settings from JSON backup");
        } catch (err) {
          await client.query("ROLLBACK");
          throw err;
        } finally {
          client.release();
        }
        break;
      }
      default:
        sendJson(res, 400, { error: `Unsupported CMS entity: ${entity}` });
        return;
    }
    const [stats, collections, extraRes] = await Promise.all([
      getAdminOverviewStats(),
      getAllAdminCollections(),
      db.query(
        "SELECT key, value FROM site_settings WHERE key IN ('appearance_draft', 'appearance_previous')"
      )
    ]);
    const draftRow = extraRes.rows.find((r) => r.key === "appearance_draft");
    const prevRow = extraRes.rows.find((r) => r.key === "appearance_previous");
    sendJson(res, 200, {
      ok: true,
      stats,
      collections,
      appearanceDraft: draftRow?.value ?? null,
      hasPreviousAppearance: Boolean(prevRow?.value)
    });
  } catch (error) {
    console.error("Admin CMS API error:", error);
    sendJson(res, 500, { error: "Database operation failed." });
  }
}
var ALLOWED_MIME_EXTENSIONS = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "application/pdf": ".pdf",
  "video/mp4": ".mp4",
  "video/webm": ".webm"
};
async function handleAdminUpload(req, res) {
  setCorsHeaders(req, res);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }
  try {
    const admin = await authenticateAdminRequest(req);
    if (!admin) {
      sendJson(res, 401, { error: "Authentication required." });
      return;
    }
    if (!verifyCsrfHeader(req, admin)) {
      sendJson(res, 403, { error: "Invalid CSRF token." });
      return;
    }
    const body = await readJsonBody(req, 12 * 1024 * 1024);
    const title = str(body.title, "Uploaded Asset");
    const category = str(body.category, "Image");
    const mimeType = str(body.mimeType);
    const base64Data = str(body.base64Data);
    const ext = ALLOWED_MIME_EXTENSIONS[mimeType];
    if (!ext) {
      sendJson(res, 400, {
        error: "Unsupported file type. Allowed: JPG, PNG, WEBP, PDF, MP4, WEBM."
      });
      return;
    }
    const cleanBase64 = base64Data.replace(/^data:[^;]+;base64,/, "");
    const buffer = Buffer.from(cleanBase64, "base64");
    if (buffer.length === 0 || buffer.length > 8 * 1024 * 1024) {
      sendJson(res, 400, { error: "File must be between 1 byte and 8 MB." });
      return;
    }
    const safeBase = title.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 40) || "upload";
    const fileName = `${Date.now()}-${safeBase}${ext}`;
    let fileUrl = `data:${mimeType};base64,${cleanBase64}`;
    if (!process.env.VERCEL) {
      try {
        const uploadsDir = import_path.default.join(process.cwd(), "frontend", "assets", "uploads");
        import_fs.default.mkdirSync(uploadsDir, { recursive: true });
        import_fs.default.writeFileSync(import_path.default.join(uploadsDir, fileName), buffer);
        fileUrl = `assets/uploads/${fileName}`;
      } catch {
      }
    }
    const caption = str(body.caption);
    const album = str(body.album, category === "Gallery" ? "General" : "General");
    const sortOrder = num(body.sort_order, 0);
    const isFeatured = bool(body.is_featured, false);
    const isPublished = bool(body.is_published, true);
    const db = getPool();
    const ins = await db.query(
      `INSERT INTO media_items (title, category, mime_type, file_url, caption, album, sort_order, is_featured, is_published, size_bytes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING id, file_url, created_at`,
      [title, category, mimeType, fileUrl, caption, album, sortOrder, isFeatured, isPublished, buffer.length]
    );
    await logAdminAudit(admin.username, "UPLOAD", "media", ins.rows[0].id, `${title} (${mimeType})`);
    sendJson(res, 201, { ok: true, media: ins.rows[0] });
  } catch (error) {
    console.error("Admin upload error:", error);
    sendJson(res, 500, { error: "Failed to upload media asset." });
  }
}

// src/backend/aiHandler.ts
var AI_RATE_WINDOW_MS = 10 * 60 * 1e3;
var MAX_AI_REQUESTS_PER_WINDOW = 20;
var aiRateMap = /* @__PURE__ */ new Map();
var cachedContextText = "";
var cachedContextAt = 0;
function getClientIp2(req) {
  const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return fwd || req.socket?.remoteAddress || "unknown";
}
function isAiRateLimited(ip) {
  const now = Date.now();
  const list = (aiRateMap.get(ip) || []).filter((ts) => now - ts < AI_RATE_WINDOW_MS);
  if (list.length >= MAX_AI_REQUESTS_PER_WINDOW) {
    aiRateMap.set(ip, list);
    return true;
  }
  list.push(now);
  aiRateMap.set(ip, list);
  return false;
}
function getActiveAiProvider() {
  if (process.env.OPENROUTER_API_KEY?.trim()) return "openrouter";
  if (process.env.GEMINI_API_KEY?.trim()) return "gemini";
  if (process.env.OPENAI_API_KEY?.trim()) return "openai";
  if (process.env.GROQ_API_KEY?.trim()) return "groq";
  return "none";
}
async function buildLivePortfolioSystemContext() {
  if (cachedContextText && Date.now() - cachedContextAt < 6e4) {
    return cachedContextText;
  }
  const [portfolio, cvPayload] = await Promise.all([
    getPublicPortfolioData(),
    getCvData({ useDraft: false })
  ]);
  const { profile } = portfolio;
  const exps = portfolio.experiences.slice(0, 8).map((e) => `- ${e.job_title} at ${e.organization} (${e.start_date} \u2013 ${e.is_current ? "Present" : e.end_date}): ${e.summary}`).join("\n");
  const edus = portfolio.education.slice(0, 10).map((e) => `- ${e.degree_title} at ${e.institution} (${e.period}, ${e.status})`).join("\n");
  const projs = portfolio.projects.slice(0, 10).map((p) => `- ${p.title} [${p.category}]: ${p.description}${p.live_url ? ` (${p.live_url})` : ""}`).join("\n");
  const skillGroups = /* @__PURE__ */ new Map();
  for (const sk of portfolio.skills) {
    const arr = skillGroups.get(sk.category) || [];
    arr.push(sk.name);
    skillGroups.set(sk.category, arr);
  }
  const skillsText = Array.from(skillGroups.entries()).map(([cat, names]) => `- ${cat}: ${names.join(", ")}`).join("\n");
  const pubs = portfolio.publications.slice(0, 8).map((p) => `- ${p.title} (${p.category}): ${p.summary}`).join("\n");
  const hobbies = (cvPayload.cv.hobbies || []).join(", ");
  cachedContextText = [
    "You are the official AI Assistant on Honore Tuyishime's live portfolio website.",
    "You assist visitors with: portfolio questions, CV summaries, EdTech & ICT lesson planning help (e.g. 5Es model lesson drafts), project walkthroughs, and drafting inquiry messages.",
    "STRICT GROUNDING RULES:",
    "- Rely ONLY on the verified live portfolio facts below plus any uploaded document or page context provided by the user.",
    "- NEVER invent statistics, skill percentages, unverified credentials, or private reference phone numbers.",
    "- NEVER claim an email was sent unless the user actually submits the Contact page form.",
    "- You may optionally include clickable action tags using exact format ((BUTTON:Label:page.html)) e.g. ((BUTTON:View Interactive CV:cv.html)) or ((BUTTON:Contact Honore:contact.html)).",
    "",
    `IDENTITY & CONTACT: ${profile.full_name} | ${profile.headline} | Location: ${profile.location} | Email: ${profile.email} | GitHub: ${profile.github_url}`,
    `SUMMARY: ${cvPayload.cv.summaryHtml || profile.intro}`,
    `WORK EXPERIENCE:
${exps}`,
    `EDUCATION & THEOLOGY:
${edus}`,
    `VERIFIED SKILLS BY DOMAIN:
${skillsText}`,
    `SELECTED PROJECTS:
${projs}`,
    `MINISTRY & PUBLICATIONS:
${pubs}`,
    hobbies ? `HOBBIES & INTERESTS: ${hobbies}` : ""
  ].filter(Boolean).join("\n");
  cachedContextAt = Date.now();
  return cachedContextText;
}
async function callGemini(systemPrompt, history) {
  const key = process.env.GEMINI_API_KEY?.trim() || "";
  const models = ["gemini-2.5-flash", "gemini-2.0-flash"];
  const contents = history.map((turn) => ({
    role: turn.role === "user" ? "user" : "model",
    parts: [{ text: turn.content }]
  }));
  let lastErr = new Error("Gemini request failed");
  for (const model of models) {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(key)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: AbortSignal.timeout(15e3),
        body: JSON.stringify({
          system_instruction: { parts: [{ text: systemPrompt }] },
          contents,
          generationConfig: { temperature: 0.45, maxOutputTokens: 900 }
        })
      }
    );
    const data = await res.json().catch(() => ({}));
    if (res.ok) {
      const text = data.candidates?.[0]?.content?.parts?.[0]?.text?.trim();
      if (text) return text;
    }
    lastErr = new Error(data.error?.message || `Gemini HTTP ${res.status}`);
    if (res.status === 401 || res.status === 403) {
      throw lastErr;
    }
  }
  throw lastErr;
}
async function callOpenAiCompatible(endpoint, apiKey, model, systemPrompt, history, extraHeaders = {}) {
  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      ...extraHeaders
    },
    signal: AbortSignal.timeout(18e3),
    body: JSON.stringify({
      model,
      temperature: 0.45,
      max_tokens: 900,
      messages: [{ role: "system", content: systemPrompt }, ...history]
    })
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error?.message || `AI upstream HTTP ${res.status}`);
  }
  const reply = data.choices?.[0]?.message?.content?.trim();
  if (!reply) {
    throw new Error("Empty response received from AI provider.");
  }
  return reply;
}
async function handleAiChat(req, res) {
  setCorsHeaders(req, res);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  const provider = getActiveAiProvider();
  if (req.method === "GET") {
    sendJson(res, 200, {
      ok: true,
      configured: provider !== "none",
      provider
    });
    return;
  }
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }
  const ip = getClientIp2(req);
  if (isAiRateLimited(ip)) {
    sendJson(res, 429, {
      ok: false,
      code: "RATE_LIMITED",
      error: "Too many AI requests from your connection. Please wait a few minutes and try again."
    });
    return;
  }
  let body;
  try {
    body = await readJsonBody(req);
  } catch {
    sendJson(res, 400, { ok: false, code: "INVALID_JSON", error: "Invalid request payload." });
    return;
  }
  const message = str(body.message).slice(0, 2e3);
  if (!message) {
    sendJson(res, 400, {
      ok: false,
      code: "EMPTY_MESSAGE",
      error: "Please enter a question or prompt before sending."
    });
    return;
  }
  if (provider === "none") {
    sendJson(res, 503, {
      ok: false,
      configured: false,
      provider: "none",
      code: "AI_NOT_CONFIGURED",
      error: "Live AI assistant API is not yet configured on the server (set OPENROUTER_API_KEY, GEMINI_API_KEY, OPENAI_API_KEY, or GROQ_API_KEY)."
    });
    return;
  }
  const lang = str(body.lang) === "fr" ? "French" : "English";
  const pageContext = str(body.pageContext).slice(0, 3e3);
  const documentContext = str(body.documentContext).slice(0, 4e3);
  const rawHistory = Array.isArray(body.history) ? body.history : [];
  const cleanHistory = rawHistory.filter((m) => Boolean(m && typeof m === "object")).map((m) => ({
    role: m.role === "assistant" ? "assistant" : "user",
    content: str(m.content).slice(0, 1500)
  })).filter((m) => m.content.length > 0).slice(-9);
  cleanHistory.push({ role: "user", content: message });
  try {
    const baseContext = await buildLivePortfolioSystemContext();
    const fullSystemPrompt = [
      baseContext,
      `Respond clearly and naturally in ${lang}.`,
      pageContext ? `
CURRENT PAGE CONTEXT:
${pageContext}` : "",
      documentContext ? `
VISITOR UPLOADED DOCUMENT EXCERPT:
${documentContext}` : ""
    ].filter(Boolean).join("\n");
    let reply = "";
    if (provider === "openrouter") {
      const orKey = String(process.env.OPENROUTER_API_KEY).trim();
      const preferredModel = process.env.OPENROUTER_MODEL?.trim() || "openai/gpt-4o-mini";
      const candidateModels = Array.from(/* @__PURE__ */ new Set([preferredModel, "openai/gpt-4o-mini", "meta-llama/llama-3.3-70b-instruct"]));
      let lastOrErr;
      for (const model of candidateModels) {
        try {
          reply = await callOpenAiCompatible(
            "https://openrouter.ai/api/v1/chat/completions",
            orKey,
            model,
            fullSystemPrompt,
            cleanHistory,
            {
              "HTTP-Referer": "https://github.com/honore63/tuyishimehonore",
              "X-Title": "Honore Tuyishime Portfolio"
            }
          );
          if (reply) break;
        } catch (orErr) {
          lastOrErr = orErr;
        }
      }
      if (!reply) {
        throw lastOrErr || new Error("OpenRouter request failed.");
      }
    } else if (provider === "gemini") {
      reply = await callGemini(fullSystemPrompt, cleanHistory);
    } else if (provider === "openai") {
      reply = await callOpenAiCompatible(
        "https://api.openai.com/v1/chat/completions",
        String(process.env.OPENAI_API_KEY),
        "gpt-4o-mini",
        fullSystemPrompt,
        cleanHistory
      );
    } else if (provider === "groq") {
      reply = await callOpenAiCompatible(
        "https://api.groq.com/openai/v1/chat/completions",
        String(process.env.GROQ_API_KEY),
        "llama-3.3-70b-versatile",
        fullSystemPrompt,
        cleanHistory
      );
    }
    sendJson(res, 200, {
      ok: true,
      configured: true,
      provider,
      reply
    });
  } catch (err) {
    const isTimeout = err instanceof Error && (err.name === "TimeoutError" || err.name === "AbortError" || /timeout/i.test(err.message));
    const msg = err instanceof Error ? err.message : "AI provider request failed.";
    console.error(`[AI:${provider}] Error:`, msg);
    sendJson(res, isTimeout ? 504 : 502, {
      ok: false,
      configured: true,
      provider,
      code: isTimeout ? "AI_TIMEOUT" : "AI_UPSTREAM_ERROR",
      error: isTimeout ? "The AI service timed out while generating a response. Please retry." : "Unable to reach the live AI provider right now. Please try again shortly."
    });
  }
}

// src/backend/contactHandler.ts
var import_crypto4 = __toESM(require("crypto"));
var CONTACT_RATE_WINDOW_MS = 15 * 60 * 1e3;
var MAX_REQUESTS_PER_WINDOW = 6;
var ipRequests = /* @__PURE__ */ new Map();
var CHALLENGE_SECRET = process.env.CONTACT_CHALLENGE_SECRET || process.env.ADMIN_SESSION_SECRET || process.env.DATABASE_URL || "honore-contact-shield";
function getClientIp3(req) {
  const fwd = String(req.headers["x-forwarded-for"] || "").split(",")[0].trim();
  return fwd || req.socket?.remoteAddress || "unknown";
}
function isRateLimited(ip) {
  const now = Date.now();
  const list = (ipRequests.get(ip) || []).filter((ts) => now - ts < CONTACT_RATE_WINDOW_MS);
  if (list.length >= MAX_REQUESTS_PER_WINDOW) {
    ipRequests.set(ip, list);
    return true;
  }
  list.push(now);
  ipRequests.set(ip, list);
  return false;
}
function signChallengeToken(answer, issuedAt) {
  const payload = `${answer}:${issuedAt}`;
  const sig = import_crypto4.default.createHmac("sha256", CHALLENGE_SECRET).update(payload).digest("base64url");
  return `${payload}:${sig}`;
}
function verifyChallengeToken(token, providedAnswer) {
  const parts = token.split(":");
  if (parts.length !== 3) return false;
  const [ansStr, tsStr, sig] = parts;
  const expectedSig = import_crypto4.default.createHmac("sha256", CHALLENGE_SECRET).update(`${ansStr}:${tsStr}`).digest("base64url");
  if (sig.length !== expectedSig.length) return false;
  if (!import_crypto4.default.timingSafeEqual(Buffer.from(sig), Buffer.from(expectedSig))) return false;
  const age = Date.now() - Number(tsStr);
  if (!Number.isFinite(age) || age < 800 || age > 36e5) return false;
  return Number(providedAnswer.trim()) === Number(ansStr);
}
async function handlePublicContact(req, res) {
  setCorsHeaders(req, res);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method === "GET") {
    const a = import_crypto4.default.randomInt(2, 10);
    const b = import_crypto4.default.randomInt(1, 10);
    const token = signChallengeToken(a + b, Date.now());
    sendJson(res, 200, {
      question: `${a} + ${b} = ?`,
      token
    });
    return;
  }
  if (req.method !== "POST") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }
  try {
    const body = await readJsonBody(req);
    const honeypot = str(body.website).slice(0, 200);
    if (honeypot) {
      sendJson(res, 200, { success: true });
      return;
    }
    const ip = getClientIp3(req);
    if (isRateLimited(ip)) {
      sendJson(res, 429, {
        error: "Too many submissions from your connection. Please wait a few minutes and try again."
      });
      return;
    }
    const challengeToken = str(body.challengeToken).slice(0, 200);
    const challengeAnswer = str(body.challengeAnswer).slice(0, 20);
    if (challengeToken) {
      if (!verifyChallengeToken(challengeToken, challengeAnswer)) {
        sendJson(res, 400, {
          error: "Human verification answer is incorrect or expired. Please refresh the check."
        });
        return;
      }
    }
    const name = str(body.name).slice(0, 120);
    const email = str(body.email).slice(0, 180);
    const organization = str(body.organization).slice(0, 160);
    const subject = str(body.subject, "General Inquiry").slice(0, 160);
    const message = str(body.message).slice(0, 4e3);
    const consent = body.consent === void 0 ? true : bool(body.consent);
    if (name.length < 2) {
      sendJson(res, 400, { error: "Please provide your full name (at least 2 characters)." });
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || /[\r\n]/.test(email)) {
      sendJson(res, 400, { error: "Please provide a valid email address." });
      return;
    }
    if (message.length < 10) {
      sendJson(res, 400, { error: "Please write a message of at least 10 characters." });
      return;
    }
    if (!consent) {
      sendJson(res, 400, {
        error: "Please agree to the privacy consent checkbox before sending."
      });
      return;
    }
    await ensureFullCmsSchema();
    const settings = await getContactSettingsServer();
    if (settings.showContactForm === false) {
      sendJson(res, 403, { error: "Contact form submissions are currently paused by the administrator." });
      return;
    }
    const db = getPool();
    const dupRes = await db.query(
      `SELECT id FROM contacts
       WHERE LOWER(email) = LOWER($1)
         AND message = $2
         AND created_at >= NOW() - INTERVAL '2 minutes'
       LIMIT 1`,
      [email, message]
    );
    if ((dupRes.rows.length ?? 0) > 0) {
      sendJson(res, 409, {
        error: "Duplicate submission detected. Your message was already received."
      });
      return;
    }
    const insertRes = await db.query(
      `INSERT INTO contacts (name, email, organization, subject, message, status, email_delivery_status)
       VALUES ($1, $2, $3, $4, $5, 'unread', 'pending')
       RETURNING id, created_at`,
      [name, email, organization, subject, message]
    );
    const recordId = insertRes.rows[0].id;
    const submittedAt = new Date(insertRes.rows[0].created_at).toUTCString();
    let delivery = {
      delivered: false,
      status: "disabled",
      provider: "none",
      messageId: "",
      error: "Email notifications disabled in CMS settings."
    };
    let confirmationSent = false;
    if (settings.emailNotificationsEnabled !== false) {
      delivery = await sendInquiryNotificationEmail({
        destinationEmail: settings.destinationEmail || "tuyishimehonore63@gmail.com",
        visitorName: name,
        visitorEmail: email,
        organization,
        subject,
        message,
        submittedAt
      });
      if (delivery.delivered && settings.sendConfirmationEmail !== false) {
        const confirmRes = await sendVisitorConfirmationEmail({
          visitorName: name,
          visitorEmail: email,
          subject,
          replyToEmail: settings.destinationEmail || "tuyishimehonore63@gmail.com"
        });
        confirmationSent = confirmRes.delivered;
      }
    }
    await db.query(
      `UPDATE contacts
       SET email_delivery_status = $1,
           email_provider_message_id = $2,
           email_delivery_error = $3
       WHERE id = $4`,
      [delivery.status, delivery.messageId, delivery.error, recordId]
    );
    sendJson(res, 201, {
      success: true,
      stored: true,
      contact: {
        id: recordId,
        name,
        organization,
        subject,
        created_at: insertRes.rows[0].created_at
      },
      emailDelivered: delivery.delivered,
      deliveryStatus: delivery.status,
      confirmationSent
    });
  } catch (err) {
    console.error("Contact handler error:", err);
    sendJson(res, 500, { error: "Failed to process your inquiry. Please try again shortly." });
  }
}

// src/backend/cvHandlers.ts
var VALID_TEMPLATES = /* @__PURE__ */ new Set(["executive", "modern-emerald", "academic-classic"]);
async function handlePublicCv(req, res) {
  setCorsHeaders(req, res);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return;
  }
  if (req.method !== "GET") {
    sendJson(res, 405, { error: "Method not allowed" });
    return;
  }
  try {
    const reqUrl = new URL(req.url || "/api/cv", "http://localhost");
    const wantsDraft = reqUrl.searchParams.get("preview") === "draft";
    let useDraft = false;
    if (wantsDraft) {
      const admin = await authenticateAdminRequest(req);
      useDraft = Boolean(admin);
    }
    const payload = await getCvData({ useDraft, forPdf: false });
    if (!payload.cv.isPublished && !useDraft) {
      sendJson(res, 404, { published: false, error: "CV is currently unpublished." });
      return;
    }
    sendJson(res, 200, payload);
  } catch (err) {
    console.error("Public CV endpoint error:", err);
    sendJson(res, 500, { error: "Failed to load CV data." });
  }
}
async function loadCvDocumentRequest(req, res, defaultPath) {
  setCorsHeaders(req, res);
  if (req.method === "OPTIONS") {
    res.statusCode = 204;
    res.end();
    return null;
  }
  if (req.method !== "GET") {
    sendJson(res, 405, { error: "Method not allowed" });
    return null;
  }
  const reqUrl = new URL(req.url || defaultPath, "http://localhost");
  const wantsDraft = reqUrl.searchParams.get("preview") === "draft";
  const inline = reqUrl.searchParams.get("inline") === "1";
  const fullMode = reqUrl.searchParams.get("mode") === "full";
  const tplParam = reqUrl.searchParams.get("template");
  let useDraft = false;
  if (wantsDraft) {
    const admin = await authenticateAdminRequest(req);
    useDraft = Boolean(admin);
  }
  const payload = await getCvData({ useDraft, forPdf: true, fullMode });
  if (!payload.cv.isPublished && !useDraft) {
    sendJson(res, 404, { error: "CV is currently unpublished." });
    return null;
  }
  if (tplParam && VALID_TEMPLATES.has(tplParam)) {
    payload.cv = { ...payload.cv, pdfTemplate: tplParam };
  }
  const rawName = payload.cv.pdfFilename || "Honore_Tuyishime_Professional_CV.pdf";
  const safeName = rawName.replace(/[^A-Za-z0-9._-]/g, "_").replace(/\.(pdf|docx)$/i, "");
  return { payload, inline, baseFilename: safeName };
}
async function handlePublicCvPdf(req, res) {
  try {
    const ctx = await loadCvDocumentRequest(req, res, "/api/cv/pdf");
    if (!ctx) return;
    const { generateCvPdfBuffer: generateCvPdfBuffer2 } = await Promise.resolve().then(() => (init_cvPdfGenerator(), cvPdfGenerator_exports));
    const pdfBuffer = await generateCvPdfBuffer2(ctx.payload);
    const filename = `${ctx.baseFilename}.pdf`;
    res.statusCode = 200;
    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `${ctx.inline ? "inline" : "attachment"}; filename="${filename}"`
    );
    res.setHeader("Content-Length", String(pdfBuffer.length));
    res.setHeader("Cache-Control", "no-store");
    res.end(pdfBuffer);
  } catch (err) {
    console.error("CV PDF generation error:", err);
    sendJson(res, 500, { error: "Failed to generate PDF document." });
  }
}
async function handlePublicCvWord(req, res) {
  try {
    const ctx = await loadCvDocumentRequest(req, res, "/api/cv/word");
    if (!ctx) return;
    const { generateCvDocxBuffer: generateCvDocxBuffer2 } = await Promise.resolve().then(() => (init_cvWordGenerator(), cvWordGenerator_exports));
    const docxBuffer = await generateCvDocxBuffer2(ctx.payload);
    const filename = `${ctx.baseFilename}.docx`;
    res.statusCode = 200;
    res.setHeader(
      "Content-Type",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    );
    res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
    res.setHeader("Content-Length", String(docxBuffer.length));
    res.setHeader("Cache-Control", "no-store");
    res.end(docxBuffer);
  } catch (err) {
    console.error("CV Word generation error:", err);
    sendJson(res, 500, { error: "Failed to generate Word document." });
  }
}

// src/backend/server.ts
var app = (0, import_express.default)();
var port = Number(process.env.PORT) || 3e3;
var cvData = null;
var candidatePaths = [
  import_path3.default.join(__dirname, "..", "docs", "cv-data.json"),
  import_path3.default.join(__dirname, "..", "cv-data.json")
];
for (const cvPath of candidatePaths) {
  try {
    if (import_fs3.default.existsSync(cvPath)) {
      const cvContent = import_fs3.default.readFileSync(cvPath, "utf8");
      cvData = JSON.parse(cvContent);
      console.log(`CV data loaded successfully from ${cvPath}`);
      break;
    }
  } catch (error) {
    console.warn(`Failed to parse CV data at ${cvPath}:`, error);
  }
}
if (!cvData) {
  console.warn("CV data file not found or invalid. Running without embedded CV context.");
}
var groq = new import_groq_sdk.default({
  apiKey: process.env.GROQ_API_KEY
});
var openai = new import_openai.default({
  apiKey: process.env.OPENAI_API_KEY
});
console.log(`Groq API: ${process.env.GROQ_API_KEY ? "Ready" : "Not configured"}`);
console.log(`OpenAI API: ${process.env.OPENAI_API_KEY ? "Ready" : "Not configured"}`);
var uploadedDocumentText = "";
var conversationHistory = [];
var MAX_HISTORY = 20;
var uploadedDocuments = [];
var userProfile = {
  role: null,
  lastUpdate: Date.now()
};
var upload = (0, import_multer.default)({ storage: import_multer.default.memoryStorage() });
app.use((0, import_cors.default)());
app.use(import_express.default.json());
function detectUserRole(messages) {
  const recentText = messages.slice(-5).map((m) => m.content).join(" ").toLowerCase();
  if (/\b(teach|classroom|student|lesson|course|grading|curriculum)\b/.test(recentText)) {
    return "teacher";
  }
  if (/\b(learn|study|assignment|exam|understand|help me|question)\b/.test(recentText)) {
    return "student";
  }
  if (/\b(collaborat|partner|project|implement|develop|train)\b/.test(recentText)) {
    return "collaborator";
  }
  return null;
}
function getSystemPrompt(_userRole, documentContext) {
  let cvContext = "";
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
function extractRelevantContext(documentText, userMessage) {
  if (!documentText) return "";
  const keywords = userMessage.toLowerCase().split(/\s+/).filter((w) => w.length > 3);
  const lines = documentText.split("\n");
  const relevantLines = lines.filter((line) => {
    const lineLower = line.toLowerCase();
    return keywords.some((keyword) => lineLower.includes(keyword));
  });
  if (relevantLines.length > 0) {
    return relevantLines.slice(0, 10).join("\n").substring(0, 1500);
  }
  return documentText.substring(0, 1e3);
}
function addToHistory(role, content) {
  conversationHistory.push({
    role,
    content,
    timestamp: Date.now()
  });
  if (conversationHistory.length > MAX_HISTORY) {
    conversationHistory = conversationHistory.slice(-MAX_HISTORY);
  }
}
async function getDualAIResponse(messages, systemPrompt) {
  let lastError = null;
  if (process.env.GROQ_API_KEY) {
    try {
      const chatCompletion = await groq.chat.completions.create({
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        model: "llama3-8b-8192",
        temperature: 0.5,
        max_tokens: 500
      });
      const response = chatCompletion.choices[0]?.message?.content;
      if (response) {
        return { response, source: "groq" };
      }
    } catch (error) {
      lastError = error;
      console.warn("Groq API failed:", error);
    }
  }
  if (process.env.OPENAI_API_KEY) {
    try {
      const chatCompletion = await openai.chat.completions.create({
        messages: [{ role: "system", content: systemPrompt }, ...messages],
        model: "gpt-4o-mini",
        temperature: 0.5,
        max_tokens: 500
      });
      const response = chatCompletion.choices[0]?.message?.content;
      if (response) {
        return { response, source: "openai" };
      }
    } catch (error) {
      lastError = error;
      console.warn("OpenAI API failed:", error);
    }
  }
  throw lastError instanceof Error ? lastError : new Error("No AI service available. Please check API keys.");
}
app.post("/chat", async (req, res) => {
  const { message, userRole } = req.body;
  if (!message) {
    return res.status(400).json({ error: "Message is required" });
  }
  try {
    if (userRole) {
      userProfile.role = userRole;
      userProfile.lastUpdate = Date.now();
    }
    addToHistory("user", message);
    const detectedRole = userRole || detectUserRole(conversationHistory);
    if (detectedRole && !userProfile.role) {
      userProfile.role = detectedRole;
    }
    const relevantContext = extractRelevantContext(uploadedDocumentText, message);
    const documentContextNote = relevantContext ? `

[DOCUMENT REFERENCE AVAILABLE]
The user has shared: ${uploadedDocuments.map((d) => d.name).join(", ")}

Relevant sections:
${relevantContext}` : "";
    const systemPrompt = getSystemPrompt(userProfile.role, documentContextNote);
    const chatMessages = conversationHistory.slice(-10).map((msg) => ({
      role: msg.role,
      content: msg.content
    }));
    const { response, source } = await getDualAIResponse(chatMessages, systemPrompt);
    addToHistory("assistant", response);
    return res.json({
      response,
      detectedRole: userProfile.role,
      documentsUsed: uploadedDocuments.length > 0,
      aiSource: source
    });
  } catch (error) {
    console.error("Error calling AI services:", error);
    return res.status(500).json({
      error: "Failed to get response from AI. Please ensure API keys are configured."
    });
  }
});
app.get("/conversation-info", (_req, res) => {
  res.json({
    messageCount: conversationHistory.length,
    userRole: userProfile.role,
    documentsLoaded: uploadedDocuments.length,
    documents: uploadedDocuments.map((d) => ({ name: d.name, uploadedAt: d.uploadedAt }))
  });
});
app.post("/reset-conversation", (_req, res) => {
  conversationHistory = [];
  res.json({ message: "Conversation history cleared. Starting fresh!" });
});
app.post("/upload", upload.single("document"), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ error: "No file uploaded" });
  }
  try {
    const buffer = req.file.buffer;
    const fileName = req.file.originalname;
    const fileType = req.file.mimetype;
    const fileSize = req.file.size;
    let text = "";
    if (fileType === "application/pdf") {
      const data = await (0, import_pdf_parse.default)(buffer);
      text = data.text;
    } else {
      text = buffer.toString("utf8");
    }
    uploadedDocumentText = text.substring(0, 15e3);
    const docMetadata = {
      name: fileName,
      type: fileType,
      size: fileSize,
      uploadedAt: (/* @__PURE__ */ new Date()).toISOString(),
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
    console.error("Upload error:", error);
    return res.status(500).json({ error: "Failed to process document" });
  }
});
app.post("/set-role", (req, res) => {
  const { role } = req.body;
  const validRoles = ["teacher", "student", "collaborator", null];
  if (role === void 0 || !validRoles.includes(role)) {
    return res.status(400).json({ error: "Invalid role. Use: teacher, student, collaborator, or null" });
  }
  userProfile.role = role;
  userProfile.lastUpdate = Date.now();
  const roleLabels = {
    teacher: "Educator/Teacher",
    student: "Student/Learner",
    collaborator: "Collaborator/Partner"
  };
  return res.json({
    message: `Role set to: ${role ? roleLabels[role] : "General visitor"}`,
    role: userProfile.role
  });
});
app.get("/cv-data", (_req, res) => {
  if (cvData) {
    return res.json(cvData);
  }
  return res.status(404).json({ error: "CV data not available" });
});
app.get("/cv-summary", (_req, res) => {
  if (!cvData) {
    return res.status(404).json({ error: "CV data not available" });
  }
  return res.json({
    name: cvData.personalInfo.fullName,
    summary: cvData.summary,
    mission: cvData.mission,
    currentRoles: [
      "Teacher at Rukara Model School (Sept 2024-Present)",
      "ICT Trainer with PISQUARE/Edify (Nov 2025-Present)"
    ],
    education: "Bachelor's in Computer Science & Physics Education (ULK, 2024-Present)",
    keyStrengths: cvData.keyStrengths,
    contact: {
      email: cvData.personalInfo.email,
      phone: cvData.personalInfo.phone
    }
  });
});
app.get("/api/health", async (_req, res) => {
  try {
    const health = await checkDatabaseHealth();
    return res.json({ status: "ok", database: "neon-postgresql", timestamp: health.now });
  } catch (error) {
    console.error("Database health check failed:", error);
    return res.status(500).json({ status: "error", database: "neon-postgresql" });
  }
});
app.all("/api/contact", (req, res) => handlePublicContact(req, res));
app.all("/api/ai", (req, res) => handleAiChat(req, res));
app.get(["/admin", "/admin/login"], (_req, res) => {
  res.sendFile(import_path3.default.join(process.cwd(), "frontend", "admin.html"));
});
app.all("/api/portfolio", (req, res) => handlePublicPortfolio(req, res));
app.all("/api/cv", (req, res) => handlePublicCv(req, res));
app.all("/api/cv/pdf", (req, res) => handlePublicCvPdf(req, res));
app.all("/api/cv/word", (req, res) => handlePublicCvWord(req, res));
app.all("/api/admin/auth", (req, res) => handleAdminAuth(req, res));
app.all("/api/admin/cms", (req, res) => handleAdminCms(req, res));
app.all("/api/admin/upload", (req, res) => handleAdminUpload(req, res));
app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}`);
});
