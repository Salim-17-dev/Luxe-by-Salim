import { supabase } from "../../lib/supabaseClient";
import { demoInstagramPosts } from "./demoData";

export async function fetchInstagramGallery() {
  const profile_url =
    import.meta.env.VITE_INSTAGRAM_URL || "https://www.instagram.com/luxebysalim.ma";

  const { data, error } = await supabase
    .from("instagram_posts")
    .select("*")
    .eq("is_active", true)
    .order("sort_order", { ascending: true });

  if (error || !data || data.length === 0) {
    console.info("[fetchInstagramGallery] falling back to demo data:", error?.message || "No instagram posts");
    return { profile_url, posts: demoInstagramPosts.map((post) => ({ ...post, image_url: post.image_url, link_url: profile_url, caption: post.caption })) };
  }

  const posts = (data || []).map((post) => {
    const src = post.image_path || post.image || post.image_url || "";
    const image_url = src
      ? src.startsWith("http")
        ? src
        : `${import.meta.env.VITE_SUPABASE_URL}/storage/v1/object/public/instagram/${src}`
      : null;

    return {
      id: post.id,
      image_url,
      link_url: post.link_url || post.url || post.link || profile_url,
      caption: post.caption || null,
    };
  });

  return { profile_url, posts };
}
