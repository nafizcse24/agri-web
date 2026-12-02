-- ============================================================
-- Shikor (শিকড়) — Phase 4 Development Seed Data
-- ============================================================
-- Idempotent seed for store_settings, 7 categories, 14 products, and product_images.
-- ============================================================

-- 1. Default Store Settings
INSERT INTO public.store_settings (
  store_name,
  store_name_bn,
  contact_phone,
  contact_email,
  whatsapp_number,
  address,
  default_delivery_charge_poisha,
  inside_dhaka_delivery_charge_poisha,
  outside_dhaka_delivery_charge_poisha,
  free_delivery_threshold_poisha
)
SELECT
  'Shikor (শিকড়)',
  'শিকড়',
  '+880 1XXX-XXXXXX',
  'hello@shikor.bd',
  '8801XXXXXXXXX',
  'Dhaka, Bangladesh — Nationwide Courier Delivery',
  13000,
  7000,
  13000,
  NULL
WHERE NOT EXISTS (SELECT 1 FROM public.store_settings);

-- 2. Seven Core Categories
INSERT INTO public.categories (name, name_bn, slug, description, image_url, is_active, sort_order)
VALUES
  ('Traditional Food', 'ঐতিহ্যবাহী খাবার', 'traditional-food', 'যশোরের পাটালি গুড়, সিরাজগঞ্জের গাওয়া ঘি ও ঐতিহ্যবাহী আঞ্চলিক স্বাদ।', '/images/demo/prod-patali-gur.svg', true, 1),
  ('Agricultural Products', 'কৃষি পণ্য', 'agricultural-products', 'দিনাজপুরের সুগন্ধি চিনিগুঁড়া চাল, ঘানি ভাঙা সরিষার তেল ও প্রাকৃতিক মশলা।', '/images/demo/prod-chinigura-rice.svg', true, 2),
  ('Organic Products', 'অর্গানিক পণ্য', 'organic-products', 'সুন্দরবনের খাঁটি মধু, প্রথম চাপের কালোজিরা তেল ও কেমিক্যালমুক্ত সংগ্রহ।', '/images/demo/prod-khalisha-honey.svg', true, 3),
  ('Local Specialties', 'আঞ্চলিক বিশেষত্ব', 'local-specialties', 'বগুড়ার দই, সাতক্ষীরার চুইঝাল ও জেলার নিজস্ব খ্যাতিসম্পন্ন বিশেষ পণ্য।', '/images/demo/prod-bogura-doi.svg', true, 4),
  ('Handicrafts', 'হস্তশিল্প', 'handicrafts', 'সিলেটের শীতল পাটি ও জামালপুরের নকশিকাঁথা — গ্রামীণ শিল্পীদের হাতে গড়া।', '/images/demo/prod-nakshi-kantha.svg', true, 5),
  ('Homemade Products', 'ঘরোয়া পণ্য', 'homemade-products', 'রোদে শুকানো আমসত্ত্ব, ঘরোয়া আমের আচার ও ঝাল মশলাদার বড়ি।', '/images/demo/prod-mango-achar.svg', true, 6),
  ('Other Unique Products', 'অন্যান্য বিশেষ পণ্য', 'other-unique-products', 'মাটির তৈরি পরিবেশবান্ধব চা-কাপ, বাঁশের ট্রে ও মৌসুমি অনন্য উপহার।', '/images/demo/prod-terracotta-cup.svg', true, 7)
ON CONFLICT (slug) DO UPDATE SET
  name = EXCLUDED.name,
  name_bn = EXCLUDED.name_bn,
  description = EXCLUDED.description,
  image_url = EXCLUDED.image_url,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;

