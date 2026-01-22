"use client";

import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { LLMProvider, APIKeyState } from "../providers/types";

interface APIKeyContextType {
  keys: APIKeyState;
  setKey: (provider: LLMProvider, key: string) => void;
  clearKey: (provider: LLMProvider) => void;
  clearAllKeys: () => void;
  hasKey: (provider: LLMProvider) => boolean;
}

const APIKeyContext = createContext<APIKeyContextType | undefined>(undefined);

const STORAGE_KEY = "llm_api_keys";

// Default empty keys
const defaultKeys: APIKeyState = {
  claude: "",
  groq: "",
  gemini: "",
};

export function APIKeyProvider({ children }: { children: ReactNode }) {
  const [keys, setKeys] = useState<APIKeyState>(defaultKeys);
  const [isLoaded, setIsLoaded] = useState(false);

  // Load keys from localStorage on mount
  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsedKeys = JSON.parse(stored) as APIKeyState;
        setKeys(parsedKeys);
      }
    } catch (error) {
      console.error("Failed to load API keys from localStorage:", error);
    } finally {
      setIsLoaded(true);
    }
  }, []);

  // Save keys to localStorage whenever they change
  useEffect(() => {
    if (isLoaded) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(keys));
      } catch (error) {
        console.error("Failed to save API keys to localStorage:", error);
      }
    }
  }, [keys, isLoaded]);

  const setKey = (provider: LLMProvider, key: string) => {
    setKeys((prev) => ({
      ...prev,
      [provider]: key,
    }));
  };

  const clearKey = (provider: LLMProvider) => {
    setKeys((prev) => ({
      ...prev,
      [provider]: "",
    }));
  };

  const clearAllKeys = () => {
    setKeys(defaultKeys);
    localStorage.removeItem(STORAGE_KEY);
  };

  const hasKey = (provider: LLMProvider): boolean => {
    return keys[provider].trim().length > 0;
  };

  const value: APIKeyContextType = {
    keys,
    setKey,
    clearKey,
    clearAllKeys,
    hasKey,
  };

  return <APIKeyContext.Provider value={value}>{children}</APIKeyContext.Provider>;
}

export function useAPIKeys() {
  const context = useContext(APIKeyContext);
  if (context === undefined) {
    throw new Error("useAPIKeys must be used within an APIKeyProvider");
  }
  return context;
}
