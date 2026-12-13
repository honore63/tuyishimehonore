"use strict";
(() => {
  // src/admin/cvManager.ts
  var cvUiState = {
    sub: "dashboard",
    previewMode: "desktop",
    workingDraft: null,
    editLangId: null,
    editRefId: null
  };
  function esc(v) {
    return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function normUrl(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (/^(https?:|data:|\/)/i.test(s)) return s;
    return "/" + s.replace(/^(\.\.\/|\.\/)+/, "");
  }
  function cloneCv(c) {
    return {
      ...c,
      personalInfo: c.personalInfo ? { ...c.personalInfo } : {
        fullName: "TUYISHIME Honore",
        dateOfBirth: "28 February 2002",
        gender: "Male",
        nationality: "Rwandan",
        maritalStatus: "Single",
        fatherName: "KWITONDA Gaspard",
        motherName: "MUKANKUNDIYE Philomene",
        phone: "+250 794 795 153",
        email: "tuyishimehonore63@gmail.com",
        residence: "Kigali, Rwanda"
      },
      hobbies: Array.isArray(c.hobbies) ? [...c.hobbies] : [],
      selectedProjectIds: [...c.selectedProjectIds || []],
      sections: (c.sections || []).map((s) => ({ ...s }))
    };
  }
  function buildLiveHtmlPreview(draft, ctx) {
    const { profile, experiences, education, skills, projects, languages, references } = ctx;
    const photo = normUrl(draft.photoUrl || profile.profile_image_url);
    const visibleSections = draft.sections.filter((s) => {
      if (s.id === "references") return draft.showReferencesPublic && references.some((r) => r.is_visible_public);
      return s.visible;
    });
    const parts = [];
    parts.push(`
    <div style="font-family:'Aptos','Calibri','Arial',sans-serif;display:flex;gap:1rem;align-items:center;border-bottom:1px solid rgba(110,231,183,0.22);padding-bottom:1rem;margin-bottom:1rem;flex-wrap:wrap;">
      <div style="width:78px;height:78px;overflow:hidden;border-radius:${draft.photoShape === "circle" ? "50%" : "14px"};border:2px solid #6ee7b7;flex-shrink:0;">
        <img src="${esc(photo)}" alt="${esc(draft.cvTitle)}" style="width:100%;height:100%;object-fit:cover;object-position:${esc(draft.photoPosition)};transform:scale(${draft.photoZoom});" />
      </div>
      <div style="min-width:0;flex:1;">
        <div style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-size:1.2rem;font-weight:700;letter-spacing:0.02em;color:#ffffff;">${esc(draft.cvTitle)}</div>
        <div style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-size:0.82rem;font-weight:600;color:#6ee7b7;margin:0.15rem 0;">${esc(draft.headline)}</div>
        <div style="font-size:0.75rem;color:#cbd5e1;font-style:italic;">"${esc(draft.statement)}"</div>
        <div style="font-size:0.72rem;color:#94a3b8;margin-top:0.3rem;">${esc(profile.email)} &bull; ${esc(profile.phone)} &bull; ${esc(profile.location)}</div>
      </div>
    </div>
  `);
    for (const s of visibleSections) {
      if (s.id === "profile") continue;
      if (s.id === "personal" && draft.personalInfo) {
        const p = draft.personalInfo;
        parts.push(`
        <div style="margin-bottom:0.9rem;">
          <h4 style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-weight:600;margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)}</h4>
          <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:0.25rem 0.8rem;font-size:0.74rem;color:#e2e8f0;">
            <div><span style="color:#94a3b8;">Names:</span> ${esc(p.fullName)}</div>
            <div><span style="color:#94a3b8;">DOB:</span> ${esc(p.dateOfBirth)}</div>
            <div><span style="color:#94a3b8;">Nationality:</span> ${esc(p.nationality)}</div>
            <div><span style="color:#94a3b8;">Marital:</span> ${esc(p.maritalStatus)}</div>
            <div><span style="color:#94a3b8;">Father:</span> ${esc(p.fatherName)}</div>
            <div><span style="color:#94a3b8;">Mother:</span> ${esc(p.motherName)}</div>
          </div>
        </div>
      `);
      }
      if (s.id === "summary") {
        parts.push(`
        <div style="margin-bottom:0.9rem;font-family:'Aptos','Calibri','Arial',sans-serif;">
          <h4 style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-weight:600;margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;letter-spacing:0.02em;">${esc(s.label)}</h4>
          <p style="margin:0;font-size:0.8rem;color:#e2e8f0;line-height:1.6;">${esc(draft.summaryHtml).replace(/\n/g, "<br />")}</p>
        </div>
      `);
      }
      if (s.id === "experience") {
        const exps = experiences.filter((e) => e.is_published).map((e) => {
          const isPisq = e.organization.toLowerCase().includes("pisquare");
          const per = isPisq && draft.confirmPisquareDates ? "November 2025 \u2013 October 2026" : `${e.start_date} \u2013 ${e.is_current ? "Present" : e.end_date}`;
          return `<div style="margin-bottom:0.45rem;font-size:0.78rem;line-height:1.5;"><strong style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-weight:600;color:#fff;">${esc(e.job_title)}</strong> &bull; <span style="color:#6ee7b7;">${esc(e.organization)}</span> <span style="color:#94a3b8;">(${esc(per)})</span></div>`;
        }).join("");
        parts.push(`<div style="margin-bottom:0.9rem;font-family:'Aptos','Calibri','Arial',sans-serif;"><h4 style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-weight:600;margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)} (${experiences.length})</h4>${exps}</div>`);
      }
      if (s.id === "education") {
        const edus = education.filter((e) => e.is_published).map((e) => `<div style="margin-bottom:0.35rem;font-size:0.76rem;"><strong style="color:#fff;">${esc(e.degree_title)}</strong> &mdash; ${esc(e.institution)} <span style="color:#fcd34d;">[${esc(e.status)}]</span></div>`).join("");
        parts.push(`<div style="margin-bottom:0.9rem;"><h4 style="margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)} (${education.length})</h4>${edus}</div>`);
      }
      if (s.id === "skills") {
        const tags = skills.filter((k) => k.is_published).slice(0, 18).map((k) => `<span style="padding:0.15rem 0.45rem;border-radius:999px;background:rgba(16,185,129,0.18);font-size:0.7rem;color:#d1fae5;">${esc(k.name)}${draft.showSkillLevels ? ` ${k.proficiency}%` : ""}</span>`).join(" ");
        parts.push(`<div style="margin-bottom:0.9rem;"><h4 style="margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)}</h4><div style="display:flex;flex-wrap:wrap;gap:0.3rem;">${tags}</div></div>`);
      }
      if (s.id === "languages") {
        const lRows = languages.filter((l) => l.is_published).map((l) => `<span style="font-size:0.76rem;color:#e2e8f0;margin-right:0.8rem;"><strong>${esc(l.language)}:</strong> ${esc(l.speaking)}</span>`).join("");
        parts.push(`<div style="margin-bottom:0.9rem;"><h4 style="margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)}</h4>${lRows}</div>`);
      }
      if (s.id === "projects") {
        const chosen = draft.selectedProjectIds.length ? projects.filter((p) => draft.selectedProjectIds.includes(p.id)) : projects.slice(0, 4);
        parts.push(
          `<div style="margin-bottom:0.9rem;"><h4 style="margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)} (${chosen.length})</h4>${chosen.map((p) => `<div style="font-size:0.76rem;color:#e2e8f0;margin-bottom:0.25rem;">&bull; <strong>${esc(p.title)}</strong> (${esc(p.category)})</div>`).join("")}</div>`
        );
      }
      if (s.id === "hobbies" && Array.isArray(draft.hobbies) && draft.hobbies.length > 0) {
        parts.push(
          `<div style="margin-bottom:0.9rem;"><h4 style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-weight:600;margin:0 0 0.35rem;color:#6ee7b7;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)} (${draft.hobbies.length})</h4><div style="display:flex;flex-wrap:wrap;gap:0.35rem;">${draft.hobbies.map((h) => `<span style="padding:0.15rem 0.5rem;border-radius:999px;background:rgba(247,185,62,0.16);font-size:0.71rem;color:#fde68a;">${esc(h)}</span>`).join("")}</div></div>`
        );
      }
      if (s.id === "references") {
        const pubRefs = references.filter((r) => r.is_visible_public);
        parts.push(
          `<div style="margin-bottom:0.9rem;"><h4 style="margin:0 0 0.35rem;color:#fcd34d;font-size:0.86rem;text-transform:uppercase;">${esc(s.label)} (${pubRefs.length} Public)</h4>${pubRefs.map((r) => `<div style="font-size:0.75rem;color:#e2e8f0;">${esc(r.name)} &mdash; ${esc(r.organization)}</div>`).join("")}</div>`
        );
      }
    }
    const decl = (draft.declarationText || "").trim() || "I, Tuyishime Honore, declare that the information I provided is true and accurate.";
    parts.push(`
    <div style="margin-top:0.8rem;padding-top:0.65rem;border-top:1px solid rgba(247,185,62,0.4);">
      <h4 style="font-family:'Montserrat','Aptos','Arial',sans-serif;font-weight:600;margin:0 0 0.25rem;color:#F7B93E;font-size:0.84rem;text-transform:uppercase;">Declaration</h4>
      <p style="margin:0 0 0.45rem;font-size:0.76rem;color:#f8fafc;">${esc(decl)}</p>
      <div style="display:flex;justify-content:space-between;font-size:0.7rem;color:#94a3b8;"><span>Signature: _______________</span><span>Date: _______________</span></div>
    </div>
  `);
    return parts.join("");
  }
  function renderCvManagerTab(ws, ctx) {
    if (!cvUiState.workingDraft) {
      cvUiState.workingDraft = cloneCv(ctx.cvDraft || ctx.cvPublished);
    }
    const draft = cvUiState.workingDraft;
    const subTabs = [
      ["dashboard", "CV Dashboard"],
      ["identity", "Profile & Photo"],
      ["personal", "Personal & Hobbies"],
      ["summary", "Summary"],
      ["sections", "Section Order & Links"],
      ["languages", "Languages"],
      ["projects", "CV Projects"],
      ["references", "References"],
      ["pdf", "PDF Design & Settings"],
      ["versions", "Versions & Publishing"]
    ];
    const renderLeftPanel = () => {
      switch (cvUiState.sub) {
        case "dashboard":
          return `
          <div class="panel">
            <div class="panel-head">
              <h3>Interactive CV Builder Overview</h3>
              ${draft.isPublished ? '<span class="badge pub">Public CV Live</span>' : '<span class="badge draft">CV Unpublished</span>'}
            </div>
            <p class="adm-muted-note">
              Your Online Interactive CV (<a href="/cv.html" target="_blank" style="color:#6ee7b7;">/cv.html</a>) and Print-Ready A4 PDF (<a href="/api/cv/pdf" target="_blank" style="color:#6ee7b7;">/api/cv/pdf</a>) pull dynamically from these synchronized records.
            </p>
            <div class="stat-grid" style="grid-template-columns:repeat(auto-fit,minmax(130px,1fr));margin-bottom:1rem;">
              <div class="stat-card"><div class="stat-label">Experiences</div><div class="stat-val">${ctx.experiences.filter((x) => x.is_published).length}</div></div>
              <div class="stat-card"><div class="stat-label">Education</div><div class="stat-val">${ctx.education.filter((x) => x.is_published).length}</div></div>
              <div class="stat-card"><div class="stat-label">Certificates</div><div class="stat-val">${ctx.certificates.filter((x) => x.is_published).length}</div></div>
              <div class="stat-card"><div class="stat-label">Languages</div><div class="stat-val">${ctx.languages.length}</div></div>
              <div class="stat-card"><div class="stat-label">References</div><div class="stat-val">${ctx.references.length}</div><div class="stat-sub">${draft.showReferencesPublic ? "Public ON" : "Private/Hidden"}</div></div>
            </div>
            <div class="shortcut-grid">
              <button type="button" class="shortcut-card" data-jump-cms="experiences"><i class="fa-solid fa-briefcase"></i> Edit Employment</button>
              <button type="button" class="shortcut-card" data-jump-cms="education"><i class="fa-solid fa-graduation-cap"></i> Edit Education</button>
              <button type="button" class="shortcut-card" data-jump-cms="skills"><i class="fa-solid fa-code"></i> Edit Technical Skills</button>
              <button type="button" class="shortcut-card" data-jump-cms="certificates"><i class="fa-solid fa-award"></i> Upload Certificates</button>
            </div>
          </div>`;
        case "personal":
          return `
          <div class="panel">
            <div class="panel-head"><h3>Complete Personal Identification &amp; Hobbies</h3></div>
            <p class="adm-muted-note">All fields below are stored in your CV record and automatically rendered in Full Complete CV exports (and optionally on the public CV via privacy toggles).</p>
            <div class="form-grid">
              <div class="field"><label>Full Names</label><input id="cv-pi-name" value="${esc(draft.personalInfo?.fullName)}" /></div>
              <div class="field"><label>Date of Birth</label><input id="cv-pi-dob" value="${esc(draft.personalInfo?.dateOfBirth)}" /></div>
              <div class="field"><label>Gender</label><input id="cv-pi-gender" value="${esc(draft.personalInfo?.gender)}" /></div>
              <div class="field"><label>Nationality</label><input id="cv-pi-nat" value="${esc(draft.personalInfo?.nationality)}" /></div>
              <div class="field"><label>Marital Status</label><input id="cv-pi-mar" value="${esc(draft.personalInfo?.maritalStatus)}" /></div>
              <div class="field"><label>Father's Name</label><input id="cv-pi-father" value="${esc(draft.personalInfo?.fatherName)}" /></div>
              <div class="field"><label>Mother's Name</label><input id="cv-pi-mother" value="${esc(draft.personalInfo?.motherName)}" /></div>
              <div class="field"><label>Telephone</label><input id="cv-pi-tel" value="${esc(draft.personalInfo?.phone)}" /></div>
              <div class="field"><label>Email Address</label><input id="cv-pi-email" value="${esc(draft.personalInfo?.email)}" /></div>
              <div class="field"><label>Place of Residence</label><input id="cv-pi-res" value="${esc(draft.personalInfo?.residence)}" /></div>
              <div class="field full">
                <label>Hobbies &amp; Interests (one per line)</label>
                <textarea id="cv-f-hobbies" rows="6">${esc((draft.hobbies || []).join("\n"))}</textarea>
              </div>
              <div class="field full">
                <label>Mandatory Final Declaration</label>
                <textarea id="cv-f-decl" rows="2">${esc(draft.declarationText || "I, Tuyishime Honore, declare that the information I provided is true and accurate.")}</textarea>
              </div>
            </div>
            <label class="checkbox-row"><input id="cv-f-sens-pub" type="checkbox" ${draft.showSensitivePersonalPublic ? "checked" : ""} /> Show sensitive personal details (DOB, Parents, Marital Status) on public Online CV</label>
          </div>`;
        case "identity":
          return `
          <div class="panel">
            <div class="panel-head"><h3>CV Identity &amp; Photograph Controls</h3></div>
            <div class="form-grid">
              <div class="field full"><label>CV Display Name</label><input id="cv-f-title" value="${esc(draft.cvTitle)}" /></div>
              <div class="field full"><label>Professional Headline</label><input id="cv-f-head" value="${esc(draft.headline)}" /></div>
              <div class="field full"><label>Executive Statement</label><input id="cv-f-stmt" value="${esc(draft.statement)}" /></div>
              <div class="field full">
                <label>Profile Photograph URL</label>
                <div style="display:flex;gap:0.45rem;">
                  <input id="cv-f-photo" value="${esc(draft.photoUrl)}" />
                  <button type="button" id="cv-photo-up" class="btn btn-sm btn-secondary"><i class="fa-solid fa-upload"></i> Upload</button>
                  <button type="button" id="cv-photo-pick" class="btn btn-sm btn-secondary"><i class="fa-solid fa-images"></i> Media</button>
                </div>
              </div>
              <div class="field"><label>Frame Shape</label>
                <select id="cv-f-shape">
                  <option value="rounded" ${draft.photoShape === "rounded" ? "selected" : ""}>Rounded Frame</option>
                  <option value="circle" ${draft.photoShape === "circle" ? "selected" : ""}>Circular Portrait</option>
                </select>
              </div>
              <div class="field"><label>Crop / Position Focal Point</label>
                <select id="cv-f-pos">
                  <option value="50% 20%" ${draft.photoPosition === "50% 20%" ? "selected" : ""}>Top Center (Headshot)</option>
                  <option value="50% 50%" ${draft.photoPosition === "50% 50%" ? "selected" : ""}>Exact Center</option>
                  <option value="50% 0%" ${draft.photoPosition === "50% 0%" ? "selected" : ""}>Top Edge</option>
                </select>
              </div>
              <div class="field full">
                <label>Zoom / Scale (<span id="cv-zoom-val">${draft.photoZoom}x</span>)</label>
                <input id="cv-f-zoom" type="range" min="1" max="1.6" step="0.05" value="${draft.photoZoom}" />
              </div>
            </div>
          </div>`;
        case "summary":
          return `
          <div class="panel">
            <div class="panel-head"><h3>Professional Summary &amp; Timeline Options</h3></div>
            <div class="field">
              <label>Professional Summary (Syncs directly to Online CV &amp; PDF Page 1)</label>
              <textarea id="cv-f-summary" style="min-height:175px;">${esc(draft.summaryHtml)}</textarea>
            </div>
            <div class="field">
              <label class="checkbox-row"><input id="cv-f-pisq" type="checkbox" ${draft.confirmPisquareDates ? "checked" : ""} /> Confirm PISQUARE ICT Trainer dates (November 2025 \u2013 October 2026)</label>
              <label class="checkbox-row"><input id="cv-f-sklvl" type="checkbox" ${draft.showSkillLevels ? "checked" : ""} /> Display Administrator-Defined Skill Proficiency Percentages</label>
            </div>
          </div>`;
        case "sections":
          return `
          <div class="panel">
            <div class="panel-head"><h3>Drag-and-Drop CV Section Order &amp; Visibility</h3></div>
            <p class="adm-muted-note">Drag sections to reorder both the Online Interactive CV and generated A4 PDF.</p>
            <div id="cv-drag-list" class="cv-drag-list">
              ${draft.sections.map(
            (sec, idx) => `
                    <div class="cv-drag-row" draggable="true" data-sec-idx="${idx}" data-sec-id="${esc(sec.id)}">
                      <div style="display:flex;align-items:center;gap:0.6rem;">
                        <i class="fa-solid fa-grip-vertical" style="color:#6ee7b7;"></i>
                        <strong style="color:#f8fafc;">${esc(sec.label)}</strong>
                      </div>
                      <label class="checkbox-row" style="margin:0;font-size:0.8rem;">
                        <input type="checkbox" data-sec-vis="${esc(sec.id)}" ${sec.visible ? "checked" : ""} /> Visible
                      </label>
                    </div>`
          ).join("")}
            </div>
          </div>`;
        case "languages": {
          const editLang = ctx.languages.find((l) => l.id === cvUiState.editLangId);
          return `
          <div class="panel">
            <div class="panel-head"><h3>${editLang ? `Edit Language: ${esc(editLang.language)}` : "Add Language"}</h3></div>
            <div class="form-grid">
              <div class="field"><label>Language *</label><input id="cvl-name" value="${esc(editLang?.language)}" placeholder="French" /></div>
              <div class="field"><label>Speaking</label><input id="cvl-spk" value="${esc(editLang?.speaking || "Excellent")}" /></div>
              <div class="field"><label>Listening</label><input id="cvl-lst" value="${esc(editLang?.listening || "Excellent")}" /></div>
              <div class="field"><label>Reading</label><input id="cvl-rd" value="${esc(editLang?.reading || "Excellent")}" /></div>
              <div class="field"><label>Writing</label><input id="cvl-wr" value="${esc(editLang?.writing || "Excellent")}" /></div>
              <div class="field"><label>Order</label><input id="cvl-ord" type="number" value="${editLang?.sort_order ?? 3}" /></div>
            </div>
            <button id="cvl-save" type="button" class="btn btn-sm"><i class="fa-solid fa-check"></i> ${editLang ? "Update" : "Add"} Language</button>
          </div>
          <div class="panel">
            <div class="panel-head"><h3>Configured Languages (${ctx.languages.length})</h3></div>
            <div class="table-wrap"><table><thead><tr><th>Language</th><th>S / L / R / W</th><th>Actions</th></tr></thead><tbody>
              ${ctx.languages.map(
            (l) => `<tr>
                    <td><strong>${esc(l.language)}</strong></td>
                    <td>${esc(l.speaking)} / ${esc(l.listening)} / ${esc(l.reading)} / ${esc(l.writing)}</td>
                    <td>
                      <button type="button" class="btn btn-sm btn-secondary" data-cvl-edit="${l.id}">Edit</button>
                      <button type="button" class="btn btn-sm btn-danger" data-cvl-del="${l.id}">Delete</button>
                    </td>
                  </tr>`
          ).join("")}
            </tbody></table></div>
          </div>`;
        }
        case "projects":
          return `
          <div class="panel">
            <div class="panel-head"><h3>Select Projects Displayed on CV &amp; PDF</h3></div>
            <p class="adm-muted-note">Check which published portfolio projects should be highlighted inside your Interactive CV and A4 PDF.</p>
            <div style="display:grid;gap:0.55rem;">
              ${ctx.projects.filter((p) => p.is_published).map((p) => {
            const checked = draft.selectedProjectIds.includes(p.id);
            return `<label class="cv-drag-row" style="cursor:pointer;">
                    <span><strong style="color:#f8fafc;">${esc(p.title)}</strong> <span class="adm-muted-note" style="margin:0;">(${esc(p.category)})</span></span>
                    <input type="checkbox" data-cv-proj="${p.id}" ${checked ? "checked" : ""} style="width:auto;" />
                  </label>`;
          }).join("")}
            </div>
          </div>`;
        case "references": {
          const editRef = ctx.references.find((r) => r.id === cvUiState.editRefId);
          return `
          <div class="panel">
            <div class="panel-head"><h3>Private References Privacy Controls</h3></div>
            <label class="checkbox-row"><input id="cv-f-ref-pub" type="checkbox" ${draft.showReferencesPublic ? "checked" : ""} /> Show approved references on Online Interactive CV (Off by default for privacy)</label>
            <label class="checkbox-row"><input id="cv-f-ref-cont" type="checkbox" ${draft.showReferenceContactsPublic ? "checked" : ""} /> Show reference telephone &amp; email on public Online CV (Keep off to mask phones publicly)</label>
            <label class="checkbox-row"><input id="cv-f-ref-pdf" type="checkbox" ${draft.includeReferencesInPdf ? "checked" : ""} /> Include approved references in downloadable Standard A4 PDF</label>
          </div>
          <div class="panel">
            <div class="panel-head"><h3>${editRef ? `Edit Reference: ${esc(editRef.name)}` : "Add Professional Reference"}</h3></div>
            <div class="form-grid">
              <div class="field"><label>Full Name *</label><input id="cvr-name" value="${esc(editRef?.name)}" /></div>
              <div class="field"><label>Position *</label><input id="cvr-pos" value="${esc(editRef?.position)}" /></div>
              <div class="field"><label>Organization *</label><input id="cvr-org" value="${esc(editRef?.organization)}" /></div>
              <div class="field"><label>Phone</label><input id="cvr-ph" value="${esc(editRef?.phone)}" /></div>
              <div class="field"><label>Email (optional)</label><input id="cvr-em" value="${esc(editRef?.email)}" /></div>
              <div class="field"><label>Sort Order</label><input id="cvr-ord" type="number" value="${editRef?.sort_order ?? 6}" /></div>
            </div>
            <button id="cvr-save" type="button" class="btn btn-sm"><i class="fa-solid fa-check"></i> ${editRef ? "Update" : "Add"} Reference</button>
          </div>
          <div class="panel">
            <div class="panel-head"><h3>Stored References (${ctx.references.length})</h3></div>
            <div class="table-wrap"><table><thead><tr><th>Name &amp; Org</th><th>Visibility</th><th>Actions</th></tr></thead><tbody>
              ${ctx.references.map(
            (r) => `<tr>
                    <td><strong>${esc(r.name)}</strong><br /><span class="adm-muted-note">${esc(r.position)} &bull; ${esc(r.organization)} &bull; ${esc(r.phone)}</span></td>
                    <td>
                      <button type="button" class="btn btn-sm ${r.is_visible_public ? "" : "btn-secondary"}" data-cvr-pub="${r.id}">${r.is_visible_public ? "Public ON" : "Public Hidden"}</button>
                      <button type="button" class="btn btn-sm ${r.include_in_pdf ? "" : "btn-secondary"}" data-cvr-pdf="${r.id}">${r.include_in_pdf ? "PDF ON" : "PDF Hidden"}</button>
                    </td>
                    <td>
                      <button type="button" class="btn btn-sm btn-secondary" data-cvr-edit="${r.id}">Edit</button>
                      <button type="button" class="btn btn-sm btn-danger" data-cvr-del="${r.id}">Delete</button>
                    </td>
                  </tr>`
          ).join("")}
            </tbody></table></div>
          </div>`;
        }
        case "pdf":
          return `
          <div class="panel">
            <div class="panel-head"><h3>A4 PDF Generator Template &amp; Filename</h3></div>
            <div class="form-grid">
              <div class="field full">
                <label>PDF Design Template</label>
                <select id="cv-f-tpl">
                  <option value="executive" ${draft.pdfTemplate === "executive" ? "selected" : ""}>Navy &amp; Gold Executive (Reference Design)</option>
                  <option value="modern-emerald" ${draft.pdfTemplate === "modern-emerald" ? "selected" : ""}>Emerald &amp; Slate Executive</option>
                  <option value="academic-classic" ${draft.pdfTemplate === "academic-classic" ? "selected" : ""}>Royal Indigo &amp; Gold</option>
                </select>
              </div>
              <div class="field full">
                <label>Download PDF Filename</label>
                <input id="cv-f-fname" value="${esc(draft.pdfFilename)}" />
              </div>
            </div>
          </div>`;
        case "versions":
          return `
          <div class="panel">
            <div class="panel-head"><h3>CV Publishing Status &amp; Version History</h3></div>
            <label class="checkbox-row" style="margin-bottom:1rem;">
              <input id="cv-f-published" type="checkbox" ${draft.isPublished ? "checked" : ""} /> Online Interactive CV &amp; PDF Publicly Accessible (/cv.html)
            </label>
            <div class="table-wrap"><table><thead><tr><th>Version Label</th><th>Date</th><th>Author</th><th>Restore</th></tr></thead><tbody>
              ${ctx.versions.map(
            (v) => `<tr>
                    <td><strong>${esc(v.version_label)}</strong> <span class="badge pub">${esc(v.status)}</span></td>
                    <td>${esc(new Date(v.created_at).toLocaleString())}</td>
                    <td>${esc(v.created_by)}</td>
                    <td><button type="button" class="btn btn-sm btn-secondary" data-cv-restore="${v.id}">Restore Version</button></td>
                  </tr>`
          ).join("")}
            </tbody></table></div>
          </div>`;
      }
    };
    const renderRightPreview = () => {
      if (cvUiState.previewMode === "pdf") {
        return `<iframe src="/api/cv/pdf?inline=1&preview=draft&template=${encodeURIComponent(draft.pdfTemplate)}&ts=${Date.now()}" style="width:100%;height:70vh;border:1px solid rgba(110,231,183,0.3);border-radius:12px;background:#fff;" title="A4 PDF Live Preview"></iframe>`;
      }
      return `<div id="cv-live-paper" class="cv-live-paper ${cvUiState.previewMode === "mobile" ? "mobile-frame" : ""}">${buildLiveHtmlPreview(draft, ctx)}</div>`;
    };
    ws.innerHTML = `
    <div class="panel" style="padding:1rem 1.2rem;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:0.75rem;">
        <div>
          <strong style="font-size:1.05rem;color:#fff;"><i class="fa-solid fa-file-contract" style="color:#6ee7b7;"></i> CV MANAGEMENT STUDIO</strong>
          <span class="badge ${ctx.cvDraft ? "draft" : "pub"}" style="margin-left:0.5rem;">${ctx.cvDraft ? "Unsaved Server Draft" : "Live Synced"}</span>
        </div>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button id="cv-save-draft-btn" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-floppy-disk"></i> Save Draft</button>
          ${ctx.cvDraft ? '<button id="cv-discard-draft-btn" type="button" class="btn btn-sm btn-secondary">Discard Draft</button>' : ""}
          <button id="cv-toolbar-preview-pdf" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-eye"></i> Preview CV PDF</button>
          <button id="cv-publish-btn" type="button" class="btn btn-sm"><i class="fa-solid fa-rocket"></i> Publish CV Version</button>
          <a id="cv-toolbar-dl-pdf" href="/api/cv/pdf?preview=draft&template=${encodeURIComponent(draft.pdfTemplate)}" download="${esc(draft.pdfFilename)}" class="btn btn-sm btn-secondary"><i class="fa-solid fa-download"></i> Standard PDF</a>
          <a id="cv-toolbar-dl-full" href="/api/cv/pdf?preview=draft&mode=full&template=${encodeURIComponent(draft.pdfTemplate)}" download="Honore_Tuyishime_Full_CV.pdf" class="btn btn-sm btn-secondary"><i class="fa-solid fa-file-arrow-down"></i> Full CV PDF</a>
          <a href="/cv.html?preview=draft" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">Open CV Tab</a>
        </div>
      </div>
    </div>

    <div class="cv-admin-subtabs">
      ${subTabs.map(
      ([k, label]) => `<button type="button" class="btn btn-sm ${cvUiState.sub === k ? "" : "btn-secondary"}" data-cv-sub="${k}">${esc(label)}</button>`
    ).join("")}
    </div>

    <div class="cv-split-shell">
      <div class="cv-editor-col">${renderLeftPanel()}</div>
      <div class="cv-preview-col">
        <div class="panel cv-preview-sticky">
          <div class="panel-head">
            <h3>Real-Time Live CV Preview</h3>
            <div style="display:flex;gap:0.35rem;">
              <button type="button" class="btn btn-sm ${cvUiState.previewMode === "desktop" ? "" : "btn-secondary"}" data-cv-pmode="desktop"><i class="fa-solid fa-desktop"></i> Desktop</button>
              <button type="button" class="btn btn-sm ${cvUiState.previewMode === "mobile" ? "" : "btn-secondary"}" data-cv-pmode="mobile"><i class="fa-solid fa-mobile-screen"></i> Mobile</button>
              <button type="button" class="btn btn-sm ${cvUiState.previewMode === "pdf" ? "" : "btn-secondary"}" data-cv-pmode="pdf"><i class="fa-solid fa-file-pdf"></i> A4 PDF</button>
            </div>
          </div>
          <div id="cv-preview-mount">${renderRightPreview()}</div>
        </div>
      </div>
    </div>
  `;
    const syncPreview = () => {
      if (cvUiState.previewMode !== "pdf") {
        const mount = document.getElementById("cv-live-paper");
        if (mount) mount.innerHTML = buildLiveHtmlPreview(draft, ctx);
      }
    };
    ws.querySelectorAll("[data-cv-sub]").forEach(
      (b) => b.addEventListener("click", () => {
        cvUiState.sub = b.dataset.cvSub;
        renderCvManagerTab(ws, ctx);
      })
    );
    ws.querySelectorAll("[data-cv-pmode]").forEach(
      (b) => b.addEventListener("click", () => {
        cvUiState.previewMode = b.dataset.cvPmode;
        const mount = document.getElementById("cv-preview-mount");
        if (mount) mount.innerHTML = renderRightPreview();
        ws.querySelectorAll("[data-cv-pmode]").forEach((x) => {
          x.classList.toggle("btn-secondary", x !== b);
        });
      })
    );
    document.getElementById("cv-toolbar-preview-pdf")?.addEventListener("click", async () => {
      await ctx.onMutate("cv_config", "save_draft", draft, "Rendering live A4 PDF preview...");
      cvUiState.previewMode = "pdf";
      renderCvManagerTab(ws, ctx);
    });
    ws.querySelectorAll("[data-jump-cms]").forEach(
      (b) => b.addEventListener("click", () => {
        const target = b.dataset.jumpCms;
        ctx.onJumpTab(target);
      })
    );
    const bindInput = (id, apply) => {
      document.getElementById(id)?.addEventListener("input", (e) => {
        apply(e.target.value);
        syncPreview();
      });
    };
    bindInput("cv-f-title", (v) => draft.cvTitle = v);
    bindInput("cv-f-head", (v) => draft.headline = v);
    bindInput("cv-f-stmt", (v) => draft.statement = v);
    bindInput("cv-f-photo", (v) => draft.photoUrl = v);
    bindInput("cv-f-summary", (v) => draft.summaryHtml = v);
    bindInput("cv-f-fname", (v) => draft.pdfFilename = v);
    bindInput("cv-pi-name", (v) => draft.personalInfo.fullName = v);
    bindInput("cv-pi-dob", (v) => draft.personalInfo.dateOfBirth = v);
    bindInput("cv-pi-gender", (v) => draft.personalInfo.gender = v);
    bindInput("cv-pi-nat", (v) => draft.personalInfo.nationality = v);
    bindInput("cv-pi-mar", (v) => draft.personalInfo.maritalStatus = v);
    bindInput("cv-pi-father", (v) => draft.personalInfo.fatherName = v);
    bindInput("cv-pi-mother", (v) => draft.personalInfo.motherName = v);
    bindInput("cv-pi-tel", (v) => draft.personalInfo.phone = v);
    bindInput("cv-pi-email", (v) => draft.personalInfo.email = v);
    bindInput("cv-pi-res", (v) => draft.personalInfo.residence = v);
    bindInput("cv-f-hobbies", (v) => {
      draft.hobbies = v.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
    });
    bindInput("cv-f-decl", (v) => draft.declarationText = v);
    document.getElementById("cv-f-shape")?.addEventListener("change", (e) => {
      draft.photoShape = e.target.value === "circle" ? "circle" : "rounded";
      syncPreview();
    });
    document.getElementById("cv-f-pos")?.addEventListener("change", (e) => {
      draft.photoPosition = e.target.value;
      syncPreview();
    });
    document.getElementById("cv-f-zoom")?.addEventListener("input", (e) => {
      draft.photoZoom = Number(e.target.value || 1);
      const zEl = document.getElementById("cv-zoom-val");
      if (zEl) zEl.textContent = `${draft.photoZoom}x`;
      syncPreview();
    });
    document.getElementById("cv-f-tpl")?.addEventListener("change", (e) => {
      draft.pdfTemplate = e.target.value;
    });
    document.getElementById("cv-f-pisq")?.addEventListener("change", (e) => {
      draft.confirmPisquareDates = e.target.checked;
      syncPreview();
    });
    document.getElementById("cv-f-sklvl")?.addEventListener("change", (e) => {
      draft.showSkillLevels = e.target.checked;
      syncPreview();
    });
    document.getElementById("cv-f-ref-pub")?.addEventListener("change", (e) => {
      draft.showReferencesPublic = e.target.checked;
      syncPreview();
    });
    document.getElementById("cv-f-ref-cont")?.addEventListener("change", (e) => {
      draft.showReferenceContactsPublic = e.target.checked;
    });
    document.getElementById("cv-f-sens-pub")?.addEventListener("change", (e) => {
      draft.showSensitivePersonalPublic = e.target.checked;
    });
    document.getElementById("cv-f-ref-pdf")?.addEventListener("change", (e) => {
      draft.includeReferencesInPdf = e.target.checked;
    });
    document.getElementById("cv-f-published")?.addEventListener("change", (e) => {
      draft.isPublished = e.target.checked;
    });
    document.getElementById("cv-photo-up")?.addEventListener(
      "click",
      () => ctx.onUploadSingle("cv-f-photo", "Profile", (url) => {
        draft.photoUrl = url;
        syncPreview();
      })
    );
    document.getElementById("cv-photo-pick")?.addEventListener(
      "click",
      () => ctx.onPickMedia((url) => {
        draft.photoUrl = url;
        const inp = document.getElementById("cv-f-photo");
        if (inp) inp.value = url;
        syncPreview();
      })
    );
    let dragIndex = null;
    ws.querySelectorAll(".cv-drag-row[data-sec-idx]").forEach((row) => {
      row.addEventListener("dragstart", () => {
        dragIndex = Number(row.dataset.secIdx);
        row.classList.add("dragging");
      });
      row.addEventListener("dragend", () => row.classList.remove("dragging"));
      row.addEventListener("dragover", (e) => e.preventDefault());
      row.addEventListener("drop", (e) => {
        e.preventDefault();
        const targetIdx = Number(row.dataset.secIdx);
        if (dragIndex === null || dragIndex === targetIdx) return;
        const [moved] = draft.sections.splice(dragIndex, 1);
        draft.sections.splice(targetIdx, 0, moved);
        dragIndex = null;
        renderCvManagerTab(ws, ctx);
      });
    });
    ws.querySelectorAll("[data-sec-vis]").forEach(
      (chk) => chk.addEventListener("change", () => {
        const sec = draft.sections.find((s) => s.id === chk.dataset.secVis);
        if (sec) sec.visible = chk.checked;
        syncPreview();
      })
    );
    ws.querySelectorAll("[data-cv-proj]").forEach(
      (chk) => chk.addEventListener("change", () => {
        const pid = Number(chk.dataset.cvProj);
        if (chk.checked && !draft.selectedProjectIds.includes(pid)) draft.selectedProjectIds.push(pid);
        if (!chk.checked) draft.selectedProjectIds = draft.selectedProjectIds.filter((id) => id !== pid);
        syncPreview();
      })
    );
    document.getElementById("cv-save-draft-btn")?.addEventListener(
      "click",
      () => ctx.onMutate("cv_config", "save_draft", draft, "CV Draft saved (hidden from public site).")
    );
    document.getElementById("cv-discard-draft-btn")?.addEventListener("click", async () => {
      const ok = await ctx.onMutate("cv_config", "discard_draft", {}, "CV draft discarded.");
      if (ok) cvUiState.workingDraft = null;
    });
    document.getElementById("cv-publish-btn")?.addEventListener("click", async () => {
      const ok = await ctx.onMutate(
        "cv_config",
        "publish",
        draft,
        draft.isPublished ? "CV Version Published! Both web CV & PDF updated." : "CV saved in Unpublished state."
      );
      if (ok) cvUiState.workingDraft = null;
    });
    ws.querySelectorAll("[data-cv-restore]").forEach(
      (b) => b.addEventListener("click", async () => {
        if (!window.confirm("Restore this historical CV snapshot?")) return;
        const ok = await ctx.onMutate("cv_config", "restore_version", { versionId: Number(b.dataset.cvRestore) }, "CV version restored cleanly.");
        if (ok) cvUiState.workingDraft = null;
      })
    );
    document.getElementById("cvl-save")?.addEventListener("click", async () => {
      const v = (id) => document.getElementById(id).value;
      const ok = await ctx.onMutate(
        "cv_language",
        "upsert",
        {
          id: cvUiState.editLangId || void 0,
          language: v("cvl-name"),
          speaking: v("cvl-spk"),
          listening: v("cvl-lst"),
          reading: v("cvl-rd"),
          writing: v("cvl-wr"),
          sort_order: Number(v("cvl-ord") || 1),
          is_published: true
        },
        "Language saved!"
      );
      if (ok) cvUiState.editLangId = null;
    });
    ws.querySelectorAll("[data-cvl-edit]").forEach(
      (b) => b.addEventListener("click", () => {
        cvUiState.editLangId = Number(b.dataset.cvlEdit);
        renderCvManagerTab(ws, ctx);
      })
    );
    ws.querySelectorAll("[data-cvl-del]").forEach(
      (b) => b.addEventListener("click", () => {
        if (window.confirm("Delete this language entry?")) {
          void ctx.onMutate("cv_language", "delete", { id: Number(b.dataset.cvlDel) }, "Language deleted.");
        }
      })
    );
    document.getElementById("cvr-save")?.addEventListener("click", async () => {
      const v = (id) => document.getElementById(id).value;
      const ok = await ctx.onMutate(
        "cv_reference",
        "upsert",
        {
          id: cvUiState.editRefId || void 0,
          name: v("cvr-name"),
          position: v("cvr-pos"),
          organization: v("cvr-org"),
          phone: v("cvr-ph"),
          email: v("cvr-em"),
          sort_order: Number(v("cvr-ord") || 1),
          is_visible_public: false,
          include_in_pdf: false
        },
        "Reference saved (hidden by default until toggled ON)."
      );
      if (ok) cvUiState.editRefId = null;
    });
    ws.querySelectorAll("[data-cvr-pub]").forEach(
      (b) => b.addEventListener(
        "click",
        () => ctx.onMutate("cv_reference", "toggle_public", { id: Number(b.dataset.cvrPub) }, "Public visibility toggled.")
      )
    );
    ws.querySelectorAll("[data-cvr-pdf]").forEach(
      (b) => b.addEventListener(
        "click",
        () => ctx.onMutate("cv_reference", "toggle_pdf", { id: Number(b.dataset.cvrPdf) }, "PDF inclusion toggled.")
      )
    );
    ws.querySelectorAll("[data-cvr-edit]").forEach(
      (b) => b.addEventListener("click", () => {
        cvUiState.editRefId = Number(b.dataset.cvrEdit);
        renderCvManagerTab(ws, ctx);
      })
    );
    ws.querySelectorAll("[data-cvr-del]").forEach(
      (b) => b.addEventListener("click", () => {
        if (window.confirm("Delete this reference permanently?")) {
          void ctx.onMutate("cv_reference", "delete", { id: Number(b.dataset.cvrDel) }, "Reference deleted.");
        }
      })
    );
  }

  // src/admin/admin.ts
  var PAGE_SIZE = 12;
  var TAB_TITLES = {
    overview: { title: "Dashboard Overview", sub: "CMS / Live Neon Metrics" },
    cv: { title: "CV Management & PDF Builder", sub: "Split-Screen Studio" },
    profile: { title: "Profile, Hero, Bio & Footer", sub: "Homepage & About" },
    experiences: { title: "Experience Management", sub: "Career Timeline" },
    education: { title: "Education & Training", sub: "Academic Journey" },
    skills: { title: "Skills & Competencies", sub: "Skill Meters" },
    projects: { title: "Projects Portfolio", sub: "Software & Innovations" },
    gallery: { title: "Photography Gallery", sub: "Albums & Showcase" },
    certificates: { title: "Certificates & Credentials", sub: "Awards & Docs" },
    publications: { title: "Publications & Articles", sub: "Ministry & Research" },
    media: { title: "Media Library", sub: "All Uploaded Assets" },
    appearance: { title: "Pages, Theme & Appearance", sub: "Navigation, Backgrounds & Preview" },
    inbox: { title: "Contact Inbox & Settings", sub: "Visitor Inquiries" },
    security: { title: "Security, Audit & Backup", sub: "Account & JSON Recovery" }
  };
  var state = {
    admin: null,
    csrfToken: "",
    tab: "overview",
    search: "",
    stats: null,
    collections: null,
    appearanceDraft: null,
    hasPreviousAppearance: false,
    smtpConfigured: false,
    emailProvider: "none",
    editId: {},
    projectScreenshotsDraft: [],
    mediaFilter: "all",
    inboxFilter: "all",
    inboxDateFilter: "all",
    inboxSubjectFilter: "all",
    auditSearch: "",
    pageOffset: {}
  };
  function esc2(value) {
    return String(value ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function normalizeAssetUrl(raw) {
    const url = String(raw || "").trim();
    if (!url) return "";
    if (/^(https?:|data:|\/)/i.test(url)) return url;
    return "/" + url.replace(/^(\.\.\/|\.\/)+/, "");
  }
  function formatDate(raw) {
    if (!raw) return "\u2014";
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return String(raw).slice(0, 16);
    return d.toLocaleString(void 0, { dateStyle: "medium", timeStyle: "short" });
  }
  function showToast(msg, isError = false) {
    const toast = document.getElementById("admin-toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.style.borderColor = isError ? "rgba(248,113,113,0.75)" : "rgba(52,211,153,0.75)";
    toast.style.background = isError ? "rgba(69,10,10,0.94)" : "rgba(6,44,34,0.95)";
    toast.classList.remove("hidden");
    toast.classList.add("show");
    window.setTimeout(() => {
      toast.classList.remove("show");
      toast.classList.add("hidden");
    }, 3600);
  }
  function handleSessionExpired() {
    state.admin = null;
    state.csrfToken = "";
    if (window.location.pathname !== "/admin/login") {
      window.history.replaceState({}, "", "/admin/login");
    }
    const loginView = document.getElementById("login-view");
    const dashView = document.getElementById("dashboard-view");
    loginView?.classList.remove("hidden");
    dashView?.classList.add("hidden");
    showToast("Session expired. Please sign in again.", true);
  }
  async function apiGet(url) {
    const res = await fetch(url, { credentials: "include", cache: "no-store" });
    const data = await res.json();
    if (res.status === 401 && url !== "/api/admin/auth") {
      handleSessionExpired();
      throw new Error("Authentication expired.");
    }
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }
  async function apiPost(url, body, method = "POST") {
    const headers = { "Content-Type": "application/json" };
    if (state.csrfToken) headers["X-CSRF-Token"] = state.csrfToken;
    const res = await fetch(url, {
      method,
      credentials: "include",
      headers,
      body: JSON.stringify(body)
    });
    const data = await res.json();
    if (res.status === 401 && url !== "/api/admin/auth") {
      handleSessionExpired();
      throw new Error("Authentication expired.");
    }
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }
  function readFileAsBase64(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = String(reader.result || "");
        const comma = result.indexOf(",");
        const base64Data = comma >= 0 ? result.slice(comma + 1) : result;
        resolve({ mimeType: file.type || "application/octet-stream", base64Data });
      };
      reader.onerror = () => reject(new Error(`Failed to read ${file.name}`));
      reader.readAsDataURL(file);
    });
  }
  async function uploadMediaFile(file, options) {
    const { mimeType, base64Data } = await readFileAsBase64(file);
    const res = await apiPost(
      "/api/admin/upload",
      {
        title: options.title || file.name.replace(/\.[^.]+$/, ""),
        category: options.category,
        mimeType,
        base64Data,
        caption: options.caption || "",
        album: options.album || "Portfolio",
        sort_order: options.sort_order ?? 0,
        is_featured: Boolean(options.is_featured),
        is_published: options.is_published !== false
      }
    );
    return res.media;
  }
  async function cmsMutate(entity, action, data, successMessage) {
    try {
      const res = await apiPost("/api/admin/cms", { entity, action, data });
      state.stats = res.stats;
      state.collections = res.collections;
      state.appearanceDraft = res.appearanceDraft ?? null;
      state.hasPreviousAppearance = Boolean(res.hasPreviousAppearance);
      if (successMessage) showToast(successMessage);
      updateInboxBadge();
      renderWorkspace();
      return true;
    } catch (err) {
      showToast(err.message, true);
      return false;
    }
  }
  function updateInboxBadge() {
    const badge = document.getElementById("inbox-badge");
    const unread = state.stats?.unreadContacts ?? 0;
    if (badge) {
      badge.textContent = String(unread);
      badge.style.display = unread > 0 ? "inline-block" : "none";
    }
  }
  function openModal(title, bodyHtml) {
    const modal = document.getElementById("adm-modal");
    const titleEl = document.getElementById("adm-modal-title");
    const bodyEl = document.getElementById("adm-modal-body");
    if (!modal || !titleEl || !bodyEl) return null;
    titleEl.textContent = title;
    bodyEl.innerHTML = bodyHtml;
    modal.classList.remove("hidden");
    return bodyEl;
  }
  function closeModal() {
    const modal = document.getElementById("adm-modal");
    modal?.classList.add("hidden");
  }
  function openMediaPickerModal(onSelect, filterImageOnly = false) {
    const media = (state.collections?.media || []).filter(
      (m) => !filterImageOnly || m.mime_type.startsWith("image/")
    );
    const body = openModal(
      "Pick from Media Library",
      media.length === 0 ? '<p class="adm-muted-note">No matching files uploaded yet. Upload a file first in Media Library or Gallery.</p>' : `<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(160px,1fr));gap:0.8rem;">
          ${media.map((m) => {
        const imgUrl = normalizeAssetUrl(m.file_url);
        const thumb = m.mime_type.startsWith("image/") ? `<img src="${esc2(imgUrl)}" alt="${esc2(m.title)}" style="width:100%;height:110px;object-fit:cover;border-radius:8px;margin-bottom:0.45rem;" />` : `<div style="height:110px;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,0.55);border-radius:8px;margin-bottom:0.45rem;"><i class="fa-solid fa-file-lines fa-2x"></i></div>`;
        return `<div class="panel" style="padding:0.65rem;margin:0;cursor:pointer;" data-pick-media="${m.id}">
                ${thumb}
                <div style="font-size:0.8rem;font-weight:700;color:#f8fafc;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc2(m.title)}</div>
                <div class="adm-muted-note" style="font-size:0.72rem;margin:0;">${esc2(m.category)}</div>
              </div>`;
      }).join("")}
        </div>`
    );
    if (!body) return;
    body.querySelectorAll("[data-pick-media]").forEach((el) => {
      el.addEventListener("click", () => {
        const id = Number(el.dataset.pickMedia);
        const item = media.find((m) => m.id === id);
        if (item) {
          onSelect(item.file_url, item);
          closeModal();
        }
      });
    });
  }
  function triggerSingleUploadAndSet(targetInputId, category, accept = "image/*", onDone) {
    const picker = document.createElement("input");
    picker.type = "file";
    picker.accept = accept;
    picker.onchange = async () => {
      const file = picker.files?.[0];
      if (!file) return;
      try {
        showToast(`Uploading ${file.name}...`);
        const uploaded = await uploadMediaFile(file, { category });
        const input = document.getElementById(targetInputId);
        if (input) input.value = uploaded.file_url;
        await refreshDashboard(true);
        if (onDone) onDone(uploaded.file_url);
        showToast("File uploaded! Click Save to publish changes.");
      } catch (err) {
        showToast(err.message, true);
      }
    };
    picker.click();
  }
  function paginateItems(items, key) {
    const totalPages = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
    let page = state.pageOffset[key] || 1;
    if (page > totalPages) page = totalPages;
    if (page < 1) page = 1;
    state.pageOffset[key] = page;
    const start = (page - 1) * PAGE_SIZE;
    return { slice: items.slice(start, start + PAGE_SIZE), page, totalPages };
  }
  function renderPaginationHtml(key, page, totalPages, totalCount) {
    if (totalPages <= 1) return "";
    return `<div class="pagination-bar" data-pg-key="${esc2(key)}">
    <button type="button" class="btn btn-sm btn-secondary" data-pg-nav="prev" ${page <= 1 ? "disabled" : ""}>Prev</button>
    <span>Page ${page} of ${totalPages} (${totalCount} items)</span>
    <button type="button" class="btn btn-sm btn-secondary" data-pg-nav="next" ${page >= totalPages ? "disabled" : ""}>Next</button>
  </div>`;
  }
  function bindPagination(root) {
    root.querySelectorAll(".pagination-bar").forEach((bar) => {
      const key = bar.dataset.pgKey || "";
      bar.querySelectorAll("[data-pg-nav]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const cur = state.pageOffset[key] || 1;
          state.pageOffset[key] = btn.dataset.pgNav === "next" ? cur + 1 : Math.max(1, cur - 1);
          renderWorkspace();
        });
      });
    });
  }
  function renderRichToolbarHtml(targetId) {
    return `<div class="rte-toolbar" data-rte-for="${esc2(targetId)}">
    <button type="button" class="rte-btn" data-rte-cmd="bold" title="Wrap with bold"><strong>B</strong></button>
    <button type="button" class="rte-btn" data-rte-cmd="italic" title="Wrap with italic"><em>I</em></button>
    <button type="button" class="rte-btn" data-rte-cmd="link" title="Insert link"><i class="fa-solid fa-link"></i> Link</button>
    <button type="button" class="rte-btn" data-rte-cmd="img" title="Insert Media image"><i class="fa-solid fa-image"></i> Insert Image</button>
  </div>`;
  }
  function bindRichToolbars(root) {
    root.querySelectorAll(".rte-toolbar").forEach((bar) => {
      const targetId = bar.dataset.rteFor || "";
      bar.querySelectorAll("[data-rte-cmd]").forEach((btn) => {
        btn.addEventListener("click", () => {
          const area = document.getElementById(targetId);
          if (!area) return;
          const start = area.selectionStart || 0;
          const end = area.selectionEnd || 0;
          const selected = area.value.slice(start, end);
          const cmd = btn.dataset.rteCmd;
          if (cmd === "bold") {
            const replacement = `**${selected || "bold text"}**`;
            area.setRangeText(replacement, start, end, "select");
            area.focus();
          } else if (cmd === "italic") {
            const replacement = `*${selected || "italic text"}*`;
            area.setRangeText(replacement, start, end, "select");
            area.focus();
          } else if (cmd === "link") {
            const url = window.prompt("Enter URL (e.g. https://...):", "https://");
            if (!url) return;
            const label = selected || "Reference Link";
            area.setRangeText(`[${label}](${url.trim()})`, start, end, "end");
            area.focus();
          } else if (cmd === "img") {
            openMediaPickerModal((url, item) => {
              area.setRangeText(`![${item.title}](${url})`, start, end, "end");
              area.focus();
            }, true);
          }
        });
      });
    });
  }
  function renderStatusBadge(published) {
    return published ? '<span class="badge pub">Published</span>' : '<span class="badge draft">Draft</span>';
  }
  function openProjectPreviewModal(proj) {
    const cover = normalizeAssetUrl(proj.screenshot_url || "");
    const shots = Array.isArray(proj.screenshots) ? proj.screenshots : [];
    const techs = Array.isArray(proj.technologies) ? proj.technologies : [];
    openModal(
      `Preview: ${proj.title || "Untitled Project"}`,
      `<div style="display:grid;gap:1rem;">
      <div style="display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:0.5rem;">
        <span class="badge pub">${esc2(proj.category || "Project")}</span>
        ${renderStatusBadge(Boolean(proj.is_published))}
      </div>
      ${cover ? `<img src="${esc2(cover)}" alt="${esc2(proj.title)}" style="width:100%;max-height:280px;object-fit:cover;border-radius:12px;border:1px solid rgba(148,163,184,0.22);" />` : ""}
      <p style="margin:0;color:#e2e8f0;line-height:1.65;">${esc2(proj.description || "")}</p>
      <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
        ${techs.map((t) => `<span class="badge">${esc2(t)}</span>`).join("")}
      </div>
      ${shots.length > 0 ? `<div>
              <p class="adm-muted-note" style="margin-bottom:0.4rem;">Additional Screenshots (${shots.length})</p>
              <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:0.55rem;">
                ${shots.map((s) => `<img src="${esc2(normalizeAssetUrl(s))}" alt="Screenshot" style="width:100%;height:90px;object-fit:cover;border-radius:8px;" />`).join("")}
              </div>
            </div>` : ""}
      <div style="display:flex;flex-wrap:wrap;gap:0.65rem;">
        ${proj.live_url ? `<a href="${esc2(proj.live_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm"><i class="fa-solid fa-up-right-from-square"></i> Live URL</a>` : ""}
        ${proj.github_url ? `<a href="${esc2(proj.github_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary"><i class="fa-brands fa-github"></i> GitHub</a>` : ""}
      </div>
    </div>`
    );
  }
  async function checkSessionAndBoot() {
    try {
      const res = await fetch("/api/admin/auth", { credentials: "include", cache: "no-store" });
      const data = await res.json();
      if (res.ok && data.authenticated && data.admin) {
        state.admin = data.admin;
        state.csrfToken = data.csrfToken || "";
        await enterDashboard();
      } else {
        if (window.location.pathname === "/admin") {
          window.history.replaceState({}, "", "/admin/login");
        }
      }
    } catch {
    }
  }
  async function enterDashboard() {
    if (window.location.pathname === "/admin/login") {
      window.history.replaceState({}, "", "/admin");
    }
    document.getElementById("login-view")?.classList.add("hidden");
    document.getElementById("dashboard-view")?.classList.remove("hidden");
    const pill = document.getElementById("admin-user-pill");
    if (pill && state.admin) {
      pill.textContent = `${state.admin.email || state.admin.username} (${state.admin.role})`;
    }
    await refreshDashboard();
  }
  async function refreshDashboard(skipRender = false) {
    const data = await apiGet("/api/admin/cms");
    state.stats = data.stats;
    state.collections = data.collections;
    state.admin = data.admin;
    state.appearanceDraft = data.appearanceDraft;
    state.hasPreviousAppearance = data.hasPreviousAppearance;
    state.smtpConfigured = Boolean(data.smtpConfigured);
    state.emailProvider = data.emailProvider || "none";
    updateInboxBadge();
    if (!skipRender) renderWorkspace();
  }
  function setupShellListeners() {
    const loginForm = document.getElementById("login-form");
    loginForm?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const errEl = document.getElementById("login-error");
      const btn = document.getElementById("login-submit-btn");
      if (errEl) errEl.textContent = "";
      if (btn) btn.disabled = true;
      const username = document.getElementById("login-username").value.trim();
      const password = document.getElementById("login-password").value;
      try {
        const res = await fetch("/api/admin/auth", {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username, password })
        });
        const data = await res.json();
        if (!res.ok) {
          if (errEl) errEl.textContent = data.error || "Authentication failed.";
          return;
        }
        state.admin = data.admin;
        state.csrfToken = data.csrfToken || "";
        await enterDashboard();
      } catch {
        if (errEl) errEl.textContent = "Network error. Please try again.";
      } finally {
        if (btn) btn.disabled = false;
      }
    });
    document.getElementById("toggle-reset-btn")?.addEventListener("click", () => {
      document.getElementById("reset-panel")?.classList.toggle("hidden");
    });
    document.getElementById("request-reset-btn")?.addEventListener("click", async () => {
      const email = document.getElementById("reset-email").value.trim();
      const statusEl = document.getElementById("reset-status");
      if (!email) {
        if (statusEl) statusEl.textContent = "Please enter your administrator email address.";
        return;
      }
      try {
        const res = await fetch("/api/admin/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "request_reset", email })
        });
        const data = await res.json();
        if (statusEl) statusEl.textContent = data.message || data.error || "Request processed.";
      } catch {
        if (statusEl) statusEl.textContent = "Failed to request reset token.";
      }
    });
    document.getElementById("confirm-reset-btn")?.addEventListener("click", async () => {
      const email = document.getElementById("reset-email").value.trim();
      const token = document.getElementById("reset-token").value.trim();
      const newPassword = document.getElementById("reset-new-password").value;
      const statusEl = document.getElementById("reset-status");
      try {
        const res = await fetch("/api/admin/auth", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ action: "reset_password", email, token, newPassword })
        });
        const data = await res.json();
        if (!res.ok) {
          if (statusEl) statusEl.textContent = data.error || "Reset failed.";
          return;
        }
        if (statusEl) statusEl.textContent = data.message || "Password updated. Sign in above.";
        showToast("Admin password reset successfully.");
      } catch {
        if (statusEl) statusEl.textContent = "Network error during reset.";
      }
    });
    document.getElementById("logout-btn")?.addEventListener("click", async () => {
      try {
        await apiPost("/api/admin/auth", {}, "DELETE");
      } catch {
      }
      state.admin = null;
      state.csrfToken = "";
      window.history.replaceState({}, "", "/admin/login");
      document.getElementById("dashboard-view")?.classList.add("hidden");
      document.getElementById("login-view")?.classList.remove("hidden");
    });
    document.getElementById("mobile-sidebar-btn")?.addEventListener("click", () => {
      document.getElementById("admin-sidebar")?.classList.toggle("open");
    });
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tab = btn.dataset.tab;
        if (tab) switchTab(tab);
      });
    });
    document.getElementById("admin-search")?.addEventListener("input", (e) => {
      state.search = e.target.value.trim().toLowerCase();
      renderWorkspace();
    });
    document.getElementById("adm-modal-close")?.addEventListener("click", closeModal);
    document.getElementById("adm-modal")?.addEventListener("click", (e) => {
      if (e.target.id === "adm-modal") closeModal();
    });
  }
  function switchTab(tab) {
    state.tab = tab;
    state.editId[tab] = null;
    if (tab === "projects") state.projectScreenshotsDraft = [];
    document.querySelectorAll(".nav-item").forEach((b) => {
      b.classList.toggle("active", b.getAttribute("data-tab") === tab);
    });
    document.getElementById("admin-sidebar")?.classList.remove("open");
    const meta = TAB_TITLES[tab];
    const titleEl = document.getElementById("crumb-title");
    const subEl = document.getElementById("crumb-sub");
    if (titleEl) titleEl.textContent = meta.title;
    if (subEl) subEl.textContent = meta.sub;
    renderWorkspace();
  }
  function focusEditForm(ws) {
    const panel = ws.querySelector(".panel");
    if (panel) {
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
    const firstInput = ws.querySelector(".panel input, .panel textarea");
    firstInput?.focus({ preventScroll: true });
  }
  function renderWorkspace() {
    const ws = document.getElementById("admin-workspace");
    if (!ws || !state.collections || !state.stats) return;
    switch (state.tab) {
      case "overview":
        renderOverview(ws);
        break;
      case "cv":
        renderCvManagerTab(ws, {
          profile: state.collections.profile,
          cvPublished: state.collections.cvPublished,
          cvDraft: state.collections.cvDraft,
          experiences: state.collections.experiences,
          education: state.collections.education,
          skills: state.collections.skills,
          certificates: state.collections.certificates,
          projects: state.collections.projects,
          languages: state.collections.cvLanguages,
          references: state.collections.cvReferences,
          versions: state.collections.cvVersions,
          onMutate: cmsMutate,
          onJumpTab: (t) => switchTab(t),
          onUploadSingle: (targetId, category, onDone) => triggerSingleUploadAndSet(targetId, category, "image/*", onDone),
          onPickMedia: (onSelect) => openMediaPickerModal((url) => onSelect(url), true),
          showToast
        });
        break;
      case "profile":
        renderProfileTab(ws);
        break;
      case "experiences":
        renderExperiencesTab(ws);
        break;
      case "education":
        renderEducationTab(ws);
        break;
      case "skills":
        renderSkillsTab(ws);
        break;
      case "projects":
        renderProjectsTab(ws);
        break;
      case "gallery":
        renderGalleryTab(ws);
        break;
      case "certificates":
        renderCertificatesTab(ws);
        break;
      case "publications":
        renderPublicationsTab(ws);
        break;
      case "media":
        renderMediaTab(ws);
        break;
      case "appearance":
        renderAppearanceTab(ws);
        break;
      case "inbox":
        renderInboxTab(ws);
        break;
      case "security":
        renderSecurityTab(ws);
        break;
    }
    bindPagination(ws);
    bindRichToolbars(ws);
  }
  function renderOverview(ws) {
    const s = state.stats;
    const maxViews = Math.max(...s.recentVisitors.map((v) => v.views), 1);
    ws.innerHTML = `
    <div class="stat-grid">
      <div class="stat-card stat-clickable" data-jump="projects" style="border-top-color:#10b981;">
        <div class="stat-card-top"><div class="stat-label">Projects (Total)</div><span class="stat-icon"><i class="fa-solid fa-rocket"></i></span></div>
        <div class="stat-val">${s.totalProjects}</div>
        <div class="stat-sub">${s.publishedProjects} published &bull; ${s.draftProjects} drafts</div>
      </div>
      <div class="stat-card stat-clickable" data-jump="experiences" style="border-top-color:#38bdf8;">
        <div class="stat-card-top"><div class="stat-label">Experiences</div><span class="stat-icon sky"><i class="fa-solid fa-briefcase"></i></span></div>
        <div class="stat-val">${s.totalExperiences}</div>
        <div class="stat-sub">Career roles tracked</div>
      </div>
      <div class="stat-card stat-clickable" data-jump="certificates" style="border-top-color:#fbbf24;">
        <div class="stat-card-top"><div class="stat-label">Certificates</div><span class="stat-icon amber"><i class="fa-solid fa-award"></i></span></div>
        <div class="stat-val">${s.totalCertificates}</div>
        <div class="stat-sub">${s.totalEducation} education records</div>
      </div>
      <div class="stat-card stat-clickable" data-jump="gallery" style="border-top-color:#10b981;">
        <div class="stat-card-top"><div class="stat-label">Gallery Photos</div><span class="stat-icon"><i class="fa-solid fa-images"></i></span></div>
        <div class="stat-val">${s.totalGalleryImages}</div>
        <div class="stat-sub">${s.totalMedia} total media assets</div>
      </div>
      <div class="stat-card stat-clickable" data-jump="publications" style="border-top-color:#fb923c;">
        <div class="stat-card-top"><div class="stat-label">Publications</div><span class="stat-icon orange"><i class="fa-solid fa-book-open"></i></span></div>
        <div class="stat-val">${s.totalPublications}</div>
        <div class="stat-sub">${s.totalSkills} skills listed</div>
      </div>
      <div class="stat-card stat-clickable" data-jump="inbox" style="border-top-color:#38bdf8;">
        <div class="stat-card-top"><div class="stat-label">Contact Inbox</div><span class="stat-icon sky"><i class="fa-solid fa-envelope"></i></span></div>
        <div class="stat-val">${s.totalContacts}</div>
        <div class="stat-sub">${s.unreadContacts} unread inquiries</div>
      </div>
      <div class="stat-card" style="border-top-color:#10b981;">
        <div class="stat-card-top"><div class="stat-label">Total Visitors</div><span class="stat-icon"><i class="fa-solid fa-chart-line"></i></span></div>
        <div class="stat-val">${s.totalVisitors}</div>
        <div class="stat-sub">${s.visitorsToday} visits today</div>
      </div>
      <div class="stat-card stat-clickable" data-jump="cv" style="border-top-color:#fbbf24;">
        <div class="stat-card-top"><div class="stat-label">Last Updated</div><span class="stat-icon amber"><i class="fa-solid fa-clock-rotate-left"></i></span></div>
        <div class="stat-val" style="font-size:1.02rem;line-height:1.35;">${esc2(formatDate(s.lastUpdatedAt))}</div>
        <div class="stat-sub">${state.appearanceDraft ? "Unpublished theme draft" : "Public site & CV live"}</div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3><i class="fa-solid fa-bolt"></i> Quick Management Shortcuts</h3>
        <a href="/" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Public Portfolio</a>
      </div>
      <div class="shortcut-grid">
        <button type="button" class="shortcut-card" data-jump="cv"><i class="fa-solid fa-file-pdf"></i> CV &amp; PDF Studio</button>
        <button type="button" class="shortcut-card" data-jump="profile"><i class="fa-solid fa-id-card"></i> Edit Bio &amp; Hero</button>
        <button type="button" class="shortcut-card" data-jump="projects"><i class="fa-solid fa-diagram-project"></i> Manage Projects</button>
        <button type="button" class="shortcut-card" data-jump="gallery"><i class="fa-solid fa-images"></i> Upload Gallery</button>
        <button type="button" class="shortcut-card" data-jump="experiences"><i class="fa-solid fa-briefcase"></i> Update Career</button>
        <button type="button" class="shortcut-card" data-jump="appearance"><i class="fa-solid fa-palette"></i> Backgrounds &amp; Theme</button>
        <button type="button" class="shortcut-card" data-jump="inbox"><i class="fa-solid fa-envelope"></i> Contact Inbox (${s.unreadContacts})</button>
      </div>
    </div>

    <div class="form-grid">
      <div class="panel">
        <div class="panel-head"><h3>7-Day Visitor Traffic</h3><span class="badge pub">Live Neon Analytics</span></div>
        ${s.recentVisitors.length === 0 ? '<p class="adm-muted-note">No visitor telemetry logged yet. Visit public pages to record views.</p>' : `<div class="chart-bars">
                ${s.recentVisitors.map((v) => {
      const h = Math.max(12, Math.round(v.views / maxViews * 140));
      return `<div class="bar-col"><div class="bar-val">${v.views}</div><div class="bar-fill" style="height:${h}px"></div><div class="bar-day">${esc2(v.day)}</div></div>`;
    }).join("")}
              </div>`}
      </div>

      <div class="panel">
        <div class="panel-head"><h3>Recent CMS Activity</h3></div>
        <div class="table-wrap">
          <table>
            <thead><tr><th>When</th><th>Action</th><th>Entity</th><th>Details</th></tr></thead>
            <tbody>
              ${s.recentActivity.slice(0, 8).map(
      (a) => `<tr>
                    <td style="white-space:nowrap;">${esc2(formatDate(a.created_at))}</td>
                    <td><span class="badge">${esc2(a.action)}</span></td>
                    <td>${esc2(a.entity_type)} #${esc2(a.entity_id)}</td>
                    <td>${esc2(a.details)}</td>
                  </tr>`
    ).join("")}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  `;
    ws.querySelectorAll("[data-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const t = btn.dataset.jump;
        if (t) switchTab(t);
      });
    });
  }
  function renderProfileTab(ws) {
    const p = state.collections.profile;
    const bioText = Array.isArray(p.bio_paragraphs) ? p.bio_paragraphs.join("\n") : "";
    ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>Public Profile, Hero, About Bio, Contact Info &amp; Footer</h3>
        <button id="save-profile-btn" type="button" class="btn"><i class="fa-solid fa-floppy-disk"></i> Save &amp; Publish Profile</button>
      </div>
      <div class="form-grid">
        <div class="field"><label>Full Name</label><input id="pf-name" value="${esc2(p.full_name)}" /></div>
        <div class="field"><label>Hero Headline</label><input id="pf-headline" value="${esc2(p.headline)}" /></div>
        <div class="field"><label>Hero Subtitle</label><input id="pf-subtitle" value="${esc2(p.subtitle)}" /></div>
        <div class="field"><label>Current Role Title</label><input id="pf-cur-title" value="${esc2(p.current_title)}" /></div>
        <div class="field"><label>Current Organization</label><input id="pf-cur-org" value="${esc2(p.current_organization)}" /></div>
        <div class="field"><label>Current Employment Period</label><input id="pf-cur-period" value="${esc2(p.current_period)}" /></div>
        <div class="field"><label>Public Email</label><input id="pf-email" value="${esc2(p.email)}" /></div>
        <div class="field"><label>Phone Number</label><input id="pf-phone" value="${esc2(p.phone)}" /></div>
        <div class="field"><label>Location</label><input id="pf-location" value="${esc2(p.location)}" /></div>
        <div class="field"><label>GitHub URL</label><input id="pf-github" value="${esc2(p.github_url)}" /></div>
        <div class="field"><label>LinkedIn URL</label><input id="pf-linkedin" value="${esc2(p.linkedin_url)}" /></div>
        <div class="field"><label>X / Twitter URL</label><input id="pf-twitter" value="${esc2(p.twitter_url)}" /></div>
        <div class="field"><label>YouTube ICT Channel URL</label><input id="pf-yt-ict" value="${esc2(p.youtube_ict_url)}" /></div>
        <div class="field"><label>YouTube Ministry Channel URL</label><input id="pf-yt-min" value="${esc2(p.youtube_ministry_url)}" /></div>
        <div class="field"><label>WhatsApp Channel URL</label><input id="pf-wa" value="${esc2(p.whatsapp_channel_url)}" /></div>
        <div class="field">
          <label>Profile Portrait URL</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="pf-avatar" value="${esc2(p.profile_image_url)}" />
            <button type="button" id="pf-avatar-up" class="btn btn-sm btn-secondary" title="Upload new photo"><i class="fa-solid fa-upload"></i></button>
            <button type="button" id="pf-avatar-pick" class="btn btn-sm btn-secondary" title="Pick from Media"><i class="fa-solid fa-images"></i></button>
          </div>
        </div>
        <div class="field">
          <label>Hero Accent Image URL</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="pf-heroimg" value="${esc2(p.hero_image_url)}" />
            <button type="button" id="pf-hero-up" class="btn btn-sm btn-secondary" title="Upload hero image"><i class="fa-solid fa-upload"></i></button>
            <button type="button" id="pf-hero-pick" class="btn btn-sm btn-secondary" title="Pick from Media"><i class="fa-solid fa-images"></i></button>
          </div>
        </div>
        <div class="field">
          <label>CV Document URL (PDF)</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="pf-cv" value="${esc2(p.cv_file_url)}" />
            <button type="button" id="pf-cv-up" class="btn btn-sm btn-secondary" title="Upload PDF CV"><i class="fa-solid fa-file-pdf"></i></button>
          </div>
        </div>
        <div class="field full">
          <label>Hero Intro Summary</label>
          <textarea id="pf-intro">${esc2(p.intro)}</textarea>
        </div>
        <div class="field full">
          <label>About Page Bio Paragraphs (One paragraph per line \u2014 commas preserved)</label>
          ${renderRichToolbarHtml("pf-bio")}
          <textarea id="pf-bio" style="min-height:145px;">${esc2(bioText)}</textarea>
        </div>
        <div class="field full">
          <label>Footer Bio Blurb</label>
          <textarea id="pf-footer-about" style="min-height:72px;">${esc2(p.footer_about)}</textarea>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>Administrator Account &amp; Password Security</h3>
        <span class="badge pub">${esc2(state.admin?.email || state.admin?.username || "")}</span>
      </div>
      <p class="adm-muted-note">
        Signed in as full administrator (${esc2(state.admin?.role || "super_admin")}). For security, we recommend changing your initial password right after your first login.
      </p>
      <div class="form-grid">
        <div class="field"><label>Current Password</label><input id="pf-cur-pw" type="password" autocomplete="current-password" placeholder="Enter current password" /></div>
        <div class="field"><label>New Password (min 8 characters)</label><input id="pf-new-pw" type="password" autocomplete="new-password" minlength="8" placeholder="Create strong new password" /></div>
        <div class="field full"><label>Confirm New Password</label><input id="pf-conf-pw" type="password" autocomplete="new-password" minlength="8" placeholder="Re-enter new password" /></div>
      </div>
      <button id="pf-pw-save-btn" type="button" class="btn btn-secondary"><i class="fa-solid fa-key"></i> Update Administrator Password</button>
    </div>
  `;
    document.getElementById("pf-avatar-up")?.addEventListener("click", () => triggerSingleUploadAndSet("pf-avatar", "Profile"));
    document.getElementById("pf-avatar-pick")?.addEventListener(
      "click",
      () => openMediaPickerModal((url) => document.getElementById("pf-avatar").value = url, true)
    );
    document.getElementById("pf-hero-up")?.addEventListener("click", () => triggerSingleUploadAndSet("pf-heroimg", "Background"));
    document.getElementById("pf-hero-pick")?.addEventListener(
      "click",
      () => openMediaPickerModal((url) => document.getElementById("pf-heroimg").value = url, true)
    );
    document.getElementById("pf-cv-up")?.addEventListener("click", () => triggerSingleUploadAndSet("pf-cv", "CV", "application/pdf"));
    document.getElementById("save-profile-btn")?.addEventListener("click", async () => {
      const val = (id) => document.getElementById(id).value;
      await cmsMutate(
        "profile",
        "upsert",
        {
          full_name: val("pf-name"),
          headline: val("pf-headline"),
          subtitle: val("pf-subtitle"),
          current_title: val("pf-cur-title"),
          current_organization: val("pf-cur-org"),
          current_period: val("pf-cur-period"),
          email: val("pf-email"),
          phone: val("pf-phone"),
          location: val("pf-location"),
          github_url: val("pf-github"),
          linkedin_url: val("pf-linkedin"),
          twitter_url: val("pf-twitter"),
          youtube_ict_url: val("pf-yt-ict"),
          youtube_ministry_url: val("pf-yt-min"),
          whatsapp_channel_url: val("pf-wa"),
          profile_image_url: val("pf-avatar"),
          hero_image_url: val("pf-heroimg"),
          cv_file_url: val("pf-cv"),
          intro: val("pf-intro"),
          bio_paragraphs: val("pf-bio"),
          footer_about: val("pf-footer-about")
        },
        "Profile and public website sections updated!"
      );
    });
    document.getElementById("pf-pw-save-btn")?.addEventListener("click", async () => {
      const currentPassword = document.getElementById("pf-cur-pw").value;
      const newPassword = document.getElementById("pf-new-pw").value;
      const confirmPassword = document.getElementById("pf-conf-pw").value;
      if (!currentPassword || newPassword.length < 8) {
        showToast("Enter your current password and a new password (min 8 chars).", true);
        return;
      }
      if (newPassword !== confirmPassword) {
        showToast("New password and confirmation do not match.", true);
        return;
      }
      const ok = await cmsMutate("password", "upsert", { currentPassword, newPassword }, "Administrator password updated cleanly!");
      if (ok) {
        document.getElementById("pf-cur-pw").value = "";
        document.getElementById("pf-new-pw").value = "";
        document.getElementById("pf-conf-pw").value = "";
      }
    });
  }
  function renderExperiencesTab(ws) {
    const all = state.collections.experiences.filter(
      (e) => !state.search || `${e.organization} ${e.job_title} ${e.location}`.toLowerCase().includes(state.search)
    );
    const currentRoles = state.collections.experiences.filter((e) => e.is_current && e.is_published);
    const editItem = state.collections.experiences.find((e) => e.id === state.editId.experiences);
    const pg = paginateItems(all, "experiences");
    ws.innerHTML = `
    ${currentRoles.length > 1 ? `<div class="panel" style="border-color:rgba(245,158,11,0.55);">
            <p class="adm-muted-note" style="color:#fcd34d;margin:0;">
              <i class="fa-solid fa-triangle-exclamation"></i> Multiple active "Current Role" positions (${currentRoles.map((r) => esc2(r.organization)).join(", ")}) are marked active. Uncheck older ones or check "Set as sole current role" below.
            </p>
          </div>` : ""}
    <div class="panel">
      <div class="panel-head">
        <h3>${editItem ? `Editing: ${esc2(editItem.organization)}` : "Add Professional Experience"}</h3>
        <div style="display:flex;gap:0.5rem;">
          ${editItem ? '<button id="exp-cancel" type="button" class="btn btn-sm btn-secondary">Cancel Edit</button>' : ""}
          <button id="exp-save" type="button" class="btn"><i class="fa-solid fa-check"></i> ${editItem ? "Update Experience" : "Add Experience"}</button>
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Organization *</label><input id="exp-org" value="${esc2(editItem?.organization)}" required /></div>
        <div class="field"><label>Job Title *</label><input id="exp-title" value="${esc2(editItem?.job_title)}" required /></div>
        <div class="field"><label>Start Date *</label><input id="exp-start" placeholder="October 2026" value="${esc2(editItem?.start_date)}" /></div>
        <div class="field"><label>End Date *</label><input id="exp-end" placeholder="Present" value="${esc2(editItem?.end_date || "Present")}" /></div>
        <div class="field"><label>Location</label><input id="exp-loc" value="${esc2(editItem?.location)}" /></div>
        <div class="field"><label>Display Order</label><input id="exp-order" type="number" value="${editItem?.sort_order ?? 10}" /></div>
        <div class="field">
          <label>Logo URL</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="exp-logo" value="${esc2(editItem?.logo_url)}" />
            <button type="button" id="exp-logo-up" class="btn btn-sm btn-secondary"><i class="fa-solid fa-upload"></i></button>
          </div>
        </div>
        <div class="field">
          <label>Feature Photo URL</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="exp-img" value="${esc2(editItem?.image_url)}" />
            <button type="button" id="exp-img-up" class="btn btn-sm btn-secondary"><i class="fa-solid fa-upload"></i></button>
          </div>
        </div>
        <div class="field full"><label>Summary</label><textarea id="exp-sum">${esc2(editItem?.summary)}</textarea></div>
        <div class="field full"><label>Responsibilities (One per line)</label><textarea id="exp-resp">${esc2((editItem?.responsibilities || []).join("\n"))}</textarea></div>
        <div class="field full"><label>Achievements (One per line)</label><textarea id="exp-ach">${esc2((editItem?.achievements || []).join("\n"))}</textarea></div>
        <div class="field">
          <label class="checkbox-row"><input id="exp-current" type="checkbox" ${editItem?.is_current ? "checked" : ""} /> Current Position (Active)</label>
          <label class="checkbox-row"><input id="exp-clear-cur" type="checkbox" checked /> Clear previous Current flags when saving this as Current</label>
        </div>
        <div class="field"><label class="checkbox-row"><input id="exp-pub" type="checkbox" ${editItem?.is_published !== false ? "checked" : ""} /> Published on Website</label></div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>All Experiences (${all.length})</h3></div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Order</th><th>Organization &amp; Role</th><th>Period</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${pg.slice.map(
      (e) => `<tr>
                  <td>${e.sort_order}</td>
                  <td><strong>${esc2(e.organization)}</strong><br /><span class="adm-muted-note">${esc2(e.job_title)}</span></td>
                  <td>${esc2(e.start_date)} \u2013 ${esc2(e.end_date)} ${e.is_current ? '<span class="badge cur">Current</span>' : ""}</td>
                  <td>${renderStatusBadge(e.is_published)}</td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn-sm btn-secondary" data-exp-edit="${e.id}">Edit</button>
                    <button type="button" class="btn btn-sm btn-secondary" data-exp-toggle="${e.id}">${e.is_published ? "Unpublish" : "Publish"}</button>
                    <button type="button" class="btn btn-sm btn-danger" data-exp-del="${e.id}">Delete</button>
                  </td>
                </tr>`
    ).join("")}
          </tbody>
        </table>
      </div>
      ${renderPaginationHtml("experiences", pg.page, pg.totalPages, all.length)}
    </div>
  `;
    document.getElementById("exp-logo-up")?.addEventListener("click", () => triggerSingleUploadAndSet("exp-logo", "Logo"));
    document.getElementById("exp-img-up")?.addEventListener("click", () => triggerSingleUploadAndSet("exp-img", "Experience"));
    document.getElementById("exp-cancel")?.addEventListener("click", () => {
      state.editId.experiences = null;
      renderWorkspace();
    });
    document.getElementById("exp-save")?.addEventListener("click", async () => {
      const v = (id) => document.getElementById(id).value;
      const ok = await cmsMutate(
        "experience",
        "upsert",
        {
          id: editItem?.id,
          organization: v("exp-org"),
          job_title: v("exp-title"),
          start_date: v("exp-start"),
          end_date: v("exp-end"),
          location: v("exp-loc"),
          sort_order: Number(v("exp-order") || 0),
          logo_url: v("exp-logo"),
          image_url: v("exp-img"),
          summary: v("exp-sum"),
          responsibilities: v("exp-resp"),
          achievements: v("exp-ach"),
          is_current: document.getElementById("exp-current").checked,
          clearOtherCurrent: document.getElementById("exp-clear-cur").checked,
          is_published: document.getElementById("exp-pub").checked
        },
        "Experience saved!"
      );
      if (ok) {
        state.editId.experiences = null;
        renderWorkspace();
      }
    });
    ws.querySelectorAll("[data-exp-edit]").forEach(
      (b) => b.addEventListener("click", () => {
        state.editId.experiences = Number(b.dataset.expEdit);
        renderWorkspace();
        focusEditForm(ws);
      })
    );
    ws.querySelectorAll("[data-exp-toggle]").forEach(
      (b) => b.addEventListener("click", async () => {
        const id = Number(b.dataset.expToggle);
        await cmsMutate("experience", "toggle_publish", { id }, "Experience visibility toggled.");
      })
    );
    ws.querySelectorAll("[data-exp-del]").forEach(
      (b) => b.addEventListener("click", async () => {
        if (!window.confirm("Delete this experience permanently?")) return;
        await cmsMutate("experience", "delete", { id: Number(b.dataset.expDel) }, "Experience deleted.");
      })
    );
  }
  function renderEducationTab(ws) {
    const all = state.collections.education;
    const editItem = all.find((x) => x.id === state.editId.education);
    ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${editItem ? `Editing: ${esc2(editItem.degree_title)}` : "Add Education / Training"}</h3>
        <div style="display:flex;gap:0.5rem;">
          ${editItem ? '<button id="edu-cancel" type="button" class="btn btn-sm btn-secondary">Cancel</button>' : ""}
          <button id="edu-save" type="button" class="btn"><i class="fa-solid fa-check"></i> Save Education</button>
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Institution *</label><input id="edu-inst" value="${esc2(editItem?.institution)}" /></div>
        <div class="field"><label>Degree / Program *</label><input id="edu-deg" value="${esc2(editItem?.degree_title)}" /></div>
        <div class="field"><label>Period</label><input id="edu-per" value="${esc2(editItem?.period)}" /></div>
        <div class="field"><label>Status</label><input id="edu-stat" placeholder="Completed / Graduated" value="${esc2(editItem?.status || "Completed")}" /></div>
        <div class="field"><label>Sort Order</label><input id="edu-ord" type="number" value="${editItem?.sort_order ?? 10}" /></div>
        <div class="field"><label class="checkbox-row"><input id="edu-pub" type="checkbox" ${editItem?.is_published !== false ? "checked" : ""} /> Published</label></div>
        <div class="field full"><label>Description</label><textarea id="edu-desc">${esc2(editItem?.description)}</textarea></div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Education Timeline (${all.length})</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Institution</th><th>Program</th><th>Period</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${all.map(
      (e) => `<tr><td>${esc2(e.institution)}</td><td>${esc2(e.degree_title)}</td><td>${esc2(e.period)}</td><td>${renderStatusBadge(e.is_published)}</td>
            <td>
              <button type="button" class="btn btn-sm btn-secondary" data-edu-edit="${e.id}">Edit</button>
              <button type="button" class="btn btn-sm btn-secondary" data-edu-toggle="${e.id}">${e.is_published ? "Unpublish" : "Publish"}</button>
              <button type="button" class="btn btn-sm btn-danger" data-edu-del="${e.id}">Delete</button>
            </td></tr>`
    ).join("")}
      </tbody></table></div>
    </div>
  `;
    document.getElementById("edu-cancel")?.addEventListener("click", () => {
      state.editId.education = null;
      renderWorkspace();
    });
    document.getElementById("edu-save")?.addEventListener("click", async () => {
      const v = (id) => document.getElementById(id).value;
      const ok = await cmsMutate(
        "education",
        "upsert",
        {
          id: editItem?.id,
          institution: v("edu-inst"),
          degree_title: v("edu-deg"),
          period: v("edu-per"),
          status: v("edu-stat"),
          sort_order: Number(v("edu-ord") || 0),
          description: v("edu-desc"),
          is_published: document.getElementById("edu-pub").checked
        },
        "Education saved!"
      );
      if (ok) {
        state.editId.education = null;
        renderWorkspace();
      }
    });
    ws.querySelectorAll("[data-edu-edit]").forEach(
      (b) => b.addEventListener("click", () => {
        state.editId.education = Number(b.dataset.eduEdit);
        renderWorkspace();
        focusEditForm(ws);
      })
    );
    ws.querySelectorAll("[data-edu-toggle]").forEach(
      (b) => b.addEventListener("click", () => cmsMutate("education", "toggle_publish", { id: Number(b.dataset.eduToggle) }, "Updated."))
    );
    ws.querySelectorAll("[data-edu-del]").forEach(
      (b) => b.addEventListener("click", () => {
        if (window.confirm("Delete this education entry?")) cmsMutate("education", "delete", { id: Number(b.dataset.eduDel) }, "Deleted.");
      })
    );
  }
  function renderSkillsTab(ws) {
    const all = state.collections.skills.filter(
      (s) => !state.search || `${s.name} ${s.category}`.toLowerCase().includes(state.search)
    );
    const editItem = all.find((s) => s.id === state.editId.skills);
    const pg = paginateItems(all, "skills");
    ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${editItem ? `Editing Skill: ${esc2(editItem.name)}` : "Add Skill / Competency"}</h3>
        <div style="display:flex;gap:0.5rem;">
          ${editItem ? '<button id="sk-cancel" type="button" class="btn btn-sm btn-secondary">Cancel</button>' : ""}
          <button id="sk-save" type="button" class="btn"><i class="fa-solid fa-check"></i> Save Skill</button>
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Category</label><input id="sk-cat" value="${esc2(editItem?.category || "Technical & Full-Stack")}" /></div>
        <div class="field"><label>Skill Name *</label><input id="sk-name" value="${esc2(editItem?.name)}" /></div>
        <div class="field"><label>Proficiency % (10-100)</label><input id="sk-pct" type="number" min="10" max="100" value="${editItem?.proficiency ?? 90}" /></div>
        <div class="field"><label>Sort Order</label><input id="sk-ord" type="number" value="${editItem?.sort_order ?? 10}" /></div>
        <div class="field"><label class="checkbox-row"><input id="sk-pub" type="checkbox" ${editItem?.is_published !== false ? "checked" : ""} /> Published</label></div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Skills Matrix (${all.length})</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Skill</th><th>Category</th><th>Level</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${pg.slice.map(
      (s) => `<tr><td>${esc2(s.name)}</td><td>${esc2(s.category)}</td><td>${s.proficiency}%</td><td>${renderStatusBadge(s.is_published)}</td>
            <td>
              <button type="button" class="btn btn-sm btn-secondary" data-sk-edit="${s.id}">Edit</button>
              <button type="button" class="btn btn-sm btn-secondary" data-sk-toggle="${s.id}">${s.is_published ? "Unpublish" : "Publish"}</button>
              <button type="button" class="btn btn-sm btn-danger" data-sk-del="${s.id}">Delete</button>
            </td></tr>`
    ).join("")}
      </tbody></table></div>
      ${renderPaginationHtml("skills", pg.page, pg.totalPages, all.length)}
    </div>
  `;
    document.getElementById("sk-cancel")?.addEventListener("click", () => {
      state.editId.skills = null;
      renderWorkspace();
    });
    document.getElementById("sk-save")?.addEventListener("click", async () => {
      const v = (id) => document.getElementById(id).value;
      const ok = await cmsMutate(
        "skill",
        "upsert",
        {
          id: editItem?.id,
          category: v("sk-cat"),
          name: v("sk-name"),
          proficiency: Number(v("sk-pct") || 85),
          sort_order: Number(v("sk-ord") || 0),
          is_published: document.getElementById("sk-pub").checked
        },
        "Skill saved!"
      );
      if (ok) {
        state.editId.skills = null;
        renderWorkspace();
      }
    });
    ws.querySelectorAll("[data-sk-edit]").forEach(
      (b) => b.addEventListener("click", () => {
        state.editId.skills = Number(b.dataset.skEdit);
        renderWorkspace();
        focusEditForm(ws);
      })
    );
    ws.querySelectorAll("[data-sk-toggle]").forEach(
      (b) => b.addEventListener("click", () => cmsMutate("skill", "toggle_publish", { id: Number(b.dataset.skToggle) }, "Updated."))
    );
    ws.querySelectorAll("[data-sk-del]").forEach(
      (b) => b.addEventListener("click", () => {
        if (window.confirm("Delete this skill?")) cmsMutate("skill", "delete", { id: Number(b.dataset.skDel) }, "Deleted.");
      })
    );
  }
  function renderProjectsTab(ws) {
    const all = state.collections.projects.filter(
      (p) => !state.search || `${p.title} ${p.category} ${p.technologies.join(" ")}`.toLowerCase().includes(state.search)
    );
    const editItem = state.collections.projects.find((p) => p.id === state.editId.projects);
    const shots = state.projectScreenshotsDraft;
    const pg = paginateItems(all, "projects");
    const collectProjectPayload = (forcePublish) => {
      const v = (id) => document.getElementById(id).value;
      return {
        id: editItem?.id,
        title: v("pr-title"),
        category: v("pr-cat"),
        live_url: v("pr-live"),
        github_url: v("pr-git"),
        screenshot_url: v("pr-img"),
        screenshots: [...state.projectScreenshotsDraft],
        video_url: v("pr-vid"),
        document_url: v("pr-doc"),
        technologies: v("pr-tech"),
        description: v("pr-desc"),
        sort_order: Number(v("pr-ord") || 0),
        is_featured: document.getElementById("pr-feat").checked,
        is_published: forcePublish !== void 0 ? forcePublish : document.getElementById("pr-pub").checked
      };
    };
    ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${editItem ? `Editing Project: ${esc2(editItem.title)}` : "Create New Project"}</h3>
        <div style="display:flex;flex-wrap:wrap;gap:0.5rem;">
          ${editItem ? '<button id="pr-cancel" type="button" class="btn btn-sm btn-secondary">Cancel Edit</button>' : ""}
          <button id="pr-preview-btn" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-eye"></i> Preview</button>
          <button id="pr-draft-btn" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-box-archive"></i> Save as Draft</button>
          <button id="pr-save" type="button" class="btn"><i class="fa-solid fa-rocket"></i> Save &amp; Publish</button>
        </div>
      </div>

      <div class="form-grid">
        <div class="field"><label>Project Title *</label><input id="pr-title" value="${esc2(editItem?.title)}" /></div>
        <div class="field"><label>Category</label><input id="pr-cat" placeholder="Web Platform / EdTech / AI" value="${esc2(editItem?.category || "Web Application")}" /></div>
        <div class="field"><label>Live Demo URL</label><input id="pr-live" value="${esc2(editItem?.live_url)}" /></div>
        <div class="field"><label>GitHub Repository URL</label><input id="pr-git" value="${esc2(editItem?.github_url)}" /></div>
        <div class="field">
          <label>Cover Image URL</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="pr-img" value="${esc2(editItem?.screenshot_url)}" />
            <button type="button" id="pr-img-up" class="btn btn-sm btn-secondary" title="Upload cover"><i class="fa-solid fa-upload"></i></button>
            <button type="button" id="pr-img-pick" class="btn btn-sm btn-secondary" title="Pick from Media"><i class="fa-solid fa-images"></i></button>
          </div>
        </div>
        <div class="field"><label>Video Demo URL (optional)</label><input id="pr-vid" value="${esc2(editItem?.video_url)}" /></div>
        <div class="field"><label>Document / Slides URL (optional)</label><input id="pr-doc" value="${esc2(editItem?.document_url)}" /></div>
        <div class="field"><label>Display Order</label><input id="pr-ord" type="number" value="${editItem?.sort_order ?? 10}" /></div>
        <div class="field full"><label>Technologies (comma-separated)</label><input id="pr-tech" placeholder="TypeScript, Next.js, PostgreSQL" value="${esc2((editItem?.technologies || []).join(", "))}" /></div>
        <div class="field full">
          <label>Project Description</label>
          ${renderRichToolbarHtml("pr-desc")}
          <textarea id="pr-desc">${esc2(editItem?.description)}</textarea>
        </div>

        <div class="field full">
          <label>Additional Project Screenshots (${shots.length})</label>
          <div style="display:flex;flex-wrap:wrap;gap:0.5rem;margin-bottom:0.55rem;">
            <button type="button" id="pr-shots-up" class="btn btn-sm btn-secondary"><i class="fa-solid fa-upload"></i> Upload Screenshots</button>
            <button type="button" id="pr-shots-pick" class="btn btn-sm btn-secondary"><i class="fa-solid fa-images"></i> Add from Media</button>
            <input id="pr-shot-url-add" class="input-inline" placeholder="Paste screenshot URL & click Add" style="flex:1;min-width:220px;" />
            <button type="button" id="pr-shot-add-btn" class="btn btn-sm btn-secondary">Add URL</button>
          </div>
          <div class="shot-chip-list">
            ${shots.length === 0 ? '<span class="adm-muted-note">No extra screenshots attached yet.</span>' : shots.map(
      (s, idx) => `<div class="shot-chip">
                        <img src="${esc2(normalizeAssetUrl(s))}" alt="Screenshot ${idx + 1}" />
                        <span style="max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${esc2(s)}</span>
                        <button type="button" class="btn btn-sm btn-danger" data-shot-del="${idx}" style="padding:0.15rem 0.4rem;">&times;</button>
                      </div>`
    ).join("")}
          </div>
        </div>

        <div class="field"><label class="checkbox-row"><input id="pr-feat" type="checkbox" ${editItem?.is_featured ? "checked" : ""} /> Featured Project</label></div>
        <div class="field"><label class="checkbox-row"><input id="pr-pub" type="checkbox" ${editItem ? editItem.is_published ? "checked" : "" : "checked"} /> Published</label></div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>Projects Directory (${all.length})</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Title &amp; Category</th><th>Status</th><th>Screenshots</th><th>Links</th><th>Actions</th></tr></thead><tbody>
        ${pg.slice.map(
      (p) => `<tr>
              <td><strong>${esc2(p.title)}</strong><br /><span class="adm-muted-note">${esc2(p.category)} &bull; Order ${p.sort_order} ${p.is_featured ? "&bull; Featured" : ""}</span></td>
              <td>${renderStatusBadge(p.is_published)}</td>
              <td>${1 + (Array.isArray(p.screenshots) ? p.screenshots.length : 0)} media</td>
              <td>${p.live_url ? `<a href="${esc2(p.live_url)}" target="_blank" rel="noopener noreferrer" style="color:#6ee7b7;">Live</a>` : "\u2014"}</td>
              <td style="white-space:nowrap;">
                <button type="button" class="btn btn-sm btn-secondary" data-pr-preview="${p.id}">Preview</button>
                <button type="button" class="btn btn-sm btn-secondary" data-pr-edit="${p.id}">Edit</button>
                <button type="button" class="btn btn-sm btn-secondary" data-pr-toggle="${p.id}">${p.is_published ? "Unpublish" : "Publish"}</button>
                <button type="button" class="btn btn-sm btn-danger" data-pr-del="${p.id}">Delete</button>
              </td>
            </tr>`
    ).join("")}
      </tbody></table></div>
      ${renderPaginationHtml("projects", pg.page, pg.totalPages, all.length)}
    </div>
  `;
    document.getElementById("pr-img-up")?.addEventListener("click", () => triggerSingleUploadAndSet("pr-img", "Project"));
    document.getElementById("pr-img-pick")?.addEventListener(
      "click",
      () => openMediaPickerModal((url) => document.getElementById("pr-img").value = url, true)
    );
    document.getElementById("pr-shots-up")?.addEventListener("click", () => {
      const picker = document.createElement("input");
      picker.type = "file";
      picker.accept = "image/*";
      picker.multiple = true;
      picker.onchange = async () => {
        const files = Array.from(picker.files || []);
        if (!files.length) return;
        for (const f of files) {
          try {
            const uploaded = await uploadMediaFile(f, { category: "Project", album: "Project Screenshots" });
            state.projectScreenshotsDraft.push(uploaded.file_url);
          } catch (err) {
            showToast(err.message, true);
          }
        }
        await refreshDashboard();
      };
      picker.click();
    });
    document.getElementById("pr-shots-pick")?.addEventListener(
      "click",
      () => openMediaPickerModal((url) => {
        if (!state.projectScreenshotsDraft.includes(url)) {
          state.projectScreenshotsDraft.push(url);
          renderWorkspace();
        }
      }, true)
    );
    document.getElementById("pr-shot-add-btn")?.addEventListener("click", () => {
      const inp = document.getElementById("pr-shot-url-add");
      const val = inp.value.trim();
      if (!val) return;
      state.projectScreenshotsDraft.push(val);
      inp.value = "";
      renderWorkspace();
    });
    ws.querySelectorAll("[data-shot-del]").forEach(
      (b) => b.addEventListener("click", () => {
        const idx = Number(b.dataset.shotDel);
        state.projectScreenshotsDraft.splice(idx, 1);
        renderWorkspace();
      })
    );
    document.getElementById("pr-preview-btn")?.addEventListener("click", () => {
      const p = collectProjectPayload();
      openProjectPreviewModal({
        ...p,
        technologies: String(p.technologies).split(",").map((t) => t.trim()).filter(Boolean)
      });
    });
    document.getElementById("pr-draft-btn")?.addEventListener("click", async () => {
      const ok = await cmsMutate("project", "upsert", collectProjectPayload(false), "Project saved as Draft (hidden from public site).");
      if (ok) {
        state.editId.projects = null;
        state.projectScreenshotsDraft = [];
        renderWorkspace();
      }
    });
    document.getElementById("pr-save")?.addEventListener("click", async () => {
      const payload = collectProjectPayload();
      const ok = await cmsMutate(
        "project",
        "upsert",
        payload,
        payload.is_published ? "Project saved & published!" : "Project saved as draft!"
      );
      if (ok) {
        state.editId.projects = null;
        state.projectScreenshotsDraft = [];
        renderWorkspace();
      }
    });
    document.getElementById("pr-cancel")?.addEventListener("click", () => {
      state.editId.projects = null;
      state.projectScreenshotsDraft = [];
      renderWorkspace();
    });
    ws.querySelectorAll("[data-pr-preview]").forEach(
      (b) => b.addEventListener("click", () => {
        const item = state.collections.projects.find((p) => p.id === Number(b.dataset.prPreview));
        if (item) openProjectPreviewModal(item);
      })
    );
    ws.querySelectorAll("[data-pr-edit]").forEach(
      (b) => b.addEventListener("click", () => {
        const id = Number(b.dataset.prEdit);
        const item = state.collections.projects.find((p) => p.id === id);
        state.editId.projects = id;
        state.projectScreenshotsDraft = Array.isArray(item?.screenshots) ? [...item.screenshots] : [];
        renderWorkspace();
        focusEditForm(ws);
      })
    );
    ws.querySelectorAll("[data-pr-toggle]").forEach(
      (b) => b.addEventListener(
        "click",
        () => cmsMutate("project", "toggle_publish", { id: Number(b.dataset.prToggle) }, "Project publish state updated.")
      )
    );
    ws.querySelectorAll("[data-pr-del]").forEach(
      (b) => b.addEventListener("click", () => {
        if (window.confirm("Delete this project permanently?")) {
          cmsMutate("project", "delete", { id: Number(b.dataset.prDel) }, "Project deleted.");
        }
      })
    );
  }
  function renderGalleryTab(ws) {
    const galleryItems = state.collections.media.filter((m) => (m.category === "Gallery" || m.mime_type.startsWith("image/")) && m.category !== "Background").filter((m) => !state.search || `${m.title} ${m.caption} ${m.album}`.toLowerCase().includes(state.search));
    const pg = paginateItems(galleryItems, "gallery");
    ws.innerHTML = `
    <div class="panel">
      <div class="panel-head"><h3>Upload Photos to Gallery (Drag &amp; Drop or Multi-Select)</h3></div>
      <div class="form-grid" style="margin-bottom:0.85rem;">
        <div class="field"><label>Default Album</label><input id="gal-default-album" value="Leadership & Teaching" /></div>
        <div class="field"><label>Default Caption (optional)</label><input id="gal-default-caption" placeholder="Short photo description" /></div>
      </div>
      <div id="gal-dropzone" class="dropzone">
        <i class="fa-solid fa-cloud-arrow-up fa-2x" style="color:#6ee7b7;margin-bottom:0.5rem;"></i>
        <p style="margin:0 0 0.4rem;font-weight:700;color:#f8fafc;">Drop multiple JPG, PNG, or WebP images here</p>
        <p class="adm-muted-note" style="margin-bottom:0.75rem;">Max 8 MB per image &bull; Immediately optimized in database</p>
        <input id="gal-multi-input" type="file" accept="image/*" multiple style="display:none;" />
        <button id="gal-browse-btn" type="button" class="btn btn-sm"><i class="fa-solid fa-folder-open"></i> Choose Multiple Images</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>Photography Gallery (${galleryItems.length})</h3></div>
      <div class="media-grid">
        ${pg.slice.map((m) => {
      const imgUrl = normalizeAssetUrl(m.file_url);
      return `<div class="media-card">
              <img src="${esc2(imgUrl)}" alt="${esc2(m.title)}" style="cursor:pointer;" data-gal-view="${m.id}" />
              <div style="display:grid;gap:0.45rem;">
                <input class="input-inline" data-gal-title="${m.id}" value="${esc2(m.title)}" placeholder="Title" />
                <input class="input-inline" data-gal-cap="${m.id}" value="${esc2(m.caption)}" placeholder="Caption / description" />
                <div style="display:grid;grid-template-columns:1fr 72px;gap:0.4rem;">
                  <input class="input-inline" data-gal-album="${m.id}" value="${esc2(m.album || "Portfolio")}" placeholder="Album" />
                  <input class="input-inline" type="number" data-gal-ord="${m.id}" value="${m.sort_order ?? 0}" title="Order" />
                </div>
                <div style="display:flex;align-items:center;justify-content:space-between;font-size:0.78rem;">
                  <label class="checkbox-row" style="font-size:0.78rem;"><input type="checkbox" data-gal-feat="${m.id}" ${m.is_featured ? "checked" : ""} /> Featured</label>
                  ${renderStatusBadge(m.is_published !== false)}
                </div>
                <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                  <button type="button" class="btn btn-sm" data-gal-save="${m.id}">Save</button>
                  <button type="button" class="btn btn-sm btn-secondary" data-gal-toggle="${m.id}">${m.is_published !== false ? "Unpublish" : "Publish"}</button>
                  <button type="button" class="btn btn-sm btn-secondary" data-gal-replace="${m.id}" title="Replace image file"><i class="fa-solid fa-arrows-rotate"></i></button>
                  <button type="button" class="btn btn-sm btn-danger" data-gal-del="${m.id}"><i class="fa-solid fa-trash"></i></button>
                </div>
              </div>
            </div>`;
    }).join("")}
      </div>
      ${renderPaginationHtml("gallery", pg.page, pg.totalPages, galleryItems.length)}
    </div>
  `;
    const uploadGalleryFiles = async (files) => {
      const album = document.getElementById("gal-default-album")?.value.trim() || "Portfolio";
      const caption = document.getElementById("gal-default-caption")?.value.trim() || "";
      const arr = Array.from(files).filter((f) => f.type.startsWith("image/"));
      if (!arr.length) {
        showToast("Please select image files (JPG, PNG, WebP).", true);
        return;
      }
      showToast(`Uploading ${arr.length} image(s)...`);
      let count = 0;
      for (const f of arr) {
        try {
          await uploadMediaFile(f, { category: "Gallery", album, caption, is_published: true });
          count++;
        } catch (err) {
          showToast(`${f.name}: ${err.message}`, true);
        }
      }
      if (count > 0) {
        showToast(`${count} photo(s) uploaded to Gallery!`);
        await refreshDashboard();
      }
    };
    const dropzone = document.getElementById("gal-dropzone");
    const fileInput = document.getElementById("gal-multi-input");
    document.getElementById("gal-browse-btn")?.addEventListener("click", () => fileInput?.click());
    fileInput?.addEventListener("change", () => {
      if (fileInput.files?.length) void uploadGalleryFiles(fileInput.files);
    });
    dropzone?.addEventListener("dragover", (e) => {
      e.preventDefault();
      dropzone.classList.add("drag-over");
    });
    dropzone?.addEventListener("dragleave", () => dropzone.classList.remove("drag-over"));
    dropzone?.addEventListener("drop", (e) => {
      e.preventDefault();
      dropzone.classList.remove("drag-over");
      if (e.dataTransfer?.files?.length) void uploadGalleryFiles(e.dataTransfer.files);
    });
    ws.querySelectorAll("[data-gal-view]").forEach(
      (img) => img.addEventListener("click", () => {
        const m = state.collections.media.find((x) => x.id === Number(img.dataset.galView));
        if (m) {
          openModal(
            m.title,
            `<img src="${esc2(normalizeAssetUrl(m.file_url))}" alt="${esc2(m.title)}" style="width:100%;max-height:70vh;object-fit:contain;border-radius:10px;" />
           <p class="adm-muted-note" style="margin-top:0.6rem;">Album: ${esc2(m.album)} &bull; ${esc2(m.caption || "No caption")}</p>`
          );
        }
      })
    );
    ws.querySelectorAll("[data-gal-save]").forEach(
      (btn) => btn.addEventListener("click", async () => {
        const id = Number(btn.dataset.galSave);
        const title = ws.querySelector(`[data-gal-title="${id}"]`).value;
        const caption = ws.querySelector(`[data-gal-cap="${id}"]`).value;
        const album = ws.querySelector(`[data-gal-album="${id}"]`).value;
        const sort_order = Number(ws.querySelector(`[data-gal-ord="${id}"]`).value || 0);
        const is_featured = ws.querySelector(`[data-gal-feat="${id}"]`).checked;
        await cmsMutate(
          "media",
          "upsert",
          { id, title, caption, album, sort_order, is_featured, category: "Gallery" },
          "Gallery photo metadata saved!"
        );
      })
    );
    ws.querySelectorAll("[data-gal-toggle]").forEach(
      (btn) => btn.addEventListener(
        "click",
        () => cmsMutate("media", "toggle_publish", { id: Number(btn.dataset.galToggle) }, "Gallery visibility updated.")
      )
    );
    ws.querySelectorAll("[data-gal-replace]").forEach(
      (btn) => btn.addEventListener("click", () => {
        const id = Number(btn.dataset.galReplace);
        const picker = document.createElement("input");
        picker.type = "file";
        picker.accept = "image/*";
        picker.onchange = async () => {
          const f = picker.files?.[0];
          if (!f) return;
          const { mimeType, base64Data } = await readFileAsBase64(f);
          await cmsMutate("media", "replace", { id, mimeType, base64Data }, "Image replaced seamlessly.");
        };
        picker.click();
      })
    );
    ws.querySelectorAll("[data-gal-del]").forEach(
      (btn) => btn.addEventListener("click", () => {
        if (window.confirm("Delete this gallery photo permanently?")) {
          cmsMutate("media", "delete", { id: Number(btn.dataset.galDel) }, "Photo deleted.");
        }
      })
    );
  }
  function renderCertificatesTab(ws) {
    const all = state.collections.certificates.filter(
      (c) => !state.search || `${c.title} ${c.issuer} ${c.category}`.toLowerCase().includes(state.search)
    );
    const editItem = state.collections.certificates.find((c) => c.id === state.editId.certificates);
    const pg = paginateItems(all, "certificates");
    ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${editItem ? `Editing Certificate: ${esc2(editItem.title)}` : "Add Certificate / Credential"}</h3>
        <div style="display:flex;gap:0.5rem;">
          ${editItem ? '<button id="cert-cancel" type="button" class="btn btn-sm btn-secondary">Cancel</button>' : ""}
          <button id="cert-save" type="button" class="btn"><i class="fa-solid fa-check"></i> Save Certificate</button>
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Title *</label><input id="cert-title" value="${esc2(editItem?.title)}" /></div>
        <div class="field"><label>Issuer</label><input id="cert-issuer" value="${esc2(editItem?.issuer)}" /></div>
        <div class="field"><label>Category</label><input id="cert-cat" value="${esc2(editItem?.category || "Technology & Leadership")}" /></div>
        <div class="field"><label>Issue Date / Period</label><input id="cert-per" value="${esc2(editItem?.issue_period)}" /></div>
        <div class="field">
          <label>PDF / Image URL</label>
          <div style="display:flex;gap:0.4rem;">
            <input id="cert-url" value="${esc2(editItem?.file_url)}" />
            <button type="button" id="cert-up" class="btn btn-sm btn-secondary"><i class="fa-solid fa-upload"></i></button>
          </div>
        </div>
        <div class="field"><label>Sort Order</label><input id="cert-ord" type="number" value="${editItem?.sort_order ?? 10}" /></div>
        <div class="field full"><label>Description</label><textarea id="cert-desc">${esc2(editItem?.description)}</textarea></div>
        <div class="field"><label class="checkbox-row"><input id="cert-pub" type="checkbox" ${editItem?.is_published !== false ? "checked" : ""} /> Published</label></div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Certificates (${all.length})</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Title</th><th>Issuer</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${pg.slice.map(
      (c) => `<tr><td>${esc2(c.title)}</td><td>${esc2(c.issuer)}</td><td>${renderStatusBadge(c.is_published)}</td>
            <td style="white-space:nowrap;">
              <button type="button" class="btn btn-sm btn-secondary" data-cert-edit="${c.id}">Edit</button>
              <button type="button" class="btn btn-sm btn-secondary" data-cert-toggle="${c.id}">${c.is_published ? "Unpublish" : "Publish"}</button>
              <button type="button" class="btn btn-sm btn-danger" data-cert-del="${c.id}">Delete</button>
            </td></tr>`
    ).join("")}
      </tbody></table></div>
      ${renderPaginationHtml("certificates", pg.page, pg.totalPages, all.length)}
    </div>
  `;
    document.getElementById("cert-up")?.addEventListener("click", () => triggerSingleUploadAndSet("cert-url", "Certificate", "image/*,application/pdf"));
    document.getElementById("cert-cancel")?.addEventListener("click", () => {
      state.editId.certificates = null;
      renderWorkspace();
    });
    document.getElementById("cert-save")?.addEventListener("click", async () => {
      const v = (id) => document.getElementById(id).value;
      const ok = await cmsMutate(
        "certificate",
        "upsert",
        {
          id: editItem?.id,
          title: v("cert-title"),
          issuer: v("cert-issuer"),
          category: v("cert-cat"),
          issue_period: v("cert-per"),
          file_url: v("cert-url"),
          sort_order: Number(v("cert-ord") || 0),
          description: v("cert-desc"),
          is_published: document.getElementById("cert-pub").checked
        },
        "Certificate saved!"
      );
      if (ok) {
        state.editId.certificates = null;
        renderWorkspace();
      }
    });
    ws.querySelectorAll("[data-cert-edit]").forEach(
      (b) => b.addEventListener("click", () => {
        state.editId.certificates = Number(b.dataset.certEdit);
        renderWorkspace();
        focusEditForm(ws);
      })
    );
    ws.querySelectorAll("[data-cert-toggle]").forEach(
      (b) => b.addEventListener(
        "click",
        () => cmsMutate("certificate", "toggle_publish", { id: Number(b.dataset.certToggle) }, "Updated.")
      )
    );
    ws.querySelectorAll("[data-cert-del]").forEach(
      (b) => b.addEventListener("click", () => {
        if (window.confirm("Delete this certificate?")) cmsMutate("certificate", "delete", { id: Number(b.dataset.certDel) }, "Deleted.");
      })
    );
  }
  function renderPublicationsTab(ws) {
    const all = state.collections.publications.filter(
      (p) => !state.search || `${p.title} ${p.category} ${p.summary}`.toLowerCase().includes(state.search)
    );
    const editItem = state.collections.publications.find((p) => p.id === state.editId.publications);
    const pg = paginateItems(all, "publications");
    ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>${editItem ? `Editing Publication: ${esc2(editItem.title)}` : "Add Publication / Article"}</h3>
        <div style="display:flex;gap:0.5rem;">
          ${editItem ? '<button id="pub-cancel" type="button" class="btn btn-sm btn-secondary">Cancel</button>' : ""}
          <button id="pub-save" type="button" class="btn"><i class="fa-solid fa-check"></i> Save Publication</button>
        </div>
      </div>
      <div class="form-grid">
        <div class="field"><label>Title *</label><input id="pub-title" value="${esc2(editItem?.title)}" /></div>
        <div class="field"><label>Category</label><input id="pub-cat" value="${esc2(editItem?.category || "Ministry & Leadership")}" /></div>
        <div class="field"><label>External URL</label><input id="pub-url" value="${esc2(editItem?.external_url)}" /></div>
        <div class="field"><label>Video URL (optional)</label><input id="pub-vid" value="${esc2(editItem?.video_url)}" /></div>
        <div class="field"><label>Published Date</label><input id="pub-date" placeholder="2026" value="${esc2(editItem?.published_date)}" /></div>
        <div class="field"><label>Sort Order</label><input id="pub-ord" type="number" value="${editItem?.sort_order ?? 10}" /></div>
        <div class="field full"><label>Summary</label><textarea id="pub-sum">${esc2(editItem?.summary)}</textarea></div>
        <div class="field full">
          <label>Full Body Content</label>
          ${renderRichToolbarHtml("pub-body")}
          <textarea id="pub-body" style="min-height:130px;">${esc2(editItem?.body)}</textarea>
        </div>
        <div class="field"><label class="checkbox-row"><input id="pub-pub" type="checkbox" ${editItem?.is_published !== false ? "checked" : ""} /> Published</label></div>
      </div>
    </div>
    <div class="panel">
      <div class="panel-head"><h3>Publications (${all.length})</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Title</th><th>Category</th><th>Status</th><th>Actions</th></tr></thead><tbody>
        ${pg.slice.map(
      (p) => `<tr><td>${esc2(p.title)}</td><td>${esc2(p.category)}</td><td>${renderStatusBadge(p.is_published)}</td>
            <td style="white-space:nowrap;">
              <button type="button" class="btn btn-sm btn-secondary" data-pub-edit="${p.id}">Edit</button>
              <button type="button" class="btn btn-sm btn-secondary" data-pub-toggle="${p.id}">${p.is_published ? "Unpublish" : "Publish"}</button>
              <button type="button" class="btn btn-sm btn-danger" data-pub-del="${p.id}">Delete</button>
            </td></tr>`
    ).join("")}
      </tbody></table></div>
      ${renderPaginationHtml("publications", pg.page, pg.totalPages, all.length)}
    </div>
  `;
    document.getElementById("pub-cancel")?.addEventListener("click", () => {
      state.editId.publications = null;
      renderWorkspace();
    });
    document.getElementById("pub-save")?.addEventListener("click", async () => {
      const v = (id) => document.getElementById(id).value;
      const ok = await cmsMutate(
        "publication",
        "upsert",
        {
          id: editItem?.id,
          title: v("pub-title"),
          category: v("pub-cat"),
          external_url: v("pub-url"),
          video_url: v("pub-vid"),
          published_date: v("pub-date"),
          sort_order: Number(v("pub-ord") || 0),
          summary: v("pub-sum"),
          body: v("pub-body"),
          is_published: document.getElementById("pub-pub").checked
        },
        "Publication saved!"
      );
      if (ok) {
        state.editId.publications = null;
        renderWorkspace();
      }
    });
    ws.querySelectorAll("[data-pub-edit]").forEach(
      (b) => b.addEventListener("click", () => {
        state.editId.publications = Number(b.dataset.pubEdit);
        renderWorkspace();
        focusEditForm(ws);
      })
    );
    ws.querySelectorAll("[data-pub-toggle]").forEach(
      (b) => b.addEventListener(
        "click",
        () => cmsMutate("publication", "toggle_publish", { id: Number(b.dataset.pubToggle) }, "Updated.")
      )
    );
    ws.querySelectorAll("[data-pub-del]").forEach(
      (b) => b.addEventListener("click", () => {
        if (window.confirm("Delete this publication?")) cmsMutate("publication", "delete", { id: Number(b.dataset.pubDel) }, "Deleted.");
      })
    );
  }
  function renderMediaTab(ws) {
    const all = state.collections.media.filter((m) => {
      if (state.mediaFilter === "all") return true;
      if (state.mediaFilter === "image") return m.mime_type.startsWith("image/");
      if (state.mediaFilter === "Video") return m.mime_type.startsWith("video/") || m.category === "Video";
      return m.category === state.mediaFilter;
    }).filter((m) => !state.search || `${m.title} ${m.category} ${m.album}`.toLowerCase().includes(state.search));
    const pg = paginateItems(all, "media");
    ws.innerHTML = `
    <div class="panel">
      <div class="panel-head"><h3>Upload File to Media Library</h3></div>
      <div class="form-grid">
        <div class="field"><label>Title</label><input id="med-title" placeholder="Asset name" /></div>
        <div class="field"><label>Category</label>
          <select id="med-cat">
            <option value="Gallery">Gallery</option>
            <option value="Background">Background</option>
            <option value="Project">Project</option>
            <option value="Certificate">Certificate</option>
            <option value="CV">CV / Document</option>
            <option value="Video">Video</option>
          </select>
        </div>
        <div class="field full">
          <label>Select File (JPG, PNG, WebP, PDF, MP4/WebM up to 8 MB)</label>
          <div style="display:flex;gap:0.6rem;flex-wrap:wrap;align-items:center;">
            <input id="med-file" type="file" accept="image/*,application/pdf,video/*" style="flex:1;" />
            <button id="med-upload-btn" type="button" class="btn"><i class="fa-solid fa-upload"></i> Upload to Database</button>
          </div>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>Media Library (${all.length})</h3>
        <div style="display:flex;flex-wrap:wrap;gap:0.4rem;">
          ${["all", "image", "Gallery", "Background", "Certificate", "Video"].map(
      (f) => `<button type="button" class="btn btn-sm ${state.mediaFilter === f ? "" : "btn-secondary"}" data-med-filter="${f}">${f === "all" ? "All" : f}</button>`
    ).join("")}
        </div>
      </div>
      <div class="media-grid">
        ${pg.slice.map((m) => {
      const url = normalizeAssetUrl(m.file_url);
      const preview = m.mime_type.startsWith("image/") ? `<img src="${esc2(url)}" alt="${esc2(m.title)}" />` : `<div style="height:140px;display:flex;align-items:center;justify-content:center;background:rgba(15,23,42,0.55);border-radius:10px;margin-bottom:0.6rem;"><i class="fa-solid fa-file-lines fa-3x" style="color:#6ee7b7;"></i></div>`;
      return `<div class="media-card">
              ${preview}
              <input class="input-inline" data-med-name="${m.id}" value="${esc2(m.title)}" style="margin-bottom:0.4rem;" />
              <div class="adm-muted-note" style="font-size:0.75rem;margin-bottom:0.5rem;">${esc2(m.category)} &bull; ${Math.round((m.size_bytes || 0) / 1024)} KB</div>
              <div style="display:flex;flex-wrap:wrap;gap:0.35rem;">
                <button type="button" class="btn btn-sm" data-med-rename="${m.id}">Save Name</button>
                <button type="button" class="btn btn-sm btn-secondary" data-med-copy="${esc2(m.file_url)}">Copy URL</button>
                <button type="button" class="btn btn-sm btn-secondary" data-med-rep="${m.id}" title="Replace binary"><i class="fa-solid fa-arrows-rotate"></i></button>
                <button type="button" class="btn btn-sm btn-danger" data-med-del="${m.id}"><i class="fa-solid fa-trash"></i></button>
              </div>
            </div>`;
    }).join("")}
      </div>
      ${renderPaginationHtml("media", pg.page, pg.totalPages, all.length)}
    </div>
  `;
    ws.querySelectorAll("[data-med-filter]").forEach(
      (b) => b.addEventListener("click", () => {
        state.mediaFilter = b.dataset.medFilter;
        state.pageOffset.media = 1;
        renderWorkspace();
      })
    );
    document.getElementById("med-upload-btn")?.addEventListener("click", async () => {
      const file = document.getElementById("med-file").files?.[0];
      if (!file) {
        showToast("Select a file first.", true);
        return;
      }
      const title = document.getElementById("med-title").value.trim() || file.name;
      const category = document.getElementById("med-cat").value;
      try {
        showToast(`Uploading ${file.name}...`);
        await uploadMediaFile(file, { title, category });
        showToast("Uploaded cleanly!");
        await refreshDashboard();
      } catch (err) {
        showToast(err.message, true);
      }
    });
    ws.querySelectorAll("[data-med-rename]").forEach(
      (b) => b.addEventListener("click", () => {
        const id = Number(b.dataset.medRename);
        const title = ws.querySelector(`[data-med-name="${id}"]`).value.trim();
        cmsMutate("media", "rename", { id, title }, "Media renamed.");
      })
    );
    ws.querySelectorAll("[data-med-copy]").forEach(
      (b) => b.addEventListener("click", () => {
        navigator.clipboard?.writeText(b.dataset.medCopy || "");
        showToast("Copied file URL to clipboard.");
      })
    );
    ws.querySelectorAll("[data-med-rep]").forEach(
      (b) => b.addEventListener("click", () => {
        const id = Number(b.dataset.medRep);
        const picker = document.createElement("input");
        picker.type = "file";
        picker.onchange = async () => {
          const f = picker.files?.[0];
          if (!f) return;
          const { mimeType, base64Data } = await readFileAsBase64(f);
          await cmsMutate("media", "replace", { id, mimeType, base64Data }, "Media file replaced.");
        };
        picker.click();
      })
    );
    ws.querySelectorAll("[data-med-del]").forEach(
      (b) => b.addEventListener("click", () => {
        if (window.confirm("Delete this media asset permanently?")) {
          cmsMutate("media", "delete", { id: Number(b.dataset.medDel) }, "Media deleted.");
        }
      })
    );
  }
  function renderAppearanceTab(ws) {
    const activeTheme = state.appearanceDraft || state.collections.appearance;
    const pages = state.collections.pages;
    const previewUrl = state.appearanceDraft ? "/?preview=draft" : "/";
    const collectAppearance = () => ({
      primaryColor: document.getElementById("ap-primary").value,
      accentColor: document.getElementById("ap-accent").value,
      fontFamily: document.getElementById("ap-font").value,
      glassBlurPx: Number(document.getElementById("ap-blur").value || 18),
      animationsEnabled: document.getElementById("ap-anim").checked,
      showImpactStrip: document.getElementById("ap-imp").checked,
      showPillars: document.getElementById("ap-pil").checked,
      showQuotes: document.getElementById("ap-quo").checked,
      showMilestoneCard: document.getElementById("ap-mil").checked,
      footerCopyright: document.getElementById("ap-copy").value
    });
    ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>Theme, Glassmorphism &amp; Layout Controls ${state.appearanceDraft ? '<span class="badge draft">Draft Pending</span>' : '<span class="badge pub">Live</span>'}</h3>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;">
          <button id="ap-draft-btn" type="button" class="btn btn-sm btn-secondary">Save Draft</button>
          ${state.appearanceDraft ? '<button id="ap-discard-btn" type="button" class="btn btn-sm btn-secondary">Discard Draft</button>' : ""}
          ${state.hasPreviousAppearance ? '<button id="ap-revert-btn" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-rotate-left"></i> Revert Previous</button>' : ""}
          <button id="ap-publish-btn" type="button" class="btn"><i class="fa-solid fa-rocket"></i> Publish Theme</button>
        </div>
      </div>

      <div class="form-grid">
        <div class="field"><label>Primary Brand Color</label><input id="ap-primary" type="color" value="${esc2(activeTheme.primaryColor)}" /></div>
        <div class="field"><label>Accent Highlight Color</label><input id="ap-accent" type="color" value="${esc2(activeTheme.accentColor)}" /></div>
        <div class="field"><label>Font Family</label>
          <select id="ap-font">
            <option value="Poppins" ${activeTheme.fontFamily.includes("Poppins") ? "selected" : ""}>Poppins (Default)</option>
            <option value="'Inter', system-ui, sans-serif" ${activeTheme.fontFamily.includes("Inter") ? "selected" : ""}>Inter</option>
            <option value="'Outfit', 'Inter', sans-serif" ${activeTheme.fontFamily.includes("Outfit") ? "selected" : ""}>Outfit</option>
            <option value="system-ui, sans-serif" ${activeTheme.fontFamily.startsWith("system-ui") ? "selected" : ""}>System UI</option>
          </select>
        </div>
        <div class="field"><label>Glass Blur Strength (px)</label><input id="ap-blur" type="number" min="4" max="32" value="${activeTheme.glassBlurPx}" /></div>
        <div class="field full"><label>Footer Copyright Line</label><input id="ap-copy" value="${esc2(activeTheme.footerCopyright)}" /></div>
        <div class="field"><label class="checkbox-row"><input id="ap-anim" type="checkbox" ${activeTheme.animationsEnabled ? "checked" : ""} /> Enable Animations &amp; Parallax</label></div>
        <div class="field"><label class="checkbox-row"><input id="ap-imp" type="checkbox" ${activeTheme.showImpactStrip ? "checked" : ""} /> Show Impact Metrics Strip</label></div>
        <div class="field"><label class="checkbox-row"><input id="ap-pil" type="checkbox" ${activeTheme.showPillars ? "checked" : ""} /> Show Multidisciplinary Pillars</label></div>
        <div class="field"><label class="checkbox-row"><input id="ap-quo" type="checkbox" ${activeTheme.showQuotes ? "checked" : ""} /> Show Quotes Section</label></div>
        <div class="field"><label class="checkbox-row"><input id="ap-mil" type="checkbox" ${activeTheme.showMilestoneCard ? "checked" : ""} /> Show Milestone Card</label></div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head"><h3>Pages: Navigation Labels, Visibility &amp; Dynamic Backgrounds</h3></div>
      <div class="table-wrap"><table><thead><tr><th>Page Slug</th><th>Nav Label &amp; Visibility</th><th>Hero Title</th><th>Background Image URL</th><th>Save</th></tr></thead><tbody>
        ${pages.map(
      (pg) => `<tr>
              <td><strong>${esc2(pg.slug)}</strong><br /><span class="adm-muted-note">Order ${pg.sort_order}</span></td>
              <td>
                <input class="input-inline" data-pg-nav="${esc2(pg.slug)}" value="${esc2(pg.nav_label)}" style="margin-bottom:0.35rem;" />
                <label class="checkbox-row" style="font-size:0.78rem;"><input type="checkbox" data-pg-vis="${esc2(pg.slug)}" ${pg.is_visible ? "checked" : ""} /> Visible in Navbar</label>
              </td>
              <td><input class="input-inline" data-pg-hero="${esc2(pg.slug)}" value="${esc2(pg.hero_title)}" /></td>
              <td>
                <div style="display:flex;gap:0.35rem;align-items:center;">
                  <input id="pg-bg-inp-${esc2(pg.slug)}" class="input-inline" data-pg-bg="${esc2(pg.slug)}" value="${esc2(pg.background_image)}" />
                  <button type="button" class="btn btn-sm btn-secondary" data-pg-up="${esc2(pg.slug)}" title="Upload background"><i class="fa-solid fa-upload"></i></button>
                  <button type="button" class="btn btn-sm btn-secondary" data-pg-pick="${esc2(pg.slug)}" title="Pick from Media"><i class="fa-solid fa-images"></i></button>
                </div>
                <div style="margin-top:0.35rem;display:flex;align-items:center;gap:0.5rem;">
                  <span class="adm-muted-note" style="font-size:0.72rem;margin:0;">Overlay:</span>
                  <input class="input-inline" type="number" step="0.05" min="0" max="0.95" data-pg-ov="${esc2(pg.slug)}" value="${pg.overlay_opacity}" style="width:75px;" />
                </div>
              </td>
              <td><button type="button" class="btn btn-sm" data-pg-save="${esc2(pg.slug)}">Save Page</button></td>
            </tr>`
    ).join("")}
      </tbody></table></div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>Live Website Preview (${state.appearanceDraft ? "Draft Preview" : "Published Site"})</h3>
        <div style="display:flex;gap:0.5rem;">
          <button id="ap-reload-iframe" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-rotate"></i> Refresh Frame</button>
          <a href="${esc2(previewUrl)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm btn-secondary">Open in Tab</a>
        </div>
      </div>
      <div class="preview-frame-wrap">
        <iframe id="ap-preview-frame" title="Live Portfolio Preview" src="${esc2(previewUrl)}"></iframe>
      </div>
    </div>
  `;
    document.getElementById("ap-draft-btn")?.addEventListener(
      "click",
      () => cmsMutate("appearance", "save_draft", collectAppearance(), "Appearance draft saved! Preview below.")
    );
    document.getElementById("ap-publish-btn")?.addEventListener("click", async () => {
      const ok = await cmsMutate("appearance", "upsert", collectAppearance(), "Theme settings published to live site!");
      if (ok) document.getElementById("ap-preview-frame").src = `/?ts=${Date.now()}`;
    });
    document.getElementById("ap-discard-btn")?.addEventListener(
      "click",
      () => cmsMutate("appearance", "discard_draft", {}, "Draft discarded.")
    );
    document.getElementById("ap-revert-btn")?.addEventListener("click", () => {
      if (window.confirm("Revert theme appearance to the previous published version?")) {
        cmsMutate("appearance", "revert", {}, "Reverted to previous published theme.");
      }
    });
    document.getElementById("ap-reload-iframe")?.addEventListener("click", () => {
      const f = document.getElementById("ap-preview-frame");
      f.src = `${previewUrl}${previewUrl.includes("?") ? "&" : "?"}ts=${Date.now()}`;
    });
    ws.querySelectorAll("[data-pg-up]").forEach(
      (b) => b.addEventListener("click", () => {
        const slug = b.dataset.pgUp || "";
        triggerSingleUploadAndSet(`pg-bg-inp-${slug}`, "Background");
      })
    );
    ws.querySelectorAll("[data-pg-pick]").forEach(
      (b) => b.addEventListener("click", () => {
        const slug = b.dataset.pgPick || "";
        openMediaPickerModal((url) => {
          const inp = document.getElementById(`pg-bg-inp-${slug}`);
          if (inp) inp.value = url;
        }, true);
      })
    );
    ws.querySelectorAll("[data-pg-save]").forEach(
      (b) => b.addEventListener("click", () => {
        const slug = b.dataset.pgSave || "";
        const existing = pages.find((p) => p.slug === slug);
        if (!existing) return;
        const nav_label = ws.querySelector(`[data-pg-nav="${slug}"]`).value;
        const is_visible = ws.querySelector(`[data-pg-vis="${slug}"]`).checked;
        const hero_title = ws.querySelector(`[data-pg-hero="${slug}"]`).value;
        const background_image = ws.querySelector(`[data-pg-bg="${slug}"]`).value;
        const overlay_opacity = Number(ws.querySelector(`[data-pg-ov="${slug}"]`).value || 0.72);
        cmsMutate(
          "page",
          "upsert",
          { ...existing, nav_label, is_visible, hero_title, background_image, overlay_opacity },
          `Updated page "${slug}"!`
        );
      })
    );
  }
  function renderInboxTab(ws) {
    const now = Date.now();
    const cs = state.collections.contactSettings;
    const subjects = Array.from(new Set(state.collections.contacts.map((c) => c.subject || "General Inquiry")));
    const filtered = state.collections.contacts.filter((c) => {
      if (state.inboxFilter === "unread") return c.status === "unread" && !c.archived;
      if (state.inboxFilter === "archived") return c.archived;
      return !c.archived;
    }).filter((c) => state.inboxSubjectFilter === "all" || (c.subject || "General Inquiry") === state.inboxSubjectFilter).filter((c) => {
      if (state.inboxDateFilter === "all") return true;
      const ageMs = now - new Date(c.created_at).getTime();
      if (state.inboxDateFilter === "today") return ageMs <= 864e5;
      if (state.inboxDateFilter === "7d") return ageMs <= 7 * 864e5;
      return ageMs <= 30 * 864e5;
    }).filter(
      (c) => !state.search || `${c.name} ${c.email} ${c.organization || ""} ${c.subject || ""} ${c.message}`.toLowerCase().includes(state.search)
    );
    const pg = paginateItems(filtered, "inbox");
    ws.innerHTML = `
    <div class="panel">
      <div class="panel-head">
        <h3>Protected Contact Page &amp; Email Delivery Settings</h3>
        <button id="cs-save-btn" type="button" class="btn btn-sm"><i class="fa-solid fa-floppy-disk"></i> Save Contact Settings</button>
      </div>
      <p class="adm-muted-note">
        ${state.smtpConfigured ? `<i class="fa-solid fa-circle-check" style="color:#6ee7b7;"></i> Active Server Provider: <strong>${esc2(state.emailProvider.toUpperCase())}</strong>. Notification &amp; confirmation emails dispatch server-side.` : '<i class="fa-solid fa-triangle-exclamation" style="color:#fcd34d;"></i> No outbound email API key/SMTP configured in <code>.env</code> (<code>RESEND_API_KEY</code>, <code>BREVO_API_KEY</code>, <code>SENDGRID_API_KEY</code>, or <code>SMTP_HOST</code>). Inquiries are retained safely in Neon DB with status <code>pending_configuration</code>.'}
      </p>
      <div class="form-grid">
        <div class="field"><label>Protected Destination Email *</label><input id="cs-dest" type="email" value="${esc2(cs.destinationEmail)}" /></div>
        <div class="field"><label>Role Displayed on Contact Page</label><input id="cs-role" value="${esc2(cs.roleTitle)}" /></div>
        <div class="field"><label>Organization</label><input id="cs-org" value="${esc2(cs.organizationName)}" /></div>
        <div class="field"><label>Location</label><input id="cs-loc" value="${esc2(cs.locationText)}" /></div>
        <div class="field full"><label>Contact Hero Heading</label><input id="cs-htitle" value="${esc2(cs.heroTitle)}" /></div>
        <div class="field full"><label>Availability Banner Text</label><textarea id="cs-avail" style="min-height:66px;">${esc2(cs.availabilityText)}</textarea></div>
        <div class="field"><label class="checkbox-row"><input id="cs-showform" type="checkbox" ${cs.showContactForm ? "checked" : ""} /> Public Contact Form Enabled</label></div>
        <div class="field">
          <label class="checkbox-row"><input id="cs-notif" type="checkbox" ${cs.emailNotificationsEnabled ? "checked" : ""} /> Send Email Notification to Destination</label>
          <label class="checkbox-row"><input id="cs-confirm" type="checkbox" ${cs.sendConfirmationEmail ? "checked" : ""} /> Send Visitor Auto-Confirmation Email</label>
        </div>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>Contact Inbox (${filtered.length})</h3>
        <div style="display:flex;flex-wrap:wrap;gap:0.45rem;align-items:center;">
          ${["all", "unread", "archived"].map(
      (f) => `<button type="button" class="btn btn-sm ${state.inboxFilter === f ? "" : "btn-secondary"}" data-inb-f="${f}">${f === "all" ? "Active" : f === "unread" ? "Unread" : "Archived"}</button>`
    ).join("")}
          <select id="inb-subj-sel" class="input-inline" style="width:auto;">
            <option value="all">All Subjects</option>
            ${subjects.map((sub) => `<option value="${esc2(sub)}" ${state.inboxSubjectFilter === sub ? "selected" : ""}>${esc2(sub)}</option>`).join("")}
          </select>
          <select id="inb-date-sel" class="input-inline" style="width:auto;">
            <option value="all" ${state.inboxDateFilter === "all" ? "selected" : ""}>Any Date</option>
            <option value="today" ${state.inboxDateFilter === "today" ? "selected" : ""}>Last 24h</option>
            <option value="7d" ${state.inboxDateFilter === "7d" ? "selected" : ""}>Last 7 Days</option>
            <option value="30d" ${state.inboxDateFilter === "30d" ? "selected" : ""}>Last 30 Days</option>
          </select>
        </div>
      </div>
      <div class="table-wrap"><table><thead><tr><th>Sender &amp; Org</th><th>Subject &amp; Preview</th><th>Inbox / Email Status</th><th>Date</th><th>Actions</th></tr></thead><tbody>
        ${pg.slice.length === 0 ? '<tr><td colspan="5" style="text-align:center;color:#94a3b8;">No messages match your filter.</td></tr>' : pg.slice.map(
      (c) => `<tr>
                    <td><strong>${esc2(c.name)}</strong>${c.organization ? `<br /><span class="adm-muted-note">${esc2(c.organization)}</span>` : ""}<br /><a href="mailto:${esc2(c.email)}" style="color:#6ee7b7;font-size:0.8rem;">${esc2(c.email)}</a></td>
                    <td style="max-width:340px;"><span class="badge" style="margin-bottom:0.25rem;">${esc2(c.subject || "General Inquiry")}</span><br />${esc2(c.message.slice(0, 100))}${c.message.length > 100 ? "..." : ""}</td>
                    <td>
                      <span class="badge ${c.status === "unread" ? "unread" : "pub"}">${esc2(c.status)}</span><br />
                      <span class="adm-muted-note" style="font-size:0.72rem;">Email: ${esc2(c.email_delivery_status || "pending")}</span>
                    </td>
                    <td style="white-space:nowrap;">${esc2(formatDate(c.created_at))}</td>
                    <td style="white-space:nowrap;">
                      <button type="button" class="btn btn-sm" data-inb-open="${c.id}">View</button>
                      <button type="button" class="btn btn-sm btn-secondary" data-inb-retry="${c.id}" title="Retry Email Dispatch"><i class="fa-solid fa-paper-plane"></i></button>
                      <button type="button" class="btn btn-sm btn-secondary" data-inb-read="${c.id}">${c.status === "unread" ? "Read" : "Unread"}</button>
                      <button type="button" class="btn btn-sm btn-secondary" data-inb-arch="${c.id}">${c.archived ? "Restore" : "Archive"}</button>
                      <button type="button" class="btn btn-sm btn-danger" data-inb-del="${c.id}">Delete</button>
                    </td>
                  </tr>`
    ).join("")}
      </tbody></table></div>
      ${renderPaginationHtml("inbox", pg.page, pg.totalPages, filtered.length)}
    </div>
  `;
    document.getElementById("cs-save-btn")?.addEventListener("click", () => {
      const v = (id) => document.getElementById(id).value;
      cmsMutate(
        "contact_settings",
        "upsert",
        {
          ...cs,
          destinationEmail: v("cs-dest"),
          roleTitle: v("cs-role"),
          organizationName: v("cs-org"),
          locationText: v("cs-loc"),
          heroTitle: v("cs-htitle"),
          availabilityText: v("cs-avail"),
          showContactForm: document.getElementById("cs-showform").checked,
          emailNotificationsEnabled: document.getElementById("cs-notif").checked,
          sendConfirmationEmail: document.getElementById("cs-confirm").checked
        },
        "Protected Contact settings saved!"
      );
    });
    ws.querySelectorAll("[data-inb-f]").forEach(
      (b) => b.addEventListener("click", () => {
        state.inboxFilter = b.dataset.inbF;
        state.pageOffset.inbox = 1;
        renderWorkspace();
      })
    );
    document.getElementById("inb-subj-sel")?.addEventListener("change", (e) => {
      state.inboxSubjectFilter = e.target.value;
      state.pageOffset.inbox = 1;
      renderWorkspace();
    });
    document.getElementById("inb-date-sel")?.addEventListener("change", (e) => {
      state.inboxDateFilter = e.target.value;
      state.pageOffset.inbox = 1;
      renderWorkspace();
    });
    ws.querySelectorAll("[data-inb-open]").forEach(
      (b) => b.addEventListener("click", async () => {
        const id = Number(b.dataset.inbOpen);
        const msg = state.collections.contacts.find((c) => c.id === id);
        if (!msg) return;
        if (msg.status === "unread") {
          await cmsMutate("contact", "upsert", { id, status: "read", archived: msg.archived });
        }
        openModal(
          `Message: ${msg.subject || "Inquiry"}`,
          `<div style="display:grid;gap:0.85rem;">
          <div class="adm-muted-note" style="margin:0;">
            From: <strong style="color:#f8fafc;">${esc2(msg.name)}</strong> (&lt;${esc2(msg.email)}&gt;)
            ${msg.organization ? ` &bull; Org: ${esc2(msg.organization)}` : ""}<br />
            Date: ${esc2(formatDate(msg.created_at))} &bull; Delivery Status: <strong>${esc2(msg.email_delivery_status || "pending")}</strong>
            ${msg.email_delivery_error ? `<br /><span style="color:#fda4af;">Delivery note: ${esc2(msg.email_delivery_error)}</span>` : ""}
          </div>
          <div style="background:rgba(15,23,42,0.55);border:1px solid rgba(148,163,184,0.2);border-radius:10px;padding:1rem;color:#f1f5f9;white-space:pre-wrap;line-height:1.65;">${esc2(msg.message)}</div>
          <div style="display:flex;gap:0.6rem;flex-wrap:wrap;">
            <a href="mailto:${esc2(msg.email)}?subject=${encodeURIComponent("Re: " + (msg.subject || "Portfolio Inquiry"))}" class="btn btn-sm"><i class="fa-solid fa-reply"></i> Reply via Email Client</a>
            <button type="button" class="btn btn-sm btn-secondary" onclick="document.querySelector('[data-inb-retry=\\'${msg.id}\\']')?.click()">Retry Server Dispatch</button>
          </div>
        </div>`
        );
      })
    );
    ws.querySelectorAll("[data-inb-retry]").forEach(
      (b) => b.addEventListener("click", () => {
        cmsMutate("contact", "retry_email", { id: Number(b.dataset.inbRetry) }, "Email dispatch re-evaluated.");
      })
    );
    ws.querySelectorAll("[data-inb-read]").forEach(
      (b) => b.addEventListener("click", () => {
        const msg = state.collections.contacts.find((c) => c.id === Number(b.dataset.inbRead));
        if (!msg) return;
        cmsMutate("contact", "upsert", { id: msg.id, status: msg.status === "unread" ? "read" : "unread", archived: msg.archived }, "Updated.");
      })
    );
    ws.querySelectorAll("[data-inb-arch]").forEach(
      (b) => b.addEventListener("click", () => {
        const msg = state.collections.contacts.find((c) => c.id === Number(b.dataset.inbArch));
        if (!msg) return;
        cmsMutate("contact", "upsert", { id: msg.id, status: msg.status, archived: !msg.archived }, msg.archived ? "Restored to active inbox." : "Message archived.");
      })
    );
    ws.querySelectorAll("[data-inb-del]").forEach(
      (b) => b.addEventListener("click", () => {
        if (window.confirm("Delete this contact inquiry permanently?")) {
          cmsMutate("contact", "delete", { id: Number(b.dataset.inbDel) }, "Message deleted.");
        }
      })
    );
  }
  function renderSecurityTab(ws) {
    const logs = state.stats.recentActivity.filter(
      (a) => !state.auditSearch || `${a.action} ${a.entity_type} ${a.details}`.toLowerCase().includes(state.auditSearch)
    );
    const pg = paginateItems(logs, "audit");
    ws.innerHTML = `
    <div class="form-grid">
      <div class="panel">
        <div class="panel-head"><h3>Change Administrator Password</h3></div>
        <div class="field"><label>Current Password</label><input id="sec-cur-pw" type="password" /></div>
        <div class="field"><label>New Password (min 8 characters)</label><input id="sec-new-pw" type="password" minlength="8" /></div>
        <button id="sec-pw-btn" type="button" class="btn"><i class="fa-solid fa-key"></i> Update Password</button>
      </div>

      <div class="panel">
        <div class="panel-head"><h3>JSON Backup &amp; Restore</h3></div>
        <p class="adm-muted-note">Export the full portfolio database snapshot as JSON, or restore a previous snapshot cleanly.</p>
        <div style="display:flex;flex-wrap:wrap;gap:0.6rem;margin-bottom:0.85rem;">
          <button id="sec-export-btn" type="button" class="btn btn-sm"><i class="fa-solid fa-download"></i> Export Full JSON Backup</button>
        </div>
        <div class="field">
          <label>Restore From JSON Snapshot</label>
          <input id="sec-restore-file" type="file" accept="application/json" />
        </div>
        <button id="sec-restore-btn" type="button" class="btn btn-sm btn-secondary"><i class="fa-solid fa-upload"></i> Restore Backup</button>
      </div>
    </div>

    <div class="panel">
      <div class="panel-head">
        <h3>Security Audit Logs (${logs.length})</h3>
        <input id="sec-audit-filter" class="input-inline" placeholder="Filter audit logs..." value="${esc2(state.auditSearch)}" style="max-width:240px;" />
      </div>
      <div class="table-wrap"><table><thead><tr><th>Timestamp</th><th>Admin</th><th>Action</th><th>Target</th><th>Details</th></tr></thead><tbody>
        ${pg.slice.map(
      (a) => `<tr>
              <td style="white-space:nowrap;">${esc2(formatDate(a.created_at))}</td>
              <td>${esc2(a.admin_username)}</td>
              <td><span class="badge">${esc2(a.action)}</span></td>
              <td>${esc2(a.entity_type)} #${esc2(a.entity_id)}</td>
              <td>${esc2(a.details)}</td>
            </tr>`
    ).join("")}
      </tbody></table></div>
      ${renderPaginationHtml("audit", pg.page, pg.totalPages, logs.length)}
    </div>
  `;
    document.getElementById("sec-audit-filter")?.addEventListener("input", (e) => {
      state.auditSearch = e.target.value.trim().toLowerCase();
      state.pageOffset.audit = 1;
      renderWorkspace();
    });
    document.getElementById("sec-pw-btn")?.addEventListener("click", async () => {
      const currentPassword = document.getElementById("sec-cur-pw").value;
      const newPassword = document.getElementById("sec-new-pw").value;
      if (!currentPassword || newPassword.length < 8) {
        showToast("Enter current password and a new password (min 8 chars).", true);
        return;
      }
      const ok = await cmsMutate("password", "upsert", { currentPassword, newPassword }, "Password changed successfully!");
      if (ok) {
        document.getElementById("sec-cur-pw").value = "";
        document.getElementById("sec-new-pw").value = "";
      }
    });
    document.getElementById("sec-export-btn")?.addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state.collections, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `honore-portfolio-backup-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Backup JSON downloaded.");
    });
    document.getElementById("sec-restore-btn")?.addEventListener("click", async () => {
      const file = document.getElementById("sec-restore-file").files?.[0];
      if (!file) {
        showToast("Select a backup JSON file first.", true);
        return;
      }
      if (!window.confirm("Restoring a JSON snapshot will overwrite current portfolio profile, theme, and pages. Continue?")) return;
      try {
        const parsed = JSON.parse(await file.text());
        await cmsMutate("restore", "upsert", parsed, "Portfolio restored cleanly from JSON backup!");
      } catch (err) {
        showToast(err.message, true);
      }
    });
  }
  document.addEventListener("DOMContentLoaded", () => {
    setupShellListeners();
    void checkSessionAndBoot();
  });
})();
//# sourceMappingURL=admin.js.map
