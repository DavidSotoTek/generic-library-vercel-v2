import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabaseServer';

export async function POST() {
  const supabase = await createServerSupabase();
  const today = new Date().toISOString().slice(0, 10);
  const { error } = await supabase.rpc('mark_overdue', { today });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}

