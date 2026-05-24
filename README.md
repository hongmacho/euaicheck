# EUAICheck — EU AI Act Compliance Checker

> Instantly classify your AI system's risk level under the EU AI Act and get a tailored compliance checklist.

## Features

- **Risk Classification** — AI analyzes your system and assigns one of four EU AI Act risk levels (Unacceptable / High / Limited / Minimal)
- **Compliance Checklist** — Auto-generated checklist of obligations specific to your risk category
- **Recommendations** — Actionable next steps to achieve compliance
- **Assessment History** — All past assessments saved and searchable

## Risk Levels (EU AI Act)

| Level | Description |
|-------|-------------|
| 🔴 Unacceptable | Prohibited systems (social scoring, real-time biometric surveillance) |
| 🟠 High Risk | Critical infrastructure, employment, education, law enforcement |
| 🟡 Limited Risk | Chatbots, deepfakes — transparency obligations apply |
| 🟢 Minimal Risk | Spam filters, recommendation systems — general best practices |

## Tech Stack

| Layer | Technology |
|-------|------------|
| Framework | Next.js (App Router) |
| UI | shadcn/ui + Tailwind CSS |
| Database | SQLite (better-sqlite3) |
| ORM | Drizzle ORM |
| AI | Anthropic Claude Haiku |

## Getting Started

### Prerequisites

- Node.js 18+
- Anthropic API Key

### Installation

```bash
npm install
cp .env.example .env.local
# Set ANTHROPIC_API_KEY in .env.local
```

### Usage

```bash
npm run dev
```

Open `http://localhost:3000`, then:

1. Enter your AI system name, sector, and purpose
2. Describe how it works and who it affects
3. Click **Check Compliance**
4. Review risk level, checklist, and recommendations

## License

MIT
