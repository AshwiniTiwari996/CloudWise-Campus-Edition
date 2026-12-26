import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  const rollNo = process.env.ROLL_NO?.trim();

  const commit =
    process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ||
    process.env.GIT_COMMIT_SHA?.slice(0, 7) ||
    null;

  if (!rollNo) {
    return NextResponse.json(
      { error: 'ROLL_NO is not configured' },
      { status: 500 }
    );
  }

  return NextResponse.json({
    roll_no: rollNo,
    problem: 2,
    commit,
    status: 'ok',
    app: 'CloudWise',
    timestamp: new Date().toISOString(),
  });
}