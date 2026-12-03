import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { reviewNeed } from "./actions";
import { getLocale,t } from "@/lib/i18n";

type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};
const statuses=["all","pending_review","published","rejected","fulfilled"] as const;
type StatusFilter=(typeof statuses)[number];

function date(value:string,locale:"en"|"ru"|"be") {
  return new Date(value).toLocaleString(locale==="ru"?"ru-RU":locale==="be"?"be-BY":"en-GB",{dateStyle:"medium",timeStyle:"short"});
}
function money(value:number,currency:string,locale:"en"|"ru"|"be") {
  try { return new Intl.NumberFormat(locale==="ru"?"ru-RU":locale==="be"?"be-BY":"en-US",{style:"currency",currency:currency.trim() || "USD",maximumFractionDigits:0}).format(Number(value)); }
  catch { return `${Number(value).toLocaleString()} ${currency.trim()}`; }
}

export default async function AdminPage({searchParams}:Props) {
  const [params,locale]=await Promise.all([searchParams,getLocale()]);
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return <main className="container auth-page"><section className="auth-card"><h1>Admin setup required</h1><p>Supabase is not configured for this deployment.</p></section></main>;
  }
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/auth");
  if(user.app_metadata?.role!=="admin") {
    return <main className="container auth-page"><section className="auth-card"><div className="eyebrow"><span /> {t(locale,"adminEyebrow")}</div><h1>{t(locale,"accessDenied")}</h1><p>{t(locale,"adminOnly")}</p><Link className="back-link" href="/">← {t(locale,"backWishwell")}</Link></section></main>;
  }

  const [{data:needs,error:needsError},{data:audit}]=await Promise.all([
    supabase.from("needs").select("id,owner_id,title,story,item_description,category,country,city,target_amount,currency,status,rejection_reason,created_at").order("created_at",{ascending:false}).limit(250),
    supabase.from("audit_logs").select("id,action,entity_type,entity_id,details,created_at").order("created_at",{ascending:false}).limit(30),
  ]);
  const rows=needs ?? [];
  const ownerIds=[...new Set(rows.map((row)=>row.owner_id))];
  const {data:profiles}=ownerIds.length ? await supabase.from("profiles").select("id,display_name").in("id",ownerIds) : {data:[]};
  const names=new Map((profiles ?? []).map((profile)=>[profile.id,profile.display_name]));
  const count=(status:string)=>rows.filter((row)=>row.status===status).length;
  const result=typeof params.result==="string" ? params.result : null;
  const messages:Record<string,string>={published:t(locale,"reviewPublished"),rejected:t(locale,"reviewRejected"),denied:t(locale,"reviewDenied"),reason:t(locale,"reviewReason"),invalid:t(locale,"reviewInvalid"),failed:t(locale,"reviewFailed")};
  const statusValue=typeof params.status==="string" ? params.status : "all";
  const activeStatus=(statuses as readonly string[]).includes(statusValue) ? statusValue as StatusFilter : "all";
  const query=typeof params.q==="string" ? params.q.trim().slice(0,100) : "";
  const visible=rows.filter((row)=>{
    const statusMatch=activeStatus==="all" || row.status===activeStatus;
    const searchText=[row.title,row.story,row.item_description,row.country,row.city ?? "",names.get(row.owner_id) ?? ""].join(" ").toLocaleLowerCase();
    return statusMatch && (!query || searchText.includes(query.toLocaleLowerCase()));
  });
  const tabLabels:Record<StatusFilter,string>={all:t(locale,"allStatuses"),pending_review:t(locale,"pendingTab"),published:t(locale,"publishedTab"),rejected:t(locale,"rejectedTab"),fulfilled:t(locale,"fulfilledTab")};
  const statusCounts:Record<StatusFilter,number>={all:rows.length,pending_review:count("pending_review"),published:count("published"),rejected:count("rejected"),fulfilled:count("fulfilled")};
  const statusLabels:Record<string,string>={pending_review:t(locale,"statusPending"),published:t(locale,"statusPublished"),rejected:t(locale,"statusRejected"),fulfilled:t(locale,"statusFulfilled"),draft:t(locale,"statusDraft"),archived:t(locale,"statusArchived")};

  return <main className="container admin-page">
    <div className="dashboard-heading"><div><div className="eyebrow"><span /> {t(locale,"adminEyebrow")}</div><h1>{t(locale,"adminTitle")}</h1><p>{t(locale,"adminIntro")}</p></div><div className="admin-account"><span>{user.email}</span><Link href="/dashboard">{t(locale,"account")} ↗</Link><Link href={`/admin?status=${activeStatus}${query ? `&q=${encodeURIComponent(query)}` : ""}`}>{t(locale,"refresh")} ↻</Link></div></div>
    {result && messages[result] ? <div className={result==="published"||result==="rejected" ? "notice" : "error-notice"}>{messages[result]}</div> : null}
    <section className="stats-grid admin-stats"><article><small>{t(locale,"awaitingReview")}</small><strong>{count("pending_review")}</strong></article><article><small>{t(locale,"published")}</small><strong>{count("published")}</strong></article><article><small>{t(locale,"rejected")}</small><strong>{count("rejected")}</strong></article><article><small>{t(locale,"fulfilled")}</small><strong>{count("fulfilled")}</strong></article></section>
    <section className="admin-panel">
      <div className="section-title"><h2>{t(locale,"incoming")}</h2><span>{rows.length} {t(locale,"loaded")}</span></div>
      <nav className="admin-status-tabs" aria-label="Filter moderation requests">
        {statuses.map((status)=><Link key={status} className={activeStatus===status ? "active" : ""} href={`/admin?status=${status}${query ? `&q=${encodeURIComponent(query)}` : ""}`}>{tabLabels[status]} <span>{statusCounts[status]}</span></Link>)}
      </nav>
      <form method="get" className="admin-filter-form"><input type="hidden" name="status" value={activeStatus}/><input name="q" defaultValue={query} placeholder={t(locale,"searchRequests")} aria-label={t(locale,"searchRequests")}/><button className="button button-ghost button-small" type="submit">{t(locale,"searchButton")}</button>{query ? <Link className="back-link" href={`/admin?status=${activeStatus}`}>{t(locale,"clearSearch")}</Link> : null}</form>
      {needsError ? <div className="error-notice">{t(locale,"adminLoadError")}</div> : null}
      {visible.length ? <div className="admin-request-list">{visible.map((row)=>{
        const author=names.get(row.owner_id) || t(locale,"member");
        const location=[row.city,row.country].filter(Boolean).join(", ");
        const pending=row.status==="pending_review";
        return <article className="admin-request" key={row.id}>
          <div className="admin-request-heading"><div><span className="category">{t(locale,({Education:"education",Creative:"creative",Essential:"essential",Community:"community"} as Record<string,string>)[row.category] || row.category)}</span><h3>{row.title}</h3><small>{t(locale,"by")} {author} · {location || t(locale,"locationMissing")} · {date(row.created_at,locale)}</small></div><span className={`status status-${row.status}`}>{statusLabels[row.status] || row.status.replaceAll("_"," ")}</span></div>
          <div className="admin-request-details"><div><small>{t(locale,"specificNeed")}</small><p>{row.item_description}</p><small>{t(locale,"theStory")}</small><p className="admin-story">{row.story}</p>{row.rejection_reason ? <p className="admin-reason">{row.rejection_reason}</p> : null}</div><aside><small>{t(locale,"targetAmount")}</small><strong>{money(row.target_amount,row.currency,locale)}</strong><small>{t(locale,"requestId")}</small><code>{row.id}</code></aside></div>
          {pending ? <div className="admin-review-actions">
            <form action={reviewNeed}><input type="hidden" name="need_id" value={row.id}/><input type="hidden" name="decision" value="published"/><button className="button button-primary button-small" type="submit">{t(locale,"approve")}</button></form>
            <form action={reviewNeed} className="admin-reject-form"><input type="hidden" name="need_id" value={row.id}/><input type="hidden" name="decision" value="rejected"/><input name="reason" required minLength={5} maxLength={500} placeholder={t(locale,"rejectionPlaceholder")}/><button className="button button-ghost button-small" type="submit">{t(locale,"reject")}</button></form>
          </div> : null}
        </article>;
      })}</div> : <div className="empty-feed"><h3>{t(locale,"noRequestsAdmin")}</h3><p>{t(locale,"newSubmissions")}</p></div>}
    </section>
    <section className="admin-panel"><div className="section-title"><h2>{t(locale,"moderationActivity")}</h2><span>{t(locale,"latestActions")}</span></div>
      {audit?.length ? <div className="audit-list">{audit.map((entry)=><article key={entry.id}><div><strong>{entry.action==="need_published" ? t(locale,"publishedTab") : entry.action==="need_rejected" ? t(locale,"rejectedTab") : entry.action} · {entry.details?.title || "Request"}</strong><small>{entry.entity_id || ""}</small></div><time>{date(entry.created_at,locale)}</time></article>)}</div> : <div className="empty-feed"><p>{t(locale,"noActivity")}</p></div>}
    </section>
  </main>;
}
