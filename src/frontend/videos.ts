import type { VideoItem } from './types';

const VIDEOS: VideoItem[] = [
  { id: 'yvzLHXqcanQ' },
  { id: 'glsbQJfo4T8' },
  { id: '8_UyFSrQblc' },
  { id: 'jPFDwkthyaA' }
];

function setNowPlaying(title: string): void {
  const nowPlaying = document.getElementById('now-playing');
  if (nowPlaying) {
    nowPlaying.textContent = `Now Playing: ${title}`;
  }
}

async function fetchVideoTitle(videoId: string): Promise<string> {
  try {
    const url = `https://www.youtube.com/oembed?url=https://www.youtube.com/watch?v=${videoId}&format=json`;
    const response = await fetch(url);
    if (!response.ok) throw new Error('oEmbed fetch failed');
    const data = (await response.json()) as { title?: string };
    return data.title || 'Ministry Video';
  } catch {
    return 'Ministry Video';
  }
}

function createVideoCard(video: VideoItem): HTMLButtonElement {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'video-card';
  button.dataset.videoId = video.id;
  button.setAttribute('aria-label', 'Play video');

  const thumb = document.createElement('div');
  thumb.className = 'video-thumb';
  thumb.style.backgroundImage = `url('https://img.youtube.com/vi/${video.id}/hqdefault.jpg')`;

  const meta = document.createElement('div');
  meta.className = 'video-meta';
  meta.innerHTML = '<span class="video-title">Loading title…</span>';

  button.appendChild(thumb);
  button.appendChild(meta);

  fetchVideoTitle(video.id).then((title) => {
    const cleanTitle = title
      .replace(/(\/\/|@@|_)/g, ' - ')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());

    const titleEl = meta.querySelector('.video-title');
    if (titleEl) {
      titleEl.textContent = cleanTitle;
      button.setAttribute('aria-label', `Play video: ${cleanTitle}`);
    }
    video.title = cleanTitle;
  });

  return button;
}

function loadVideo(videoId: string): void {
  const ytPlayer = document.getElementById('yt-player') as HTMLIFrameElement | null;
  if (!ytPlayer) return;
  ytPlayer.src = `https://www.youtube.com/embed/${videoId}?autoplay=1&rel=0`;

  const current = VIDEOS.find((v) => v.id === videoId);
  if (current?.title) {
    setNowPlaying(current.title);
  }
}

export async function initVideos(): Promise<void> {
  const videoGrid = document.getElementById('video-grid');
  if (!videoGrid) return;

  VIDEOS.forEach((video) => {
    videoGrid.appendChild(createVideoCard(video));
  });

  const moreCard = document.createElement('a');
  moreCard.href = 'https://www.youtube.com/@tuyishimehonore9611';
  moreCard.target = '_blank';
  moreCard.rel = 'noopener noreferrer';
  moreCard.className = 'video-card more-videos-card';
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
    videoGrid.querySelector('.video-card')?.classList.add('active-video');
  }

  videoGrid.addEventListener('click', (event: MouseEvent) => {
    const card = (event.target as HTMLElement | null)?.closest<HTMLElement>('.video-card');
    if (!card) return;
    const videoId = card.dataset.videoId;
    if (!videoId) return;

    document.querySelectorAll('.video-card').forEach((c) => c.classList.remove('active-video'));
    card.classList.add('active-video');
    loadVideo(videoId);
    card.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

export function extractYouTubeId(url: string): string {
  if (!url) return '';
  const match = url.match(/(?:embed\/|v=|youtu\.be\/)([A-Za-z0-9_-]{11})/);
  return match ? match[1] : '';
}

export function initCompactVideoFacades(root: ParentNode = document): void {
  const activateFacade = (el: HTMLElement): void => {
    if (el.dataset.playing === 'true') return;
    const embedUrl = el.dataset.videoEmbed;
    const title = el.dataset.videoTitle || 'Video player';
    if (!embedUrl) return;

    const sep = embedUrl.includes('?') ? '&' : '?';
    const src = `${embedUrl}${sep}autoplay=1&rel=0`;
    el.dataset.playing = 'true';
    el.classList.add('playing');
    el.innerHTML = `<iframe src="${src}" title="${title}" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  };

  root.querySelectorAll<HTMLElement>('.video-facade[data-video-embed]').forEach((el) => {
    if (el.dataset.bound === 'true') return;
    el.dataset.bound = 'true';
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');

    el.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      activateFacade(el);
    });
    el.addEventListener('keydown', (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        activateFacade(el);
      }
    });
  });
}
