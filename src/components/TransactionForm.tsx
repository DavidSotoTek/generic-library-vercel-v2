"use client";
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

type Book = { id: string; title: string; author: string; status: string };
type Borrower = { id: string; name: string; email: string };

export default function TransactionForm({ role, borrowerId }: { role: 'admin' | 'user'; borrowerId?: string }) {
  const router = useRouter();
  const [books, setBooks] = useState<Book[]>([]);
  const [borrowers, setBorrowers] = useState<Borrower[]>([]);
  const [bookId, setBookId] = useState('');
  const [loanDays, setLoanDays] = useState(14);
  const [selectedBorrower, setSelectedBorrower] = useState<string | undefined>(borrowerId);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      const booksRes = await fetch('/api/books');
      const booksData = await booksRes.json();
      setBooks((booksData ?? []).filter((b: Book) => b.status === 'available'));
      if (role === 'admin') {
        const borrowersRes = await fetch('/api/borrowers');
        const borrowersData = await borrowersRes.json();
        setBorrowers(borrowersData ?? []);
      }
    }
    load();
  }, [role]);

  async function onCheckout(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const payload = {
      book_id: bookId,
      borrower_id: role === 'admin' ? selectedBorrower : borrowerId,
      loan_days: loanDays
    };
    const res = await fetch('/api/transactions/checkout', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!res.ok) {
      const body = await res.json();
      setError(typeof body.error === 'string' ? body.error : 'Failed to checkout');
    } else {
      setBookId('');
      router.refresh();
    }
  }

  return (
    <div className="card">
      <div className="card__body">
        <h3 style={{ marginTop: 0 }}>New Borrow</h3>
        <form onSubmit={onCheckout}>
          <label>Book</label>
          <select value={bookId} onChange={(e) => setBookId(e.target.value)}>
            <option value="">Select a book</option>
            {books.map((b) => (
              <option key={b.id} value={b.id}>{b.title} — {b.author}</option>
            ))}
          </select>
          {role === 'admin' && (
            <>
              <label>Borrower</label>
              <select value={selectedBorrower} onChange={(e) => setSelectedBorrower(e.target.value)}>
                <option value="">Select borrower</option>
                {borrowers.map((m) => (
                  <option key={m.id} value={m.id}>{m.name} — {m.email}</option>
                ))}
              </select>
            </>
          )}
          <label>Loan Days</label>
          <input type="number" min={1} max={60} value={loanDays} onChange={(e) => setLoanDays(Number(e.target.value))} />
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="btn btn-primary btn-lg" type="submit">Checkout</button>
          </div>
          {error && <p className="text-danger">{error}</p>}
        </form>
      </div>
    </div>
  );
}

