const fs = require('fs');
const path = require('path');

// Category UUID mappings (valid hex characters)
const CATEGORY_MAP = {
  'sherwanis': 'c0000000-0000-0000-0000-000000000001',
  'kurta-sets': 'c0000000-0000-0000-0000-000000000002',
  'indo-western': 'c0000000-0000-0000-0000-000000000003',
  'nehru-jackets': 'c0000000-0000-0000-0000-000000000004',
  'wedding': 'c0000000-0000-0000-0000-000000000005'
};

const CATEGORIES = [
  {
    id: CATEGORY_MAP['sherwanis'],
    name: 'Royal Sherwanis',
    slug: 'sherwanis',
    description: 'Crafted for the Indian groom and milestone celebrations. Our Sherwanis combine centuries of Banarasi and Awadhi heritage with contemporary bespoke cuts.',
    image_url: 'https://images.unsplash.com/photo-1597983073493-88cd35cf93b0?auto=format&fit=crop&w=1200&q=80',
    is_active: true,
    sort_order: 1
  },
  {
    id: CATEGORY_MAP['kurta-sets'],
    name: 'Kurta Sets',
    slug: 'kurta-sets',
    description: 'From intimate puja ceremonies to exuberant Sangeet nights, explore traditional Indian kurta sets crafted in slub silk, Lucknowi chikankari, and modern asymmetric cuts.',
    image_url: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?auto=format&fit=crop&w=1200&q=80',
    is_active: true,
    sort_order: 2
  },
  {
    id: CATEGORY_MAP['indo-western'],
    name: 'Indo-Western',
    slug: 'indo-western',
    description: 'Asymmetric overlaps, cowl necklines, structured tuxedo collars, and modern brocades. Designed for the modern man who commands attention at cocktail receptions.',
    image_url: 'https://images.unsplash.com/photo-1594938298603-c8148c4dae35?auto=format&fit=crop&w=1200&q=80',
    is_active: true,
    sort_order: 3
  },
  {
    id: CATEGORY_MAP['nehru-jackets'],
    name: 'Nehru Jackets',
    slug: 'nehru-jackets',
    description: 'An effortless way to elevate any kurta set. Explore our signature collection of Banarasi brocade bundis, suede waistcoats, and embroidered silk jackets.',
    image_url: 'https://images.unsplash.com/photo-1617137984095-74e4e5e3613f?auto=format&fit=crop&w=1200&q=80',
    is_active: true,
    sort_order: 4
  },
  {
    id: CATEGORY_MAP['wedding'],
    name: 'The Wedding Edit',
    slug: 'wedding',
    description: 'A dedicated couture curation of handcrafted groom sherwanis, reception bandhgalas, coordinated groomsmen sets, and pure silk accessories.',
    image_url: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&w=1200&q=80',
    is_active: true,
    sort_order: 5
  }
];

function escapeSql(str) {
  if (!str) return 'NULL';
  return `'${str.replace(/'/g, "''")}'`;
}

// Generate valid product UUIDs
function getProductUuid(index) {
  const num = (index + 1).toString().padStart(12, '0');
  return `b0000000-0000-0000-0000-${num}`;
}

// Generate valid image UUIDs
function getImageUuid(productIndex, imgIndex) {
  const pNum = (productIndex + 1).toString().padStart(6, '0');
  const iNum = (imgIndex + 1).toString().padStart(6, '0');
  return `d0000000-0000-0000-0000-${pNum}${iNum}`;
}

// Generate valid variant UUIDs
function getVariantUuid(productIndex, varIndex) {
  const pNum = (productIndex + 1).toString().padStart(6, '0');
  const vNum = (varIndex + 1).toString().padStart(6, '0');
  return `e0000000-0000-0000-0000-${pNum}${vNum}`;
}

// Read products from TypeScript file
const productsFilePath = path.join(__dirname, '../src/data/products.ts');
const content = fs.readFileSync(productsFilePath, 'utf8');

// Use custom JS evaluation
const matchProducts = content.match(/export const PRODUCTS: Product\[\] = (\[[\s\S]*?\]);/);

if (!matchProducts) {
  console.error('Could not match PRODUCTS array');
  process.exit(1);
}

