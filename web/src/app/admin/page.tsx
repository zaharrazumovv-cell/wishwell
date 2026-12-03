import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { reviewNeed } from "./actions";

type Props={searchParams:Promise<Record<string,string|string[]|undefined>>};

function date(value:string) {
  return new Date(value).toLocaleString("en-GB",{dateStyle:"medium",timeStyle:"short"});
}
function money(value:number,currency:string) {
  try { return new Intl.NumberFormat("en-US",{style:"currency",currency:currency.trim() || "USD",maximumFractionDigits:0}).format(Number(value)); }
  catch { return `${Number(value).toLocaleString("en-US")} ${currency.trim()}`; }
}

export default async function AdminPage({searchParams}:Props) {
  if(!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return <main className="container auth-page"><section className="auth-card"><h1>Admin setup required</h1><p>Supabase is not configured for this deployment.</p></section></main>;
  }
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/auth");
  if(user.app_metadata?.role!=="admin") {
    return <main className="container auth-page"><section className="auth-card"><div className="eyebrow"><span /> WISHWELL CONTROL CENTER</div><h1>Access denied</h1><p>Administrator permissions are required to open this workspace.</p><Link className="back-link" href="/">← Back to Wishwell</Link></section></main>;
  }

  const params=await searchParams;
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
  const messages:Record<string,string>={published:"Request approved and published.",rejected:"Request rejected and recorded.",denied:"Access denied.",reason:"A rejection reason must contain 5–500 characters.",invalid:"The review request was invalid.",failed:"The moderation action failed. Check the request and try again."};

  return <main className="container admin-page">
    <div className="dashboard-heading"><div><div className="eyebrow"><span /> WISHWELL CONTROL CENTER</div><h1>Moderation workspace.</h1><p>Review incoming needs and maintain a transparent moderation history.</p></div><div className="admin-account"><span>{user.email}</span><Link href="/dashboard">My account ↗</Link></div></div>
    {result && messages[result] ? <div className={result==="published"||result==="rejected" ? "notice" : "error-notice"}>{messages[result]}</div> : null}
    <section className="stats-grid admin-stats"><article><small>Awaiting review</small><strong>{count("pending_review")}</strong></article><article><small>Published</small><strong>{count("published")}</strong></article><article><small>Rejected</small><strong>{count("rejected")}</strong></article><article><small>Fulfilled</small><strong>{count("fulfilled")}</strong></article></section>
    <section className="admin-panel"><div className="section-title"><h2>Incoming requests</h2><span>{rows.length} loaded · latest 250</span></div>
      {needsError ? <div className="error-notice">Could not load requests. Check the administrator database policy.</div> : null}
      {rows.length ? <div className="admin-request-list">{rows.map((row)=>{
        const author=names.get(row.owner_id) || "Wishwell member";
        const location=[row.city,row.country].filter(Boolean).join(", ");
        const pending=row.status==="pending_review";
        return <article className="admin-request" key={row.id}>
          <div className="admin-request-heading"><div><span className="category">{row.category}</span><h3>{row.title}</h3><small>By {author} · {location || "Location not specified"} · {date(row.created_at)}</small></div><span className={`status status-${row.status}`}>{row.status.replaceAll("_"," ")}</span></div>
          <div className="admin-request-details"><div><small>Specific need</small><p>{row.item_description}</p><small>Story</small><p className="admin-story">{row.story}</p>{row.rejection_reason ? <p className="admin-reason">Rejection reason: {row.rejection_reason}</p> : null}</div><aside><small>Target amount</small><strong>{money(row.target_amount,row.currency)}</strong><small>Request ID</small><code>{row.id}</code></aside></div>
          {pending ? <div className="admin-review-actions">
            <form action={reviewNeed}><input type="hidden" name="need_id" value={row.id}/><input type="hidden" name="decision" value="published"/><button className="button button-primary button-small" type="submit">Approve & publish</button></form>
            <form action={reviewNeed} className="admin-reject-form"><input type="hidden" name="need_id" value={row.id}/><input type="hidden" name="decision" value="rejected"/><input name="reason" required minLength={5} maxLength={500} placeholder="Reason for rejection (5–500 characters)"/><button className="button button-ghost button-small" type="submit">Reject</button></form>
          </div> : null}
        </article>;
      })}</div> : <div className="empty-feed"><h3>No requests found</h3><p>New submissions will appear here after users send them for moderation.</p></div>}
    </section>
    <section className="admin-panel"><div className="section-title"><h2>Moderation activity</h2><span>Latest 30 actions</span></div>
      {audit?.length ? <div className="audit-list">{audit.map((entry)=><article key={entry.id}><div><strong>{entry.action==="need_published" ? "Published" : entry.action==="need_rejected" ? "Rejected" : entry.action} · {entry.details?.title || "Request"}</strong><small>{entry.entity_id || ""}</small></div><time>{date(entry.created_at)}</time></article>)}</div> : <div className="empty-feed"><p>No moderation activity recorded yet.</p></div>}
    </section>
  </main>;
}
