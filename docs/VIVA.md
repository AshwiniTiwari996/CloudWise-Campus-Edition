# Viva preparation — explain in your own words

1. **What does CloudWise do?** It takes workload requirements and recommends a cloud service/deployment model, compares simulated monthly costs, and demonstrates elastic scaling.
2. **IaaS vs PaaS vs SaaS:** IaaS provides virtualised compute/network/storage control; PaaS provides a managed application platform; SaaS provides a finished application to end users.
3. **Public vs private cloud:** Public cloud resources are offered by a provider; private cloud is dedicated to one organisation. The app's campus-only data input selects a private-cloud recommendation, not a real private deployment.
4. **Measured service / pay-as-you-go:** Resource use is measured and costs are estimated from usage and the fictional rate card.
5. **Instance formula:** `ceil(requestsPerSecond / (capacityPerInstance * 0.70))`, with a minimum of one instance.
6. **Scale-up delay:** A new instance requested during hour h is available from hour h+1; if needed capacity is greater than available capacity, that hour is recorded as a breach.
7. **Statelessness:** API requests do not depend on server memory or local disk; saved scenarios are persisted in Neon.
8. **800 concurrent users:** Serverless functions can scale horizontally within platform limits. Free-tier concurrency and database capacity can become bottlenecks; connection pooling, indexes and caching help. Do not promise unlimited capacity.
9. **Why Neon + Vercel?** Both are listed as approved free options in the supplied problem PDF; Next.js can host the UI and serverless route handlers together.
10. **Cost breakdown:** Compute, storage and data transfer are shown separately; all figures are fictional and no real charge occurs.

Be ready to open any source file and explain it. Never memorise claims you cannot demonstrate.
