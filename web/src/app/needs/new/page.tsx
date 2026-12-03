import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { submitNeed } from "./actions";

type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};

export default async function NewNeedPage({searchParams}:Props) {
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return <main className="container auth-page"><section className="auth-card"><h1>Account setup required</h1><p>Supabase is not configured for this deployment.</p></section></main>;
  }
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/auth?mode=signup");
  const params=await searchParams;
  const hasError=typeof params.error==="string";
  return <main className="container auth-page"><section className="request-card">
    <Link className="back-link" href="/dashboard">← Back to account</Link>
    <div className="eyebrow"><span /> SHARE A SPECIFIC NEED</div>
    <h1>What would help you move forward?</h1>
    <p className="form-intro">Describe the item or service, explain why it matters, and provide an estimated cost. Your request will remain private until it passes moderation.</p>
    {hasError ? <div className="error-notice">Please check the fields and try submitting again.</div> : null}
    <form action={submitNeed} className="request-form">
      <label>Short title<input name="title" required minLength={10} maxLength={140} placeholder="e.g. Laptop for university studies" /></label>
      <label>Category<select name="category" required defaultValue=""><option value="" disabled>Choose a category</option><option>Education</option><option>Creative</option><option>Essential</option><option>Community</option></select></label>
      <div className="form-row"><label>Country<input name="country" required minLength={2} maxLength={80} /></label><label>City (optional)<input name="city" maxLength={80} /></label></div>
      <label>Estimated cost (USD)<input name="target_amount" type="number" min="1" max="1000000" step="0.01" required placeholder="450" /></label>
      <label>What exactly is needed?<input name="item_description" required minLength={5} maxLength={240} placeholder="A refurbished laptop for coursework" /></label>
      <label>Your story<textarea name="story" required minLength={30} maxLength={3000} rows={7} placeholder="What is happening, why does this matter, and what will this help you do?" /></label>
      <p className="form-help">Do not include identity numbers, bank details, medical records, or other sensitive documents. Payments are not enabled.</p>
      <button className="button button-primary" type="submit">Submit for moderation <span>↗</span></button>
    </form>
  </section></main>;
}
