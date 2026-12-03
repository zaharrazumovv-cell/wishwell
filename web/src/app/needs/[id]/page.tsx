import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
type NeedPageProps = { params: Promise<{id:string}> };

export default async function NeedPage({params}:NeedPageProps) {
  const {id}=await params;
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) notFound();
  const supabase=await createClient();
  const {data:need,error}=await supabase.from("needs")
    .select("id,owner_id,title,story,item_description,category,country,city,target_amount,currency,created_at,status")
    .eq("id",id).eq("status","published").maybeSingle();
  if(error || !need) notFound();
  const {data:profile}=await supabase.from("profiles").select("display_name").eq("id",need.owner_id).maybeSingle();
  const amount=new Intl.NumberFormat("en-US",{style:"currency",currency:need.currency?.trim() || "USD",maximumFractionDigits:0}).format(Number(need.target_amount));
  return <main className="container detail-page"><Link className="back-link" href="/#discover">← Back to needs</Link>
    <article className="detail-card"><div className="eyebrow"><span /> {need.category}</div><h1>{need.title}</h1>
      <p className="detail-location">{[need.city,need.country].filter(Boolean).join(", ")}</p>
      <div className="detail-owner">Shared by <strong>{profile?.display_name || "Wishwell member"}</strong></div>
      <div className="detail-amount"><strong>{amount}</strong><small>Estimated target cost · Payments are not live yet</small></div>
      <section><h2>The specific need</h2><p>{need.item_description}</p></section>
      <section><h2>The story</h2><p className="detail-story">{need.story}</p></section>
      <p className="detail-disclaimer">This request has passed content moderation. This is not a payment or identity verification.</p>
    </article>
  </main>;
}
