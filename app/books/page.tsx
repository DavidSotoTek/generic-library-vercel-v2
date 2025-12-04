import { createServerSupabase } from '@/lib/supabaseServer';
import dynamic from 'next/dynamic';

const BookForm = dynamic(() => import('@/components/BookForm'), { ssr: false });

export default async function BooksPage() {
  const supabase = await createServerSupabase();
  const [{ data: books, error }, { data: profile }] = await Promise.all([
    supabase.from('books').select('*').order('title'),
    supabase.from('profiles').select('role').single()
  ]);
  if (error) return <p>Error: {error.message}</p>;

  return (
    <section className="container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ margin: 0 }}>Books</h1>
        <a className="btn btn-outline" href="/api/books/export" target="_blank">Export CSV</a>
      </div>
      {profile?.role === 'admin' && <div style={{ marginTop: 16 }}><BookForm /></div>}
      <table className="table table-striped" style={{ marginTop: 16 }}>
        <thead>
          <tr>
            <th>Title</th>
            <th>Author</th>
            <th>ISBN</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {books?.map((b) => (
            <tr key={b.id}>
              <td>{b.title}</td>
              <td>{b.author}</td>
              <td>{b.isbn}</td>
              <td>{b.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
