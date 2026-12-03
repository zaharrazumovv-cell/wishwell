"use client";

import Link from "next/link";
import { removeSavedNeed,saveNeed } from "@/app/saved/actions";

type Props={needId:string;isSaved:boolean;isAuthenticated:boolean;returnTo?:string};

export function SaveNeedButton({needId,isSaved,isAuthenticated,returnTo="/"}:Props) {
  if(!isAuthenticated) return <Link className="save-button" href="/auth?intent=save">Sign in to save</Link>;
  return <form action={isSaved ? removeSavedNeed : saveNeed} className="save-form">
    <input type="hidden" name="need_id" value={needId}/>
    <input type="hidden" name="return_to" value={returnTo}/>
    <button className={isSaved ? "save-button is-saved" : "save-button"} type="submit" aria-pressed={isSaved}>
      <span aria-hidden="true">{isSaved ? "✓" : "＋"}</span>{isSaved ? "Saved · remove" : "Save request"}
    </button>
  </form>;
}