-- 3. Sample Products (14 items across all 7 categories)
WITH cat AS (
  SELECT id, slug FROM public.categories
)
INSERT INTO public.products (
  category_id, name, name_bn, slug, short_description, description,
  regular_price_poisha, discount_price_poisha, stock_quantity, sku,
  unit_label, weight_or_size, origin_location, ingredients,
  shelf_life, expiry_information, storage_instructions,
  is_featured, is_best_seller, is_active, created_at
)
VALUES
  (
    (SELECT id FROM cat WHERE slug = 'organic-products'),
    'Sundarbans Raw Khalisha Honey',
    'সুন্দরবনের খলিশা ফুলের খাঁটি মধু',
    'sundarbans-raw-khalisha-honey',
    'সাতক্ষীরা রেঞ্জের খলিশা ফুল থেকে সংগৃহীত সম্পূর্ণ অপরিশোধিত প্রাকৃতিক মধু।',
    'সুন্দরবনের গভীর জঙ্গল থেকে অভিজ্ঞ মৌয়ালদের মাধ্যমে সংগৃহীত খলিশা ফুলের মধু। কোনো কৃত্রিম চিনি, তাপ বা প্রিজারভেটিভ ছাড়াই সরাসরি ফুড-গ্রেড কাঁচের জারে সিল করে পাঠানো হয়।',
    95000, 82000, 22, 'SHK-ORG-001', 'jar', '500g Glass Jar', 'Satkhira (Sundarbans)',
    '১০০% খাঁটি সুন্দরবনের খলিশা ফুলের মধু (কোনো সংযোজন নেই)',
    '২৪ মাস (সংগ্রহের তারিখ থেকে)', 'প্যাকেটের গায়ে ব্যাচ ও সংগ্রহের তারিখ উল্লেখ থাকে',
    'শুষ্ক ও ঠান্ডা জায়গায় সরাসরি সূর্যালোক থেকে দূরে সংরক্ষণ করুন। ফ্রিজে রাখবেন না।',
    true, true, true, '2026-11-28T09:00:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'traditional-food'),
    'Jashore Khejur Patali Gur',
    'যশোরের খাঁটি খেজুরের পাটালি গুড়',
    'jashore-khejur-patali-gur',
    'নতুন শীতের প্রথম রসে তৈরি নরম ও সুগন্ধি যশোরের ঐতিহ্যবাহী পাটালি গুড়।',
    'যশোরের গাছিরা ভোরের সতেজ খেজুরের রস জ্বাল দিয়ে সম্পূর্ণ চিনিমুক্ত এই পাটালি গুড় তৈরি করেন। শীতের পিঠা, পায়েস কিংবা দুধের সাথে খাওয়ার জন্য অনন্য।',
    52000, NULL, 4, 'SHK-TRD-002', 'kg', '1 kg Box', 'Jashore',
    '১০০% খাঁটি খেজুরের রস',
    '৩ মাস (সাধারণ তাপমাত্রায়) / ৬ মাস (ফ্রিজে)', 'তাজা মৌসুমি ব্যাচ — উৎপাদনের ৭ দিনের মধ্যে প্রেরণ',
    'বায়ুরোধী পাত্রে শুষ্ক স্থানে রাখুন; দীর্ঘদিন রাখতে হলে রেফ্রিজারেটরে সংরক্ষণ করুন।',
    true, true, true, '2026-11-26T10:00:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'agricultural-products'),
    'Cold-Pressed Black Mustard Oil',
    'ঘানি ভাঙা খাঁটি সরিষার তেল',
    'cold-pressed-black-mustard-oil',
    'পাবনার দেশি কালো সরিষা কাঠের ঘানিতে ভেঙে তৈরি ঝাঁঝালো খাঁটি তেল।',
    'কোনো রাসায়নিক রিফাইনিং ছাড়াই ঐতিহ্যবাহী কাঠের ঘানিতে ধীরে ধীরে চাপ দিয়ে নিষ্কাশিত খাঁটি সরিষার তেল। প্রতিদিনের রান্না, ভর্তা ও আচারের জন্য আদর্শ।',
    42000, 38000, 30, 'SHK-AGR-003', 'litre', '1 Litre Bottle', 'Pabna',
    '১০০% বাছাইকৃত দেশি কালো সরিষা দানা',
    '১২ মাস', 'বোতলের গায়ে প্রেস করার তারিখ ও মেয়াদ মুদ্রিত',
    'তাপ ও সরাসরি সূর্যের আলো থেকে দূরে ঠান্ডা স্থানে রাখুন।',
    true, true, true, '2026-11-25T11:30:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'agricultural-products'),
    'Dinajpur Aromatic Chinigura Rice',
    'দিনাজপুরের সুগন্ধি চিনিগুঁড়া চাল',
    'dinajpur-aromatic-chinigura-rice',
    'নতুন ধানের মিষ্টি সুবাসযুক্ত পোলাও, বিরিয়ানি ও পায়েসের প্রিমিয়াম চাল।',
    'দিনাজপুরের উর্বর মাটিতে উৎপাদিত প্রিমিয়াম চিনিগুঁড়া চাল। বাছাইকৃত ও ধুলোমুক্ত অবস্থায় ডাবল-সিলড প্যাকেটে সরবরাহ করা হয়।',
    36000, 33000, 40, 'SHK-AGR-004', 'pack', '2 kg Pack', 'Dinajpur',
    '১০০% বাছাইকৃত চিনিগুঁড়া আতপ চাল',
    '৯ মাস', 'মিলিংয়ের তারিখ প্যাকেটের লেবেলে যুক্ত',
    'আর্দ্রতামুক্ত বায়ুরোধী পাত্রে সংরক্ষণ করুন।',
    false, true, true, '2026-11-24T08:15:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'traditional-food'),
    'Sirajganj Pure Cow Ghee',
    'সিরাজগঞ্জের খাঁটি গাওয়া ঘি',
    'sirajganj-pure-cow-ghee',
    'বাথান অঞ্চলের দেশি গরুর দুধের সর থেকে তৈরি দানাদার সুগন্ধি গাওয়া ঘি।',
    'সিরাজগঞ্জের শাহজাদপুর অঞ্চলের চারণভূমির গরুর খাঁটি দুধের মাখন মৃদু আঁচে জ্বাল দিয়ে তৈরি প্রাকৃতিক দানাদার গাওয়া ঘি।',
    88000, NULL, 15, 'SHK-TRD-005', 'jar', '400g Glass Jar', 'Sirajganj',
    '১০০% গরুর দুধের ননী/মাখন',
    '৯ মাস', 'জার সিলের গায়ে উৎপাদনের তারিখ উল্লেখ থাকে',
    'শুকনো চামচ ব্যবহার করুন এবং মুখ ভালোভাবে বন্ধ করে ঠান্ডা স্থানে রাখুন।',
    false, false, true, '2026-12-01T08:00:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'organic-products'),
    'Cold-Pressed Kalojira Seed Oil',
    'প্রথম চাপের খাঁটি কালোজিরার তেল',
    'cold-pressed-kalojira-oil',
    'ফরিদপুরের বাছাইকৃত কালোজিরা দানা থেকে কোল্ড-প্রেস পদ্ধতিতে নিষ্কাশিত তেল।',
    'তাপ ছাড়াই প্রথম চাপের মাধ্যমে তৈরি ১০০% বিশুদ্ধ কালোজিরার তেল, যা প্রাকৃতিক থাইমোকুইনোন ও পুষ্টিগুণ অক্ষুণ্ণ রাখে।',
    65000, 59000, 12, 'SHK-ORG-006', 'bottle', '250ml Amber Bottle', 'Faridpur',
    '১০০% খাঁটি কালোজিরা বীজের তেল',
    '১৮ মাস', 'ব্যাচ নম্বর ও মেয়াদ বোতলে উল্লেখিত',
    'অন্ধকার ও ঠান্ডা জায়গায় সংরক্ষণ করুন।',
    true, false, true, '2026-11-30T14:20:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'handicrafts'),
    'Jamalpur Hand-Stitched Nakshi Kantha',
    'জামালপুরের হাতে বোনা নকশিকাঁথা',
    'jamalpur-hand-stitched-nakshi-kantha',
    'জামালপুরের দক্ষ গ্রামীণ নারী শিল্পীদের সূক্ষ্ম সুতার ফোঁড়ে তৈরি ঐতিহ্যবাহী নকশিকাঁথা।',
    'নরম সুতি কাপড়ের ওপর ঐতিহ্যবাহী পদ্ম ও লতাপাতার নকশায় হাতে সেলাই করা প্রিমিয়াম নকশিকাঁথা।',
    320000, 285000, 3, 'SHK-HND-007', 'piece', '7 ft × 5 ft (Single)', 'Jamalpur',
    NULL, NULL, NULL,
    'হালকা ডিটারজেন্টে হাতে ধুয়ে ছায়ায় শুকান; সরাসরি কড়া রোদে দীর্ঘক্ষণ রাখবেন না।',
    true, false, true, '2026-11-29T12:00:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'handicrafts'),
    'Sylhet Woven Shital Pati Mat',
    'সিলেটের ঐতিহ্যবাহী শীতল পাটি',
    'sylhet-woven-shital-pati-mat',
    'মুর্তা বেত দিয়ে হাতে বোনা প্রাকৃতিক শীতলতা প্রদানকারী ঐতিহ্যবাহী শীতল পাটি।',
    'সিলেটের পাটিকরদের নিপুণ বুননে তৈরি মসৃণ ও টেকসই শীতল পাটি।',
    245000, NULL, 7, 'SHK-HND-008', 'piece', '5 ft × 7 ft', 'Sylhet',
    NULL, NULL, NULL,
    'ভিজা জায়গা এড়িয়ে শুকনো স্থানে রোল করে রাখুন; প্রয়োজনে ভেজা কাপড়ে আলতো করে মুছুন।',
    false, false, true, '2026-11-27T15:10:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'local-specialties'),
    'Bogura Traditional Mishti Doi (Clay Pot)',
    'বগুড়ার ঐতিহ্যবাহী সরের মিষ্টি দই',
    'bogura-traditional-mishti-doi',
    'মাটির সরায় পাতা ঘন দুধ ও ক্যারামেল চিনিতে তৈরি বগুড়ার আসল মিষ্টি দই।',
    'বগুড়ার ঐতিহ্যবাহী কারিগরদের তৈরি ঘন সরযুক্ত মিষ্টি দই। বিশেষ ইনসুলেটেড প্যাকিংয়ে দ্রুততম কুরিয়ারে সরবরাহ করা হয়।',
    46000, NULL, 10, 'SHK-SPC-009', 'pot', '1 kg Earthen Pot', 'Bogura',
    'খাঁটি গরুর দুধ, চিনি, দইয়ের বীজ',
    '৪–৫ দিন (রেফ্রিজারেটরে)', 'অর্ডার কনফার্মের দিনেই তাজা ব্যাচ পাঠানো হয়',
    'হাতে পাওয়ার সাথে সাথে রেফ্রিজারেটরে সংরক্ষণ করুন।',
    true, false, true, '2026-11-23T09:00:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'local-specialties'),
    'Khulna Fresh Chooi Jhal Stem',
    'খুলনার বিখ্যাত তাজা চুইঝাল',
    'khulna-fresh-chooi-jhal',
    'গরু বা খাসির মাংসের রান্নায় অনন্য সুবাস ও ঝাল স্বাদ আনতে খুলনার আসল চুইঝাল।',
    'খুলনা ও বাগেরহাট অঞ্চল থেকে সংগৃহীত মাঝারি পুরুত্বের রসালো চুইঝাল লতা।',
    55000, 49000, 18, 'SHK-SPC-010', 'pack', '500g Fresh Pack', 'Khulna',
    '১০০% তাজা চুইঝাল কাণ্ড',
    '১৫–২০ দিন (ফ্রিজে)', 'অর্ডার অনুযায়ী তাজা সংগ্রহ',
    'কাগজ বা কাপড়ে মুড়িয়ে রেফ্রিজারেটরের নরমালে রাখুন।',
    false, false, true, '2026-11-22T11:00:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'homemade-products'),
    'Homemade Sun-Dried Mango Achar',
    'ঘরে তৈরি রোদে শুকানো আমের আচার',
    'homemade-sun-dried-mango-achar',
    'রাজশাহীর কাঁচা আম, পাঁচফোড়ন ও ঘানি ভাঙা সরিষার তেলে তৈরি ঝাল-টক-মিষ্টি আচার।',
    'সম্পূর্ণ ঘরোয়া পরিবেশে রোদে শুকিয়ে খাঁটি সরিষার তেলে ডুবানো টক-ঝাল-মিষ্টি আমের আচার।',
    44000, 39000, 14, 'SHK-HOM-011', 'jar', '450g Glass Jar', 'Rajshahi',
    'কাঁচা আম, সরিষার তেল, পাঁচফোড়ন, শুকনো মরিচ, লবণ, সামান্য গুড়',
    '১২ মাস', 'জারের লেবেলে উৎপাদনের মাস উল্লেখিত',
    'শুকনো চামচ ব্যবহার করুন এবং মাসে একবার রোদে দিলে স্বাদ দীর্ঘদিন অটুট থাকে।',
    true, false, true, '2026-11-21T16:00:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'homemade-products'),
    'Chapai Homemade Sun-Dried Amsotto',
    'চাঁপাইনবাবগঞ্জের ঘরোয়া আমসত্ত্ব',
    'chapai-homemade-amsotto',
    'পাকা ফজলি ও আশ্বিনা আমের ঘন পাল্প রোদে শুকিয়ে তৈরি নরম ও সুস্বাদু আমসত্ত্ব।',
    'কোনো কৃত্রিম ফ্লেভার বা স্টার্চ ছাড়াই খাঁটি আমের রস থেকে ঘরোয়াভাবে প্রস্তুত চাঁপাইনবাবগঞ্জের ঐতিহ্যবাহী আমসত্ত্ব।',
    38000, NULL, 0, 'SHK-HOM-012', 'pack', '500g Pack', 'Chapainawabganj',
    'পাকা আম, সামান্য চিনি ও বিট লবণ',
    '৬ মাস', 'সিল্ড পাউচে উৎপাদনের তারিখ উল্লেখিত',
    'শীতল ও শুষ্ক স্থানে বায়ুরোধী বয়ামে সংরক্ষণ করুন।',
    false, false, true, '2026-11-20T10:00:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'traditional-food'),
    'Natore Kanchagolla Traditional Sweet',
    'নাটোরের ঐতিহ্যবাহী কাঁচাগোল্লা',
    'natore-kanchagolla-sweet',
    'খাঁটি ছানা ও হালকা চিনির মিশ্রণে তৈরি নাটোরের বিশ্বখ্যাত নরম কাঁচাগোল্লা।',
    'তাজা গরুর দুধের ছানা থেকে ঐতিহ্যবাহী রেসিপিতে প্রস্তুত নাটোরের প্রসিদ্ধ কাঁচাগোল্লা।',
    62000, 56000, 9, 'SHK-TRD-013', 'box', '1 kg Box', 'Natore',
    'তাজা দুধের ছানা, চিনি, এলাচ গুঁড়া',
    '৫ দিন (ফ্রিজে)', 'অর্ডার নিশ্চিত হলে তাজা প্রস্তুত করে পাঠানো হয়',
    'পাওয়ার পরপরই ফ্রিজে সংরক্ষণ করুন।',
    false, false, true, '2026-11-19T13:00:00Z'
  ),
  (
    (SELECT id FROM cat WHERE slug = 'other-unique-products'),
    'Dhamrai Handcrafted Terracotta Tea Set',
    'ধামরাইয়ের হাতে গড়া মাটির চায়ের কাপ সেট',
    'dhamrai-terracotta-tea-set',
    'মৃৎশিল্পীদের হাতে তৈরি পরিবেশবান্ধব পোড়ামাটির ৬টি চায়ের কাপ ও সসার সেট।',
    'ঐতিহ্যবাহী ধামরাই ও সাভার অঞ্চলের মৃৎশিল্পীদের হাতে চাকায় ঘুরিয়ে তৈরি প্রাকৃতিক পোড়ামাটির চায়ের কাপ।',
    74000, 68000, 11, 'SHK-UNQ-014', 'set', 'Set of 6 Cups', 'Dhamrai, Dhaka',
    NULL, NULL, NULL,
    'প্রথম ব্যবহারের আগে পরিষ্কার পানিতে ২ ঘণ্টা ভিজিয়ে রেখে শুকিয়ে নিন।',
    false, false, true, '2026-11-18T10:30:00Z'
  )
