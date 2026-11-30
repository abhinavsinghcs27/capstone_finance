# FinArtha: Autonomous Personal Wealth Management, Portfolio X-Ray & Predictive FinTech Copilot

[![Python](https://img.shields.io/badge/Python-3.11+-3776AB?style=for-the-badge&logo=python&logoColor=white)](https://python.org)
[![Flask](https://img.shields.io/badge/Flask-3.x-000000?style=for-the-badge&logo=flask&logoColor=white)](https://flask.palletsprojects.com/)
[![React](https://img.shields.io/badge/React-19.2.x-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8.2.x-646CFF?style=for-the-badge&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3.x-38B2AC?style=for-the-badge&logo=tailwind-css&logoColor=white)](https://tailwindcss.com/)
[![SQLAlchemy](https://img.shields.io/badge/SQLite_%2F_Postgres-SQLAlchemy_ORM-003B57?style=for-the-badge&logo=sqlite&logoColor=white)](https://www.sqlalchemy.org/)
[![LLM Inference](https://img.shields.io/badge/Groq-LLM_Powered-F55036?style=for-the-badge&logo=ai&logoColor=white)](https://groq.com/)
[![Unit Tests](https://img.shields.io/badge/Unit_Tests-24%2F24_Passing-10B981?style=for-the-badge&logo=checkmarx&logoColor=white)](backend/tests/)

> **Academic Project Submission Details**  
> **Project ID:** `BT198` | **Program:** B.Tech in Computer Science & Engineering (Semester VII)  
> **Institution:** IILM University | **Academic Year:** 2026–2027  
> **Project Guide:** Mr. Yash Garg  
> **Team Members:** Riya Sharma (`CS-2341760`), Bhavya Kanojia (`CS-23411117`), Ayush Pandey (`CS-23411152`), Abhinav Singh (`CS-2341754`)

---

## 📌 Table of Contents

- [Overview & Problem Statement](#-overview--problem-statement)
- [Key Features & Capabilities](#-key-features--capabilities)
- [System Architecture](#-system-architecture)
- [Mathematical & Algorithmic Formulations](#-mathematical--algorithmic-formulations)
- [Relational Database Schema](#-relational-database-schema)
- [REST API Reference](#-rest-api-reference)
- [Repository Structure](#-repository-structure)
- [Installation & Getting Started](#-installation--getting-started)
- [Running Automated Tests](#-running-automated-tests)
- [Performance Benchmarks](#-performance-benchmarks)
- [Academic Deliverables & Verification](#-academic-deliverables--verification)
- [License](#-license)

---

## 🎯 Overview & Problem Statement

Contemporary personal finance applications suffer from four fundamental deficits:
1. **Passive Tracking vs. Forward Runway Forecasting**: Existing software passively logs historical debits without projecting forward-looking runway, recurring subscription creep, or holistic health diagnostics.
2. **Fragmented Broker & Banking Data**: Retail investors struggle to unify bank statements, mutual fund holdings, and direct equity portfolios (Groww, Upstox, Zerodha) to spot sector over-concentration or fund overlap.
3. **Absence of Anti-Money Laundering (AML) & Fraud Guards**: Retail banking trackers lack regulatory transaction monitoring, exposing users to undetected structuring anomalies and velocity risks.
4. **Complex Indian Tax Regime Navigation**: Post-Finance Act 2024 (Budget 2024–25), taxpayers face intricate mathematical tradeoffs between the revised New Tax Regime (Section 115BAC), Old Regime deductions, and revised STCG/LTCG capital gains rules.

**FinArtha** addresses these challenges by integrating **autonomous 4-pillar financial diagnostics**, **Reserve Bank of India (RBI) AML compliance monitoring**, **broker portfolio ingestion with X-Ray overlap analysis**, a **Voice & NLP Quick Expense Logger**, an **interactive dual-regime + capital gains tax simulator**, a **7-day recurring bill & subscription creep radar**, and **Artha (AI Wealth Copilot)** into a cohesive, dark-mode-ready platform backed by an ORM relational persistence layer.

---

## ✨ Key Features & Capabilities

### 1. 📊 Four-Pillar Financial Health Diagnostic Audit (`/reports`)
- Evaluates individual fiscal standing across four weighted pillars: **Cash Flow Solvency (30%)**, **Emergency Reserve Runway (25%)**, **Debt Service Burden DTI (25%)**, and **Wealth Accumulation Velocity (20%)**.
- Assigns a normalized diagnostic score ($0–100$) and letter grade (`A+` through `D`) with a prescriptive AI strategic action plan.
- Generates a **1-click printable PDF report** with embedded CSS `@media print` rules and automatic print triggering (`?autoprint=1`).

### 2. 📈 Broker Portfolio Sync & Portfolio X-Ray (`/portfolio`)
- **Multi-Broker Portfolio Uploader**: Parses and syncs holdings reports from **Groww**, **Upstox**, **Zerodha**, and generic CSV/XLSX exports directly into the user's `Holding` table and profile totals.
- **Portfolio X-Ray & Overlap Analyzer**: Computes sector allocation (BFSI, IT, FMCG, Energy, Pharma, Auto, etc.), flags single-holding concentration risks ($> 18\%$), detects mutual fund vs. direct equity overlap, estimates projected annual dividend income, and scores portfolio diversification ($0–100$).
- Includes live market feeds (`yfinance`) and an equity screener.

### 3. 🎙️ Voice & Natural Language Quick Expense Logger
- Accessible globally from the Topbar (**Quick Log**) and on `/transactions` (**Voice / Quick Add**).
- Uses the browser **Web Speech API (`SpeechRecognition`)** with live audio feedback and text fallback.
- Automatically parses natural language phrases (e.g., *"Spent 450 rupees on Swiggy dinner last night"* or *"Paid 25000 rent"*) into structured amount, category, transaction type, date, and description for 1-click ledger insertion.

### 4. 🛡️ AML Risk Intelligence & Anomaly Triage (`/security-aml`)
- Implements Reserve Bank of India (RBI) financial compliance heuristics:
  - **Structuring Detection**: Detects deliberate sub-threshold transactions near ₹50,000 (PAN reporting limit) and ₹2,00,000 (STR threshold).
  - **Temporal Velocity Anomaly**: Detects rapid consecutive debits within 120 seconds exceeding ₹20,000.
  - **Modified Z-Score Statistical Outlier Engine**: Identifies non-standard expenditure anomalies using Median Absolute Deviation (MAD).
- Provides an interactive triage interface supporting **Verify**, **Dispute**, and **Dismiss** compliance resolution workflows.

### 5. ⚖️ Indian Income Tax & Capital Gains Simulator — FY 2024-25 (`/tax-simulator`)
- Models statutory Indian tax calculations under the **Finance Act 2024 / Budget 2024–25**:
  - **New Tax Regime (Section 115BAC)**: Enhanced ₹75,000 standard deduction, revised 5% to 30% progressive slabs, and full Section 87A rebate for taxable income up to ₹7,00,000.
  - **Old Tax Regime**: ₹50,000 standard deduction + Chapter VI-A deductions (Section 80C up to ₹1.5L, Section 80D up to ₹75k, Section 24(b) Home Loan Interest up to ₹2L, NPS 80CCD(1B) up to ₹50k, and HRA exemptions).
- **Auto-Sync from Ledger & Portfolio**: Scans user transactions to auto-populate 80C (ELSS/PPF/LIC), 80D (Health Insurance), and HRA rent values.
- **Capital Gains Tax Simulator**: Calculates **STCG** at flat **20%** (Sec 111A) and **LTCG** at **12.5%** above the **₹1,25,000** annual exemption limit (Sec 112A).

### 6. ⏰ AI Subscription Creep Detector & 7-Day Bill Radar (`/dashboard`)
- Heuristically detects active recurring subscriptions and scheduled liabilities (streaming, broadband, SIP mandates, loan EMIs, house rent).
- Generates automated **Subscription Creep** and high-fixed-commitment alerts, calculates annualized digital subscription spend, and provides a full **"View All"** audit modal with direct **Artha** optimization prompts.

### 7. 📑 Live Interactive Ledger, Bank Statement Ingestion & CSV Export (`/transactions`, `/upload-statement`)
- Ingests multi-format bank statements (ICICI, HDFC, SBI) across `.xlsx`, `.pdf`, and `.csv`, normalizing heterogeneous headers into the ledger.
- Real-time multi-facet filtering and **1-Click RFC-4180 CSV Export** with **UTF-8 BOM (`\uFEFF`)** for clean Microsoft Excel rendering of `₹` symbols.

### 8. 🎯 Financial Goals & Compound SIP Simulator (`/goals`)
- Zero-dummy-data initialization for new users; tracks custom life milestones (Retirement, Real Estate, Emergency Corpus, Education) with visual completion bars.
- Interactive **Compound SIP Simulator** projecting annuity growth across customizable return rates and horizons.

### 9. 🤖 Artha — Context-Aware AI Wealth Copilot (`/artha`)
- Powered by **Groq LLM** inference with deterministic rule-based heuristic fallbacks for high availability.
- Available both as a full-screen workspace (`/artha`) and a persistent floating drawer across the app, rendering structured currency chips and tactical callouts via `FormattedAIMessage.jsx`.

### 10. 🔐 Strict Auth Separation, Onboarding & Dark Mode
- Distinct **Sign In** and **Sign Up** workflows across both Email/Password and Google OAuth (`@react-oauth/google`), rejecting unregistered accounts during Sign In and routing new accounts directly to `/profile-setup?onboarding=true` with clean empty state.
- System-wide dark/light theme support across auth screens, collapsible sidebar, topbar, modals, and all dashboard pages.

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    subgraph ClientTier["CLIENT TIER (React 19 + Vite 8 + Tailwind CSS 4)"]
        UI_Dash["Dashboard, Bill Radar & Subscription Audit"]
        UI_Ledger["Ledger, Voice Logger & UTF-8 BOM CSV Export"]
        UI_Port["Portfolio, Broker Uploader & Portfolio X-Ray"]
        UI_Tax["Budget 2024-25 Tax & Capital Gains Simulator"]
        UI_Risk["AML Risk Intelligence Dashboard"]
        UI_Goals["Goals & SIP Scenario Engine"]
        UI_Artha["Artha AI Wealth Copilot (/artha)"]
        UI_Report["4-Pillar Diagnostic Audit & Print Engine"]
    end

    subgraph APITier["APPLICATION GATEWAY & REST SERVICES (Flask 3.x)"]
        API_Auth["/auth (Sign In / Sign Up / Google OAuth2)"]
        API_UserData["/user-data (Profile, Budgets & Holdings)"]
        API_Port["/user-data/portfolio/upload & /xray"]
        API_Txn["/user-data/transactions, /import & /export"]
        API_Risk["/user-data/risk-intelligence & /resolve"]
        API_Tax["/user-data/tax-calculator, /auto-detect & /capital-gains"]
        API_Subs["/user-data/subscriptions"]
        API_Goals["/user-data/goals & /simulate-sip"]
        API_Report["/user-data/report & /report/html"]
    end

    subgraph EngineTier["DOMAIN & ANALYTICAL ENGINES (Python 3.11)"]
        ENG_Parser["Statement & Broker Portfolio Parsers (PDF / XLSX / CSV)"]
        ENG_XRay["Portfolio X-Ray & Sector Overlap Engine"]
        ENG_Health["4-Pillar Financial Health Audit Engine"]
        ENG_AML["AML Rule Engine & Velocity Anomaly Detector"]
        ENG_Tax["Finance Act 2024 Income & Capital Gains Tax Engine"]
        ENG_Radar["Subscription Creep & 7-Day Due Radar"]
        ENG_SIP["Compound Annuity & SIP Projector"]
        ENG_LLM["Artha AI Advisor (Groq LLM + Rule Fallback)"]
        ENG_Market["Market Intelligence Feed (yfinance Live Quote Cache)"]
    end

    subgraph PersistenceTier["PERSISTENCE & STORAGE TIER"]
        DB_SQL["Relational Database (SQLite / PostgreSQL via SQLAlchemy ORM)"]
        DATA_Users["users & financial_profiles tables"]
        DATA_Txns["transactions & holdings tables"]
        DATA_Goals["goals & budgets tables"]
    end

    ClientTier <-->|REST API / JSON / Blob| APITier
    APITier <--> EngineTier
    EngineTier <--> PersistenceTier
    DB_SQL --- DATA_Users
    DB_SQL --- DATA_Txns
    DB_SQL --- DATA_Goals
```

---

## 📐 Mathematical & Algorithmic Formulations

### 1. Four-Pillar Financial Health Scoring Algorithm
The platform quantifies individual fiscal health into a normalized composite score $S \in [0, 100]$:
$$S = \sum_{i=1}^{4} w_i \cdot P_i \quad \text{where} \quad \sum w_i = 1.0$$

- **Pillar 1: Cash Flow Surplus ($w_1 = 0.30$)**
  $$P_1 = \min\left(100, \max\left(0, \frac{\text{Monthly Income} - \text{Total Outflow}}{\text{Monthly Income}} \times 200\right)\right)$$

- **Pillar 2: Emergency Reserve Runway ($w_2 = 0.25$)**
  $$\text{Reserve Months} = \frac{\text{Current Savings} + \text{Emergency Fund}}{\text{Fixed Expenses}}$$
  $$P_2 = \min\left(100, \frac{\text{Reserve Months}}{6.0} \times 100\right)$$

- **Pillar 3: Debt-to-Income Burden ($w_3 = 0.25$)**
  $$\text{DTI} = \frac{\text{Total Debt / Monthly EMI}}{\text{Monthly Income}} \times 100$$
  $$P_3 = \max\left(0, 100 - (\text{DTI} \times 2.0)\right)$$

- **Pillar 4: Wealth Accumulation Velocity ($w_4 = 0.20$)**
  $$\text{Investment Ratio} = \frac{\text{Stocks} + \text{Mutual Funds} + \text{Gold}}{\text{Annual Income}}$$
  $$P_4 = \min\left(100, \text{Investment Ratio} \times 100\right)$$

---

### 2. Anti-Money Laundering (AML) Compliance Heuristics
- **RBI Structuring Window Avoidance Heuristic**:
  $$\text{Structuring Alert} \iff \text{Amount} \in [0.90 \cdot T, T) \quad \text{where} \quad T \in \{₹50,000, ₹2,00,000\}$$
- **Temporal Rapid Velocity Anomaly**:
  $$\text{Velocity Alert} \iff (t_i - t_{i-1} < 120\text{ seconds}) \land (\text{Amount}_i > ₹20,000)$$
- **Modified Z-Score Statistical Outlier Detection**:
  $$M_i = \frac{0.6745 \cdot |x_i - \tilde{x}|}{\text{MAD}} \quad \text{where} \quad \text{MAD} = \text{median}(|x_i - \tilde{x}|)$$
  Any transaction with $M_i > 3.5$ is flagged for administrative review.

---

### 3. Indian Income Tax & Capital Gains Optimization (Finance Act 2024)
- **New Tax Regime (Section 115BAC)**:
  - Standard Deduction: $D_{\text{std}} = ₹75,000$ (Salaried).
  - Taxable Income: $Y_{\text{new}} = \max(0, Y_{\text{gross}} - D_{\text{std}})$.
  - Progressive Slabs:
    $$\text{Tax}_{\text{base}} = \begin{cases} 
      0 & Y \le 300,000 \\
      0.05(Y - 300,000) & 300,000 < Y \le 700,000 \\
      20,000 + 0.10(Y - 700,000) & 700,000 < Y \le 1,000,000 \\
      50,000 + 0.15(Y - 1,000,000) & 1,000,000 < Y \le 1,200,000 \\
      80,000 + 0.20(Y - 1,200,000) & 1,200,000 < Y \le 1,500,000 \\
      140,000 + 0.30(Y - 1,500,000) & Y > 1,500,000 
    \end{cases}$$
  - Section 87A Full Rebate: If $Y_{\text{new}} \le ₹7,00,000$, $\text{Rebate} = \min(\text{Tax}_{\text{base}}, 25000) \implies \text{Tax} = 0$.
  - Cess: $\text{Tax}_{\text{total}} = (\text{Tax}_{\text{base}} - \text{Rebate}) \times 1.04$.
- **Capital Gains (Budget July 2024)**:
  - **STCG (Sec 111A)**: $\text{Tax}_{\text{STCG}} = 0.20 \times \max(0, G_{\text{short}})$
  - **LTCG (Sec 112A)**: $\text{Tax}_{\text{LTCG}} = 0.125 \times \max(0, G_{\text{long}} - ₹1,25,000)$

---

### 4. Future Value of Systematic Monthly Investments (SIP)
$$FV = P \times \frac{\left(1 + \frac{r}{12}\right)^{12 \cdot t} - 1}{\frac{r}{12}} \times \left(1 + \frac{r}{12}\right)$$
Where $P$ is monthly contribution, $r$ is annualized expected return rate, and $t$ is duration in years.

---

## 🗄️ Relational Database Schema

```mermaid
erDiagram
    USERS ||--o| FINANCIAL_PROFILES : "has profile"
    USERS ||--o{ TRANSACTIONS : "owns"
    USERS ||--o{ HOLDINGS : "holds"
    USERS ||--o{ GOALS : "targets"
    USERS ||--o{ BUDGETS : "defines"

    USERS {
        int id PK
        string name
        string email UK
        string password_hash
        string auth_type
        datetime created_at
    }

    FINANCIAL_PROFILES {
        int id PK
        int user_id FK
        string email UK
        int monthly_income
        int fixed_expenses
        int variable_expenses
        int existing_debt
        int current_savings
        int emergency_fund
        int stocks
        int mutual_funds
        int fixed_deposit
        int gold
        string risk_tolerance
        datetime updated_at
    }

    TRANSACTIONS {
        string id PK
        string user_email FK
        string date
        string description
        float amount
        string type
        string category
        string source
        string created_at
    }

    HOLDINGS {
        string id PK
        string user_email FK
        string broker
        string symbol
        string name
        string asset_type
        float quantity
        float avg_price
        float current_price
        float invested_value
        float current_value
        float pnl
    }

    GOALS {
        string id PK
        string user_email FK
        string title
        string category
        float target_amount
        float current_amount
        string target_date
        string created_at
    }

    BUDGETS {
        int id PK
        string user_email FK
        string category
        float monthly_limit
        string created_at
    }
```

---

## 🌐 REST API Reference

| Method | Endpoint | Description | Request Body / Query Params | Status |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Service health check & database diagnostics | None | `200 OK` |
| `POST` | `/auth/signup` | Register a new local user account | `{"name", "email", "password"}` | `201 Created` |
| `POST` | `/auth/login` | Local credential authentication & session creation | `{"email", "password"}` | `200 OK` |
| `POST` | `/auth/google` | Google OAuth2 sign-in / sign-up with mode check | `{"credential", "mode"}` | `200 OK` |
| `GET` | `/user-data` | Retrieves user profile, asset holdings, and evaluation | `?email=user@example.com` | `200 OK` |
| `GET` | `/user-data/portfolio/holdings` | Lists synced broker holdings & summary metrics | `?email=user@example.com` | `200 OK` |
| `POST` | `/user-data/portfolio/upload` | Parses & syncs Groww/Upstox/Zerodha holdings file | `multipart/form-data` | `200 OK` |
| `GET` | `/user-data/portfolio/xray` | Computes sector exposure, overlap & diversification score | `?email=user@example.com` | `200 OK` |
| `GET` | `/user-data/transactions` | Fetches complete user transaction ledger | `?email=user@example.com` | `200 OK` |
| `POST` | `/user-data/transactions/new` | Adds manual or voice-parsed ledger entry | `{"email", "amount", "description", ...}` | `201 Created` |
| `DELETE` | `/user-data/transactions/<id>` | Deletes single transaction entry | `?email=user@example.com` | `200 OK` |
| `GET` | `/user-data/transactions/export` | Downloads RFC-4180 CSV ledger with UTF-8 BOM | `?email=...&type=all&category=all` | `200 OK` |
| `GET` | `/user-data/report` | Generates 4-pillar financial health audit | `?email=user@example.com` | `200 OK` |
| `GET` | `/user-data/report/html` | Printable HTML report with auto-print capability | `?email=...&autoprint=1` | `200 OK` |
| `GET` | `/user-data/risk-intelligence` | Scans ledger for RBI structuring & velocity flags | `?email=user@example.com` | `200 OK` |
| `POST` | `/user-data/risk-intelligence/resolve` | Resolves AML compliance flag (`verified`, `disputed`) | `{"flag_id", "resolution"}` | `200 OK` |
| `GET` | `/user-data/tax-calculator` | Auto-calculates baseline dual-regime comparison | `?email=user@example.com` | `200 OK` |
| `GET` | `/user-data/tax-calculator/auto-detect` | Auto-detects 80C, 80D, HRA & gains from ledger | `?email=user@example.com` | `200 OK` |
| `POST` | `/user-data/tax-calculator/simulate` | Simulates custom tax deductions & regime winner | `{"gross_income", "sec_80c", ...}` | `200 OK` |
| `POST` | `/user-data/tax-calculator/capital-gains` | Computes Budget 2024 STCG (20%) & LTCG (12.5%) | `{"stcg", "ltcg"}` | `200 OK` |
| `GET` | `/user-data/subscriptions` | Detects recurring debits, 7-day bills & creep insights | `?email=user@example.com` | `200 OK` |
| `GET` | `/user-data/goals` | Lists user financial goals and milestone statuses | `?email=user@example.com` | `200 OK` |
| `POST` | `/user-data/goals/simulate-sip` | Simulates compound annuity growth curve | `{"monthly_sip", "target_year", ...}` | `200 OK` |
| `POST` | `/user-data/ai-chat` | Queries Artha AI Wealth Copilot | `{"message", "email"}` | `200 OK` |
| `GET` | `/user-data/db/status` | Returns database table row counts and status | None | `200 OK` |
| `POST` | `/user-data/db/migrate` | Idempotently migrates flat CSV/JSON files into DB | None | `200 OK` |

---

## 📂 Repository Structure

```text
capstone_finance/
├── backend/
│   ├── app.py                        # Flask application factory, CORS, and blueprint registration
│   ├── config.py                     # Environment settings, secret keys, and DB URI
│   ├── extensions.py                 # Flask-CORS and Flask-SQLAlchemy instances
│   ├── requirements.txt              # Python dependency specification
│   ├── seed_demo.py                  # Demo account seeder (demo@finartha.com)
│   ├── wsgi.py                       # Production WSGI entrypoint
│   ├── models/                       # SQLAlchemy Relational Models
│   │   ├── __init__.py               # Model exports
│   │   ├── user.py                   # User account schema
│   │   ├── financial_profile.py      # Profile and demographic schema
│   │   ├── transaction.py            # Transaction ledger schema
│   │   ├── holding.py                # Broker portfolio holdings schema
│   │   ├── goal.py                   # Goal and milestone schema
│   │   └── budget.py                 # Category budget limit schema
│   ├── routes/                       # API Routing Blueprints
│   │   ├── auth.py                   # Authentication and session endpoints
│   │   └── profile.py                # User analytics, portfolio, tax, risk, and report endpoints
│   ├── services/                     # Analytical & Business Logic Engines
│   │   ├── ai_advisor_service.py     # Artha Groq LLM inference + rule-based fallback
│   │   ├── auth_service.py           # Auth & onboarding persistence logic
│   │   ├── budget_service.py         # Budget tracking and adherence
│   │   ├── db_migration_service.py   # Automated CSV-to-SQLAlchemy migration pipeline
│   │   ├── goals_service.py          # Milestone tracking & compound SIP annuity calculations
│   │   ├── market_data_service.py    # Live stock and index feeds (yfinance)
│   │   ├── portfolio_parser.py       # Groww / Upstox / Zerodha portfolio parser
│   │   ├── portfolio_service.py      # Holdings sync & aggregation service
│   │   ├── portfolio_xray_service.py # Sector allocation, concentration & overlap engine
│   │   ├── profile_service.py        # User financial profile services
│   │   ├── report_service.py         # 4-Pillar health scoring & printable HTML generator
│   │   ├── risk_service.py           # AML structuring & velocity anomaly heuristics
│   │   ├── statement_parser.py       # Multi-format bank statement parser (PDF, XLSX, CSV)
│   │   ├── stock_recommender.py      # Risk-aligned equity screening
│   │   ├── subscription_service.py   # Recurring bill detector, creep insights & 7-day radar
│   │   ├── tax_service.py            # Finance Act 2024 Income & Capital Gains Tax engine
│   │   └── transaction_service.py    # Ledger operations & RFC-4180 CSV export
│   └── tests/                        # Automated Test Suites (24 tests)
│       ├── test_portfolio_service.py # Broker portfolio parser & sync unit tests
│       ├── test_risk_service.py      # AML and risk intelligence unit tests
│       ├── test_services.py          # Core service unit tests
│       ├── test_statement_parser.py  # Bank statement ingestion unit tests
│       └── test_transaction_service.py # Ledger & CSV export unit tests
├── frontend/
│   ├── package.json                  # Node.js dependencies and build scripts
│   ├── vite.config.js                # Vite 8 build and plugin configuration
│   ├── src/
│   │   ├── App.jsx                   # Root React component
│   │   ├── main.jsx                  # Application DOM entrypoint
│   │   ├── index.css                 # Tailwind CSS v4 directives & dark mode rules
│   │   ├── components/               # Reusable UI Components
│   │   │   ├── common/
│   │   │   │   ├── AIChatModal.jsx               # Floating Artha drawer
│   │   │   │   ├── BrandLogo.jsx                 # FinArtha SVG logo component
│   │   │   │   ├── FinancialHealthReportModal.jsx# Diagnostic modal
│   │   │   │   ├── FormattedAIMessage.jsx        # Rich Markdown financial badges
│   │   │   │   ├── QuickExpenseLogger.jsx        # Voice & NLP transaction logger
│   │   │   │   ├── footer.jsx                    # Application footer
│   │   │   │   ├── sidebar.jsx                   # Collapsible institutional navigation
│   │   │   │   └── topbar.jsx                    # Theme toggle, Quick Log & profile menu
│   │   │   ├── portfolio/
│   │   │   │   └── PortfolioUploadModal.jsx      # Broker holdings uploader modal
│   │   │   └── upload/                           # Statement upload preview & dropzone
│   │   ├── context/
│   │   │   └── SidebarContext.jsx    # Sidebar collapse state provider
│   │   ├── layouts/
│   │   │   ├── AuthLayout.jsx        # Split-screen authentication shell
│   │   │   └── DashboardLayout.jsx   # Topbar, responsive shell, and sidebar frame
│   │   ├── pages/                    # Full Page Views
│   │   │   ├── auth/                 # Login, Signup, Forgot Password & authService
│   │   │   ├── dashboard/            # Core Feature Workstations
│   │   │   │   ├── AICopilot.jsx        # Dedicated full-screen Artha Copilot
│   │   │   │   ├── Budget.jsx           # Category spending budget manager
│   │   │   │   ├── Dashboard.jsx        # Executive telemetry, bill radar & creep modal
│   │   │   │   ├── Goals.jsx            # Milestones & compound SIP growth projector
│   │   │   │   ├── Portfolio.jsx        # Holdings, Broker Sync, Screener & Portfolio X-Ray
│   │   │   │   ├── ProfileSetup.jsx     # Financial onboarding wizard
│   │   │   │   ├── Reports.jsx          # 4-Pillar health audit & printable PDF view
│   │   │   │   ├── RiskIntelligence.jsx # AML compliance triage dashboard
│   │   │   │   ├── TaxSimulator.jsx     # Budget 2024 Tax & Capital Gains Simulator
│   │   │   │   └── Transactions.jsx     # Interactive ledger, Voice Add & CSV export
│   │   │   └── upload/
│   │   │       └── UploadStatement.jsx  # Bank statement upload wizard
│   │   ├── routes/
│   │   │   └── AppRouter.jsx         # Top-level client routing & compatibility aliases
│   │   └── services/
│   │       └── api.js                # Pre-configured Axios REST client
├── CAPSTONE_TECHNICAL_SUBMISSION_REPORT.md      # Official Capstone Technical Report
├── CAPSTONE_TECHNICAL_SUBMISSION_REPORT_BT198.pdf # Compiled submission-ready PDF
└── README.md                         # Project documentation
```

---

## 🚀 Installation & Getting Started

### Prerequisites
- **Python**: Version `3.11.x` or higher
- **Node.js**: Version `20.x` or higher (`npm` included)
- **Git**: Version `2.x`

### 1. Clone the Repository
```bash
git clone https://github.com/abhinavsinghcs27/capstone_finance.git
cd capstone_finance
```

### 2. Backend Setup
```bash
# Navigate to backend directory
cd backend

# Create and activate a Python virtual environment
python -m venv venv
# On Windows:
venv\Scripts\activate
# On macOS / Linux:
source venv/bin/activate

# Install required dependencies
pip install -r requirements.txt

# (Optional) Configure environment variables in .env:
# GROQ_API_KEY=your_groq_api_key_here
# GOOGLE_CLIENT_ID=your_google_oauth_client_id

# Start the Flask API server
python app.py
```
*The backend API initializes the SQLite database (`data/financeai.db`), runs migrations, and listens on `http://127.0.0.1:5000`.*

### 3. Frontend Setup
In a new terminal window:
```bash
# Navigate to frontend directory
cd frontend

# Install Node dependencies
npm install

# Start the Vite development server
npm run dev
```
*The React client will launch at `http://localhost:5173`.*

---

## 🧪 Running Automated Tests

The backend test suite verifies services, broker portfolio parsing, mathematical formulas, AML heuristics, and database integrity:

```bash
# From the project root:
python -m unittest discover backend/tests
```

**Test Execution Output:**
```text
Ran 24 tests in 2.303s
OK
```

### Frontend Production Build Verification
To ensure all React modules, Tailwind v4 styles, and bundle boundaries compile cleanly:
```bash
npm run build --prefix frontend
```
*Output: 2,336 modules transformed, minified production chunk bundled in ~1.40 seconds.*

---

## ⚡ Performance Benchmarks

| Performance Metric | Observed Measurement | Benchmark Target | Test Conditions |
| :--- | :--- | :--- | :--- |
| **Tax Simulation Engine Latency** | **$1.8\text{ ms}$** | $< 10.0\text{ ms}$ | 1,000 request iterations on Python 3.11 |
| **AML Risk Analysis Execution** | **$8.4\text{ ms}$** | $< 50.0\text{ ms}$ | Full scan over 1,000 transaction entries |
| **Financial Audit Generation** | **$24.2\text{ ms}$** | $< 100.0\text{ ms}$ | 4-Pillar calculation + HTML report build |
| **CSV Export Throughput** | **$4.1\text{ ms}$** | $< 50.0\text{ ms}$ | 500 rows with UTF-8 BOM injection |
| **Frontend Production Build** | **$1.40\text{ s}$** | $< 5.0\text{ s}$ | Vite 8.2.1 compilation of 2,336 modules |
| **Client Bundle Size (Gzipped)** | **$205.76\text{ kB}$** | $< 250.0\text{ kB}$ | Production minification with Rolldown |
| **Unit Test Suite Execution** | **$2.303\text{ s}$** | $< 5.0\text{ s}$ | 24 unit tests across 5 test suites |
| **Rule-Based Fallback Latency** | **$0.9\text{ ms}$** | $< 5.0\text{ ms}$ | Instant failover upon LLM network timeout |

---

## 🎓 Academic Deliverables & Verification

- **Evaluation Phases Covered**: **Mid-Term Progress (20 Marks)** and **Phase III Implementation (20 Marks)**.
- **Official Technical Report**: [`CAPSTONE_TECHNICAL_SUBMISSION_REPORT.md`](CAPSTONE_TECHNICAL_SUBMISSION_REPORT.md)
- **Submission-Ready PDF**: [`CAPSTONE_TECHNICAL_SUBMISSION_REPORT_BT198.pdf`](CAPSTONE_TECHNICAL_SUBMISSION_REPORT_BT198.pdf) *(3 pages, two-pass `NumberedCanvas` pagination, institutional typography, and complete test matrices)*.

---

## 📄 License

This project is developed as part of the **B.Tech Computer Science and Engineering Capstone Program at IILM University** (Academic Year 2026–2027). Distributed under the [MIT License](LICENSE).
