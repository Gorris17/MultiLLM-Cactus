// Core type definitions for the Multi-LLM application

export type LLMProvider = "claude" | "groq" | "gemini";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  provider: LLMProvider;
  timestamp: Date;
}

export interface ChatState {
  messages: Message[];
  isStreaming: boolean;
  error: string | null;
}

export interface APIKeyState {
  claude: string;
  groq: string;
  gemini: string;
}

export interface ProviderConfig {
  name: LLMProvider;
  displayName: string;
  model: string;
  color: string;
  textColor: string;
  icon: string;
  description: string;
}

export interface ChatRequest {
  provider: LLMProvider;
  messages: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
  apiKey: string;
}

export interface ChatResponse {
  message: string;
  error?: string;
}
