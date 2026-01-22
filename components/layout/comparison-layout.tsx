"use client";

import React from "react";
import { ChatColumn } from "@/components/chat/chat-column";
import { ControlPanel } from "@/components/control-panel/control-panel";

export function ComparisonLayout() {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 h-screen">
      {/* Claude Column */}
      <div className="border-r">
        <ChatColumn provider="claude" />
      </div>

      {/* Groq Column */}
      <div className="border-r">
        <ChatColumn provider="groq" />
      </div>

      {/* Gemini Column */}
      <div className="border-r">
        <ChatColumn provider="gemini" />
      </div>

      {/* Control Panel */}
      <div>
        <ControlPanel />
      </div>
    </div>
  );
}
