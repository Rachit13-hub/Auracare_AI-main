import { ExternalLink, Star } from 'lucide-react';

export default function ProductCard({ product, matchScore }) {
  const priceColors = { budget: '#3F6B33', 'mid-range': 'var(--lav-deep)', premium: 'var(--butter-deep)' };

  return (
    <div
      className="rounded-3xl p-5 transition-all duration-200 hover:shadow-md hover:-translate-y-0.5 cursor-pointer"
      style={{ background: 'white', border: '1px solid var(--line)', boxShadow: 'var(--shadow-sm)' }}
    >
      {/* Image + match score */}
      <div className="relative mb-4">
        <div className="w-full aspect-square rounded-2xl overflow-hidden" style={{ background: 'var(--peach-soft)' }}>
          {product.imageUrl && (
            <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" loading="lazy" />
          )}
        </div>
        {matchScore !== undefined && (
          <div
            className="absolute top-2 right-2 px-2.5 py-1 rounded-full text-xs font-800"
            style={{ background: 'var(--lav)', color: 'white', fontWeight: 800 }}
          >
            {matchScore}% match
          </div>
        )}
      </div>

      {/* Info */}
      <div className="text-xs font-700 mb-1" style={{ fontWeight: 700, color: 'var(--muted)', textTransform: 'uppercase', letterSpacing: '.06em' }}>
        {product.brand}
      </div>
      <h4 className="font-800 text-sm leading-snug mb-3" style={{ fontWeight: 800, color: 'var(--ink)' }}>
        {product.name}
      </h4>

      {/* Ingredients */}
      {product.keyIngredients?.length > 0 && (
        <div className="flex flex-wrap gap-1.5 mb-3">
          {product.keyIngredients.slice(0, 3).map(ing => (
            <span key={ing} className="px-2 py-0.5 rounded-full text-xs font-600" style={{ fontWeight: 600, background: 'var(--lav-soft)', color: 'var(--lav-deep)' }}>
              {ing}
            </span>
          ))}
        </div>
      )}

      {/* Badges */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {product.isVegan && <span className="px-2 py-0.5 rounded-full text-xs font-600" style={{ fontWeight: 600, background: '#E8F5E9', color: '#2E7D32' }}>Vegan</span>}
        {product.isCrueltyFree && <span className="px-2 py-0.5 rounded-full text-xs font-600" style={{ fontWeight: 600, background: '#FFF3E0', color: '#E65100' }}>Cruelty-free</span>}
        {product.isFragranceFree && <span className="px-2 py-0.5 rounded-full text-xs font-600" style={{ fontWeight: 600, background: '#F3E5F5', color: '#7B1FA2' }}>Fragrance-free</span>}
      </div>

      {/* Price + rating + CTA */}
      <div className="flex items-center justify-between">
        <div>
          <span className="font-800 text-lg" style={{ fontWeight: 800, color: 'var(--ink)' }}>
            ₹{product.price.toLocaleString('en-IN')}
          </span>
          {product.rating && (
            <div className="flex items-center gap-1 mt-0.5">
              <Star size={10} fill="var(--butter-deep)" color="var(--butter-deep)" />
              <span className="text-xs font-600" style={{ fontWeight: 600, color: 'var(--muted)' }}>{product.rating} ({product.reviewCount?.toLocaleString()})</span>
            </div>
          )}
        </div>
        {product.purchaseUrl && (
          <a
            href={product.purchaseUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-700 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-sm"
            style={{ background: 'var(--ink)', color: 'white', fontWeight: 700 }}
            onClick={e => e.stopPropagation()}
          >
            Buy <ExternalLink size={11} />
          </a>
        )}
      </div>
    </div>
  );
}
