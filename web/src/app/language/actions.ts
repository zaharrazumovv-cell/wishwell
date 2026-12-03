"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export async function setLanguage(formData:FormData) {
  const language=String(formData.get("language") ?? "en");
  const locale=language==="ru" || language==="be" ? language : "en";
  const returnTo=String(formData.get("returnTo") ?? "/");
  const safePath=returnTo.startsWith("/") && !returnTo.startsWith("//") ? returnTo : "/";
  (await cookies()).set("wishwell-language",locale,{httpOnly:true,sameSite:"lax",secure:process.env.NODE_ENV==="production",path:"/",maxAge:60*60*24*365});
  redirect(safePath);
}
