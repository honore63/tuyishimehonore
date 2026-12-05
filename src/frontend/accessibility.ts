import { applyTranslations, getCurrentLanguage } from './i18n';
import type { Language } from './types';

let screenReaderEnabled = false;
let screenReaderObserver: IntersectionObserver | null = null;
let availableVoices: SpeechSynthesisVoice[] = [];

function loadVoices(): void {
  if ('speechSynthesis' in window) {
    availableVoices = window.speechSynthesis.getVoices();
  }
}

function setVoiceByLang(utterance: SpeechSynthesisUtterance): void {
  const lang = getCurrentLanguage();
  if (availableVoices.length === 0) {
    loadVoices();
  }

  let voice: SpeechSynthesisVoice | undefined;
  if (lang === 'fr') {
    voice = availableVoices.find((v) => v.lang.startsWith('fr'));
    utterance.lang = 'fr-FR';
  } else {
    voice = availableVoices.find(
      (v) =>
        v.lang.startsWith('en') &&
        /(male|david|mark|guy|daniel|matthew)/i.test(v.name)
    );
    utterance.lang = 'en-US';
  }

  if (voice) {
    utterance.voice = voice;
  }
}

function stopReadingGlobal(): void {
  if (screenReaderEnabled && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
    document.querySelectorAll('.reading-focus').forEach((el) => el.classList.remove('reading-focus'));
  }
}

function setupScrollReader(): void {
  if (screenReaderObserver) {
    screenReaderObserver.disconnect();
  }

  screenReaderObserver = new IntersectionObserver(
    (entries) => {
      if (!screenReaderEnabled) return;

      entries.forEach((entry) => {
        const target = entry.target as HTMLElement;
        const text = target.innerText?.trim();
        if (entry.isIntersecting && text) {
          const utterance = new SpeechSynthesisUtterance(text);
          setVoiceByLang(utterance);

          utterance.onstart = () => target.classList.add('reading-focus');
          utterance.onend = () => target.classList.remove('reading-focus');
          utterance.onerror = () => target.classList.remove('reading-focus');

          window.speechSynthesis.speak(utterance);
          screenReaderObserver?.unobserve(target);
        }
      });
    },
    { threshold: 0.5, rootMargin: '0px 0px -10% 0px' }
  );

  document.querySelectorAll('h1, h2, h3, h4, p, .card, ul li').forEach((el) => {
    screenReaderObserver?.observe(el);
  });
}

function screenReaderHoverHandler(event: MouseEvent): void {
  if (!screenReaderEnabled) return;
  const target = (event.target as HTMLElement | null)?.closest<HTMLElement>(
    'p, h1, h2, h3, h4, h5, h6, li, button, .card'
  );
  if (!target) return;

  const text = target.innerText?.trim();
  if (!text || target.classList.contains('reading-focus')) return;

  window.speechSynthesis.cancel();
  document.querySelectorAll('.reading-focus').forEach((el) => el.classList.remove('reading-focus'));

  const utterance = new SpeechSynthesisUtterance(text);
  setVoiceByLang(utterance);

  utterance.onstart = () => target.classList.add('reading-focus');
  utterance.onend = () => target.classList.remove('reading-focus');

  window.speechSynthesis.speak(utterance);
  screenReaderObserver?.unobserve(target);
}

function toggleScreenReader(enabled: boolean): void {
  const toggle = document.getElementById('screen-reader-toggle') as HTMLInputElement | null;
  screenReaderEnabled = enabled;

  if (screenReaderEnabled) {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const lang = getCurrentLanguage();
      const welcomeMsg =
        lang === 'fr'
          ? "Lecteur d'écran activé. Je lirai le contenu au fur et à mesure que vous faites défiler ou survolez."
          : 'Screen reader enabled. I will read content as you scroll or hover.';

      const utterance = new SpeechSynthesisUtterance(welcomeMsg);
      setVoiceByLang(utterance);
      window.speechSynthesis.speak(utterance);

      document.body.addEventListener('mouseover', screenReaderHoverHandler);
      document.addEventListener('click', stopReadingGlobal);
      setupScrollReader();
    } else {
      globalThis.alert('Text-to-speech is not supported by your browser.');
      if (toggle) toggle.checked = false;
      screenReaderEnabled = false;
    }
  } else {
    document.body.removeEventListener('mouseover', screenReaderHoverHandler);
    document.removeEventListener('click', stopReadingGlobal);
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    screenReaderObserver?.disconnect();
    document.querySelectorAll('.reading-focus').forEach((el) => el.classList.remove('reading-focus'));
  }

  localStorage.setItem('honore-screen-reader', String(screenReaderEnabled));
}

