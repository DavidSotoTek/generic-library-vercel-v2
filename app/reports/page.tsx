import { createServerSupabase } from '@/lib/supabaseServer';
import dynamic from 'next/dynamic';
const ReportsCharts = dynamic(() => import('@/components/ReportsCharts'), { ssr: false });
import { redirect } from 'next/navigation';

export default async function ReportsPage() {
  const supabase = await createServerSupabase();
  const { data: profile } = await supabase.from('profiles').select('role').single();
  if (profile?.role !== 'admin') redirect('/');
  const [{ data: allBooks }, { data: borrowed }, { data: overdue }, { data: logs }] = await Promise.all([
    supabase.from('books').select('*').order('title'),
    supabase
      .from('transactions')
      .select('*, books(title, author), borrowers(name, email)')
      .eq('status', 'open'),
    supabase
      .from('transactions')
      .select('*, books(title, author), borrowers(name, email)')
      .eq('status', 'overdue'),
    supabase
      .from('transactions')
      .select('*, books(title, author), borrowers(name, email)')
      .order('checkout_date', { ascending: false })
      .limit(100)
  ]);

  const statusCounts = {
    available: (allBooks ?? []).filter((b: any) => b.status === 'available').length,
    borrowed: (allBooks ?? []).filter((b: any) => b.status === 'borrowed').length,
    overdue: (overdue ?? []).length
  };

  const byMonth = new Map<string, number>();
  for (const t of logs ?? []) {
    const d = new Date(t.checkout_date);
    const key = `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`;
    byMonth.set(key, (byMonth.get(key) ?? 0) + 1);
  }
  const months = Array.from(byMonth.entries()).sort((a,b) => a[0] < b[0] ? -1 : 1).slice(-12);
  const monthly = months.map(([label, value]) => ({ label, value }));

  return (
    <section className="container">
      <h1>Reports</h1>
      <div className="card" style={{ marginTop: 12 }}>
        <div className="card__body">
          <h2 style={{ marginTop: 0 }}>Inventory</h2>
          <p>Total books: {allBooks?.length ?? 0}</p>
        </div>
      </div>
      <div style={{ display: 'grid', gap: 16, gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', marginTop: 16 }}>
        <div className="card">
          <div className="card__body">
            <h2 style={{ marginTop: 0 }}>Borrowed Books</h2>
            <ul>
              {borrowed?.map((t) => (
                <li key={t.id}>
                  <span className="badge badge-success">Borrowed</span>
                  {' '}{t.books?.title} — {t.borrowers?.name} — Due {new Date(t.due_date).toLocaleDateString()}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="card">
          <div className="card__body">
            <h2 style={{ marginTop: 0 }}>Overdue Books</h2>
            <ul>
              {overdue?.map((t) => (
                <li key={t.id}>
                  <span className="badge badge-danger">Overdue</span>
                  {' '}{t.books?.title} — {t.borrowers?.name} — Due {new Date(t.due_date).toLocaleDateString()}
                </li>
              ))}
            </ul>
          </div>
        </div>
        <div className="card" style={{ gridColumn: '1/-1' }}>
          <div className="card__body">
            <h2 style={{ marginTop: 0 }}>Transaction Logs</h2>
            <ul>
              {logs?.map((t) => (
                <li key={t.id}>
                  {new Date(t.checkout_date).toLocaleDateString()} — {t.books?.title} — {t.borrowers?.name} — {t.status}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      <div style={{ marginTop: 16 }}>
        <ReportsCharts statusCounts={statusCounts} monthly={monthly} />
      </div>
    </section>
  );
}
