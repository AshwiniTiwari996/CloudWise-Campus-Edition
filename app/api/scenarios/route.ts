import { NextRequest,NextResponse } from 'next/server';
import { randomUUID } from 'node:crypto';
import { estimateWorkload } from '@/lib/engine';
import { ensureTable,getSql } from '@/lib/db';
export const dynamic='force-dynamic';
export async function GET(){ try{await ensureTable();const sql=getSql();const rows=await sql`SELECT id,name,created_at FROM scenarios ORDER BY created_at DESC LIMIT 100`;return NextResponse.json({scenarios:rows});}catch(e:any){return NextResponse.json({error:e.message},{status:503});}}
export async function POST(req:NextRequest){try{const {name,workload}=await req.json();if(typeof name!=='string'||!name.trim())return NextResponse.json({error:'Scenario name is required.'},{status:400});const estimate=estimateWorkload(workload);await ensureTable();const id=randomUUID();const sql=getSql();await sql`INSERT INTO scenarios(id,name,workload,estimate) VALUES(${id},${name.trim()},${JSON.stringify(workload)}::jsonb,${JSON.stringify(estimate)}::jsonb)`;return NextResponse.json({id,url:`/scenario/${id}`,name:name.trim(),workload,estimate},{status:201});}catch(e:any){return NextResponse.json({error:e.message},{status:400});}}
