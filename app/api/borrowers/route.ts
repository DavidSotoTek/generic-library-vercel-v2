import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabaseServer';
import { BorrowerSchema } from '@/lib/validation';

export async function GET() {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from('borrowers').select('*').order('name');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const supabase = await createServerSupabase();
  const body = await req.json();
  const parsed = BorrowerSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const { data: profile } = await supabase.from('profiles').select('role').single();
  if (profile?.role !== 'admin') return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  const { data, error } = await supabase.from('borrowers').insert(parsed.data).select('*').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data, { status: 201 });
}

