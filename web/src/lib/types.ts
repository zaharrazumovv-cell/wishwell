export type NeedStatus = "draft" | "pending_review" | "published" | "rejected" | "fulfilled" | "archived";
export interface Need {
  id: string; owner_id: string; title: string; story: string; item_description: string;
  category: "Education" | "Creative" | "Essential" | "Community"; country: string;
  city: string | null; target_amount: number; currency: string; created_at: string;
  profile?: { display_name: string } | null;
}
