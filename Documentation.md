# CogniCare — Project Documentation

> **CogniCare** is an AI-powered web application designed for early cognitive health assessment and dementia screening. It guides participants (or caregivers) through a structured set of cognitive tasks, analyses the responses using generative AI, and produces a comprehensive risk report.

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Tech Stack](#2-tech-stack)
3. [Architecture Overview](#3-architecture-overview)
4. [Project Structure](#4-project-structure)
5. [Core Features](#5-core-features)
6. [AI Flows (Genkit)](#6-ai-flows-genkit)
7. [Application Routes](#7-application-routes)
8. [State Management](#8-state-management)
9. [UI & Design System](#9-ui--design-system)
10. [Configuration](#10-configuration)
11. [Getting Started](#11-getting-started)
12. [Environment Variables](#12-environment-variables)
13. [Scripts Reference](#13-scripts-reference)

---

## 1. Project Overview

| Property        | Value                                                                 |
|-----------------|-----------------------------------------------------------------------|
| **App Name**    | CogniCare (internally also referenced as CogniAssist in blueprint)   |
| **Purpose**     | Early dementia / cognitive decline screening via AI-powered tasks     |
| **Target Users**| Elderly participants, caregivers, and healthcare professionals        |
| **Risk Output** | Low / Medium / High dementia risk classification                      |
| **Languages**   | English (US), Spanish, French, German, Hindi                         |

CogniCare walks a participant through three clinically-inspired cognitive tasks, transcribes and analyses their verbal responses using large language models (via Google Genkit), and then synthesises a final risk assessment report that can be printed or shared with a healthcare provider.

---

## 2. Tech Stack

### Frontend

| Technology              | Version      | Role                                              |
|-------------------------|--------------|---------------------------------------------------|
| **Next.js**             | 15.3.8       | React framework (App Router, Server Actions)      |
| **React**               | ^18.3.1      | UI library                                        |
| **TypeScript**          | ^5           | Type-safe JavaScript                              |
| **Tailwind CSS**        | ^3.4.1       | Utility-first CSS framework                       |
| **tailwindcss-animate** | ^1.0.7       | Animation utilities for Tailwind                  |
| **Radix UI**            | various      | Headless, accessible component primitives         |
| **Lucide React**        | ^0.475.0     | Icon library                                      |
| **Recharts**            | ^2.15.1      | Chart/data visualisation                          |
| **Embla Carousel**      | ^8.6.0       | Carousel / slider component                       |
| **React Hook Form**     | ^7.54.2      | Form state management                             |
| **Zod**                 | ^3.24.2      | Schema validation (shared with AI flows)          |
| **date-fns**            | ^3.6.0       | Date utility functions                            |
| **clsx / tailwind-merge** | latest     | Conditional class merging utilities               |

### AI / Backend

| Technology              | Version      | Role                                              |
|-------------------------|--------------|---------------------------------------------------|
| **Genkit**              | ^1.14.1      | Google's open-source AI orchestration framework   |
| **@genkit-ai/googleai** | ^1.14.1      | Google AI (Gemini) plugin for Genkit              |
| **@genkit-ai/next**     | ^1.14.1      | Next.js integration for Genkit server actions     |
| **genkit-cli**          | ^1.14.1 (dev)| CLI for developing & testing Genkit flows         |

### Infrastructure & Backend-as-a-Service

| Technology              | Version      | Role                                              |
|-------------------------|--------------|---------------------------------------------------|
| **Firebase**            | ^11.9.1      | BaaS — Authentication, Firestore, Hosting (planned)|
| **Firebase App Hosting**| via `apphosting.yaml` | Managed hosting configuration           |

### Dev Tooling

| Tool                    | Role                                              |
|-------------------------|---------------------------------------------------|
| **postcss**             | CSS transformation pipeline                       |
| **patch-package**       | Apply patches to node_modules                     |
| **dotenv**              | Environment variable loading                      |
| **Turbopack**           | Next.js bundler (used in dev mode)                |

---

## 3. Architecture Overview

```
┌─────────────────────────────────────────────────────────┐
│                      Browser (Client)                   │
│  React / Next.js App Router — Client Components         │
│  AssessmentContext (global state across tasks)          │
└───────────────────────────┬─────────────────────────────┘
                            │ Server Actions (Next.js)
                            ▼
┌─────────────────────────────────────────────────────────┐
│                    Next.js Server                        │
│  Genkit AI Flows (server-side)                          │
│  ┌───────────────────────────────────────────────────┐  │
│  │  transcribeUserSpeech  →  audio→text (Gemini)    │  │
│  │  analyzeSpeechForCognitiveDecline  →  NLP analysis│  │
│  │  analyzeMemoryRecall  →  recall scoring           │  │
│  │  classifyDementiaRisk  →  Low/Medium/High output  │  │
│  └───────────────────────────────────────────────────┘  │
└───────────────────────────┬─────────────────────────────┘
                            │ Google AI API (Gemini)
                            ▼
┌─────────────────────────────────────────────────────────┐
│                  Google AI / Gemini                      │
│  Multimodal LLM — handles audio transcription,         │
│  speech/linguistic analysis, and risk classification    │
└─────────────────────────────────────────────────────────┘
```

The application follows a **server-action** pattern: all AI calls are executed on the server via Genkit flows (marked `'use server'`), keeping API keys off the client and keeping responses secure.

---

## 4. Project Structure

```
e:/IOMP/
├── docs/
│   └── blueprint.md             # Original feature & style blueprint
├── src/
│   ├── ai/
│   │   ├── genkit.ts            # Genkit instance initialisation (Google AI plugin)
│   │   ├── dev.ts               # Genkit dev-server entry point
│   │   └── flows/
│   │       ├── transcribe-user-speech.ts          # Audio → text transcription
│   │       ├── analyze-speech-for-cognitive-decline.ts  # Picture/Verbal NLP analysis
│   │       ├── analyze-memory-recall.ts           # Memory recall scoring
│   │       └── classify-dementia-risk.ts          # Final risk classification
│   ├── app/                     # Next.js App Router pages
│   │   ├── layout.tsx           # Root layout (wraps AssessmentProvider)
│   │   ├── page.tsx             # Home / participant onboarding
│   │   ├── globals.css          # Global styles & Tailwind base
│   │   ├── tasks/
│   │   │   ├── page.tsx                   # Task hub — lists all 3 tasks
│   │   │   ├── picture-description/       # Picture Description task page
│   │   │   ├── verbal-fluency/            # Verbal Fluency task page
│   │   │   └── memory-recall/             # Memory Recall task page
│   │   └── report/
│   │       ├── page.tsx         # Report display page
│   │       └── actions.ts       # Server action: generateFullReport
│   ├── components/
│   │   ├── audio-recorder.tsx   # Reusable mic recording component
│   │   ├── dashboard-layout.tsx # Sidebar + main content shell
│   │   ├── icons.tsx            # Custom SVG icon wrappers
│   │   ├── page-header.tsx      # Reusable page title/description header
│   │   ├── splash-screen.tsx    # Initial loading splash
│   │   └── ui/                  # shadcn/ui generated components (Radix-based)
│   ├── contexts/
│   │   └── assessment-context.tsx  # Global assessment state (React Context)
│   ├── hooks/
│   │   ├── use-mobile.tsx       # Responsive breakpoint hook
│   │   └── use-toast.ts         # Toast notification hook
│   ├── images/                  # Static image assets
│   └── lib/
│       └── utils.ts             # cn() utility (clsx + tailwind-merge)
├── Project/src/                 # Additional/alternate source (mirrored or WIP)
├── .env                         # Environment variables (GOOGLE_API_KEY etc.)
├── apphosting.yaml              # Firebase App Hosting config
├── components.json              # shadcn/ui component registry config
├── next.config.ts               # Next.js configuration
├── tailwind.config.ts           # Tailwind CSS configuration
├── tsconfig.json                # TypeScript configuration
└── package.json                 # Dependencies & scripts
```

---

## 5. Core Features

### 5.1 Participant Onboarding
- Collect participant name and preferred language on the home page.
- Supported languages: **English (US)**, **Español**, **Français**, **Deutsch**, **हिन्दी**.
- Language selection propagates to all AI transcription flows through `AssessmentContext`.

### 5.2 Picture Description Task
- Displays a stimulus image to the participant.
- Participant records a verbal description using the `AudioRecorder` component.
- Audio is encoded as a Base64 data URI and sent to the server.
- AI transcribes the audio and analyses the speech for:
  - **Relevance** to the image context.
  - **Word-finding difficulties**, hesitations, grammatical errors.
- Returns a per-task risk level: `Low | Medium | High`.

### 5.3 Verbal Fluency Task
- Asks the participant to name as many items from a given category as possible (e.g., animals) within a time limit.
- Same transcription + speech analysis pipeline as Picture Description.
- Evaluates category adherence, response volume, and speech fluency.

### 5.4 Memory Recall Task
- Plays/displays a short list of words to the participant.
- After a delay, the participant verbally recalls the words.
- Analysis identifies:
  - **Correctly recalled** words from the original list.
  - **Intrusions** — words spoken that were not on the list.
  - **Repetitions** — words repeated by the participant.
- Returns structured recall metrics alongside a risk assessment.

### 5.5 AI Report Generation
- After completing all three tasks, the participant (or caregiver) can request a full report.
- The `generateFullReport` server action aggregates all three task analyses and calls `classifyDementiaRisk`.
- The report includes:
  - **Overall Risk Level** badge (Low / Medium / High).
  - **Rationale** explaining the AI's reasoning.
  - **Actionable Suggestion** tailored to the risk level.
  - Per-task breakdowns with transcriptions and cognitive indicators.
- Report can be **printed** directly from the browser.

### 5.6 Multilingual Speech Transcription
- All audio is transcribed server-side using the Gemini multimodal model via Genkit.
- The `languageCode` parameter (e.g., `hi-IN`, `fr-FR`) is passed to the transcription flow to improve accuracy.
- Reports are always presented in English regardless of the input language.

---

## 6. AI Flows (Genkit)

All flows live in `src/ai/flows/` and are server-only (`'use server'`). They use **Zod schemas** for type-safe input/output validation.

### `transcribeUserSpeech`
| Property     | Detail                                                      |
|--------------|-------------------------------------------------------------|
| **Input**    | `audioDataUri` (Base64), optional `languageCode`            |
| **Output**   | `transcription: string`                                     |
| **Model**    | Gemini multimodal (via `ai.definePrompt`)                   |
| **Purpose**  | Converts recorded audio into text                           |

### `analyzeSpeechForCognitiveDecline`
| Property     | Detail                                                      |
|--------------|-------------------------------------------------------------|
| **Input**    | `transcribedSpeech`, `context` (image/task description)     |
| **Output**   | `cognitiveDeclineIndicators: string`, `assessment: Low\|Medium\|High` |
| **Purpose**  | Detects linguistic markers of cognitive decline in speech   |

### `analyzeMemoryRecall`
| Property     | Detail                                                      |
|--------------|-------------------------------------------------------------|
| **Input**    | `audioDataUri`, `languageCode`, `originalWordList: string[]`|
| **Output**   | `transcription`, `analysis` (correctlyRecalled, intrusions, repetitions, assessment) |
| **Purpose**  | Chains transcription → memory recall scoring                |

### `classifyDementiaRisk`
| Property     | Detail                                                      |
|--------------|-------------------------------------------------------------|
| **Input**    | `speechAnalysis`, `taskPerformance`, optional `additionalContext` |
| **Output**   | `riskLevel: Low\|Medium\|High`, `rationale`, `suggestion`   |
| **Purpose**  | Final aggregation — produces the overall dementia risk score|

---

## 7. Application Routes

| Route                        | Type   | Description                                      |
|------------------------------|--------|--------------------------------------------------|
| `/`                          | Client | Home — participant name & language entry         |
| `/tasks`                     | Client | Task hub listing all 3 cognitive tasks           |
| `/tasks/picture-description` | Client | Picture Description task with audio recording    |
| `/tasks/verbal-fluency`      | Client | Verbal Fluency task with audio recording         |
| `/tasks/memory-recall`       | Client | Memory Recall task with audio recording          |
| `/report`                    | Client | AI report generation & display                   |

> **Guard behaviour**: `/tasks` and `/report` redirect back to `/` if `userName` is not set in context, preventing direct access without onboarding.

---

## 8. State Management

Global assessment state is managed via **React Context** (`AssessmentContext`).

```typescript
interface AssessmentContextType {
  userName: string;           // Participant's name
  language: string;           // BCP-47 language code (e.g. "en-US")
  pictureTaskResult: PictureTaskResult;         // Result of Picture Description task
  verbalFluencyTaskResult: VerbalFluencyTaskResult; // Result of Verbal Fluency task
  memoryRecallTaskResult: MemoryRecallTaskResult;   // Result of Memory Recall task
  resetAssessment: () => void; // Clears all results and navigates to home
}
```

State persists in memory for the duration of the session. `resetAssessment()` clears all task results and returns the user to the home page.

---

## 9. UI & Design System

### Brand Palette (from blueprint)
| Token          | Value       | Usage                             |
|----------------|-------------|-----------------------------------|
| Primary        | `#64B5F6`   | Soft blue — buttons, links, icons |
| Background     | `#E3F2FD`   | Very light blue — page background |
| Accent         | `#957DAD`   | Pale violet — highlights          |

### Typography
- **Body & Headlines**: `PT Sans` — humanist sans-serif for clarity and warmth, suitable for elderly users.

### Component Library
- Built on **shadcn/ui**, which wraps **Radix UI** primitives.
- Components include: `Button`, `Card`, `Input`, `Label`, `Select`, `Accordion`, `Badge`, `Alert`, `Progress`, `Skeleton`, `Tooltip`, `Toast`, `Dialog`, and more.
- All components are located in `src/components/ui/`.

### Design Principles
- Clean, uncluttered layouts for ease of use by elderly participants.
- Clear iconography (Lucide React) for task identification.
- Subtle animations to guide users through task flows (`tailwindcss-animate`).
- Fully responsive — adapts from mobile to desktop (`use-mobile` hook).

---

## 10. Configuration

### `next.config.ts`
- TypeScript and ESLint errors are suppressed during builds (`ignoreBuildErrors: true`) — intended for rapid prototyping.
- Remote image patterns whitelisted: `placehold.co`, `images.unsplash.com`, `picsum.photos`.

### `apphosting.yaml`
- Configures Firebase App Hosting for deployment.

### `components.json`
- Configures the **shadcn/ui** CLI for adding new components.

### `tailwind.config.ts`
- Extends Tailwind with custom design tokens (colours, border radii, fonts, animations).

---

## 11. Getting Started

### Prerequisites
- **Node.js** ≥ 18
- **npm** ≥ 9

### Installation

```bash
# Clone / navigate to the project
cd e:/IOMP

# Install dependencies
npm install
```

### Running the Development Server

```bash
npm run dev
```

The app will be available at **http://localhost:9002** (port configured via `--turbopack -p 9002`).

### Running the Genkit Dev Server (for AI flow testing)

```bash
npm run genkit:dev
```

This starts the Genkit Developer UI, allowing you to test and inspect individual AI flows in isolation.

---

## 12. Environment Variables

Create a `.env` file in the project root (one already exists). The key variable required is:

```env
GOOGLE_API_KEY=your_google_ai_api_key_here
```

This key is used by the `@genkit-ai/googleai` plugin to authenticate with Google's Gemini API.

> ⚠️ **Never commit your `.env` file.** It is already listed in `.gitignore`.

---

## 13. Scripts Reference

| Script              | Command                                          | Description                                      |
|---------------------|--------------------------------------------------|--------------------------------------------------|
| `dev`               | `next dev --turbopack -p 9002`                   | Start development server on port 9002             |
| `genkit:dev`        | `genkit start -- tsx src/ai/dev.ts`              | Start Genkit dev UI (static)                     |
| `genkit:watch`      | `genkit start -- tsx --watch src/ai/dev.ts`      | Start Genkit dev UI with hot-reload               |
| `build`             | `NODE_ENV=production next build`                 | Build production bundle                           |
| `start`             | `next start`                                     | Start production server                          |
| `lint`              | `next lint`                                      | Run ESLint checks                                |
| `typecheck`         | `tsc --noEmit`                                   | Run TypeScript type checking                     |

---

## Appendix — Dataset & Research Context

The project blueprint references training on the following datasets for dementia detection research:

- **DementiaBank** — A shared database of multimedia interactions for the study of communication in dementia.
- **ADReSS Challenge** — Alzheimer's Dementia Recognition through Spontaneous Speech dataset.

While the current implementation uses Gemini's general-purpose language understanding rather than fine-tuned models, these datasets represent the clinical grounding for the prompt engineering and evaluation criteria used in the AI flows.

---

*Documentation generated: May 2026 | CogniCare v0.1.0*
