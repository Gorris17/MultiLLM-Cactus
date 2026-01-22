import { streamText, LanguageModelV1 } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createGroq } from "@ai-sdk/groq";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { NextRequest, NextResponse } from "next/server";
import { PROVIDER_CONFIGS } from "@/lib/providers/llm-provider";
import { LLMProvider } from "@/lib/providers/types";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { provider, messages, apiKey } = body as {
      provider: LLMProvider;
      messages: Array<{ role: "user" | "assistant"; content: string }>;
      apiKey: string;
    };

    console.log(`[API] 📨 Received request for ${provider}`);
    console.log(`[API] 💬 Message count: ${messages.length}`);
    console.log(`[API] 🔑 API key provided: ${apiKey ? 'Yes' : 'No'}`);

    // Validate request
    if (!provider || !messages || !apiKey) {
      console.error(`[API] ❌ Missing required fields`);
      return NextResponse.json(
        { error: "Missing required fields: provider, messages, or apiKey" },
        { status: 400 }
      );
    }

    // Validate provider
    if (!["claude", "groq", "gemini"].includes(provider)) {
      console.error(`[API] ❌ Invalid provider: ${provider}`);
      return NextResponse.json({ error: "Invalid provider" }, { status: 400 });
    }

    // Get provider config
    const config = PROVIDER_CONFIGS[provider];
    console.log(`[API] ⚙️  Using model: ${config.model}`);

    // Initialize the appropriate model based on provider
    let model: any;
    try {
      console.log(`[API] 🔧 Initializing ${provider} model...`);
      switch (provider) {
        case "claude":
          if (!apiKey.startsWith("sk-ant-")) {
            console.error(`[API] ❌ Invalid Claude API key format`);
            return NextResponse.json(
              { error: "Invalid Anthropic API key format. Should start with 'sk-ant-'" },
              { status: 400 }
            );
          }
          const anthropicProvider = createAnthropic({ apiKey });
          model = anthropicProvider(config.model);
          console.log(`[API] ✅ Claude model initialized`);
          break;

        case "groq":
          if (!apiKey.startsWith("gsk_")) {
            console.error(`[API] ❌ Invalid Groq API key format`);
            return NextResponse.json(
              { error: "Invalid Groq API key format. Should start with 'gsk_'" },
              { status: 400 }
            );
          }
          const groqProvider = createGroq({ apiKey });
          model = groqProvider(config.model);
          console.log(`[API] ✅ Groq model initialized`);
          break;

        case "gemini":
          if (!apiKey.startsWith("AI")) {
            console.error(`[API] ❌ Invalid Gemini API key format`);
            return NextResponse.json(
              { error: "Invalid Google API key format. Should start with 'AI'" },
              { status: 400 }
            );
          }
          const googleProvider = createGoogleGenerativeAI({ apiKey });
          model = googleProvider(config.model);
          console.log(`[API] ✅ Gemini model initialized`);
          break;

        default:
          console.error(`[API] ❌ Unsupported provider: ${provider}`);
          return NextResponse.json({ error: "Unsupported provider" }, { status: 400 });
      }
    } catch (error) {
      console.error(`[API] ❌ Error initializing ${provider} model:`, error);
      return NextResponse.json(
        { error: `Failed to initialize ${provider} model` },
        { status: 500 }
      );
    }

    // Stream the response
    try {
      console.log(`[API] 🚀 Starting stream for ${provider}...`);
      
      // Create abort controller to handle client disconnections
      const controller = new AbortController();
      
      // Listen for request abort (client disconnection)
      if (req.signal) {
        req.signal.addEventListener("abort", () => {
          controller.abort();
        });
      }
      
      const result = streamText({
        model,
        messages,
        maxTokens: 4096,
        abortSignal: controller.signal,
      });

      console.log(`[API] ✨ Stream started successfully for ${provider}`);
      
      // For Groq, skip toDataStreamResponse() as it has issues with stream-start chunks
      // For other providers, use toDataStreamResponse() normally
      if (provider === "groq") {
        // Groq workaround: get complete text and send as plain text stream
        try {
          console.log(`[API] 🔄 Using Groq workaround (awaiting complete text)...`);
          const fullText = await result.text;
          console.log(`[API] ✅ Got Groq response: ${fullText.length} chars`);
          
          const encoder = new TextEncoder();
          // Create a simple stream with the complete text
          const stream = new ReadableStream({
            start(controller) {
              controller.enqueue(encoder.encode(fullText));
              controller.close();
            },
          });
          
          return new Response(stream, {
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
            },
          });
        } catch (textError: any) {
          console.error(`[API] ❌ Error getting Groq text:`, textError);
          return NextResponse.json(
            { error: "Failed to get response from Groq" },
            { status: 500 }
          );
        }
      }
      
      // For other providers, use toDataStreamResponse()
      if (provider === "gemini") {
        console.log(`[API] 🔍 Gemini: Attempting to use toDataStreamResponse()...`);
        // For Gemini, let's also log what we can inspect
        try {
          const response = result.toDataStreamResponse();
          console.log(`[API] ✅ Gemini: toDataStreamResponse() succeeded`);
          return response;
        } catch (error: any) {
          console.error(`[API] ❌ Gemini: toDataStreamResponse failed:`, error);
          console.log(`[API] 🔍 Gemini: Trying fallback - getting complete text...`);
          try {
            const fullText = await result.text;
            console.log(`[API] ✅ Gemini: Got complete text, length: ${fullText.length} chars`);
            console.log(`[API] 📝 Gemini: Text preview:`, fullText.substring(0, 200));
            const encoder = new TextEncoder();
            const stream = new ReadableStream({
              start(controller) {
                controller.enqueue(encoder.encode(fullText));
                controller.close();
              },
            });
            return new Response(stream, {
              headers: {
                "Content-Type": "text/plain; charset=utf-8",
              },
            });
          } catch (textError: any) {
            console.error(`[API] ❌ Gemini: Fallback also failed:`, textError);
            return NextResponse.json(
              { error: `Failed to stream response from Gemini` },
              { status: 500 }
            );
          }
        }
      }
      
      try {
        return result.toDataStreamResponse();
      } catch (error: any) {
        console.error(`[API] ❌ toDataStreamResponse failed for ${provider}, using fallback:`, error);
        try {
          const fullText = await result.text;
          console.log(`[API] ✅ Got complete text for ${provider}, length: ${fullText.length} chars`);
          const encoder = new TextEncoder();
          const stream = new ReadableStream({
            start(controller) {
              controller.enqueue(encoder.encode(fullText));
              controller.close();
            },
          });
          return new Response(stream, {
            headers: {
              "Content-Type": "text/plain; charset=utf-8",
            },
          });
        } catch (textError: any) {
          console.error(`[API] ❌ Fallback also failed for ${provider}:`, textError);
          return NextResponse.json(
            { error: `Failed to stream response from ${provider}` },
            { status: 500 }
          );
        }
      }
    } catch (error: any) {
      console.error(`Error streaming from ${provider}:`, error);

      // Handle specific errors
      if (error.message?.includes("API key")) {
        return NextResponse.json(
          { error: "Invalid API key. Please check your key and try again." },
          { status: 401 }
        );
      }

      if (error.message?.includes("rate limit")) {
        return NextResponse.json(
          { error: "Rate limit exceeded. Please try again later." },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: error.message || "Failed to generate response" },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("Error in chat API route:", error);
    return NextResponse.json(
      { error: error.message || "Internal server error" },
      { status: 500 }
    );
  }
}
