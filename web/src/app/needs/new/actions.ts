"use server";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const categories=["Education","Creative","Essential","Community"] as const;

export async function submitNeed(formData:FormData) {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/auth");

  const title=String(formData.get("title") ?? "").trim();
  const story=String(formData.get("story") ?? "").trim();
  const itemDescription=String(formData.get("item_description") ?? "").trim();
  const category=String(formData.get("category") ?? "");
  const country=String(formData.get("country") ?? "").trim();
  const city=String(formData.get("city") ?? "").trim();
  const targetAmount=Number(formData.get("target_amount"));

  if(title.length<10 || title.length>140 || story.length<30 || story.length>3000 ||
    itemDescription.length<5 || itemDescription.length>240 || !categories.includes(category as typeof categories[number]) ||
    country.length<2 || country.length>80 || city.length>80 ||
    !Number.isFinite(targetAmount) || targetAmount<=0 || targetAmount>1000000) {
    redirect("/needs/new?error=validation");
  }

  const {error}=await supabase.from("needs").insert({
    owner_id:user.id,
    title,
    story,
    item_description:itemDescription,
    category,
    country,
    city:city || null,
    target_amount:targetAmount,
    currency:"USD",
    status:"pending_review",
  });

  if(error) redirect("/needs/new?error=submit");
  revalidatePath("/");
  revalidatePath("/dashboard");
  redirect("/dashboard?submitted=1");
}
