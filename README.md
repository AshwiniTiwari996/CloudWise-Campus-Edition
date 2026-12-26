
# CloudWise — ABES Cloud Hackathon 2026 (Problem 2)

## Project Overview

CloudWise is a cloud decision and cost estimation platform
designed for campus workloads.

It compares cloud service models, estimates simulated monthly
costs, and demonstrates elasticity under changing workloads.

**Problem:** 2 — CloudWise
**Course:** Fundamental Cloud Computing (25VA302)
**Section:** CSE 1
## 2. System parameters
All required values are in `config/system.json`:

- Target utilisation: 70% per instance.
- Minimum instances: 1 at every hour.
- Scale-up delay: 1 hour; an instance requested in hour h serves from hour h+1.
- Month: 30 days / 720 hours.

The fictional ABES Cloud rates are stored in the same config file: IaaS Small ₹4/hr (100 req/s), Medium ₹8/hr (200 req/s), Large ₹16/hr (400 req/s); reserved IaaS 40% off for all 720 hours; PaaS ₹6/hr (150 req/s); SaaS ₹150/user/month; on-premise ₹2,40,000 over 36 months plus ₹3,000/month; storage ₹2/GB-month; data out ₹5/GB.

## 3. Technical architecture

```mermaid
flowchart TD
  U[Student / evaluator browser] --> V[Vercel: Next.js UI]
  V --> A[Next.js serverless API routes]
  A --> E[CloudWise estimation engine]
  A --> N[(Neon PostgreSQL)]
  E --> R[ABES fictional rate card config]
```

- **Frontend:** Next.js / React, deployed on Vercel (PaaS).
- **Backend:** Next.js route handlers / serverless functions on Vercel (PaaS).
- **Database:** Neon PostgreSQL (managed database PaaS); stores saved scenarios.
- **Object storage:** Not required by the problem and not used.
- **Service model:** The deployed application is delivered to users as SaaS; Vercel and Neon are managed PaaS services underneath.
- **Deployment model:** Public cloud hosting. The recommendation engine can recommend Private Cloud when the user marks data as campus-only; this is a simulated recommendation, not an actual private-cloud deployment.
- **Stateless design:** Application state is sent in requests; saved scenarios live in Neon, not process memory or local disk.

## 4. Proof of zero cost
List only the free-tier services actually activated for your submission:

- Vercel Hobby: frontend and serverless API.
- Neon Free: PostgreSQL scenario database.
- GitHub: public source repository.

**Declaration:** No credit/debit card was entered and no paid or pay-as-you-go plan was started. (Keep this statement only if true.)

## 5. Scaling to 800 users
The estimate endpoint is stateless and runs as a serverless function, so independent requests can be handled by additional function instances subject to the free-tier concurrency/usage limits. Neon handles persistent scenario data. At 800 simultaneous users, the first constraints are likely Vercel function concurrency/usage limits and database connection/query capacity; the free tier is not a guaranteed production capacity target. For real deployment, use connection pooling, indexes, caching for repeat estimates, request limits, and a paid/managed scale plan only with explicit approval. For this hackathon, remain on approved free tiers and do not enter a payment card.

## 6. Setup and API

### Run locally
1. Install Node.js 20 or later.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and fill in `DATABASE_URL`, `STUDENT_NAME`, `ROLL_NO`, and `SECTION`.
4. Run `npm run dev`; open `http://localhost:3000`.
5. Run `npm run build` before deployment.

### Environment variable names
`DATABASE_URL`, `STUDENT_NAME`, `ROLL_NO`, `SECTION`, and optional `NEXT_PUBLIC_APP_URL`.

### Endpoints

- GET /api/health — Returns application status, problem number,
  deployment commit and timestamp.
- GET /health — Health check alias.
- POST /api/estimate — Calculates cloud recommendations,
  monthly costs and elasticity.
- GET /api/scenarios — Lists saved scenarios.
- POST /api/scenarios — Saves a new scenario.
- GET /api/scenarios/{id} — Retrieves an individual scenario.
- GET /scenario/{id} — Displays a read-only shared scenario.
Example request:

```json
{
  "name": "College ERP",
  "users": 800,
  "traffic": [8,6,5,4,4,8,18,35,55,70,85,90,82,75,70,65,72,88,95,80,55,35,20,12],
  "storageGb": 100,
  "dataOutGb": 250,
  "needsOsControl": false,
  "dataMustStayOnCampus": false
}
```

## 7. Important links
## Important Links

- Live Demo:
  https://cloud-wise-campus-edition.vercel.app/

- GitHub Repository:
  https://github.com/AshwiniTiwari996/CloudWise-Campus-Edition

- Production Health API:
  https://cloud-wise-campus-edition.vercel.app/api/health

- Demo Video: To be added.
## 8. Declaration
This is my individual work, completed during the hackathon window, and I can explain every part. AI tools used: disclose the tools and what you used them for; do not claim no AI if you used it.
## AI Assistance Disclosure

ChatGPT was used for debugging guidance, troubleshooting,
test planning, documentation refinement and deployment support.

The student reviewed and tested the application.

---

## Before submission — mandatory personal checklist
- Replace student name, roll number and section in the environment variables and README.
- Create your own public GitHub repository and commit from your own account during the 48-hour window.
- Add `DATABASE_URL` in Vercel project environment variables (never commit the secret).
- Deploy and verify both the frontend and `/health`.
- Keep the deployed app live for seven days; do not redeploy after the deadline.
- Record the demo, create an architecture diagram (the Mermaid diagram above can be exported as PNG/PDF), and complete your department Google Form.
- Explain the estimation formulas, rate card, stateless design and 800-user scaling limitations in viva.

## Bonus calculations included
- **Break-even estimate:** estimates the month when cumulative on-premise cost (₹2,40,000 upfront + ₹3,000/month upkeep) becomes lower than cumulative on-demand IaaS cost.
- **Mixed plan:** reserves the base instance count for all 720 hours at 40% off, then adds on-demand instances for hourly peaks. The estimated compute total is shown separately.
- **PDF report:** exports a scenario summary, recommendations, cost breakdown, elasticity metrics and bonus calculations.
