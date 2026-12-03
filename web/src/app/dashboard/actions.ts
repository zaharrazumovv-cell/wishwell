"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function updateProfile(formData:FormData) {
  const displayName=String(formData.get("display_name") ?? "").trim();
  const country=String(formData.get("country") ?? "").trim();
  const bio=String(formData.get("bio") ?? "").trim();

  if(displayName.length<1 || displayName.length>80 || country.length>80 || bio.length>500) {
    redirect("/dashboard?profile=invalid");
  }

  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/auth");

  const {error}=await supabase.from("profiles").update({
    display_name:displayName,
    country:country || null,
    bio:bio || null,
  }).eq("id",user.id);

  if(error) redirect("/dashboard?profile=failed");
  revalidatePath("/dashboard");
  revalidatePath(`/people/${user.id}`);
  redirect("/dashboard?profile=updated");
}
