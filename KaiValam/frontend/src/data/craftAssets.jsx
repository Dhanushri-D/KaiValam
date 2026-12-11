import React, { useState } from 'react';
import { resolveBackendAssetUrl } from '../api/client';
import { ProductIllustration } from '../components/CraftVisuals';

export const CRAFT_ASSET_MAP = {
  heroWorkshop: {
    src: '/images/hero-artisans.jpg',
    alt: 'Village women artisans crafting colorful silk thread bangles and embroidery in a sunlit workshop',
  },
  banglesPottery: {
    src: '/images/craft-bangles-pottery.jpg',
    alt: 'Handmade silk thread bangles with kundan stones beside handcrafted terracotta pottery',
  },
  aariEmbroidery: {
    src: '/images/craft-aari-embroidery.jpg',
    alt: 'Intricate golden Aari zardozi embroidery on silk fabric stretched on a wooden maggam frame',
  },
  crochetWool: {
    src: '/images/craft-crochet-wool.jpg',
    alt: 'Handmade pastel crochet tote bags, woollen floral bouquets, and yarn skeins',
  },
  handmadeJewellery: {
    src: '/images/craft-jewellery.jpg',
    alt: 'Handcrafted traditional terracotta necklaces, Kemp jhumka earrings, and thread ornaments',
  },
  platesDecor: {
    src: '/images/craft-plates-decor.jpg',
    alt: 'Handmade Lippan mud-mirror wall plates and hand-painted terracotta decorative wall art',
  },
  decorBaskets: {
    src: '/images/craft-decor-baskets.jpg',
    alt: 'Handwoven bamboo baskets, Lippan wall plates, and handcrafted home decor',
  },
  rawMaterials: {
    src: '/images/craft-materials.jpg',
    alt: 'Woollen yarn skeins, golden Aari thread spools, glass beads, and split bamboo strips',
  },
  artisanProfile: {
    src: '/images/artisan-profile.jpg',
    alt: 'Master village woman artisan crafting silk thread bangles in a rural craft studio',
  },
  supplierStore: {
    src: '/images/supplier-materials-store.jpg',
    alt: 'Craft supply store stocked with silk thread cones, fabric bolts, glass beads, and packaging boxes',
  },
};

export const CATEGORY_IMAGE_MAP = {
  'Thread Bangles': CRAFT_ASSET_MAP.banglesPottery,
  'Aari and Embroidery': CRAFT_ASSET_MAP.aariEmbroidery,
  'Woollen and Crochet': CRAFT_ASSET_MAP.crochetWool,
  'Crochet Bags': CRAFT_ASSET_MAP.crochetWool,
  'Wool Crafts': CRAFT_ASSET_MAP.crochetWool,
  'Decorative Plates': CRAFT_ASSET_MAP.platesDecor,
  'Handmade Baskets': CRAFT_ASSET_MAP.decorBaskets,
  Pottery: CRAFT_ASSET_MAP.banglesPottery,
  'Handmade Jewellery': CRAFT_ASSET_MAP.handmadeJewellery,
  'Traditional Ornaments': CRAFT_ASSET_MAP.handmadeJewellery,
  'Home Decor': CRAFT_ASSET_MAP.platesDecor,
  'Handmade Gifts': CRAFT_ASSET_MAP.crochetWool,
  'Traditional Crafts': CRAFT_ASSET_MAP.heroWorkshop,
  'Raw Materials': CRAFT_ASSET_MAP.rawMaterials,
};

export const MATERIAL_IMAGE_MAP = {
  'Yarns & Threads': CRAFT_ASSET_MAP.rawMaterials,
  'Embroidery Supplies': CRAFT_ASSET_MAP.aariEmbroidery,
  'Embellishments & Beads': CRAFT_ASSET_MAP.handmadeJewellery,
  'Bamboo & Natural Fibers': CRAFT_ASSET_MAP.decorBaskets,
  'Clay & Pottery Supplies': CRAFT_ASSET_MAP.banglesPottery,
  'Adhesives & Finishes': CRAFT_ASSET_MAP.supplierStore,
  'Packaging Materials': CRAFT_ASSET_MAP.supplierStore,
};

export const ROLE_CARD_IMAGES = {
  ARTISAN: CRAFT_ASSET_MAP.artisanProfile,
  SUPPLIER: CRAFT_ASSET_MAP.supplierStore,
  CUSTOMER: CRAFT_ASSET_MAP.handmadeJewellery,
  ADMIN: CRAFT_ASSET_MAP.heroWorkshop,
};

export function resolveCategoryAsset(category = '') {
  const normalized = category.toLowerCase();
  if (CATEGORY_IMAGE_MAP[category]) return CATEGORY_IMAGE_MAP[category];
  if (normalized.includes('aari') || normalized.includes('embroid')) return CRAFT_ASSET_MAP.aariEmbroidery;
  if (normalized.includes('crochet') || normalized.includes('wool') || normalized.includes('yarn')) return CRAFT_ASSET_MAP.crochetWool;
  if (normalized.includes('jewel') || normalized.includes('ornament') || normalized.includes('jhumka')) return CRAFT_ASSET_MAP.handmadeJewellery;
  if (normalized.includes('plate') || normalized.includes('lippan') || normalized.includes('decor')) return CRAFT_ASSET_MAP.platesDecor;
  if (normalized.includes('basket') || normalized.includes('bamboo')) return CRAFT_ASSET_MAP.decorBaskets;
  if (normalized.includes('bangle') || normalized.includes('potter') || normalized.includes('clay') || normalized.includes('terracotta')) return CRAFT_ASSET_MAP.banglesPottery;
  if (normalized.includes('material') || normalized.includes('bead') || normalized.includes('thread')) return CRAFT_ASSET_MAP.rawMaterials;
  return CRAFT_ASSET_MAP.heroWorkshop;
}

