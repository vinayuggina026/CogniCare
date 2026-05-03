# CogniCare — Project Overview

---

## Abstract

CogniCare is an AI-powered web application designed for early-stage cognitive health screening and dementia risk assessment. It guides participants through a series of clinically-inspired cognitive tasks — Picture Description, Verbal Fluency, and Memory Recall — and uses Google's Gemini large language model (via Firebase Genkit) to transcribe, analyse, and classify the responses. The system produces an actionable risk report (Low / Medium / High) along with personalised recommendations, making early dementia screening accessible without requiring a clinical environment. CogniCare is built to be multilingual, elderly-friendly, and deployable on Firebase App Hosting.

---

## Problem Statement

Dementia and Alzheimer's disease affect over **55 million people worldwide**, yet the majority of cases are detected only in advanced stages — when intervention has limited impact. The barriers to early screening include:

- **Limited access** to neurologists and clinical assessment tools, especially in rural or underserved regions.
- **High cost** of formal neuropsychological evaluations.
- **Language barriers** — most screening tools are available only in English.
- **Stigma and unawareness** — caregivers and patients are often unaware of early warning signs.

CogniCare addresses these challenges by offering a **self-administered, AI-driven screening tool** that can be used at home or in a community health setting, providing an early indicator of cognitive risk and facilitating timely medical referral.

---

## Tech Stack

### Frontend
| Technology | Purpose |
|---|---|
| **Next.js 15** | React framework with App Router and Server Actions |
| **React 18** | Component-based UI library |
| **Tailwind CSS** | Utility-first styling framework |
| **shadcn/ui + Radix UI** | Accessible, pre-built UI components |
| **Lucide React** | Icon library |
| **TypeScript** | Type-safe development |

### Backend
| Technology | Purpose |
|---|---|
| **Firebase Genkit** | AI orchestration framework — defines and runs AI flows |
| **Next.js Server Actions** | Serverless backend logic within the same codebase |
| **Zod** | Schema validation for AI flow inputs/outputs |
| **Firebase App Hosting** | Managed cloud deployment |

### AI Models & Datasets
| Component | Detail |
|---|---|
| **Google Gemini (multimodal)** | Core LLM — handles speech transcription, linguistic analysis, and risk classification |
| **DementiaBank Dataset** | Research dataset of speech recordings from dementia patients — informs prompt design and evaluation criteria |
| **ADReSS Challenge Dataset** | Alzheimer's Dementia Recognition through Spontaneous Speech — used as clinical grounding for cognitive decline indicators |
| **Transcription Model** | Gemini multimodal processes audio data URIs for multilingual speech-to-text |
| **Risk Classifier** | Genkit-defined prompt chain classifies dementia risk as Low / Medium / High |

### Languages Supported
`English (US)` · `Español` · `Français` · `Deutsch` · `हिन्दी`

---

## Business Stakeholders

| Stakeholder | Role | Interest |
|---|---|---|
| **Elderly Participants** | Primary end-user | Receive accessible, non-invasive cognitive screening |
| **Family Caregivers** | Secondary user | Monitor loved one's cognitive health trends |
| **General Practitioners (GPs)** | Healthcare professional | Receive preliminary screening reports for follow-up |
| **Neurologists / Specialists** | Clinical advisor | Use CogniCare reports to prioritise referrals |
| **Hospital / Clinic Administrators** | Institutional buyer | Deploy as a pre-screening tool to reduce clinical load |
| **Public Health Agencies** | Regulator / Funder | Enable large-scale population screening at low cost |
| **Research Institutions** | Data consumer | Aggregate anonymised data for dementia research |
| **Google / Firebase** | Technology provider | Platform and AI model infrastructure |

---

## Use Case Diagram

```mermaid
graph TD
    subgraph Actors
        P["👤 Participant / Patient"]
        C["👥 Caregiver"]
        D["🩺 Doctor / Neurologist"]
    end

    subgraph CogniCare System
        UC1["Enter Participant Details"]
        UC2["Select Language"]
        UC3["Complete Picture Description Task"]
        UC4["Complete Verbal Fluency Task"]
        UC5["Complete Memory Recall Task"]
        UC6["Generate AI Report"]
        UC7["View Risk Classification"]
        UC8["Print / Share Report"]
        UC9["Start New Assessment"]
    end

    P --> UC1
    P --> UC2
    P --> UC3
    P --> UC4
    P --> UC5
    C --> UC1
    C --> UC6
    C --> UC7
    C --> UC8
    D --> UC7
    D --> UC8
    UC6 --> UC7
    UC7 --> UC8
    UC8 --> UC9
```

---

## Sequence Diagram

