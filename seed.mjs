/**
 * Bella Luxe — Supabase Seed Script (v2 — matches actual DB schema)
 *
 * Actual confirmed columns:
 * - categories:      id, name(jsonb), slug, is_active, image, description, created_at
 *                    (parent_id, display_order may not exist — skip)
 * - products:        id, name(jsonb), slug, price, stock, category_id, is_active,
 *                    is_featured, sku, description(jsonb), sale_price, created_at
 * - product_images:  id, product_id, image_url, sort_order, created_at
 * - banners:         id, title(jsonb), subtitle(jsonb), image, sort_order, is_active, created_at
 * - instagram_posts: id, image, sort_order, is_active, caption, created_at
 * - orders:          id, order_number, customer_name, customer_phone, customer_city,
 *                    customer_address, total, subtotal, shipping, discount,
 *                    payment_method, payment_status, order_method, status, notes, created_at
 * - order_items:     id, order_id, product_id, product_name, unit_price, quantity,
 *                    total_price, created_at
 * - delivery_estimates: id, city, is_active, estimated_days, created_at
 * - promo_codes:     id, code, discount_type, discount_value, usage_limit, used_count,
 *                    is_active, expires_at, created_at
 * - contact_messages: id, name, email, phone, subject, message, is_read, created_at
 * - settings:        id, created_at, updated_at (NO key/value — skip for now)
 *
 * Run: node seed.mjs
 */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = "https://epzjkxslcqhaexipxxzf.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_T1G5tEAyz78iCc8hoRj4PA_a0gpllNk";
const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// ─── helpers ────────────────────────────────────────────────
const slug = (str) =>
  str
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min;
const pick = (arr) => arr[rand(0, arr.length - 1)];
const shuffle = (arr) => [...arr].sort(() => Math.random() - 0.5);

// ─── Image URLs (stable Pexels images) ──────────────────────
const JEWELRY_IMGS = [
  "https://images.pexels.com/photos/1458867/pexels-photo-1458867.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/2697787/pexels-photo-2697787.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1191531/pexels-photo-1191531.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/248077/pexels-photo-248077.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/2705756/pexels-photo-2705756.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1395306/pexels-photo-1395306.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1927259/pexels-photo-1927259.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/2253826/pexels-photo-2253826.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1454171/pexels-photo-1454171.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/3266700/pexels-photo-3266700.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1616096/pexels-photo-1616096.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/12064/pexels-photo-12064.jpeg?auto=compress&cs=tinysrgb&w=800",
];

const BAG_IMGS = [
  "https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/904350/pexels-photo-904350.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/2905238/pexels-photo-2905238.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1204464/pexels-photo-1204464.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/2081199/pexels-photo-2081199.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1308624/pexels-photo-1308624.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1637186/pexels-photo-1637186.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/2893820/pexels-photo-2893820.jpeg?auto=compress&cs=tinysrgb&w=800",
];

const GLASSES_IMGS = [
  "https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1362558/pexels-photo-1362558.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/3147528/pexels-photo-3147528.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/2316/pexels-photo-2316.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1036622/pexels-photo-1036622.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/46710/pexels-photo-46710.jpeg?auto=compress&cs=tinysrgb&w=800",
];

const LUGGAGE_IMGS = [
  "https://images.pexels.com/photos/2127733/pexels-photo-2127733.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1282316/pexels-photo-1282316.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/1049298/pexels-photo-1049298.jpeg?auto=compress&cs=tinysrgb&w=800",
  "https://images.pexels.com/photos/3943882/pexels-photo-3943882.jpeg?auto=compress&cs=tinysrgb&w=800",
];

const BANNER_IMGS = [
  "https://images.pexels.com/photos/2922673/pexels-photo-2922673.jpeg?auto=compress&cs=tinysrgb&w=1600",
  "https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=1600",
  "https://images.pexels.com/photos/1458867/pexels-photo-1458867.jpeg?auto=compress&cs=tinysrgb&w=1600",
  "https://images.pexels.com/photos/2765872/pexels-photo-2765872.jpeg?auto=compress&cs=tinysrgb&w=1600",
  "https://images.pexels.com/photos/2697787/pexels-photo-2697787.jpeg?auto=compress&cs=tinysrgb&w=1600",
  "https://images.pexels.com/photos/3791655/pexels-photo-3791655.jpeg?auto=compress&cs=tinysrgb&w=1600",
  "https://images.pexels.com/photos/1395306/pexels-photo-1395306.jpeg?auto=compress&cs=tinysrgb&w=1600",
  "https://images.pexels.com/photos/2705756/pexels-photo-2705756.jpeg?auto=compress&cs=tinysrgb&w=1600",
  "https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=1600",
  "https://images.pexels.com/photos/3266700/pexels-photo-3266700.jpeg?auto=compress&cs=tinysrgb&w=1600",
];

const INSTAGRAM_IMGS = [
  "https://images.pexels.com/photos/1458867/pexels-photo-1458867.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/1152077/pexels-photo-1152077.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/2697787/pexels-photo-2697787.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/701877/pexels-photo-701877.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/1395306/pexels-photo-1395306.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/1191531/pexels-photo-1191531.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/248077/pexels-photo-248077.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/2705756/pexels-photo-2705756.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/2127733/pexels-photo-2127733.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/1362558/pexels-photo-1362558.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/904350/pexels-photo-904350.jpeg?auto=compress&cs=tinysrgb&w=600",
  "https://images.pexels.com/photos/3266700/pexels-photo-3266700.jpeg?auto=compress&cs=tinysrgb&w=600",
];

// ─── Table check ─────────────────────────────────────────────
async function checkTable(table) {
  const { count, error } = await supabase
    .from(table)
    .select("*", { count: "exact", head: true });
  if (error) {
    console.log(`  ✗ ${table}: ${error.message}`);
    return 0;
  }
  console.log(`  ✓ ${table}: ${count} rows`);
  return count || 0;
}

