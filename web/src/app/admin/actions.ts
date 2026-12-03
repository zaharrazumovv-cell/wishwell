"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export async function reviewNeed(formData:FormData) {
  const id=String(formData.get("need_id") ?? "");
  const decision=String(formData.get("decision") ?? "");
  const reason=String(formData.get("reason") ?? "").trim();
  if(!/^[0-9a-f-]{36}$/i.test(id) || !["published","rejected"].includes(decision)) redirect("/admin?result=invalid");
  if(decision==="rejected" && (reason.length<5 || reason.length>500)) redirect("/admin?result=reason");

  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user || user.app_metadata?.role!=="admin") redirect("/admin?result=denied");

  const {error}=await supabase.rpc("admin_review_need",{
    p_need_id:id,
    p_decision:decision,
    p_reason:decision==="rejected" ? reason : null,
  });
  if(error) redirect("/admin?result=failed");

  revalidatePath("/");
  revalidatePath("/admin");
  revalidatePath("/dashboard");
  redirect(`/admin?result=${decision}`);
}
