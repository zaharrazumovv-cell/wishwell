import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { SaveNeedButton } from "@/components/save-need-button";
import { updateProfile } from "./actions";

type DashboardProps={searchParams:Promise<Record<string,string|string[]|undefined>>};

export default async function DashboardPage({searchParams}:DashboardProps) {
  const params=await searchParams;
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return <main className="container auth-page"><section className="auth-card"><h1>Account setup required</h1><p>Supabase environment variables have not been configured for this deployment.</p></section></main>;
  }
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/auth");
  const [{data:profile},{data:needs,error},{data:savedRows,error:savedError}]=await Promise.all([
    supabase.from("profiles").select("display_name,country,bio").eq("id",user.id).maybeSingle(),
    supabase.from("needs").select("id,title,status,target_amount,currency,created_at").eq("owner_id",user.id).order("created_at",{ascending:false}).limit(100),
    supabase.from("saved_needs").select("need_id,created_at").eq("user_id",user.id).order("created_at",{ascending:false}).limit(100),
  ]);
  const requests=needs ?? [];
  const savedIds=(savedRows ?? []).map((row)=>row.need_id);
  const {data:savedNeeds}=savedIds.length ? await supabase.from("needs").select("id,title,country,city,target_amount,currency").in("id",savedIds).eq("status","published") : {data:[]};
  const savedById=new Map((savedNeeds ?? []).map((need)=>[need.id,need]));
  const savedRequests=savedIds.map((id)=>savedById.get(id)).filter((need):need is NonNullable<typeof need>=>Boolean(need));
  const submittedNotice=params.submitted==="1";
  const profileResult=typeof params.profile==="string" ? params.profile : null;
  const profileMessages:Record<string,string>={updated:"Your public profile has been updated.",invalid:"Check the profile fields: name is required, country is limited to 80 characters and bio to 500.",failed:"Your profile could not be saved. Please try again."};
  const count=(status:string)=>requests.filter((need)=>need.status===status).length;
  return <main className="container dashboard-page">
    <div className="dashboard-heading"><div><div className="eyebrow"><span /> MY WISHWELL</div><h1>Your account</h1><p>Manage your requests and keep track of their review status.</p></div><div className="dashboard-actions"><Link className="button button-primary button-small" href="/needs/new">Create a request ↗</Link><form action={signOut}><button className="button button-ghost" type="submit">Sign out</button></form></div></div>
    <section className="account-panel"><span className="avatar avatar-large">{(profile?.display_name || "W").slice(0,1).toUpperCase()}</span><div><small>Signed in as</small><strong>{profile?.display_name || "Wishwell member"}</strong><span>{user.email}</span></div><Link className="button button-primary button-small" href="/needs/new">Share a wish ↗</Link></section>
    {error ? <div className="error-notice">Your requests could not be loaded. Please try again later.</div> : null}
    {savedError ? <div className="error-notice">Your saved requests could not be loaded.</div> : null}
    {submittedNotice ? <div className="notice">Your request was submitted for moderation.</div> : null}
    {profileResult && profileMessages[profileResult] ? <div className={profileResult==="updated" ? "notice" : "error-notice"}>{profileMessages[profileResult]}</div> : null}
    <section className="profile-edit-panel">
      <div className="section-title"><h2>Public profile</h2><span>Visible to visitors</span></div>
      <p className="profile-edit-intro">Keep your public information clear. Only these profile fields are shown on your public Wishwell page.</p>
      <form action={updateProfile} className="request-form profile-edit-form">
        <div className="form-row">
          <label>Display name<input name="display_name" required minLength={1} maxLength={80} defaultValue={profile?.display_name || ""}/></label>
          <label>Country<input name="country" maxLength={80} defaultValue={profile?.country || ""}/></label>
        </div>
        <label>Short bio<textarea name="bio" rows={3} maxLength={500} defaultValue={profile?.bio || ""} placeholder="A short introduction (optional)"/></label>
        <button className="button button-primary" type="submit">Save profile</button>
      </form>
    </section>
    <section className="stats-grid" aria-label="Request summary"><article><small>All requests</small><strong>{requests.length}</strong></article><article><small>Published</small><strong>{count("published")}</strong></article><article><small>Under review</small><strong>{count("pending_review")}</strong></article><article><small>Saved requests</small><strong>{savedRequests.length}</strong></article></section>
    <div className="section-title"><h2>Your requests</h2><span>{requests.length} total</span></div>
    {requests.length ? <div className="dashboard-list">{requests.map((need)=><article key={need.id}><div><h3>{need.title}</h3><small>{new Date(need.created_at).toLocaleDateString("en-GB")}</small></div><span className={`status status-${need.status}`}>{need.status.replaceAll("_"," ")}</span>{need.status==="published" ? <Link href={`/needs/${need.id}`}>View ↗</Link> : null}</article>)}</div> : <div className="empty-feed"><h3>No requests yet</h3><p>Your submitted requests will appear here.</p><Link className="button button-primary" href="/needs/new">Create your first request</Link></div>}
    <section className="saved-section"><div className="section-title"><h2>Saved requests</h2><span>{savedRequests.length} saved</span></div>
      {savedRequests.length ? <div className="saved-list">{savedRequests.map((need)=><article key={need.id}><div><Link href={`/needs/${need.id}`}>{need.title}</Link><small>{[need.city,need.country].filter(Boolean).join(", ")}</small></div><strong>{new Intl.NumberFormat("en-US",{style:"currency",currency:need.currency?.trim() || "USD",maximumFractionDigits:0}).format(Number(need.target_amount))}</strong><SaveNeedButton needId={need.id} isSaved isAuthenticated returnTo="/dashboard"/></article>)}</div> : <div className="empty-feed"><h3>No saved requests yet</h3><p>Save a published request to keep it in your supporter workspace.</p><Link className="button button-ghost" href="/#discover">Explore requests</Link></div>}
    </section>
    <p className="payment-note">Saved requests are bookmarks only. Payment processing is not enabled, and Wishwell does not currently collect or transfer money.</p>
  </main>;
}
