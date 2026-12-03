"use client";

import { setLanguage } from "@/app/language/actions";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/messages";

export function LanguageSwitcher({locale}:{locale:Locale}) {
  const pathname=usePathname() || "/";
  return <form action={setLanguage} className="language-switcher">
    <input type="hidden" name="returnTo" value={pathname}/>
    <label className="sr-only" htmlFor="wishwell-language">Language</label>
    <select id="wishwell-language" name="language" defaultValue={locale} onChange={(event)=>event.currentTarget.form?.requestSubmit()} aria-label="Choose language">
      <option value="en">EN</option><option value="ru">RU</option><option value="be">BE</option>
    </select>
  </form>;
}
