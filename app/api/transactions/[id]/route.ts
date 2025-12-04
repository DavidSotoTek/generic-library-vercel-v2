import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabaseServer';

export async function PUT(req: Request, { params }: { params: { id: string } }) {
  const supabase = await createServerSupabase();
  const body = await req.json();
  const { data, error } = await supabase.from('transactions').update(body).eq('id', params.id).select('*').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

