import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { submitNeed } from "./actions";
import { getLocale,t } from "@/lib/i18n";

type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};

export default async function NewNeedPage({searchParams}:Props) {
  const locale=await getLocale();
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return <main className="container auth-page"><section className="auth-card"><h1>Account setup required</h1><p>Supabase is not configured for this deployment.</p></section></main>;
  }
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/auth?mode=signup");
  const params=await searchParams;
  const hasError=typeof params.error==="string";
  return <main className="container auth-page"><section className="request-card">
    <Link className="back-link" href="/dashboard">← {t(locale,"backAccount")}</Link>
    <div className="eyebrow"><span /> {t(locale,"requestEyebrow")}</div>
    <h1>{t(locale,"requestTitle")}</h1>
    <p className="form-intro">{t(locale,"requestIntro")}</p>
    {hasError ? <div className="error-notice">{t(locale,"checkFields")}</div> : null}
    <form action={submitNeed} className="request-form">
      <label>{t(locale,"shortTitle")}<input name="title" required minLength={10} maxLength={140} placeholder="e.g. Laptop for university studies" /></label>
      <label>{t(locale,"category")}<select name="category" required defaultValue=""><option value="" disabled>{t(locale,"chooseCategory")}</option><option>Education</option><option>Creative</option><option>Essential</option><option>Community</option></select></label>
      <div className="form-row"><label>{t(locale,"country")}<input name="country" required minLength={2} maxLength={80} /></label><label>{t(locale,"city")}<input name="city" maxLength={80} /></label></div>
      <label>{t(locale,"estimatedCost")}<input name="target_amount" type="number" min="1" max="1000000" step="0.01" required placeholder="450" /></label>
      <label>{t(locale,"specificNeed")}<input name="item_description" required minLength={5} maxLength={240} placeholder="A refurbished laptop for coursework" /></label>
      <label>{t(locale,"yourStory")}<textarea name="story" required minLength={30} maxLength={3000} rows={7} placeholder="What is happening, why does this matter, and what will this help you do?" /></label>
      <p className="form-help">{t(locale,"sensitiveNote")}</p>
      <button className="button button-primary" type="submit">{t(locale,"submitReview")} <span>↗</span></button>
    </form>
  </section></main>;
}
