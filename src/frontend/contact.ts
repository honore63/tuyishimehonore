import { showToast } from './interactions';

interface ContactPayload {
  name: string;
  email: string;
  organization?: string;
  subject: string;
  message: string;
  consent: boolean;
  challengeToken?: string;
  challengeAnswer?: string;
  website?: string;
}

interface ContactApiResponse {
  success: boolean;
  stored: boolean;
  emailDelivered?: boolean;
  deliveryStatus?: string;
  confirmationSent?: boolean;
  error?: string;
}

function getContactEndpoints(): string[] {
  const endpoints = ['/api/contact'];
  if (
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
    window.location.port !== '3000'
  ) {
    endpoints.push('http://localhost:3000/api/contact');
  }
  return endpoints;
}

async function loadAntiBotChallenge(): Promise<void> {
  const qEl = document.getElementById('captcha-question');
  const tokEl = document.getElementById('captcha-token') as HTMLInputElement | null;
  if (!qEl || !tokEl) return;

  for (const endpoint of getContactEndpoints()) {
    try {
      const res = await fetch(endpoint, { cache: 'no-store' });
      if (!res.ok) continue;
      const data = (await res.json()) as { question?: string; token?: string };
      if (data.question && data.token) {
        qEl.textContent = data.question;
        tokEl.value = data.token;
        return;
      }
    } catch {
      // try fallback
    }
  }
  qEl.textContent = 'Unavailable';
}

async function submitToContactApi(payload: ContactPayload): Promise<ContactApiResponse> {
  let lastError = new Error('Unable to reach contact service.');

  for (const endpoint of getContactEndpoints()) {
    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = (await response.json().catch(() => ({}))) as ContactApiResponse;
      if (response.ok && data.success) {
        return data;
      }

      if (response.status >= 400 && response.status < 500 && response.status !== 404 && response.status !== 405) {
        throw new Error(data.error || `Submission declined (${response.status})`);
      }
      lastError = new Error(data.error || `Endpoint returned ${response.status}`);
    } catch (error) {
      lastError = error instanceof Error ? error : new Error('Network error');
    }
  }

  throw lastError;
}

function setFieldFeedback(fieldId: string, message: string): void {
  const hint = document.getElementById(`${fieldId}-error`);
  const input = document.getElementById(fieldId);
  if (hint) hint.textContent = message;
  if (input) {
    input.classList.toggle('input-invalid', Boolean(message));
    input.setAttribute('aria-invalid', message ? 'true' : 'false');
  }
}

