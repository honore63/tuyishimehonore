"use strict";
(() => {
  var __defProp = Object.defineProperty;
  var __defNormalProp = (obj, key, value) => key in obj ? __defProp(obj, key, { enumerable: true, configurable: true, writable: true, value }) : obj[key] = value;
  var __publicField = (obj, key, value) => __defNormalProp(obj, typeof key !== "symbol" ? key + "" : key, value);

  // src/frontend/i18n.ts
  var HONORE_TRANSLATIONS = {
    en: {
      "nav-home": "Home",
      "nav-about": "About Me",
      "nav-gallery": "Gallery",
      "nav-roles": "Experience",
      "nav-dev": "Skills",
      "nav-edu": "Education",
      "nav-proj": "Projects",
      "nav-cv": "CV",
      "nav-min": "Publications",
      "nav-contact": "Contact",
      "acc-language": "Language / Langue",
      "acc-font-size": "Font Size",
      "acc-font-type": "Font Type",
      "acc-reader": "Screen Reader",
      "acc-enable-tts": "Enable Text-to-Speech",
      "chat-greeting": "Hi! I'm Honore's AI assistant. Ask me anything about his work, projects, or credentials.",
      "chat-placeholder": "Ask me anything about Honore...",
      "hero-title": "Honore Tuyishime",
      "hero-headline": "Empowering Education Through Technology, Innovation and Digital Transformation.",
      "hero-intro": "I am Honore Tuyishime, an ICT educator, IT manager, full-stack developer and educational technology innovator passionate about transforming teaching and learning through technology, artificial intelligence and innovative digital solutions.",
      "hero-subtitle": "ICT Teacher & IT Manager | Full-Stack Developer | STEM & EdTech Educator",
      "hero-cta-exp": "View Experience",
      "hero-cta-proj": "Explore My Work",
      "hero-cta-cv": "View My CV",
      "contact-btn": "Contact Me",
      "about-title": "About Me",
      "services-title": "My Services",
      "service-reg": "Academic Registration",
      "service-dev": "Full-Stack Development",
      "service-edu": "ICT Training",
      "prof-title": "Who is Tuyishime Honore?",
      "prof-desc": "Honore is a dedicated developer, teacher, and ICT professional committed to educational excellence.",
      "skills-title": "Professional Skills",
      "footer-brand": "Educator \u2022 Innovator \u2022 Leader",
      "footer-links": "Quick Links",
      "footer-roles": "Professional Roles",
      "footer-contact": "Get In Touch",
      "form-name": "Your Name",
      "form-email": "Your Email",
      "form-msg": "Your Message",
      "form-send": "Send Message",
      "msg-success": "Message sent successfully! Honore will get back to you soon.",
      "msg-error": "Unable to send message right now. Please email tuyishimehonore63@gmail.com directly.",
      "cv-fact-name": "Full Name",
      "cv-fact-role": "Current Role",
      "cv-fact-path": "Academic Path",
      "cv-fact-loc": "Location",
      "cv-hub-title": "Interactive Document Center",
      "cv-cv-desc": "My full, up-to-date professional CV detailing work experience, academic history, skills, languages, publications, and references.",
      "btn-view": "View CV",
      "btn-download": "Download",
      "proj-subtitle": "Innovative web applications and digital platforms developed to revolutionize educational planning and student engagement.",
      "proj-dlp-title": "21st Century Lesson Plan Generator",
      "proj-dlp-desc": "AI-powered lesson planning platform for Rwandan schools that automates REB-standard lesson plans using the 5Es instructional model with one click.",
      "proj-hub-title": "ICT Education Hub",
      "proj-hub-desc": "An influential YouTube channel dedicated to pedagogical digital transformation. Features expert tutorials for seamless technology integration in modern classrooms.",
      "proj-marks-title": "RMS Marks Information System (RMS MIS)",
      "proj-marks-desc": "A comprehensive school information platform for Rukara Model School featuring Examination Centre, Digital Library, Continuous Assessment, report cards generation, and performance analytics.",
      "btn-launch": "Launch Application",
      "btn-explore": "Explore Channel",
      "about-subtitle": "Dedicated to transforming education in Rwanda through innovative technology integration, empowering both teachers and students with the digital skills needed for a brighter future.",
      "about-card-bg": "Background",
      "about-card-edu": "Education & Growth",
      "about-card-train": "Training & Impact",
      "about-card-tech": "Technical Expertise",
      "about-card-lang": "Languages",
      "about-card-contact": "Personal & Contact",
      "about-card-hobbies": "Hobbies & Interests",
      "prof-job": "ICT Teacher & IT Manager | Full-Stack Developer | EdTech Innovator",
      "prof-intro": "I am a passionate educator, IT manager, and software developer dedicated to transforming education in Rwanda through Information and Communication Technology (ICT), artificial intelligence, and digital innovation.",
      "prof-current": 'I currently serve as <strong>ICT Teacher &amp; IT Manager</strong> at <strong>Excel International Academy (EIA)</strong> (October 2026 \u2013 Present), where I teach ICT and manage IT infrastructure. Previously, I served at <a href="https://rukaramodelschool.com/" target="_blank" rel="noopener noreferrer">Rukara Model School of Sciences and Mathematics</a> (Sept 2024 \u2013 October 2026), and I am pursuing Computer Science and Physics Education at <a href="https://ulk.ac.rw" target="_blank" rel="noopener noreferrer">ULK, Gisenyi Campus</a>.',
      "prof-trainer": 'I also work as an ICT Trainer at <a href="https://www.pisquareltd.com/" target="_blank" rel="noopener noreferrer">PiSquare</a> with the support of <a href="https://edify.org" target="_blank" rel="noopener noreferrer">Edify</a>, where I train teachers and students in digital skills and technology integration. In addition, I facilitate Continuous Professional Development (CPD) at my school, helping teachers integrate ICT into teaching and learning.',
      "prof-training": 'I have participated in several professional trainings including the Primary Teaching Residency Program Pilot (<a href="https://www.mineduc.gov.rw/news-detail/primary-teacher-residency-pilot-program-for-ttcs-launched" target="_blank" rel="noopener noreferrer">Read More</a>), facilitated by <a href="https://www.fsu.edu" target="_blank" rel="noopener noreferrer">Florida State University</a>, <a href="https://bridge2rwanda.org" target="_blank" rel="noopener noreferrer">Bridge2Rwanda</a>, <a href="https://mastercardfdn.org/en/partners/inspire-educate-and-empower-iee-rwanda/" target="_blank" rel="noopener noreferrer">Inspire Educator and Empower Rwanda (IEE)</a>, <a href="https://www.rainwatercharitablefoundation.org" target="_blank" rel="noopener noreferrer">Rainwater Charitable Foundation</a>, <a href="https://www.mineduc.gov.rw" target="_blank" rel="noopener noreferrer">Ministry of Education Rwanda</a>, and <a href="https://www.reb.gov.rw/" target="_blank" rel="noopener noreferrer">Rwanda Basic Education Board (REB)</a>.',
      "prof-ministry": "Beyond education, I am dedicated to serving God and the community through transformational teaching, discipleship, and a heart-led commitment to service, as commissioned in the Holy Scriptures:",
      "footer-brand-desc": "Honore is a dedicated developer, teacher, ICT professional, student of Computer Science and Physics Education and Theology, discipleship mentor, and servant of God, who received salvation by God\u2019s grace, not by works. He is passionate about transforming education through technology, empowering communities, and fulfilling Acts 1:8 and Matthew 28:19 through evangelism, discipleship, teaching, and Christ-centered service.",
      "footer-faq-title": "Frequently Asked Questions",
      "faq-q1": "How can I contact Honore for ICT training?",
      "faq-a1": 'You can reach out via the <a href="contact.html">Contact Page</a> or via email directly at tuyishimehonore63@gmail.com.',
      "faq-q2": "Where can I find Honore's latest projects?",
      "faq-a2": 'All active projects, including the Digital Lesson Plan and ICT Hub, are showcased in the <a href="projects.html">Projects Showcase</a>.',
      "faq-q3": "Is Honore available for professional consultations?",
      "faq-a3": 'Yes, Honore provides consultations on EdTech and school digitization. Connect with him through the <i class="fa-brands fa-whatsapp"></i> WhatsApp Channel.',
      "faq-q4": "Where can I watch Honore's preaching and homiletics lessons?",
      "faq-a4": 'You can reach out to Honore and watch his homiletics lessons and preaching at Promise Bible Center (PBC) on this <a href="https://youtu.be/9FSDNYlUieU?si=j-H62Ybqfr5esCMJ" target="_blank" rel="noopener noreferrer">YouTube link</a>.',
      "home-pillars-title": "Core Areas of Excellence",
      "home-pillars-sub": "Combining classroom STEM pedagogy, national ICT capacity-building, modern TypeScript software engineering, and faith-driven leadership.",
      "pillar-1-title": "STEM & EdTech Teaching",
      "pillar-1-desc": "Delivering learner-centered Science, Mathematics, and ICT instruction at Rukara Model School using interactive labs and 5Es methodology.",
      "pillar-2-title": "Teacher ICT Training",
      "pillar-2-desc": "Empowering 100+ primary and secondary educators with practical digital literacy through PISQUARE and Edify.",
      "pillar-3-title": "TypeScript & Web Systems",
      "pillar-3-desc": "Building resilient educational platforms including RMS Marks Information System and Digital Lesson Plan with TypeScript, JS, and Neon PostgreSQL."
    },
    fr: {
      "nav-home": "Accueil",
      "nav-about": "\xC0 Propos",
      "nav-gallery": "Galerie",
      "nav-roles": "R\xF4les",
      "nav-dev": "D\xE9veloppement",
      "nav-edu": "\xC9ducation",
      "nav-proj": "Projets",
      "nav-cv": "CV",
      "nav-min": "Minist\xE8re",
      "nav-contact": "Contact",
      "acc-language": "Langue / Language",
      "acc-font-size": "Taille de police",
      "acc-font-type": "Type de police",
      "acc-reader": "Lecteur d'\xE9cran",
      "acc-enable-tts": "Activer la synth\xE8se vocale",
      "chat-greeting": "Bonjour ! Je suis l'assistant IA d'Honore. Posez-moi des questions sur son travail, ses projets ou son parcours.",
      "chat-placeholder": "Posez-moi des questions sur Honore...",
      "hero-title": "Honore Tuyishime",
      "hero-headline": "Transformer l'\xC9ducation par la Technologie, l'Innovation et la Transformation Num\xE9rique.",
      "hero-intro": "Je suis Honore Tuyishime, enseignant en TIC, responsable informatique, d\xE9veloppeur full-stack et innovateur EdTech passionn\xE9 par la transformation de l'enseignement gr\xE2ce \xE0 la technologie et \xE0 l'intelligence artificielle.",
      "hero-subtitle": "Enseignant TIC & Responsable IT | D\xE9veloppeur Full-Stack | \xC9ducateur STEM",
      "hero-cta-exp": "Voir l'exp\xE9rience",
      "hero-cta-proj": "Explorer mes projets",
      "hero-cta-cv": "Voir mon CV",
      "contact-btn": "Contactez-moi",
      "about-title": "\xC0 Propos de Moi",
      "services-title": "Mes Services",
      "service-reg": "Gestion Acad\xE9mique",
      "service-dev": "D\xE9veloppement Full-Stack",
      "service-edu": "Formation en TIC",
      "prof-title": "Qui est Tuyishime Honore ?",
      "prof-desc": "Honore est un d\xE9veloppeur, enseignant et professionnel des TIC d\xE9vou\xE9, engag\xE9 envers l'excellence \xE9ducative.",
      "skills-title": "Comp\xE9tences Professionnelles",
      "footer-brand": "\xC9ducateur \u2022 Innovateur \u2022 Leader",
      "footer-links": "Liens Rapides",
      "footer-roles": "R\xF4les Professionnels",
      "footer-contact": "Contactez-moi",
      "form-name": "Votre Nom",
      "form-email": "Votre Email",
      "form-msg": "Votre Message",
      "form-send": "Envoyer le Message",
      "msg-success": "Message envoy\xE9 avec succ\xE8s !",
      "msg-error": "Impossible d'envoyer le message pour le moment. \xC9crivez \xE0 tuyishimehonore63@gmail.com.",
      "cv-fact-name": "Nom Complet",
      "cv-fact-role": "R\xF4le Actuel",
      "cv-fact-path": "Parcours Acad\xE9mique",
      "cv-fact-loc": "Emplacement",
      "cv-hub-title": "Centre de Documents Interactif",
      "cv-cv-desc": "Mon CV professionnel complet et \xE0 jour d\xE9taillant l'exp\xE9rience de travail, le parcours acad\xE9mique, les comp\xE9tences, les langues, les publications et les r\xE9f\xE9rences.",
      "btn-view": "Voir le CV",
      "btn-download": "T\xE9l\xE9charger",
      "proj-subtitle": "Applications web innovantes et plateformes num\xE9riques d\xE9velopp\xE9es pour r\xE9volutionner la planification p\xE9dagogique et l'engagement des \xE9tudiants.",
      "proj-dlp-title": "G\xE9n\xE9rateur de Plans de Le\xE7on 21e Si\xE8cle",
      "proj-dlp-desc": "Plateforme aliment\xE9e par l'IA pour les \xE9coles rwandaises automatisant la cr\xE9ation de plans de le\xE7on conformes au mod\xE8le des 5E.",
      "proj-hub-title": "Hub d'\xC9ducation TIC",
      "proj-hub-desc": "Une cha\xEEne YouTube influente d\xE9di\xE9e \xE0 la transformation num\xE9rique p\xE9dagogique, proposant des tutoriels pratiques pour les classes modernes.",
      "proj-marks-title": "Syst\xE8me d\u2019Information des Notes RMS (RMS MIS)",
      "proj-marks-desc": "Une plateforme scolaire compl\xE8te pour Rukara Model School comprenant un centre d'examen, une biblioth\xE8que num\xE9rique, l'\xE9valuation continue et la g\xE9n\xE9ration de bulletins.",
      "btn-launch": "Lancer l'Application",
      "btn-explore": "Explorer la Cha\xEEne",
      "about-subtitle": "D\xE9di\xE9 \xE0 la transformation de l'\xE9ducation au Rwanda gr\xE2ce \xE0 l'int\xE9gration de technologies innovantes, autonomisant les enseignants et les \xE9tudiants avec les comp\xE9tences num\xE9riques n\xE9cessaires pour un avenir meilleur.",
      "about-card-bg": "Parcours",
      "about-card-edu": "\xC9ducation et Croissance",
      "about-card-train": "Formation et Impact",
      "about-card-tech": "Expertise Technique",
      "about-card-lang": "Langues",
      "about-card-contact": "Personnel et Contact",
      "about-card-hobbies": "Loisirs et Int\xE9r\xEAts",
      "prof-job": "Enseignant TIC & Responsable IT | D\xE9veloppeur Full-Stack | Innovateur EdTech",
      "prof-intro": "Je suis un \xE9ducateur, responsable informatique et d\xE9veloppeur passionn\xE9 d\xE9di\xE9 \xE0 la transformation de l'\xE9ducation au Rwanda gr\xE2ce aux TIC et \xE0 l'innovation num\xE9rique.",
      "prof-current": 'Je sers actuellement comme <strong>Enseignant TIC &amp; Responsable IT</strong> \xE0 <strong>Excel International Academy (EIA)</strong> (depuis octobre 2026). Auparavant, j\u2019ai enseign\xE9 \xE0 la <a href="https://rukaramodelschool.com/" target="_blank" rel="noopener noreferrer">Rukara Model School</a> (sept. 2024 \u2013 oct. 2026) et je poursuis mes \xE9tudes \xE0 l\u2019<a href="https://ulk.ac.rw" target="_blank" rel="noopener noreferrer">ULK</a>.',
      "prof-trainer": 'Je travaille \xE9galement comme formateur TIC chez <a href="https://www.pisquareltd.com/" target="_blank" rel="noopener noreferrer">PiSquare</a> avec le soutien d\u2019<a href="https://edify.org" target="_blank" rel="noopener noreferrer">Edify</a>, o\xF9 je forme des enseignants et des \xE9tudiants aux comp\xE9tences num\xE9riques et \xE0 l\u2019int\xE9gration technologique.',
      "prof-training": 'J\u2019ai particip\xE9 \xE0 plusieurs formations professionnelles, notamment le programme pilote PTRP (<a href="https://www.mineduc.gov.rw/news-detail/primary-teacher-residency-pilot-program-for-ttcs-launched" target="_blank" rel="noopener noreferrer">Lire plus</a>), facilit\xE9 par l\u2019<a href="https://www.fsu.edu" target="_blank" rel="noopener noreferrer">Universit\xE9 d\u2019\xC9tat de Floride</a>, <a href="https://bridge2rwanda.org" target="_blank" rel="noopener noreferrer">Bridge2Rwanda</a>, <a href="https://mastercardfdn.org/en/partners/inspire-educate-and-empower-iee-rwanda/" target="_blank" rel="noopener noreferrer">IEE Rwanda</a>, <a href="https://www.rainwatercharitablefoundation.org" target="_blank" rel="noopener noreferrer">Rainwater Charitable Foundation</a>, le <a href="https://www.mineduc.gov.rw" target="_blank" rel="noopener noreferrer">MINEDUC</a> et le <a href="https://www.reb.gov.rw/" target="_blank" rel="noopener noreferrer">REB</a>.',
      "prof-ministry": "Au-del\xE0 de l'\xE9ducation, je me consacre \xE0 servir Dieu et la communaut\xE9 par un enseignement transformationnel, le discipulat et un engagement de service guid\xE9 par le c\u0153ur, comme commissionn\xE9 dans les Saintes \xC9critures :",
      "footer-brand-desc": "Honore est un d\xE9veloppeur, enseignant et professionnel des TIC d\xE9vou\xE9, \xE9tudiant en informatique, physique et th\xE9ologie, mentor en discipulat et serviteur de Dieu. Il est passionn\xE9 par la transformation de l'\xE9ducation par la technologie et l'accomplissement d'Actes 1:8 et Matthieu 28:19.",
      "footer-faq-title": "Questions Fr\xE9quemment Pos\xE9es",
      "faq-q1": "Comment puis-je contacter Honore pour une formation en TIC ?",
      "faq-a1": 'Vous pouvez nous contacter via la <a href="contact.html">Page de Contact</a> ou par e-mail directement \xE0 tuyishimehonore63@gmail.com.',
      "faq-q2": "O\xF9 puis-je trouver les derniers projets d'Honore ?",
      "faq-a2": 'Tous les projets actifs, y compris le Plan de Le\xE7on Num\xE9rique et le Hub TIC, sont pr\xE9sent\xE9s dans la section <a href="projects.html">Projets</a>.',
      "faq-q3": "Est-ce qu'Honore est disponible pour des consultations professionnelles ?",
      "faq-a3": 'Oui, Honore propose des consultations sur l\u2019EdTech et la num\xE9risation des \xE9coles. Connectez-vous via la cha\xEEne WhatsApp <i class="fa-brands fa-whatsapp"></i>.',
      "faq-q4": "O\xF9 puis-je regarder les pr\xE9dications et les le\xE7ons d'homil\xE9tique d'Honore ?",
      "faq-a4": 'Vous pouvez visionner ses le\xE7ons d\u2019homil\xE9tique et ses pr\xE9dications au Promise Bible Center (PBC) sur ce <a href="https://youtu.be/9FSDNYlUieU?si=j-H62Ybqfr5esCMJ" target="_blank" rel="noopener noreferrer">lien YouTube</a>.',
      "home-pillars-title": "Domaines d'Excellence",
      "home-pillars-sub": "Alliant p\xE9dagogie STEM, formation nationale en TIC, ing\xE9nierie logicielle TypeScript et leadership chr\xE9tien.",
      "pillar-1-title": "Enseignement STEM & EdTech",
      "pillar-1-desc": "Instruction des sciences, math\xE9matiques et TIC centr\xE9e sur l\u2019apprenant \xE0 Rukara Model School avec la m\xE9thode des 5E.",
      "pillar-2-title": "Formation TIC des Enseignants",
      "pillar-2-desc": "Formation de plus de 100 enseignants du primaire aux comp\xE9tences num\xE9riques avec PISQUARE et Edify.",
      "pillar-3-title": "Syst\xE8mes Web & TypeScript",
      "pillar-3-desc": "D\xE9veloppement d\u2019applications \xE9ducatives fiables telles que RMS MIS et Digital Lesson Plan avec TypeScript, JS et Neon PostgreSQL."
    }
  };
  function getCurrentLanguage() {
    const stored = window.HONORE_CURRENT_LANG ?? localStorage.getItem("honore-lang");
    return stored === "fr" ? "fr" : "en";
  }
  function applyTranslations(lang) {
    window.HONORE_CURRENT_LANG = lang;
    document.documentElement.lang = lang;
    const dictionary = HONORE_TRANSLATIONS[lang] ?? HONORE_TRANSLATIONS.en;
    const elements = document.querySelectorAll("[data-i18n]");
    elements.forEach((el) => {
      const key = el.getAttribute("data-i18n");
      if (!key) return;
      const translated = dictionary[key];
      if (!translated) return;
      if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement) {
        el.placeholder = translated;
      } else {
        el.innerHTML = translated;
      }
    });
    const aiInput = document.getElementById("ai-input");
    if (aiInput instanceof HTMLTextAreaElement) {
      aiInput.placeholder = dictionary["chat-placeholder"] || aiInput.placeholder;
    }
  }

  // src/frontend/accessibility.ts
  var screenReaderEnabled = false;
  var screenReaderObserver = null;
  var availableVoices = [];
  function loadVoices() {
    if ("speechSynthesis" in window) {
      availableVoices = window.speechSynthesis.getVoices();
    }
  }
  function setVoiceByLang(utterance) {
    const lang = getCurrentLanguage();
    if (availableVoices.length === 0) {
      loadVoices();
    }
    let voice;
    if (lang === "fr") {
      voice = availableVoices.find((v) => v.lang.startsWith("fr"));
      utterance.lang = "fr-FR";
    } else {
      voice = availableVoices.find(
        (v) => v.lang.startsWith("en") && /(male|david|mark|guy|daniel|matthew)/i.test(v.name)
      );
      utterance.lang = "en-US";
    }
    if (voice) {
      utterance.voice = voice;
    }
  }
  function stopReadingGlobal() {
    if (screenReaderEnabled && "speechSynthesis" in window) {
      window.speechSynthesis.cancel();
      document.querySelectorAll(".reading-focus").forEach((el) => el.classList.remove("reading-focus"));
    }
  }
  function setupScrollReader() {
    if (screenReaderObserver) {
      screenReaderObserver.disconnect();
    }
    screenReaderObserver = new IntersectionObserver(
      (entries) => {
        if (!screenReaderEnabled) return;
        entries.forEach((entry) => {
          const target = entry.target;
          const text = target.innerText?.trim();
          if (entry.isIntersecting && text) {
            const utterance = new SpeechSynthesisUtterance(text);
            setVoiceByLang(utterance);
            utterance.onstart = () => target.classList.add("reading-focus");
            utterance.onend = () => target.classList.remove("reading-focus");
            utterance.onerror = () => target.classList.remove("reading-focus");
            window.speechSynthesis.speak(utterance);
            screenReaderObserver?.unobserve(target);
          }
        });
      },
      { threshold: 0.5, rootMargin: "0px 0px -10% 0px" }
    );
    document.querySelectorAll("h1, h2, h3, h4, p, .card, ul li").forEach((el) => {
      screenReaderObserver?.observe(el);
    });
  }
  function screenReaderHoverHandler(event) {
    if (!screenReaderEnabled) return;
    const target = event.target?.closest(
      "p, h1, h2, h3, h4, h5, h6, li, button, .card"
    );
    if (!target) return;
    const text = target.innerText?.trim();
    if (!text || target.classList.contains("reading-focus")) return;
    window.speechSynthesis.cancel();
    document.querySelectorAll(".reading-focus").forEach((el) => el.classList.remove("reading-focus"));
    const utterance = new SpeechSynthesisUtterance(text);
    setVoiceByLang(utterance);
    utterance.onstart = () => target.classList.add("reading-focus");
    utterance.onend = () => target.classList.remove("reading-focus");
    window.speechSynthesis.speak(utterance);
    screenReaderObserver?.unobserve(target);
  }
  function toggleScreenReader(enabled) {
    const toggle = document.getElementById("screen-reader-toggle");
    screenReaderEnabled = enabled;
    if (screenReaderEnabled) {
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
        const lang = getCurrentLanguage();
        const welcomeMsg = lang === "fr" ? "Lecteur d'\xE9cran activ\xE9. Je lirai le contenu au fur et \xE0 mesure que vous faites d\xE9filer ou survolez." : "Screen reader enabled. I will read content as you scroll or hover.";
        const utterance = new SpeechSynthesisUtterance(welcomeMsg);
        setVoiceByLang(utterance);
        window.speechSynthesis.speak(utterance);
        document.body.addEventListener("mouseover", screenReaderHoverHandler);
        document.addEventListener("click", stopReadingGlobal);
        setupScrollReader();
      } else {
        globalThis.alert("Text-to-speech is not supported by your browser.");
        if (toggle) toggle.checked = false;
        screenReaderEnabled = false;
      }
    } else {
      document.body.removeEventListener("mouseover", screenReaderHoverHandler);
      document.removeEventListener("click", stopReadingGlobal);
      if ("speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      screenReaderObserver?.disconnect();
      document.querySelectorAll(".reading-focus").forEach((el) => el.classList.remove("reading-focus"));
    }
    localStorage.setItem("honore-screen-reader", String(screenReaderEnabled));
  }
  function loadGoogleFont(fontName) {
    const fontId = `font-link-${fontName.replace(/\s+/g, "-").toLowerCase()}`;
    if (document.getElementById(fontId)) return;
    const link = document.createElement("link");
    link.id = fontId;
    link.rel = "stylesheet";
    link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName).replace(/%20/g, "+")}:wght@400;500;600;700;800&display=swap`;
    document.head.appendChild(link);
  }
  function resolveFontStack(fontName) {
    const lower = fontName.toLowerCase();
    if (lower.includes("mono") || lower.includes("code") || lower.includes("inconsolata") || lower.includes("cousine")) {
      return `'${fontName}', monospace`;
    }
    if (lower.includes("serif") || lower.includes("merriweather") || lower.includes("playfair") || lower.includes("lora") || lower.includes("garamond") || lower.includes("baskerville") || lower.includes("crimson") || lower.includes("bitter") || lower.includes("spectral")) {
      return `'${fontName}', Georgia, serif`;
    }
    return `'${fontName}', system-ui, -apple-system, sans-serif`;
  }
  function initAccessibilityFeatures() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged = loadVoices;
      loadVoices();
    }
    const accBtn = document.getElementById("acc-btn");
    const accDropdown = document.getElementById("acc-dropdown");
    const toggle = document.getElementById("screen-reader-toggle");
    const fontPlus = document.getElementById("font-plus");
    const fontMinus = document.getElementById("font-minus");
    const fontDisplay = document.getElementById("font-display");
    const langBtns = document.querySelectorAll(".lang-btn");
    const fontTypeSelector = document.getElementById("font-type-selector");
    if (accBtn && accDropdown) {
      accBtn.setAttribute("aria-expanded", "false");
      accBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        const isActive = accDropdown.classList.toggle("active");
        accBtn.setAttribute("aria-expanded", String(isActive));
      });
      document.addEventListener("click", (event) => {
        const target = event.target;
        if (target && !accDropdown.contains(target) && !accBtn.contains(target)) {
          accDropdown.classList.remove("active");
          accBtn.setAttribute("aria-expanded", "false");
        }
      });
      document.addEventListener("keydown", (event) => {
        if (event.key === "Escape" && accDropdown.classList.contains("active")) {
          accDropdown.classList.remove("active");
          accBtn.setAttribute("aria-expanded", "false");
        }
      });
    }
    let currentFontSize = parseInt(localStorage.getItem("honore-font-size") ?? "100", 10);
    if (Number.isNaN(currentFontSize)) currentFontSize = 100;
    if (fontPlus && fontMinus && fontDisplay) {
      const updateFontSize = (newSize) => {
        currentFontSize = Math.min(Math.max(newSize, 85), 130);
        document.documentElement.style.fontSize = `${currentFontSize / 100 * 16}px`;
        fontDisplay.textContent = `${currentFontSize}%`;
        localStorage.setItem("honore-font-size", String(currentFontSize));
      };
      updateFontSize(currentFontSize);
      fontPlus.addEventListener("click", () => updateFontSize(currentFontSize + 10));
      fontMinus.addEventListener("click", () => updateFontSize(currentFontSize - 10));
    }
    if (fontTypeSelector) {
      const applyFont = (fontName) => {
        if (!fontName || fontName === "Portfolio Default" || fontName === "System Default") {
          document.documentElement.style.removeProperty("--font");
          document.body.style.removeProperty("font-family");
          localStorage.setItem("honore-font-type", "Portfolio Default");
          return;
        }
        const systemFonts = ["Serif", "Sans-Serif", "Monospace"];
        if (!systemFonts.includes(fontName)) {
          loadGoogleFont(fontName);
        }
        const fontStack = resolveFontStack(fontName);
        document.documentElement.style.setProperty("--font", fontStack);
        document.body.style.fontFamily = fontStack;
        localStorage.setItem("honore-font-type", fontName);
      };
      fontTypeSelector.addEventListener("change", () => {
        const picked = fontTypeSelector.value;
        if (picked === "Portfolio Default" || picked === "System Default") {
          localStorage.removeItem("honore-font-explicit");
        } else {
          localStorage.setItem("honore-font-explicit", "1");
        }
        applyFont(picked);
      });
      const explicit = localStorage.getItem("honore-font-explicit") === "1";
      const rawSaved = localStorage.getItem("honore-font-type");
      const savedFont = explicit && rawSaved ? rawSaved : "Portfolio Default";
      if (Array.from(fontTypeSelector.options).some((opt) => opt.value === savedFont)) {
        fontTypeSelector.value = savedFont;
      } else {
        fontTypeSelector.value = "Portfolio Default";
      }
      applyFont(fontTypeSelector.value);
    }
    const savedLang = localStorage.getItem("honore-lang") === "fr" ? "fr" : "en";
    applyTranslations(savedLang);
    langBtns.forEach((btn) => {
      const btnLang = btn.getAttribute("data-lang");
      btn.classList.toggle("active", btnLang === savedLang);
      btn.addEventListener("click", () => {
        const nextLang = btn.getAttribute("data-lang") === "fr" ? "fr" : "en";
        langBtns.forEach((b) => b.classList.toggle("active", b === btn));
        localStorage.setItem("honore-lang", nextLang);
        applyTranslations(nextLang);
      });
    });
    if (toggle) {
      const savedReader = localStorage.getItem("honore-screen-reader") === "true";
      toggle.checked = savedReader;
      if (savedReader) {
        window.setTimeout(() => toggleScreenReader(true), 800);
      }
      toggle.addEventListener("change", () => {
        toggleScreenReader(toggle.checked);
      });
    }
  }

  // src/frontend/chat.ts
  var HISTORY_STORAGE_KEY = "honore-ai-history-v1";
  var chatState = {
    userRole: null,
    uploadedDocuments: [],
    conversationLength: 0,
    chatHistory: []
  };
  function getApiBase() {
    if ((window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") && window.location.port !== "3000") {
      return "http://localhost:3000";
    }
    return "";
  }
  function escapeHtml(raw) {
    return raw.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function formatBotTextToSafeHtml(raw) {
    const escaped = escapeHtml(raw);
    return escaped.replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\n/g, "<br>");
  }
  function saveHistory() {
    try {
      sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(chatState.chatHistory.slice(-10)));
    } catch {
    }
  }
  function loadSavedHistory() {
    try {
      const raw = sessionStorage.getItem(HISTORY_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter((m) => Boolean(m && (m.role === "user" || m.role === "assistant") && typeof m.content === "string")).slice(-10);
    } catch {
      return [];
    }
  }
  async function extractTextFromPDF(file) {
    const pdfjsLib = window["pdfjs-dist/build/pdf"];
    if (!pdfjsLib) return "";
    pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
    const buffer = await file.arrayBuffer();
    const typedArray = new Uint8Array(buffer);
    const pdf = await pdfjsLib.getDocument(typedArray).promise;
    let fullText = "";
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      fullText += `${content.items.map((item) => item.str).join(" ")}
`;
    }
    return fullText;
  }
  function scanPageContent() {
    const elements = document.querySelectorAll("h1, h2, h3, .card h3, .section-title, .role-item h3");
    const paragraphs = document.querySelectorAll(".card p, .section-subtitle, .brand-desc");
    let content = `Page: ${document.title}

