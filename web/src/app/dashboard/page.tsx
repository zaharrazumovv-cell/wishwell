import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/app/auth/actions";
import { SaveNeedButton } from "@/components/save-need-button";
import { updateProfile } from "./actions";
import { getLocale,t } from "@/lib/i18n";

type DashboardProps={searchParams:Promise<Record<string,string|string[]|undefined>>};

export default async function DashboardPage({searchParams}:DashboardProps) {
  const [params,locale]=await Promise.all([searchParams,getLocale()]);
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return <main className="container auth-page"><section className="auth-card"><h1>Account setup required</h1><p>Supabase environment variables have not been configured for this deployment.</p></section></main>;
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
  const profileMessages:Record<string,string>={updated:t(locale,"profileUpdated"),invalid:t(locale,"profileInvalid"),failed:t(locale,"profileFailed")};
  const count=(status:string)=>requests.filter((need)=>need.status===status).length;
  const statusLabels:Record<string,string>={pending_review:t(locale,"statusPending"),published:t(locale,"statusPublished"),rejected:t(locale,"statusRejected"),fulfilled:t(locale,"statusFulfilled"),draft:t(locale,"statusDraft"),archived:t(locale,"statusArchived")};
  return <main className="container dashboard-page">
    <div className="dashboard-heading"><div><div className="eyebrow"><span /> {t(locale,"dashboardEyebrow")}</div><h1>{t(locale,"account")}</h1><p>{t(locale,"dashboardIntro")}</p></div><div className="dashboard-actions"><Link className="button button-primary button-small" href="/needs/new">{t(locale,"createRequest")} ↗</Link><form action={signOut}><button className="button button-ghost" type="submit">{t(locale,"signOut")}</button></form></div></div>
    <section className="account-panel"><span className="avatar avatar-large">{(profile?.display_name || "W").slice(0,1).toUpperCase()}</span><div><small>{t(locale,"signedInAs")}</small><strong>{profile?.display_name || t(locale,"member")}</strong><span>{user.email}</span></div><Link className="button button-primary button-small" href="/needs/new">{t(locale,"shareWish")} ↗</Link></section>
    {error ? <div className="error-notice">{t(locale,"requestsFailed")}</div> : null}
    {savedError ? <div className="error-notice">{t(locale,"savedFailed")}</div> : null}
    {submittedNotice ? <div className="notice">{t(locale,"requestSubmitted")}</div> : null}
    {profileResult && profileMessages[profileResult] ? <div className={profileResult==="updated" ? "notice" : "error-notice"}>{profileMessages[profileResult]}</div> : null}
    <section className="profile-edit-panel">
      <div className="section-title"><h2>{t(locale,"publicProfile")}</h2><span>{t(locale,"visibleVisitors")}</span></div>
      <p className="profile-edit-intro">{t(locale,"profileIntro")}</p>
      <form action={updateProfile} className="request-form profile-edit-form">
        <div className="form-row">
          <label>{t(locale,"displayName")}<input name="display_name" required minLength={1} maxLength={80} defaultValue={profile?.display_name || ""}/></label>
          <label>{t(locale,"country")}<input name="country" maxLength={80} defaultValue={profile?.country || ""}/></label>
        </div>
        <label>{t(locale,"shortBio")}<textarea name="bio" rows={3} maxLength={500} defaultValue={profile?.bio || ""} placeholder={t(locale,"optionalBio")}/></label>
        <button className="button button-primary" type="submit">{t(locale,"saveProfile")}</button>
      </form>
    </section>
    <section className="stats-grid" aria-label="Request summary"><article><small>{t(locale,"allRequests")}</small><strong>{requests.length}</strong></article><article><small>{t(locale,"published")}</small><strong>{count("published")}</strong></article><article><small>{t(locale,"underReview")}</small><strong>{count("pending_review")}</strong></article><article><small>{t(locale,"savedRequests")}</small><strong>{savedRequests.length}</strong></article></section>
    <div className="section-title"><h2>{t(locale,"yourRequests")}</h2><span>{requests.length} {t(locale,"total")}</span></div>
    {requests.length ? <div className="dashboard-list">{requests.map((need)=><article key={need.id}><div><h3>{need.title}</h3><small>{new Date(need.created_at).toLocaleDateString(locale==="ru"?"ru-RU":locale==="be"?"be-BY":"en-GB")}</small></div><span className={`status status-${need.status}`}>{statusLabels[need.status] || need.status.replaceAll("_"," ")}</span>{need.status==="published" ? <Link href={`/needs/${need.id}`}>{t(locale,"openNeed")} ↗</Link> : null}</article>)}</div> : <div className="empty-feed"><h3>{t(locale,"noRequests")}</h3><p>{t(locale,"yourRequestsAppear")}</p><Link className="button button-primary" href="/needs/new">{t(locale,"createFirst")}</Link></div>}
    <section className="saved-section"><div className="section-title"><h2>{t(locale,"saved")}</h2><span>{savedRequests.length} {t(locale,"savedCount")}</span></div>
      {savedRequests.length ? <div className="saved-list">{savedRequests.map((need)=><article key={need.id}><div><Link href={`/needs/${need.id}`}>{need.title}</Link><small>{[need.city,need.country].filter(Boolean).join(", ")}</small></div><strong>{new Intl.NumberFormat(locale==="ru"?"ru-RU":locale==="be"?"be-BY":"en-US",{style:"currency",currency:need.currency?.trim() || "USD",maximumFractionDigits:0}).format(Number(need.target_amount))}</strong><SaveNeedButton needId={need.id} isSaved isAuthenticated returnTo="/dashboard" locale={locale}/></article>)}</div> : <div className="empty-feed"><h3>{t(locale,"noSaved")}</h3><p>{t(locale,"saveToKeep")}</p><Link className="button button-ghost" href="/#discover">{t(locale,"exploreRequests")}</Link></div>}
    </section>
    <section className="support-history-panel"><div className="section-title"><h2>{t(locale,"supportHistory")}</h2><span>{t(locale,"paymentsOff")}</span></div><div className="empty-feed"><h3>{t(locale,"noSupport")}</h3><p>{t(locale,"bookmarksOnly")}</p></div></section>
    <p className="supporter-note">{t(locale,"supporterNote")}</p>
  </main>;
}
