import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";

type DashboardProps={searchParams:Promise<Record<string,string|string[]|undefined>>};

export default async function DashboardPage({searchParams}:DashboardProps) {
  const params=await searchParams;
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return <main className="container auth-page"><section className="auth-card"><h1>Account setup required</h1><p>Supabase environment variables have not been configured for this deployment.</p></section></main>;
  }
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/auth");
  const [{data:profile},{data:needs,error}]=await Promise.all([
    supabase.from("profiles").select("display_name,country,bio").eq("id",user.id).maybeSingle(),
    supabase.from("needs").select("id,title,status,target_amount,currency,created_at").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(100),
  ]);
  const requests=needs ?? [];
  const submittedNotice = params.submitted === "1";
  const count=(status:string)=>requests.filter((need)=>need.status===status).length;
  return <main className="container dashboard-page">
    <div className="dashboard-heading"><div><div className="eyebrow"><span /> MY WISHWELL</div><h1>Your account</h1><p>Manage your requests and keep track of their review status.</p></div><div className="dashboard-actions"><Link className="button button-primary button-small" href="/needs/new">Create a request ↗</Link><form action={signOut}><button className="button button-ghost" type="submit">Sign out</button></form></div></div>
    <section className="account-panel"><span className="avatar avatar-large">{(profile?.display_name || "W").slice(0,1).toUpperCase()}</span><div><small>Signed in as</small><strong>{profile?.display_name || "Wishwell member"}</strong><span>{user.email}</span></div><Link className="button button-primary button-small" href="/needs/new">Share a wish ↗</Link></section>
    {error ? <div className="error-notice">Your requests could not be loaded. Please try again later.</div> : null}
    {submittedNotice ? <div className="notice">Your request was submitted for moderation.</div> : null}
    <section className="stats-grid" aria-label="Request summary"><article><small>All requests</small><strong>{requests.length}</strong></article><article><small>Published</small><strong>{count("published")}</strong></article><article><small>Under review</small><strong>{count("pending_review")}</strong></article><article><small>Drafts</small><strong>{count("draft")}</strong></article></section>
    <div className="section-title"><h2>Your requests</h2><span>{requests.length} total</span></div>
    {requests.length ? <div className="dashboard-list">{requests.map((need)=><article key={need.id}><div><h3>{need.title}</h3><small>{new Date(need.created_at).toLocaleDateString("en-GB")}</small></div><span className={`status status-${need.status}`}>{need.status.replaceAll("_"," ")}</span>{need.status==="published" ? <Link href={`/needs/${need.id}`}>View ↗</Link> : null}</article>)}</div> : <div className="empty-feed"><h3>No requests yet</h3><p>Your submitted requests will appear here.</p><Link className="button button-primary" href="/needs/new">Create your first request</Link></div>}
    <p className="payment-note">Payment processing is not enabled. Wishwell does not currently collect or transfer money.</p>
  </main>;
}
