import { useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HiOutlineAdjustmentsHorizontal, HiOutlineXMark, HiOutlineMagnifyingGlass, HiOutlineChevronLeft, HiOutlineChevronRight } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import { api } from '../lib/api';
import ProductCard from '../components/ProductCard';
import Dialog from '../components/Dialog';
import { baseInputClass } from '../components/Field';

// Shared between the desktop sidebar and the mobile filter drawer — previously
// duplicated verbatim in both places.
const FilterPanel = ({
  t,
  searchInput,
  onSearchChange,
  onClearSearch,
  categories,
  category,
  onSelectCategory,
  pricePresets,
  currentPricePreset,
  onSelectPricePreset,
  filterOptions,
  activeFilterKeys,
  onToggleFilter,
  hasActiveFilters,
  onClearFilters,
}) => (
  <div className="space-y-8">
    {/* Search */}
    <div>
      <h4 className="section-subheading mb-4">{t('catalog.search')}</h4>
      <div className="relative">
        <HiOutlineMagnifyingGlass className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-tertiary" />
        <input
          type="text"
          placeholder={t('catalog.search')}
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          className={`${baseInputClass} pl-9 pr-8 py-2.5`}
        />
        {searchInput && (
          <button
            onClick={onClearSearch}
            aria-label={t('common.clearSearch', 'Clear search')}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-tertiary hover:text-gold-ink transition-colors focus-visible:outline-none"
          >
            <HiOutlineXMark className="w-4 h-4" />
          </button>
        )}
      </div>
    </div>

    {/* Categories */}
    <div>
      <h4 className="section-subheading mb-4">{t('catalog.categories')}</h4>
      <div className="space-y-2">
        <button
          onClick={() => onSelectCategory('')}
          className={`block w-full text-left text-sm py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 ${
            !category ? 'text-gold-ink' : 'text-secondary hover:text-ivory-100'
          }`}
        >
          {t('catalog.all')}
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            onClick={() => onSelectCategory(cat._id)}
            className={`block w-full text-left text-sm py-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 ${
              category === cat._id ? 'text-gold-ink' : 'text-secondary hover:text-ivory-100'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>
    </div>

    {/* Price Range */}
    <div>
      <h4 className="section-subheading mb-4">{t('catalog.price')}</h4>
      <div className="flex flex-wrap gap-2">
        {pricePresets.map((preset, i) => (
          <button
            key={i}
            onClick={() => onSelectPricePreset(preset)}
            className={`px-3 py-1.5 text-[11px] uppercase tracking-[0.1em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 ${
              currentPricePreset === i
                ? 'bg-gold text-ink font-medium'
                : 'border border-ivory-100/10 text-secondary hover:border-gold-ink/30 hover:text-gold-ink'
            }`}
          >
            {preset.label}
          </button>
        ))}
      </div>
    </div>

    {/* Tags */}
    <div>
      <h4 className="section-subheading mb-4">{t('catalog.filters')}</h4>
      <div className="space-y-2">
        {filterOptions.map((opt) => {
          const isActive = activeFilterKeys[opt.key] === opt.value;
          return (
            <label key={opt.key} className="flex items-center gap-3 cursor-pointer group">
              <input
                type="checkbox"
                checked={isActive}
                onChange={() => onToggleFilter(opt.key, isActive ? '' : opt.value)}
                className="w-4 h-4 bg-charcoal-800 border border-ivory-100/20 rounded checked:bg-gold checked:border-gold-ink focus-visible:ring-2 focus-visible:ring-gold-ink/50 focus:ring-offset-0 cursor-pointer"
              />
              <span className={`text-sm transition-colors ${isActive ? 'text-gold-ink' : 'text-secondary group-hover:text-ivory-100'}`}>
                {opt.label}
              </span>
            </label>
          );
        })}
      </div>
    </div>

    {hasActiveFilters && (
      <button
        onClick={onClearFilters}
        className="text-xs uppercase tracking-[0.15em] text-tertiary hover:text-gold-ink transition-colors focus-visible:outline-none"
      >
        {t('catalog.clearFilters')}
      </button>
    )}
  </div>
);

const getPageItems = (current, total) => {
  if (total <= 1) return [1];
  const delta = 1;
  const pages = new Set([1, total, current]);
  for (let i = current - delta; i <= current + delta; i++) {
    if (i > 1 && i < total) pages.add(i);
  }
  const sorted = [...pages].sort((a, b) => a - b);
  const withGaps = [];
  sorted.forEach((p, idx) => {
    if (idx > 0 && p - sorted[idx - 1] > 1) withGaps.push(`ellipsis-${p}`);
    withGaps.push(p);
  });
  return withGaps;
};

const Catalog = () => {
  const { t } = useTranslation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const SORT_OPTIONS = [
    { label: t('catalog.newest'), value: 'newest' },
    { label: t('catalog.priceLowHigh'), value: 'price_asc' },
    { label: t('catalog.priceHighLow'), value: 'price_desc' },
    { label: t('catalog.mostPopular'), value: 'popular' },
  ];

  const FILTER_OPTIONS = [
    { label: t('catalog.premium'), key: 'premium', value: 'true' },
    { label: t('catalog.newArrivals'), key: 'new', value: 'true' },
    { label: t('catalog.giftIdeas'), key: 'gift', value: 'true' },
  ];

  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const premium = searchParams.get('premium') || '';
  const isNew = searchParams.get('new') || '';
  const gift = searchParams.get('gift') || '';
  const page = parseInt(searchParams.get('page') || '1');
  const search = searchParams.get('search') || '';
  const minPrice = searchParams.get('minPrice') || '';
  const maxPrice = searchParams.get('maxPrice') || '';

  // Debounced search
  const [searchInput, setSearchInput] = useState(search);
  const debounceRef = useRef(null);

  const { data: categoriesData } = useQuery({
    queryKey: ['categories'],
    queryFn: () => api.get('/categories'),
  });

  const { data: productsData, isLoading } = useQuery({
    queryKey: ['products', { category, sort, premium, isNew: isNew, gift, page, search, minPrice, maxPrice }],
    queryFn: () =>
      api.get(
        `/products?page=${page}&limit=12&sort=${sort}${
          category ? `&category=${category}` : ''
        }${premium ? '&premium=true' : ''}${isNew ? '&new=true' : ''}${gift ? '&gift=true' : ''}${
          search ? `&search=${search}` : ''
        }${minPrice ? `&minPrice=${minPrice}` : ''}${maxPrice ? `&maxPrice=${maxPrice}` : ''}`
      ),
  });

  const categories = categoriesData?.data?.categories || [];
  const products = productsData?.data?.products || [];
  const pagination = productsData?.data?.pagination || { page: 1, pages: 1, total: 0 };

  const updateFilter = (key, value) => {
    const params = new URLSearchParams(searchParams);
    if (value) {
      params.set(key, value);
    } else {
      params.delete(key);
    }
    if (key !== 'page') params.set('page', '1');
    setSearchParams(params);
  };

  const selectPricePreset = (preset) => {
    const params = new URLSearchParams(searchParams);
    if (preset.min) params.set('minPrice', preset.min);
    else params.delete('minPrice');
    if (preset.max) params.set('maxPrice', preset.max);
    else params.delete('maxPrice');
    params.set('page', '1');
    setSearchParams(params);
  };

  const clearFilters = () => {
    setSearchInput('');
    setSearchParams({});
  };

  const hasActiveFilters = category || premium || isNew || gift || search || minPrice || maxPrice;

  const handleSearchChange = (value) => {
    setSearchInput(value);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      updateFilter('search', value);
    }, 400);
  };

  const clearSearch = () => {
    setSearchInput('');
    updateFilter('search', '');
  };

  const PRICE_PRESETS = [
    { label: t('catalog.all'), min: '', max: '' },
    { label: t('catalog.under'), min: '', max: '200000' },
    { label: t('catalog.mid'), min: '200000', max: '400000' },
    { label: t('catalog.premium'), min: '400000', max: '' },
  ];

  const currentPricePreset = PRICE_PRESETS.findIndex((p) => p.min === minPrice && p.max === maxPrice);

  const activeFilterKeys = { premium, new: isNew, gift };

  const filterPanelProps = {
    t,
    searchInput,
    onSearchChange: handleSearchChange,
    onClearSearch: clearSearch,
    categories,
    category,
    onSelectCategory: (id) => updateFilter('category', id),
    pricePresets: PRICE_PRESETS,
    currentPricePreset,
    onSelectPricePreset: selectPricePreset,
    filterOptions: FILTER_OPTIONS,
    activeFilterKeys,
    onToggleFilter: updateFilter,
    hasActiveFilters,
    onClearFilters: clearFilters,
  };

  return (
    <div className="pt-24 pb-20">
      {/* Header */}
      <div className="max-w-7xl mx-auto px-6 lg:px-8 mb-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
          <p className="section-subheading mb-3">{t('catalog.subtitle')}</p>
          <h1 className="section-heading">{t('catalog.title')}</h1>
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex gap-8 lg:gap-12">
          {/* Sidebar Filters - Desktop */}
          <aside className="hidden lg:block w-64 shrink-0">
            <div className="sticky top-28">
              <FilterPanel {...filterPanelProps} />
            </div>
          </aside>

          {/* Main Content */}
          <div className="flex-1 min-w-0">
            {/* Top bar */}
            <div className="flex items-center justify-between mb-8">
              <div className="flex items-center gap-4">
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden flex items-center gap-2 text-sm text-secondary hover:text-gold-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50"
                >
                  <HiOutlineAdjustmentsHorizontal className="w-5 h-5" />
                  {t('catalog.filters')}
                </button>
                <p className="text-sm text-tertiary">
                  {pagination.total} {pagination.total === 1 ? t('catalog.product') : t('catalog.products')}
                </p>
              </div>

              {/* Sort */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-tertiary uppercase tracking-[0.1em] hidden sm:inline">{t('catalog.sortBy')}</span>
                <select
                  value={sort}
                  onChange={(e) => updateFilter('sort', e.target.value)}
                  className="bg-charcoal-800 text-ivory-100 text-sm border border-ivory-100/10 px-3 py-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 focus:border-gold-ink/50 cursor-pointer"
                >
                  {SORT_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Active filters tags */}
            {hasActiveFilters && (
              <div className="flex flex-wrap gap-2 mb-6">
                {category && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold-ink/10 text-gold-ink text-xs">
                    {categories.find((c) => c._id === category)?.name || 'Category'}
                    <button onClick={() => updateFilter('category', '')} aria-label={t('common.removeFilter', 'Remove filter')} className="focus-visible:outline-none">
                      <HiOutlineXMark className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {premium && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold-ink/10 text-gold-ink text-xs">
                    {t('catalog.premium')}
                    <button onClick={() => updateFilter('premium', '')} aria-label={t('common.removeFilter', 'Remove filter')} className="focus-visible:outline-none">
                      <HiOutlineXMark className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {isNew && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold-ink/10 text-gold-ink text-xs">
                    {t('catalog.newArrivals')}
                    <button onClick={() => updateFilter('new', '')} aria-label={t('common.removeFilter', 'Remove filter')} className="focus-visible:outline-none">
                      <HiOutlineXMark className="w-3 h-3" />
                    </button>
                  </span>
                )}
                {gift && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-gold-ink/10 text-gold-ink text-xs">
                    {t('catalog.giftIdeas')}
                    <button onClick={() => updateFilter('gift', '')} aria-label={t('common.removeFilter', 'Remove filter')} className="focus-visible:outline-none">
                      <HiOutlineXMark className="w-3 h-3" />
                    </button>
                  </span>
                )}
              </div>
            )}

            {/* Product Grid */}
            {isLoading ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {[...Array(6)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="bg-charcoal-800 aspect-[3/4] mb-4" />
                    <div className="h-3 bg-charcoal-800 rounded w-1/3 mb-2" />
                    <div className="h-4 bg-charcoal-800 rounded w-2/3 mb-2" />
                    <div className="h-3 bg-charcoal-800 rounded w-1/4" />
                  </div>
                ))}
              </div>
            ) : products.length === 0 ? (
              <div className="text-center py-20">
                <p className="text-secondary text-lg mb-2">{t('catalog.noProducts')}</p>
                <p className="text-tertiary text-sm">{t('catalog.adjustFilters')}</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
                {products.map((product) => (
                  <motion.div key={product._id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
                    <ProductCard product={product} />
                  </motion.div>
                ))}
              </div>
            )}

            {/* Pagination */}
            {pagination.pages > 1 && (
              <nav aria-label={t('catalog.pagination', 'Pagination')} className="flex items-center justify-center gap-2 mt-16">
                <button
                  onClick={() => updateFilter('page', String(Math.max(1, page - 1)))}
                  disabled={page === 1}
                  aria-label={t('common.previousPage', 'Previous page')}
                  className="w-10 h-10 flex items-center justify-center text-secondary hover:text-gold-ink border border-ivory-100/10 hover:border-gold-ink/30 transition-colors disabled:opacity-30 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50"
                >
                  <HiOutlineChevronLeft className="w-4 h-4" />
                </button>

                {getPageItems(page, pagination.pages).map((item) =>
                  typeof item === 'number' ? (
                    <button
                      key={item}
                      onClick={() => updateFilter('page', item.toString())}
                      aria-current={page === item ? 'page' : undefined}
                      className={`w-10 h-10 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 ${
                        page === item
                          ? 'bg-gold text-ink font-medium'
                          : 'text-secondary hover:text-gold-ink border border-ivory-100/10 hover:border-gold-ink/30'
                      }`}
                    >
                      {item}
                    </button>
                  ) : (
                    <span key={item} className="w-10 h-10 flex items-center justify-center text-tertiary" aria-hidden="true">
                      &hellip;
                    </span>
                  )
                )}

                <button
                  onClick={() => updateFilter('page', String(Math.min(pagination.pages, page + 1)))}
                  disabled={page === pagination.pages}
                  aria-label={t('common.nextPage', 'Next page')}
                  className="w-10 h-10 flex items-center justify-center text-secondary hover:text-gold-ink border border-ivory-100/10 hover:border-gold-ink/30 transition-colors disabled:opacity-30 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50"
                >
                  <HiOutlineChevronRight className="w-4 h-4" />
                </button>
              </nav>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Drawer */}
      <Dialog
        isOpen={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        variant="drawer-left"
        ariaLabel={t('catalog.filters')}
        panelClassName="absolute left-0 top-0 bottom-0 w-80 max-w-[85vw] bg-charcoal-900 border-r border-ivory-100/10 p-6 overflow-y-auto lg:hidden"
      >
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-sm uppercase tracking-[0.2em] text-ivory-100">{t('catalog.filters')}</h3>
          <button
            onClick={() => setMobileFiltersOpen(false)}
            aria-label={t('common.closeMenu', 'Close menu')}
            className="text-secondary hover:text-gold-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 rounded-sm"
          >
            <HiOutlineXMark className="w-5 h-5" />
          </button>
        </div>
        <FilterPanel
          {...filterPanelProps}
          onSelectCategory={(id) => { updateFilter('category', id); setMobileFiltersOpen(false); }}
          onSelectPricePreset={(preset) => { selectPricePreset(preset); setMobileFiltersOpen(false); }}
          onToggleFilter={(key, value) => { updateFilter(key, value); setMobileFiltersOpen(false); }}
          onClearFilters={() => { clearFilters(); setMobileFiltersOpen(false); }}
        />
      </Dialog>
    </div>
  );
};

export default Catalog;
