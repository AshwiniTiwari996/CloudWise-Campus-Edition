
import { getSql } from '@/lib/db';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ id: string }>;
};

export default async function SharedScenario({ params }: Props) {
  const { id } = await params;

  let data: any = null;

  try {
    const sql = getSql();

    const rows = await sql`
      SELECT id, name, workload, estimate, created_at
      FROM scenarios
      WHERE id = ${id}
      LIMIT 1
    `;

    data = rows[0] || null;
  } catch {
    data = null;
  }

  return (
    <main className="shell">
      <header className="top">
        <a className="brand" href="/">
          Cloud<span>Wise</span>
        </a>
        <span className="pill">SHARED SCENARIO</span>
      </header>

      {data ? (
        <>
          <section className="hero">
            <h1>{data.name}</h1>
            <p>Read-only saved CloudWise workload and estimate.</p>
          </section>

          <section className="card">
            <h2>Workload</h2>
            <p>
              Users: {data.workload.users} · Storage:{' '}
              {data.workload.storageGb} GB · Data out:{' '}
              {data.workload.dataOutGb} GB
            </p>
            <p>
              OS control: {String(data.workload.needsOsControl)} ·
              Campus-only data:{' '}
              {String(data.workload.dataMustStayOnCampus)}
            </p>
            <p>
              Traffic curve: {data.workload.traffic.join(', ')}
            </p>
          </section>

          <section className="card">
            <h2>Recommendation</h2>
            <h3>
              {data.estimate.recommendation.serviceModel} /{' '}
              {data.estimate.recommendation.deploymentModel} Cloud
            </h3>
            <p>{data.estimate.recommendation.reasons.join(' ')}</p>
          </section>

          <section className="card">
            <h2>Monthly costs</h2>
            <table className="costtable">
              <tbody>
                {Object.entries(data.estimate.costs).map(
                  ([key, value]: [string, any]) => (
                    <tr key={key}>
                      <td>{key}</td>
                      <td>₹{value.total}</td>
                    </tr>
                  )
                )}
              </tbody>
            </table>
          </section>

          <p className="muted">
            Scenario ID: {data.id} · Created:{' '}
            {new Date(data.created_at).toLocaleString()}
          </p>
        </>
      ) : (
        <section className="card">
          <h2>Scenario unavailable</h2>
          <p>
            It may not exist, or the database is not configured.
            Return to the dashboard.
          </p>
          <a className="link" href="/">
            Open CloudWise →
          </a>
        </section>
      )}
    </main>
  );
}
