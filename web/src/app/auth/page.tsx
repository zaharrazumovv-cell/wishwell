import Link from "next/link";
import { signIn,signUp } from "./actions";
type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};

export default async function AuthPage({searchParams}:Props) {
  const params=await searchParams;
  const signup=params.mode==="signup";
  const error=typeof params.error==="string" ? params.error : null;
  const checkEmail=params["check-email"]==="1";
  return <main className="container auth-page"><section className="auth-card">
    <div className="eyebrow"><span /> YOUR WISHWELL ACCOUNT</div><h1>{signup ? "Create your account" : "Welcome back"}</h1>
    <p>{signup ? "Start by sharing a specific need. Your request stays private until moderation." : "Sign in to manage your requests and account."}</p>
    {checkEmail ? <div className="notice">Check your email to confirm your account before signing in.</div> : null}
    {error ? <div className="error-notice">We could not complete that request. Check your details and try again.</div> : null}
    <form action={signup ? signUp : signIn} className="auth-form">
      {signup ? <label>Display name<input name="displayName" required minLength={1} maxLength={80} autoComplete="name" /></label> : null}
      <label>Email<input name="email" type="email" required autoComplete="email" /></label>
      <label>Password<input name="password" type="password" required minLength={8} autoComplete={signup ? "new-password" : "current-password"} /></label>
      <button className="button button-primary" type="submit">{signup ? "Create account" : "Log in"} <span>↗</span></button>
    </form>
    <p className="auth-switch">{signup ? "Already have an account?" : "New to Wishwell?"} <Link href={signup ? "/auth" : "/auth?mode=signup"}>{signup ? "Log in" : "Create account"}</Link></p>
    <p className="auth-back"><Link href="/">← Back to Wishwell</Link></p>
  </section></main>;
}
