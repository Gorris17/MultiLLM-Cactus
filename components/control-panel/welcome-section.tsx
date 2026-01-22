import React from "react";
import { Zap } from "lucide-react";

export function WelcomeSection() {
  return (
    <div className="p-6 text-center space-y-4">
      <div className="flex justify-center">
        <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
          <Zap className="w-8 h-8 text-white" />
        </div>
      </div>
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Welcome to UI Generator</h1>
        <p className="text-sm text-gray-600 mt-2">
          Start building React components with AI assistance
        </p>
      </div>
      <p className="text-xs text-gray-500">
        Ask the AI to create your first component to see it live here
      </p>
    </div>
  );
}