// ─── 1. Seed categories ──────────────────────────────────────
async function seedCategories() {
  // Insert flat categories (no parent_id since column may not exist)
  const cats = [
    { name: { fr: "Bijoux", ar: "مجوهرات" }, slug: "bijoux", is_active: true, description: { fr: "Bijoux de luxe", ar: "مجوهرات فاخرة" } },
    { name: { fr: "Colliers", ar: "قلائد" }, slug: "colliers", is_active: true },
    { name: { fr: "Bracelets", ar: "أساور" }, slug: "bracelets", is_active: true },
    { name: { fr: "Boucles d'oreilles", ar: "أقراط" }, slug: "boucles-oreilles", is_active: true },
    { name: { fr: "Bagues", ar: "خواتم" }, slug: "bagues", is_active: true },
    { name: { fr: "Sacs", ar: "حقائب" }, slug: "sacs", is_active: true, description: { fr: "Sacs de luxe", ar: "حقائب فاخرة" } },
    { name: { fr: "Sacs à main", ar: "حقائب يد" }, slug: "sacs-a-main", is_active: true },
    { name: { fr: "Sacs bandoulière", ar: "حقائب كروس" }, slug: "sacs-bandouliere", is_active: true },
    { name: { fr: "Pochettes", ar: "حقائب صغيرة" }, slug: "pochettes", is_active: true },
    { name: { fr: "Lunettes", ar: "نظارات" }, slug: "lunettes", is_active: true, description: { fr: "Lunettes de luxe", ar: "نظارات فاخرة" } },
    { name: { fr: "Lunettes de soleil", ar: "نظارات شمسية" }, slug: "lunettes-de-soleil", is_active: true },
    { name: { fr: "Lunettes de vue", ar: "نظارات طبية" }, slug: "lunettes-de-vue", is_active: true },
    { name: { fr: "Valises Cabine", ar: "حقائب السفر" }, slug: "valises-cabine", is_active: true, description: { fr: "Valises de luxe", ar: "حقائب سفر فاخرة" } },
  ];

  const { data, error } = await supabase.from("categories").insert(cats).select();
  if (error) throw new Error(`categories: ${error.message}`);
  console.log(`  ✓ Inserted ${data.length} categories`);
  return Object.fromEntries(data.map((c) => [c.slug, c.id]));
}