let products = [];
try {
  products = eval(matchProducts[1]);
} catch (e) {
  console.error('Evaluation failed:', e.message);
  process.exit(1);
}

console.log(`Loaded ${products.length} products for SQL seed generation.`);

let sql = `-- ==============================================================================
-- ABFASHION — INITIAL SEED DATA
-- Generated from src/data/products.ts & src/data/categories.ts
-- ==============================================================================

-- 1. Insert Categories
INSERT INTO categories (id, name, slug, description, image_url, is_active, sort_order)
VALUES
`;

sql += CATEGORIES.map(c => 
  `  ('${c.id}', ${escapeSql(c.name)}, ${escapeSql(c.slug)}, ${escapeSql(c.description)}, ${escapeSql(c.image_url)}, ${c.is_active}, ${c.sort_order})`
).join(',\n') + '\nON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description;\n\n';

sql += '-- 2. Insert Products\n';
sql += 'INSERT INTO products (id, name, slug, description, price, compare_at_price, category_id, subcategory, colour, fabric, pattern, featured, new_arrival, published, stock_status, wash_care)\nVALUES\n';

const productValues = products.map((p, idx) => {
  const pId = getProductUuid(idx);
  const catId = CATEGORY_MAP[p.category] || CATEGORY_MAP['sherwanis'];
  const colourName = p.colours && p.colours[0] ? p.colours[0].name : 'Royal Ivory';

  return `  ('${pId}', ${escapeSql(p.name)}, ${escapeSql(p.slug)}, ${escapeSql(p.description)}, ${p.price}, ${p.compareAtPrice || 'NULL'}, '${catId}', ${escapeSql(p.subcategory)}, ${escapeSql(colourName)}, ${escapeSql(p.fabric)}, ${escapeSql(p.pattern)}, ${p.featured ? 'true' : 'false'}, ${p.newArrival ? 'true' : 'false'}, true, '${p.stockStatus || 'IN_STOCK'}', ${escapeSql(p.washCare || 'Dry Clean Only')})`;
});

sql += productValues.join(',\n') + '\nON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, price = EXCLUDED.price;\n\n';

// 3. Insert Product Images
sql += '-- 3. Insert Product Images\n';
sql += 'INSERT INTO product_images (id, product_id, image_url, alt_text, sort_order)\nVALUES\n';

const imageValues = [];
products.forEach((p, pIdx) => {
  const pId = getProductUuid(pIdx);
  const images = p.images && p.images.length > 0 ? p.images : [p.thumbnail];
  images.forEach((imgUrl, iIdx) => {
    const imgId = getImageUuid(pIdx, iIdx);
    imageValues.push(`  ('${imgId}', '${pId}', ${escapeSql(imgUrl)}, ${escapeSql(`${p.name} - View ${iIdx + 1}`)}, ${iIdx})`);
  });
});

sql += imageValues.join(',\n') + '\nON CONFLICT (id) DO NOTHING;\n\n';

// 4. Insert Product Variants (Sizes & Stock)
sql += '-- 4. Insert Product Variants (Sizes & Quantities)\n';
sql += 'INSERT INTO product_variants (id, product_id, size, stock_quantity)\nVALUES\n';

const variantValues = [];
products.forEach((p, pIdx) => {
  const pId = getProductUuid(pIdx);
  const sizes = p.sizes || ['S', 'M', 'L', 'XL', 'XXL'];
  const baseStock = Math.max(1, Math.floor((p.stockQuantity || 10) / sizes.length));
  
  sizes.forEach((sz, vIdx) => {
    const varId = getVariantUuid(pIdx, vIdx);
    const stock = p.stockStatus === 'OUT_OF_STOCK' ? 0 : baseStock;
    variantValues.push(`  ('${varId}', '${pId}', '${sz}', ${stock})`);
  });
});

sql += variantValues.join(',\n') + '\nON CONFLICT (product_id, size) DO UPDATE SET stock_quantity = EXCLUDED.stock_quantity;\n';

const outputPath = path.join(__dirname, '../supabase/seed.sql');
fs.writeFileSync(outputPath, sql, 'utf8');

console.log(`Successfully generated ${outputPath} with valid hex UUIDs.`);
