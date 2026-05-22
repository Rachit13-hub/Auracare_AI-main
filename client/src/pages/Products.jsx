import { useEffect, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { productApi, analysisApi } from '../services/api';
import ProductCard from '../components/ProductCard';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = ['All', 'cleanser', 'toner', 'serum', 'moisturizer', 'spf', 'eye-cream', 'treatment', 'mask', 'exfoliant', 'oil'];
const PRICE_RANGES = ['All', 'budget', 'mid-range', 'premium'];

export default function Products() {
  const [products, setProducts] = useState([]);
  const [recommendations, setRecommendations] = useState({});
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [latestAnalysisId, setLatestAnalysisId] = useState(null);
  const [showRecs, setShowRecs] = useState(false);

  const [filters, setFilters] = useState({
    category: '',
    priceRange: '',
    vegan: false,
    crueltyFree: false,
    fragranceFree: false,
    search: '',
  });

  const { user } = useAuth();

  useEffect(() => {
    if (user) {
      analysisApi.getHistory({ page: 1, limit: 1 })
        .then(({ data }) => {
          if (data.analyses?.[0]) {
            setLatestAnalysisId(data.analyses[0]._id);
            return productApi.getRecommendations(data.analyses[0]._id);
          }
        })
        .then(res => { if (res) setRecommendations(res.data.recommendations); })
        .catch(() => {});
    }
  }, [user]);

  useEffect(() => {
    setLoading(true);
    const params = { page, limit: 12 };
    if (filters.category) params.category = filters.category;
    if (filters.priceRange) params.priceRange = filters.priceRange;
    if (filters.vegan) params.vegan = 'true';
    if (filters.crueltyFree) params.crueltyFree = 'true';
    if (filters.fragranceFree) params.fragranceFree = 'true';
    if (filters.search) params.search = filters.search;

    productApi.list(params)
      .then(({ data }) => { setProducts(data.products); setTotal(data.total); })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [filters, page]);

  const setFilter = (key, val) => { setFilters(f => ({ ...f, [key]: val })); setPage(1); };
  const clearFilters = () => { setFilters({ category: '', priceRange: '', vegan: false, crueltyFree: false, fragranceFree: false, search: '' }); setPage(1); };
  const hasFilters = filters.category || filters.priceRange || filters.vegan || filters.crueltyFree || filters.fragranceFree || filters.search;

  const recEntries = Object.entries(recommendations);

  return (
    <div className="min-h-screen pt-20 pb-20" style={{ background: 'var(--bg)' }}>
      <div className="container" style={{ maxWidth: 1240, margin: '0 auto', padding: '0 32px' }}>
        {/* Header */}
        <div className="mb-8">
          <div className="eyebrow mb-3" style={{ fontSize: 11 }}>Product library</div>
          <h1 className="font-extrabold mb-3" style={{ fontSize: 'clamp(32px, 4vw, 52px)', letterSpacing: '-.03em' }}>
            Products that <span className="serif" style={{ color: 'var(--lav-deep)' }}>match</span> your skin.
          </h1>
          {recEntries.length > 0 && (
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowRecs(!showRecs)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-2xl font-700 text-sm cursor-pointer transition-all"
                style={{ fontWeight: 700, background: showRecs ? 'var(--lav)' : 'var(--lav-soft)', color: showRecs ? 'white' : 'var(--lav-deep)' }}
              >
                ✦ Show my picks ({recEntries.length} categories)
              </button>
            </div>
          )}
        </div>

        {/* Personalized Recommendations */}
        {showRecs && recEntries.length > 0 && (
          <div className="mb-10">
            <div className="eyebrow mb-5" style={{ fontSize: 11 }}>Based on your latest analysis</div>
            {recEntries.map(([category, picks]) => (
              <div key={category} className="mb-8">
                <h3 className="font-800 text-lg mb-4 capitalize" style={{ fontWeight: 800 }}>{category}</h3>
                <div className="grid sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {picks.map((p, i) => <ProductCard key={i} product={p} matchScore={p.matchScore} />)}
                </div>
              </div>
            ))}
            <div className="h-px my-8" style={{ background: 'var(--line)' }} />
          </div>
        )}

        {/* Search */}
        <div className="relative mb-5">
          <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted)' }} />
          <input
            type="text"
            placeholder="Search products, brands, or ingredients…"
            value={filters.search}
            onChange={e => setFilter('search', e.target.value)}
            className="w-full pl-11 pr-4 py-3.5 rounded-2xl text-sm outline-none"
            style={{ background: 'white', border: '1.5px solid var(--line)', color: 'var(--ink)' }}
            onFocus={e => e.target.style.borderColor = 'var(--lav)'}
            onBlur={e => e.target.style.borderColor = 'var(--line)'}
          />
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3 mb-6">
          {/* Category chips */}
          <div className="flex flex-wrap gap-2">
            {CATEGORIES.map(cat => (
              <button
                key={cat}
                onClick={() => setFilter('category', cat === 'All' ? '' : cat)}
                className="px-4 py-2 rounded-full text-xs font-700 capitalize transition-all cursor-pointer"
                style={{ fontWeight: 700, background: (cat === 'All' && !filters.category) || filters.category === cat ? 'var(--ink)' : 'white', color: (cat === 'All' && !filters.category) || filters.category === cat ? 'white' : 'var(--ink-2)', border: '1px solid var(--line)' }}
              >
                {cat}
              </button>
            ))}
          </div>

          {/* Price range */}
          <select
            value={filters.priceRange}
            onChange={e => setFilter('priceRange', e.target.value)}
            className="px-4 py-2 rounded-full text-xs font-700 outline-none cursor-pointer"
            style={{ fontWeight: 700, background: 'white', border: '1px solid var(--line)', color: 'var(--ink-2)' }}
          >
            {PRICE_RANGES.map(p => <option key={p} value={p === 'All' ? '' : p}>{p === 'All' ? 'All prices' : p}</option>)}
          </select>

          {/* Toggle filters */}
          {[
            { key: 'vegan', label: 'Vegan' },
            { key: 'crueltyFree', label: 'Cruelty-free' },
            { key: 'fragranceFree', label: 'Fragrance-free' },
          ].map(({ key, label }) => (
            <button
              key={key}
              onClick={() => setFilter(key, !filters[key])}
              className="px-4 py-2 rounded-full text-xs font-700 transition-all cursor-pointer"
              style={{ fontWeight: 700, background: filters[key] ? 'var(--lav)' : 'white', color: filters[key] ? 'white' : 'var(--ink-2)', border: '1px solid var(--line)' }}
            >
              {label}
            </button>
          ))}

          {hasFilters && (
            <button onClick={clearFilters} className="flex items-center gap-1.5 px-3 py-2 rounded-full text-xs font-700 cursor-pointer" style={{ fontWeight: 700, color: 'var(--muted)', border: '1px solid var(--line)', background: 'white' }}>
              <X size={12} /> Clear
            </button>
          )}
        </div>

        {/* Product grid */}
        {loading ? (
          <div className="flex justify-center py-20">
            <div className="flex gap-2"><span className="loading-dot" /><span className="loading-dot" /><span className="loading-dot" /></div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-20">
            <p style={{ color: 'var(--muted)' }}>No products found. Try different filters.</p>
            <button onClick={clearFilters} className="mt-4 px-5 py-2.5 rounded-2xl font-700 text-sm cursor-pointer" style={{ fontWeight: 700, background: 'var(--ink)', color: 'white' }}>Reset filters</button>
          </div>
        ) : (
          <>
            <div className="text-sm mb-5" style={{ color: 'var(--muted)' }}>{total} products found</div>
            <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
              {products.map((p, i) => <ProductCard key={i} product={p} />)}
            </div>

            {/* Pagination */}
            {total > 12 && (
              <div className="flex justify-center gap-2 mt-10">
                <button disabled={page === 1} onClick={() => setPage(p => p - 1)} className="px-5 py-2.5 rounded-2xl font-700 text-sm disabled:opacity-40 cursor-pointer" style={{ fontWeight: 700, background: 'white', border: '1px solid var(--line)' }}>
                  ← Prev
                </button>
                <span className="px-4 py-2.5 text-sm" style={{ color: 'var(--muted)' }}>Page {page} of {Math.ceil(total / 12)}</span>
                <button disabled={page >= Math.ceil(total / 12)} onClick={() => setPage(p => p + 1)} className="px-5 py-2.5 rounded-2xl font-700 text-sm disabled:opacity-40 cursor-pointer" style={{ fontWeight: 700, background: 'var(--ink)', color: 'white' }}>
                  Next →
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