// ─── 2. Seed products ────────────────────────────────────────
async function seedProducts(catMap) {
  const descriptions = {
    fr: [
      "Pièce incontournable de la collection, façonnée avec soin pour sublimer chaque tenue.",
      "Création artisanale de haute qualité, reflet d'un savoir-faire exceptionnel.",
      "Design élégant et raffiné, parfait pour les occasions spéciales comme le quotidien.",
      "Alliant modernité et tradition, ce bijou deviendra votre signature stylistique.",
      "Fabriqué avec les matériaux les plus nobles, pour une femme qui aime le luxe.",
      "Un classique revisité avec audace, pour toutes les femmes qui osent se distinguer.",
      "Finitions irréprochables, qualité premium — offrez-vous l'excellence.",
    ],
    ar: [
      "قطعة لا غنى عنها في المجموعة، مصنوعة بعناية لإبراز كل إطلالة.",
      "إبداع يدوي عالي الجودة، يعكس مهارة استثنائية.",
      "تصميم أنيق ومتطور، مثالي للمناسبات الخاصة والاستخدام اليومي.",
      "يجمع بين الحداثة والتقليد، لتكون هذه القطعة توقيعك الأسلوبي.",
      "مصنوع من أرقى المواد، للمرأة التي تحب الفخامة.",
      "كلاسيكية معادة بجرأة، لكل النساء اللواتي يجرأن على التميز.",
      "تشطيبات لا تشوبها شائبة، جودة ممتازة — امنحي نفسك التميز.",
    ],
  };

  const templates = [
    // COLLIERS
    { n: "Collier Lune Dorée", a: "قلادة القمر الذهبي", cat: "colliers", pMin: 120, pMax: 280, imgs: JEWELRY_IMGS, feat: true },
    { n: "Collier Étoile Filante", a: "قلادة النجمة", cat: "colliers", pMin: 150, pMax: 320, imgs: JEWELRY_IMGS },
    { n: "Collier Perle Nacrée", a: "قلادة اللؤلؤ", cat: "colliers", pMin: 200, pMax: 450, imgs: JEWELRY_IMGS, feat: true },
    { n: "Collier Chaîne Dorée Fine", a: "قلادة سلسلة ذهبية", cat: "colliers", pMin: 90, pMax: 180, imgs: JEWELRY_IMGS },
    { n: "Collier Papillon Élégant", a: "قلادة الفراشة", cat: "colliers", pMin: 130, pMax: 260, imgs: JEWELRY_IMGS },
    { n: "Collier Cœur Cristal", a: "قلادة القلب الكريستالي", cat: "colliers", pMin: 110, pMax: 220, imgs: JEWELRY_IMGS },
    { n: "Collier Zircon Luxe", a: "قلادة الزركون الفاخرة", cat: "colliers", pMin: 250, pMax: 550, imgs: JEWELRY_IMGS, feat: true },
    { n: "Collier Infinity Or", a: "قلادة اللانهاية الذهبية", cat: "colliers", pMin: 140, pMax: 290, imgs: JEWELRY_IMGS },
    { n: "Collier Rosace Baroque", a: "قلادة الوردة الباروكية", cat: "colliers", pMin: 180, pMax: 380, imgs: JEWELRY_IMGS },
    { n: "Collier Turquoise Bohème", a: "قلادة التيركواز", cat: "colliers", pMin: 95, pMax: 200, imgs: JEWELRY_IMGS },
    // BRACELETS
    { n: "Bracelet Jonc Doré", a: "سوار ذهبي", cat: "bracelets", pMin: 80, pMax: 180, imgs: JEWELRY_IMGS, feat: true },
    { n: "Bracelet Chaîne Argent", a: "سوار سلسلة فضية", cat: "bracelets", pMin: 70, pMax: 150, imgs: JEWELRY_IMGS },
    { n: "Bracelet Cristal Swarovski", a: "سوار كريستال سواروفسكي", cat: "bracelets", pMin: 220, pMax: 480, imgs: JEWELRY_IMGS, feat: true },
    { n: "Bracelet Manchette Luxe", a: "سوار كف فاخر", cat: "bracelets", pMin: 160, pMax: 350, imgs: JEWELRY_IMGS },
    { n: "Bracelet Perles Naturelles", a: "سوار خرز طبيعي", cat: "bracelets", pMin: 100, pMax: 220, imgs: JEWELRY_IMGS },
    { n: "Bracelet Charm Belle", a: "سوار تشارم", cat: "bracelets", pMin: 120, pMax: 260, imgs: JEWELRY_IMGS },
    { n: "Bracelet Tressé Or Rose", a: "سوار مضفر ذهب وردي", cat: "bracelets", pMin: 90, pMax: 190, imgs: JEWELRY_IMGS },
    { n: "Bracelet Tennis Diamant", a: "سوار تنس الماس", cat: "bracelets", pMin: 350, pMax: 700, imgs: JEWELRY_IMGS, feat: true },
    { n: "Bracelet Coquillage Doré", a: "سوار محار ذهبي", cat: "bracelets", pMin: 75, pMax: 160, imgs: JEWELRY_IMGS },
    // BOUCLES D'OREILLES
    { n: "Boucles Créoles Dorées", a: "أقراط دائرية ذهبية", cat: "boucles-oreilles", pMin: 60, pMax: 140, imgs: JEWELRY_IMGS },
    { n: "Boucles Pendantes Étoile", a: "أقراط معلقة نجمة", cat: "boucles-oreilles", pMin: 80, pMax: 170, imgs: JEWELRY_IMGS },
    { n: "Boucles Perle Baroque", a: "أقراط لؤلؤ باروكي", cat: "boucles-oreilles", pMin: 140, pMax: 290, imgs: JEWELRY_IMGS, feat: true },
    { n: "Boucles Clip Cristal", a: "أقراط كليب كريستال", cat: "boucles-oreilles", pMin: 75, pMax: 160, imgs: JEWELRY_IMGS },
    { n: "Boucles Goutte Ambre", a: "أقراط قطرة العنبر", cat: "boucles-oreilles", pMin: 110, pMax: 230, imgs: JEWELRY_IMGS },
    { n: "Boucles Chandelier Luxe", a: "أقراط ثريا فاخرة", cat: "boucles-oreilles", pMin: 200, pMax: 430, imgs: JEWELRY_IMGS, feat: true },
    { n: "Boucles Puce Diamant", a: "أقراط ألماس صغيرة", cat: "boucles-oreilles", pMin: 180, pMax: 380, imgs: JEWELRY_IMGS },
    { n: "Boucles Fleur Émail", a: "أقراط زهرة مينا", cat: "boucles-oreilles", pMin: 65, pMax: 130, imgs: JEWELRY_IMGS },
    // BAGUES
    { n: "Bague Solitaire Zircon", a: "خاتم سوليتير زركون", cat: "bagues", pMin: 180, pMax: 380, imgs: JEWELRY_IMGS, feat: true },
    { n: "Bague Alliance Dorée", a: "خاتم خطوبة ذهبي", cat: "bagues", pMin: 150, pMax: 320, imgs: JEWELRY_IMGS },
    { n: "Bague Midi Empilable", a: "خاتم ميدي", cat: "bagues", pMin: 55, pMax: 120, imgs: JEWELRY_IMGS },
    { n: "Bague Chevalière Femme", a: "خاتم سيغنيه", cat: "bagues", pMin: 120, pMax: 250, imgs: JEWELRY_IMGS },
    { n: "Bague Pierre de Lune", a: "خاتم حجر القمر", cat: "bagues", pMin: 160, pMax: 340, imgs: JEWELRY_IMGS },
    { n: "Bague Étoile Pavée", a: "خاتم نجمة مرصعة", cat: "bagues", pMin: 200, pMax: 420, imgs: JEWELRY_IMGS, feat: true },
    { n: "Bague Serpent Or", a: "خاتم ثعبان ذهبي", cat: "bagues", pMin: 140, pMax: 290, imgs: JEWELRY_IMGS },
    { n: "Bague Vintage Art Déco", a: "خاتم آرت ديكو عتيق", cat: "bagues", pMin: 220, pMax: 460, imgs: JEWELRY_IMGS },
    // SACS À MAIN
    { n: "Sac à Main Cuir Caramel", a: "حقيبة يد جلد كراميل", cat: "sacs-a-main", pMin: 350, pMax: 750, imgs: BAG_IMGS, feat: true },
    { n: "Sac Tote Luxe Noir", a: "حقيبة توت فاخرة سوداء", cat: "sacs-a-main", pMin: 280, pMax: 580, imgs: BAG_IMGS },
    { n: "Sac Structuré Beige", a: "حقيبة هيكلية بيج", cat: "sacs-a-main", pMin: 400, pMax: 850, imgs: BAG_IMGS, feat: true },
    { n: "Mini Sac Chaîne Dorée", a: "حقيبة صغيرة سلسلة ذهبية", cat: "sacs-a-main", pMin: 220, pMax: 460, imgs: BAG_IMGS },
    { n: "Sac Cabas Élégant", a: "حقيبة كاباس", cat: "sacs-a-main", pMin: 320, pMax: 680, imgs: BAG_IMGS },
    { n: "Sac Baguette Vintage", a: "حقيبة باغيت عتيقة", cat: "sacs-a-main", pMin: 260, pMax: 540, imgs: BAG_IMGS },
    { n: "Sac Croco Embossé", a: "حقيبة نمط التمساح", cat: "sacs-a-main", pMin: 480, pMax: 980, imgs: BAG_IMGS, feat: true },
    { n: "Sac Velours Bordeaux", a: "حقيبة مخمل بوردو", cat: "sacs-a-main", pMin: 300, pMax: 620, imgs: BAG_IMGS },
    { n: "Sac Python Doré", a: "حقيبة نقش ثعبان ذهبي", cat: "sacs-a-main", pMin: 550, pMax: 1100, imgs: BAG_IMGS },
    { n: "Sac Cuir Nude Premium", a: "حقيبة جلد لحمي فاخرة", cat: "sacs-a-main", pMin: 420, pMax: 880, imgs: BAG_IMGS },
    // SACS BANDOULIÈRE
    { n: "Sac Bandoulière Boho", a: "حقيبة كروس بوهو", cat: "sacs-bandouliere", pMin: 190, pMax: 390, imgs: BAG_IMGS },
    { n: "Sac Crossbody Cuir", a: "حقيبة كروس جلد", cat: "sacs-bandouliere", pMin: 240, pMax: 500, imgs: BAG_IMGS },
    { n: "Sac Bandoulière Matelassé", a: "حقيبة كروس مبطنة", cat: "sacs-bandouliere", pMin: 350, pMax: 720, imgs: BAG_IMGS, feat: true },
    { n: "Sac Messager Canvas", a: "حقيبة ساعي كانفاس", cat: "sacs-bandouliere", pMin: 160, pMax: 330, imgs: BAG_IMGS },
    { n: "Mini Bag Ceinture", a: "حقيبة حزام صغيرة", cat: "sacs-bandouliere", pMin: 120, pMax: 250, imgs: BAG_IMGS },
    // POCHETTES
    { n: "Pochette Soirée Dorée", a: "حقيبة سهرة ذهبية", cat: "pochettes", pMin: 150, pMax: 320, imgs: BAG_IMGS, feat: true },
    { n: "Pochette Argentée Clutch", a: "كلتش فضي", cat: "pochettes", pMin: 130, pMax: 280, imgs: BAG_IMGS },
    { n: "Pochette Paillettes Rose", a: "حقيبة بريق وردية", cat: "pochettes", pMin: 110, pMax: 230, imgs: BAG_IMGS },
    { n: "Pochette Velours Noir", a: "حقيبة مخمل سوداء", cat: "pochettes", pMin: 140, pMax: 290, imgs: BAG_IMGS },
    { n: "Pochette Satin Ivoire", a: "حقيبة ساتان عاجي", cat: "pochettes", pMin: 160, pMax: 340, imgs: BAG_IMGS },
    // LUNETTES DE SOLEIL
    { n: "Lunettes Aviateur Dorées", a: "نظارات طيار ذهبية", cat: "lunettes-de-soleil", pMin: 180, pMax: 380, imgs: GLASSES_IMGS, feat: true },
    { n: "Lunettes Cat Eye Vintage", a: "نظارات عين القطة", cat: "lunettes-de-soleil", pMin: 150, pMax: 320, imgs: GLASSES_IMGS },
    { n: "Lunettes Oversize Noir", a: "نظارات كبيرة سوداء", cat: "lunettes-de-soleil", pMin: 120, pMax: 260, imgs: GLASSES_IMGS, feat: true },
    { n: "Lunettes Ronde Écailles", a: "نظارات دائرية صدفية", cat: "lunettes-de-soleil", pMin: 140, pMax: 300, imgs: GLASSES_IMGS },
    { n: "Lunettes Shield Glamour", a: "نظارات شيلد غلامور", cat: "lunettes-de-soleil", pMin: 200, pMax: 420, imgs: GLASSES_IMGS },
    { n: "Lunettes Papillon Doré", a: "نظارات فراشة ذهبية", cat: "lunettes-de-soleil", pMin: 160, pMax: 340, imgs: GLASSES_IMGS },
    { n: "Lunettes Miroir Argenté", a: "نظارات مرآة فضية", cat: "lunettes-de-soleil", pMin: 130, pMax: 270, imgs: GLASSES_IMGS },
    { n: "Lunettes Géométrique Or", a: "نظارات هندسية ذهبية", cat: "lunettes-de-soleil", pMin: 175, pMax: 360, imgs: GLASSES_IMGS },
    { n: "Lunettes Sport Premium", a: "نظارات رياضية فاخرة", cat: "lunettes-de-soleil", pMin: 190, pMax: 400, imgs: GLASSES_IMGS },
    { n: "Lunettes Hexagonale Luxe", a: "نظارات سداسية فاخرة", cat: "lunettes-de-soleil", pMin: 220, pMax: 460, imgs: GLASSES_IMGS },
    // LUNETTES DE VUE
    { n: "Lunettes Vue Monture Fine", a: "نظارات طبية إطار رفيع", cat: "lunettes-de-vue", pMin: 220, pMax: 480, imgs: GLASSES_IMGS, feat: true },
    { n: "Lunettes Vue Rétro", a: "نظارات طبية رترو", cat: "lunettes-de-vue", pMin: 190, pMax: 400, imgs: GLASSES_IMGS },
    { n: "Lunettes Vue Rectangle", a: "نظارات طبية مستطيلة", cat: "lunettes-de-vue", pMin: 170, pMax: 360, imgs: GLASSES_IMGS },
    { n: "Lunettes Vue Acier Doré", a: "نظارات طبية فولاذية ذهبية", cat: "lunettes-de-vue", pMin: 240, pMax: 520, imgs: GLASSES_IMGS },
    // VALISES
    { n: "Valise Cabine Rose Gold", a: "حقيبة كابين روز قولد", cat: "valises-cabine", pMin: 650, pMax: 1200, imgs: LUGGAGE_IMGS, feat: true },
    { n: "Valise Cabine Noir Mat", a: "حقيبة كابين أسود مات", cat: "valises-cabine", pMin: 580, pMax: 1050, imgs: LUGGAGE_IMGS },
    { n: "Valise Cabine Champagne", a: "حقيبة كابين شامبانيا", cat: "valises-cabine", pMin: 720, pMax: 1350, imgs: LUGGAGE_IMGS, feat: true },
    { n: "Valise Cabine Tweed Luxe", a: "حقيبة كابين تويد فاخرة", cat: "valises-cabine", pMin: 890, pMax: 1600, imgs: LUGGAGE_IMGS },
    { n: "Valise Cabine Argent Métallique", a: "حقيبة كابين فضية", cat: "valises-cabine", pMin: 620, pMax: 1100, imgs: LUGGAGE_IMGS },
    { n: "Valise Cabine Corail", a: "حقيبة كابين مرجانية", cat: "valises-cabine", pMin: 550, pMax: 980, imgs: LUGGAGE_IMGS },
    { n: "Valise Cabine Léopard", a: "حقيبة كابين نمر", cat: "valises-cabine", pMin: 760, pMax: 1400, imgs: LUGGAGE_IMGS, feat: true },
    { n: "Valise Cabine Bleu Nuit", a: "حقيبة كابين أزرق ليلي", cat: "valises-cabine", pMin: 590, pMax: 1020, imgs: LUGGAGE_IMGS },
    // Extra products to reach 100+
    { n: "Set Collier Boucles Assorties", a: "طقم قلادة وأقراط متناسقة", cat: "colliers", pMin: 250, pMax: 500, imgs: JEWELRY_IMGS, feat: true },
    { n: "Bracelet Ancre Marine", a: "سوار مرساة بحرية", cat: "bracelets", pMin: 85, pMax: 180, imgs: JEWELRY_IMGS },
    { n: "Collier Médaille Personnalisée", a: "قلادة ميدالية مخصصة", cat: "colliers", pMin: 160, pMax: 340, imgs: JEWELRY_IMGS },
    { n: "Boucles Géométriques Modernes", a: "أقراط هندسية حديثة", cat: "boucles-oreilles", pMin: 95, pMax: 195, imgs: JEWELRY_IMGS },
    { n: "Bague Constellation", a: "خاتم تكوين النجوم", cat: "bagues", pMin: 175, pMax: 360, imgs: JEWELRY_IMGS },
    { n: "Sac Bowling Luxe", a: "حقيبة بولينج فاخرة", cat: "sacs-a-main", pMin: 380, pMax: 780, imgs: BAG_IMGS },
    { n: "Pochette Bambou Exotique", a: "حقيبة خيزران استوائية", cat: "pochettes", pMin: 195, pMax: 390, imgs: BAG_IMGS },
    { n: "Lunettes Oversized Tortue", a: "نظارات كبيرة لون التورتواز", cat: "lunettes-de-soleil", pMin: 145, pMax: 295, imgs: GLASSES_IMGS },
    { n: "Valise Cabine Bordeaux", a: "حقيبة كابين بورديو", cat: "valises-cabine", pMin: 610, pMax: 1080, imgs: LUGGAGE_IMGS },
    { n: "Collier Croissant de Lune", a: "قلادة هلال القمر", cat: "colliers", pMin: 115, pMax: 235, imgs: JEWELRY_IMGS },
    { n: "Bracelet Émeraude Scintillant", a: "سوار زمرد لامع", cat: "bracelets", pMin: 280, pMax: 580, imgs: JEWELRY_IMGS, feat: true },
    { n: "Boucles Éventail Bohème", a: "أقراط مروحة بوهيمية", cat: "boucles-oreilles", pMin: 70, pMax: 145, imgs: JEWELRY_IMGS },
    { n: "Bague Triple Anneau Or", a: "خاتم ثلاثي حلقات ذهبي", cat: "bagues", pMin: 135, pMax: 275, imgs: JEWELRY_IMGS },
    { n: "Sac Fermoir Vintage", a: "حقيبة إغلاق عتيق", cat: "sacs-a-main", pMin: 340, pMax: 700, imgs: BAG_IMGS },
    { n: "Sac Weekend Luxe", a: "حقيبة ويكند فاخرة", cat: "sacs-bandouliere", pMin: 480, pMax: 950, imgs: BAG_IMGS, feat: true },
    { n: "Lunettes Pilot Chromé", a: "نظارات طيار كروم", cat: "lunettes-de-soleil", pMin: 165, pMax: 335, imgs: GLASSES_IMGS },
    { n: "Valise Cabine Ivoire Nacré", a: "حقيبة كابين عاجي صدفي", cat: "valises-cabine", pMin: 680, pMax: 1250, imgs: LUGGAGE_IMGS },
    { n: "Collier Gourmette Diamanté", a: "قلادة جورميت مرصعة", cat: "colliers", pMin: 195, pMax: 390, imgs: JEWELRY_IMGS },
    { n: "Bracelet Jonc Géométrique", a: "سوار هندسي متقطع", cat: "bracelets", pMin: 125, pMax: 255, imgs: JEWELRY_IMGS },
    { n: "Boucles Goutte Améthyste", a: "أقراط قطرة أميثيست", cat: "boucles-oreilles", pMin: 125, pMax: 250, imgs: JEWELRY_IMGS },
    { n: "Bague Camée Antique", a: "خاتم كاميو عتيق", cat: "bagues", pMin: 190, pMax: 395, imgs: JEWELRY_IMGS },
    { n: "Sac Micro Mini Bag", a: "حقيبة ميكرو صغيرة", cat: "sacs-a-main", pMin: 175, pMax: 360, imgs: BAG_IMGS },
    { n: "Pochette Sequins Festive", a: "حقيبة ترتر احتفالية", cat: "pochettes", pMin: 185, pMax: 380, imgs: BAG_IMGS, feat: true },
    { n: "Lunettes Ski Glamour", a: "نظارات تزلج غلامورية", cat: "lunettes-de-soleil", pMin: 235, pMax: 475, imgs: GLASSES_IMGS },
    { n: "Valise Cabine Fuschia", a: "حقيبة كابين فوشيا", cat: "valises-cabine", pMin: 560, pMax: 990, imgs: LUGGAGE_IMGS },
  ];

  const skuSet = new Set();
  const products = [];

  for (const tpl of templates) {
    const catId = catMap[tpl.cat];
    if (!catId) continue;

    const basePrice = rand(tpl.pMin, tpl.pMax);
    const hasDiscount = Math.random() > 0.5;
    const salePrice = hasDiscount
      ? Math.round(basePrice * (1 + rand(15, 40) / 100))
      : null;

    let sku;
    do {
      sku = `BL-${tpl.cat.substring(0, 3).toUpperCase()}-${String(rand(1000, 9999)).padStart(4, "0")}`;
    } while (skuSet.has(sku));
    skuSet.add(sku);

    const daysAgo = rand(1, 90);
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();

    // Only include columns that actually exist in the schema
    products.push({
      category_id: catId,
      name: { fr: tpl.n, ar: tpl.a },
      slug: `${slug(tpl.n)}-${rand(100, 999)}`,
      description: { fr: pick(descriptions.fr), ar: pick(descriptions.ar) },
      price: basePrice,
      sale_price: salePrice,
      stock: rand(0, 50),
      is_featured: tpl.feat || false,
      is_active: true,
      sku,
      created_at: createdAt,
    });
  }

  const allInserted = [];
  for (let b = 0; b < products.length; b += 20) {
    const batch = products.slice(b, b + 20);
    const { data, error } = await supabase.from("products").insert(batch).select("id, name, slug");
    if (error) throw new Error(`products batch ${b}: ${error.message}`);
    allInserted.push(...data);
  }

  console.log(`  ✓ Inserted ${allInserted.length} products`);
  return allInserted;
}

