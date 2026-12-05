import { HONORE_TRANSLATIONS, getCurrentLanguage } from './i18n';
import type {
  ChatHistoryMessage,
  ChatState,
  SpeechRecognitionErrorEventLike,
  SpeechRecognitionLike,
  SpeechRecognitionResultEventLike,
  UserRole
} from './types';

const HISTORY_STORAGE_KEY = 'honore-ai-history-v1';

const chatState: ChatState = {
  userRole: null,
  uploadedDocuments: [],
  conversationLength: 0,
  chatHistory: []
};

function getApiBase(): string {
  if (
    (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
    window.location.port !== '3000'
  ) {
    return 'http://localhost:3000';
  }
  return '';
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatBotTextToSafeHtml(raw: string): string {
  const escaped = escapeHtml(raw);
  return escaped
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/\n/g, '<br>');
}

function saveHistory(): void {
  try {
    sessionStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(chatState.chatHistory.slice(-10)));
  } catch {
    // ignore storage quota restrictions
  }
}

function loadSavedHistory(): ChatHistoryMessage[] {
  try {
    const raw = sessionStorage.getItem(HISTORY_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((m): m is ChatHistoryMessage => Boolean(m && (m.role === 'user' || m.role === 'assistant') && typeof m.content === 'string'))
      .slice(-10);
  } catch {
    return [];
  }
}

async function extractTextFromPDF(file: File): Promise<string> {
  const pdfjsLib = window['pdfjs-dist/build/pdf'];
  if (!pdfjsLib) return '';

  pdfjsLib.GlobalWorkerOptions.workerSrc =
    'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';

  const buffer = await file.arrayBuffer();
  const typedArray = new Uint8Array(buffer);
  const pdf = await pdfjsLib.getDocument(typedArray).promise;
  let fullText = '';

  for (let i = 1; i <= pdf.numPages; i++) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    fullText += `${content.items.map((item) => item.str).join(' ')}\n`;
  }

  return fullText;
}

function scanPageContent(): string {
  const elements = document.querySelectorAll('h1, h2, h3, .card h3, .section-title, .role-item h3');
  const paragraphs = document.querySelectorAll('.card p, .section-subtitle, .brand-desc');

  let content = `Page: ${document.title}\n\n`;
  elements.forEach((el) => {
    const text = el.textContent?.trim();
    if (text) content += `[HEADING]: ${text}\n`;
  });
  paragraphs.forEach((el) => {
    const text = el.textContent?.trim();
    if (text && text.length > 20) content += `[CONTENT]: ${text}\n`;
  });

  return content.slice(0, 3000);
}

interface AiApiResult {
  ok: boolean;
  configured?: boolean;
  provider?: string;
  reply?: string;
  code?: string;
  error?: string;
}

async function requestServerAi(message: string): Promise<{ ok: true; reply: string; provider: string } | { ok: false; error: string }> {
  const base = getApiBase();
  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 18_000);

  const pageContext = scanPageContent();
  const docContext =
    chatState.uploadedDocuments.length > 0
      ? chatState.uploadedDocuments
          .map((d) => `FILE: ${d.name}\nCONTENT: ${d.text.slice(0, 3500)}`)
          .join('\n\n')
      : '';

  try {
    const response = await fetch(`${base}/api/ai`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        message,
        history: chatState.chatHistory.slice(-9),
        lang: getCurrentLanguage(),
        pageContext,
        documentContext: docContext
      })
    });

    const data = (await response.json().catch(() => ({}))) as AiApiResult;
    if (response.ok && data.ok && data.reply) {
      const userMsg: ChatHistoryMessage = { role: 'user', content: message };
      const assistantMsg: ChatHistoryMessage = { role: 'assistant', content: data.reply };
      chatState.chatHistory = [...chatState.chatHistory, userMsg, assistantMsg].slice(-10);
      saveHistory();
      return { ok: true, reply: data.reply, provider: data.provider || 'ai' };
    }

    return {
      ok: false,
      error: data.error || `AI service returned HTTP ${response.status}.`
    };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      ok: false,
      error: isAbort
        ? 'The AI request timed out after 18 seconds. Please try again.'
        : 'Unable to reach the server AI endpoint. Check your connection and retry.'
    };
  } finally {
    window.clearTimeout(timer);
  }
}

