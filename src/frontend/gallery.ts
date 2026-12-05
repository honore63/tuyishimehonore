import { initScrollReveal } from './interactions';

export interface GallerySlide {
  src: string;
  alt: string;
  title: string;
  subtitle: string;
  badge: string;
  category: string;
}

const SLIDE_STATE: {
  slides: GallerySlide[];
  filteredIndices: number[];
  currentIndex: number;
  zoomed: boolean;
  touchStartX: number;
  initialized: boolean;
} = {
  slides: [],
  filteredIndices: [],
  currentIndex: 0,
  zoomed: false,
  touchStartX: 0,
  initialized: false
};

function readDomGallerySlides(): GallerySlide[] {
  const items = document.querySelectorAll<HTMLElement>('.g-grid .g-item');
  const list: GallerySlide[] = [];

  items.forEach((item) => {
    const img = item.querySelector<HTMLImageElement>('img');
    const titleEl = item.querySelector<HTMLElement>('.g-title');
    const subEl = item.querySelector<HTMLElement>('.g-sub');
    const badgeEl = item.querySelector<HTMLElement>('.g-badge');
    if (!img) return;

    const rawCat = item.dataset.category || badgeEl?.textContent?.trim() || 'Gallery';
    list.push({
      src: img.getAttribute('src') || img.src,
      alt: img.alt || titleEl?.textContent?.trim() || 'Gallery photograph',
      title: titleEl?.textContent?.trim() || img.alt || 'Gallery Moment',
      subtitle: subEl?.textContent?.trim() || '',
      badge: badgeEl?.textContent?.trim() || 'Gallery',
      category: rawCat
    });
  });

  return list;
}

function renderLightboxFrame(): void {
  const lb = document.getElementById('glb');
  const img = document.getElementById('glb-img') as HTMLImageElement | null;
  const caption = document.getElementById('glb-caption');
  const counter = document.getElementById('glb-counter');
  if (!lb || !img || SLIDE_STATE.slides.length === 0) return;

  const slide = SLIDE_STATE.slides[SLIDE_STATE.currentIndex];
  if (!slide) return;

  img.src = slide.src;
  img.alt = slide.alt;
  img.classList.toggle('zoomed', SLIDE_STATE.zoomed);

  if (caption) {
    caption.innerHTML = `<strong>${slide.title}</strong>${slide.subtitle ? ` &mdash; ${slide.subtitle}` : ''}`;
  }
  if (counter) {
    counter.textContent = `${SLIDE_STATE.currentIndex + 1} / ${SLIDE_STATE.slides.length}`;
  }
}

export function openGalleryLightbox(index: number): void {
  const lb = document.getElementById('glb');
  if (!lb) return;
  if (SLIDE_STATE.slides.length === 0) {
    SLIDE_STATE.slides = readDomGallerySlides();
  }
  if (index < 0 || index >= SLIDE_STATE.slides.length) index = 0;
  SLIDE_STATE.currentIndex = index;
  SLIDE_STATE.zoomed = false;
  renderLightboxFrame();
  lb.style.display = 'flex';
  document.body.style.overflow = 'hidden';
}

export function closeGalleryLightbox(): void {
  const lb = document.getElementById('glb');
  if (!lb) return;
  lb.style.display = 'none';
  SLIDE_STATE.zoomed = false;
  const img = document.getElementById('glb-img');
  img?.classList.remove('zoomed');
  document.body.style.overflow = '';
}

export function shiftGalleryLightbox(dir: number, event?: Event): void {
  event?.stopPropagation();
  const total = SLIDE_STATE.slides.length;
  if (total === 0) return;
  SLIDE_STATE.currentIndex = (SLIDE_STATE.currentIndex + dir + total) % total;
  SLIDE_STATE.zoomed = false;
  renderLightboxFrame();
}

export function toggleGalleryZoom(event?: Event): void {
  event?.stopPropagation();
  SLIDE_STATE.zoomed = !SLIDE_STATE.zoomed;
  const img = document.getElementById('glb-img');
  img?.classList.toggle('zoomed', SLIDE_STATE.zoomed);
}