// ─── 3. Seed product_images ─────────────────────────────────
async function seedProductImages(products) {
  const ALL_IMGS = [...JEWELRY_IMGS, ...BAG_IMGS, ...GLASSES_IMGS, ...LUGGAGE_IMGS];
  const rows = [];

  for (const product of products) {
    const count = rand(1, 4);
    const shuffled = shuffle(ALL_IMGS).slice(0, count);
    shuffled.forEach((url, idx) => {
      rows.push({
        product_id: product.id,
        image_url: url, // actual column name
        sort_order: idx,  // actual column name
      });
    });
  }

  for (let b = 0; b < rows.length; b += 50) {
    const { error } = await supabase.from("product_images").insert(rows.slice(b, b + 50));
    if (error) throw new Error(`product_images batch ${b}: ${error.message}`);
  }

  console.log(`  ✓ Inserted ${rows.length} product images`);
}

// ─── 4. Seed banners ─────────────────────────────────────────
async function seedBanners() {
  const banners = [
    { title: { fr: "Nouvelle Collection Été", ar: "مجموعة الصيف الجديدة" }, subtitle: { fr: "Découvrez les pièces incontournables de la saison", ar: "اكتشفي القطع الأساسية للموسم" }, image: BANNER_IMGS[0], sort_order: 1, is_active: true },
    { title: { fr: "Bijoux Dorés", ar: "مجوهرات ذهبية" }, subtitle: { fr: "L'élégance à son état pur", ar: "الأناقة في أنقى حالاتها" }, image: BANNER_IMGS[1], sort_order: 2, is_active: true },
    { title: { fr: "Sacs Signature", ar: "حقائب مميزة" }, subtitle: { fr: "Votre compagnon parfait", ar: "رفيقتك المثالية" }, image: BANNER_IMGS[2], sort_order: 3, is_active: true },
    { title: { fr: "Lunettes Tendance", ar: "نظارات عصرية" }, subtitle: { fr: "Protégez-vous avec style", ar: "احمي عيونك بأسلوب" }, image: BANNER_IMGS[3], sort_order: 4, is_active: true },
    { title: { fr: "Valises de Luxe", ar: "حقائب سفر فاخرة" }, subtitle: { fr: "Voyagez avec élégance", ar: "سافري بأناقة" }, image: BANNER_IMGS[4], sort_order: 5, is_active: true },
    { title: { fr: "Soldes jusqu'à -40%", ar: "تخفيضات حتى -40%" }, subtitle: { fr: "Profitez des offres exclusives", ar: "استفيدي من العروض الحصرية" }, image: BANNER_IMGS[5], sort_order: 6, is_active: true },
    { title: { fr: "Collection Hiver", ar: "مجموعة الشتاء" }, subtitle: { fr: "Chaleur et élégance réunis", ar: "الدفء والأناقة معاً" }, image: BANNER_IMGS[6], sort_order: 7, is_active: true },
    { title: { fr: "Éditions Limitées", ar: "إصدارات محدودة" }, subtitle: { fr: "Des pièces uniques rien que pour vous", ar: "قطع فريدة لك فقط" }, image: BANNER_IMGS[7], sort_order: 8, is_active: true },
    { title: { fr: "Cadeaux Luxueux", ar: "هدايا فاخرة" }, subtitle: { fr: "Offrez le meilleur", ar: "أهدي الأفضل" }, image: BANNER_IMGS[8], sort_order: 9, is_active: true },
    { title: { fr: "Accessoires Premium", ar: "إكسسوارات بريميوم" }, subtitle: { fr: "Pour sublimer chaque tenue", ar: "لإبراز كل إطلالة" }, image: BANNER_IMGS[9], sort_order: 10, is_active: true },
  ];

  const { data, error } = await supabase.from("banners").insert(banners).select("id");
  if (error) throw new Error(`banners: ${error.message}`);
  console.log(`  ✓ Inserted ${data.length} banners`);
}