`;
    elements.forEach((el) => {
      const text = el.textContent?.trim();
      if (text) content += `[HEADING]: ${text}
`;
    });
    paragraphs.forEach((el) => {
      const text = el.textContent?.trim();
      if (text && text.length > 20) content += `[CONTENT]: ${text}
`;
    });
    return content.slice(0, 3e3);
  }
  async function requestServerAi(message) {
    const base = getApiBase();
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 18e3);
    const pageContext = scanPageContent();
    const docContext = chatState.uploadedDocuments.length > 0 ? chatState.uploadedDocuments.map((d) => `FILE: ${d.name}
CONTENT: ${d.text.slice(0, 3500)}`).join("\n\n") : "";
    try {
      const response = await fetch(`${base}/api/ai`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message,
          history: chatState.chatHistory.slice(-9),
          lang: getCurrentLanguage(),
          pageContext,
          documentContext: docContext
        })
      });
      const data = await response.json().catch(() => ({}));
      if (response.ok && data.ok && data.reply) {
        const userMsg = { role: "user", content: message };
        const assistantMsg = { role: "assistant", content: data.reply };
        chatState.chatHistory = [...chatState.chatHistory, userMsg, assistantMsg].slice(-10);
        saveHistory();
        return { ok: true, reply: data.reply, provider: data.provider || "ai" };
      }
      return {
        ok: false,
        error: data.error || `AI service returned HTTP ${response.status}.`
      };
    } catch (err) {
      const isAbort = err instanceof Error && err.name === "AbortError";
      return {
        ok: false,
        error: isAbort ? "The AI request timed out after 18 seconds. Please try again." : "Unable to reach the server AI endpoint. Check your connection and retry."
      };
    } finally {
      window.clearTimeout(timer);
    }
  }
  function createBotMessage(text) {
    const wrapper = document.createElement("div");
    wrapper.className = "ai-message-wrapper bot-wrapper";
    const cleanText = text.replace(/---THINKING---([\s\S]*?)---END THINKING---/g, "").trim();
    const buttonRegex = /\(\(BUTTON:(.*?):(.*?)\)\)/g;
    const buttons = [];
    let match;
    while ((match = buttonRegex.exec(cleanText)) !== null) {
      buttons.push({ label: match[1].trim(), action: match[2].trim() });
    }
    const displayText = cleanText.replace(buttonRegex, "").trim();
    const bubble = document.createElement("div");
    bubble.className = "ai-message-bubble bot";
    bubble.innerHTML = formatBotTextToSafeHtml(displayText);
    wrapper.appendChild(bubble);
    if (buttons.length > 0) {
      const btnContainer = document.createElement("div");
      btnContainer.className = "ai-button-container";
      buttons.forEach((btn) => {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "btn btn-sm btn-outline";
        button.style.fontSize = "0.8rem";
        button.style.padding = "0.4rem 0.85rem";
        button.textContent = btn.label;
        button.addEventListener("click", () => {
          if (btn.action.startsWith("http") || btn.action.endsWith(".pdf")) {
            window.open(btn.action, "_blank", "noopener,noreferrer");
          } else {
            window.location.href = btn.action;
          }
        });
        btnContainer.appendChild(button);
      });
      wrapper.appendChild(btnContainer);
    }
    return wrapper;
  }
  function createErrorMessage(errorText, onRetry) {
    const wrapper = document.createElement("div");
    wrapper.className = "ai-message-wrapper bot-wrapper";
    const bubble = document.createElement("div");
    bubble.className = "ai-message-bubble bot ai-error-bubble";
    bubble.innerHTML = `<div style="display:flex;align-items:flex-start;gap:0.5rem;">
    <i class="fa-solid fa-triangle-exclamation" style="color:#fb923c;margin-top:0.15rem;"></i>
    <div>
      <strong style="color:#fed7aa;display:block;margin-bottom:0.2rem;">AI Service Unavailable</strong>
      <span style="font-size:0.86rem;color:#f1f5f9;">${escapeHtml(errorText)}</span>
    </div>
  </div>`;
    const retryBtn = document.createElement("button");
    retryBtn.type = "button";
    retryBtn.className = "btn btn-sm btn-outline";
    retryBtn.style.marginTop = "0.55rem";
    retryBtn.style.padding = "0.32rem 0.75rem";
    retryBtn.style.fontSize = "0.78rem";
    retryBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Retry';
    retryBtn.addEventListener("click", onRetry);
    bubble.appendChild(retryBtn);
    wrapper.appendChild(bubble);
    return wrapper;
  }
  function createUserMessage(text) {
    const wrapper = document.createElement("div");
    wrapper.className = "ai-message-wrapper user-wrapper";
    const bubble = document.createElement("div");
    bubble.className = "ai-message-bubble user";
    bubble.textContent = text;
    wrapper.appendChild(bubble);
    return wrapper;
  }
  function appendChatMessageEnhanced(text, sender) {
    const container = document.getElementById("ai-messages");
    if (!container) return;
    const messageEl = sender === "bot" ? createBotMessage(text) : createUserMessage(text);
    container.appendChild(messageEl);
    container.scrollTop = container.scrollHeight;
    chatState.conversationLength += 1;
  }
  function initVoiceInput(chatInput) {
    const micBtn = document.querySelector(
      '.prompt-toolbar-right .prompt-tool-btn[title="Voice input"]'
    );
    if (!micBtn) return;
    const SpeechRecognitionCtor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
    if (!SpeechRecognitionCtor) {
      micBtn.addEventListener("click", () => {
        window.alert("Voice input is not supported in your browser. Please use Chrome or Edge.");
      });
      return;
    }
    let recognition = null;
    let isListening = false;
    micBtn.addEventListener("click", () => {
      if (isListening && recognition) {
        recognition.stop();
        return;
      }
      recognition = new SpeechRecognitionCtor();
      recognition.lang = getCurrentLanguage() === "fr" ? "fr-FR" : "en-US";
      recognition.interimResults = true;
      recognition.continuous = false;
      recognition.onstart = () => {
        isListening = true;
        micBtn.style.color = "#ef4444";
        micBtn.style.animation = "pulse 1s infinite";
        chatInput.placeholder = "Listening...";
      };
      recognition.onresult = (event) => {
        let transcript = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          transcript += event.results[i][0].transcript;
        }
        chatInput.value = transcript;
      };
      const resetMicUI = () => {
        isListening = false;
        micBtn.style.color = "";
        micBtn.style.animation = "";
        chatInput.placeholder = HONORE_TRANSLATIONS[getCurrentLanguage()]["chat-placeholder"];
      };
      recognition.onend = () => {
        resetMicUI();
        if (chatInput.value.trim()) {
          const form = document.getElementById("ai-form");
          form?.dispatchEvent(new Event("submit", { cancelable: true }));
        }
      };
      recognition.onerror = (event) => {
        resetMicUI();
        console.error("Speech recognition error:", event.error);
      };
      recognition.start();
    });
  }
  function ensureAiWidgetMarkup() {
    if (document.getElementById("ai-widget")) return;
    if (window.location.pathname.startsWith("/admin")) return;
    const host = document.createElement("div");
    host.id = "ai-widget";
    host.className = "ai-widget collapsed";
    host.setAttribute("aria-label", "AI chat assistant");
    host.innerHTML = `
    <button id="ai-toggle" class="ai-toggle" type="button" aria-expanded="false" aria-label="Chat with Honore" title="Click to open the chat">Chat with Honore</button>
    <div class="ai-panel" role="dialog" aria-label="AI chat">
      <div class="ai-header">
        <div class="ai-profile">
          <img class="ai-avatar" src="assets/images/WhatsApp%20Image%202026-10-12%20at%205.53.36%20PM.jpeg" alt="Honore" />
          <div>
            <div class="ai-name">Honore AI</div>
            <div class="ai-status" id="ai-status-text">Checking AI service...</div>
          </div>
        </div>
        <div style="display:flex;align-items:center;gap:0.4rem;">
          <button id="ai-clear" class="ai-clear-btn" type="button" title="Clear conversation">Clear</button>
          <button id="ai-close" class="ai-close" type="button" aria-label="Close">&times;</button>
        </div>
      </div>
      <div class="ai-messages" id="ai-messages" aria-live="polite"></div>
      <div class="prompt-container">
        <form id="ai-form" class="prompt-box">
          <textarea id="ai-input" class="prompt-input" placeholder="Hi! I'm Honore's AI assistant. Ask me anything about my work." required></textarea>
          <div class="prompt-toolbar">
            <div class="prompt-toolbar-left">
              <label class="prompt-tool-btn" title="Upload a document">
                <input type="file" id="ai-file" accept=".txt,.pdf" style="display:none;" />
                <i class="fa-solid fa-plus"></i>
              </label>
              <span class="prompt-tool-btn"><i class="fa-solid fa-shield-halved"></i> Live Server AI</span>
            </div>
            <div class="prompt-toolbar-right">
              <button type="button" class="prompt-tool-btn" title="Voice input"><i class="fa-solid fa-microphone"></i></button>
              <button type="submit" class="prompt-send-btn" title="Send"><i class="fa-solid fa-arrow-right"></i></button>
            </div>
          </div>
        </form>
        <div id="ai-file-status" class="ai-file-status"></div>
      </div>
    </div>
  `;
    document.body.appendChild(host);
  }
  function ensureHeaderClearAndStatus() {
    const header = document.querySelector("#ai-widget .ai-header");
    if (!header) return;
    const closeBtn = document.getElementById("ai-close");
    if (closeBtn && !document.getElementById("ai-clear")) {
      const wrap = document.createElement("div");
      wrap.style.cssText = "display:flex;align-items:center;gap:0.45rem;";
      const clearBtn = document.createElement("button");
      clearBtn.id = "ai-clear";
      clearBtn.type = "button";
      clearBtn.className = "ai-clear-btn";
      clearBtn.textContent = "Clear";
      closeBtn.parentNode?.insertBefore(wrap, closeBtn);
      wrap.appendChild(clearBtn);
      wrap.appendChild(closeBtn);
    }
  }
  function appendStarterChips() {
    const container = document.getElementById("ai-messages");
    if (!container || container.querySelector(".ai-starters")) return;
    const starters = document.createElement("div");
    starters.className = "ai-starters";
    const prompts = [
      ["Portfolio Overview", "Give me a concise overview of Honore Tuyishime and his current work."],
      ["CV & Experience", "Summarize Honore Tuyishime's CV, education, and teaching experience."],
      ["5Es Lesson Helper", "Create a short 5Es ICT lesson outline using Honore's EdTech approach."],
      ["Contact Draft", "Draft a polite inquiry email to Honore regarding ICT collaboration or training."]
    ];
    starters.innerHTML = prompts.map(
      ([label, prompt]) => `<button type="button" class="ai-starter-chip" data-ai-prompt="${escapeHtml(prompt)}">${escapeHtml(label)}</button>`
    ).join("");
    starters.querySelectorAll("[data-ai-prompt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const inp = document.getElementById("ai-input");
        const frm = document.getElementById("ai-form");
        if (inp && frm) {
          inp.value = btn.getAttribute("data-ai-prompt") || "";
          frm.dispatchEvent(new Event("submit", { cancelable: true }));
        }
      });
    });
    container.appendChild(starters);
  }
  function initChat() {
    window.setOpenAIKey = (_apiKey) => {
    };
    window.setUserRole = (role) => {
      chatState.userRole = role;
    };
    window.getConversationInfo = () => ({
      length: chatState.conversationLength,
      role: chatState.userRole,
      docs: chatState.uploadedDocuments.length
    });
    ensureAiWidgetMarkup();
    ensureHeaderClearAndStatus();
    const widget = document.getElementById("ai-widget");
    const toggle = document.getElementById("ai-toggle");
    const closeBtn = document.getElementById("ai-close");
    const clearBtn = document.getElementById("ai-clear");
    const form = document.getElementById("ai-form");
    const input = document.getElementById("ai-input");
    const statusEl = document.querySelector("#ai-widget .ai-status");
    if (!widget || !form || !input || !toggle) return;
    let firstOpen = true;
    let statusChecked = false;
    const checkAiHealthStatus = async () => {
      if (statusChecked || !statusEl) return;
      statusChecked = true;
      try {
        const res = await fetch(`${getApiBase()}/api/ai`, { cache: "no-store" });
        const data = await res.json().catch(() => ({}));
        if (res.ok && data.configured) {
          statusEl.textContent = `Live \xB7 ${(data.provider || "AI").toUpperCase()} Assistant`;
        } else {
          statusEl.textContent = "Standby \xB7 Server API Key Required";
        }
      } catch {
        statusEl.textContent = "Offline \xB7 Unable to reach /api/ai";
      }
    };
    const openWidget = () => {
      widget.classList.add("open");
      widget.classList.remove("collapsed");
      toggle.setAttribute("aria-expanded", "true");
      void checkAiHealthStatus();
      input.focus();
      if (firstOpen) {
        const saved = loadSavedHistory();
        if (saved.length > 0) {
          chatState.chatHistory = saved;
          saved.forEach((m) => appendChatMessageEnhanced(m.content, m.role === "assistant" ? "bot" : "user"));
        } else {
          const lang = getCurrentLanguage();
          const greet = HONORE_TRANSLATIONS[lang]["chat-greeting"];
          appendChatMessageEnhanced(greet, "bot");
          appendStarterChips();
        }
        firstOpen = false;
      }
    };
    const closeWidget = () => {
      widget.classList.remove("open");
      widget.classList.add("collapsed");
      toggle.setAttribute("aria-expanded", "false");
    };
    clearBtn?.addEventListener("click", () => {
      chatState.chatHistory = [];
      chatState.conversationLength = 0;
      try {
        sessionStorage.removeItem(HISTORY_STORAGE_KEY);
      } catch {
      }
      const container = document.getElementById("ai-messages");
      if (container) container.innerHTML = "";
      const lang = getCurrentLanguage();
      appendChatMessageEnhanced(HONORE_TRANSLATIONS[lang]["chat-greeting"], "bot");
      appendStarterChips();
    });
    if (!toggle.querySelector(".ai-avatar-mini")) {
      const avatar = document.createElement("img");
      avatar.src = "assets/images/WhatsApp%20Image%202026-05-29%20at%204.32.30%20PM.jpeg";
      avatar.alt = "Chat with Honore";
      avatar.className = "ai-avatar-mini";
      toggle.textContent = "";
      toggle.appendChild(avatar);
      toggle.classList.add("circular-toggle");
    }
    toggle.addEventListener("click", () => {
      if (widget.classList.contains("open")) {
        closeWidget();
      } else {
        openWidget();
      }
    });
    closeBtn?.addEventListener("click", closeWidget);
    const headerAvatar = document.querySelector(".ai-avatar");
    if (headerAvatar) {
      headerAvatar.style.cursor = "pointer";
      headerAvatar.addEventListener("click", openWidget);
    }
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter" && !event.shiftKey) {
        event.preventDefault();
        form.dispatchEvent(new Event("submit", { cancelable: true }));
      }
    });
    const sendPrompt = async (value) => {
      input.disabled = true;
      const messagesContainer = document.getElementById("ai-messages");
      const typingIndicator = document.createElement("div");
      typingIndicator.className = "ai-message-wrapper bot-wrapper typing-indicator-wrapper";
      typingIndicator.innerHTML = '<div class="ai-message-bubble bot typing" aria-label="AI Assistant is thinking"><span></span><span></span><span></span></div>';
      messagesContainer?.appendChild(typingIndicator);
      if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
      }
      try {
        const result = await requestServerAi(value);
        typingIndicator.remove();
        if (result.ok) {
          if (statusEl) {
            statusEl.textContent = `Live \xB7 ${result.provider.toUpperCase()} Assistant`;
          }
          appendChatMessageEnhanced(result.reply, "bot");
        } else {
          const errNode = createErrorMessage(result.error, () => {
            errNode.remove();
            void sendPrompt(value);
          });
          messagesContainer?.appendChild(errNode);
          if (messagesContainer) {
            messagesContainer.scrollTop = messagesContainer.scrollHeight;
          }
        }
      } finally {
        input.disabled = false;
        input.focus();
      }
    };
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      appendChatMessageEnhanced(value, "user");
      input.value = "";
      await sendPrompt(value);
    });
    const fileInput = document.getElementById("ai-file");
    const fileStatus = document.getElementById("ai-file-status");
    if (fileInput && fileStatus) {
      fileInput.addEventListener("change", async () => {
        const file = fileInput.files?.[0];
        if (!file) return;
        fileStatus.textContent = `Analyzing ${file.name}...`;
        fileStatus.style.color = "var(--accent-blue)";
        try {
          let extractedText = "";
          if (file.type === "application/pdf") {
            extractedText = await extractTextFromPDF(file);
          } else if (file.type === "text/plain") {
            extractedText = await file.text();
          } else {
            throw new Error("Unsupported file type. Please upload PDF or TXT.");
          }
          chatState.uploadedDocuments.push({
            name: file.name,
            text: extractedText,
            timestamp: /* @__PURE__ */ new Date()
          });
          fileStatus.textContent = `Scanned ${file.name} \u2014 ready for questions.`;
          fileStatus.style.color = "var(--green-medium)";
          appendChatMessageEnhanced(
            `Scanned **${file.name}** (${extractedText.length} characters indexed). Ask a question about it below.`,
            "bot"
          );
        } catch (error) {
          const msg = error instanceof Error ? error.message : "Unable to read file.";
          console.error("File Analysis Error:", error);
          fileStatus.textContent = `Error analyzing file: ${msg}`;
          fileStatus.style.color = "var(--brand-orange)";
        }
      });
    }
    initVoiceInput(input);
  }

  // src/frontend/interactions.ts
  var HERO_ROLE_PHRASES = [
    "ICT Educator.",
    "IT Manager.",
    "Full-Stack Developer.",
    "Educational Technology Innovator.",
    "STEM Teacher.",
    "Digital Transformation Enthusiast."
  ];
  function showToast(message, variant = "info") {
    const existing = document.getElementById("portfolio-toast");
    if (existing) existing.remove();
    const toast = document.createElement("div");
    toast.id = "portfolio-toast";
    toast.className = `portfolio-toast toast-${variant}`;
    toast.setAttribute("role", "status");
    toast.setAttribute("aria-live", "polite");
    const iconClass = variant === "success" ? "fa-solid fa-circle-check" : variant === "error" ? "fa-solid fa-circle-exclamation" : "fa-solid fa-sparkles";
    toast.innerHTML = `<i class="${iconClass}"></i><span></span>`;
    const span = toast.querySelector("span");
    if (span) span.textContent = message;
    document.body.appendChild(toast);
    window.requestAnimationFrame(() => toast.classList.add("visible"));
    window.setTimeout(() => {
      toast.classList.remove("visible");
      window.setTimeout(() => toast.remove(), 320);
    }, 3600);
  }
  function initScrollProgressBar() {
    if (document.getElementById("scroll-progress-bar")) return;
    const bar = document.createElement("div");
    bar.id = "scroll-progress-bar";
    bar.className = "scroll-progress-bar";
    bar.setAttribute("aria-hidden", "true");
    document.body.appendChild(bar);
    const update = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = scrollHeight > 0 ? Math.min(100, Math.max(0, window.scrollY / scrollHeight * 100)) : 0;
      bar.style.width = `${pct.toFixed(2)}%`;
    };
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update, { passive: true });
    update();
  }
  function initTypingRoles() {
    const target = document.getElementById("hero-typing-role");
    if (!target) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("no-animations");
    if (reducedMotion) {
      target.textContent = HERO_ROLE_PHRASES[0];
      return;
    }
    let phraseIndex = 0;
    let charIndex = HERO_ROLE_PHRASES[0].length;
    let deleting = false;
    target.textContent = HERO_ROLE_PHRASES[0];
    const tick = () => {
      if (document.body.classList.contains("no-animations")) {
        target.textContent = HERO_ROLE_PHRASES[0];
        return;
      }
      const currentPhrase = HERO_ROLE_PHRASES[phraseIndex];
      if (!deleting) {
        if (charIndex < currentPhrase.length) {
          charIndex += 1;
          target.textContent = currentPhrase.slice(0, charIndex);
          window.setTimeout(tick, 55);
        } else {
          deleting = true;
          window.setTimeout(tick, 1800);
        }
      } else if (charIndex > 0) {
        charIndex -= 1;
        target.textContent = currentPhrase.slice(0, charIndex);
        window.setTimeout(tick, 32);
      } else {
        deleting = false;
        phraseIndex = (phraseIndex + 1) % HERO_ROLE_PHRASES.length;
        window.setTimeout(tick, 260);
      }
    };
    window.setTimeout(() => {
      deleting = true;
      tick();
    }, 2100);
  }
  function initSubtleParallax() {
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("no-animations");
    if (reducedMotion) return;
    let ticking = false;
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      window.requestAnimationFrame(() => {
        const offset = Math.min(48, window.scrollY * 0.045);
        document.documentElement.style.setProperty("--bg-parallax-y", `${offset.toFixed(1)}px`);
        ticking = false;
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }
  function initCopyButtons() {
    document.addEventListener("click", async (event) => {
      const trigger = event.target?.closest("[data-copy]");
      if (!trigger) return;
      const text = trigger.getAttribute("data-copy");
      if (!text) return;
      try {
        await navigator.clipboard.writeText(text);
        showToast(`Copied to clipboard: ${text}`, "success");
      } catch {
        showToast("Unable to copy automatically \u2014 please copy manually.", "error");
      }
    });
  }
  function initExpandableBio() {
    document.addEventListener("click", (event) => {
      const btn = event.target?.closest("[data-bio-toggle]");
      if (!btn) return;
      const targetId = btn.getAttribute("data-bio-toggle");
      if (!targetId) return;
      const panel = document.getElementById(targetId);
      if (!panel) return;
      const expanded = panel.classList.toggle("expanded");
      btn.setAttribute("aria-expanded", String(expanded));
      btn.innerHTML = expanded ? '<i class="fa-solid fa-chevron-up"></i> Show Less Biography' : '<i class="fa-solid fa-chevron-down"></i> Read Full Biography &amp; Philosophy';
    });
  }
  function initBackToTop() {
    if (document.querySelector(".back-to-top")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "back-to-top";
    btn.setAttribute("aria-label", "Back to top");
    btn.title = "Back to top";
    btn.innerHTML = '<i class="fa-solid fa-arrow-up"></i>';
    document.body.appendChild(btn);
    const toggleVisibility = () => {
      btn.classList.toggle("visible", window.scrollY > 360);
    };
    window.addEventListener("scroll", toggleVisibility, { passive: true });
    toggleVisibility();
    btn.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }
  function initScrollReveal(root = document) {
    const targets = root.querySelectorAll(
      ".card, .timeline-item, .impact-stat, .bible-card, .project-card, .g-item"
    );
    if (targets.length === 0) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("no-animations");
    if (reduced) {
      targets.forEach((el) => {
        el.classList.remove("reveal");
        el.classList.add("in-view");
      });
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: "0px 0px -24px 0px" }
    );
    targets.forEach((el, idx) => {
      if (el.classList.contains("in-view")) return;
      el.style.transitionDelay = `${Math.min(idx % 6 * 55, 275)}ms`;
      const rect = el.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        el.classList.add("in-view");
      } else {
        el.classList.add("reveal");
        observer.observe(el);
      }
    });
  }
  function animateCounterElement(el, targetText) {
    const raw = (targetText ?? el.textContent ?? "").trim();
    const match = raw.match(/^(\d+)(\+|%)?$/);
    if (!match) {
      el.textContent = raw;
      return;
    }
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.body.classList.contains("no-animations");
    if (reduced) {
      el.textContent = raw;
      return;
    }
    const targetNum = parseInt(match[1], 10);
    const suffix = match[2] || "";
    const duration = 900;
    const start = performance.now();
    const step = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = `${Math.round(targetNum * eased)}${suffix}`;
      if (progress < 1) {
        window.requestAnimationFrame(step);
      } else {
        el.textContent = raw;
      }
    };
    window.requestAnimationFrame(step);
  }
  function initAnimatedCounters() {
    const stats = document.querySelectorAll(".impact-stat-value");
    if (stats.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          animateCounterElement(entry.target);
          observer.unobserve(entry.target);
        });
      },
      { threshold: 0.35 }
    );
    stats.forEach((el) => observer.observe(el));
  }

  // src/frontend/gallery.ts
  var SLIDE_STATE = {
    slides: [],
    filteredIndices: [],
    currentIndex: 0,
    zoomed: false,
    touchStartX: 0,
    initialized: false
  };
  function readDomGallerySlides() {
    const items = document.querySelectorAll(".g-grid .g-item");
    const list = [];
    items.forEach((item) => {
      const img = item.querySelector("img");
      const titleEl = item.querySelector(".g-title");
      const subEl = item.querySelector(".g-sub");
      const badgeEl = item.querySelector(".g-badge");
      if (!img) return;
      const rawCat = item.dataset.category || badgeEl?.textContent?.trim() || "Gallery";
      list.push({
        src: img.getAttribute("src") || img.src,
        alt: img.alt || titleEl?.textContent?.trim() || "Gallery photograph",
        title: titleEl?.textContent?.trim() || img.alt || "Gallery Moment",
        subtitle: subEl?.textContent?.trim() || "",
        badge: badgeEl?.textContent?.trim() || "Gallery",
        category: rawCat
      });
    });
    return list;
  }
  function renderLightboxFrame() {
    const lb = document.getElementById("glb");
    const img = document.getElementById("glb-img");
    const caption = document.getElementById("glb-caption");
    const counter = document.getElementById("glb-counter");
    if (!lb || !img || SLIDE_STATE.slides.length === 0) return;
    const slide = SLIDE_STATE.slides[SLIDE_STATE.currentIndex];
    if (!slide) return;
    img.src = slide.src;
    img.alt = slide.alt;
    img.classList.toggle("zoomed", SLIDE_STATE.zoomed);
    if (caption) {
      caption.innerHTML = `<strong>${slide.title}</strong>${slide.subtitle ? ` &mdash; ${slide.subtitle}` : ""}`;
    }
    if (counter) {
      counter.textContent = `${SLIDE_STATE.currentIndex + 1} / ${SLIDE_STATE.slides.length}`;
    }
  }
  function openGalleryLightbox(index) {
    const lb = document.getElementById("glb");
    if (!lb) return;
    if (SLIDE_STATE.slides.length === 0) {
      SLIDE_STATE.slides = readDomGallerySlides();
    }
    if (index < 0 || index >= SLIDE_STATE.slides.length) index = 0;
    SLIDE_STATE.currentIndex = index;
    SLIDE_STATE.zoomed = false;
    renderLightboxFrame();
    lb.style.display = "flex";
    document.body.style.overflow = "hidden";
  }
  function closeGalleryLightbox() {
    const lb = document.getElementById("glb");
    if (!lb) return;
    lb.style.display = "none";
    SLIDE_STATE.zoomed = false;
    const img = document.getElementById("glb-img");
    img?.classList.remove("zoomed");
    document.body.style.overflow = "";
  }
  function shiftGalleryLightbox(dir, event) {
    event?.stopPropagation();
    const total = SLIDE_STATE.slides.length;
    if (total === 0) return;
    SLIDE_STATE.currentIndex = (SLIDE_STATE.currentIndex + dir + total) % total;
    SLIDE_STATE.zoomed = false;
    renderLightboxFrame();
  }
  function toggleGalleryZoom(event) {
    event?.stopPropagation();
    SLIDE_STATE.zoomed = !SLIDE_STATE.zoomed;
    const img = document.getElementById("glb-img");
    img?.classList.toggle("zoomed", SLIDE_STATE.zoomed);
  }
  function escGallery(raw) {
    return String(raw ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function mergeCmsGalleryItems(mediaItems) {
    const grid = document.querySelector(".g-grid");
    if (!grid || !Array.isArray(mediaItems)) return;
    const domItemsBySrc = /* @__PURE__ */ new Map();
    Array.from(grid.querySelectorAll(".g-item")).forEach((el) => {
      const img = el.querySelector("img");
      const src = decodeURIComponent(img?.getAttribute("src") || "").toLowerCase();
      if (src) domItemsBySrc.set(src, el);
    });
    let changed = false;
    mediaItems.forEach((item) => {
      const isImage = item.mime_type?.startsWith("image/") || /\.(jpe?g|png|webp|gif)$/i.test(item.file_url || "");
      const catLower = (item.category || "").toLowerCase();
      if (!isImage || catLower === "background") return;
      const normalized = decodeURIComponent(item.file_url || "").toLowerCase();
      if (!normalized) return;
      const subText = item.caption || item.album || "Portfolio Media Library";
      const existingCard = domItemsBySrc.get(normalized);
      if (existingCard) {
        const titleEl = existingCard.querySelector(".g-title");
        const subEl = existingCard.querySelector(".g-sub");
        if (titleEl && item.title) titleEl.textContent = item.title;
        if (subEl && item.caption) subEl.textContent = item.caption;
        changed = true;
        return;
      }
      const card = document.createElement("div");
      const slideIndex = grid.querySelectorAll(".g-item").length;
      const displayCat = item.album || item.category || "Gallery";
      card.className = "g-item";
      card.dataset.category = displayCat;
      card.dataset.index = String(slideIndex);
      card.innerHTML = `
      <img src="${escGallery(item.file_url)}" alt="${escGallery(item.title)}" loading="lazy" />
      <div class="g-overlay">
        <span class="g-badge" style="background: rgba(16,185,129,0.28); color: #a7f3d0; border: 1px solid rgba(110,231,183,0.4);">
          <i class="fa-solid fa-camera"></i> ${escGallery(displayCat)}
        </span>
        <p class="g-title">${escGallery(item.title)}</p>
        <p class="g-sub">${escGallery(subText)}</p>
      </div>
      <div class="g-zoom-icon"><i class="fa-solid fa-magnifying-glass-plus"></i></div>`;
      grid.appendChild(card);
      domItemsBySrc.set(normalized, card);
      changed = true;
    });
    if (changed) {
      SLIDE_STATE.slides = readDomGallerySlides();
      initScrollReveal(grid);
    }
  }
  function initInteractiveGallery() {
    const grid = document.querySelector(".g-grid");
    const lb = document.getElementById("glb");
    if (!grid || !lb) return;
    SLIDE_STATE.slides = readDomGallerySlides();
    grid.addEventListener("click", (event) => {
      const item = event.target?.closest(".g-item");
      if (!item) return;
      const allItems = Array.from(grid.querySelectorAll(".g-item"));
      const idx = allItems.indexOf(item);
      openGalleryLightbox(idx >= 0 ? idx : 0);
    });
    const win = window;
    win.openLb = openGalleryLightbox;
    win.closeLb = closeGalleryLightbox;
    win.shiftLb = shiftGalleryLightbox;
    const filterContainer = document.getElementById("cms-gallery-filters");
    if (filterContainer) {
      filterContainer.addEventListener("click", (event) => {
        const btn = event.target?.closest(".filter-pill");
        if (!btn) return;
        const cat = btn.dataset.cat || "All";
        filterContainer.querySelectorAll(".filter-pill").forEach((b) => {
          b.classList.toggle("active", b === btn);
        });
        grid.querySelectorAll(".g-item").forEach((card) => {
          const badgeText = card.querySelector(".g-badge")?.textContent?.trim() || "";
          const cardCat = card.dataset.category || badgeText;
          const match = cat === "All" || cardCat.toLowerCase().includes(cat.toLowerCase()) || badgeText.toLowerCase().includes(cat.toLowerCase());
          card.style.display = match ? "" : "none";
        });
      });
    }
    if (SLIDE_STATE.initialized) return;
    SLIDE_STATE.initialized = true;
    const lbImg = document.getElementById("glb-img");
    lbImg?.addEventListener("click", toggleGalleryZoom);
    lb.addEventListener(
      "touchstart",
      (e) => {
        SLIDE_STATE.touchStartX = e.changedTouches[0]?.screenX ?? 0;
      },
      { passive: true }
    );
    lb.addEventListener(
      "touchend",
      (e) => {
        const endX = e.changedTouches[0]?.screenX ?? 0;
        const delta = endX - SLIDE_STATE.touchStartX;
        if (Math.abs(delta) > 45) {
          shiftGalleryLightbox(delta < 0 ? 1 : -1);
        }
      },
      { passive: true }
    );
    document.addEventListener("keydown", (e) => {
      if (lb.style.display !== "flex") return;
      if (e.key === "ArrowRight") shiftGalleryLightbox(1);
      if (e.key === "ArrowLeft") shiftGalleryLightbox(-1);
      if (e.key === "Escape") closeGalleryLightbox();
    });
  }

  // src/frontend/videos.ts
  var VIDEOS = [
    { id: "yvzLHXqcanQ" },
    { id: "glsbQJfo4T8" },
    { id: "8_UyFSrQblc" },
    { id: "jPFDwkthyaA" }
  ];
  function setNowPlaying(title) {
    const nowPlaying = document.getElementById("now-playing");
    if (nowPlaying) {
      nowPlaying.textContent = `Now Playing: ${title}`;
    }
  }
  async function fetchVideoTitle(videoId) {
    try {
      const url = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
      const response = await fetch(url);
      if (!response.ok) throw new Error("oEmbed fetch failed");
      const data = await response.json();
      return data.title || "Ministry Video";
    } catch {
      return "Ministry Video";
    }
  }
  function createVideoCard(video) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "video-card";
    button.dataset.videoId = video.id;
    button.setAttribute("aria-label", "Play video");
    const thumb = document.createElement("div");
    thumb.className = "video-thumb";
    thumb.style.backgroundImage = `url('https://img.youtube.com/vi/${video.id}/hqdefault.jpg')`;
    const meta = document.createElement("div");
    meta.className = "video-meta";
    meta.innerHTML = '<span class="video-title">Loading title\u2026</span>';
    button.appendChild(thumb);
    button.appendChild(meta);
    fetchVideoTitle(video.id).then((title) => {
      const cleanTitle = title.replace(/(\/\/|@@|_)/g, " - ").replace(/\s+/g, " ").trim().toLowerCase().replace(/\b\w/g, (c) => c.toUpperCase());
      const titleEl = meta.querySelector(".video-title");
      if (titleEl) {
        titleEl.textContent = cleanTitle;
        button.setAttribute("aria-label", `Play video: ${cleanTitle}`);
      }
      video.title = cleanTitle;
    });
    return button;
  }
  function loadVideo(videoId) {
    const ytPlayer = document.getElementById("yt-player");
    if (!ytPlayer) return;
    ytPlayer.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;
    const current = VIDEOS.find((v) => v.id === videoId);
    if (current?.title) {
      setNowPlaying(current.title);
    }
  }
  async function initVideos() {
    const videoGrid = document.getElementById("video-grid");
    if (!videoGrid) return;
    VIDEOS.forEach((video) => {
      videoGrid.appendChild(createVideoCard(video));
    });
    const moreCard = document.createElement("a");
    moreCard.href = "https://www.youtube.com/@tuyishimehonore9611";
    moreCard.target = "_blank";
    moreCard.rel = "noopener noreferrer";
    moreCard.className = "video-card more-videos-card";
    moreCard.innerHTML = `
    <div class="video-thumb more-thumb">
      <div class="more-overlay">
        <span>+ Explore More</span>
      </div>
    </div>
    <div class="video-meta">
      <span class="video-title">View All Videos on YouTube</span>
    </div>
  `;
    videoGrid.appendChild(moreCard);
    if (VIDEOS.length > 0) {
      const first = VIDEOS[0];
      const title = await fetchVideoTitle(first.id);
      first.title = title;
      setNowPlaying(title);
      loadVideo(first.id);
      videoGrid.querySelector(".video-card")?.classList.add("active-video");
    }
    videoGrid.addEventListener("click", (event) => {
      const card = event.target?.closest(".video-card");
      if (!card) return;
      const videoId = card.dataset.videoId;
      if (!videoId) return;
      document.querySelectorAll(".video-card").forEach((c) => c.classList.remove("active-video"));
      card.classList.add("active-video");
      loadVideo(videoId);
      card.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
  function extractYouTubeId(url) {
    if (!url) return "";
    const match = url.match(/(?:embed\/|v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
    return match ? match[1] : "";
  }
  function initCompactVideoFacades(root = document) {
    const activateFacade = (el) => {
      if (el.dataset.playing === "true") return;
      const embedUrl = el.dataset.videoEmbed;
      const title = el.dataset.videoTitle || "Video player";
      if (!embedUrl) return;
      const sep = embedUrl.includes("?") ? "&" : "?";
      const src = `${embedUrl}${sep}autoplay=1&rel=0`;
      el.dataset.playing = "true";
      el.classList.add("playing");
      el.innerHTML = `<iframe src="${src}" title="${title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    };
    root.querySelectorAll(".video-facade[data-video-embed]").forEach((el) => {
      if (el.dataset.bound === "true") return;
      el.dataset.bound = "true";
      el.setAttribute("role", "button");
      el.setAttribute("tabindex", "0");
      el.addEventListener("click", (e) => {
        e.preventDefault();
        e.stopPropagation();
        activateFacade(el);
      });
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activateFacade(el);
        }
      });
    });
  }

  // src/frontend/projectsModal.ts
  function escapeHtml2(raw) {
    return String(raw ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function formatDomain(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  }
  function getProjectIcon(category, title) {
    const hay = `${category} ${title}`.toLowerCase();
    if (hay.includes("academy") || hay.includes("school") || hay.includes("rms") || hay.includes("report")) {
      return "fa-solid fa-school";
    }
    if (hay.includes("lesson") || hay.includes("teacher") || hay.includes("21st")) {
      return "fa-solid fa-chalkboard-user";
    }
    if (hay.includes("alumni") || hay.includes("ptr") || hay.includes("community")) {
      return "fa-solid fa-users";
    }
    if (hay.includes("youtube") || hay.includes("media") || hay.includes("video")) {
      return "fa-brands fa-youtube";
    }
    return "fa-solid fa-laptop-code";
  }
  function buildDomainUiPreviewBody(proj, iconClass) {
    const key = `${proj.title} ${proj.live_url} ${proj.category}`.toLowerCase();
    if (key.includes("excelinternationalacademy.ac.rw") || key.includes("official website")) {
      return `
      <div class="ui-screen-shell">
        <div class="ui-screen-nav">
          <span class="ui-screen-brand"><i class="fa-solid fa-graduation-cap"></i> EIA Kigali</span>
          <span class="ui-screen-links"><em>Academics</em><em>Admissions</em><em>Campus</em></span>
        </div>
        <div class="ui-screen-hero">
          <strong>Cambridge International Education</strong>
          <small>Excel International Academy &bull; Modelling Excellence</small>
        </div>
        <div class="ui-screen-chips">
          <span>Primary &amp; Secondary</span>
          <span>Digital Campus</span>
          <span>Admissions</span>
        </div>
      </div>`;
    }
    if (key.includes("rexcel-eport") || key.includes("report card")) {
      return `
      <div class="ui-screen-shell">
        <div class="ui-screen-nav">
          <span class="ui-screen-brand"><i class="fa-solid fa-chart-column"></i> EIA Report MIS</span>
          <span class="ui-screen-pill">Cambridge Grading</span>
        </div>
        <div class="ui-screen-kpis">
          <div><small>Reports</small><strong>PDF &amp; Term</strong></div>
          <div><small>Marks</small><strong>Automated</strong></div>
          <div><small>Analytics</small><strong>Class Rank</strong></div>
        </div>
        <div class="ui-screen-bars"><i></i><i></i><i></i><i></i><i></i><i></i></div>
      </div>`;
    }
    if (key.includes("rukaramodelschool") || key.includes("rms")) {
      return `
      <div class="ui-screen-shell">
        <div class="ui-screen-nav">
          <span class="ui-screen-brand"><i class="fa-solid fa-school"></i> RMS MIS Portal</span>
          <span class="ui-screen-pill">Rukara Model School</span>
        </div>
        <div class="ui-screen-kpis">
          <div><small>Module 01</small><strong>Exam Centre</strong></div>
          <div><small>Module 02</small><strong>Digital Library</strong></div>
          <div><small>Module 03</small><strong>CAT &amp; Marks</strong></div>
        </div>
        <div class="ui-screen-chips">
          <span>Student Transcripts</span>
          <span>Report Cards</span>
          <span>Analytics</span>
        </div>
      </div>`;
    }
    if (key.includes("digitallessonplan") || key.includes("lesson plan")) {
      return `
      <div class="ui-screen-shell">
        <div class="ui-screen-nav">
          <span class="ui-screen-brand"><i class="fa-solid fa-wand-magic-sparkles"></i> AI 5Es Planner</span>
          <span class="ui-screen-pill">REB Aligned</span>
        </div>
        <div class="ui-screen-hero">
          <strong>1-Click Smart Lesson Generator</strong>
          <small>Automated Rwandan Competency-Based 5Es Plans</small>
        </div>
        <div class="ui-screen-chips ui-5es">
          <span>Engage</span><span>Explore</span><span>Explain</span><span>Elaborate</span><span>Evaluate</span>
        </div>
      </div>`;
    }
    if (key.includes("21cta") || key.includes("teacher assistance")) {
      return `
      <div class="ui-screen-shell">
        <div class="ui-screen-nav">
          <span class="ui-screen-brand"><i class="fa-solid fa-chalkboard-user"></i> 21st CTA Workspace</span>
          <span class="ui-screen-pill">Educator Co-Pilot</span>
        </div>
        <div class="ui-screen-kpis">
          <div><small>Workflow</small><strong>Lesson Aid</strong></div>
          <div><small>Pedagogy</small><strong>STEM Tools</strong></div>
          <div><small>AI Assist</small><strong>Fast Prep</strong></div>
        </div>
        <div class="ui-screen-chips">
          <span>Interactive Prep</span>
          <span>Formative Checks</span>
          <span>21st-Century Skills</span>
        </div>
      </div>`;
    }
    if (key.includes("ptrprogram") || key.includes("alumni")) {
      return `
      <div class="ui-screen-shell">
        <div class="ui-screen-nav">
          <span class="ui-screen-brand"><i class="fa-solid fa-users"></i> PTR Alumni Rwanda</span>
          <span class="ui-screen-pill">PTRP Network</span>
        </div>
        <div class="ui-screen-hero">
          <strong>Primary Teacher Residency Community</strong>
          <small>Connecting Resident Teachers, Mentors &amp; Model Schools</small>
        </div>
        <div class="ui-screen-chips">
          <span>Alumni Directory</span>
          <span>Mentorship</span>
          <span>Cohorts</span>
        </div>
      </div>`;
    }
    return `
    <div class="ui-screen-shell">
      <div class="ui-screen-nav">
        <span class="ui-screen-brand"><i class="${escapeHtml2(iconClass)}"></i> ${escapeHtml2(proj.category)}</span>
        <span class="ui-screen-pill">Web App</span>
      </div>
      <div class="ui-screen-hero">
        <strong>${escapeHtml2(proj.title)}</strong>
        <small>${escapeHtml2(formatDomain(proj.live_url) || proj.category)}</small>
      </div>
    </div>`;
  }
  function buildProjectVisualStage(proj, accent, domainText, projectIdx) {
    const iconClass = getProjectIcon(proj.category, proj.title);
    if (proj.screenshot_url) {
      return `
      <div class="project-preview-media">
        <img src="${escapeHtml2(proj.screenshot_url)}" alt="${escapeHtml2(proj.title)}" loading="lazy" />
        <div class="project-preview-scrim"><span><i class="fa-solid fa-expand"></i> Inspect Preview</span></div>
      </div>`;
    }
    if (proj.video_url) {
      const ytId = extractYouTubeId(proj.video_url);
      const thumb = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : "assets/images/backgrounds/bg-projects.jpg";
      return `
      <div class="project-preview-media project-video-thumb project-video-thumb-sm">
        <img src="${escapeHtml2(thumb)}" alt="${escapeHtml2(proj.title)}" loading="lazy" />
        <span class="video-play-chip"><i class="fa-solid fa-play"></i></span>
      </div>`;
    }
    const idxAttr = typeof projectIdx === "number" ? ` data-project-idx="${projectIdx}"` : "";
    const liveBtn = proj.live_url ? `<button type="button" class="chrome-live-btn"${idxAttr} title="Open live interactive site preview"><i class="fa-solid fa-desktop"></i> Live Preview</button>` : '<span class="chrome-status"><i class="fa-solid fa-signal"></i> Live</span>';
    return `
    <div class="project-ui-preview" style="--proj-accent: ${accent};">
      <div class="project-preview-chrome">
        <span class="chrome-dots"><i></i><i></i><i></i></span>
        <span class="chrome-url">${escapeHtml2(domainText || proj.category)}</span>
        ${liveBtn}
      </div>
      <div class="project-ui-canvas">
        ${buildDomainUiPreviewBody(proj, iconClass)}
      </div>
    </div>`;
  }
  var ProjectDetailShowcase = class {
    constructor() {
      __publicField(this, "projects", []);
      __publicField(this, "activeIndex", 0);
      __publicField(this, "autoLoadLive", false);
      __publicField(this, "modal", null);
      __publicField(this, "touchStartX", 0);
    }
    setProjects(items) {
      this.projects = items;
    }
    open(index, openLiveFrame = false) {
      if (this.projects.length === 0) return;
      this.activeIndex = (index % this.projects.length + this.projects.length) % this.projects.length;
      this.autoLoadLive = openLiveFrame;
      this.ensureModal();
      this.render();
      if (!this.modal) return;
      this.modal.style.display = "flex";
      window.setTimeout(() => this.modal?.classList.add("active"), 10);
      document.body.style.overflow = "hidden";
    }
    close() {
      if (!this.modal) return;
      this.modal.classList.remove("active");
      this.modal.querySelectorAll("iframe").forEach((f) => {
        f.src = "";
      });
      window.setTimeout(() => {
        if (this.modal) this.modal.style.display = "none";
      }, 240);
      document.body.style.overflow = "";
    }
    shift(dir) {
      if (this.projects.length === 0) return;
      this.activeIndex = (this.activeIndex + dir + this.projects.length) % this.projects.length;
      this.autoLoadLive = false;
      this.render();
    }
    ensureModal() {
      if (this.modal) return;
      const modal = document.createElement("div");
      modal.id = "project-detail-modal";
      modal.className = "modal project-detail-modal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-labelledby", "pdm-title");
      modal.innerHTML = `
      <div class="modal-content pdm-shell">
        <div class="modal-header pdm-header">
          <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
            <span id="pdm-category" class="project-category-pill"></span>
            <h3 id="pdm-title" style="margin:0;color:#ffffff;font-size:1.25rem;"></h3>
          </div>
          <div style="display:flex;align-items:center;gap:0.5rem;">
            <button type="button" id="pdm-prev" class="pdm-nav-btn" aria-label="Previous project" title="Previous project"><i class="fa-solid fa-chevron-left"></i></button>
            <span id="pdm-counter" class="pdm-counter"></span>
            <button type="button" id="pdm-next" class="pdm-nav-btn" aria-label="Next project" title="Next project"><i class="fa-solid fa-chevron-right"></i></button>
            <button type="button" id="pdm-close" class="modal-close" aria-label="Close project details">&times;</button>
          </div>
        </div>
        <div id="pdm-body" class="pdm-body"></div>
      </div>`;
      document.body.appendChild(modal);
      this.modal = modal;
      modal.querySelector("#pdm-close")?.addEventListener("click", () => this.close());
      modal.querySelector("#pdm-prev")?.addEventListener("click", () => this.shift(-1));
      modal.querySelector("#pdm-next")?.addEventListener("click", () => this.shift(1));
      modal.addEventListener("click", (e) => {
        if (e.target === modal) this.close();
      });
      modal.addEventListener(
        "touchstart",
        (e) => {
          this.touchStartX = e.changedTouches[0]?.screenX ?? 0;
        },
        { passive: true }
      );
      modal.addEventListener(
        "touchend",
        (e) => {
          const endX = e.changedTouches[0]?.screenX ?? 0;
          const delta = endX - this.touchStartX;
          if (Math.abs(delta) > 55) {
            this.shift(delta < 0 ? 1 : -1);
          }
        },
        { passive: true }
      );
      document.addEventListener("keydown", (e) => {
        if (!this.modal || !this.modal.classList.contains("active")) return;
        if (e.key === "Escape") this.close();
        if (e.key === "ArrowRight") this.shift(1);
        if (e.key === "ArrowLeft") this.shift(-1);
      });
    }
    render() {
      if (!this.modal) return;
      const p = this.projects[this.activeIndex];
      if (!p) return;
      const titleEl = this.modal.querySelector("#pdm-title");
      const catEl = this.modal.querySelector("#pdm-category");
      const counterEl = this.modal.querySelector("#pdm-counter");
      const bodyEl = this.modal.querySelector("#pdm-body");
      if (titleEl) titleEl.textContent = p.title;
      if (catEl) catEl.textContent = p.category || "Project";
      if (counterEl) counterEl.textContent = `${this.activeIndex + 1} / ${this.projects.length}`;
      if (!bodyEl) return;
      const domain = p.live_url ? formatDomain(p.live_url) : "";
      const icon = getProjectIcon(p.category, p.title);
      const techs = (p.technologies || []).map((t) => `<span class="tech-tag">${escapeHtml2(t)}</span>`).join("");
      let mediaMarkup = "";
      if (p.screenshot_url) {
        mediaMarkup = `
        <div class="pdm-media-frame">
          <img src="${escapeHtml2(p.screenshot_url)}" alt="${escapeHtml2(p.title)} screenshot" class="pdm-screenshot" />
          ${domain ? `<div class="pdm-media-caption"><i class="fa-solid fa-globe"></i> ${escapeHtml2(domain)}</div>` : ""}
        </div>`;
      } else if (p.video_url) {
        mediaMarkup = `
        <div class="pdm-media-frame pdm-video-frame">
          <iframe src="${escapeHtml2(p.video_url)}" title="${escapeHtml2(p.title)}" allowfullscreen loading="lazy"></iframe>
        </div>`;
      } else if (this.autoLoadLive && p.live_url) {
        mediaMarkup = `
        <div id="pdm-stage-wrap" class="pdm-preview-banner">
          <div class="pdm-browser-dots" style="justify-content:space-between;">
            <span style="display:flex;align-items:center;gap:0.4rem;"><i></i><i></i><i></i> Live Preview: ${escapeHtml2(domain)}</span>
            <a href="${escapeHtml2(p.live_url)}" target="_blank" rel="noopener noreferrer" style="color:#6ee7b7;font-size:0.76rem;font-weight:700;">Open Full Tab <i class="fa-solid fa-arrow-up-right-from-square"></i></a>
          </div>
          <div class="pdm-live-iframe-wrap">
            <iframe src="${escapeHtml2(p.live_url)}" title="${escapeHtml2(p.title)} Live Preview" loading="lazy"></iframe>
          </div>
        </div>`;
      } else {
        mediaMarkup = `
        <div id="pdm-stage-wrap" class="pdm-preview-banner">
          <div class="pdm-browser-dots"><span></span><span></span><span></span><small>${escapeHtml2(domain || p.category)}</small></div>
          <div class="pdm-banner-ui">${buildDomainUiPreviewBody(p, icon)}</div>
          ${p.live_url ? `<div style="padding:0.75rem 1.25rem;display:flex;justify-content:flex-end;gap:0.75rem;border-top:1px solid rgba(255,255,255,0.08);">
                   <button type="button" id="pdm-live-toggle" class="btn btn-outline" style="font-size:0.78rem;padding:0.45rem 0.95rem;"><i class="fa-solid fa-desktop"></i> Load Live Preview</button>
                 </div>` : ""}
        </div>`;
      }
      const links = [];
      if (p.live_url) {
        links.push(
          `<a href="${escapeHtml2(p.live_url)}" target="_blank" rel="noopener noreferrer" class="btn"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Live Demo</a>`
        );
      }
      if (p.github_url) {
        links.push(
          `<a href="${escapeHtml2(p.github_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline"><i class="fa-brands fa-github"></i> Source / Profile</a>`
        );
      }
      if (p.document_url) {
        links.push(
          `<a href="${escapeHtml2(p.document_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline"><i class="fa-solid fa-file-pdf"></i> Supporting Document</a>`
        );
      }
      const extraShots = Array.isArray(p.screenshots) ? p.screenshots.filter((s) => s && s !== p.screenshot_url) : [];
      const extraShotsHtml = extraShots.length > 0 ? `<div class="pdm-section" style="margin-bottom:1.1rem;">
             <h4><i class="fa-solid fa-images"></i> Additional Screenshots (${extraShots.length})</h4>
             <div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:0.7rem;">
               ${extraShots.map(
        (src, idx) => `<a href="${escapeHtml2(src)}" target="_blank" rel="noopener noreferrer" style="display:block;border-radius:10px;overflow:hidden;border:1px solid rgba(148,163,184,0.22);">
                     <img src="${escapeHtml2(src)}" alt="${escapeHtml2(p.title)} screenshot ${idx + 2}" style="width:100%;height:125px;object-fit:cover;display:block;" loading="lazy" />
                   </a>`
      ).join("")}
             </div>
           </div>` : "";
      bodyEl.innerHTML = `
      ${mediaMarkup}
      ${extraShotsHtml}
      <div class="pdm-details-grid">
        <div class="pdm-section">
          <h4><i class="fa-solid fa-circle-info"></i> Project Overview</h4>
          <p>${escapeHtml2(p.description)}</p>
        </div>
        <div class="pdm-section">
          <h4><i class="fa-solid fa-layer-group"></i> Category &amp; Live Deployment</h4>
          <p><strong>Classification:</strong> ${escapeHtml2(p.category || "Portfolio Innovation")}</p>
          ${domain ? `<p><strong>Hosted Endpoint:</strong> <a href="${escapeHtml2(p.live_url)}" target="_blank" rel="noopener noreferrer">${escapeHtml2(domain)}</a></p>` : ""}
          ${p.is_featured ? '<p><span class="featured-badge"><i class="fa-solid fa-star"></i> Flagship Featured Project</span></p>' : ""}
        </div>
      </div>
      ${techs ? `<div class="pdm-section" style="margin-top:1.1rem;"><h4><i class="fa-solid fa-microchip"></i> Technologies &amp; Stack</h4><div class="tech-tags">${techs}</div></div>` : ""}
      ${links.length > 0 ? `<div class="pdm-actions">${links.join("")}</div>` : ""}`;
      const shot = bodyEl.querySelector(".pdm-screenshot");
      shot?.addEventListener("click", () => shot.classList.toggle("zoomed"));
      const liveToggle = bodyEl.querySelector("#pdm-live-toggle");
      liveToggle?.addEventListener("click", () => {
        const stage = bodyEl.querySelector("#pdm-stage-wrap");
        if (!stage || !p.live_url) return;
        stage.innerHTML = `
        <div class="pdm-browser-dots" style="justify-content:space-between;">
          <span style="display:flex;align-items:center;gap:0.4rem;"><i></i><i></i><i></i> Live Preview: ${escapeHtml2(domain)}</span>
          <a href="${escapeHtml2(p.live_url)}" target="_blank" rel="noopener noreferrer" style="color:#6ee7b7;font-size:0.76rem;font-weight:700;">Open Full Tab <i class="fa-solid fa-arrow-up-right-from-square"></i></a>
        </div>
        <div class="pdm-live-iframe-wrap">
          <iframe src="${escapeHtml2(p.live_url)}" title="${escapeHtml2(p.title)} Live Preview" loading="lazy"></iframe>
        </div>`;
      });
    }
  };

  // src/frontend/cmsHydrate.ts
  var projectShowcase = new ProjectDetailShowcase();
  function escapeHtml3(raw) {
    return String(raw ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function getApiBaseCandidates() {
    const bases = [""];
    if ((window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") && window.location.port !== "3000") {
      bases.push("http://localhost:3000");
    }
    return bases;
  }
  async function fetchPortfolioData() {
    const qs = window.location.search.includes("preview=draft") ? "?preview=draft" : "";
    for (const base of getApiBaseCandidates()) {
      try {
        const res = await fetch(`${base}/api/portfolio${qs}`, {
          cache: "no-store",
          credentials: qs ? "include" : "same-origin"
        });
        if (res.ok) {
          return await res.json();
        }
      } catch {
      }
    }
    return null;
  }
  function trackVisitor() {
    const path = window.location.pathname || "/";
    const payload = JSON.stringify({ pagePath: path, referrer: document.referrer || "" });
    for (const base of getApiBaseCandidates()) {
      fetch(`${base}/api/portfolio`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: payload,
        keepalive: true
      }).catch(() => {
      });
      break;
    }
  }
  function formatDomainLabel(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  }
  function getOrgInitials(org) {
    const words = org.replace(/[^A-Za-z0-9\s]/g, " ").trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) return "HT";
    if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  function describeSkillLevel(proficiency) {
    if (proficiency >= 90) return "Core Mastery";
    if (proficiency >= 80) return "Advanced Practice";
    return "Proficient";
  }
  function applyAppearanceAndPage(data) {
    const a = data.appearance;
    const root = document.documentElement;
    if (a.primaryColor) root.style.setProperty("--green-dark", a.primaryColor);
    if (a.accentColor) root.style.setProperty("--green-medium", a.accentColor);
    if (typeof a.glassBlurPx === "number") {
      root.style.setProperty("--glass-blur", `${a.glassBlurPx}px`);
    }
    const userCustomFont = localStorage.getItem("honore-font-type");
    if (!userCustomFont && a.fontFamily) {
      document.body.style.fontFamily = `'${a.fontFamily}', system-ui, sans-serif`;
    }
    document.body.classList.toggle("no-animations", a.animationsEnabled === false);
    const impactStrip = document.querySelector(".impact-strip");
    if (impactStrip) impactStrip.style.display = a.showImpactStrip === false ? "none" : "";
    const pillarsGrid = document.querySelector(".pillars-grid");
    if (pillarsGrid) pillarsGrid.style.display = a.showPillars === false ? "none" : "";
    const quoteBox = document.getElementById("hero-quote-container");
    if (quoteBox) quoteBox.style.display = a.showQuotes === false ? "none" : "";
    const milestoneSection = document.getElementById("cms-milestone-section");
    if (milestoneSection) {
      milestoneSection.style.display = a.showMilestoneCard === false ? "none" : "";
    }
    const footerCopy = document.getElementById("cms-footer-copyright");
    if (footerCopy && a.footerCopyright) {
      footerCopy.innerHTML = `${escapeHtml3(a.footerCopyright)} &bull; <a href="admin.html" style="color: #6ee7b7; text-decoration: underline;">Admin Portal</a>`;
    }
    const pageSlug = document.body.getAttribute("data-page") || "index";
    const currentPage = data.pages.find((p) => p.slug === pageSlug);
    if (currentPage) {
      if (currentPage.title) document.title = currentPage.title;
      if (currentPage.meta_description) {
        let meta = document.querySelector('meta[name="description"]');
        if (!meta) {
          meta = document.createElement("meta");
          meta.name = "description";
          document.head.appendChild(meta);
        }
        meta.content = currentPage.meta_description;
      }
      if (currentPage.background_image) {
        const bg = currentPage.background_image.trim();
        const resolvedBg = bg.startsWith("http") || bg.startsWith("data:") || bg.startsWith("/") ? bg : `/${bg}`;
        document.body.style.setProperty("--page-bg-image", `url('${resolvedBg}')`);
      }
      if (typeof currentPage.overlay_opacity === "number") {
        document.body.style.setProperty("--page-overlay-opacity", String(currentPage.overlay_opacity));
      }
      const pageTitleEl = document.querySelector("main .section-title");
      if (pageSlug !== "index" && pageTitleEl && currentPage.hero_title) {
        pageTitleEl.textContent = currentPage.hero_title;
      }
      const pageSubEl = document.querySelector("main .section-subtitle");
      if (pageSlug !== "index" && pageSubEl && currentPage.hero_subtitle) {
        pageSubEl.textContent = currentPage.hero_subtitle;
      }
    }
    const navMap = new Map(data.pages.map((p) => [p.slug === "index" ? "index.html" : `${p.slug}.html`, p]));
    document.querySelectorAll(".nav-links a").forEach((link) => {
      const href = link.getAttribute("href") || "";
      const pg = navMap.get(href);
      if (pg) {
        link.textContent = pg.nav_label;
        link.style.display = pg.is_visible ? "" : "none";
      }
    });
  }
  function hydrateProfileAndContact(profile) {
    if (!profile) return;
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.textContent = val;
    };
    setText("cms-hero-name", profile.full_name);
    setText("cms-hero-headline", profile.headline);
    setText("cms-hero-intro", profile.intro);
    setText("cms-hero-subtitle", profile.subtitle);
    setText("cms-hero-current-title", profile.current_title);
    setText("cms-hero-current-org", `${profile.current_organization} \u2022 ${profile.current_period}`);
    setText("cms-hero-badge", `${profile.current_title} \u2022 ${profile.current_organization}`);
    const portrait = document.getElementById("cms-hero-portrait");
    if (portrait && profile.profile_image_url) {
      portrait.src = profile.profile_image_url;
    }
    const cvHeroBtn = document.getElementById("cms-hero-cv-download");
    if (cvHeroBtn && profile.cv_file_url) {
      cvHeroBtn.href = profile.cv_file_url;
    }
    const bioContainer = document.getElementById("cms-bio-paragraphs");
    if (bioContainer && Array.isArray(profile.bio_paragraphs) && profile.bio_paragraphs.length > 0) {
      const existingQuotes = Array.from(bioContainer.querySelectorAll(".ministry-quote, .profile-cta"));
      const firstParagraphs = profile.bio_paragraphs.slice(0, 2);
      const extraParagraphs = profile.bio_paragraphs.slice(2);
      const leadHtml = firstParagraphs.map((p) => `<p>${escapeHtml3(p)}</p>`).join("");
      const extraHtml = extraParagraphs.length > 0 ? `<div id="cms-bio-expandable" class="bio-expandable">${extraParagraphs.map((p) => `<p>${escapeHtml3(p)}</p>`).join("")}</div>
           <button type="button" class="bio-toggle-btn" data-bio-toggle="cms-bio-expandable" aria-expanded="false">
             <i class="fa-solid fa-chevron-down"></i> Read Full Biography &amp; Philosophy
           </button>` : "";
      bioContainer.innerHTML = `${leadHtml}${extraHtml}`;
      existingQuotes.forEach((node) => bioContainer.appendChild(node));
    }
    if (profile.email) {
      document.querySelectorAll("[data-cms-email]").forEach((a) => {
        a.href = `mailto:${profile.email}`;
        if (a.dataset.cmsLabel !== "preserve") a.textContent = profile.email;
      });
      document.querySelectorAll("[data-copy-email]").forEach((btn) => {
        btn.setAttribute("data-copy", profile.email);
      });
    }
    if (profile.phone) {
      const cleanPhone = profile.phone.replace(/\s+/g, "");
      document.querySelectorAll("[data-cms-phone]").forEach((a) => {
        a.href = `tel:${cleanPhone}`;
        if (a.dataset.cmsLabel !== "preserve") a.textContent = profile.phone;
      });
      document.querySelectorAll("[data-copy-phone]").forEach((btn) => {
        btn.setAttribute("data-copy", profile.phone);
      });
    }
    if (profile.location) {
      setText("cms-contact-location", profile.location);
    }
    document.querySelectorAll(".brand-desc").forEach((el) => {
      if (profile.footer_about) el.textContent = profile.footer_about;
    });
  }
  function hydrateContactPageSettings(settings) {
    if (!settings) return;
    const setText = (id, val) => {
      const el = document.getElementById(id);
      if (el && val) el.textContent = val;
    };
    setText("contact-hero-title", settings.heroTitle);
    setText("contact-hero-sub", settings.heroSubtitle);
    setText("cms-contact-intro", settings.introText);
    setText("cms-contact-role", settings.roleTitle);
    setText("cms-contact-org", settings.organizationName);
    setText("cms-contact-location", settings.locationText);
    setText("cms-contact-availability", settings.availabilityText);
    const formPanel = document.getElementById("contact-form-panel");
    if (formPanel && settings.showContactForm === false) {
      const form = document.getElementById("contact-form");
      if (form) {
        form.innerHTML = '<p class="contact-availability-box" style="margin:0;">Direct form submissions are currently paused. Please reach out directly via email or phone shown on the left.</p>';
      }
    }
  }
  function hydrateDynamicStats(data) {
    const yearsCount = Math.max(4, (/* @__PURE__ */ new Date()).getFullYear() - 2022);
    const updates = [
      ["cms-stat-projects", `${data.projects.length}`],
      ["cms-stat-years", `${yearsCount}+`],
      ["cms-stat-skills", `${data.skills.length}`],
      ["cms-stat-certs", `${data.certificates.length}`],
      ["cms-stat-experiences", `${data.experiences.length}`],
      ["cms-hub-exp", `${data.experiences.length}`],
      ["cms-hub-edu", `${data.education.length}`],
      ["cms-hub-skills", `${data.skills.length}`],
      ["cms-hub-certs", `${data.certificates.length}`],
      ["cms-hub-pubs", `${data.publications.length}`]
    ];
    updates.forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.textContent = val;
      animateCounterElement(el, val);
    });
  }
  function hydrateExperiences(experiences) {
    const rolesContainer = document.getElementById("cms-roles-list");
    if (rolesContainer && experiences.length > 0) {
      rolesContainer.classList.add("exp-timeline");
      rolesContainer.innerHTML = experiences.map((exp, idx) => {
        const periodLabel = exp.is_current ? `${escapeHtml3(exp.start_date)} \u2013 Present` : `${escapeHtml3(exp.start_date)} \u2013 ${escapeHtml3(exp.end_date)}`;
        const isFirstCurrent = exp.is_current && idx === 0;
        const accent = escapeHtml3(exp.accent_color || "#10b981");
        const initials = getOrgInitials(exp.organization);
        const logoHtml = exp.logo_url ? `<img src="${escapeHtml3(exp.logo_url)}" alt="${escapeHtml3(exp.organization)} logo" class="exp-org-logo-img" />` : `<span class="exp-org-initials" style="border-color:${accent};color:${accent};">${escapeHtml3(initials)}</span>`;
        const responsibilities = (exp.responsibilities || []).map(
          (r) => `<li><i class="fa-solid fa-check-double" style="color: ${accent};"></i><span>${escapeHtml3(r)}</span></li>`
        ).join("");
        const achievements = (exp.achievements || []).map(
          (a) => `<li><i class="fa-solid fa-award" style="color: #fbbf24;"></i><span>${escapeHtml3(a)}</span></li>`
        ).join("");
        const detailsId = `exp-details-${exp.id || idx}`;
        const expandedByDefault = idx < 2;
        return `
        <article class="exp-timeline-item ${isFirstCurrent ? "is-current-primary" : ""}">
          <div class="exp-timeline-node ${exp.is_current ? "active-node" : ""}" style="--node-accent: ${accent};">
            <span></span>
          </div>
          <div class="role-item card exp-timeline-card ${isFirstCurrent ? "exp-card-featured" : ""}" style="border-left: 5px solid ${accent} !important;">
            <div class="exp-card-header">
              <div class="exp-org-row">
                ${logoHtml}
                <div>
                  <h3>${escapeHtml3(exp.job_title)}</h3>
                  <p class="exp-org-name" style="color: ${accent} !important;">
                    ${escapeHtml3(exp.organization)}${exp.location ? ` &bull; ${escapeHtml3(exp.location)}` : ""}
                  </p>
                </div>
              </div>
              <div class="exp-badges-col">
                <span class="exp-period-pill ${exp.is_current ? "current" : ""}">
                  ${exp.is_current ? '<span class="live-dot"></span> ' : ""}${periodLabel}
                </span>
              </div>
            </div>
            <p class="exp-summary">${escapeHtml3(exp.summary)}</p>
            ${responsibilities || achievements ? `<button type="button" class="exp-expand-btn" data-exp-toggle="${detailsId}" aria-expanded="${expandedByDefault}">
                     <i class="fa-solid ${expandedByDefault ? "fa-chevron-up" : "fa-chevron-down"}"></i>
                     <span>${expandedByDefault ? "Hide Key Responsibilities &amp; Impact" : "View Key Responsibilities &amp; Impact"}</span>
                   </button>
                   <div id="${detailsId}" class="exp-details-panel ${expandedByDefault ? "open" : ""}">
                     ${responsibilities ? `<ul class="exp-list">${responsibilities}</ul>` : ""}
                     ${achievements ? `<ul class="exp-list exp-achievements">${achievements}</ul>` : ""}
                     ${exp.image_url ? `<img src="${escapeHtml3(exp.image_url)}" alt="${escapeHtml3(exp.organization)}" class="exp-photo" loading="lazy" />` : ""}
                   </div>` : ""}
          </div>
        </article>`;
      }).join("");
      rolesContainer.addEventListener("click", (event) => {
        const btn = event.target?.closest("[data-exp-toggle]");
        if (!btn) return;
        const targetId = btn.getAttribute("data-exp-toggle");
        if (!targetId) return;
        const panel = document.getElementById(targetId);
        if (!panel) return;
        const open = panel.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(open));
        btn.innerHTML = `<i class="fa-solid ${open ? "fa-chevron-up" : "fa-chevron-down"}"></i>
        <span>${open ? "Hide Key Responsibilities &amp; Impact" : "View Key Responsibilities &amp; Impact"}</span>`;
      });
      initScrollReveal(rolesContainer);
    }
    const cvRoles = document.getElementById("cms-cv-roles-list");
    if (cvRoles && experiences.length > 0) {
      cvRoles.innerHTML = experiences.map(
        (exp) => `
      <div class="role-item" style="margin-bottom:1.25rem;padding:1.4rem;">
        <h4 style="margin-bottom:0.35rem;">${escapeHtml3(exp.job_title)}</h4>
        <div class="role-meta" style="color:#6ee7b7;font-weight:700;font-size:0.86rem;margin-bottom:0.5rem;">
          ${escapeHtml3(exp.organization)} | ${escapeHtml3(exp.start_date)} \u2013 ${exp.is_current ? "Present" : escapeHtml3(exp.end_date)}
        </div>
        <p style="margin-bottom:0;">${escapeHtml3(exp.summary)}</p>
      </div>`
      ).join("");
    }
  }
  function renderProjectCardMarkup(proj, masterIdx) {
    const accentPalette = ["#10b981", "#0ea5e9", "#6366f1", "#f97316", "#06b6d4", "#d97706"];
    const accent = accentPalette[masterIdx % accentPalette.length];
    const domainText = proj.live_url ? formatDomainLabel(proj.live_url) : "";
    const isVideoProject = Boolean(proj.video_url) || proj.category.toLowerCase().includes("media");
    const techs = (proj.technologies || []).slice(0, 4).map((t) => `<span class="tech-tag">${escapeHtml3(t)}</span>`).join("");
    const visualPreview = buildProjectVisualStage(proj, accent, domainText, masterIdx);
    return `
  <article class="card project-card ${isVideoProject ? "project-card-video-compact" : ""}" data-project-idx="${masterIdx}" style="border-top-color: ${accent} !important;">
    ${visualPreview}
    <div class="project-card-body">
      <div class="project-card-top">
        <span class="project-category-pill">${escapeHtml3(proj.category || "Project")}</span>
        ${proj.is_featured ? '<span class="featured-badge" style="margin-bottom:0;"><i class="fa-solid fa-star"></i> Featured</span>' : ""}
      </div>
      <h3>${escapeHtml3(proj.title)}</h3>
      ${domainText ? `<div class="project-domain"><i class="fa-solid fa-globe"></i> ${escapeHtml3(domainText)}</div>` : ""}
      <p>${escapeHtml3(proj.description)}</p>
      ${techs ? `<div class="tech-tags">${techs}</div>` : ""}
      <div class="project-card-actions">
        <button type="button" class="btn btn-outline project-detail-btn" data-project-idx="${masterIdx}">
          <i class="fa-solid fa-magnifying-glass-chart"></i> ${isVideoProject ? "Watch" : "Preview"}
        </button>
        ${proj.live_url ? `<a href="${escapeHtml3(proj.live_url)}" target="_blank" rel="noopener noreferrer" class="btn"><i class="fa-solid fa-arrow-up-right-from-square"></i> Open Live</a>` : ""}
        ${proj.github_url ? `<a href="${escapeHtml3(proj.github_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline"><i class="fa-brands fa-github"></i> GitHub</a>` : ""}
      </div>
    </div>
  </article>`;
  }
  function hydrateHomeProjects(projects) {
    const homeGrid = document.getElementById("cms-home-projects-grid");
    if (!homeGrid || projects.length === 0) return;
    projectShowcase.setProjects(projects);
    const featuredSlice = projects.slice(0, 6);
    homeGrid.innerHTML = featuredSlice.map((proj) => renderProjectCardMarkup(proj, projects.indexOf(proj))).join("");
    homeGrid.addEventListener("click", (event) => {
      const target = event.target;
      if (!target) return;
      if (target.closest("a")) return;
      const card = target.closest("[data-project-idx]");
      if (!card) return;
      const idx = Number(card.getAttribute("data-project-idx") || "0");
      projectShowcase.open(idx);
    });
    initScrollReveal(homeGrid);
  }
  function hydrateProjects(projects) {
    const grid = document.getElementById("cms-projects-grid");
    const filterBar = document.getElementById("cms-project-filters");
    const searchInput = document.getElementById("cms-project-search");
    const countEl = document.getElementById("cms-project-count");
    if (!grid || projects.length === 0) return;
    projectShowcase.setProjects(projects);
    const categories = ["All", ...Array.from(new Set(projects.map((p) => p.category || "Project")))];
    let activeCategory = "All";
    let searchQuery = "";
    const renderGrid = () => {
      const q = searchQuery.trim().toLowerCase();
      const visible = projects.filter((p) => {
        const catOk = activeCategory === "All" || (p.category || "Project") === activeCategory;
        if (!catOk) return false;
        if (!q) return true;
        const haystack = `${p.title} ${p.category} ${p.description} ${(p.technologies || []).join(" ")} ${p.live_url}`.toLowerCase();
        return haystack.includes(q);
      });
      if (countEl) {
        countEl.textContent = `Showing ${visible.length} of ${projects.length} project${projects.length === 1 ? "" : "s"}`;
      }
      if (visible.length === 0) {
        grid.innerHTML = `
        <div class="card empty-filter-state" style="grid-column: 1 / -1; text-align:center; padding:3rem 1.5rem;">
          <i class="fa-solid fa-magnifying-glass" style="font-size:2rem;color:#6ee7b7;margin-bottom:0.8rem;"></i>
          <h3>No matching projects found</h3>
          <p>Try clearing your search filter or choosing another category.</p>
          <button type="button" id="reset-project-filters" class="btn btn-outline" style="width:fit-content;margin:0 auto;">Show All Projects</button>
        </div>`;
        grid.querySelector("#reset-project-filters")?.addEventListener("click", () => {
          activeCategory = "All";
          searchQuery = "";
          if (searchInput) searchInput.value = "";
          filterBar?.querySelectorAll(".filter-pill").forEach((b) => {
            b.classList.toggle("active", b.getAttribute("data-cat") === "All");
          });
          renderGrid();
        });
        return;
      }
      grid.innerHTML = visible.map((proj) => renderProjectCardMarkup(proj, projects.indexOf(proj))).join("");
      initScrollReveal(grid);
    };
    grid.addEventListener("click", (event) => {
      const target = event.target;
      if (target?.closest("a")) return;
      const liveBtn = target?.closest(".chrome-live-btn");
      if (liveBtn) {
        const idx2 = parseInt(liveBtn.dataset.projectIdx || "", 10);
        if (!Number.isNaN(idx2)) projectShowcase.open(idx2, true);
        return;
      }
      const btn = target?.closest(".project-detail-btn, .project-preview-media, .project-ui-preview");
      const card = target?.closest("[data-project-idx]");
      const triggerEl = btn?.closest("[data-project-idx]") ?? card;
      if (!triggerEl) return;
      const idx = parseInt(triggerEl.dataset.projectIdx || "", 10);
      if (!Number.isNaN(idx)) {
        projectShowcase.open(idx, false);
      }
    });
    if (filterBar) {
      filterBar.innerHTML = categories.map(
        (cat) => `<button type="button" class="filter-pill ${cat === activeCategory ? "active" : ""}" data-cat="${escapeHtml3(cat)}">${escapeHtml3(cat)}</button>`
      ).join("");
      filterBar.addEventListener("click", (event) => {
        const target = event.target?.closest(".filter-pill");
        if (!target) return;
        activeCategory = target.dataset.cat || "All";
        filterBar.querySelectorAll(".filter-pill").forEach((b) => {
          b.classList.toggle("active", b === target);
        });
        renderGrid();
      });
    }
    searchInput?.addEventListener("input", () => {
      searchQuery = searchInput.value;
      renderGrid();
    });
    renderGrid();
  }
  function hydrateSkills(skills) {
    const container = document.getElementById("cms-skills-dashboard");
    const filterBar = document.getElementById("cms-skills-filters");
    if (!container || skills.length === 0) return;
    const categories = ["All", ...Array.from(new Set(skills.map((s) => s.category || "General")))];
    let activeCategory = "All";
    const renderSkills = () => {
      const visible = activeCategory === "All" ? skills : skills.filter((s) => (s.category || "General") === activeCategory);
      container.innerHTML = visible.map((s) => {
        const tier = describeSkillLevel(s.proficiency);
        return `
        <div class="skill-bar-card">
          <div class="skill-card-meta">
            <span class="skill-cat-tag">${escapeHtml3(s.category)}</span>
            <span class="skill-tier-badge">${escapeHtml3(tier)}</span>
          </div>
          <div class="skill-bar-head">
            <span><i class="${escapeHtml3(s.icon || "fa-solid fa-code")}" style="color:#6ee7b7;margin-right:0.35rem;"></i> ${escapeHtml3(s.name)}</span>
            <span style="color:#6ee7b7;">${s.proficiency}%</span>
          </div>
          <div class="skill-bar-track">
            <div class="skill-bar-fill" style="width: ${Math.min(100, Math.max(10, s.proficiency))}%;"></div>
          </div>
        </div>`;
      }).join("");
      initScrollReveal(container);
    };
    if (filterBar) {
      filterBar.innerHTML = categories.map(
        (cat) => `<button type="button" class="filter-pill ${cat === activeCategory ? "active" : ""}" data-cat="${escapeHtml3(cat)}">${escapeHtml3(cat)}</button>`
      ).join("");
      filterBar.addEventListener("click", (event) => {
        const btn = event.target?.closest(".filter-pill");
        if (!btn) return;
        activeCategory = btn.dataset.cat || "All";
        filterBar.querySelectorAll(".filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
        renderSkills();
      });
    }
    renderSkills();
  }
  function hydrateEducation(education) {
    const timeline = document.getElementById("cms-education-timeline");
    if (!timeline || education.length === 0) return;
    timeline.innerHTML = education.map((edu) => {
      const certBtn = edu.certificate_url ? `<div style="display:flex;gap:0.8rem;flex-wrap:wrap;margin-top:1.2rem;">
            <button type="button" class="btn btn-view preview-btn" data-file="${escapeHtml3(edu.certificate_url)}" data-title="${escapeHtml3(edu.degree_title)}"><i class="fa-solid fa-eye"></i> Preview Certificate</button>
            <a href="${escapeHtml3(edu.certificate_url)}" download class="btn btn-download"><i class="fa-solid fa-download"></i> Download</a>
          </div>` : "";
      const highlights = (edu.highlights || []).map((h) => `<span class="skill-pill">${escapeHtml3(h)}</span>`).join("");
      return `
      <div class="timeline-item">
        <div class="timeline-content" style="border-left: 5px solid ${escapeHtml3(edu.accent_color || "#0ea5e9")};">
          <div class="timeline-date">${escapeHtml3(edu.period)} &bull; ${escapeHtml3(edu.status)}</div>
          <h3>${escapeHtml3(edu.institution)}</h3>
          <p><strong>${escapeHtml3(edu.degree_title)}</strong></p>
          <p>${escapeHtml3(edu.description)}</p>
          ${highlights ? `<div class="skills-pills">${highlights}</div>` : ""}
          ${certBtn}
        </div>
      </div>`;
    }).join("");
    initScrollReveal(timeline);
  }
  function hydrateCertificates(certificates) {
    const grid = document.getElementById("cms-certificates-grid");
    const filterBar = document.getElementById("cms-cert-filters");
    if (!grid || certificates.length === 0) return;
    const categories = ["All", ...Array.from(new Set(certificates.map((c) => c.category || "Certificate")))];
    let activeCategory = "All";
    const renderCerts = () => {
      const visible = activeCategory === "All" ? certificates : certificates.filter((c) => (c.category || "Certificate") === activeCategory);
      grid.innerHTML = visible.map(
        (cert) => `
      <div class="card doc-card" style="border-top: 4px solid ${escapeHtml3(cert.accent_color || "#10b981")};">
        <div>
          <span class="badge" style="margin-bottom:0.65rem;">${escapeHtml3(cert.category)}${cert.issue_period ? ` \u2022 ${escapeHtml3(cert.issue_period)}` : ""}</span>
          <h3>${escapeHtml3(cert.title)}</h3>
          <p style="font-weight:700;color:#6ee7b7 !important;margin-bottom:0.5rem;">${escapeHtml3(cert.issuer)}</p>
          <p>${escapeHtml3(cert.description)}</p>
        </div>
        ${cert.file_url ? `<div class="doc-card-actions">
                <button type="button" class="btn btn-view preview-btn" data-file="${escapeHtml3(cert.file_url)}" data-title="${escapeHtml3(cert.title)}"><i class="fa-solid fa-eye"></i> Preview</button>
                <a class="btn btn-download" href="${escapeHtml3(cert.file_url)}" download><i class="fa-solid fa-download"></i> Download</a>
              </div>` : ""}
      </div>`
      ).join("");
      initScrollReveal(grid);
    };
    if (filterBar) {
      filterBar.innerHTML = categories.map(
        (cat) => `<button type="button" class="filter-pill ${cat === activeCategory ? "active" : ""}" data-cat="${escapeHtml3(cat)}">${escapeHtml3(cat)}</button>`
      ).join("");
      filterBar.addEventListener("click", (event) => {
        const btn = event.target?.closest(".filter-pill");
        if (!btn) return;
        activeCategory = btn.dataset.cat || "All";
        filterBar.querySelectorAll(".filter-pill").forEach((b) => b.classList.toggle("active", b === btn));
        renderCerts();
      });
    }
    renderCerts();
  }
  function hydratePublications(publications) {
    const grid = document.getElementById("cms-publications-grid");
    if (!grid || publications.length === 0) return;
    const existingTitles = new Set(
      Array.from(grid.querySelectorAll("h4, h3")).map((h) => h.textContent?.trim().toLowerCase() || "")
    );
    publications.forEach((pub) => {
      if (existingTitles.has(pub.title.trim().toLowerCase())) return;
      const card = document.createElement("div");
      card.className = "card video-card-compact";
      const ytId = extractYouTubeId(pub.video_url || pub.external_url || "");
      const thumb = ytId ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg` : "";
      const mediaHtml = pub.video_url ? `<div class="video-facade compact-thumb" data-video-embed="${escapeHtml3(pub.video_url)}" data-video-title="${escapeHtml3(pub.title)}">
           ${thumb ? `<img src="${escapeHtml3(thumb)}" alt="${escapeHtml3(pub.title)}" loading="lazy" />` : ""}
           <span class="video-play-chip"><i class="fa-solid fa-play"></i></span>
         </div>` : "";
      card.innerHTML = `
      ${mediaHtml}
      <div class="video-compact-body">
        <span class="video-compact-cat">${escapeHtml3(pub.category)}${pub.published_date ? ` \u2022 ${escapeHtml3(pub.published_date)}` : ""}</span>
        <h4>${escapeHtml3(pub.title)}</h4>
        <p>${escapeHtml3(pub.summary)}</p>
        ${pub.external_url ? `<a href="${escapeHtml3(pub.external_url)}" target="_blank" rel="noopener noreferrer" class="video-compact-link"><i class="fa-solid fa-arrow-up-right-from-square"></i> Watch / Read</a>` : ""}
      </div>`;
      grid.prepend(card);
    });
    initCompactVideoFacades(grid);
  }
  async function initCmsHydration() {
    trackVisitor();
    const data = await fetchPortfolioData();
    if (!data) return;
    applyAppearanceAndPage(data);
    hydrateProfileAndContact(data.profile);
    hydrateContactPageSettings(data.contactSettings);
    hydrateDynamicStats(data);
    hydrateExperiences(data.experiences);
    hydrateEducation(data.education);
    hydrateSkills(data.skills);
    hydrateHomeProjects(data.projects);
    hydrateProjects(data.projects);
    hydrateCertificates(data.certificates);
    hydratePublications(data.publications);
    if (Array.isArray(data.media) && data.media.length > 0) {
      mergeCmsGalleryItems(data.media);
    }
  }

  // src/frontend/contact.ts
  function getContactEndpoints() {
    const endpoints = ["/api/contact"];
    if ((window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") && window.location.port !== "3000") {
      endpoints.push("http://localhost:3000/api/contact");
    }
    return endpoints;
  }
  async function loadAntiBotChallenge() {
    const qEl = document.getElementById("captcha-question");
    const tokEl = document.getElementById("captcha-token");
    if (!qEl || !tokEl) return;
    for (const endpoint of getContactEndpoints()) {
      try {
        const res = await fetch(endpoint, { cache: "no-store" });
        if (!res.ok) continue;
        const data = await res.json();
        if (data.question && data.token) {
          qEl.textContent = data.question;
          tokEl.value = data.token;
          return;
        }
      } catch {
      }
    }
    qEl.textContent = "Unavailable";
  }
  async function submitToContactApi(payload) {
    let lastError = new Error("Unable to reach contact service.");
    for (const endpoint of getContactEndpoints()) {
      try {
        const response = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await response.json().catch(() => ({}));
        if (response.ok && data.success) {
          return data;
        }
        if (response.status >= 400 && response.status < 500 && response.status !== 404 && response.status !== 405) {
          throw new Error(data.error || `Submission declined (${response.status})`);
        }
        lastError = new Error(data.error || `Endpoint returned ${response.status}`);
      } catch (error) {
        lastError = error instanceof Error ? error : new Error("Network error");
      }
    }
    throw lastError;
  }
  function setFieldFeedback(fieldId, message) {
    const hint = document.getElementById(`${fieldId}-error`);
    const input = document.getElementById(fieldId);
    if (hint) hint.textContent = message;
    if (input) {
      input.classList.toggle("input-invalid", Boolean(message));
      input.setAttribute("aria-invalid", message ? "true" : "false");
    }
  }
  function initContactForm() {
    const contactForm = document.getElementById("contact-form");
    const contactStatus = document.getElementById("contact-status");
    if (!contactForm || !contactStatus) return;
    const nameEl = document.getElementById("name");
    const emailEl = document.getElementById("email");
    const orgEl = document.getElementById("organization");
    const subjectEl = document.getElementById("subject");
    const messageEl = document.getElementById("message");
    const consentEl = document.getElementById("consent");
    const captchaAnsEl = document.getElementById("captcha-answer");
    const captchaTokEl = document.getElementById("captcha-token");
    const charCountEl = document.getElementById("message-char-count");
    const successCard = document.getElementById("contact-success-card");
    const successText = document.getElementById("contact-success-text");
    const deliveryNote = document.getElementById("contact-delivery-note");
    document.getElementById("contact-hero-cta")?.addEventListener("click", (e) => {
      e.preventDefault();
      document.getElementById("contact-form-panel")?.scrollIntoView({ behavior: "smooth", block: "start" });
      nameEl?.focus();
    });
    void loadAntiBotChallenge();
    document.getElementById("captcha-refresh-btn")?.addEventListener("click", () => {
      if (captchaAnsEl) captchaAnsEl.value = "";
      setFieldFeedback("captcha", "");
      void loadAntiBotChallenge();
    });
    messageEl?.addEventListener("input", () => {
      const len = messageEl.value.length;
      if (charCountEl) {
        charCountEl.textContent = `${len} / 4000`;
        charCountEl.style.color = len > 3800 ? "#fca5a5" : "#94a3b8";
      }
      if (len >= 10) setFieldFeedback("message", "");
    });
    const validateName = () => {
      const val = (nameEl?.value ?? "").trim();
      if (val.length < 2) {
        setFieldFeedback("name", "Please enter your full name (at least 2 characters).");
        return false;
      }
      setFieldFeedback("name", "");
      return true;
    };
    const validateEmail = () => {
      const val = (emailEl?.value ?? "").trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
        setFieldFeedback("email", "Please enter a valid email address.");
        return false;
      }
      setFieldFeedback("email", "");
      return true;
    };
    const validateSubject = () => {
      const val = (subjectEl?.value ?? "").trim();
      if (!val) {
        setFieldFeedback("subject", "Please choose the subject / purpose of your message.");
        return false;
      }
      setFieldFeedback("subject", "");
      return true;
    };
    const validateMessage = () => {
      const val = (messageEl?.value ?? "").trim();
      if (val.length < 10) {
        setFieldFeedback("message", "Please write a message of at least 10 characters.");
        return false;
      }
      setFieldFeedback("message", "");
      return true;
    };
    const validateCaptcha = () => {
      const val = (captchaAnsEl?.value ?? "").trim();
      if (!val || Number.isNaN(Number(val))) {
        setFieldFeedback("captcha", "Please answer the short human verification question.");
        return false;
      }
      setFieldFeedback("captcha", "");
      return true;
    };
    const validateConsent = () => {
      if (!consentEl?.checked) {
        setFieldFeedback("consent", "Please check this box to confirm privacy consent.");
        return false;
      }
      setFieldFeedback("consent", "");
      return true;
    };
    nameEl?.addEventListener("blur", validateName);
    emailEl?.addEventListener("blur", validateEmail);
    subjectEl?.addEventListener("change", validateSubject);
    messageEl?.addEventListener("blur", validateMessage);
    consentEl?.addEventListener("change", validateConsent);
    let isSubmitting = false;
    contactForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmitting) return;
      const checks = [
        validateName(),
        validateEmail(),
        validateSubject(),
        validateMessage(),
        validateCaptcha(),
        validateConsent()
      ];
      if (checks.some((ok) => !ok)) {
        contactStatus.textContent = "Please complete all required fields highlighted above.";
        contactStatus.style.color = "#fda4af";
        showToast("Please review highlighted fields before sending.", "error");
        return;
      }
      const submitBtn = document.getElementById("contact-submit-btn");
      const originalBtnHtml = submitBtn?.innerHTML ?? "Send Message";
      isSubmitting = true;
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending Inquiry...';
      }
      contactStatus.textContent = "";
      const payload = {
        name: (nameEl?.value ?? "").trim(),
        email: (emailEl?.value ?? "").trim(),
        organization: (orgEl?.value ?? "").trim(),
        subject: (subjectEl?.value ?? "").trim(),
        message: (messageEl?.value ?? "").trim(),
        consent: Boolean(consentEl?.checked),
        challengeToken: captchaTokEl?.value ?? "",
        challengeAnswer: (captchaAnsEl?.value ?? "").trim(),
        website: (document.getElementById("website")?.value ?? "").trim()
      };
      try {
        const result = await submitToContactApi(payload);
        if (successText) {
          successText.textContent = `Thank you for reaching out, ${payload.name}. Your message has been received. I appreciate you taking the time to connect with me.`;
        }
        if (deliveryNote) {
          deliveryNote.textContent = result.emailDelivered ? result.confirmationSent ? "Email notification delivered and a confirmation receipt was sent to your email address." : "Email notification delivered cleanly to Honore\u2019s inbox." : "Your inquiry was securely recorded in the portfolio database and Admin Contact Inbox (direct SMTP relay is awaiting server configuration).";
        }
        contactForm.classList.add("hidden");
        successCard?.classList.remove("hidden");
        showToast("Message Sent Successfully!", "success");
        contactForm.reset();
        if (charCountEl) charCountEl.textContent = "0 / 4000";
        void loadAntiBotChallenge();
      } catch (error) {
        const errMsg = error instanceof Error ? error.message : "Unable to submit inquiry.";
        contactStatus.textContent = errMsg;
        contactStatus.style.color = "#fda4af";
        showToast(errMsg, "error");
        void loadAntiBotChallenge();
      } finally {
        isSubmitting = false;
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.innerHTML = originalBtnHtml;
        }
      }
    });
    document.getElementById("success-another-btn")?.addEventListener("click", () => {
      successCard?.classList.add("hidden");
      contactForm.classList.remove("hidden");
      contactStatus.textContent = "";
      nameEl?.focus();
    });
  }

  // src/frontend/interactiveCv.ts
  function esc(raw) {
    return String(raw ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function normalizeUrl(raw) {
    const s = String(raw || "").trim();
    if (!s) return "";
    if (/^(https?:|data:|\/)/i.test(s)) return s;
    if (s.startsWith("../")) return "/" + s.slice(3);
    return "/" + s.replace(/^\.\//, "");
  }
  function getApiBase2() {
    if ((window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1") && window.location.port !== "3000") {
      return "http://localhost:3000";
    }
    return "";
  }
  async function fetchCvPayload() {
    const isDraft = window.location.search.includes("preview=draft");
    const qs = isDraft ? "?preview=draft" : "";
    const base = getApiBase2();
    try {
      const res = await fetch(`${base}/api/cv${qs}`, {
        cache: "no-store",
        credentials: isDraft ? "include" : "same-origin"
      });
      if (res.status === 404) return null;
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } catch (err) {
      console.warn("Unable to load /api/cv:", err);
      return null;
    }
  }
  async function fetchCvDocumentBlobUrl(format, template, inline, fullMode = false) {
    const base = getApiBase2();
    const isDraft = window.location.search.includes("preview=draft");
    const params = new URLSearchParams();
    if (template) params.set("template", template);
    if (isDraft) params.set("preview", "draft");
    if (inline && format === "pdf") params.set("inline", "1");
    if (fullMode) params.set("mode", "full");
    params.set("ts", String(Date.now()));
    const endpoint = format === "word" ? "/api/cv/word" : "/api/cv/pdf";
    const ext = format === "word" ? "docx" : "pdf";
    const res = await fetch(`${base}${endpoint}?${params.toString()}`, {
      cache: "no-store",
      credentials: isDraft ? "include" : "same-origin"
    });
    if (!res.ok) throw new Error(`Failed to generate ${format === "word" ? "Word" : "PDF"} document.`);
    const disp = res.headers.get("content-disposition") || "";
    const nameMatch = disp.match(/filename="([^"]+)"/);
    const blob = await res.blob();
    return {
      blobUrl: URL.createObjectURL(blob),
      filename: nameMatch?.[1] || `Honore_Tuyishime_Professional_CV.${ext}`
    };
  }
  function fetchCvPdfBlobUrl(template, inline, fullMode = false) {
    return fetchCvDocumentBlobUrl("pdf", template, inline, fullMode);
  }
  async function triggerCvDownload(format, template, fallbackFilename, btn, fullMode = false) {
    const original = btn.innerHTML;
    const ext = format === "word" ? "docx" : "pdf";
    btn.disabled = true;
    btn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Generating ${format === "word" ? "Word (.docx)" : "A4 PDF"}...`;
    try {
      const { blobUrl, filename } = await fetchCvDocumentBlobUrl(format, template, false, fullMode);
      const a = document.createElement("a");
      a.href = blobUrl;
      const safeFallback = (fallbackFilename || "Honore_Tuyishime_Professional_CV").replace(/\.(pdf|docx)$/i, "");
      a.download = filename || `${safeFallback}.${ext}`;
      a.style.display = "none";
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.setTimeout(() => URL.revokeObjectURL(blobUrl), 5e3);
    } catch (err) {
      console.error(`${format.toUpperCase()} Download Error:`, err);
    } finally {
      btn.disabled = false;
      btn.innerHTML = original;
    }
  }
  function triggerPdfDownload(template, fallbackFilename, btn, fullMode = false) {
    return triggerCvDownload("pdf", template, fallbackFilename, btn, fullMode);
  }
  var activePreviewBlobUrl = "";
  function closePdfPreviewModal() {
    const modal = document.getElementById("cv-pdf-preview-modal");
    const frame = document.getElementById("cv-pdf-preview-iframe");
    if (modal) modal.style.display = "none";
    if (frame) frame.src = "about:blank";
    if (activePreviewBlobUrl) {
      URL.revokeObjectURL(activePreviewBlobUrl);
      activePreviewBlobUrl = "";
    }
    document.body.style.overflow = "";
  }
  async function openPdfPreviewModal(initialTemplate, fallbackFilename, initialFullMode = false) {
    let modal = document.getElementById("cv-pdf-preview-modal");
    if (!modal) {
      modal = document.createElement("div");
      modal.id = "cv-pdf-preview-modal";
      modal.className = "modal";
      modal.setAttribute("role", "dialog");
      modal.setAttribute("aria-modal", "true");
      modal.setAttribute("aria-labelledby", "cv-pdf-modal-heading");
      modal.innerHTML = `
      <div class="modal-content cv-pdf-modal-content">
        <div class="modal-header cv-pdf-modal-header">
          <div style="display:flex;align-items:center;gap:0.75rem;flex-wrap:wrap;">
            <h3 id="cv-pdf-modal-heading" style="margin:0;"><i class="fa-solid fa-file-pdf" style="color:#F7B93E;"></i> A4 CV PDF Preview</h3>
            <select id="cv-modal-tpl-select" class="cv-tpl-select" aria-label="Preview Template">
              <option value="executive">Navy &amp; Gold Executive (Default)</option>
              <option value="modern-emerald">Emerald &amp; Slate Executive</option>
              <option value="academic-classic">Royal Indigo &amp; Gold</option>
            </select>
            <select id="cv-modal-mode-select" class="cv-tpl-select" aria-label="CV Version">
              <option value="standard">Public Standard CV</option>
              <option value="full">Full Complete CV (All Details)</option>
            </select>
          </div>
          <div style="display:flex;align-items:center;gap:0.55rem;flex-wrap:wrap;">
            <a id="cv-modal-open-tab" href="#" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm"><i class="fa-solid fa-up-right-from-square"></i> New Tab</a>
            <button id="cv-modal-dl-btn" type="button" class="btn btn-sm"><i class="fa-solid fa-download"></i> Download PDF</button>
            <button id="cv-modal-close-btn" type="button" class="modal-close" aria-label="Close Preview">&times;</button>
          </div>
        </div>
        <div class="modal-body cv-pdf-modal-body">
          <div id="cv-pdf-loading" class="cv-pdf-loading-state">
            <i class="fa-solid fa-spinner fa-spin fa-2x" style="color:#6ee7b7;"></i>
            <p>Rendering multi-page A4 PDF from live database...</p>
          </div>
          <iframe id="cv-pdf-preview-iframe" class="cv-pdf-preview-frame" title="Complete A4 PDF Preview"></iframe>
        </div>
      </div>`;
      document.body.appendChild(modal);
      modal.addEventListener("click", (e) => {
        if (e.target === modal) closePdfPreviewModal();
      });
      document.getElementById("cv-modal-close-btn")?.addEventListener("click", closePdfPreviewModal);
      document.addEventListener("keydown", (e) => {
        if (e.key === "Escape" && modal?.style.display === "flex") closePdfPreviewModal();
      });
    }
    const tplSel = document.getElementById("cv-modal-tpl-select");
    const modeSel = document.getElementById("cv-modal-mode-select");
    const dlBtn = document.getElementById("cv-modal-dl-btn");
    const newTabLink = document.getElementById("cv-modal-open-tab");
    const loading = document.getElementById("cv-pdf-loading");
    const frame = document.getElementById("cv-pdf-preview-iframe");
    tplSel.value = initialTemplate || "executive";
    modeSel.value = initialFullMode ? "full" : "standard";
    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
    const loadSelected = async (tpl, fullMode) => {
      if (loading) loading.style.display = "flex";
      frame.style.display = "none";
      if (activePreviewBlobUrl) {
        URL.revokeObjectURL(activePreviewBlobUrl);
        activePreviewBlobUrl = "";
      }
      try {
        const { blobUrl } = await fetchCvPdfBlobUrl(tpl, true, fullMode);
        activePreviewBlobUrl = blobUrl;
        frame.src = `${blobUrl}#toolbar=1&navpanes=0`;
        frame.style.display = "block";
        const base = getApiBase2();
        const isDraft = window.location.search.includes("preview=draft");
        newTabLink.href = `${base}/api/cv/pdf?inline=1&template=${encodeURIComponent(tpl)}${fullMode ? "&mode=full" : ""}${isDraft ? "&preview=draft" : ""}&ts=${Date.now()}`;
      } catch (err) {
        if (loading) {
          loading.innerHTML = `<p style="color:#fda4af;">Unable to load PDF preview: ${esc(err.message)}</p>`;
        }
        return;
      }
      if (loading) loading.style.display = "none";
    };
    tplSel.onchange = () => {
      const outerSel = document.getElementById("cv-template-select");
      if (outerSel) outerSel.value = tplSel.value;
      void loadSelected(tplSel.value, modeSel.value === "full");
    };
    modeSel.onchange = () => {
      const outerMode = document.getElementById("cv-mode-select");
      if (outerMode) outerMode.value = modeSel.value;
      void loadSelected(tplSel.value, modeSel.value === "full");
    };
    dlBtn.onclick = () => void triggerPdfDownload(tplSel.value, fallbackFilename, dlBtn, modeSel.value === "full");
    await loadSelected(tplSel.value, modeSel.value === "full");
  }
  function renderCvSections(root, data) {
    const { profile, cv, experiences, education, skills, certificates, languages, projects, references } = data;
    const sections = cv.sections.filter((s) => {
      if (s.id === "references") {
        return cv.showReferencesPublic && references.length > 0;
      }
      return s.visible;
    });
    const navLinksHtml = [
      ...sections.map(
        (s, i) => `<a href="#cv-sec-${esc(s.id)}" class="cv-subnav-link ${i === 0 ? "active" : ""}" data-cv-nav="${esc(s.id)}">${esc(s.label)}</a>`
      ),
      `<a href="#cv-sec-declaration" class="cv-subnav-link" data-cv-nav="declaration">Declaration</a>`
    ].join("");
    const photoUrl = normalizeUrl(cv.photoUrl || profile.profile_image_url);
    const shapeClass = cv.photoShape === "circle" ? "cv-photo-circle" : "cv-photo-rounded";
    const bodyParts = [];
    for (const sec of sections) {
      if (sec.id === "profile") {
        bodyParts.push(`
        <section id="cv-sec-profile" class="cv-section card cv-hero-glass">
          <div class="cv-hero-grid">
            <div id="cv-photo-trigger" class="cv-photo-frame ${shapeClass}" role="button" tabindex="0" title="Click to preview full portrait" aria-label="Preview full portrait of ${esc(cv.cvTitle)}">
              <img src="${esc(photoUrl)}" alt="${esc(cv.cvTitle)}" style="object-position:${esc(cv.photoPosition || "50% 20%")};--cv-zoom:${Number(cv.photoZoom || 1)};" />
              <span class="cv-photo-zoom-hint"><i class="fa-solid fa-magnifying-glass-plus"></i> Preview Photo</span>
            </div>
            <div class="cv-identity-col">
              ${data.isDraftPreview ? '<span class="cv-draft-pill"><i class="fa-solid fa-eye"></i> Draft Preview Mode</span>' : ""}
              <span class="cv-role-chip"><i class="fa-solid fa-briefcase"></i> ${esc(profile.current_title)} &bull; ${esc(profile.current_organization)} (${esc(profile.current_period)})</span>
              <h1>${esc(cv.cvTitle)}</h1>
              <p class="cv-headline">${esc(cv.headline)}</p>
              <p class="cv-statement">&ldquo;${esc(cv.statement)}&rdquo;</p>
              <div class="cv-contact-chips">
                <a href="mailto:${esc(profile.email)}" class="cv-chip"><i class="fa-solid fa-envelope"></i> ${esc(profile.email)}</a>
                <a href="tel:${esc(profile.phone)}" class="cv-chip"><i class="fa-solid fa-phone"></i> ${esc(profile.phone)}</a>
                <span class="cv-chip"><i class="fa-solid fa-location-dot"></i> ${esc(profile.location)}</span>
                ${profile.linkedin_url ? `<a href="${esc(profile.linkedin_url)}" target="_blank" rel="noopener noreferrer" class="cv-chip"><i class="fa-brands fa-linkedin-in"></i> LinkedIn</a>` : ""}
                ${profile.github_url ? `<a href="${esc(profile.github_url)}" target="_blank" rel="noopener noreferrer" class="cv-chip"><i class="fa-brands fa-github"></i> GitHub</a>` : ""}
              </div>
            </div>
          </div>
        </section>
      `);
      }
      if (sec.id === "personal" && cv.personalInfo) {
        const p = cv.personalInfo;
        const personalRows = [
          ["Full Names", p.fullName],
          ["Date of Birth", p.dateOfBirth],
          ["Gender", p.gender],
          ["Nationality", p.nationality],
          ["Marital Status", p.maritalStatus],
          ["Father's Name", p.fatherName],
          ["Mother's Name", p.motherName],
          ["Telephone", p.phone],
          ["Email Address", p.email],
          ["Place of Residence", p.residence]
        ].filter((pair) => Boolean(pair[1] && pair[1].trim()));
        if (personalRows.length > 0) {
          bodyParts.push(`
          <section id="cv-sec-personal" class="cv-section card">
            <h2 class="cv-sec-title"><i class="fa-solid fa-id-card"></i> Personal Information</h2>
            <div class="cv-personal-grid">
              ${personalRows.map(
            ([lbl, val]) => `
                    <div class="cv-personal-item">
                      <span>${esc(lbl)}</span>
                      <strong>${esc(val)}</strong>
                    </div>`
          ).join("")}
            </div>
          </section>
        `);
        }
      }
      if (sec.id === "summary") {
        bodyParts.push(`
        <section id="cv-sec-summary" class="cv-section card">
          <h2 class="cv-sec-title"><i class="fa-solid fa-compass"></i> Professional Summary</h2>
          <div class="cv-summary-prose">${esc(cv.summaryHtml).replace(/\n/g, "<br />")}</div>
          <div class="cv-pillars-tags">
            <span>ICT Integration &amp; EdTech</span>
            <span>IT Management</span>
            <span>Mathematics &amp; Science Education</span>
            <span>Full-Stack Web Development</span>
            <span>Theology &amp; Christian Education</span>
            <span>Christian Ministry, Preaching &amp; Evangelism</span>
            <span>Artificial Intelligence &amp; Digital Innovation</span>
            <span>Teacher Professional Development</span>
          </div>
        </section>
      `);
      }
      if (sec.id === "experience") {
        bodyParts.push(`
        <section id="cv-sec-experience" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-briefcase"></i> Professional Experience</h2>
          <div class="cv-timeline">
            ${experiences.map((exp, idx) => {
          const period = `${exp.start_date} \u2013 ${exp.is_current ? "Present" : exp.end_date}`;
          const detailsId = `cv-exp-det-${exp.id || idx}`;
          return `
                  <article class="cv-timeline-card card" style="border-left:4px solid ${esc(exp.accent_color || "#10b981")} !important;">
                    <div class="cv-tl-head">
                      <div>
                        <h3>${esc(exp.job_title)}</h3>
                        <p class="cv-tl-org">${esc(exp.organization)}${exp.location ? ` &bull; ${esc(exp.location)}` : ""}</p>
                      </div>
                      <span class="cv-period-badge ${exp.is_current ? "current" : ""}">${esc(period)}</span>
                    </div>
                    ${exp.summary ? `<p class="cv-tl-summary">${esc(exp.summary)}</p>` : ""}
                    ${exp.responsibilities?.length || exp.achievements?.length || exp.image_url ? `<button type="button" class="cv-expand-btn" data-cv-exp="${detailsId}" aria-expanded="${idx === 0}">
                             <i class="fa-solid ${idx === 0 ? "fa-chevron-up" : "fa-chevron-down"}"></i>
                             ${idx === 0 ? "Hide Details" : "View Responsibilities &amp; Impact"}
                           </button>
                           <div id="${detailsId}" class="cv-exp-details ${idx === 0 ? "open" : ""}">
                             ${exp.responsibilities?.length ? `<ul>${exp.responsibilities.map((r) => `<li><i class="fa-solid fa-check"></i> ${esc(r)}</li>`).join("")}</ul>` : ""}
                             ${exp.achievements?.length ? `<ul class="cv-ach-list">${exp.achievements.map((a) => `<li><i class="fa-solid fa-trophy"></i> ${esc(a)}</li>`).join("")}</ul>` : ""}
                             ${exp.image_url ? `<img src="${esc(normalizeUrl(exp.image_url))}" alt="${esc(exp.organization)}" class="cv-exp-photo" loading="lazy" />` : ""}
                           </div>` : ""}
                  </article>`;
        }).join("")}
          </div>
        </section>
      `);
      }
      if (sec.id === "education") {
        bodyParts.push(`
        <section id="cv-sec-education" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-graduation-cap"></i> Educational Background</h2>
          <div class="cv-edu-grid">
            ${education.map((edu) => {
          const isProgress = /progress|present|ongoing/i.test(edu.status);
          return `
                  <article class="card cv-edu-card" style="border-top:3px solid ${esc(edu.accent_color || "#0ea5e9")} !important;">
                    <div class="cv-edu-top">
                      <span class="cv-period-badge">${esc(edu.period)}</span>
                      <span class="cv-status-pill ${isProgress ? "progress" : "done"}">${esc(edu.status)}</span>
                    </div>
                    <h3>${esc(edu.degree_title)}</h3>
                    <p class="cv-tl-org">${esc(edu.institution)}</p>
                    <p class="cv-tl-summary">${esc(edu.description)}</p>
                    ${edu.certificate_url ? `<button type="button" class="btn btn-outline preview-btn" data-file="${esc(normalizeUrl(edu.certificate_url))}" data-title="${esc(edu.degree_title)}" style="margin-top:0.75rem;padding:0.4rem 0.85rem;font-size:0.8rem;"><i class="fa-solid fa-eye"></i> Preview Credential</button>` : ""}
                  </article>`;
        }).join("")}
          </div>
        </section>
      `);
      }
      if (sec.id === "skills") {
        const grouped = /* @__PURE__ */ new Map();
        for (const sk of skills) {
          const list = grouped.get(sk.category) || [];
          list.push(sk);
          grouped.set(sk.category, list);
        }
        const domainPalette = ["#10b981", "#F7B93E", "#38bdf8", "#a78bfa", "#fb923c", "#34d399", "#f472b6"];
        const domains = Array.from(grouped.entries()).map(([cat, items], idx) => ({
          cat,
          items,
          count: items.length,
          color: domainPalette[idx % domainPalette.length]
        }));
        const totalSkills = Math.max(1, skills.length);
        const maxDomainCount = Math.max(1, ...domains.map((d) => d.count));
        const radius = 84;
        const circumference = 2 * Math.PI * radius;
        let offsetAcc = 0;
        const arcsSvg = domains.map((d) => {
          const arcLen = Math.max(4, d.count / totalSkills * circumference - 3);
          const dashOffset = -offsetAcc;
          offsetAcc += d.count / totalSkills * circumference;
          return `<circle
            cx="120" cy="120" r="${radius}"
            fill="none"
            stroke="${d.color}"
            stroke-width="24"
            stroke-linecap="round"
            stroke-dasharray="${arcLen.toFixed(2)} ${circumference.toFixed(2)}"
            stroke-dashoffset="${dashOffset.toFixed(2)}"
            class="cv-wheel-arc"
            data-skill-filter="${esc(d.cat)}"
            data-skill-count="${d.count}"
          ><title>${esc(d.cat)}: ${d.count} verified skills</title></circle>`;
        }).join("");
        bodyParts.push(`
        <section id="cv-sec-skills" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-microchip"></i> Skills &amp; Competency Wheel</h2>
          <div class="card cv-skills-viz-panel">
            <div class="cv-wheel-wrap" aria-label="Competency distribution wheel across verified domains">
              <svg viewBox="0 0 240 240" class="cv-wheel-svg" role="img" aria-label="Skills Domain Radial Chart">
                <circle cx="120" cy="120" r="${radius}" fill="none" stroke="rgba(255,255,255,0.08)" stroke-width="24" />
                ${arcsSvg}
              </svg>
              <div class="cv-wheel-center">
                <strong id="cv-wheel-count">${skills.length}</strong>
                <span id="cv-wheel-label">Verified Skills</span>
              </div>
            </div>
            <div class="cv-domain-organizer">
              <div class="cv-domain-filters" role="group" aria-label="Filter skill categories">
                <button type="button" class="cv-domain-filter-btn is-active" data-skill-filter="all">All Domains (${skills.length})</button>
                ${domains.map(
          (d) => `<button type="button" class="cv-domain-filter-btn" data-skill-filter="${esc(d.cat)}" data-skill-count="${d.count}">
                      <span style="width:8px;height:8px;border-radius:50%;background:${d.color};display:inline-block;"></span>
                      ${esc(d.cat)} (${d.count})
                    </button>`
        ).join("")}
              </div>
              ${domains.map((d) => {
          const widthPct = Math.round(d.count / maxDomainCount * 100);
          return `<div class="cv-domain-bar-row" data-skill-filter="${esc(d.cat)}" data-skill-count="${d.count}" role="button" tabindex="0">
                    <span>${esc(d.cat)}</span>
                    <div class="cv-domain-track"><div class="cv-domain-fill" style="width:${widthPct}%;background:${d.color};"></div></div>
                    <strong style="color:${d.color};font-size:0.78rem;">${d.count} skills</strong>
                  </div>`;
        }).join("")}
            </div>
          </div>
          <div class="cv-skills-grid">
            ${domains.map(
          (d) => `
                  <div class="card cv-skill-cat-card" data-skill-cat="${esc(d.cat)}" style="border-top:3px solid ${d.color} !important;">
                    <div style="display:flex;justify-content:space-between;align-items:center;gap:0.5rem;">
                      <h3 style="margin:0;">${esc(d.cat)}</h3>
                      <span class="cv-period-badge">${d.count} skills</span>
                    </div>
                    <div class="cv-skill-tags">
                      ${d.items.map(
            (item) => `<span class="cv-skill-tag"><i class="${esc(item.icon || "fa-solid fa-check")}"></i> ${esc(item.name)}${cv.showSkillLevels && item.proficiency > 0 ? ` <strong>${item.proficiency}%</strong>` : ""}</span>`
          ).join("")}
                    </div>
                  </div>`
        ).join("")}
          </div>
        </section>
      `);
      }
      if (sec.id === "certifications") {
        const filteredCerts = certificates.filter((c) => (c.category || "").toUpperCase() !== "CV");
        bodyParts.push(`
        <section id="cv-sec-certifications" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-certificate"></i> Training &amp; Certifications</h2>
          <div class="cv-cert-grid">
            ${filteredCerts.map(
          (cert) => `
                  <article class="card doc-card" style="border-top:3px solid ${esc(cert.accent_color || "#10b981")} !important;">
                    <div>
                      <span class="cv-period-badge">${esc(cert.category)}${cert.issue_period ? ` &bull; ${esc(cert.issue_period)}` : ""}</span>
                      <h3 style="margin-top:0.55rem;">${esc(cert.title)}</h3>
                      <p class="cv-tl-org">${esc(cert.issuer)}</p>
                      <p class="cv-tl-summary">${esc(cert.description)}</p>
                    </div>
                    ${cert.file_url ? `<div class="doc-card-actions" style="margin-top:0.85rem;">
                             <button type="button" class="btn btn-view preview-btn" data-file="${esc(normalizeUrl(cert.file_url))}" data-title="${esc(cert.title)}"><i class="fa-solid fa-eye"></i> Preview</button>
                             <a class="btn btn-download" href="${esc(normalizeUrl(cert.file_url))}" download><i class="fa-solid fa-download"></i> Download</a>
                           </div>` : ""}
                  </article>`
        ).join("")}
          </div>
        </section>
      `);
      }
      if (sec.id === "languages") {
        bodyParts.push(`
        <section id="cv-sec-languages" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-language"></i> Language Proficiency</h2>
          <div class="cv-lang-grid">
            ${languages.map(
          (lang) => `
                  <article class="card cv-lang-card">
                    <h3>${esc(lang.language)}</h3>
                    <div class="cv-lang-matrix">
                      <div><span>Speaking</span><strong>${esc(lang.speaking)}</strong></div>
                      <div><span>Listening</span><strong>${esc(lang.listening)}</strong></div>
                      <div><span>Reading</span><strong>${esc(lang.reading)}</strong></div>
                      <div><span>Writing</span><strong>${esc(lang.writing)}</strong></div>
                    </div>
                  </article>`
        ).join("")}
          </div>
        </section>
      `);
      }
      if (sec.id === "hobbies" && Array.isArray(cv.hobbies) && cv.hobbies.length > 0) {
        const hobbies = cv.hobbies.map((h) => String(h || "").trim()).filter(Boolean);
        if (hobbies.length > 0) {
          bodyParts.push(`
          <section id="cv-sec-hobbies" class="cv-section card">
            <h2 class="cv-sec-title"><i class="fa-solid fa-heart"></i> Hobbies &amp; Interests</h2>
            <div class="cv-hobbies-list">
              ${hobbies.map((h) => `<span class="cv-hobby-pill"><i class="fa-solid fa-sparkles"></i> ${esc(h)}</span>`).join("")}
            </div>
          </section>
        `);
        }
      }
      if (sec.id === "projects") {
        bodyParts.push(`
        <section id="cv-sec-projects" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-laptop-code"></i> Selected Projects &amp; Innovations</h2>
          <div class="cv-proj-grid">
            ${projects.map(
          (proj) => `
                  <article class="card cv-proj-card">
                    ${proj.screenshot_url ? `<img src="${esc(normalizeUrl(proj.screenshot_url))}" alt="${esc(proj.title)}" class="cv-proj-thumb" loading="lazy" />` : ""}
                    <span class="cv-period-badge">${esc(proj.category)}</span>
                    <h3 style="margin-top:0.55rem;">${esc(proj.title)}</h3>
                    <p class="cv-tl-summary">${esc(proj.description)}</p>
                    <div class="cv-skill-tags" style="margin:0.7rem 0;">
                      ${(proj.technologies || []).map((t) => `<span class="cv-skill-tag">${esc(t)}</span>`).join("")}
                    </div>
                    <div style="display:flex;flex-wrap:wrap;gap:0.55rem;margin-top:auto;">
                      ${proj.live_url ? `<a href="${esc(proj.live_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-sm"><i class="fa-solid fa-up-right-from-square"></i> Live Demo</a>` : ""}
                      ${proj.github_url ? `<a href="${esc(proj.github_url)}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm"><i class="fa-brands fa-github"></i> GitHub</a>` : ""}
                    </div>
                  </article>`
        ).join("")}
          </div>
        </section>
      `);
      }
      if (sec.id === "references" && cv.showReferencesPublic && references.length > 0) {
        bodyParts.push(`
        <section id="cv-sec-references" class="cv-section">
          <h2 class="cv-sec-title"><i class="fa-solid fa-user-check"></i> Professional References</h2>
          <div class="cv-lang-grid">
            ${references.map(
          (ref) => `
                  <article class="card cv-lang-card">
                    <h3>${esc(ref.name)}</h3>
                    <p class="cv-tl-org">${esc(ref.position)} &bull; ${esc(ref.organization)}</p>
                    ${ref.phone ? `<p class="cv-tl-summary"><i class="fa-solid fa-phone"></i> <a href="tel:${esc(ref.phone)}" style="color:#6ee7b7;">${esc(ref.phone)}</a></p>` : ""}
                    ${ref.email ? `<p class="cv-tl-summary"><i class="fa-solid fa-envelope"></i> ${esc(ref.email)}</p>` : ""}
                  </article>`
        ).join("")}
          </div>
        </section>
      `);
      }
    }
    const mandatoryDecl = (cv.declarationText || "").trim() || "I, Tuyishime Honore, declare that the information I provided is true and accurate.";
    bodyParts.push(`
    <section id="cv-sec-declaration" class="cv-section card cv-declaration-card">
      <h2 class="cv-sec-title"><i class="fa-solid fa-file-signature"></i> Declaration</h2>
      <p class="cv-declaration-text">${esc(mandatoryDecl)}</p>
      <div class="cv-signature-row">
        <div class="cv-sig-box">
          <div class="cv-sig-line">${esc(cv.personalInfo?.fullName || "TUYISHIME Honore")}</div>
          <span class="cv-sig-label">Signature</span>
        </div>
        <div class="cv-sig-box">
          <div class="cv-sig-line"></div>
          <span class="cv-sig-label">Date</span>
        </div>
      </div>
    </section>
  `);
    root.innerHTML = `
    <div class="cv-sticky-bar" id="cv-sticky-subnav">
      <div class="cv-subnav-links">${navLinksHtml}</div>
      <div class="cv-subnav-actions">
        <select id="cv-template-select" class="cv-tpl-select" aria-label="PDF Template Style">
          <option value="executive" ${cv.pdfTemplate === "executive" ? "selected" : ""}>Navy &amp; Gold Executive (Default)</option>
          <option value="modern-emerald" ${cv.pdfTemplate === "modern-emerald" ? "selected" : ""}>Emerald &amp; Slate Executive</option>
          <option value="academic-classic" ${cv.pdfTemplate === "academic-classic" ? "selected" : ""}>Royal Indigo &amp; Gold</option>
        </select>
        <select id="cv-mode-select" class="cv-tpl-select" aria-label="CV PDF Version">
          <option value="standard">Public Standard CV</option>
          <option value="full">Full Complete CV (All Details)</option>
        </select>
        <button id="cv-preview-pdf-btn" type="button" class="btn btn-outline">
          <i class="fa-solid fa-eye"></i> Preview CV
        </button>
        <button id="cv-download-pdf-btn" type="button" class="btn">
          <i class="fa-solid fa-file-pdf"></i> Download PDF
        </button>
        <button id="cv-download-word-btn" type="button" class="btn btn-outline">
          <i class="fa-solid fa-file-word"></i> Download Word
        </button>
      </div>
    </div>
    <div class="cv-sections-stack">
      ${bodyParts.join("")}
    </div>
  `;
    root.querySelectorAll("[data-cv-nav]").forEach((link) => {
      link.addEventListener("click", (e) => {
        e.preventDefault();
        const target = document.getElementById(`cv-sec-${link.dataset.cvNav}`);
        target?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
    });
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            const secId = entry.target.id.replace("cv-sec-", "");
            root.querySelectorAll(".cv-subnav-link").forEach((a) => {
              a.classList.toggle("active", a.getAttribute("data-cv-nav") === secId);
            });
          }
        }
      },
      { rootMargin: "-25% 0px -60% 0px", threshold: 0.05 }
    );
    root.querySelectorAll(".cv-section").forEach((secEl) => observer.observe(secEl));
    root.querySelectorAll("[data-cv-exp]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const panel = document.getElementById(btn.dataset.cvExp || "");
        if (!panel) return;
        const open = panel.classList.toggle("open");
        btn.setAttribute("aria-expanded", String(open));
        btn.innerHTML = `<i class="fa-solid ${open ? "fa-chevron-up" : "fa-chevron-down"}"></i> ${open ? "Hide Details" : "View Responsibilities & Impact"}`;
      });
    });
    const previewBtn = document.getElementById("cv-preview-pdf-btn");
    const dlBtn = document.getElementById("cv-download-pdf-btn");
    const dlWordBtn = document.getElementById("cv-download-word-btn");
    const tplSel = document.getElementById("cv-template-select");
    const modeSel = document.getElementById("cv-mode-select");
    previewBtn?.addEventListener("click", () => {
      void openPdfPreviewModal(tplSel?.value || cv.pdfTemplate, cv.pdfFilename, modeSel?.value === "full");
    });
    dlBtn?.addEventListener("click", () => {
      void triggerPdfDownload(tplSel?.value || cv.pdfTemplate, cv.pdfFilename, dlBtn, modeSel?.value === "full");
    });
    dlWordBtn?.addEventListener("click", () => {
      void triggerCvDownload("word", tplSel?.value || cv.pdfTemplate, cv.pdfFilename, dlWordBtn, modeSel?.value === "full");
    });
    const wheelCountEl = document.getElementById("cv-wheel-count");
    const wheelLabelEl = document.getElementById("cv-wheel-label");
    const applySkillFilter = (cat, countLabel) => {
      root.querySelectorAll("[data-skill-filter]").forEach((el) => {
        el.classList.toggle("is-active", el.getAttribute("data-skill-filter") === cat);
      });
      root.querySelectorAll(".cv-skill-cat-card").forEach((card) => {
        const match = cat === "all" || card.getAttribute("data-skill-cat") === cat;
        card.classList.toggle("is-hidden", !match);
      });
      if (wheelCountEl && wheelLabelEl) {
        if (cat === "all") {
          wheelCountEl.textContent = String(skills.length);
          wheelLabelEl.textContent = "Verified Skills";
        } else {
          wheelCountEl.textContent = countLabel || "";
          wheelLabelEl.textContent = cat;
        }
      }
    };
    root.querySelectorAll("[data-skill-filter]").forEach((el) => {
      const activate = () => {
        const cat = el.getAttribute("data-skill-filter") || "all";
        const cnt = el.getAttribute("data-skill-count") || void 0;
        applySkillFilter(cat, cnt);
      };
      el.addEventListener("click", activate);
      el.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          activate();
        }
      });
    });
    const photoTrigger = document.getElementById("cv-photo-trigger");
    const openPortraitLightbox = () => {
      let lb = document.getElementById("cv-photo-lightbox");
      if (!lb) {
        lb = document.createElement("div");
        lb.id = "cv-photo-lightbox";
        lb.className = "modal";
        lb.setAttribute("role", "dialog");
        lb.setAttribute("aria-modal", "true");
        lb.innerHTML = `
        <div class="modal-content" style="max-width:460px;text-align:center;">
          <div class="modal-header">
            <h3 style="margin:0;"><i class="fa-solid fa-user-tie" style="color:#6ee7b7;"></i> ${esc(cv.cvTitle)}</h3>
            <button id="cv-photo-lb-close" type="button" class="modal-close" aria-label="Close Portrait Preview">&times;</button>
          </div>
          <div class="modal-body" style="padding:1.25rem;">
            <img src="${esc(photoUrl)}" alt="${esc(cv.cvTitle)}" style="width:100%;max-height:62vh;object-fit:cover;object-position:${esc(cv.photoPosition || "50% 20%")};border-radius:16px;border:2px solid rgba(110,231,183,0.45);" />
            <p style="margin:0.85rem 0 0;color:#cbd5e1;font-size:0.88rem;">${esc(cv.headline)}</p>
          </div>
        </div>`;
        document.body.appendChild(lb);
        lb.addEventListener("click", (ev) => {
          if (ev.target === lb) lb.style.display = "none";
        });
        document.getElementById("cv-photo-lb-close")?.addEventListener("click", () => {
          lb.style.display = "none";
        });
      }
      lb.style.display = "flex";
    };
    photoTrigger?.addEventListener("click", openPortraitLightbox);
    photoTrigger?.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        openPortraitLightbox();
      }
    });
    initScrollReveal(root);
  }
  async function initInteractiveCv() {
    const root = document.getElementById("interactive-cv-root");
    if (!root) return;
    const data = await fetchCvPayload();
    if (!data) {
      root.innerHTML = `
      <div class="card" style="text-align:center;padding:3rem 1.5rem;">
        <i class="fa-solid fa-file-shield fa-3x" style="color:#6ee7b7;margin-bottom:1rem;"></i>
        <h3>Curriculum Vitae Currently Unavailable</h3>
        <p style="color:#cbd5e1;max-width:520px;margin:0.5rem auto 0;">
          This interactive CV is currently unpublished or being updated by the administrator.
        </p>
      </div>`;
      return;
    }
    renderCvSections(root, data);
  }

  // src/frontend/modal.ts
  function initPreview() {
    const modal = document.getElementById("cv-modal");
    const iframe = document.getElementById("modal-iframe");
    const modalTitle = document.getElementById("modal-title");
    const closeBtn = document.getElementById("modal-close");
    if (!modal || !iframe || !modalTitle) return;
    const openModal = (filePath, titleText) => {
      iframe.src = filePath;
      modalTitle.textContent = titleText;
      modal.style.display = "flex";
      window.setTimeout(() => modal.classList.add("active"), 10);
      document.body.style.overflow = "hidden";
    };
    const closeModal = () => {
      modal.classList.remove("active");
      window.setTimeout(() => {
        modal.style.display = "none";
        iframe.src = "";
      }, 280);
      document.body.style.overflow = "";
    };
    document.addEventListener("click", (event) => {
      const btn = event.target?.closest(".preview-btn");
      if (!btn) return;
      const filePath = btn.getAttribute("data-file");
      if (!filePath) return;
      const docTitle = btn.getAttribute("data-title") || "Document Preview";
      openModal(filePath, docTitle);
    });
    closeBtn?.addEventListener("click", closeModal);
    modal.addEventListener("click", (event) => {
      if (event.target === modal) closeModal();
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && modal.classList.contains("active")) {
        closeModal();
      }
    });
  }

  // src/frontend/navigation.ts
  function normalizePageSlug(pathname) {
    const segment = pathname.split("/").filter(Boolean).pop() ?? "";
    if (!segment) return "index.html";
    return segment.endsWith(".html") ? segment : `${segment}.html`;
  }
  function highlightActiveNavLink() {
    const currentPage = normalizePageSlug(window.location.pathname);
    const navLinks = document.querySelectorAll(".nav-links a");
    navLinks.forEach((link) => {
      const href = link.getAttribute("href");
      if (!href) return;
      if (normalizePageSlug(href) === currentPage) {
        link.classList.add("active");
        link.setAttribute("aria-current", "page");
      } else {
        link.classList.remove("active");
        link.removeAttribute("aria-current");
      }
    });
  }
  function initMobileMenu() {
    const navToggle = document.querySelector(".nav-toggle");
    const navLinks = document.querySelector(".nav-links");
    if (!navToggle || !navLinks) return;
    const closeMenu = () => {
      navToggle.classList.remove("active");
      navLinks.classList.remove("active");
      document.body.classList.remove("nav-open");
      navToggle.setAttribute("aria-expanded", "false");
    };
    navToggle.setAttribute("role", "button");
    navToggle.setAttribute("tabindex", "0");
    navToggle.setAttribute("aria-expanded", "false");
    const toggleMenu = () => {
      const isOpen = navLinks.classList.toggle("active");
      navToggle.classList.toggle("active", isOpen);
      document.body.classList.toggle("nav-open", isOpen);
      navToggle.setAttribute("aria-expanded", String(isOpen));
    };
    navToggle.addEventListener("click", toggleMenu);
    navToggle.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        toggleMenu();
      }
    });
    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", closeMenu);
    });
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && navLinks.classList.contains("active")) {
        closeMenu();
      }
    });
  }
  function initNavScroll() {
    const nav = document.querySelector(".nav");
    if (!nav) return;
    const handleScroll = () => {
      nav.classList.toggle("scrolled", window.scrollY > 40);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
  }

  // src/frontend/pwa.ts
  function initPWA() {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.register("sw.js").catch((err) => {
        console.warn("Service Worker registration failed:", err);
      });
    }
    const installBanner = document.getElementById("pwa-install-banner");
    const installBtn = document.getElementById("pwa-install-btn");
    const closeBtn = document.getElementById("pwa-close-btn");
    if (!installBanner || !installBtn || !closeBtn) return;
    let deferredPrompt = null;
    window.addEventListener("beforeinstallprompt", (event) => {
      event.preventDefault();
      deferredPrompt = event;
      installBanner.style.display = "flex";
    });
    installBtn.addEventListener("click", async () => {
      if (!deferredPrompt) return;
      await deferredPrompt.prompt();
      await deferredPrompt.userChoice;
      deferredPrompt = null;
      installBanner.style.display = "none";
    });
    closeBtn.addEventListener("click", () => {
      installBanner.style.display = "none";
    });
  }

  // src/frontend/quotes.ts
  var QUOTES = [
    {
      text: "To transform Rwanda's education system by empowering teachers and learners with digital skills, innovative approaches, and modern technologies for the future.",
      author: "Tuyishime Honore (Vision Statement)"
    },
    {
      text: "Education is the most powerful weapon which you can use to change the world.",
      author: "Nelson Mandela"
    },
    {
      text: "Technology will not replace great teachers, but technology in the hands of great teachers can be transformational.",
      author: "George Couros"
    },
    {
      text: "The future of education is not in the classroom; it is in the connections we build and the digital tools we harness.",
      author: "Tuyishime Honore"
    },
    {
      text: "Every student can learn, just not on the same day, or the same way.",
      author: "George Evans"
    },
    {
      text: "The best way to predict the future is to create it.",
      author: "Peter Drucker"
    },
    {
      text: "Tell me and I forget. Teach me and I remember. Involve me and I learn.",
      author: "Benjamin Franklin"
    },
    {
      text: "The role of a teacher is to create the conditions for invention rather than provide ready-made knowledge.",
      author: "Seymour Papert"
    },
    {
      text: "The function of education is to teach one to think intensively and to think critically.",
      author: "Martin Luther King Jr."
    },
    {
      text: "Education is the passport to the future, for tomorrow belongs to those who prepare for it today.",
      author: "Malcolm X"
    },
    {
      text: "Technology is best when it brings people together.",
      author: "Matt Mullenweg"
    },
    {
      text: "For it is by grace you have been saved, through faith\u2014and this is not from yourselves, it is the gift of God.",
      author: "Ephesians 2:8"
    },
    {
      text: "But you will receive power when the Holy Spirit comes on you; and you will be my witnesses in Jerusalem, and in all Judea and Samaria, and to the ends of the earth.",
      author: "Acts 1:8"
    },
    {
      text: "Therefore go and make disciples of all nations, baptizing them in the name of the Father and of the Son and of the Holy Spirit.",
      author: "Matthew 28:19"
    }
  ];
  function shuffleQuotes(items) {
    const copy = [...items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function initHeroQuotes() {
    const heroContainer = document.getElementById("hero-quote-container");
    const heroText = document.getElementById("hero-quote-text");
    const heroAuthor = document.getElementById("hero-quote-author");
    if (!heroContainer || !heroText || !heroAuthor) return;
    const rotatedQuotes = shuffleQuotes(QUOTES);
    let currentHeroIdx = 0;
    const renderNextQuote = () => {
      heroContainer.classList.remove("fade-in");
      window.setTimeout(() => {
        const q = rotatedQuotes[currentHeroIdx];
        heroText.textContent = `\u201C${q.text}\u201D`;
        heroAuthor.textContent = `\u2014 ${q.author}`;
        heroContainer.classList.add("fade-in");
        currentHeroIdx = (currentHeroIdx + 1) % rotatedQuotes.length;
      }, 450);
    };
    renderNextQuote();
    window.setInterval(renderNextQuote, 6500);
  }

  // src/frontend/main.ts
  window.Tawk_API = window.Tawk_API || {};
  window.Tawk_API.autoStart = false;
  function bootstrapPortfolio() {
    if (window.honoreChatInitialized) return;
    window.honoreChatInitialized = true;
    highlightActiveNavLink();
    initMobileMenu();
    initNavScroll();
    initScrollProgressBar();
    initAccessibilityFeatures();
    initHeroQuotes();
    initTypingRoles();
    initSubtleParallax();
    initCopyButtons();
    initExpandableBio();
    initVideos();
    initCompactVideoFacades();
    initInteractiveGallery();
    void initInteractiveCv();
    initChat();
    initContactForm();
    initPreview();
    initPWA();
    initBackToTop();
    initAnimatedCounters();
    initScrollReveal();
    void initCmsHydration();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bootstrapPortfolio);
  } else {
    bootstrapPortfolio();
  }
})();
//# sourceMappingURL=script.js.map
