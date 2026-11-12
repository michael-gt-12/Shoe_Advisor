# Smart Shoe Advisor

**Smart Shoe Advisor** is an AI-powered decision-support web application that helps users discover suitable shoes and evaluate specific pairs before purchasing. The platform analyzes photographic evidence, label OCR, and product details to deliver transparent, evidence-based quality assessments, price-to-value guidance, and authenticity indicators in Ethiopian Birr (ETB).

---

## 🌟 Key Capabilities & Features

### 1. Conversational Shoe Discovery (Web Design Page 4)
- **Interactive Multi-turn Consultation:** Describes user purpose, budget, comfort needs, foot width, and arch type.
- **Context Tracking:** Remembers stated constraints and preferences without repeatedly asking.
- **Explainable Recommendations:** Provides shoe models with explicit trade-offs, cushioning details, and price badges (`AI estimate` vs `Sourced`).
- **One-click Favorites:** Save recommendations to persistent favorites.

### 2. Multi-Angle Shoe Evaluation (Web Design Page 5 & 6)
- **6-Angle Photo Intake:** Drag-and-drop slots for *Side view*, *Sole*, *Label/tag*, *Heel*, *Top*, and *Box*.
- **Multimodal AI & OCR:** Inspects stitching lines, glue residue, logo positioning, and label typography.
- **Deterministic Weighted Scoring (SRS FR-070 & Section 8.4):**
  - **Build Quality:** (30% weight)
  - **Durability Indicators:** (25% weight)
  - **Comfort Suitability:** (25% weight)
  - **Price-to-Value:** (20% weight)
  - **Inner Sole Materials:** (Withheld as *Not scored* if insole photo is missing)
- **Authenticity Signals (FR-059 & FR-060):**
  - Assessed separately from quality score (`Likely authentic`, `Suspicious`, `Insufficient evidence`).
  - Clear itemized evidence (*Supports* vs *Raises concerns*).
  - Explicit disclaimer: *"Photos alone cannot prove a shoe is real or fake. Treat this as a signal, not a verdict."*
- **Local Ethiopian Market Pricing:** Sourced retail and market reference ranges in Ethiopian Birr (ETB).

### 3. Account, History & Data Privacy (Web Design Pages 7 & 8)
- **Progressive Fit Profile:** Shoe size, foot width (Narrow, Regular, Wide), arch type (Low, Medium, High), and activity filters.
- **User-Controlled Immediate Deletion (FR-084, FR-085, UC-06):** Delete individual consultations or wipe all consultation and uploaded photo data permanently.
- **Shoe Model Submissions:** Users can submit missing shoe models to the admin review queue.

### 4. Administrator Console (Web Design Pages 10 & 11)
- **System Dashboard:** Registered users, daily consultations, AI quota monitoring, error rates, 30-day AI trend chart, and system health status (Gemini, Cloudinary, PostgreSQL).
- **Model Queue Workflow:** Review user submissions, inspect details, add decision notes, and `Approve` (adds to verified catalog) or `Reject`.
- **Audit Logging (FR-103):** Immutable audit trail recording administrative actions.
- **Feedback & User Management:** Monitor Helpful/Not helpful signals and user verification statuses.

---

## 🗄️ Database & Supabase Deployment

The application features full **PostgreSQL** support designed for **Supabase**:

### 1. Supabase Schema
The complete schema and seed script is provided in [`web/supabase/schema.sql`](file:///c:/Users/Michael/Documents/Projects/shoe%20Advisor/web/supabase/schema.sql). You can open your Supabase project dashboard, navigate to the **SQL Editor**, paste the script, and click **Run**.

### 2. Environment Configuration
Add your Supabase database connection string to `web/.env.local` (or in Vercel project environment variables):

```env
# Supabase PostgreSQL Connection String (Transaction Pooler or Direct)
DATABASE_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"

# Optional Google Gemini API key
GEMINI_API_KEY=""
```

*(Note: When `DATABASE_URL` is configured, the application queries Supabase PostgreSQL directly over SSL. If `DATABASE_URL` is omitted during local development, the app seamlessly runs using the embedded local SQLite database so offline testing always works.)*

---

## 🏗️ Architecture & Technology Stack

The project is structured as a **modular monolith** built for high maintainability, future React Native mobile reusability, and direct Vercel deployment:

```
shoe Advisor/
├── Smart_Shoe_Advisor_SRS_v0.2.docx    # Baseline Software Requirements Specification
├── Web design.pdf                      # Web application UI/UX designs (11 screens)
├── Mobile app design.pdf               # Mobile application UI/UX designs (ready for mobile phase)
├── package.json                        # Monorepo root command orchestrator
└── web/                                # Full-stack Next.js application
    ├── supabase/
    │   └── schema.sql                  # PostgreSQL Supabase schema & initial seed
    ├── src/
    │   ├── app/                        # Next.js App Router (pages & API route handlers)
    │   │   ├── (auth)                  # Auth & registration pages (Page 1)
    │   │   ├── onboarding/             # Fit profile setup (Page 2)
    │   │   ├── consultation/[id]/      # Discovery consultation chat (Page 4)
    │   │   ├── evaluate/               # 6-angle photo intake (Page 5)
    │   │   ├── evaluation/[id]/        # Evaluation result gauge & breakdown (Page 6)
    │   │   ├── history/                # Consultation & favorites history (Page 7)
    │   │   ├── account/                # Profile, submission & privacy wipe (Page 8)
    │   │   ├── signed-out/             # Signed out screen (Page 9)
    │   │   ├── admin/                  # Admin console, dashboard & queue (Pages 10 & 11)
    │   │   └── api/                    # Reusable REST APIs for web & mobile
    │   ├── components/                 # UI components, sidebars, logos, and layouts
    │   ├── context/                    # React Context state management
    │   ├── lib/
    │   │   ├── db/
    │   │   │   ├── index.ts            # Unified Database selector (PostgreSQL / SQLite)
    │   │   │   ├── postgres.ts         # PostgreSQL Supabase client & pooler
    │   │   │   └── database.ts         # Local SQLite engine
    │   │   ├── services/
    │   │   │   ├── ai-service.ts       # Multimodal AI analysis & discovery
    │   │   │   └── evaluation-service.ts # Deterministic weighted evaluation engine
    │   │   └── types.ts                # TypeScript domain models
    ├── test-scoring.mjs                # Unit tests for scoring & authenticity
    └── test-api-e2e.mjs                # Full integration & acceptance test suite
```

---

## 🚀 Getting Started

### Prerequisites
- **Node.js**: v18 or higher (v24 supported)
- **npm**: v9 or higher

### Running the Web Application

From the root directory:

```bash
# Start the Next.js development server
npm run dev

# Or from the web directory
cd web
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Running Automated Tests

Run unit tests and end-to-end integration tests:

```bash
# From root directory
npm test

# Or from web directory
cd web
npm test
```

### Production Build

```bash
npm run build
```
