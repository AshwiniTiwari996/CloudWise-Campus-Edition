import { NextResponse } from 'next/server';
export const dynamic='force-dynamic';
export async function GET(){
  let commit=process.env.VERCEL_GIT_COMMIT_SHA?.slice(0,7) || process.env.GIT_COMMIT_SHA?.slice(0,7) || 'set-at-deploy';
  return NextResponse.json({status:'ok',app:'CloudWise',roll_no:process.env.ROLL_NO||'SET_ROLL_NO',problem:2,commit, timestamp:new Date().toISOString()});
}
