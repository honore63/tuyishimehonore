export type Language = 'en' | 'fr';

export type UserRole = 'teacher' | 'student' | 'collaborator' | null;

export interface Quote {
  text: string;
  author: string;
}

export interface VideoItem {
  id: string;
  title?: string;
}

export interface UploadedDocument {
  name: string;
  text: string;
  timestamp: Date;
}

export interface ChatHistoryMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatState {
  userRole: UserRole;
  uploadedDocuments: UploadedDocument[];
  conversationLength: number;
  chatHistory: ChatHistoryMessage[];
}

export type TranslationDictionary = Record<string, string>;

export type TranslationMap = Record<Language, TranslationDictionary>;

export interface PdfTextItem {
  str: string;
}

export interface PdfPageProxy {
  getTextContent(): Promise<{ items: PdfTextItem[] }>;
}

export interface PdfDocumentProxy {
  numPages: number;
  getPage(pageNumber: number): Promise<PdfPageProxy>;
}

export interface PdfJsLib {
  GlobalWorkerOptions: {
    workerSrc: string;
  };
  getDocument(src: Uint8Array): { promise: Promise<PdfDocumentProxy> };
}

export interface SpeechRecognitionResultEventLike {
  resultIndex: number;
  results: ArrayLike<ArrayLike<{ transcript: string }>>;
}

export interface SpeechRecognitionErrorEventLike {
  error: string;
}

export interface SpeechRecognitionLike {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onstart: (() => void) | null;
  onresult: ((event: SpeechRecognitionResultEventLike) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: SpeechRecognitionErrorEventLike) => void) | null;
  start(): void;
  stop(): void;
}

export interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

declare global {
  interface Window {
    Tawk_API?: { autoStart?: boolean; [key: string]: unknown };
    honoreChatInitialized?: boolean;
    HONORE_CURRENT_LANG?: Language;
    'pdfjs-dist/build/pdf'?: PdfJsLib;
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
    setOpenAIKey?: (apiKey: string) => void;
    setUserRole?: (role: UserRole) => void;
    getConversationInfo?: () => { length: number; role: UserRole; docs: number };
  }
}