function createBotMessage(text: string): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'ai-message-wrapper bot-wrapper';

  const cleanText = text.replace(/---THINKING---([\s\S]*?)---END THINKING---/g, '').trim();
  const buttonRegex = /\(\(BUTTON:(.*?):(.*?)\)\)/g;
  const buttons: Array<{ label: string; action: string }> = [];

  let match: RegExpExecArray | null;
  while ((match = buttonRegex.exec(cleanText)) !== null) {
    buttons.push({ label: match[1].trim(), action: match[2].trim() });
  }

  const displayText = cleanText.replace(buttonRegex, '').trim();
  const bubble = document.createElement('div');
  bubble.className = 'ai-message-bubble bot';
  bubble.innerHTML = formatBotTextToSafeHtml(displayText);
  wrapper.appendChild(bubble);

  if (buttons.length > 0) {
    const btnContainer = document.createElement('div');
    btnContainer.className = 'ai-button-container';

    buttons.forEach((btn) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'btn btn-sm btn-outline';
      button.style.fontSize = '0.8rem';
      button.style.padding = '0.4rem 0.85rem';
      button.textContent = btn.label;
      button.addEventListener('click', () => {
        if (btn.action.startsWith('http') || btn.action.endsWith('.pdf')) {
          window.open(btn.action, '_blank', 'noopener,noreferrer');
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

function createErrorMessage(errorText: string, onRetry: () => void): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'ai-message-wrapper bot-wrapper';

  const bubble = document.createElement('div');
  bubble.className = 'ai-message-bubble bot ai-error-bubble';
  bubble.innerHTML = `<div style="display:flex;align-items:flex-start;gap:0.5rem;">
    <i class="fa-solid fa-triangle-exclamation" style="color:#fb923c;margin-top:0.15rem;"></i>
    <div>
      <strong style="color:#fed7aa;display:block;margin-bottom:0.2rem;">AI Service Unavailable</strong>
      <span style="font-size:0.86rem;color:#f1f5f9;">${escapeHtml(errorText)}</span>
    </div>
  </div>`;

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.className = 'btn btn-sm btn-outline';
  retryBtn.style.marginTop = '0.55rem';
  retryBtn.style.padding = '0.32rem 0.75rem';
  retryBtn.style.fontSize = '0.78rem';
  retryBtn.innerHTML = '<i class="fa-solid fa-rotate-right"></i> Retry';
  retryBtn.addEventListener('click', onRetry);
  bubble.appendChild(retryBtn);

  wrapper.appendChild(bubble);
  return wrapper;
}

function createUserMessage(text: string): HTMLDivElement {
  const wrapper = document.createElement('div');
  wrapper.className = 'ai-message-wrapper user-wrapper';

  const bubble = document.createElement('div');
  bubble.className = 'ai-message-bubble user';
  bubble.textContent = text;
  wrapper.appendChild(bubble);

  return wrapper;
}

function appendChatMessageEnhanced(text: string, sender: 'user' | 'bot'): void {
  const container = document.getElementById('ai-messages');
  if (!container) return;

  const messageEl = sender === 'bot' ? createBotMessage(text) : createUserMessage(text);
  container.appendChild(messageEl);
  container.scrollTop = container.scrollHeight;
  chatState.conversationLength += 1;
}

function initVoiceInput(chatInput: HTMLTextAreaElement): void {
  const micBtn = document.querySelector<HTMLButtonElement>(
    '.prompt-toolbar-right .prompt-tool-btn[title="Voice input"]'
  );
  if (!micBtn) return;

  const SpeechRecognitionCtor = window.SpeechRecognition ?? window.webkitSpeechRecognition;
  if (!SpeechRecognitionCtor) {
    micBtn.addEventListener('click', () => {
      window.alert('Voice input is not supported in your browser. Please use Chrome or Edge.');
    });
    return;
  }

  let recognition: SpeechRecognitionLike | null = null;
  let isListening = false;

  micBtn.addEventListener('click', () => {
    if (isListening && recognition) {
      recognition.stop();
      return;
    }

    recognition = new SpeechRecognitionCtor();
    recognition.lang = getCurrentLanguage() === 'fr' ? 'fr-FR' : 'en-US';
    recognition.interimResults = true;
    recognition.continuous = false;

    recognition.onstart = () => {
      isListening = true;
      micBtn.style.color = '#ef4444';
      micBtn.style.animation = 'pulse 1s infinite';
      chatInput.placeholder = 'Listening...';
    };

    recognition.onresult = (event: SpeechRecognitionResultEventLike) => {
      let transcript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        transcript += event.results[i][0].transcript;
      }
      chatInput.value = transcript;
    };

    const resetMicUI = (): void => {
      isListening = false;
      micBtn.style.color = '';
      micBtn.style.animation = '';
      chatInput.placeholder = HONORE_TRANSLATIONS[getCurrentLanguage()]['chat-placeholder'];
    };

    recognition.onend = () => {
      resetMicUI();
      if (chatInput.value.trim()) {
        const form = document.getElementById('ai-form');
        form?.dispatchEvent(new Event('submit', { cancelable: true }));
      }
    };

    recognition.onerror = (event: SpeechRecognitionErrorEventLike) => {
      resetMicUI();
      console.error('Speech recognition error:', event.error);
    };

    recognition.start();
  });
}

function ensureAiWidgetMarkup(): void {
  if (document.getElementById('ai-widget')) return;
  if (window.location.pathname.startsWith('/admin')) return;

  const host = document.createElement('div');
  host.id = 'ai-widget';
  host.className = 'ai-widget collapsed';
  host.setAttribute('aria-label', 'AI chat assistant');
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

function ensureHeaderClearAndStatus(): void {
  const header = document.querySelector('#ai-widget .ai-header');
  if (!header) return;
  const closeBtn = document.getElementById('ai-close');
  if (closeBtn && !document.getElementById('ai-clear')) {
    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;align-items:center;gap:0.45rem;';
    const clearBtn = document.createElement('button');
    clearBtn.id = 'ai-clear';
    clearBtn.type = 'button';
    clearBtn.className = 'ai-clear-btn';
    clearBtn.textContent = 'Clear';
    closeBtn.parentNode?.insertBefore(wrap, closeBtn);
    wrap.appendChild(clearBtn);
    wrap.appendChild(closeBtn);
  }
}

function appendStarterChips(): void {
  const container = document.getElementById('ai-messages');
  if (!container || container.querySelector('.ai-starters')) return;

  const starters = document.createElement('div');
  starters.className = 'ai-starters';
  const prompts: Array<[string, string]> = [
    ['Portfolio Overview', 'Give me a concise overview of Honore Tuyishime and his current work.'],
    ['CV & Experience', 'Summarize Honore Tuyishime\'s CV, education, and teaching experience.'],
    ['5Es Lesson Helper', 'Create a short 5Es ICT lesson outline using Honore\'s EdTech approach.'],
    ['Contact Draft', 'Draft a polite inquiry email to Honore regarding ICT collaboration or training.']
  ];

  starters.innerHTML = prompts
    .map(
      ([label, prompt]) =>
        `<button type="button" class="ai-starter-chip" data-ai-prompt="${escapeHtml(prompt)}">${escapeHtml(label)}</button>`
    )
    .join('');

  starters.querySelectorAll<HTMLButtonElement>('[data-ai-prompt]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const inp = document.getElementById('ai-input') as HTMLTextAreaElement | null;
      const frm = document.getElementById('ai-form') as HTMLFormElement | null;
      if (inp && frm) {
        inp.value = btn.getAttribute('data-ai-prompt') || '';
        frm.dispatchEvent(new Event('submit', { cancelable: true }));
      }
    });
  });

  container.appendChild(starters);
}

export function initChat(): void {
  window.setOpenAIKey = (_apiKey: string): void => {
    // Client-side API keys are intentionally disabled for security; AI runs through /api/ai
  };

  window.setUserRole = (role: UserRole): void => {
    chatState.userRole = role;
  };

  window.getConversationInfo = () => ({
    length: chatState.conversationLength,
    role: chatState.userRole,
    docs: chatState.uploadedDocuments.length
  });

  ensureAiWidgetMarkup();
  ensureHeaderClearAndStatus();

  const widget = document.getElementById('ai-widget');
  const toggle = document.getElementById('ai-toggle') as HTMLButtonElement | null;
  const closeBtn = document.getElementById('ai-close') as HTMLButtonElement | null;
  const clearBtn = document.getElementById('ai-clear') as HTMLButtonElement | null;
  const form = document.getElementById('ai-form') as HTMLFormElement | null;
  const input = document.getElementById('ai-input') as HTMLTextAreaElement | null;
  const statusEl = document.querySelector<HTMLElement>('#ai-widget .ai-status');

  if (!widget || !form || !input || !toggle) return;

  let firstOpen = true;
  let statusChecked = false;

  const checkAiHealthStatus = async (): Promise<void> => {
    if (statusChecked || !statusEl) return;
    statusChecked = true;
    try {
      const res = await fetch(`${getApiBase()}/api/ai`, { cache: 'no-store' });
      const data = (await res.json().catch(() => ({}))) as { configured?: boolean; provider?: string };
      if (res.ok && data.configured) {
        statusEl.textContent = `Live · ${(data.provider || 'AI').toUpperCase()} Assistant`;
      } else {
        statusEl.textContent = 'Standby · Server API Key Required';
      }
    } catch {
      statusEl.textContent = 'Offline · Unable to reach /api/ai';
    }
  };

  const openWidget = (): void => {
    widget.classList.add('open');
    widget.classList.remove('collapsed');
    toggle.setAttribute('aria-expanded', 'true');
    void checkAiHealthStatus();
    input.focus();

    if (firstOpen) {
      const saved = loadSavedHistory();
      if (saved.length > 0) {
        chatState.chatHistory = saved;
        saved.forEach((m) => appendChatMessageEnhanced(m.content, m.role === 'assistant' ? 'bot' : 'user'));
      } else {
        const lang = getCurrentLanguage();
        const greet = HONORE_TRANSLATIONS[lang]['chat-greeting'];
        appendChatMessageEnhanced(greet, 'bot');
        appendStarterChips();
      }
      firstOpen = false;
    }
  };

  const closeWidget = (): void => {
    widget.classList.remove('open');
    widget.classList.add('collapsed');
    toggle.setAttribute('aria-expanded', 'false');
  };

  clearBtn?.addEventListener('click', () => {
    chatState.chatHistory = [];
    chatState.conversationLength = 0;
    try {
      sessionStorage.removeItem(HISTORY_STORAGE_KEY);
    } catch {
      // ignore
    }
    const container = document.getElementById('ai-messages');
    if (container) container.innerHTML = '';
    const lang = getCurrentLanguage();
    appendChatMessageEnhanced(HONORE_TRANSLATIONS[lang]['chat-greeting'], 'bot');
    appendStarterChips();
  });

  if (!toggle.querySelector('.ai-avatar-mini')) {
    const avatar = document.createElement('img');
    avatar.src = 'assets/images/WhatsApp%20Image%202026-05-29%20at%204.32.30%20PM.jpeg';
    avatar.alt = 'Chat with Honore';
    avatar.className = 'ai-avatar-mini';

    toggle.textContent = '';
    toggle.appendChild(avatar);
    toggle.classList.add('circular-toggle');
  }

  toggle.addEventListener('click', () => {
    if (widget.classList.contains('open')) {
      closeWidget();
    } else {
      openWidget();
    }
  });

  closeBtn?.addEventListener('click', closeWidget);

  const headerAvatar = document.querySelector<HTMLElement>('.ai-avatar');
  if (headerAvatar) {
    headerAvatar.style.cursor = 'pointer';
    headerAvatar.addEventListener('click', openWidget);
  }

  input.addEventListener('keydown', (event: KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      form.dispatchEvent(new Event('submit', { cancelable: true }));
    }
  });

  const sendPrompt = async (value: string): Promise<void> => {
    input.disabled = true;
    const messagesContainer = document.getElementById('ai-messages');
    const typingIndicator = document.createElement('div');
    typingIndicator.className = 'ai-message-wrapper bot-wrapper typing-indicator-wrapper';
    typingIndicator.innerHTML =
      '<div class="ai-message-bubble bot typing" aria-label="AI Assistant is thinking"><span></span><span></span><span></span></div>';
    messagesContainer?.appendChild(typingIndicator);
    if (messagesContainer) {
      messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }

    try {
      const result = await requestServerAi(value);
      typingIndicator.remove();

      if (result.ok) {
        if (statusEl) {
          statusEl.textContent = `Live · ${result.provider.toUpperCase()} Assistant`;
        }
        appendChatMessageEnhanced(result.reply, 'bot');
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

  form.addEventListener('submit', async (event: SubmitEvent) => {
    event.preventDefault();
    const value = input.value.trim();
    if (!value) return;

    appendChatMessageEnhanced(value, 'user');
    input.value = '';
    await sendPrompt(value);
  });

  const fileInput = document.getElementById('ai-file') as HTMLInputElement | null;
  const fileStatus = document.getElementById('ai-file-status');

  if (fileInput && fileStatus) {
    fileInput.addEventListener('change', async () => {
      const file = fileInput.files?.[0];
      if (!file) return;

      fileStatus.textContent = `Analyzing ${file.name}...`;
      fileStatus.style.color = 'var(--accent-blue)';

      try {
        let extractedText = '';
        if (file.type === 'application/pdf') {
          extractedText = await extractTextFromPDF(file);
        } else if (file.type === 'text/plain') {
          extractedText = await file.text();
        } else {
          throw new Error('Unsupported file type. Please upload PDF or TXT.');
        }

        chatState.uploadedDocuments.push({
          name: file.name,
          text: extractedText,
          timestamp: new Date()
        });

        fileStatus.textContent = `Scanned ${file.name} — ready for questions.`;
        fileStatus.style.color = 'var(--green-medium)';

        appendChatMessageEnhanced(
          `Scanned **${file.name}** (${extractedText.length} characters indexed). Ask a question about it below.`,
          'bot'
        );
      } catch (error) {
        const msg = error instanceof Error ? error.message : 'Unable to read file.';
        console.error('File Analysis Error:', error);
        fileStatus.textContent = `Error analyzing file: ${msg}`;
        fileStatus.style.color = 'var(--brand-orange)';
      }
    });
  }

  initVoiceInput(input);
}
