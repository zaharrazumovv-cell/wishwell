"use client";

import Link from "next/link";
import { removeSavedNeed,saveNeed } from "@/app/saved/actions";
import type { Locale } from "@/lib/messages";
import { t } from "@/lib/messages";

type Props={needId:string;isSaved:boolean;isAuthenticated:boolean;returnTo?:string;locale?:Locale};

export function SaveNeedButton({needId,isSaved,isAuthenticated,returnTo="/",locale="en"}:Props) {
  if(!isAuthenticated) return <Link className="save-button" href="/auth?intent=save">{t(locale,"signInSave")}</Link>;
  return <form action={isSaved ? removeSavedNeed : saveNeed} className="save-form">
    <input type="hidden" name="need_id" value={needId}/>
    <input type="hidden" name="return_to" value={returnTo}/>
    <button className={isSaved ? "save-button is-saved" : "save-button"} type="submit" aria-pressed={isSaved}>
      <span aria-hidden="true">{isSaved ? "✓" : "＋"}</span>{isSaved ? t(locale,"savedRemove") : t(locale,"saveRequest")}
    </button>
  </form>;
}
