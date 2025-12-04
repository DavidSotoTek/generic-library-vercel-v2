import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabaseServer';

export async function POST(req: Request) {
  const supabase = await createServerSupabase();
  let transaction_id: string | undefined;
  const ct = req.headers.get('content-type') || '';
  if (ct.includes('application/json')) {
    const body = await req.json();
    transaction_id = body.transaction_id;
  } else {
    const form = await req.formData();
    transaction_id = String(form.get('transaction_id') || '');
  }
  if (!transaction_id) return NextResponse.json({ error: 'Missing transaction_id' }, { status: 400 });
  const now = new Date().toISOString();
  const { data: tx, error } = await supabase
    .from('transactions')
    .update({ return_date: now, status: 'returned' })
    .eq('id', transaction_id)
    .select('*')
    .single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await supabase.from('books').update({ status: 'available' }).eq('id', tx.book_id);
  return NextResponse.json(tx);
}
