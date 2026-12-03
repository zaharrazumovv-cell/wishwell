"use client";

import { useMemo,useState } from "react";
import Link from "next/link";
import type { Need } from "@/lib/types";
import type { Locale } from "@/lib/messages";
import { t } from "@/lib/messages";
import { SaveNeedButton } from "@/components/save-need-button";

const categories=["All","Education","Creative","Essential","Community"] as const;
const categoryKey:Record<string,string>={Education:"education",Creative:"creative",Essential:"essential",Community:"community"};

function amount(value:number,currency:string,locale:Locale) {
  try { return new Intl.NumberFormat(locale==="ru"?"ru-RU":locale==="be"?"be-BY":"en-US",{style:"currency",currency:currency.trim() || "USD",maximumFractionDigits:0}).format(Number(value)); }
  catch { return `${Number(value).toLocaleString()} ${currency.trim()}`; }
}

type Props={needs:Need[];savedNeedIds:string[];isAuthenticated:boolean;locale:Locale};

export function NeedExplorer({needs,savedNeedIds,isAuthenticated,locale}:Props) {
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
      <div className="explorer-filters" role="group" aria-label={t(locale,"discover")}>
        {categories.map((item)=><button key={item} type="button" className={category===item ? "explorer-filter active" : "explorer-filter"} aria-pressed={category===item} onClick={()=>setCategory(item)}>
          {item==="All" ? t(locale,"filterAll") : t(locale,categoryKey[item])}<span>{counts[item] ?? 0}</span>
        </button>)}
      </div>
      <label className="explorer-search"><span aria-hidden="true">⌕</span><input type="search" value={query} onChange={(event)=>setQuery(event.target.value)} placeholder={t(locale,"search")} aria-label={t(locale,"search")} /></label>
    </div>
    {filtered.length ? <div className="need-grid">{filtered.map((need)=><article className="need-card" key={need.id}>
      <div className="need-card-top"><span className="avatar">{(need.profile?.display_name || "W").slice(0,1).toUpperCase()}</span><span className="need-owner"><Link href={`/people/${need.owner_id}`}><strong>{need.profile?.display_name || t(locale,"member")}</strong></Link><small>{[need.city,need.country].filter(Boolean).join(", ")}</small></span><span className="category">{t(locale,categoryKey[need.category] || need.category)}</span></div>
      <div className="need-card-body"><h3>{need.title}</h3><p>{need.story.length>150 ? need.story.slice(0,150).trim()+"…" : need.story}</p>
        <div className="need-item"><small>{t(locale,"specificNeed").toUpperCase()}</small><strong>{need.item_description}</strong></div>
        <div className="need-card-footer"><span>{t(locale,"published")}</span><strong>{amount(need.target_amount,need.currency,locale)}</strong></div>
        <div className="need-card-actions"><Link className="card-link" href={`/needs/${need.id}`}>{t(locale,"openNeed")} <span>→</span></Link>
          <SaveNeedButton needId={need.id} isSaved={saved.has(need.id)} isAuthenticated={isAuthenticated} locale={locale}/>
        </div>
      </div></article>)}</div> : <div className="empty-feed"><span className="empty-icon">↗</span><h3>{needs.length ? t(locale,"emptySearch") : t(locale,"emptyFeed")}</h3><p>{t(locale,"tryAnother")}</p></div>}
  </div>;
}