ON CONFLICT (slug) DO UPDATE SET
  category_id = EXCLUDED.category_id,
  name = EXCLUDED.name,
  name_bn = EXCLUDED.name_bn,
  short_description = EXCLUDED.short_description,
  description = EXCLUDED.description,
  regular_price_poisha = EXCLUDED.regular_price_poisha,
  discount_price_poisha = EXCLUDED.discount_price_poisha,
  stock_quantity = EXCLUDED.stock_quantity,
  is_featured = EXCLUDED.is_featured,
  is_best_seller = EXCLUDED.is_best_seller,
  is_active = EXCLUDED.is_active;

-- 4. Seed Product Images (idempotent insert when product has no images yet)
WITH imgs(slug, image_url, alt_text, sort_order) AS (
  VALUES
    ('sundarbans-raw-khalisha-honey', '/images/demo/prod-khalisha-honey.svg', 'Sundarbans Raw Khalisha Honey 500g glass jar', 1),
    ('sundarbans-raw-khalisha-honey', '/images/demo/hero-harvest.svg', 'Shikor curated organic harvest collection', 2),
    ('jashore-khejur-patali-gur', '/images/demo/prod-patali-gur.svg', 'Jashore Khejur Patali Gur discs', 1),
    ('jashore-khejur-patali-gur', '/images/demo/story-heritage.svg', 'Rural Bengal date palm harvest scene', 2),
    ('cold-pressed-black-mustard-oil', '/images/demo/prod-mustard-oil.svg', 'Cold-pressed black mustard oil bottle', 1),
    ('dinajpur-aromatic-chinigura-rice', '/images/demo/prod-chinigura-rice.svg', 'Dinajpur aromatic Chinigura rice pack', 1),
    ('sirajganj-pure-cow-ghee', '/images/demo/prod-deshi-ghee.svg', 'Sirajganj pure cow ghee glass jar', 1),
    ('cold-pressed-kalojira-oil', '/images/demo/prod-kalojira-oil.svg', 'Cold-pressed Kalojira black seed oil bottle', 1),
    ('jamalpur-hand-stitched-nakshi-kantha', '/images/demo/prod-nakshi-kantha.svg', 'Jamalpur hand-stitched Nakshi Kantha', 1),
    ('sylhet-woven-shital-pati-mat', '/images/demo/prod-shital-pati.svg', 'Sylhet woven Shital Pati mat', 1),
    ('bogura-traditional-mishti-doi', '/images/demo/prod-bogura-doi.svg', 'Bogura traditional clay pot Mishti Doi', 1),
    ('khulna-fresh-chooi-jhal', '/images/demo/story-heritage.svg', 'Khulna regional spice and harvest illustration', 1),
    ('homemade-sun-dried-mango-achar', '/images/demo/prod-mango-achar.svg', 'Homemade mango achar in glass jar', 1),
    ('chapai-homemade-amsotto', '/images/demo/prod-patali-gur.svg', 'Chapai homemade mango bar illustration', 1),
    ('natore-kanchagolla-sweet', '/images/demo/prod-bogura-doi.svg', 'Natore traditional sweet illustration', 1),
    ('dhamrai-terracotta-tea-set', '/images/demo/prod-terracotta-cup.svg', 'Dhamrai handcrafted terracotta tea cup set', 1)
)
INSERT INTO public.product_images (product_id, image_url, alt_text, sort_order)
SELECT p.id, i.image_url, i.alt_text, i.sort_order
FROM imgs i
JOIN public.products p ON p.slug = i.slug
WHERE NOT EXISTS (
  SELECT 1
  FROM public.product_images existing
  WHERE existing.product_id = p.id
    AND existing.sort_order = i.sort_order
);
