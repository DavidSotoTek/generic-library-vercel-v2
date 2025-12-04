import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabaseServer';
import { calculateDueDate } from '@/lib/dates';

export async function POST(req: Request) {
  const supabase = await createServerSupabase();
  const { book_id, borrower_id, loan_days = 14, checkout_date } = await req.json();
  const checkout = new Date(checkout_date ?? new Date());
  const due = calculateDueDate(checkout, loan_days);
  const payload = {
    book_id,
    borrower_id,
    checkout_date: checkout.toISOString().slice(0, 10),
    due_date: due.toISOString().slice(0, 10),
    status: 'open'
  };
  const { data, error } = await supabase.from('transactions').insert(payload).select('*').single();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  await supabase.from('books').update({ status: 'borrowed' }).eq('id', book_id);
  return NextResponse.json(data, { status: 201 });
}

