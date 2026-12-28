-- Demo data, the same as the storefront's mock (src/mock/seed.json).
-- Passwords: customers ekart-demo-2026, staff admin-demo-2026 (bcrypt, cost 10).

INSERT INTO category (id, name, description) VALUES
  ('electronics', 'Electronics', 'Phones, audio and accessories'),
  ('home-kitchen', 'Home & Kitchen', 'Cookware, storage and appliances'),
  ('fashion', 'Fashion', 'Clothing, footwear and bags'),
  ('books', 'Books', 'Fiction, business and learning'),
  ('sports', 'Sports & Fitness', 'Gear for training and the outdoors'),
  ('beauty', 'Beauty & Personal Care', 'Skin, hair and grooming');

INSERT INTO product (id, slug, name, category_id, description, price_paise, mrp_paise, rating, review_count, stock, image, created_at) VALUES
  ('6e0c0001-1b2a-4c3d-9e8f-000000000001', 'boltune-wireless-earbuds-pro', 'Boltune Wireless Earbuds Pro', 'electronics', 'Active noise cancelling, 32-hour battery, IPX5', 299900, 299900, 4.3, 1842, 150, '/products/boltune-wireless-earbuds-pro.png', '2026-02-02T10:00:00Z'),
  ('6e0c0002-1b2a-4c3d-9e8f-000000000002', 'zentra-6-5-inch-smartphone-128-gb', 'Zentra 6.5" Smartphone 128 GB', 'electronics', 'AMOLED display, 50 MP camera, 5000 mAh battery', 1599900, 1920000, 4.1, 3210, 12, '/products/zentra-6-5-inch-smartphone-128-gb.png', '2026-03-03T10:00:00Z'),
  ('6e0c0003-1b2a-4c3d-9e8f-000000000003', 'soundarc-bluetooth-speaker', 'SoundArc Bluetooth Speaker', 'electronics', '360° sound, 12-hour playback, splash-proof', 189900, 237000, 4.4, 962, 1, '/products/soundarc-bluetooth-speaker.png', '2026-04-04T10:00:00Z'),
  ('6e0c0004-1b2a-4c3d-9e8f-000000000004', 'voltmax-20000-mah-power-bank', 'VoltMax 20000 mAh Power Bank', 'electronics', '22.5 W fast charging, USB-C in and out', 149900, 149900, 4.2, 2540, 7, '/products/voltmax-20000-mah-power-bank.png', '2026-05-05T10:00:00Z'),
  ('6e0c0005-1b2a-4c3d-9e8f-000000000005', 'pixelview-24-inch-ips-monitor', 'Pixelview 24" IPS Monitor', 'electronics', 'Full HD, 75 Hz, slim bezels, HDMI and VGA', 849900, 977000, 4.5, 611, 3, '/products/pixelview-24-inch-ips-monitor.png', '2026-06-06T10:00:00Z'),
  ('6e0c0006-1b2a-4c3d-9e8f-000000000006', 'typeease-mechanical-keyboard', 'TypeEase Mechanical Keyboard', 'electronics', 'Hot-swappable switches, white backlight', 349900, 420000, 4.3, 402, 25, '/products/typeease-mechanical-keyboard.png', '2026-07-07T10:00:00Z'),
  ('6e0c0007-1b2a-4c3d-9e8f-000000000007', 'glidemouse-wireless-mouse', 'GlideMouse Wireless Mouse', 'electronics', 'Silent clicks, 1600 DPI, 18-month battery', 69900, 69900, 4.0, 5120, 40, '/products/glidemouse-wireless-mouse.png', '2026-08-08T10:00:00Z'),
  ('6e0c0008-1b2a-4c3d-9e8f-000000000008', 'fitpulse-smartwatch', 'FitPulse Smartwatch', 'electronics', 'SpO2, heart rate, 100+ sports modes, 10-day battery', 399900, 520000, 3.9, 1377, 0, '/products/fitpulse-smartwatch.png', '2026-09-09T10:00:00Z'),
  ('6e0c0009-1b2a-4c3d-9e8f-000000000009', 'tri-ply-stainless-steel-kadai-24-cm', 'Tri-Ply Stainless Steel Kadai 24 cm', 'home-kitchen', 'Induction-ready, even heating, steel lid', 219900, 219900, 4.6, 820, 150, '/products/tri-ply-stainless-steel-kadai-24-cm.png', '2026-10-10T10:00:00Z'),
  ('6e0c0010-1b2a-4c3d-9e8f-000000000010', 'aquapure-ro-water-purifier', 'AquaPure RO Water Purifier', 'home-kitchen', '7-stage purification, 8-litre tank', 1199900, 1440000, 4.2, 1450, 12, '/products/aquapure-ro-water-purifier.png', '2026-11-11T10:00:00Z'),
  ('6e0c0011-1b2a-4c3d-9e8f-000000000011', 'brewmate-electric-kettle-1-5-l', 'BrewMate Electric Kettle 1.5 L', 'home-kitchen', 'Auto shut-off, boil-dry protection', 89900, 112000, 4.3, 6230, 1, '/products/brewmate-electric-kettle-1-5-l.png', '2026-12-12T10:00:00Z'),
  ('6e0c0012-1b2a-4c3d-9e8f-000000000012', 'freshlock-glass-containers-set-of-6', 'FreshLock Glass Containers (Set of 6)', 'home-kitchen', 'Airtight, oven- and microwave-safe', 129900, 129900, 4.4, 2104, 7, '/products/freshlock-glass-containers-set-of-6.png', '2026-01-13T10:00:00Z'),
  ('6e0c0013-1b2a-4c3d-9e8f-000000000013', 'spinpro-mixer-grinder-750-w', 'SpinPro Mixer Grinder 750 W', 'home-kitchen', 'Three jars, overload protection', 329900, 379000, 4.1, 3380, 3, '/products/spinpro-mixer-grinder-750-w.png', '2026-02-14T10:00:00Z'),
  ('6e0c0014-1b2a-4c3d-9e8f-000000000014', 'cosycotton-bedsheet-double', 'CosyCotton Bedsheet Double', 'home-kitchen', '100% cotton, 210 thread count, 2 pillow covers', 119900, 144000, 4.2, 1915, 25, '/products/cosycotton-bedsheet-double.png', '2026-03-15T10:00:00Z'),
  ('6e0c0015-1b2a-4c3d-9e8f-000000000015', 'nonstick-dosa-tawa-28-cm', 'NonStick Dosa Tawa 28 cm', 'home-kitchen', 'Granite coating, cool-touch handle', 99900, 99900, 4.0, 4410, 40, '/products/nonstick-dosa-tawa-28-cm.png', '2026-04-16T10:00:00Z'),
  ('6e0c0016-1b2a-4c3d-9e8f-000000000016', 'brighthome-led-bulb-12-w-pack-of-4', 'BrightHome LED Bulb 12 W (Pack of 4)', 'home-kitchen', 'Cool daylight, 2-year warranty', 49900, 65000, 4.5, 8890, 0, '/products/brighthome-led-bulb-12-w-pack-of-4.png', '2026-05-17T10:00:00Z'),
  ('6e0c0017-1b2a-4c3d-9e8f-000000000017', 'classic-cotton-kurta', 'Classic Cotton Kurta', 'fashion', 'Straight fit, breathable, machine washable', 89900, 89900, 4.1, 1210, 150, '/products/classic-cotton-kurta.png', '2026-06-18T10:00:00Z'),
  ('6e0c0018-1b2a-4c3d-9e8f-000000000018', 'strideflex-running-shoes', 'StrideFlex Running Shoes', 'fashion', 'Lightweight mesh, cushioned sole', 249900, 300000, 4.2, 2870, 12, '/products/strideflex-running-shoes.png', '2026-07-19T10:00:00Z'),
  ('6e0c0019-1b2a-4c3d-9e8f-000000000019', 'everyday-denim-jeans-slim-fit', 'Everyday Denim Jeans Slim Fit', 'fashion', 'Stretch denim, five pockets', 159900, 200000, 4.0, 3990, 1, '/products/everyday-denim-jeans-slim-fit.png', '2026-08-20T10:00:00Z'),
  ('6e0c0020-1b2a-4c3d-9e8f-000000000020', 'monsoon-waterproof-jacket', 'Monsoon Waterproof Jacket', 'fashion', 'Packable hood, taped seams', 219900, 219900, 4.3, 640, 7, '/products/monsoon-waterproof-jacket.png', '2026-09-21T10:00:00Z'),
  ('6e0c0021-1b2a-4c3d-9e8f-000000000021', 'silk-blend-saree', 'Silk Blend Saree', 'fashion', 'Woven border, with blouse piece', 349900, 402000, 4.5, 520, 3, '/products/silk-blend-saree.png', '2026-10-22T10:00:00Z'),
  ('6e0c0022-1b2a-4c3d-9e8f-000000000022', 'urban-laptop-backpack-30-l', 'Urban Laptop Backpack 30 L', 'fashion', 'Padded 15.6" sleeve, rain cover', 179900, 216000, 4.4, 2260, 25, '/products/urban-laptop-backpack-30-l.png', '2026-11-23T10:00:00Z'),
  ('6e0c0023-1b2a-4c3d-9e8f-000000000023', 'leather-bifold-wallet', 'Leather Bifold Wallet', 'fashion', 'Genuine leather, RFID blocking', 79900, 79900, 4.2, 3105, 40, '/products/leather-bifold-wallet.png', '2026-12-24T10:00:00Z'),
  ('6e0c0024-1b2a-4c3d-9e8f-000000000024', 'linen-casual-shirt', 'Linen Casual Shirt', 'fashion', 'Relaxed fit, half sleeves', 129900, 169000, 3.9, 870, 0, '/products/linen-casual-shirt.png', '2026-01-25T10:00:00Z'),
  ('6e0c0025-1b2a-4c3d-9e8f-000000000025', 'the-patient-investor', 'The Patient Investor', 'books', 'A practical guide to long-term investing in India', 49900, 49900, 4.6, 4120, 150, '/products/the-patient-investor.png', '2026-02-26T10:00:00Z'),
  ('6e0c0026-1b2a-4c3d-9e8f-000000000026', 'monsoon-letters', 'Monsoon Letters', 'books', 'A novel of three generations in Kerala', 39900, 48000, 4.4, 1880, 12, '/products/monsoon-letters.png', '2026-03-27T10:00:00Z'),
  ('6e0c0027-1b2a-4c3d-9e8f-000000000027', 'clean-react', 'Clean React', 'books', 'Patterns for maintainable front-end code', 89900, 112000, 4.7, 312, 1, '/products/clean-react.png', '2026-04-01T10:00:00Z'),
  ('6e0c0028-1b2a-4c3d-9e8f-000000000028', 'atlas-of-indian-railways', 'Atlas of Indian Railways', 'books', 'Maps and stories from 170 years of rail', 129900, 129900, 4.5, 205, 7, '/products/atlas-of-indian-railways.png', '2026-05-02T10:00:00Z'),
  ('6e0c0029-1b2a-4c3d-9e8f-000000000029', 'spoken-sanskrit-in-30-days', 'Spoken Sanskrit in 30 Days', 'books', 'Everyday phrases with audio companion', 34900, 40000, 4.1, 640, 3, '/products/spoken-sanskrit-in-30-days.png', '2026-06-03T10:00:00Z'),
  ('6e0c0030-1b2a-4c3d-9e8f-000000000030', 'startup-ledger', 'Startup Ledger', 'books', 'Finance for founders, without the jargon', 59900, 72000, 4.3, 980, 25, '/products/startup-ledger.png', '2026-07-04T10:00:00Z'),
  ('6e0c0031-1b2a-4c3d-9e8f-000000000031', 'little-explorers-space', 'Little Explorers: Space', 'books', 'Picture book for ages 4–7', 29900, 29900, 4.8, 2210, 40, '/products/little-explorers-space.png', '2026-08-05T10:00:00Z'),
  ('6e0c0032-1b2a-4c3d-9e8f-000000000032', 'mindful-mornings', 'Mindful Mornings', 'books', 'A year of short reflections', 24900, 32000, 4.2, 1540, 0, '/products/mindful-mornings.png', '2026-09-06T10:00:00Z'),
  ('6e0c0033-1b2a-4c3d-9e8f-000000000033', 'progrip-yoga-mat-6-mm', 'ProGrip Yoga Mat 6 mm', 'sports', 'Non-slip, with carry strap', 79900, 79900, 4.4, 5420, 150, '/products/progrip-yoga-mat-6-mm.png', '2026-10-07T10:00:00Z'),
  ('6e0c0034-1b2a-4c3d-9e8f-000000000034', 'cricket-bat-english-willow', 'Cricket Bat English Willow', 'sports', 'Full size, grade 3 willow', 549900, 660000, 4.3, 410, 12, '/products/cricket-bat-english-willow.png', '2026-11-08T10:00:00Z'),
  ('6e0c0035-1b2a-4c3d-9e8f-000000000035', 'adjustable-dumbbells-2-x-10-kg', 'Adjustable Dumbbells 2 × 10 kg', 'sports', 'Quick-change plates, steel handles', 329900, 412000, 4.2, 1090, 1, '/products/adjustable-dumbbells-2-x-10-kg.png', '2026-12-09T10:00:00Z'),
  ('6e0c0036-1b2a-4c3d-9e8f-000000000036', 'traillite-hiking-backpack-40-l', 'TrailLite Hiking Backpack 40 L', 'sports', 'Ventilated back, hydration sleeve', 279900, 279900, 4.5, 730, 7, '/products/traillite-hiking-backpack-40-l.png', '2026-01-10T10:00:00Z'),
  ('6e0c0037-1b2a-4c3d-9e8f-000000000037', 'badminton-racquet-pair', 'Badminton Racquet Pair', 'sports', 'Aluminium frame, with three shuttles', 119900, 138000, 4.0, 2650, 3, '/products/badminton-racquet-pair.png', '2026-02-11T10:00:00Z'),
  ('6e0c0038-1b2a-4c3d-9e8f-000000000038', 'hydrosteel-bottle-1-l', 'HydroSteel Bottle 1 L', 'sports', 'Insulated, keeps cold for 24 hours', 69900, 84000, 4.6, 6870, 25, '/products/hydrosteel-bottle-1-l.png', '2026-03-12T10:00:00Z'),
  ('6e0c0039-1b2a-4c3d-9e8f-000000000039', 'football-size-5', 'Football Size 5', 'sports', 'Machine-stitched, for grass and turf', 59900, 59900, 4.1, 1980, 40, '/products/football-size-5.png', '2026-04-13T10:00:00Z'),
  ('6e0c0040-1b2a-4c3d-9e8f-000000000040', 'resistance-bands-set', 'Resistance Bands Set', 'sports', 'Five levels, door anchor and handles', 54900, 71000, 4.3, 3340, 0, '/products/resistance-bands-set.png', '2026-05-14T10:00:00Z'),
  ('6e0c0041-1b2a-4c3d-9e8f-000000000041', 'aloe-vera-gel-300-ml', 'Aloe Vera Gel 300 ml', 'beauty', 'Soothing, for face and hair', 24900, 24900, 4.4, 9120, 150, '/products/aloe-vera-gel-300-ml.png', '2026-06-15T10:00:00Z'),
  ('6e0c0042-1b2a-4c3d-9e8f-000000000042', 'vitamin-c-face-serum-30-ml', 'Vitamin C Face Serum 30 ml', 'beauty', 'Brightening, with hyaluronic acid', 59900, 72000, 4.1, 4310, 12, '/products/vitamin-c-face-serum-30-ml.png', '2026-07-16T10:00:00Z'),
  ('6e0c0043-1b2a-4c3d-9e8f-000000000043', 'herbal-shampoo-650-ml', 'Herbal Shampoo 650 ml', 'beauty', 'Sulphate-free, for daily use', 39900, 50000, 4.2, 3770, 1, '/products/herbal-shampoo-650-ml.png', '2026-08-17T10:00:00Z'),
  ('6e0c0044-1b2a-4c3d-9e8f-000000000044', 'matte-sunscreen-spf-50', 'Matte Sunscreen SPF 50', 'beauty', 'Lightweight, no white cast', 44900, 44900, 4.3, 5610, 7, '/products/matte-sunscreen-spf-50.png', '2026-09-18T10:00:00Z'),
  ('6e0c0045-1b2a-4c3d-9e8f-000000000045', 'beard-grooming-kit', 'Beard Grooming Kit', 'beauty', 'Trimmer, oil and comb', 149900, 172000, 4.0, 1240, 3, '/products/beard-grooming-kit.png', '2026-10-19T10:00:00Z'),
  ('6e0c0046-1b2a-4c3d-9e8f-000000000046', 'kumkumadi-night-cream-50-g', 'Kumkumadi Night Cream 50 g', 'beauty', 'Ayurvedic blend for overnight care', 69900, 84000, 4.5, 1880, 25, '/products/kumkumadi-night-cream-50-g.png', '2026-11-20T10:00:00Z'),
  ('6e0c0047-1b2a-4c3d-9e8f-000000000047', 'rose-water-toner-200-ml', 'Rose Water Toner 200 ml', 'beauty', 'Steam-distilled, alcohol-free', 19900, 19900, 4.6, 7020, 40, '/products/rose-water-toner-200-ml.png', '2026-12-21T10:00:00Z'),
  ('6e0c0048-1b2a-4c3d-9e8f-000000000048', 'charcoal-face-wash-150-ml', 'Charcoal Face Wash 150 ml', 'beauty', 'Deep cleansing, oil control', 24900, 32000, 4.1, 6540, 0, '/products/charcoal-face-wash-150-ml.png', '2026-01-22T10:00:00Z');

