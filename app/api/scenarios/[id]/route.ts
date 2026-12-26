
import { NextResponse } from 'next/server';
import { ensureTable, getSql } from '@/lib/db';

export const dynamic = 'force-dynamic';

export async function GET(
  _req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await ensureTable();

    const sql = getSql();

    const rows = await sql`
      SELECT id, name, workload, estimate, created_at
      FROM scenarios
      WHERE id = ${id}
      LIMIT 1
    `;

    if (!rows.length) {
      return NextResponse.json(
        { error: 'Scenario not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json(rows[0]);
  } catch (error: unknown) {
    const message = error instanceof Error
      ? error.message
      : 'Unable to retrieve scenario.';

    return NextResponse.json(
      { error: message },
      { status: 503 }
    );
  }
}