function loadGoogleFont(fontName: string): void {
  const fontId = `font-link-${fontName.replace(/\s+/g, '-').toLowerCase()}`;
  if (document.getElementById(fontId)) return;

  const link = document.createElement('link');
  link.id = fontId;
  link.rel = 'stylesheet';
  link.href = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(fontName).replace(/%20/g, '+')}:wght@400;500;600;700;800&display=swap`;
  document.head.appendChild(link);
}

function resolveFontStack(fontName: string): string {
  const lower = fontName.toLowerCase();
  if (lower.includes('mono') || lower.includes('code') || lower.includes('inconsolata') || lower.includes('cousine')) {
    return `'${fontName}', monospace`;
  }
  if (
    lower.includes('serif') ||
    lower.includes('merriweather') ||
    lower.includes('playfair') ||
    lower.includes('lora') ||
    lower.includes('garamond') ||
    lower.includes('baskerville') ||
    lower.includes('crimson') ||
    lower.includes('bitter') ||
    lower.includes('spectral')
  ) {
    return `'${fontName}', Georgia, serif`;
  }
  return `'${fontName}', system-ui, -apple-system, sans-serif`;
}

export function initAccessibilityFeatures(): void {
  if ('speechSynthesis' in window) {
    window.speechSynthesis.onvoiceschanged = loadVoices;
    loadVoices();
  }

  const accBtn = document.getElementById('acc-btn');
  const accDropdown = document.getElementById('acc-dropdown');
  const toggle = document.getElementById('screen-reader-toggle') as HTMLInputElement | null;
  const fontPlus = document.getElementById('font-plus');
  const fontMinus = document.getElementById('font-minus');
  const fontDisplay = document.getElementById('font-display');
  const langBtns = document.querySelectorAll<HTMLButtonElement>('.lang-btn');
  const fontTypeSelector = document.getElementById('font-type-selector') as HTMLSelectElement | null;

  if (accBtn && accDropdown) {
    accBtn.setAttribute('aria-expanded', 'false');

    accBtn.addEventListener('click', (event: MouseEvent) => {
      event.stopPropagation();
      const isActive = accDropdown.classList.toggle('active');
      accBtn.setAttribute('aria-expanded', String(isActive));
    });

    document.addEventListener('click', (event: MouseEvent) => {
      const target = event.target as Node | null;
      if (target && !accDropdown.contains(target) && !accBtn.contains(target)) {
        accDropdown.classList.remove('active');
        accBtn.setAttribute('aria-expanded', 'false');
      }
    });

    document.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Escape' && accDropdown.classList.contains('active')) {
        accDropdown.classList.remove('active');
        accBtn.setAttribute('aria-expanded', 'false');
      }
    });
  }

  let currentFontSize = parseInt(localStorage.getItem('honore-font-size') ?? '100', 10);
  if (Number.isNaN(currentFontSize)) currentFontSize = 100;

  if (fontPlus && fontMinus && fontDisplay) {
    const updateFontSize = (newSize: number): void => {
      currentFontSize = Math.min(Math.max(newSize, 85), 130);
      document.documentElement.style.fontSize = `${(currentFontSize / 100) * 16}px`;
      fontDisplay.textContent = `${currentFontSize}%`;
      localStorage.setItem('honore-font-size', String(currentFontSize));
    };

    updateFontSize(currentFontSize);
    fontPlus.addEventListener('click', () => updateFontSize(currentFontSize + 10));
    fontMinus.addEventListener('click', () => updateFontSize(currentFontSize - 10));
  }

  if (fontTypeSelector) {
    const applyFont = (fontName: string): void => {
      if (!fontName || fontName === 'Portfolio Default' || fontName === 'System Default') {
        document.documentElement.style.removeProperty('--font');
        document.body.style.removeProperty('font-family');
        localStorage.setItem('honore-font-type', 'Portfolio Default');
        return;
      }

      const systemFonts = ['Serif', 'Sans-Serif', 'Monospace'];
      if (!systemFonts.includes(fontName)) {
        loadGoogleFont(fontName);
      }

      const fontStack = resolveFontStack(fontName);
      document.documentElement.style.setProperty('--font', fontStack);
      document.body.style.fontFamily = fontStack;
      localStorage.setItem('honore-font-type', fontName);
    };

    fontTypeSelector.addEventListener('change', () => {
      const picked = fontTypeSelector.value;
      if (picked === 'Portfolio Default' || picked === 'System Default') {
        localStorage.removeItem('honore-font-explicit');
      } else {
        localStorage.setItem('honore-font-explicit', '1');
      }
      applyFont(picked);
    });

    const explicit = localStorage.getItem('honore-font-explicit') === '1';
    const rawSaved = localStorage.getItem('honore-font-type');
    const savedFont = explicit && rawSaved ? rawSaved : 'Portfolio Default';
    if (Array.from(fontTypeSelector.options).some((opt) => opt.value === savedFont)) {
      fontTypeSelector.value = savedFont;
    } else {
      fontTypeSelector.value = 'Portfolio Default';
    }
    applyFont(fontTypeSelector.value);
  }

  const savedLang: Language = localStorage.getItem('honore-lang') === 'fr' ? 'fr' : 'en';
  applyTranslations(savedLang);

  langBtns.forEach((btn) => {
    const btnLang = btn.getAttribute('data-lang');
    btn.classList.toggle('active', btnLang === savedLang);

    btn.addEventListener('click', () => {
      const nextLang: Language = btn.getAttribute('data-lang') === 'fr' ? 'fr' : 'en';
      langBtns.forEach((b) => b.classList.toggle('active', b === btn));
      localStorage.setItem('honore-lang', nextLang);
      applyTranslations(nextLang);
    });
  });

  if (toggle) {
    const savedReader = localStorage.getItem('honore-screen-reader') === 'true';
    toggle.checked = savedReader;
    if (savedReader) {
      window.setTimeout(() => toggleScreenReader(true), 800);
    }

    toggle.addEventListener('change', () => {
      toggleScreenReader(toggle.checked);
    });
  }
}
