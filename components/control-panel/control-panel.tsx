import React from "react";
import { WelcomeSection } from "./welcome-section";
import { APIKeyManager } from "./api-key-manager";
import { MasterChat } from "./master-chat";
import { ScrollArea } from "@/components/ui/scroll-area";

export function ControlPanel() {
  return (
    <div className="flex flex-col h-screen bg-white border-l">
      <ScrollArea className="flex-1">
        <div className="space-y-6 py-6">
          <WelcomeSection />
          <APIKeyManager />
          <MasterChat />
        </div>
      </ScrollArea>
    </div>
  );
}
