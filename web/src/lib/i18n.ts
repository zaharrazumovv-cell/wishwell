import { cookies } from "next/headers";
export { t } from "@/lib/messages";
export type { Locale } from "@/lib/messages";
import type { Locale } from "@/lib/messages";

export async function getLocale():Promise<Locale>{
  const value=(await cookies()).get("wishwell-language")?.value;
  return value==="ru"||value==="be" ? value : "en";
}
