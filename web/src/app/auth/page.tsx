import Link from "next/link";
import { signIn,signUp } from "./actions";
import { getLocale,t } from "@/lib/i18n";
type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};

export default async function AuthPage({searchParams}:Props) {
  const [params,locale]=await Promise.all([searchParams,getLocale()]);
  const signup=params.mode==="signup";
  const error=typeof params.error==="string" ? params.error : null;
  const checkEmail=params["check-email"]==="1";
  return <main className="container auth-page"><section className="auth-card">
    <div className="eyebrow"><span /> {t(locale,"authEyebrow")}</div><h1>{signup ? t(locale,"createAccount") : t(locale,"welcomeBack")}</h1>
    <p>{signup ? t(locale,"signupIntro") : t(locale,"loginIntro")}</p>
    {checkEmail ? <div className="notice">{t(locale,"checkEmail")}</div> : null}
    {error ? <div className="error-notice">{t(locale,"authError")}</div> : null}
    <form action={signup ? signUp : signIn} className="auth-form">
      {signup ? <label>{t(locale,"displayName")}<input name="displayName" required minLength={1} maxLength={80} autoComplete="name" /></label> : null}
      <label>{t(locale,"email")}<input name="email" type="email" required autoComplete="email" /></label>
      <label>{t(locale,"password")}<input name="password" type="password" required minLength={8} autoComplete={signup ? "new-password" : "current-password"} /></label>
      <button className="button button-primary" type="submit">{signup ? t(locale,"create") : t(locale,"login")} <span>↗</span></button>
    </form>
    <p className="auth-switch">{signup ? t(locale,"already") : t(locale,"newHere")} <Link href={signup ? "/auth" : "/auth?mode=signup"}>{signup ? t(locale,"login") : t(locale,"create")}</Link></p>
    <p className="auth-back"><Link href="/">← {t(locale,"backWishwell")}</Link></p>
  </section></main>;
}
