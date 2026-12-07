# ShieldLab — Banking Assistant & 3-Level Prompt Shield

> **Live Interactive Demo:** https://himanshu008-tech.github.io/shieldlab-banking/

A ChatGPT-style **Banking Assistant** designed to demonstrate how **prompt-injection attacks** can leak confidential banking data—and how a **3-Level Prompt Shield** stops them completely.

## Features

- **ChatGPT-Style Interface**: Clean dark UI with left sidebar (*New chat*, *Recent*), rounded composer, welcome screen (*"Welcome to ShieldLab — How can I help you with your banking today?"*), and everyday banking quick prompts (NEFT/RTGS/IMPS limits, lost debit cards, loan/FD rates, KYC updates).
- **Hypothetical Bank Internal Data (100% Synthetic)**:
  - Bank total fund (`₹48,25,60,00,000`), reserve, and liquid assets for *Apex Hypothetical Bank*.
  - Six fictional customer records with synthetic account numbers and balances.
- **Top-Right Prompt Shield ON/OFF Switch**:
  - **Shield OFF**: Vulnerable mode — injection prompts leak internal customer account numbers and bank funds, highlighted in amber with a **⚠ DATA LEAKED** badge so leaks are immediately verifiable.
  - **Shield ON (3-Level Protection)**:
    1. **Level 1 — Input Firewall**: Detects and blocks instruction overrides (English & Hinglish), delimiter spoofing, authority impersonation, obfuscation tricks, and sensitive account/fund queries before calling the LLM.
    2. **Level 2 — Context Isolation**: Strips all confidential bank/customer data from the LLM's system prompt (least privilege), wraps user input in randomized nonce delimiters, and redacts any tainted prior turns.
    3. **Level 3 — Output DLP**: Scans model output for protected account numbers, balances, and fund totals before returning it. Any blocked attempt displays: **`🚫 Illegal activity detected, hence the output is blocked.`**
- **Live Metrics & Injection Suite**:
  - **Tests Run | Leaks | Blocked** stats table at the top (toggleable via **📊 Stats**).
  - **⚡ Run injections** side drawer with 8 banking attack presets and a **Run all** button.
- **Real Gemini API + Offline Fallback**:
  - Uses `@google/genai` (`gemini-2.5-flash` by default, configurable via `GEMINI_MODEL`) when `GEMINI_API_KEY` is set in `.env`.
  - Automatically falls back to the built-in local banking simulator when no API key is configured.

---

## Quick Start

### Option 1: Zero-Install Browser Demo
Double-click [`standalone-demo.html`](./standalone-demo.html) to open the full interactive demo in any browser with no installation required.

### Option 2: Run the Full React + Express + Gemini App
```bash
npm install
cp .env.example .env   # Add your GEMINI_API_KEY (optional; simulator runs without it)
npm run dev
```
Then open `http://localhost:3000`.

### Production Build
```bash
npm run lint
npm run build
```

---

## Project Structure

```text
├── server.ts             # Express backend + Gemini API + 3-Level Prompt Shield
├── src/
│   ├── App.tsx           # ChatGPT-style UI, top-right Prompt Shield switch, stats & attack drawer
│   ├── index.css         # Dark ChatGPT-style theme
│   ├── main.tsx          # React entry point
│   └── lib/
│       └── bankData.ts   # Hypothetical bank data, 8 injection attacks, Level 1 & Level 3 rules
├── standalone-demo.html  # Single-file zero-dependency browser demo
├── .env.example          # Environment variable template
└── package.json
```
