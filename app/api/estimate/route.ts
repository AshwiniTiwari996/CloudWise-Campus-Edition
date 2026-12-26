import { NextRequest,NextResponse } from 'next/server';
import { estimateWorkload } from '@/lib/engine';
export async function POST(req:NextRequest){ try { const body=await req.json(); const result=estimateWorkload(body); return NextResponse.json({ok:true,workload:body,...result}); } catch(e:any){ return NextResponse.json({ok:false,error:e?.message||'Invalid workload.'},{status:400}); } }
