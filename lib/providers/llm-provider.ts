import { LLMProvider, ProviderConfig } from "./types";

// Configuration for all supported LLM providers
export const PROVIDER_CONFIGS: Record<LLMProvider, ProviderConfig> = {
  claude: {
    name: "claude",
    displayName: "Claude (Anthropic)",
    model: "claude-sonnet-4-5-20250514",
    color: "bg-orange-500",
    textColor: "text-orange-500",
    icon: "⚡",
    description: "Anthropic's Claude - Advanced reasoning and analysis",
  },
  groq: {
    name: "groq",
    displayName: "Llama 3.3 (Groq)",
    model: "llama-3.3-70b-versatile",
    color: "bg-purple-600",
    textColor: "text-purple-600",
    icon: "⚡",
    description: "Meta's Llama via Groq - Fast inference",
  },
  gemini: {
    name: "gemini",
    displayName: "Gemini (Google)",
    model: "gemini-2.0-flash-exp",
    color: "bg-blue-500",
    textColor: "text-blue-500",
    icon: "⚡",
    description: "Google's Gemini - Multimodal AI",
  },
};

export function getProviderConfig(provider: LLMProvider): ProviderConfig {
  return PROVIDER_CONFIGS[provider];
}

export function getAllProviders(): LLMProvider[] {
  return Object.keys(PROVIDER_CONFIGS) as LLMProvider[];
}

// API key validation helpers
export function validateApiKey(provider: LLMProvider, apiKey: string): boolean {
  if (!apiKey || apiKey.trim() === "") return false;

  switch (provider) {
    case "claude":
      // Anthropic keys start with "sk-ant-"
      return apiKey.startsWith("sk-ant-");
    case "groq":
      // Groq keys start with "gsk_"
      return apiKey.startsWith("gsk_");
    case "gemini":
      // Google API keys start with "AI"
      return apiKey.startsWith("AI");
    default:
      return false;
  }
}

export function getApiKeyPlaceholder(provider: LLMProvider): string {
  switch (provider) {
    case "claude":
      return "sk-ant-...";
    case "groq":
      return "gsk_...";
    case "gemini":
      return "AI...";
    default:
      return "Enter your API key";
  }
}

export function getProviderSignupUrl(provider: LLMProvider): string {
  switch (provider) {
    case "claude":
      return "https://console.anthropic.com/";
    case "groq":
      return "https://console.groq.com/";
    case "gemini":
      return "https://aistudio.google.com/app/apikey";
    default:
      return "#";
  }
}