```mermaid
sequenceDiagram
    actor User as Participant / Caregiver
    participant UI as Next.js Frontend
    participant CTX as Assessment Context
    participant SA as Server Action
    participant GK as Genkit AI Flows
    participant GM as Google Gemini API

    User->>UI: Enter name & select language
    UI->>CTX: Set userName, language

    User->>UI: Start Picture Description Task
    UI->>User: Show stimulus image
    User->>UI: Record verbal description (audio)
    UI->>SA: Send audioDataUri + context
    SA->>GK: transcribeUserSpeech(audioDataUri, langCode)
    GK->>GM: Multimodal prompt with audio
    GM-->>GK: Transcribed text
    GK->>GM: analyzeSpeechForCognitiveDecline(transcription, context)
    GM-->>GK: cognitiveDeclineIndicators + assessment
    GK-->>SA: Analysis result
    SA-->>UI: PictureTaskResult
    UI->>CTX: setPictureTaskResult(result)

    Note over User,GM: Same flow repeated for Verbal Fluency & Memory Recall tasks

    User->>UI: Navigate to Report page
    UI->>SA: generateFullReport(all task analyses)
    SA->>GK: classifyDementiaRisk(speechAnalysis, taskPerformance)
    GK->>GM: Risk classification prompt
    GM-->>GK: riskLevel + rationale + suggestion
    GK-->>SA: ClassifyDementiaRiskOutput
    SA-->>UI: Full Report
    UI->>User: Display Risk Badge, Rationale, Suggestions
    User->>UI: Print Report
```

---

## State Chart Diagram

```mermaid
stateDiagram-v2
    [*] --> Onboarding : App launched

    Onboarding --> Onboarding : Name empty — button disabled
    Onboarding --> TaskHub : Name entered & Start Assessment clicked

    TaskHub --> PictureTask : Start Picture Description
    TaskHub --> VerbalTask : Start Verbal Fluency
    TaskHub --> MemoryTask : Start Memory Recall

    PictureTask --> Recording : Start Recording clicked
    Recording --> Analysing : Stop Recording clicked
    Analysing --> PictureTask : Analysis failed (retry)
    Analysing --> TaskHub : Analysis succeeded — result saved

    VerbalTask --> Recording2 : Start Recording clicked
    Recording2 --> Analysing2 : Stop Recording clicked
    Analysing2 --> VerbalTask : Analysis failed (retry)
    Analysing2 --> TaskHub : Analysis succeeded — result saved

    MemoryTask --> Recording3 : Start Recording clicked
    Recording3 --> Analysing3 : Stop Recording clicked
    Analysing3 --> MemoryTask : Analysis failed (retry)
    Analysing3 --> TaskHub : Analysis succeeded — result saved

    TaskHub --> ReportReady : All 3 tasks completed

    ReportReady --> GeneratingReport : Generate AI Report clicked
    GeneratingReport --> ReportReady : Report generation failed
    GeneratingReport --> ReportDisplayed : Report generated successfully

    ReportDisplayed --> Printed : Print Report clicked
    ReportDisplayed --> Onboarding : Start New Assessment clicked
    Printed --> ReportDisplayed : Return to report

    Onboarding --> [*]
```

---

## Deployment Diagram

```mermaid
graph TB
    subgraph Client["Client (Browser)"]
        B["React App\nNext.js Client Components\nTailwind CSS UI"]
    end

    subgraph Firebase["Firebase App Hosting (Cloud)"]
        subgraph NextServer["Next.js Server"]
            SR["Server-Side Rendering\nApp Router / Layout"]
            SA["Server Actions\ngenerate report, classify risk"]
        end
        subgraph GenkitRuntime["Genkit Runtime"]
            F1["transcribeUserSpeech flow"]
            F2["analyzeSpeech flow"]
            F3["analyzeMemoryRecall flow"]
            F4["classifyDementiaRisk flow"]
        end
    end

    subgraph GoogleCloud["Google Cloud"]
        GMAPI["Google Gemini API\nMultimodal LLM"]
    end

    subgraph DevEnv["Developer Machine"]
        GKDev["Genkit Dev UI\n:4000"]
        NextDev["Next.js Dev Server\n:9002"]
    end

    B -- "HTTPS Requests\nServer Actions" --> NextServer
    SA --> F1
    SA --> F2
    SA --> F3
    SA --> F4
    F1 & F2 & F3 & F4 -- "REST / gRPC" --> GMAPI
    NextServer -- "SSR HTML" --> B
```

---

## Summary

CogniCare demonstrates how modern AI tooling (Genkit + Gemini) can be embedded directly into a web application to solve a real-world healthcare problem. The architecture is lightweight (no separate backend service needed), cost-effective (serverless), and extensible — future iterations can incorporate fine-tuned models trained directly on DementiaBank and ADReSS datasets for improved clinical accuracy.

---

*CogniCare | Overview Document | May 2026*
