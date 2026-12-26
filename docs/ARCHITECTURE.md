# Architecture diagram

```mermaid
flowchart LR
  Browser[Browser / Evaluator] -->|HTTPS| Vercel[ Vercel Hobby - Next.js UI ]
  Vercel -->|POST estimate / GET health| API[Serverless Route Handlers]
  API --> Engine[CloudWise Recommendation + Cost Engine]
  Engine --> Config[config/system.json - fictional ABES rates]
  API -->|SQL over TLS| Neon[(Neon Free PostgreSQL)]
  Neon --> Saved[Saved scenarios / shareable IDs]
```

Export this Mermaid diagram to PNG or PDF for the submission form, and ensure it matches the actual services you deploy.
