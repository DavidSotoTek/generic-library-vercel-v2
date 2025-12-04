// export default function Page() {
//   return (
//     <section>
//       <h1>Library Dashboard</h1>
//       <p>Welcome. Use the navigation to manage the library.</p>
//     </section>
//   );
// }

import { createServerSupabase } from '@/lib/supabaseServer';
import Link from 'next/link';

export default async function Dashboard() {
  const supabase = await createServerSupabase();

  // 1. Get the Auth User
  const { data: { user } } = await supabase.auth.getUser();

  // 2. Get the Profile (This is where 'admin' role lives)
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', user?.id)
    .single();

  // 3. Get Books (Test if RLS allows reading)
  const { data: books, error: booksError } = await supabase
    .from('books')
    .select('*')
    .limit(5);

  const isAdmin = profile?.role === 'admin';

  return (
    <div style={{ padding: 20 }}>
      <h1>Debug Dashboard</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <div style={{ border: '1px solid #ccc', padding: 10 }}>
          <h3>👤 User Status</h3>
          <p><strong>Auth ID:</strong> {user?.id}</p>
          <p><strong>Auth Email:</strong> {user?.email}</p>
          <p><strong>Profile Role:</strong> {profile?.role || 'No Profile Found'}</p>
          <p><strong>Is Admin?</strong> {isAdmin ? '✅ YES' : '❌ NO'}</p>
          {profileError && <p style={{color:'red'}}>Profile Error: {profileError.message}</p>}
        </div>

        <div style={{ border: '1px solid #ccc', padding: 10 }}>
          <h3>📚 Data Check</h3>
          <p><strong>Books Found:</strong> {books?.length || 0}</p>
          {booksError && <p style={{color:'red'}}>Books Error: {booksError.message}</p>}
          <pre style={{ background: '#f4f4f4', padding: 5, fontSize: 12 }}>
            {JSON.stringify(books, null, 2)}
          </pre>
        </div>
      </div>

      <div style={{ marginTop: 20, padding: 20, background: isAdmin ? '#e6fffa' : '#fff5f5' }}>
        <h3>Admin Actions</h3>
        {isAdmin ? (
          <button style={{ padding: '10px 20px', background: 'green', color: 'white', border: 'none' }}>
            + Add Book (I can see this because I am Admin)
          </button>
        ) : (
          <p><em>You are not an admin, so buttons are hidden.</em></p>
        )}
      </div>
    </div>
  );
}