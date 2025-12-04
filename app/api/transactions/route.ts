import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabaseServer';
import { TransactionSchema } from '@/lib/validation';

export async function GET() {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase
    .from('transactions')
    .select('*, books(title, author), borrowers(name, email)')
    .order('checkout_date', { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const supabase = await createServerSupabase();
  const body = await req.json();
  const parsed = TransactionSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const checkout = parsed.data;
  const { data, error } = await supabase.from('transactions').insert(checkout).select('*').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await supabase.from('books').update({ status: 'borrowed' }).eq('id', checkout.book_id);
  return NextResponse.json(data, { status: 201 });
}

