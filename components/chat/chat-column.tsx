"use client";

import React from "react";
import { AlertCircle, Trash2 } from "lucide-react";
import { LLMProvider } from "@/lib/providers/types";
import { getProviderConfig } from "@/lib/providers/llm-provider";
import { useChat } from "@/lib/contexts/chat-context";
import { useAPIKeys } from "@/lib/contexts/api-key-context";
import { MessageList } from "./message-list";
import { MessageInput } from "./message-input";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface ChatColumnProps {
  provider: LLMProvider;
}

export function ChatColumn({ provider }: ChatColumnProps) {
  const config = getProviderConfig(provider);
  const { chats, sendMessage, clearChat } = useChat();
  const { keys, hasKey } = useAPIKeys();

  const chat = chats[provider];
  const hasApiKey = hasKey(provider);

  const handleSend = async (message: string) => {
    if (hasApiKey) {
      await sendMessage(provider, message, keys[provider]);
    }
  };

  return (
    <div className="flex flex-col h-screen">
      {/* Header */}
      <div className={cn("p-4 flex items-center justify-between", config.color, "text-white")}>
        <div className="flex items-center space-x-2">
          <span className="text-lg">{config.icon}</span>
          <div>
            <h2 className="font-semibold">{config.displayName}</h2>
            <p className="text-xs opacity-90">{config.model}</p>
          </div>
        </div>
        {chat.messages.length > 0 && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => clearChat(provider)}
            className="text-white hover:bg-white/20"
            title="Clear chat"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        )}
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-hidden bg-gray-50">
        {!hasApiKey ? (
          <div className="flex flex-col items-center justify-center h-full text-center p-4 space-y-2">
            <AlertCircle className="w-12 h-12 text-yellow-500" />
            <p className="text-sm font-medium">API Key Required</p>
            <p className="text-xs text-gray-500">
              Please add your {config.displayName} API key in the control panel to start chatting.
            </p>
          </div>
        ) : (
          <>
            <MessageList messages={chat.messages} isStreaming={chat.isStreaming} />
            {chat.error && (
              <div className="px-4 py-2 bg-red-50 border-t border-red-200">
                <p className="text-sm text-red-600 flex items-center space-x-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{chat.error}</span>
                </p>
              </div>
            )}
          </>
        )}
      </div>

      {/* Input */}
      <MessageInput
        onSend={handleSend}
        disabled={!hasApiKey || chat.isStreaming}
        placeholder={hasApiKey ? "Type your message..." : "Add API key first..."}
      />
    </div>
  );
}