INSERT INTO app_user (id, email, full_name, password_hash, role) VALUES
  ('3f6c1b8e-2d4a-4e7b-9c1f-0a2b3c4d5e01', 'rohit@example.com', 'Rohit Patil', '$2b$10$cQCTtCRaHSbgZEYZBi1mfOMIlHuVBbeuqlH3p7SY4FOSftSh1fev2', NULL),
  ('3f6c1b8e-2d4a-4e7b-9c1f-0a2b3c4d5e02', 'asha@example.com', 'Asha Kulkarni', '$2b$10$cQCTtCRaHSbgZEYZBi1mfOMIlHuVBbeuqlH3p7SY4FOSftSh1fev2', NULL),
  ('5a1d0c00-0000-4000-8000-000000000001', 'admin@ekart.dev', 'Rohit Patil', '$2b$10$Pc0/QP6nDcVoLCRs5uynE.ao6nPCIlZQSonEIy4ItTcUy9XyomnMO', 'ADMIN'),
  ('5a1d0c00-0000-4000-8000-000000000002', 'meera@ekart.dev', 'Meera Joshi', '$2b$10$Pc0/QP6nDcVoLCRs5uynE.ao6nPCIlZQSonEIy4ItTcUy9XyomnMO', 'CATALOG_MANAGER'),
  ('5a1d0c00-0000-4000-8000-000000000003', 'kabir@ekart.dev', 'Kabir Shah', '$2b$10$Pc0/QP6nDcVoLCRs5uynE.ao6nPCIlZQSonEIy4ItTcUy9XyomnMO', 'CATALOG_EDITOR'),
  ('5a1d0c00-0000-4000-8000-000000000004', 'sana@ekart.dev', 'Sana Qureshi', '$2b$10$Pc0/QP6nDcVoLCRs5uynE.ao6nPCIlZQSonEIy4ItTcUy9XyomnMO', 'SUPPORT');

-- Rohit's order history (the same three orders as the mock).
INSERT INTO customer_order (id, number, user_id, status, total_paise, item_count, shipping_address, placed_at) VALUES
  ('0a7d1e00-0000-4000-8000-000000000001', 'EK-2026-104233', '3f6c1b8e-2d4a-4e7b-9c1f-0a2b3c4d5e01', 'DELIVERED', 449800, 2, '{"city": "Ichalkaranji"}', '2026-11-02T06:12:00Z'),
  ('0a7d1e00-0000-4000-8000-000000000002', 'EK-2026-118904', '3f6c1b8e-2d4a-4e7b-9c1f-0a2b3c4d5e01', 'SHIPPED', 189900, 1, '{"city": "Ichalkaranji"}', '2026-12-19T13:40:00Z'),
  ('0a7d1e00-0000-4000-8000-000000000003', 'EK-2026-120011', '3f6c1b8e-2d4a-4e7b-9c1f-0a2b3c4d5e01', 'PLACED', 79800, 2, '{"city": "Ichalkaranji"}', '2026-12-23T17:05:00Z');
