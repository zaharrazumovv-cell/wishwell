import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

type Props={params:Promise<{id:string}>};

export default async function PublicPersonPage({params}:Props) {
  const {id}=await params;
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) notFound();
  const supabase=await createClient();
  const [{data:profile,error:profileError},{data:needs,error:needsError}]=await Promise.all([
    supabase.from("profiles").select("display_name,country,bio").eq("id",id).maybeSingle(),
    supabase.from("needs").select("id,title,story,item_description,category,country,city,target_amount,currency,created_at").eq("owner_id",id).eq("status","published").order("created_at",{ascending:false}).limit(60),
  ]);
  if(profileError || needsError || !profile) notFound();
  const name=profile.display_name || "Wishwell member";
  return <main className="container dashboard-page">
    <Link className="back-link" href="/#discover">← Back to discover</Link>
    <section className="public-profile">
      <span className="avatar avatar-large">{name.slice(0,1).toUpperCase()}</span>
      <div><div className="eyebrow"><span /> WISHWELL MEMBER</div><h1>{name}</h1><p>{profile.country || "Location not specified"}</p>{profile.bio ? <p className="profile-bio">{profile.bio}</p> : null}</div>
    </section>
    <div className="section-title"><h2>Published requests</h2><span>{needs?.length ?? 0}</span></div>
    {needs?.length ? <div className="need-grid">{needs.map((need)=><article className="need-card" key={need.id}>
      <div className="need-card-top"><span className="category">{need.category}</span></div>
      <div className="need-card-body"><h3>{need.title}</h3><p>{need.story.length>150 ? need.story.slice(0,150).trim()+"…" : need.story}</p>
        <div className="need-item"><small>SPECIFIC NEED</small><strong>{need.item_description}</strong></div>
        <div className="need-card-footer"><span>{[need.city,need.country].filter(Boolean).join(", ")}</span><strong>{new Intl.NumberFormat("en-US",{style:"currency",currency:need.currency?.trim() || "USD",maximumFractionDigits:0}).format(Number(need.target_amount))}</strong></div>
        <Link className="card-link" href={`/needs/${need.id}`}>View request →</Link>
      </div>
    </article>)}</div> : <div className="empty-feed"><h3>No public requests yet</h3><p>Only published requests appear on this profile.</p></div>}
    <p className="payment-note">Only public profile information and published requests are shown. Moderation is not identity verification.</p>
  </main>;
}
