import React, { useState, useEffect } from 'react';
import { resolveBackendAssetUrl } from '../api/client';
import { ProductIllustration } from './CraftVisuals';
import {
  CRAFT_ASSET_MAP,
  resolveCategoryAsset,
  resolveProductAsset,
  resolveMaterialAsset,
  resolveProfileAsset,
} from '../data/craftAssets';

export function FallbackImage({
  src,
  fallbackSrc = CRAFT_ASSET_MAP.banglesPottery.src,
  alt,
  category = 'Traditional Crafts',
  className = 'w-full h-48',
  imgClassName = '',
  eager = false,
  roundedClass = '',
}) {
  const candidates = Array.from(
    new Set(
      [src, fallbackSrc, CRAFT_ASSET_MAP.heroWorkshop.src]
        .filter(Boolean)
        .map(resolveBackendAssetUrl)
    )
  );
  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setIndex(0);
    setLoaded(false);
  }, [src, fallbackSrc]);

  const activeSrc = candidates[index];

  if (!activeSrc) {
    return (
      <div className={`overflow-hidden ${roundedClass} ${className}`}>
        <ProductIllustration category={category} title={alt} className="w-full h-full" />
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#FFF8EB] ${roundedClass} ${className}`}>
      {!loaded && (
        <div
          className="absolute inset-0 animate-pulse bg-gradient-to-br from-[#FFF8EB] via-[#F8F6F0] to-[#E7AE43]/20"
          aria-hidden="true"
        />
      )}
      <img
        src={activeSrc}
        alt={alt || category}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        onLoad={() => setLoaded(true)}
        onError={() => {
          setLoaded(false);
          setIndex((prev) => prev + 1);
        }}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
}

export function ProductImage({
  product,
  src,
  alt,
  category,
  className = 'w-full h-48',
  eager = false,
}) {
  const mapped = resolveProductAsset(product || alt, category || product?.category || product?.categoryName);
  const resolvedSrc = src || product?.imageUrl || mapped.src;
  const resolvedAlt = alt || (product?.name ? `${product.name} handmade craft` : mapped.alt);

  return (
    <FallbackImage
      src={resolvedSrc}
      fallbackSrc={mapped.src}
      alt={resolvedAlt}
      category={category || product?.category || product?.categoryName || 'Traditional Crafts'}
      className={className}
      eager={eager}
    />
  );
}

export function CategoryImage({
  category,
  src,
  alt,
  className = 'w-full h-36',
  eager = false,
}) {
  const catName = typeof category === 'string' ? category : category?.name || 'Traditional Crafts';
  const mapped = resolveCategoryAsset(catName);
  const resolvedSrc = src || (typeof category === 'object' ? category?.imageUrl : null) || mapped.src;

  return (
    <FallbackImage
      src={resolvedSrc}
      fallbackSrc={mapped.src}
      alt={alt || `${catName} craft category`}
      category={catName}
      className={className}
      eager={eager}
    />
  );
}

export function MaterialImage({
  material,
  src,
  alt,
  className = 'w-16 h-16 rounded-xl',
}) {
  const mapped = resolveMaterialAsset(material);
  const resolvedSrc = src || material?.imageUrl || mapped.src;
  const resolvedAlt = alt || (material?.name ? `${material.name} craft raw material` : mapped.alt);

  return (
    <FallbackImage
      src={resolvedSrc}
      fallbackSrc={mapped.src}
      alt={resolvedAlt}
      category={material?.category || 'Raw Materials'}
      className={className}
    />
  );
}

export function ProfileImage({
  profile,
  role = 'ARTISAN',
  src,
  alt,
  className = 'w-12 h-12 rounded-2xl',
}) {
  const mapped = resolveProfileAsset(profile || role);
  const resolvedSrc = src || mapped.src;
  const resolvedAlt =
    alt ||
    profile?.businessName ||
    profile?.fullName ||
    profile?.name ||
    mapped.alt;

  return (
    <FallbackImage
      src={resolvedSrc}
      fallbackSrc={role === 'SUPPLIER' ? CRAFT_ASSET_MAP.supplierStore.src : CRAFT_ASSET_MAP.artisanProfile.src}
      alt={resolvedAlt}
      category={profile?.category || 'Traditional Crafts'}
      className={className}
    />
  );
}
