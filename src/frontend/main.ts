import { initAccessibilityFeatures } from './accessibility';
import { initChat } from './chat';
import { initCmsHydration } from './cmsHydrate';
import { initContactForm } from './contact';
import { initInteractiveGallery } from './gallery';
import { initInteractiveCv } from './interactiveCv';
import {
  initAnimatedCounters,
  initBackToTop,
  initCopyButtons,
  initExpandableBio,
  initScrollProgressBar,
  initScrollReveal,
  initSubtleParallax,
  initTypingRoles
} from './interactions';
import { initPreview } from './modal';
import { highlightActiveNavLink, initMobileMenu, initNavScroll } from './navigation';
import { initPWA } from './pwa';
import { initHeroQuotes } from './quotes';
import { initCompactVideoFacades, initVideos } from './videos';

window.Tawk_API = window.Tawk_API || {};
window.Tawk_API.autoStart = false;

function bootstrapPortfolio(): void {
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

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrapPortfolio);
} else {
  bootstrapPortfolio();
}