export function initContactForm(): void {
  const contactForm = document.getElementById('contact-form') as HTMLFormElement | null;
  const contactStatus = document.getElementById('contact-status');
  if (!contactForm || !contactStatus) return;

  const nameEl = document.getElementById('name') as HTMLInputElement | null;
  const emailEl = document.getElementById('email') as HTMLInputElement | null;
  const orgEl = document.getElementById('organization') as HTMLInputElement | null;
  const subjectEl = document.getElementById('subject') as HTMLSelectElement | null;
  const messageEl = document.getElementById('message') as HTMLTextAreaElement | null;
  const consentEl = document.getElementById('consent') as HTMLInputElement | null;
  const captchaAnsEl = document.getElementById('captcha-answer') as HTMLInputElement | null;
  const captchaTokEl = document.getElementById('captcha-token') as HTMLInputElement | null;
  const charCountEl = document.getElementById('message-char-count');
  const successCard = document.getElementById('contact-success-card');
  const successText = document.getElementById('contact-success-text');
  const deliveryNote = document.getElementById('contact-delivery-note');

  // Smooth scroll from hero CTA
  document.getElementById('contact-hero-cta')?.addEventListener('click', (e) => {
    e.preventDefault();
    document.getElementById('contact-form-panel')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    nameEl?.focus();
  });

  // Load human check
  void loadAntiBotChallenge();
  document.getElementById('captcha-refresh-btn')?.addEventListener('click', () => {
    if (captchaAnsEl) captchaAnsEl.value = '';
    setFieldFeedback('captcha', '');
    void loadAntiBotChallenge();
  });

  // Live character counter
  messageEl?.addEventListener('input', () => {
    const len = messageEl.value.length;
    if (charCountEl) {
      charCountEl.textContent = `${len} / 4000`;
      charCountEl.style.color = len > 3800 ? '#fca5a5' : '#94a3b8';
    }
    if (len >= 10) setFieldFeedback('message', '');
  });

  const validateName = (): boolean => {
    const val = (nameEl?.value ?? '').trim();
    if (val.length < 2) {
      setFieldFeedback('name', 'Please enter your full name (at least 2 characters).');
      return false;
    }
    setFieldFeedback('name', '');
    return true;
  };

  const validateEmail = (): boolean => {
    const val = (emailEl?.value ?? '').trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
      setFieldFeedback('email', 'Please enter a valid email address.');
      return false;
    }
    setFieldFeedback('email', '');
    return true;
  };

  const validateSubject = (): boolean => {
    const val = (subjectEl?.value ?? '').trim();
    if (!val) {
      setFieldFeedback('subject', 'Please choose the subject / purpose of your message.');
      return false;
    }
    setFieldFeedback('subject', '');
    return true;
  };

  const validateMessage = (): boolean => {
    const val = (messageEl?.value ?? '').trim();
    if (val.length < 10) {
      setFieldFeedback('message', 'Please write a message of at least 10 characters.');
      return false;
    }
    setFieldFeedback('message', '');
    return true;
  };

  const validateCaptcha = (): boolean => {
    const val = (captchaAnsEl?.value ?? '').trim();
    if (!val || Number.isNaN(Number(val))) {
      setFieldFeedback('captcha', 'Please answer the short human verification question.');
      return false;
    }
    setFieldFeedback('captcha', '');
    return true;
  };

  const validateConsent = (): boolean => {
    if (!consentEl?.checked) {
      setFieldFeedback('consent', 'Please check this box to confirm privacy consent.');
      return false;
    }
    setFieldFeedback('consent', '');
    return true;
  };

  nameEl?.addEventListener('blur', validateName);
  emailEl?.addEventListener('blur', validateEmail);
  subjectEl?.addEventListener('change', validateSubject);
  messageEl?.addEventListener('blur', validateMessage);
  consentEl?.addEventListener('change', validateConsent);

  let isSubmitting = false;

  contactForm.addEventListener('submit', async (event: SubmitEvent) => {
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
      contactStatus.textContent = 'Please complete all required fields highlighted above.';
      contactStatus.style.color = '#fda4af';
      showToast('Please review highlighted fields before sending.', 'error');
      return;
    }

    const submitBtn = document.getElementById('contact-submit-btn') as HTMLButtonElement | null;
    const originalBtnHtml = submitBtn?.innerHTML ?? 'Send Message';
    isSubmitting = true;
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Sending Inquiry...';
    }
    contactStatus.textContent = '';

    const payload: ContactPayload = {
      name: (nameEl?.value ?? '').trim(),
      email: (emailEl?.value ?? '').trim(),
      organization: (orgEl?.value ?? '').trim(),
      subject: (subjectEl?.value ?? '').trim(),
      message: (messageEl?.value ?? '').trim(),
      consent: Boolean(consentEl?.checked),
      challengeToken: captchaTokEl?.value ?? '',
      challengeAnswer: (captchaAnsEl?.value ?? '').trim(),
      website: ((document.getElementById('website') as HTMLInputElement | null)?.value ?? '').trim()
    };

    try {
      const result = await submitToContactApi(payload);
      if (successText) {
        successText.textContent = `Thank you for reaching out, ${payload.name}. Your message has been received. I appreciate you taking the time to connect with me.`;
      }
      if (deliveryNote) {
        deliveryNote.textContent = result.emailDelivered
          ? result.confirmationSent
            ? 'Email notification delivered and a confirmation receipt was sent to your email address.'
            : 'Email notification delivered cleanly to Honore’s inbox.'
          : 'Your inquiry was securely recorded in the portfolio database and Admin Contact Inbox (direct SMTP relay is awaiting server configuration).';
      }

      contactForm.classList.add('hidden');
      successCard?.classList.remove('hidden');
      showToast('Message Sent Successfully!', 'success');
      contactForm.reset();
      if (charCountEl) charCountEl.textContent = '0 / 4000';
      void loadAntiBotChallenge();
    } catch (error) {
      const errMsg = error instanceof Error ? error.message : 'Unable to submit inquiry.';
      contactStatus.textContent = errMsg;
      contactStatus.style.color = '#fda4af';
      showToast(errMsg, 'error');
      void loadAntiBotChallenge();
    } finally {
      isSubmitting = false;
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = originalBtnHtml;
      }
    }
  });

  document.getElementById('success-another-btn')?.addEventListener('click', () => {
    successCard?.classList.add('hidden');
    contactForm.classList.remove('hidden');
    contactStatus.textContent = '';
    nameEl?.focus();
  });
}
