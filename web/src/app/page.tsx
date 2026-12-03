import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Need } from "@/lib/types";
import { NeedExplorer } from "@/components/need-explorer";
import { getLocale,t } from "@/lib/i18n";

async function getHomeData():Promise<{needs:Need[];savedNeedIds:string[];isAuthenticated:boolean}> {
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return {needs:[],savedNeedIds:[],isAuthenticated:false};
  try {
    const supabase=await createClient();
    const [{data:{user}},{data,error}]=await Promise.all([
      supabase.auth.getUser(),
      supabase.from("needs").select("id,owner_id,title,story,item_description,category,country,city,target_amount,currency,created_at").eq("status","published").order("created_at",{ascending:false}).limit(60),
    ]);
    if(error) return {needs:[],savedNeedIds:[],isAuthenticated:Boolean(user)};
    const rows=data ?? [];
    const ids=[...new Set(rows.map((need)=>need.owner_id))];
    const [{data:profiles},{data:savedRows}]=await Promise.all([
      ids.length ? supabase.from("profiles").select("id,display_name").in("id",ids) : Promise.resolve({data:[]}),
      user ? supabase.from("saved_needs").select("need_id").eq("user_id",user.id) : Promise.resolve({data:[]}),
    ]);
    const profileById=new Map((profiles ?? []).map((profile)=>[profile.id,profile]));
    return {needs:rows.map((need)=>({...need,profile:profileById.get(need.owner_id) ?? null})) as Need[],savedNeedIds:(savedRows ?? []).map((row)=>row.need_id),isAuthenticated:Boolean(user)};
  } catch {
    return {needs:[],savedNeedIds:[],isAuthenticated:false};
  }
}

type HomeProps={searchParams:Promise<Record<string,string|string[]|undefined>>};

export default async function HomePage({searchParams}:HomeProps) {
  const [{needs,savedNeedIds,isAuthenticated},locale,params]=await Promise.all([getHomeData(),getLocale(),searchParams]);
  const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  const legacyNeed=typeof params.need==="string" ? params.need : "";
  const legacyPerson=typeof params.person==="string" ? params.person : "";
  if(uuidPattern.test(legacyNeed)) redirect(`/needs/${legacyNeed}`);
  if(uuidPattern.test(legacyPerson)) redirect(`/people/${legacyPerson}`);
  if(params.dashboard==="1") redirect("/dashboard");
  return <main id="main">
    <section className="hero" id="home"><div className="container hero-grid">
      <div className="hero-copy"><div className="eyebrow"><span /> {t(locale,"heroEyebrow")}</div>
        <h1>{t(locale,"heroTitle")}<br /><em>{t(locale,"heroTitleAccent")}</em></h1>
        <p className="hero-lede">{t(locale,"heroText")}</p>
        <div className="hero-actions"><Link className="button button-primary" href="#discover">{t(locale,"explore")} <span>↗</span></Link><Link className="button button-ghost" href="/needs/new">{t(locale,"shareStory")}</Link></div>
        <div className="hero-footnote"><span className="status-dot" /> {t(locale,"heroFootnote")}</div>
        <div className="hero-metrics"><strong>{needs.length}</strong><span>{t(locale,"publishedNeeds")}</span><i /><small>{t(locale,"paymentsOff")}</small></div>
      </div>
      <div className="hero-visual" aria-label="Illustrative request preview"><article className="preview-card">
        <div className="preview-kicker"><span>{t(locale,"preview")}</span><b>···</b></div>
        <div className="preview-profile"><span className="avatar">A</span><span><b>{t(locale,"previewName")}</b><small>{t(locale,"previewMeta")}</small></span></div>
        <div className="preview-content"><small>{t(locale,"education").toUpperCase()}</small><h2>{t(locale,"previewTitle")}</h2><p>{t(locale,"previewText")}</p></div>
        <div className="preview-price"><strong>$640</strong><span>{t(locale,"specificCost")}</span></div>
        <div className="progress"><span /></div>
        <div className="preview-status"><b>✓</b><span><strong>{t(locale,"purchased")}</strong><small>{t(locale,"previewCaption")}</small></span><i>{t(locale,"example")}</i></div>
      </article><p className="visual-caption">{t(locale,"previewCaption")}</p></div>
    </div></section>
    <section className="principles"><div className="container principles-grid"><p><b>01</b>{t(locale,"principle1")}</p><p><b>02</b>{t(locale,"principle2")}</p><p><b>03</b>{t(locale,"principle3")}</p></div></section>
    <section className="section container discover" id="discover">
      <div className="section-heading"><div><div className="eyebrow"><span /> {t(locale,"discoverEyebrow")}</div><h2>{t(locale,"discoverTitle")}<br /><em>{t(locale,"discoverAccent")}</em></h2></div><p>{t(locale,"discoverText")}</p></div>
      <NeedExplorer needs={needs} savedNeedIds={savedNeedIds} isAuthenticated={isAuthenticated} locale={locale}/>
      <div className="feed-create-cta"><p>{t(locale,"supporterNote")}</p><Link className="button button-ghost" href="/needs/new">{t(locale,"shareWish")} ↗</Link></div>
    </section>
    <section className="section how-section" id="how"><div className="container how-grid">
      <div className="how-visual"><span className="orbit orbit-one" /><span className="orbit orbit-two" /><span className="how-mark">w</span><small>NEED → ACTION</small></div>
      <div className="how-copy"><div className="eyebrow"><span /> {t(locale,"howEyebrow")}</div><h2>{t(locale,"howTitle")}<br />{t(locale,"howAccent")}</h2><p>{t(locale,"howText")}</p>
        <ol className="steps"><li><b>01</b><span><strong>{t(locale,"step1")}</strong><small>{t(locale,"step1Text")}</small></span></li><li><b>02</b><span><strong>{t(locale,"step2")}</strong><small>{t(locale,"step2Text")}</small></span></li><li><b>03</b><span><strong>{t(locale,"step3")}</strong><small>{t(locale,"step3Text")}</small></span></li></ol>
        <Link className="button button-primary" href="/needs/new">{t(locale,"shareWish")} <span>↗</span></Link>
      </div>
    </div></section>
    <section className="section container promise" id="promise"><span id="impact" className="legacy-anchor" aria-hidden="true" /><div className="section-heading"><div><div className="eyebrow"><span /> {t(locale,"promiseEyebrow")}</div><h2>{t(locale,"promiseTitle")}<br /><em>{t(locale,"promiseAccent")}</em></h2></div><p>{t(locale,"promiseText")}</p></div>
      <div className="promise-grid"><article><span>◇</span><h3>{t(locale,"carefulReview")}</h3><p>{t(locale,"carefulReviewText")}</p></article><article><span>◎</span><h3>{t(locale,"specificCosts")}</h3><p>{t(locale,"specificCostsText")}</p></article><article><span>▤</span><h3>{t(locale,"evidence")}</h3><p>{t(locale,"evidenceText")}</p></article><article><span>♡</span><h3>{t(locale,"dignity")}</h3><p>{t(locale,"dignityText")}</p></article></div>
    </section>
    <section className="section closing-section"><div className="container closing-inner"><div className="eyebrow"><span /> {t(locale,"closingEyebrow")}</div><h2>{t(locale,"closingTitle")}<br /><em>{t(locale,"closingAccent")}</em></h2><p>{t(locale,"closingText")}</p><div className="hero-actions"><Link className="button button-primary" href="/needs/new">{t(locale,"shareWish")} <span>↗</span></Link><Link className="button button-ghost" href="#discover">{t(locale,"explore")}</Link></div></div></section>
  </main>;
}