function escGallery(raw: string): string {
  return String(raw ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function mergeCmsGalleryItems(
  mediaItems: Array<{
    id: number;
    title: string;
    category: string;
    mime_type: string;
    file_url: string;
    caption?: string;
    album?: string;
    is_featured?: boolean;
  }>
): void {
  const grid = document.querySelector<HTMLElement>('.g-grid');
  if (!grid || !Array.isArray(mediaItems)) return;

  const domItemsBySrc = new Map<string, HTMLElement>();
  Array.from(grid.querySelectorAll<HTMLElement>('.g-item')).forEach((el) => {
    const img = el.querySelector<HTMLImageElement>('img');
    const src = decodeURIComponent(img?.getAttribute('src') || '').toLowerCase();
    if (src) domItemsBySrc.set(src, el);
  });

  let changed = false;
  mediaItems.forEach((item) => {
    const isImage =
      item.mime_type?.startsWith('image/') ||
      /\.(jpe?g|png|webp|gif)$/i.test(item.file_url || '');
    const catLower = (item.category || '').toLowerCase();
    if (!isImage || catLower === 'background') return;

    const normalized = decodeURIComponent(item.file_url || '').toLowerCase();
    if (!normalized) return;

    const subText = item.caption || item.album || 'Portfolio Media Library';
    const existingCard = domItemsBySrc.get(normalized);
    if (existingCard) {
      const titleEl = existingCard.querySelector<HTMLElement>('.g-title');
      const subEl = existingCard.querySelector<HTMLElement>('.g-sub');
      if (titleEl && item.title) titleEl.textContent = item.title;
      if (subEl && item.caption) subEl.textContent = item.caption;
      changed = true;
      return;
    }

    const card = document.createElement('div');
    const slideIndex = grid.querySelectorAll('.g-item').length;
    const displayCat = item.album || item.category || 'Gallery';
    card.className = 'g-item';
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

export function initInteractiveGallery(): void {
  const grid = document.querySelector<HTMLElement>('.g-grid');
  const lb = document.getElementById('glb');
  if (!grid || !lb) return;

  SLIDE_STATE.slides = readDomGallerySlides();

  // Delegate clicks from any .g-item cleanly
  grid.addEventListener('click', (event) => {
    const item = (event.target as HTMLElement | null)?.closest<HTMLElement>('.g-item');
    if (!item) return;
    const allItems = Array.from(grid.querySelectorAll<HTMLElement>('.g-item'));
    const idx = allItems.indexOf(item);
    openGalleryLightbox(idx >= 0 ? idx : 0);
  });

  // Expose legacy inline handler compatibility so existing attributes still work
  const win = window as unknown as {
    openLb?: (idx: number) => void;
    closeLb?: () => void;
    shiftLb?: (dir: number, e?: Event) => void;
  };
  win.openLb = openGalleryLightbox;
  win.closeLb = closeGalleryLightbox;
  win.shiftLb = shiftGalleryLightbox;

  // Gallery filter bar if present
  const filterContainer = document.getElementById('cms-gallery-filters');
  if (filterContainer) {
    filterContainer.addEventListener('click', (event) => {
      const btn = (event.target as HTMLElement | null)?.closest<HTMLButtonElement>('.filter-pill');
      if (!btn) return;
      const cat = btn.dataset.cat || 'All';

      filterContainer.querySelectorAll('.filter-pill').forEach((b) => {
        b.classList.toggle('active', b === btn);
      });

      grid.querySelectorAll<HTMLElement>('.g-item').forEach((card) => {
        const badgeText = card.querySelector('.g-badge')?.textContent?.trim() || '';
        const cardCat = card.dataset.category || badgeText;
        const match =
          cat === 'All' ||
          cardCat.toLowerCase().includes(cat.toLowerCase()) ||
          badgeText.toLowerCase().includes(cat.toLowerCase());
        card.style.display = match ? '' : 'none';
      });
    });
  }

  if (SLIDE_STATE.initialized) return;
  SLIDE_STATE.initialized = true;

  const lbImg = document.getElementById('glb-img');
  lbImg?.addEventListener('click', toggleGalleryZoom);

  // Touch swipe gestures for mobile lightbox
  lb.addEventListener(
    'touchstart',
    (e: TouchEvent) => {
      SLIDE_STATE.touchStartX = e.changedTouches[0]?.screenX ?? 0;
    },
    { passive: true }
  );

  lb.addEventListener(
    'touchend',
    (e: TouchEvent) => {
      const endX = e.changedTouches[0]?.screenX ?? 0;
      const delta = endX - SLIDE_STATE.touchStartX;
      if (Math.abs(delta) > 45) {
        shiftGalleryLightbox(delta < 0 ? 1 : -1);
      }
    },
    { passive: true }
  );

  document.addEventListener('keydown', (e: KeyboardEvent) => {
    if (lb.style.display !== 'flex') return;
    if (e.key === 'ArrowRight') shiftGalleryLightbox(1);
    if (e.key === 'ArrowLeft') shiftGalleryLightbox(-1);
    if (e.key === 'Escape') closeGalleryLightbox();
  });
}