// ─── 5. Seed promo_codes ─────────────────────────────────────
async function seedPromoCodes() {
  const codes = [
    { code: "BELLA10", discount_type: "percentage", discount_value: 10, usage_limit: null, used_count: 5, is_active: true },
    { code: "BELLA20", discount_type: "percentage", discount_value: 20, usage_limit: null, used_count: 3, is_active: true },
    { code: "BIENVENUE", discount_type: "percentage", discount_value: 15, usage_limit: null, used_count: 12, is_active: true },
    { code: "ETE2025", discount_type: "percentage", discount_value: 25, usage_limit: null, used_count: 7, is_active: true, expires_at: "2026-09-30T23:59:59Z" },
    { code: "LUXE50", discount_type: "fixed", discount_value: 50, usage_limit: null, used_count: 2, is_active: true },
    { code: "LUXE100", discount_type: "fixed", discount_value: 100, usage_limit: null, used_count: 1, is_active: true },
    { code: "VIP30", discount_type: "percentage", discount_value: 30, usage_limit: 50, used_count: 18, is_active: true },
    { code: "FREESHIP", discount_type: "fixed", discount_value: 30, usage_limit: null, used_count: 25, is_active: true },
    { code: "FIDELITE", discount_type: "percentage", discount_value: 12, usage_limit: null, used_count: 9, is_active: true },
    { code: "WINTER25", discount_type: "percentage", discount_value: 25, usage_limit: 100, used_count: 0, is_active: true },
  ];

  const { data, error } = await supabase.from("promo_codes").insert(codes).select("id");
  if (error) throw new Error(`promo_codes: ${error.message}`);
  console.log(`  ✓ Inserted ${data.length} promo codes`);
}

