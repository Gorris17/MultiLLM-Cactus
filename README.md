# Multi-LLM Comparison Tool  🤖

A powerful Next.js application for comparing responses from multiple Large Language Models (LLMs) side-by-side. Test and compare **Claude (Anthropic)**, **Llama 3.3 (via Groq)**, and **Gemini (Google)** simultaneously.

![Multi-LLM Interface](https://img.shields.io/badge/Next.js-16.1.2-black) ![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue) ![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38bdf8)

## ✨ Features

- **Side-by-Side Comparison**: View responses from three different LLMs in real-time
- **Individual Chat**: Send messages to specific LLMs independently
- **Master Chat**: Broadcast the same message to all LLMs simultaneously for easy comparison
- **Streaming Responses**: Real-time streaming for immediate feedback
- **Local API Key Storage**: Your API keys are stored securely in your browser
- **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- **Markdown Support**: Full markdown rendering including code blocks, lists, and formatting

## 🤖 Supported LLM Providers

### 1. Claude (Anthropic)
- **Model**: `claude-sonnet-4-5`
- **API Key**: [Get one here](https://console.anthropic.com/)
- **Free tier**: $5 in free credits on signup

### 2. Llama 3.3 (Groq)
- **Model**: `llama-3.3-70b-versatile`
- **API Key**: [Get one here](https://console.groq.com/)
- **Free tier**: 14,400 requests per day

### 3. Gemini (Google)
- **Model**: `gemini-2.0-flash-exp`
- **API Key**: [Get one here](https://aistudio.google.com/app/apikey)
- **Free tier**: 15 requests/min, 1M tokens/day

## 🚀 Getting Started

### Prerequisites

- Node.js 18 or higher
- npm, yarn, or pnpm package manager

### Installation

1. Clone or download the project:
```bash
cd multillm
```

2. Install dependencies:
```bash
npm install
```

3. (Optional) Create a `.env.local` file:
```bash
cp .env.example .env.local
# Add your API keys to .env.local if you want server-side fallbacks
```

4. Start the development server:
```bash
npm run dev
```

5. Open [http://localhost:3000](http://localhost:3000) in your browser

## 📖 Usage Guide

### Adding API Keys

1. Navigate to the **Control Panel** on the right side of the screen
2. Find the **API Key Manager** section
3. Enter your API keys for each provider:
   - **Claude**: Should start with `sk-ant-`
   - **Groq**: Should start with `gsk_`
   - **Gemini**: Should start with `AI`
4. Keys are automatically saved to your browser's localStorage
5. A green checkmark (✓) indicates a valid key format

### Individual Chat

1. Enter a message in the input field of any LLM column (Claude, Groq, or Gemini)
2. Press **Enter** or click the **Send** button
3. Watch the response stream in real-time
4. Each LLM maintains its own conversation history

### Master Chat (Broadcast)

1. Scroll down in the Control Panel to the **Master Chat** section
2. Type your message in the text area
3. Click **"Broadcast to All"** to send the same message to all 3 LLMs simultaneously
4. Compare responses side-by-side in their respective columns

### Clearing Chats

- Click the **trash icon** (🗑️) in any LLM column header to clear that specific chat
- Individual chats can be cleared independently

## 🏗️ Project Structure

```
multillm/
├── app/
│   ├── api/
│   │   └── chat/
│   │       └── route.ts           # Streaming API route for all LLMs
│   ├── layout.tsx                 # Root layout with context providers
│   ├── page.tsx                   # Main comparison interface
│   └── globals.css                # Global styles & Tailwind config
├── components/
│   ├── chat/
│   │   ├── chat-column.tsx        # Individual LLM chat interface
│   │   ├── message-item.tsx       # Message with markdown rendering
│   │   ├── message-list.tsx       # Scrollable message container
│   │   └── message-input.tsx      # Chat input component
│   ├── control-panel/
│   │   ├── control-panel.tsx      # Main control panel
│   │   ├── welcome-section.tsx    # Welcome message
│   │   ├── api-key-manager.tsx    # API key management UI
│   │   └── master-chat.tsx        # Broadcast functionality
│   ├── layout/
│   │   └── comparison-layout.tsx  # 4-column grid layout
│   └── ui/                        # Reusable UI components (shadcn-style)
├── lib/
│   ├── contexts/
│   │   ├── api-key-context.tsx    # API key state management
│   │   └── chat-context.tsx       # Chat state management
│   ├── providers/
│   │   ├── llm-provider.ts        # Provider configuration
│   │   └── types.ts               # TypeScript type definitions
│   └── utils.ts                   # Utility functions
└── package.json
```

## 🛠️ Tech Stack

- **Framework**: Next.js 16.1.2 (App Router)
- **Language**: TypeScript 5.7
- **Styling**: Tailwind CSS 4.0
- **AI SDK**: Vercel AI SDK
- **LLM SDKs**:
  - `@ai-sdk/anthropic` - Claude integration
  - `@ai-sdk/groq` - Llama/Groq integration
  - `@ai-sdk/google` - Gemini integration
- **UI Components**: Radix UI
- **Markdown**: react-markdown
- **Icons**: Lucide React

## 🔐 Security

- ✅ API keys stored in browser localStorage only
- ✅ Keys never sent to our servers (only to respective LLM providers)
- ✅ All API calls proxied through Next.js API routes
- ✅ API key format validation before use
- ✅ Clear warning displayed about local storage

**Note**: Your API keys are stored locally in your browser and are never transmitted to any server other than the official LLM provider APIs.

## 🔧 Development

### Available Scripts

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Start production server
npm run start

# Lint code
npm run lint
```

### Environment Variables (Optional)

You can provide server-side fallback API keys in `.env.local`:

```env
# Anthropic Claude
ANTHROPIC_API_KEY=sk-ant-...

# Groq (Llama)
GROQ_API_KEY=gsk_...

# Google Gemini
GOOGLE_GENERATIVE_AI_API_KEY=AI...
```

**Note**: Server-side keys are optional. Users can provide keys through the UI.

## 🚢 Deployment

### Deploy to Vercel

The easiest way to deploy is using [Vercel](https://vercel.com):

1. Push your code to GitHub
2. Import your repository in Vercel
3. Vercel will auto-detect Next.js and configure the build
4. Deploy!

Alternatively, click the button below:

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

### Manual Deployment

```bash
# Build the application
npm run build

# Start production server
npm start
```

The app will be available at `http://localhost:3000`.

## 📋 Roadmap & Future Enhancements

- [ ] **Conversation Persistence**: Save and load conversation history
- [ ] **Export Functionality**: Export chats as JSON, Markdown, or PDF
- [ ] **Dark Mode**: System-aware dark theme support
- [ ] **Advanced Controls**: Temperature, top-p, and max tokens settings
- [ ] **Custom System Prompts**: Define custom system messages per LLM
- [ ] **Token Usage Tracking**: Monitor API usage and costs
- [ ] **Response Comparison Tools**:
  - Side-by-side diff view
  - Response quality voting
  - Performance metrics (latency, tokens/sec)
- [ ] **Agent Capabilities**:
  - Code generation per column
  - File editing capabilities
  - Multi-step workflows
- [ ] **Additional LLM Support**:
  - OpenAI GPT-4
  - Cohere
  - Mistral AI

## 🤝 Contributing

Contributions are welcome! Feel free to:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

MIT License - feel free to use this project for your own purposes.

## 🙏 Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Powered by [Vercel AI SDK](https://sdk.vercel.ai/)
- UI components from [Radix UI](https://www.radix-ui.com/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Icons from [Lucide React](https://lucide.dev/)

## 📞 Support

For issues, questions, or suggestions:
- Open an issue on GitHub
- Check existing issues for solutions
- Contribute improvements via pull requests

---

**Made with ❤️ for AI enthusiasts and developers**

Happy comparing! 🚀
