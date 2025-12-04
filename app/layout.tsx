import './globals.css';
import Link from 'next/link';
import { ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/react';
import ThemeToggle from '@/components/ThemeToggle';
import Footer from '@/components/Footer';

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script dangerouslySetInnerHTML={{__html: "(()=>{try{var t=localStorage.getItem('theme');var d=t?t:(window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light');document.documentElement.dataset.theme=d;}catch{}})()"}} />
        <header className="navbar">
          <div className="container navbar__inner">
            <div className="navbar__brand">Generic Library</div>
            <nav className="navbar__nav">
              <Link className="nav-link" href="/">Dashboard</Link>
              <Link className="nav-link" href="/books">Books</Link>
              <Link className="nav-link" href="/borrowers">Borrowers</Link>
              <Link className="nav-link" href="/transactions">Transactions</Link>
              <Link className="nav-link" href="/reports">Reports</Link>
            </nav>
            <div className="navbar__actions">
              <ThemeToggle />
            </div>
          </div>
        </header>
        <main className="container page">{children}</main>
        <Footer />
        <Analytics />
      </body>
    </html>
  );
}
