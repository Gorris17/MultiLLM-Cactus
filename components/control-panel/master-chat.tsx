"use client";

import React, { useState } from "react";
import { Radio, Send } from "lucide-react";
import { useChat } from "@/lib/contexts/chat-context";
import { useAPIKeys } from "@/lib/contexts/api-key-context";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";

export function MasterChat() {
  const [message, setMessage] = useState("");
  const { broadcastMessage } = useChat();
  const { keys, hasKey } = useAPIKeys();

  const hasAnyKey = hasKey("claude") || hasKey("groq") || hasKey("gemini");
  const allKeysPresent = hasKey("claude") && hasKey("groq") && hasKey("gemini");

  const handleBroadcast = async () => {
    if (message.trim() && hasAnyKey) {
      await broadcastMessage(message, keys);
      setMessage("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleBroadcast();
    }
  };

  return (
    <div className="space-y-4">
      <Separator />

      <div className="px-6 space-y-4">
        <div className="flex items-center space-x-2">
          <Radio className="w-5 h-5 text-purple-600" />
          <h3 className="font-semibold text-lg">Master Chat</h3>
        </div>

        <p className="text-xs text-gray-500">
          Send the same message to all LLMs at once and compare their responses.
        </p>

        {!hasAnyKey && (
          <div className="p-3 bg-yellow-50 border border-yellow-200 rounded-md">
            <p className="text-xs text-yellow-800">
              Add at least one API key to use Master Chat.
            </p>
          </div>
        )}

        {hasAnyKey && !allKeysPresent && (
          <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
            <p className="text-xs text-blue-800">
              Only LLMs with API keys will respond.
            </p>
          </div>
        )}

        <div className="space-y-2">
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={hasAnyKey ? "Type a message to send to all LLMs..." : "Add API keys first..."}
            disabled={!hasAnyKey}
            className="w-full min-h-[100px] p-3 border rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-purple-500 disabled:opacity-50 disabled:cursor-not-allowed"
          />
          <Button
            onClick={handleBroadcast}
            disabled={!hasAnyKey || !message.trim()}
            className="w-full bg-purple-600 hover:bg-purple-700"
          >
            <Send className="w-4 h-4 mr-2" />
            Broadcast to All
          </Button>
        </div>

        <p className="text-xs text-gray-400">
          Press Enter to send, Shift+Enter for new line
        </p>
      </div>
    </div>
  );
}
