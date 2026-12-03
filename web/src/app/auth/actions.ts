"use server";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function signIn(formData:FormData) {
  const email=String(formData.get("email") ?? "").trim();
  const password=String(formData.get("password") ?? "");
  if(!email || !password) redirect("/auth?error=missing");
  const supabase=await createClient();
  const {error}=await supabase.auth.signInWithPassword({email,password});
  if(error) redirect("/auth?error=credentials");
  redirect("/dashboard");
}
export async function signUp(formData:FormData) {
  const displayName=String(formData.get("displayName") ?? "").trim();
  const email=String(formData.get("email") ?? "").trim();
  const password=String(formData.get("password") ?? "");
  if(!displayName || !email || password.length<8) redirect("/auth?error=invalid");
  const supabase=await createClient();
  const siteUrl=process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";
  const {error}=await supabase.auth.signUp({email,password,options:{data:{display_name:displayName},emailRedirectTo:`${siteUrl}/auth/callback`}});
  if(error) redirect("/auth?error=signup");
  redirect("/auth?check-email=1");
}
export async function signOut() {
  const supabase=await createClient();
  await supabase.auth.signOut();
  redirect("/");
}
