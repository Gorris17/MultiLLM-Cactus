"use client";

import React, { createContext, useContext, useState, ReactNode } from "react";
import { LLMProvider, Message, ChatState } from "../providers/types";
import { generateId } from "../utils";

interface ChatContextType {
  chats: {
    claude: ChatState;
    groq: ChatState;
    gemini: ChatState;
  };
  sendMessage: (provider: LLMProvider, content: string, apiKey: string) => Promise<void>;
  broadcastMessage: (content: string, apiKeys: { claude: string; groq: string; gemini: string }) => Promise<void>;
  clearChat: (provider: LLMProvider) => void;
  clearAllChats: () => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

const defaultChatState: ChatState = {
  messages: [],
  isStreaming: false,
  error: null,
};

export function ChatProvider({ children }: { children: ReactNode }) {
  const [chats, setChats] = useState<ChatContextType["chats"]>({
    claude: { ...defaultChatState },
    groq: { ...defaultChatState },
    gemini: { ...defaultChatState },
  });

  const updateChatState = (provider: LLMProvider, updates: Partial<ChatState>) => {
    setChats((prev) => ({
      ...prev,
      [provider]: {
        ...prev[provider],
        ...updates,
      },
    }));
  };

  const sendMessage = async (provider: LLMProvider, content: string, apiKey: string) => {
    if (!content.trim() || !apiKey) return;

    console.log(`[Chat Context] 📤 Sending message to ${provider}:`, content.substring(0, 50) + '...');

    // Add user message
    const userMessage: Message = {
      id: generateId(),
      role: "user",
      content: content.trim(),
      provider,
      timestamp: new Date(),
    };

    updateChatState(provider, {
      messages: [...chats[provider].messages, userMessage],
      isStreaming: true,
      error: null,
    });

    try {
      // Prepare messages for API
      const messages = [...chats[provider].messages, userMessage].map((msg) => ({
        role: msg.role,
        content: msg.content,
      }));

      console.log(`[Chat Context] 🌐 Calling API for ${provider}...`);

      // Call API route
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          provider,
          messages,
          apiKey,
        }),
      });

      console.log(`[Chat Context] 📡 Response status from ${provider}:`, response.status);

      if (!response.ok) {
        const errorData = await response.json();
        console.error(`[Chat Context] ❌ Error from ${provider}:`, errorData.error);
        throw new Error(errorData.error || "Failed to get response");
      }

      if (!response.body) {
        console.error(`[Chat Context] ❌ No response body from ${provider}`);
        throw new Error("No response body");
      }

      console.log(`[Chat Context] 📥 Starting to read stream from ${provider}...`);
      console.log(`[Chat Context] 🔍 ${provider}: Response headers:`, {
        contentType: response.headers.get("content-type"),
        contentLength: response.headers.get("content-length"),
      });

      let assistantContent = "";
      let chunkCount = 0;
      let totalBytesReceived = 0;

      const assistantMessage: Message = {
        id: generateId(),
        role: "assistant",
        content: "",
        provider,
        timestamp: new Date(),
      };

      // Add user message immediately (always show user's message)
      updateChatState(provider, {
        messages: [...chats[provider].messages, userMessage],
        isStreaming: true,
        error: null,
      });
      
      console.log(`[Chat Context] 📝 ${provider}: User message added, waiting for response...`);

      // Read data stream format (handles all chunk types including stream-start)
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let streamError: Error | null = null;
      
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) {
            console.log(`[Chat Context] 📖 Stream reading done for ${provider}`);
            break;
          }

          if (value) {
            totalBytesReceived += value.length;
            const chunk = decoder.decode(value, { stream: true });
            console.log(`[Chat Context] 📦 ${provider}: Raw chunk (${value.length} bytes, total: ${totalBytesReceived}):`, chunk);
            console.log(`[Chat Context] 🔍 ${provider}: Chunk preview (first 500 chars):`, chunk.substring(0, 500));
            
            // Check if this looks like data stream format (starts with "0:", "1:", "2:", or "3:")
            // Data stream format has lines like "0:""text content""
            const isDataStreamFormat = chunk.trim().match(/^[0123]:/m);

            if (isDataStreamFormat) {
              // Data stream format: 
              // "0:" = text delta, "1:" = data, "2:" = error, "3:" = finish reason/error
              const lines = chunk.split("\n").filter((line) => line.trim());
              
              for (const line of lines) {
                if (line.startsWith("0:")) {
                  // Text delta chunk
                  try {
                    const jsonStr = line.slice(2).trim();
                    if (jsonStr) {
                      const parsed = JSON.parse(jsonStr);
                      if (parsed && typeof parsed === "string") {
                        console.log(`[Chat Context] ✅ ${provider}: Extracted text delta (${parsed.length} chars):`, parsed.substring(0, 100));
                        assistantContent += parsed;
                        chunkCount++;

                        if (chunkCount === 1) {
                          console.log(`[Chat Context] 🎉 ${provider}: First chunk received:`, parsed.substring(0, 50));
                        }
                        console.log(`[Chat Context] 📊 ${provider}: Total accumulated: ${assistantContent.length} chars`);
                      } else {
                        console.warn(`[Chat Context] ⚠️  ${provider}: Parsed value is not a string:`, typeof parsed, parsed);
                      }
                    }
                  } catch (e) {
                    // Skip invalid JSON chunks
                    console.warn(`[Chat Context] ⚠️  Invalid JSON chunk from ${provider}:`, e);
                  }
                } else if (line.startsWith("1:")) {
                  // Data chunk - can contain metadata, ignore for now
                  console.log(`[Chat Context] 📊 Data chunk from ${provider}:`, line.substring(0, 100));
                } else if (line.startsWith("2:")) {
                  // Error chunk
                  try {
                    const errorData = JSON.parse(line.slice(2).trim());
                    console.error(`[Chat Context] ❌ Error chunk (2:) from ${provider}:`, errorData);
                    throw new Error(errorData.error || errorData.message || "Stream error occurred");
                  } catch (e) {
                    if (e instanceof Error) {
                      throw e; // Re-throw if it's our error
                    }
                    // If parsing fails, log and continue
                    console.warn(`[Chat Context] ⚠️  Could not parse error chunk from ${provider}`);
                  }
                } else if (line.startsWith("3:")) {
                  // Finish reason or error message chunk
                  try {
                    const finishData = JSON.parse(line.slice(2).trim());
                    console.log(`[Chat Context] 🏁 Finish chunk (3:) from ${provider}:`, finishData);
                    
                    // Check if it's an error message
                    if (finishData.error || finishData.message) {
                      const errorMsg = finishData.error || finishData.message || "An error occurred";
                      console.error(`[Chat Context] ❌ Error in finish chunk from ${provider}:`, errorMsg);
                      streamError = new Error(errorMsg);
                      // Don't accumulate this as content, break out of loop
                      break;
                    }
                    // Otherwise, it's just a finish reason (like "stop"), ignore it
                  } catch (e) {
                    // If parsing fails, check if the raw content looks like an error
                    const rawContent = line.slice(2).trim();
                    if (rawContent.toLowerCase().includes("error") || rawContent.toLowerCase().includes("occurred")) {
                      console.error(`[Chat Context] ❌ Error detected in finish chunk (unparseable):`, rawContent);
                      streamError = new Error(rawContent);
                      break;
                    }
                    // If parsing fails and it's not clearly an error, log and continue
                    console.warn(`[Chat Context] ⚠️  Could not parse finish chunk from ${provider}:`, line);
                  }
                } else {
                  // Log unknown chunk types for debugging
                  if (line.trim()) {
                    console.log(`[Chat Context] 🔍 Unknown chunk type from ${provider}:`, line.substring(0, 100));
                  }
                }
              }
            } else {
              // Plain text format (used by Groq fallback)
              // Accumulate the entire chunk as-is (preserves newlines)
              if (chunk) {
                console.log(`[Chat Context] 📝 ${provider}: Plain text chunk (${chunk.length} chars):`, chunk.substring(0, 200));
                assistantContent += chunk;
                chunkCount++;

                if (chunkCount === 1) {
                  console.log(`[Chat Context] 🎉 ${provider}: First chunk received:`, chunk.substring(0, 50));
                }
                console.log(`[Chat Context] 📊 ${provider}: Total accumulated: ${assistantContent.length} chars`);
              } else {
                console.warn(`[Chat Context] ⚠️  ${provider}: Empty chunk received`);
              }
            }
          }
          // Don't update UI during streaming - just accumulate content
        }
      } catch (readError) {
        console.error(`[Chat Context] ❌ Error reading stream from ${provider}:`, readError);
        throw readError;
      } finally {
        reader.releaseLock();
      }

      console.log(`[Chat Context] ✅ Stream complete from ${provider}`);
      console.log(`[Chat Context] 📊 ${provider}: Statistics:`);
      console.log(`  - Total chunks processed: ${chunkCount}`);
      console.log(`  - Total bytes received: ${totalBytesReceived}`);
      console.log(`  - Final response length: ${assistantContent.length} characters`);
      console.log(`[Chat Context] 💬 ${provider}: Final content preview:`, assistantContent.substring(0, 500));
      console.log(`[Chat Context] 💬 ${provider}: Full final content:`, assistantContent);
      
      // If we encountered a stream error, throw it instead of displaying content
      if (streamError) {
        console.error(`[Chat Context] ❌ ${provider}: Stream error detected, throwing:`, streamError);
        throw streamError;
      }
      
      // Get current messages to ensure we're updating correctly
      const currentMessages = chats[provider].messages;
      console.log(`[Chat Context] 📋 ${provider}: Current messages count: ${currentMessages.length}`);
      console.log(`[Chat Context] 📋 ${provider}: Current messages:`, currentMessages.map(m => ({ role: m.role, contentLength: m.content.length })));

      if (assistantContent.length === 0) {
        console.warn(`[Chat Context] ⚠️  ${provider}: Empty response! No content accumulated.`);
        console.warn(`[Chat Context] ⚠️  ${provider}: This might indicate an issue with the stream format or parsing.`);
        // Show error but keep user message
        updateChatState(provider, {
          isStreaming: false,
          error: "Received empty response from the LLM. Please check the console for details and try again.",
        });
        return;
      }

      console.log(`[Chat Context] ✅ ${provider}: Updating UI with ${assistantContent.length} chars of content`);
      console.log(`[Chat Context] 📝 ${provider}: Content preview:`, assistantContent.substring(0, 100));

      // Update with final complete answer and stop streaming
      // Make sure we include the user message and add the assistant response
      const updatedMessages = [
        ...currentMessages,
        { ...assistantMessage, content: assistantContent },
      ];
      
      console.log(`[Chat Context] 📋 ${provider}: Updated messages count: ${updatedMessages.length}`);
      console.log(`[Chat Context] 📋 ${provider}: Updated messages:`, updatedMessages.map(m => ({ role: m.role, contentLength: m.content.length })));

      updateChatState(provider, {
        messages: updatedMessages,
        isStreaming: false,
        error: null, // Clear any previous errors
      });
      
      console.log(`[Chat Context] ✅ ${provider}: UI updated successfully`);
    } catch (error) {
      console.error(`[Chat Context] ❌ Error sending message to ${provider}:`, error);
      console.error(`[Chat Context] ❌ ${provider}: Error details:`, {
        message: error instanceof Error ? error.message : String(error),
        stack: error instanceof Error ? error.stack : undefined,
      });
      
      // Ensure user message is still displayed even if assistant response fails
      const currentMessages = chats[provider].messages;
      const hasUserMessage = currentMessages.some(m => m.id === userMessage.id);
      
      if (!hasUserMessage) {
        // Add user message if it wasn't added yet
        updateChatState(provider, {
          messages: [...currentMessages, userMessage],
          isStreaming: false,
          error: error instanceof Error ? error.message : "An error occurred",
        });
      } else {
        // Just update error state
        updateChatState(provider, {
          isStreaming: false,
          error: error instanceof Error ? error.message : "An error occurred",
        });
      }
    }
  };

  const broadcastMessage = async (
    content: string,
    apiKeys: { claude: string; groq: string; gemini: string }
  ) => {
    if (!content.trim()) return;

    console.log(`[Chat Context] 📡 Broadcasting message to all LLMs...`);

    const activeProviders = [];
    if (apiKeys.claude?.trim()) activeProviders.push('Claude');
    if (apiKeys.groq?.trim()) activeProviders.push('Groq');
    if (apiKeys.gemini?.trim()) activeProviders.push('Gemini');

    console.log(`[Chat Context] 🎯 Active providers: ${activeProviders.join(', ')}`);

    // Send to all providers in parallel
    const providers: LLMProvider[] = ["claude", "groq", "gemini"];
    await Promise.all(
      providers.map((provider) => {
        const apiKey = apiKeys[provider];
        if (apiKey && apiKey.trim()) {
          return sendMessage(provider, content, apiKey);
        }
        return Promise.resolve();
      })
    );

    console.log(`[Chat Context] ✅ Broadcast complete!`);
  };

  const clearChat = (provider: LLMProvider) => {
    updateChatState(provider, {
      messages: [],
      isStreaming: false,
      error: null,
    });
  };

  const clearAllChats = () => {
    setChats({
      claude: { ...defaultChatState },
      groq: { ...defaultChatState },
      gemini: { ...defaultChatState },
    });
  };

  const value: ChatContextType = {
    chats,
    sendMessage,
    broadcastMessage,
    clearChat,
    clearAllChats,
  };

  return <ChatContext.Provider value={value}>{children}</ChatContext.Provider>;
}

export function useChat() {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error("useChat must be used within a ChatProvider");
  }
  return context;
}
