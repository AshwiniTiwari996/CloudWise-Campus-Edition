# Deployment checklist (Vercel + Neon)

1. Create a Neon project using its Free plan; do not enter a payment card. Copy the pooled connection string.
2. Create a public GitHub repository in your own account and push this project. Make regular commits during the official 48-hour window.
3. Import the repository into Vercel and choose the Hobby plan. Do not upgrade.
4. In Vercel → Project → Settings → Environment Variables, add `DATABASE_URL`, `ROLL_NO`, `STUDENT_NAME`, `SECTION`, and `NEXT_PUBLIC_APP_URL` (your final Vercel URL). Add them for Production and Preview as needed.
5. Deploy. Open `/health` and verify JSON includes `status: "ok"`, your roll number, `problem: 2`, and a commit value.
6. Open the dashboard, calculate an estimate, save a scenario, and open its `/scenario/{id}` share link. Check that it remains after a redeploy/restart.
7. Do not commit `.env.local`; `.gitignore` excludes it. `.env.example` contains names/placeholders only.
8. Keep the deployment live for seven days after deadline. Do not redeploy after the deadline; ensure the health-route commit is before it.

If a platform asks for a card or paid upgrade, stop and switch to another approved free option. Never use a paid or pay-as-you-go plan.
