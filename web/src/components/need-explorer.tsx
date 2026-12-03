"use client";

import { useMemo,useState } from "react";
import Link from "next/link";
import type { Need } from "@/lib/types";
import { SaveNeedButton } from "@/components/save-need-button";

const categories=["All","Education","Creative","Essential","Community"] as const;

function amount(value:number,currency:string) {
  try {
    return new Intl.NumberFormat("en-US",{style:"currency",currency:currency.trim() || "USD",maximumFractionDigits:0}).format(Number(value));
  } catch {
    return `${Number(value).toLocaleString("en-US")} ${currency.trim()}`;
  }
}

type Props={needs:Need[];savedNeedIds:string[];isAuthenticated:boolean};

export function NeedExplorer({needs,savedNeedIds,isAuthenticated}:Props) {
  const [category,setCategory]=useState<(typeof categories)[number]>("All");
  const [query,setQuery]=useState("");
  const saved=new Set(savedNeedIds);
  const counts=useMemo(()=>Object.fromEntries(categories.map((item)=>[
    item,item==="All" ? needs.length : needs.filter((need)=>need.category===item).length,
  ])),[needs]);
  const filtered=useMemo(()=>{
    const normalized=query.trim().toLocaleLowerCase();
    return needs.filter((need)=>{
      const categoryMatch=category==="All" || need.category===category;
      const haystack=[need.title,need.story,need.item_description,need.country,need.city ?? "",need.profile?.display_name ?? ""].join(" ").toLocaleLowerCase();
      return categoryMatch && (!normalized || haystack.includes(normalized));
    });
  },[needs,category,query]);

  return <div className="need-explorer">
    <div className="explorer-toolbar">
      <div className="explorer-filters" role="group" aria-label="Filter requests">
        {categories.map((item)=><button key={item} type="button" className={category===item ? "explorer-filter active" : "explorer-filter"} aria-pressed={category===item} onClick={()=>setCategory(item)}>
          {item==="All" ? "All needs" : item}<span>{counts[item] ?? 0}</span>
        </button>)}
      </div>
      <label className="explorer-search"><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={(event)=>setQuery(event.target.value)} placeholder="Search needs or locations" aria-label="Search needs or locations" /></label>
    </div>
    {filtered.length ? <div className="need-grid">{filtered.map((need)=><article className="need-card" key={need.id}>
      <div className="need-card-top"><span className="avatar">{(need.profile?.display_name || "W").slice(0,1).toUpperCase()}</span><span className="need-owner"><Link href={`/people/${need.owner_id}`}><strong>{need.profile?.display_name || "Wishwell member"}</strong></Link><small>{[need.city,need.country].filter(Boolean).join(", ")}</small></span><span className="category">{need.category}</span></div>
      <div className="need-card-body"><h3>{need.title}</h3><p>{need.story.length>150 ? need.story.slice(0,150).trim()+"…" : need.story}</p>
        <div className="need-item"><small>SPECIFIC NEED</small><strong>{need.item_description}</strong></div>
        <div className="need-card-footer"><span>Published request</span><strong>{amount(need.target_amount,need.currency)}</strong></div>
        <div className="need-card-actions"><Link className="card-link" href={`/needs/${need.id}`}>View request <span>→</span></Link>
          <SaveNeedButton needId={need.id} isSaved={saved.has(need.id)} isAuthenticated={isAuthenticated}/>
        </div>
      </div></article>)}</div> : <div className="empty-feed"><span className="empty-icon">↗</span><h3>{needs.length ? "No requests match this search" : "No published needs to show yet"}</h3><p>{needs.length ? "Try another category or search phrase." : "New requests will appear here after they pass moderation."}</p></div>}
  </div>;
}