// ─── 6. Seed delivery_estimates ──────────────────────────────
async function seedDeliveryEstimates() {
  const estimates = [
    { city: "Casablanca", estimated_days: 1, is_active: true },
    { city: "Rabat", estimated_days: 1, is_active: true },
    { city: "Marrakech", estimated_days: 2, is_active: true },
    { city: "Fès", estimated_days: 2, is_active: true },
    { city: "Tanger", estimated_days: 2, is_active: true },
    { city: "Agadir", estimated_days: 3, is_active: true },
    { city: "Meknès", estimated_days: 2, is_active: true },
    { city: "Oujda", estimated_days: 3, is_active: true },
    { city: "Tétouan", estimated_days: 2, is_active: true },
    { city: "Safi", estimated_days: 3, is_active: true },
    { city: "El Jadida", estimated_days: 2, is_active: true },
    { city: "Kénitra", estimated_days: 1, is_active: true },
    { city: "Partout au Maroc", estimated_days: 3, is_active: true },
  ];

  const { data, error } = await supabase.from("delivery_estimates").insert(estimates).select("id");
  if (error) throw new Error(`delivery_estimates: ${error.message}`);
  console.log(`  ✓ Inserted ${data.length} delivery estimates`);
}

// ─── 7. Seed instagram_posts ─────────────────────────────────
async function seedInstagramPosts() {
  const captions = [
    "✨ Nouvelle arrivée — disponible maintenant",
    "💛 Collection dorée — l'élégance à son état pur",
    "🌸 Printemps en beauté avec Bella Luxe",
    "💎 Bijoux de luxe pour chaque occasion",
    "👜 Sacs signature — votre style, votre identité",
    "🕶️ Lunettes tendance pour un été glamour",
    "✈️ Valises cabine — voyagez avec style",
    "🎁 L'idée cadeau parfaite pour elle",
    "💫 Édition limitée — ne manquez pas",
    "🌟 Bella Luxe — L'art du luxe accessible",
    "🦋 Collection printemps-été enfin disponible",
    "👑 Portez votre couronne avec fierté",
  ];

  const posts = INSTAGRAM_IMGS.map((url, i) => ({
    image: url,  // actual column name
    sort_order: i + 1,  // actual column name
    is_active: true,
    caption: captions[i] || "Bella Luxe ✨",
  }));

  const { data, error } = await supabase.from("instagram_posts").insert(posts).select("id");
  if (error) throw new Error(`instagram_posts: ${error.message}`);
  console.log(`  ✓ Inserted ${data.length} instagram posts`);
}

