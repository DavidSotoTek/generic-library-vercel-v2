"use client";
import { useState } from 'react';

export default function BookForm() {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [isbn, setIsbn] = useState('');
  const [publication_date, setPublicationDate] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    const res = await fetch('/api/books', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ title, author, isbn, publication_date, status: 'available' })
    });
    if (!res.ok) {
      const body = await res.json();
      setError(typeof body.error === 'string' ? body.error : 'Failed');
    } else {
      setSuccess('Book added');
      setTitle('');
      setAuthor('');
      setIsbn('');
      setPublicationDate('');
    }
  }

  return (
    <div className="card">
      <div className="card__body">
        <h3 style={{ marginTop: 0 }}>Add Book</h3>
        <form onSubmit={onSubmit}>
          <label>Title</label>
          <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <label>Author</label>
          <input placeholder="Author" value={author} onChange={(e) => setAuthor(e.target.value)} />
          <label>ISBN</label>
          <input placeholder="ISBN" value={isbn} onChange={(e) => setIsbn(e.target.value)} />
          <label>Publication Date</label>
          <input placeholder="YYYY-MM-DD" value={publication_date} onChange={(e) => setPublicationDate(e.target.value)} />
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button className="btn btn-primary btn-lg" type="submit">Add Book</button>
          </div>
          {error && <span className="text-danger">{error}</span>}
          {success && <span className="text-success">{success}</span>}
        </form>
      </div>
    </div>
  );
}
