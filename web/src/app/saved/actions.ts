"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function safeReturnPath(value:FormDataEntryValue|null) {
  const path=String(value ?? "/");
  return path.startsWith("/") && !path.startsWith("//") ? path : "/";
}

export async function saveNeed(formData:FormData) {
  const needId=String(formData.get("need_id") ?? "");
  const returnTo=safeReturnPath(formData.get("return_to"));
  if(!uuidPattern.test(needId)) redirect(returnTo);
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/auth?intent=save");
  const {error}=await supabase.from("saved_needs").insert({user_id:user.id,need_id:needId});
  if(error && error.code!=="23505") redirect(`${returnTo}?save=failed`);
  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath(`/needs/${needId}`);
}

export async function removeSavedNeed(formData:FormData) {
  const needId=String(formData.get("need_id") ?? "");
  const returnTo=safeReturnPath(formData.get("return_to"));
  if(!uuidPattern.test(needId)) redirect(returnTo);
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/auth");
  const {error}=await supabase.from("saved_needs").delete().eq("user_id",user.id).eq("need_id",needId);
  if(error) redirect(`${returnTo}?save=failed`);
  revalidatePath("/");
  revalidatePath("/dashboard");
  revalidatePath(`/needs/${needId}`);
}