// ─── 8. Seed contact_messages ────────────────────────────────
async function seedContactMessages() {
  const messages = [
    { name: "Fatima Zahra", email: "fatima@example.com", phone: "+212 661 123 456", subject: "Disponibilité produit", message: "Bonjour, est-ce que le collier doré est disponible ?", is_read: false },
    { name: "Aicha Benali", email: "aicha@example.com", phone: "+212 662 234 567", subject: "Livraison", message: "Quel est le délai de livraison pour Marrakech ?", is_read: true },
    { name: "Soumaya Alami", email: null, phone: "+212 663 345 678", subject: null, message: "J'adore vos produits ! Continuez comme ça.", is_read: false },
    { name: "Nadia Tazi", email: "nadia@example.com", phone: null, subject: "Commande", message: "Ma commande n'est pas encore arrivée.", is_read: false },
    { name: "Khadija Mansouri", email: "khadija@example.com", phone: "+212 665 567 890", subject: "Retour", message: "Comment puis-je retourner un article ?", is_read: true },
  ];

  const { data, error } = await supabase.from("contact_messages").insert(messages).select("id");
  if (error) throw new Error(`contact_messages: ${error.message}`);
  console.log(`  ✓ Inserted ${data.length} contact messages`);
}

// ─── 9. Seed orders ──────────────────────────────────────────
async function seedOrders(products) {
  if (!products || products.length === 0) return;

  const statuses = ["en_attente", "confirmee", "expediee", "livree", "annulee"];
  const cities = ["Casablanca", "Rabat", "Marrakech", "Fès", "Tanger", "Agadir"];
  const names = ["Fatima Zahra", "Aicha Benali", "Soumaya Alami", "Nadia Tazi", "Khadija Mansouri", "Sara Idrissi", "Maryam Chakir", "Houda Bennis"];
  const methods = ["website", "whatsapp"];
  const payments = ["cod", "online"];
  const streets = ["Hassan II", "Mohammed V", "Al Massira", "Zerktouni", "Allal Ben Abdallah"];

  const orders = [];
  for (let i = 0; i < 30; i++) {
    const daysAgo = rand(0, 90);
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000).toISOString();
    const subtotal = rand(150, 1200);
    const shippingFee = subtotal >= 500 ? 0 : 30;
    const discountAmount = Math.random() > 0.7 ? Math.round(subtotal * 0.1) : 0;
    const total = subtotal - discountAmount + shippingFee;

    orders.push({
      order_number: `BL-${Date.now().toString(36).toUpperCase()}-${i}`,
      customer_name: pick(names),
      customer_phone: `+212 6${rand(10, 99)} ${rand(100, 999)} ${rand(100, 999)}`,
      customer_city: pick(cities),
      customer_address: `${rand(1, 200)} Rue ${pick(streets)}`,
      subtotal,
      shipping: shippingFee,    // actual column
      discount: discountAmount,  // actual column
      total,
      payment_method: pick(payments),
      payment_status: "pending",
      order_method: pick(methods),
      status: pick(statuses),
      notes: Math.random() > 0.7 ? "Livraison urgente s.v.p." : null,
      created_at: createdAt,
    });
  }

  const { data: insertedOrders, error } = await supabase.from("orders").insert(orders).select("id");
  if (error) throw new Error(`orders: ${error.message}`);
  console.log(`  ✓ Inserted ${insertedOrders.length} orders`);

  // Order items
  const orderItems = [];
  for (const insertedOrder of insertedOrders) {
    const itemCount = rand(1, 3);
    const selectedProds = shuffle([...products]).slice(0, itemCount);
    for (const prod of selectedProds) {
      const qty = rand(1, 3);
      const price = rand(80, 600);
      orderItems.push({
        order_id: insertedOrder.id,
        product_id: prod.id,
        product_name: prod.name?.fr || "Produit Bella Luxe",
        unit_price: price,
        quantity: qty,
        total_price: price * qty,  // actual column
      });
    }
  }

  for (let b = 0; b < orderItems.length; b += 50) {
    const { error: itemErr } = await supabase.from("order_items").insert(orderItems.slice(b, b + 50));
    if (itemErr) throw new Error(`order_items: ${itemErr.message}`);
  }

  console.log(`  ✓ Inserted ${orderItems.length} order items`);
}

