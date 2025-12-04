import { createServerSupabase } from '@/lib/supabaseServer';
import dynamic from 'next/dynamic';
const TransactionForm = dynamic(() => import('@/components/TransactionForm'), { ssr: false });

export default async function TransactionsPage() {
  const supabase = await createServerSupabase();
  const { data: profile } = await supabase.from('profiles').select('role, borrower_id').single();
  const query = supabase
    .from('transactions')
    .select('*, books(title), borrowers(name, email)')
    .order('checkout_date', { ascending: false });
  let txs: any[] | null = null;
  let error: any = null;
  if (profile?.role === 'admin') {
    ({ data: txs, error } = await query);
  } else if (profile?.borrower_id) {
    ({ data: txs, error } = await query.eq('borrower_id', profile.borrower_id));
  } else {
    txs = [];
  }
  if (error) return <p>Error: {error.message}</p>;
  return (
    <section className="container">
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ margin: 0 }}>Transactions</h1>
      </div>
      <div style={{ marginTop: 16 }}>
        <TransactionForm role={profile?.role ?? 'user'} borrowerId={profile?.borrower_id ?? undefined} />
        {profile?.role !== 'admin' && !profile?.borrower_id && (
          <p className="text-danger" style={{ marginTop: 8 }}>No borrower profile linked to your account. Please contact an administrator.</p>
        )}
      </div>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Book</th>
            <th>Borrower</th>
            <th>Checkout</th>
            <th>Due</th>
            <th>Return</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {txs?.map((t) => (
            <tr key={t.id}>
              <td>{t.books?.title}</td>
              <td>{t.borrowers?.name}</td>
              <td>{new Date(t.checkout_date).toLocaleDateString()}</td>
              <td>{new Date(t.due_date).toLocaleDateString()}</td>
              <td>{t.return_date ? new Date(t.return_date).toLocaleDateString() : '-'}</td>
              <td>{t.status}</td>
              <td>
                {['open','overdue'].includes(t.status) && (
                  <form action="/api/transactions/return" method="post">
                    <input type="hidden" name="transaction_id" value={t.id} />
                    <button className="btn btn-outline" type="submit">Return</button>
                  </form>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
