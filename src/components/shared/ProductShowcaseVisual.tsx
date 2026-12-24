import React from 'react';
import type { ProductItem } from '@/src/types/carsberg';
import { SafeImage } from '@/src/components/shared/SafeImage';

interface ProductShowcaseVisualProps {
  product: ProductItem;
  className?: string;
}

/**
 * Renders distinct studio counter visuals for CARSBERG's active product lineup:
 * - Fabvé: 3-cloth microfiber kit (Glass, Interior & Exterior)
 * - Clarvé: 500 ml crystal-clear windshield cleaner fluid
 */
export function ProductShowcaseVisual({ product, className = '' }: ProductShowcaseVisualProps) {
  if (product.id !== 'prd-fabve' && product.id !== 'prd-clarve') {
    return (
      <SafeImage
        src={product.images[0]}
        alt={product.name}
        fallbackTitle={product.name}
        className={`h-full w-full object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`relative h-full w-full overflow-hidden select-none ${className}`}
      aria-label={`${product.name} product presentation`}
    >
      {product.id === 'prd-fabve' && <FabveMicrofiberArt volume={product.volume} />}
      {product.id === 'prd-clarve' && <ClarveWindshieldFluidArt volume={product.volume} />}
    </div>
  );
}

/* Fabvé — Microfiber kit with 3 cloths for Glass, Interior & Exterior */
function FabveMicrofiberArt({ volume }: { volume: string }) {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" role="img" aria-label="Fabvé 3-Cloth Microfiber Kit">
      <defs>
        <radialGradient id="fabBg" cx="50%" cy="38%" r="68%">
          <stop offset="0%" stopColor="#1A2C27" />
          <stop offset="100%" stopColor="#090D0C" />
        </radialGradient>
      </defs>
      <rect width="400" height="300" fill="url(#fabBg)" />
      <rect x="0" y="232" width="400" height="68" fill="#0D1210" />
      <ellipse cx="200" cy="242" rx="116" ry="14" fill="#000000" fillOpacity="0.65" />

      {/* Bottom cloth — Deep Forest Green (Exterior) */}
      <rect x="90" y="186" width="220" height="48" rx="12" fill="#255D3A" stroke="#1D6E45" strokeWidth="1.5" />
      <line x1="106" y1="210" x2="294" y2="210" stroke="#163D25" strokeWidth="2" strokeDasharray="4 4" />

      {/* Middle cloth — CARSBERG Turquoise (Interior) */}
      <rect x="100" y="138" width="200" height="48" rx="12" fill="#1B897E" stroke="#8CB7AE" strokeWidth="1.5" />
      <line x1="116" y1="162" x2="284" y2="162" stroke="#0F544D" strokeWidth="2" strokeDasharray="4 4" />

      {/* Top cloth — Iceberg Mint (Glass) */}
      <rect x="110" y="90" width="180" height="48" rx="12" fill="#8CB7AE" stroke="#C9E5D9" strokeWidth="1.5" />
      <line x1="126" y1="114" x2="274" y2="114" stroke="#4F7971" strokeWidth="2" strokeDasharray="4 4" />

      {/* Zone tag pills inside left margin */}
      <text x="128" y="118" fill="#091513" fontSize="7.5" fontWeight="800" letterSpacing="0.8">GLASS</text>
      <text x="118" y="166" fill="#FFFFFF" fontSize="7.5" fontWeight="800" letterSpacing="0.8">INTERIOR</text>
      <text x="108" y="214" fill="#C9E5D9" fontSize="7.5" fontWeight="800" letterSpacing="0.8">EXTERIOR</text>

      {/* Studio belly-band around stack */}
      <rect x="165" y="84" width="76" height="154" rx="5" fill="#0B0F0E" stroke="#EDB635" strokeWidth="1.4" />
      <text x="203" y="120" textAnchor="middle" fill="#8CB7AE" fontSize="8" fontWeight="800" letterSpacing="1.6">CARSBERG</text>
      <text x="203" y="150" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800" letterSpacing="0.6">Fabvé</text>
      <line x1="180" y1="162" x2="226" y2="162" stroke="#1B897E" strokeWidth="1.5" />
      <text x="203" y="182" textAnchor="middle" fill="#EDB635" fontSize="8.5" fontWeight="700">3 CLOTHS</text>
      <text x="203" y="198" textAnchor="middle" fill="#C9E5D9" fontSize="7">GLASS · INT · EXT</text>
      <text x="203" y="218" textAnchor="middle" fill="#8CB7AE" fontSize="7">{volume}</text>
    </svg>
  );
}

/* Clarvé — 500 ml windshield fluid for removing road grime, dirt & bird droppings */
function ClarveWindshieldFluidArt({ volume }: { volume: string }) {
  return (
    <svg viewBox="0 0 400 300" className="h-full w-full" role="img" aria-label="Clarvé Windshield Fluid Bottle">
      <defs>
        <radialGradient id="clrBg" cx="50%" cy="40%" r="68%">
          <stop offset="0%" stopColor="#163532" />
          <stop offset="100%" stopColor="#080D0C" />
        </radialGradient>
        <linearGradient id="clrLiquid" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#8CB7AE" />
          <stop offset="52%" stopColor="#1B897E" />
          <stop offset="100%" stopColor="#104E48" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill="url(#clrBg)" />

      {/* Crisp windshield arc & clean mist rays */}
      <path d="M55 190 A145 145 0 0 1 345 190" fill="none" stroke="#C9E5D9" strokeOpacity="0.22" strokeWidth="2" strokeDasharray="6 6" />
      <g fill="#C9E5D9" fillOpacity="0.32">
        <circle cx="96" cy="112" r="4" />
        <circle cx="116" cy="92" r="2.5" />
        <circle cx="304" cy="98" r="5" />
        <circle cx="322" cy="124" r="3" />
      </g>

      <rect x="0" y="232" width="400" height="68" fill="#0B1110" />
      <ellipse cx="200" cy="242" rx="70" ry="11" fill="#000000" fillOpacity="0.65" />

      {/* Precision cap & neck */}
      <rect x="180" y="42" width="40" height="22" rx="4" fill="#18201E" stroke="#8CB7AE" strokeWidth="1.4" />
      <rect x="185" y="64" width="30" height="12" fill="#253330" />

      {/* Translucent turquoise glass-fluid bottle */}
      <path
        d="M156 96 C156 80 176 74 200 74 C224 74 244 80 244 96 L248 232 C248 238 242 242 236 242 L164 242 C158 242 152 238 152 232 Z"
        fill="url(#clrLiquid)"
        stroke="#C9E5D9"
        strokeOpacity="0.4"
        strokeWidth="1.2"
      />
      <path d="M164 96 L162 230" stroke="#FFFFFF" strokeOpacity="0.38" strokeWidth="5.5" strokeLinecap="round" />

      {/* Studio label */}
      <rect x="155" y="114" width="90" height="104" rx="5" fill="#0B1110" stroke="#1B897E" strokeOpacity="0.7" strokeWidth="1.2" />
      <rect x="155" y="114" width="90" height="5" fill="#EDB635" />
      <text x="200" y="138" textAnchor="middle" fill="#8CB7AE" fontSize="9.5" fontWeight="800" letterSpacing="2">CARSBERG</text>
      <text x="200" y="162" textAnchor="middle" fill="#FFFFFF" fontSize="15" fontWeight="800" letterSpacing="0.5">Clarvé</text>
      <line x1="170" y1="172" x2="230" y2="172" stroke="#1B897E" strokeOpacity="0.5" />
      <text x="200" y="189" textAnchor="middle" fill="#C9E5D9" fontSize="8" fontWeight="700">WINDSHIELD FLUID</text>
      <text x="200" y="205" textAnchor="middle" fill="#9BA3B0" fontSize="8">{volume}</text>
    </svg>
  );
}