// ─── MAIN ─────────────────────────────────────────────────────
async function main() {
  console.log("\n╔══════════════════════════════════════════╗");
  console.log("║   Bella Luxe — Seed Script (v2)          ║");
  console.log("╚══════════════════════════════════════════╝\n");

  console.log("📊 Checking table counts...");
  const counts = {};
  for (const table of ["categories", "products", "product_images", "banners", "promo_codes", "delivery_estimates", "instagram_posts", "contact_messages", "orders", "order_items"]) {
    counts[table] = await checkTable(table);
  }

  console.log("\n🌱 Starting seed...\n");

  try {
    // Categories
    let catMap = {};
    if (counts["categories"] === 0) {
      console.log("📂 Seeding categories...");
      catMap = await seedCategories();
    } else {
      console.log("✅ Categories already exist — fetching...");
      const { data } = await supabase.from("categories").select("slug, id");
      catMap = Object.fromEntries((data || []).map((c) => [c.slug, c.id]));
    }

    // Products
    let insertedProducts = [];
    if (counts["products"] === 0) {
      console.log("\n🛍️  Seeding products...");
      insertedProducts = await seedProducts(catMap);
    } else {
      console.log("\n✅ Products already exist — fetching...");
      const { data } = await supabase.from("products").select("id, name, slug");
      insertedProducts = data || [];
    }

    // Product images
    if (counts["product_images"] === 0 && insertedProducts.length > 0) {
      console.log("\n🖼️  Seeding product images...");
      await seedProductImages(insertedProducts);
    } else {
      console.log("\n✅ Product images already exist.");
    }

    // Banners
    if (counts["banners"] === 0) {
      console.log("\n🎨 Seeding banners...");
      await seedBanners();
    } else {
      console.log("\n✅ Banners already exist.");
    }

    // Promo codes
    if (counts["promo_codes"] === 0) {
      console.log("\n🎫 Seeding promo codes...");
      await seedPromoCodes();
    } else {
      console.log("\n✅ Promo codes already exist.");
    }

    // Delivery estimates
    if (counts["delivery_estimates"] === 0) {
      console.log("\n🚚 Seeding delivery estimates...");
      await seedDeliveryEstimates();
    } else {
      console.log("\n✅ Delivery estimates already exist.");
    }

    // Instagram posts
    if (counts["instagram_posts"] === 0) {
      console.log("\n📸 Seeding instagram posts...");
      await seedInstagramPosts();
    } else {
      console.log("\n✅ Instagram posts already exist.");
    }

    // Contact messages
    if (counts["contact_messages"] === 0) {
      console.log("\n✉️  Seeding contact messages...");
      await seedContactMessages();
    } else {
      console.log("\n✅ Contact messages already exist.");
    }

    // Orders
    if (counts["orders"] === 0 && insertedProducts.length > 0) {
      console.log("\n📦 Seeding orders...");
      await seedOrders(insertedProducts);
    } else {
      console.log("\n✅ Orders already exist.");
    }

    console.log("\n╔══════════════════════════════════════════╗");
    console.log("║   ✅ Seed completed successfully!         ║");
    console.log("╚══════════════════════════════════════════╝\n");

    console.log("🔍 Final verification:\n");
    for (const table of ["categories", "products", "product_images", "banners", "promo_codes", "delivery_estimates", "instagram_posts", "contact_messages", "orders", "order_items"]) {
      await checkTable(table);
    }
  } catch (err) {
    console.error("\n❌ Seed error:", err.message || err);
    process.exit(1);
  }
}

main();
