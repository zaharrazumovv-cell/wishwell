import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import type { Need } from "@/lib/types";

async function getPublishedNeeds(): Promise<Need[]> {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("needs")
      .select("id,owner_id,title,story,item_description,category,country,city,target_amount,currency,created_at")
      .eq("status","published").order("created_at",{ascending:false}).limit(60);
    if (error || !data?.length) return [];
    const ids = [...new Set(data.map((need) => need.owner_id))];
    const { data: profiles } = await supabase.from("profiles").select("id,display_name").in("id",ids);
    const profileById = new Map((profiles ?? []).map((profile) => [profile.id,profile]));
    return data.map((need) => ({...need,profile:profileById.get(need.owner_id) ?? null})) as Need[];
  } catch { return []; }
}

function formatAmount(amount: number,currency: string) {
  return new Intl.NumberFormat("en-US",{style:"currency",currency:currency.trim() || "USD",maximumFractionDigits:0}).format(Number(amount));
}

export default async function HomePage() {
  const needs = await getPublishedNeeds();
  return <main>
    <section className="hero"><div className="container hero-grid">
      <div className="hero-copy"><div className="eyebrow"><span /> HELP, MADE TANGIBLE</div>
        <h1>Big changes start<br /><em>with one real thing.</em></h1>
        <p className="hero-lede">Sometimes the thing between someone and their next step is surprisingly concrete: a laptop, a tool, a repair. Wishwell helps make that need visible — and easier to meet.</p>
        <div className="hero-actions"><Link className="button button-primary" href="#discover">Explore needs <span>↗</span></Link><Link className="button button-ghost" href="/needs/new">Share your story</Link></div>
        <div className="hero-footnote"><span className="status-dot" /> Specific needs. Practical help. A visible purpose.</div>
        <div className="hero-metrics"><strong>{needs.length}</strong><span>published needs to explore</span><i /><small>Payments are not live yet</small></div>
      </div>
      <div className="hero-visual" aria-label="Illustrative request preview"><article className="preview-card">
        <div className="preview-kicker"><span>PRODUCT PREVIEW · ILLUSTRATIVE</span><b>···</b></div>
        <div className="preview-profile"><span className="avatar">A</span><span><b>Alex · Student</b><small>Education · Example profile</small></span></div>
        <div className="preview-content"><small>EDUCATION</small><h2>Laptop for university studies</h2><p>A reliable laptop to complete coursework and take part in online classes.</p></div>
        <div className="preview-price"><strong>$640</strong><span>specific item cost</span></div>
        <div className="progress"><span /></div>
        <div className="preview-status"><b>✓</b><span><strong>Purchased · receipt attached</strong><small>Example of a completed wish</small></span><i>EXAMPLE</i></div>
      </article><p className="visual-caption">A clearer path from need to outcome</p></div>
    </div></section>
    <section className="principles"><div className="container principles-grid"><p><b>01</b>A clearly defined need</p><p><b>02</b>A transparent target cost</p><p><b>03</b>A record of what was bought</p></div></section>
    <section className="section container discover" id="discover">
      <div className="section-heading"><div><div className="eyebrow"><span /> DISCOVER</div><h2>Support a need.<br /><em>Change what comes next.</em></h2></div><p>Browse published requests and choose a specific item or service to support. Every listing shown here comes from the live Wishwell platform.</p></div>
      {needs.length ? <div className="need-grid">{needs.map((need) => <article className="need-card" key={need.id}>
        <div className="need-card-top"><span className="avatar">{(need.profile?.display_name || "W").slice(0,1).toUpperCase()}</span><span className="need-owner"><Link href={`/people/${need.owner_id}`}><strong>{need.profile?.display_name || "Wishwell member"}</strong></Link><small>{[need.city,need.country].filter(Boolean).join(", ")}</small></span><span className="category">{need.category}</span></div>
        <div className="need-card-body"><h3>{need.title}</h3><p>{need.story.length>150 ? need.story.slice(0,150).trim()+"…" : need.story}</p>
          <div className="need-item"><small>SPECIFIC NEED</small><strong>{need.item_description}</strong></div>
          <div className="need-card-footer"><span>Published request</span><strong>{formatAmount(need.target_amount,need.currency)}</strong></div>
          <Link className="card-link" href={`/needs/${need.id}`}>View request <span>→</span></Link>
        </div></article>)}</div> : <div className="empty-feed"><span className="empty-icon">↗</span><h3>No published needs to show yet</h3><p>New requests will appear here after they pass moderation.</p></div>}
    </section>
    <section className="section how-section" id="how"><div className="container how-grid">
      <div className="how-visual"><span className="orbit orbit-one" /><span className="orbit orbit-two" /><span className="how-mark">w</span><small>NEED → ACTION</small></div>
      <div className="how-copy"><div className="eyebrow"><span /> HOW WISHWELL WORKS</div><h2>From a clear need<br />to <em>real-world help.</em></h2><p>The idea is simple: make it easier to understand what someone needs, what it costs, and whether the support reached its purpose.</p>
        <ol className="steps"><li><b>01</b><span><strong>Someone shares a need</strong><small>A personal story, a specific item or service, and an estimated cost.</small></span></li><li><b>02</b><span><strong>A supporter chooses to help</strong><small>People can discover published needs and decide what they want to support.</small></span></li><li><b>03</b><span><strong>The outcome can be documented</strong><small>The intended model includes updates and purchase evidence. Payment processing is not live yet.</small></span></li></ol>
        <Link className="button button-primary" href="/needs/new">Share a wish <span>↗</span></Link>
      </div>
    </div></section>
    <section className="section container promise" id="promise"><div className="section-heading"><div><div className="eyebrow"><span /> THE STANDARD WE&apos;RE BUILDING TOWARD</div><h2>Trust is built<br /><em>into every step.</em></h2></div><p>We believe a platform for helping people must be clear about what is available today — and what is still being built.</p></div>
      <div className="promise-grid"><article><span>◇</span><h3>Careful review</h3><p>New requests are submitted for moderation before they can appear publicly.</p></article><article><span>◎</span><h3>Specific costs</h3><p>Each request describes an item or service and its estimated target amount.</p></article><article><span>▤</span><h3>Evidence, not assumptions</h3><p>Purchase confirmation and structured updates are part of the planned experience, not yet active.</p></article><article><span>♡</span><h3>Dignity by default</h3><p>People choose what to share. Sensitive identity, medical, or financial documents should never be public.</p></article></div>
    </section>
  </main>;
}
