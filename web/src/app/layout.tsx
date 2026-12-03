import type { Metadata,Viewport } from "next";
import Link from "next/link";
import { getLocale,t } from "@/lib/i18n";
import { LanguageSwitcher } from "@/components/language-switcher";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import "./globals.css";

export const metadata:Metadata={
  title:{default:"Wishwell — Small acts. Real change.",template:"%s | Wishwell"},
  description:"Wishwell connects specific needs with people who can help make the next step possible.",
};
export const viewport:Viewport={themeColor:"#17352d"};

export default async function RootLayout({children}:Readonly<{children:React.ReactNode}>) {
  const [locale,supabase]=await Promise.all([getLocale(),createClient()]);
  const {data:{user}}=await supabase.auth.getUser();
  const isAdmin=user?.app_metadata?.role==="admin";
  return <html lang={locale}><body>
    <div className="announcement"><span className="announcement-dot" /><span>{t(locale,"announcement")}</span><span className="announcement-divider">/</span><span>{t(locale,"announcement2")}</span></div>
    <header className="site-header"><div className="container nav-wrap">
      <Link className="brand" href="/" aria-label="Wishwell home"><span className="brand-mark">w</span><span>wishwell</span></Link>
      <nav className="main-nav" aria-label="Main navigation"><Link href="/#discover">{t(locale,"discover")}</Link><Link href="/#how">{t(locale,"how")}</Link><Link href="/#promise">{t(locale,"promise")}</Link></nav>
      <div className="nav-actions">
        <LanguageSwitcher locale={locale}/>
        {user ? <><Link className="nav-login" href="/dashboard">{t(locale,"account")}</Link>{isAdmin ? <Link className="nav-login" href="/admin">Admin</Link> : null}<form action={signOut}><button className="nav-login nav-signout" type="submit">{t(locale,"signOut")}</button></form></> : <Link className="nav-login" href="/auth">{t(locale,"login")}</Link>}
        <Link className="button button-primary button-small" href="/needs/new">{t(locale,"shareWish")} <span>↗</span></Link>
      </div>
    </div></header>
    <nav className="mobile-main-nav" aria-label="Mobile navigation"><Link href="/#discover">{t(locale,"discover")}</Link><Link href="/#how">{t(locale,"how")}</Link><Link href="/#promise">{t(locale,"promise")}</Link></nav>
    {children}
    <footer className="site-footer"><div className="container footer-inner">
      <Link className="brand" href="/"><span className="brand-mark">w</span><span>wishwell</span></Link>
      <p>{t(locale,"footer")}</p><small>© 2026 Wishwell · {t(locale,"earlyAccess")}</small>
    </div></footer>
  </body></html>;
}
