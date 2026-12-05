declare module 'groq-sdk' {
  export default class Groq {
    constructor(options?: { apiKey?: string });
    chat: {
      completions: {
        create(params: {
          messages: Array<{ role: string; content: string }>;
          model: string;
          temperature?: number;
          max_tokens?: number;
        }): Promise<{ choices: Array<{ message?: { content?: string } }> }>;
      };
    };
  }
}

declare module 'openai' {
  export default class OpenAI {
    constructor(options?: { apiKey?: string });
    chat: {
      completions: {
        create(params: {
          messages: Array<{ role: string; content: string }>;
          model: string;
          temperature?: number;
          max_tokens?: number;
        }): Promise<{ choices: Array<{ message?: { content?: string } }> }>;
      };
    };
  }
}

declare module 'pdf-parse' {
  export default function pdfParse(buffer: Buffer): Promise<{ text: string }>;
}
