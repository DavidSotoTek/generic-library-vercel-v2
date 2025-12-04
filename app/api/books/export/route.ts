import { NextResponse } from 'next/server';
import { createServerSupabase } from '@/lib/supabaseServer';

export async function GET() {
  const supabase = await createServerSupabase();
  const { data, error } = await supabase.from('books').select('*');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  const header = ['title', 'author', 'isbn', 'publication_date', 'status'];
  const rows = (data ?? []).map((b: any) => [b.title, b.author, b.isbn, b.publication_date, b.status].join(','));
  const csv = [header.join(','), ...rows].join('\n');
  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv',
      'Content-Disposition': 'attachment; filename="books.csv"'
    }
  });
}