export function resolveProductAsset(productOrName, category) {
  const name = typeof productOrName === 'string' ? productOrName : productOrName?.name || '';
  const cat = typeof productOrName === 'object' ? (productOrName?.category || productOrName?.categoryName || category) : category;
  const text = `${name} ${cat || ''}`.toLowerCase();

  if (text.includes('aari') || text.includes('embroid') || text.includes('maggam')) return CRAFT_ASSET_MAP.aariEmbroidery;
  if (text.includes('crochet') || text.includes('wool') || text.includes('bouquet') || text.includes('tote')) return CRAFT_ASSET_MAP.crochetWool;
  if (text.includes('jewel') || text.includes('necklace') || text.includes('jhumka') || text.includes('kemp') || text.includes('ornament')) return CRAFT_ASSET_MAP.handmadeJewellery;
  if (text.includes('plate') || text.includes('lippan') || text.includes('wall') || text.includes('decor')) return CRAFT_ASSET_MAP.platesDecor;
  if (text.includes('basket') || text.includes('bamboo') || text.includes('tray')) return CRAFT_ASSET_MAP.decorBaskets;
  if (text.includes('bangle') || text.includes('pot') || text.includes('terracotta') || text.includes('diya') || text.includes('clay')) return CRAFT_ASSET_MAP.banglesPottery;
  return resolveCategoryAsset(cat || 'Traditional Crafts');
}

export function resolveMaterialAsset(materialOrCategory) {
  const cat = typeof materialOrCategory === 'string' ? materialOrCategory : materialOrCategory?.category || '';
  const name = typeof materialOrCategory === 'object' ? materialOrCategory?.name || '' : materialOrCategory;
  if (MATERIAL_IMAGE_MAP[cat]) return MATERIAL_IMAGE_MAP[cat];
  const text = `${name} ${cat}`.toLowerCase();
  if (text.includes('zari') || text.includes('embroid') || text.includes('fabric')) return CRAFT_ASSET_MAP.aariEmbroidery;
  if (text.includes('bead') || text.includes('clasp') || text.includes('kundan')) return CRAFT_ASSET_MAP.handmadeJewellery;
  if (text.includes('packaging') || text.includes('box') || text.includes('adhesive')) return CRAFT_ASSET_MAP.supplierStore;
  if (text.includes('bamboo') || text.includes('cane') || text.includes('jute')) return CRAFT_ASSET_MAP.decorBaskets;
  if (text.includes('clay') || text.includes('terracotta')) return CRAFT_ASSET_MAP.banglesPottery;
  if (text.includes('wool') || text.includes('yarn')) return CRAFT_ASSET_MAP.crochetWool;
  return CRAFT_ASSET_MAP.rawMaterials;
}

export function resolveProfileAsset(roleOrEntity, fallbackCategory = '') {
  if (typeof roleOrEntity === 'object' && roleOrEntity) {
    if (roleOrEntity.profileImageUrl) return { src: roleOrEntity.profileImageUrl, alt: roleOrEntity.fullName || roleOrEntity.name || 'Profile portrait' };
    if (roleOrEntity.logoUrl) return { src: roleOrEntity.logoUrl, alt: roleOrEntity.businessName || 'Supplier store logo' };
    if (roleOrEntity.materialCategories) return CRAFT_ASSET_MAP.supplierStore;
    if (roleOrEntity.artisanCode || roleOrEntity.category) return CRAFT_ASSET_MAP.artisanProfile;
  }
  const upper = String(roleOrEntity || '').toUpperCase();
  if (upper === 'SUPPLIER') return CRAFT_ASSET_MAP.supplierStore;
  if (upper === 'ARTISAN') return CRAFT_ASSET_MAP.artisanProfile;
  if (fallbackCategory) return resolveCategoryAsset(fallbackCategory);
  return CRAFT_ASSET_MAP.artisanProfile;
}

export function CraftImage({
  src,
  alt,
  category = 'Traditional Crafts',
  className = 'w-full h-48',
  eager = false,
}) {
  const [fallbackStep, setFallbackStep] = useState(0);
  const [loaded, setLoaded] = useState(false);

  const mappedAsset = resolveCategoryAsset(category);
  const candidates = [src, mappedAsset?.src, CRAFT_ASSET_MAP.banglesPottery.src]
    .filter(Boolean)
    .map(resolveBackendAssetUrl);
  const resolved = candidates[fallbackStep] || null;

  if (!resolved) {
    return <ProductIllustration category={category} title={alt} className={className} />;
  }

  return (
    <div className={`relative overflow-hidden bg-[#FFF8EB] ${className}`}>
      {!loaded && (
        <div
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#FFF8EB] to-[#E7AE43]/15"
          aria-hidden="true"
        />
      )}
      <img
        src={resolved}
        alt={alt || mappedAsset?.alt || category}
        loading={eager ? 'eager' : 'lazy'}
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(false);
          setFallbackStep((prev) => prev + 1);
        }}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
}
