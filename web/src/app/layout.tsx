import type { Metadata,Viewport } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata:Metadata={
  title:{default:"Wishwell — Small acts. Real change.",template:"%s | Wishwell"},
  description:"Wishwell connects specific needs with people who can help make the next step possible.",
};

export const viewport:Viewport={themeColor:"#17352d"};

export default function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  return (
    <html lang="en"><body>
      <div className="announcement"><span className="announcement-dot" /><span>A more direct way to make a difference</span><span className="announcement-divider">/</span><span>Specific needs. Tangible help.</span></div>
      <header className="site-header"><div className="container nav-wrap">
        <Link className="brand" href="/" aria-label="Wishwell home"><span className="brand-mark">w</span><span>wishwell</span></Link>
        <nav className="main-nav" aria-label="Main navigation"><Link href="/#discover">Discover</Link><Link href="/#how">How it works</Link><Link href="/#promise">Our promise</Link></nav>
        <div className="nav-actions"><Link className="nav-login" href="/auth">Log in</Link><Link className="button button-primary button-small" href="/needs/new">Share a wish <span>↗</span></Link></div>
      </div></header>
      {children}
      <footer className="site-footer"><div className="container footer-inner">
        <Link className="brand" href="/"><span className="brand-mark">w</span><span>wishwell</span></Link>
        <p>Small acts. Real change.</p><small>© 2026 Wishwell · Early access</small>
      </div></footer>
    </body></html>
  );
}
