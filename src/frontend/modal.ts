export function initPreview(): void {
  const modal = document.getElementById('cv-modal');
  const iframe = document.getElementById('modal-iframe') as HTMLIFrameElement | null;
  const modalTitle = document.getElementById('modal-title');
  const closeBtn = document.getElementById('modal-close');

  if (!modal || !iframe || !modalTitle) return;

  const openModal = (filePath: string, titleText: string): void => {
    iframe.src = filePath;
    modalTitle.textContent = titleText;
    modal.style.display = 'flex';
    window.setTimeout(() => modal.classList.add('active'), 10);
    document.body.style.overflow = 'hidden';
  };

  const closeModal = (): void => {
    modal.classList.remove('active');
    window.setTimeout(() => {
      modal.style.display = 'none';
      iframe.src = '';
    }, 280);
    document.body.style.overflow = '';
  };

  // Delegated click listener works for both static HTML and CMS-hydrated cards
  document.addEventListener('click', (event: MouseEvent) => {
    const btn = (event.target as HTMLElement | null)?.closest<HTMLElement>('.preview-btn');
    if (!btn) return;
    const filePath = btn.getAttribute('data-file');
    if (!filePath) return;
    const docTitle = btn.getAttribute('data-title') || 'Document Preview';
    openModal(filePath, docTitle);
  });

  closeBtn?.addEventListener('click', closeModal);
  modal.addEventListener('click', (event: MouseEvent) => {
    if (event.target === modal) closeModal();
  });

  document.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Escape' && modal.classList.contains('active')) {
      closeModal();
    }
  });
}
