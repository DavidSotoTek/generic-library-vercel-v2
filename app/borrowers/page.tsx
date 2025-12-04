import { createServerSupabase } from '@/lib/supabaseServer';
import { redirect } from 'next/navigation';

export default async function BorrowersPage() {
  const supabase = await createServerSupabase();
  const { data: profile } = await supabase.from('profiles').select('role').single();
  if (profile?.role !== 'admin') redirect('/');
  const { data: borrowers, error } = await supabase.from('borrowers').select('*').order('name');
  if (error) return <p>Error: {error.message}</p>;
  return (
    <section className="container">
      <h1>Borrowers</h1>
      <table className="table table-striped">
        <thead>
          <tr>
            <th>Name</th>
            <th>Email</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          {borrowers?.map((m) => (
            <tr key={m.id}>
              <td>{m.name}</td>
              <td>{m.email}</td>
              <td>{m.membership_status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}
