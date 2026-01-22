"use client";

import React, { useState } from "react";
import { Check, X, Eye, EyeOff, ExternalLink } from "lucide-react";
import { useAPIKeys } from "@/lib/contexts/api-key-context";
import { getAllProviders, getProviderConfig, getApiKeyPlaceholder, getProviderSignupUrl, validateApiKey } from "@/lib/providers/llm-provider";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";

export function APIKeyManager() {
  const { keys, setKey, hasKey } = useAPIKeys();
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({
    claude: false,
    groq: false,
    gemini: false,
  });

  const providers = getAllProviders();

  const toggleShowKey = (provider: string) => {
    setShowKeys((prev) => ({
      ...prev,
      [provider]: !prev[provider],
    }));
  };

  return (
    <div className="space-y-4">
      <div className="px-6">
        <h3 className="font-semibold text-lg mb-2">API Keys</h3>
        <p className="text-xs text-gray-500">
          Your API keys are stored locally in your browser and never sent to our servers.
        </p>
      </div>

      <Separator />

      <div className="px-6 space-y-4">
        {providers.map((provider) => {
          const config = getProviderConfig(provider);
          const hasValidKey = hasKey(provider);
          const isValidFormat = keys[provider] ? validateApiKey(provider, keys[provider]) : false;

          return (
            <div key={provider} className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor={`${provider}-key`} className="flex items-center space-x-2">
                  <span className={config.textColor}>{config.icon}</span>
                  <span>{config.displayName}</span>
                </Label>
                <div className="flex items-center space-x-2">
                  {hasValidKey && isValidFormat && (
                    <Check className="w-4 h-4 text-green-500" />
                  )}
                  {hasValidKey && !isValidFormat && (
                    <X className="w-4 h-4 text-red-500" />
                  )}
                  <a
                    href={getProviderSignupUrl(provider)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-500 hover:text-blue-600"
                    title="Get API key"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
              <div className="flex space-x-2">
                <div className="flex-1 relative">
                  <Input
                    id={`${provider}-key`}
                    type={showKeys[provider] ? "text" : "password"}
                    value={keys[provider]}
                    onChange={(e) => setKey(provider, e.target.value)}
                    placeholder={getApiKeyPlaceholder(provider)}
                    className={cn(
                      "pr-10",
                      hasValidKey && isValidFormat && "border-green-500",
                      hasValidKey && !isValidFormat && "border-red-500"
                    )}
                  />
                  <button
                    type="button"
                    onClick={() => toggleShowKey(provider)}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showKeys[provider] ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
              {hasValidKey && !isValidFormat && (
                <p className="text-xs text-red-500">Invalid API key format</p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
