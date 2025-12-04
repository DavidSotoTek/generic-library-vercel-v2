export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="footer">
      <div className="container footer__inner">
        <div>© {year} Generic Library</div>
        <div>Made with Next.js & Supabase</div>
      </div>
    </footer>
  );
}

