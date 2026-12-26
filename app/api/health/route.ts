
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const commit =
    process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ||
    process.env.GIT_COMMIT_SHA?.slice(0, 7) ||
    null;

  return NextResponse.json({
    status: 'ok',
    app: 'CloudWise',
    problem: 2,
    commit,
    timestamp: new Date().toISOString(),
  });
}
