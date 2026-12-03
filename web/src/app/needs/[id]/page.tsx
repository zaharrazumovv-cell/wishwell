import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { SaveNeedButton } from "@/components/save-need-button";
import { getLocale,t } from "@/lib/i18n";

type NeedPageProps={params:Promise<{id:string}>;searchParams:Promise<Record<string,string|string[]|undefined>>};

export default async function NeedPage({params,searchParams}:NeedPageProps) {
  const [{id},query,locale]=await Promise.all([params,searchParams,getLocale()]);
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
  const amount=new Intl.NumberFormat(locale==="ru"?"ru-RU":locale==="be"?"be-BY":"en-US",{style:"currency",currency:need.currency?.trim() || "USD",maximumFractionDigits:0}).format(Number(need.target_amount));
  const saveFailed=query.save==="failed";
  return <main className="container detail-page"><Link className="back-link" href="/#discover">← {t(locale,"backNeeds")}</Link>
    {saveFailed ? <p className="error-notice">{t(locale,"saveFailed")}</p> : null}
    <article className="detail-card"><div className="eyebrow"><span /> {need.category}</div><h1>{need.title}</h1>
      <p className="detail-location">{[need.city,need.country].filter(Boolean).join(", ")}</p>
      <div className="detail-owner">{t(locale,"sharedBy")} <strong>{profile?.display_name || t(locale,"member")}</strong></div>
      <div className="detail-amount"><strong>{amount}</strong><small>{t(locale,"targetCost")}</small></div>
      <div className="detail-support-action"><SaveNeedButton needId={need.id} isSaved={Boolean(saved)} isAuthenticated={Boolean(user)} returnTo={`/needs/${need.id}`} locale={locale}/></div>
      <section><h2>{t(locale,"theNeed")}</h2><p>{need.item_description}</p></section>
      <section><h2>{t(locale,"theStory")}</h2><p className="detail-story">{need.story}</p></section>
      <p className="detail-disclaimer">{t(locale,"moderationDisclaimer")}</p>
    </article>
  </main>;
}
