import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SaveNeedButton } from "@/components/save-need-button";

type NeedPageProps={params:Promise<{id:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>};

export default async function NeedPage({params,searchParams}:NeedPageProps) {
  const {id}=await params;
  const query=await searchParams;
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) notFound();
  const supabase=await createClient();
  const [{data:need,error},{data:{user}}]=await Promise.all([
    supabase.from("needs").select("id,owner_id,title,story,item_description,category,country,city,target_amount,currency,created_at,status").eq("id",id).eq("status","published").maybeSingle(),
    supabase.auth.getUser(),
  ]);
  if(error || !need) notFound();
  const [{data:profile},{data:saved}]=await Promise.all([
    supabase.from("profiles").select("display_name").eq("id",need.owner_id).maybeSingle(),
    user ? supabase.from("saved_needs").select("need_id").eq("user_id",user.id).eq("need_id",id).maybeSingle() : Promise.resolve({data:null}),
  ]);
  const amount=new Intl.NumberFormat("en-US",{style:"currency",currency:need.currency?.trim() || "USD",maximumFractionDigits:0}).format(Number(need.target_amount));
  const saveFailed=query.save==="failed";
  return <main className="container detail-page"><Link className="back-link" href="/#discover">← Back to needs</Link>
    {saveFailed ? <p className="error-notice">The saved request could not be updated. Please try again.</p> : null}
    <article className="detail-card"><div className="eyebrow"><span /> {need.category}</div><h1>{need.title}</h1>
      <p className="detail-location">{[need.city,need.country].filter(Boolean).join(", ")}</p>
      <div className="detail-owner">Shared by <strong>{profile?.display_name || "Wishwell member"}</strong></div>
      <div className="detail-amount"><strong>{amount}</strong><small>Estimated target cost · Payments are not live yet</small></div>
      <div className="detail-support-action"><SaveNeedButton needId={need.id} isSaved={Boolean(saved)} isAuthenticated={Boolean(user)} returnTo={`/needs/${need.id}`}/></div>
      <section><h2>The specific need</h2><p>{need.item_description}</p></section>
      <section><h2>The story</h2><p className="detail-story">{need.story}</p></section>
      <p className="detail-disclaimer">This request has passed content moderation. This is not a payment or identity verification.</p>
    </article>
  </main>;
}
