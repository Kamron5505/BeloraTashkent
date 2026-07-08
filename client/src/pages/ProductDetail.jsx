import { useEffect, useRef, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HiOutlineShoppingBag, HiOutlineHeart, HiOutlineMinus, HiOutlinePlus, HiOutlineArrowLeft, HiOutlineTruck, HiOutlineShieldCheck, HiOutlineArrowPath, HiOutlineStar } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import { api } from '../lib/api';
import useCartStore from '../store/cartStore';
import useAuthStore from '../store/authStore';
import ProductCard from '../components/ProductCard';
import Badge from '../components/Badge';
import toast from 'react-hot-toast';

const ProductDetail = () => {
  const { slug } = useParams();
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const { t } = useTranslation();
  const addItem = useCartStore((s) => s.addItem);
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

  const ctaRef = useRef(null);
  const [ctaVisible, setCtaVisible] = useState(true);

  const { data: productData, isLoading } = useQuery({
    queryKey: ['product', slug],
    queryFn: () => api.get(`/products/${slug}`),
    enabled: !!slug,
  });

  const product = productData?.data?.product;
  const discount = product?.discountPercentage;

  const { data: relatedData } = useQuery({
    queryKey: ['related', product?._id],
    queryFn: () => api.get(`/products/${product._id}/related`),
    enabled: !!product?._id,
  });

  const relatedProducts = relatedData?.data?.products || [];

  useEffect(() => {
    const el = ctaRef.current;
    if (!el) return undefined;
    const observer = new IntersectionObserver(([entry]) => setCtaVisible(entry.isIntersecting), { threshold: 0 });
    observer.observe(el);
    return () => observer.disconnect();
  }, [product?._id]);

  const handleAddToCart = () => {
    if (!product) return;
    addItem(product, quantity);
    toast.success(`${product.name} ${t('product.addedToCart')}`);
  };

  const handleToggleFavorite = async () => {
    if (!isAuthenticated) {
      toast.error(t('product.pleaseSignIn'));
      return;
    }
    try {
      await api.post(`/favorites/${product._id}`);
      toast.success(t('product.addedToFavorites'));
    } catch {
      toast.error('Failed to add to favorites');
    }
  };

  if (isLoading) {
    return (
      <div className="pt-24 min-h-screen">
        <div className="max-w-7xl mx-auto px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 animate-pulse">
            <div className="bg-charcoal-800 aspect-[4/5]" />
            <div className="space-y-4">
              <div className="h-4 bg-charcoal-800 rounded w-1/4" />
              <div className="h-8 bg-charcoal-800 rounded w-3/4" />
              <div className="h-6 bg-charcoal-800 rounded w-1/3" />
              <div className="h-24 bg-charcoal-800 rounded" />
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="pt-24 min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-secondary text-lg mb-4">{t('product.notFound', 'Product not found')}</p>
          <Link to="/catalog" className="btn-outline">
            {t('product.backToCatalog')}
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images?.length ? product.images : [{ url: '/images/flower_1.jpg' }];

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Breadcrumb */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Link to="/catalog" className="inline-flex items-center gap-2 text-sm text-tertiary hover:text-gold-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 rounded-sm">
            <HiOutlineArrowLeft className="w-4 h-4" />
            {t('product.backToCatalog')}
          </Link>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16">
          {/* Image Gallery */}
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <div className="relative overflow-hidden bg-charcoal-800 aspect-[4/5] mb-4">
              <img
                src={images[selectedImage]?.url}
                alt={images[selectedImage]?.alt || product.name}
                className="w-full h-full object-cover"
              />
              {discount && (
                <Badge tone="burgundy" className="absolute top-4 left-4">
                  -{discount}%
                </Badge>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-3">
                {images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setSelectedImage(i)}
                    aria-label={`${t('product.viewImage', 'View image')} ${i + 1}`}
                    aria-current={selectedImage === i ? 'true' : undefined}
                    className={`w-20 h-20 overflow-hidden border-2 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 ${
                      selectedImage === i ? 'border-gold-ink' : 'border-transparent hover:border-ivory-100/20'
                    }`}
                  >
                    <img src={img.url} alt={img.alt || `${product.name} view ${i + 1}`} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Product Info */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="flex flex-col">
            <p className="text-xs uppercase tracking-[0.2em] text-tertiary mb-3">{product.category?.name || t('common.flowers')}</p>
            <h1 className="page-title text-3xl md:text-4xl mb-3">{product.name}</h1>

            {product.rating > 0 && (
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center gap-0.5">
                  {[...Array(5)].map((_, s) => (
                    <HiOutlineStar key={s} className={`w-4 h-4 ${s < Math.round(product.rating) ? 'text-gold-ink fill-gold-ink' : 'text-ivory-300/20'}`} />
                  ))}
                </div>
                <span className="text-sm text-secondary">{product.rating.toFixed(1)}</span>
              </div>
            )}

            {/* Price */}
            <div className="flex items-baseline gap-3 mb-6">
              {product.discountPrice ? (
                <>
                  <span className="text-3xl text-gold-ink font-medium">
                    {product.discountPrice.toLocaleString()} {t('common.so\'m')}
                  </span>
                  <span className="text-lg text-tertiary line-through">
                    {product.price.toLocaleString()} {t('common.so\'m')}
                  </span>
                </>
              ) : (
                <span className="text-3xl text-ivory-100 font-medium">
                  {product.price.toLocaleString()} {t('common.so\'m')}
                </span>
              )}
            </div>

            {/* Description */}
            <p className="text-secondary leading-relaxed mb-8">{product.description}</p>

            {/* Details */}
            <div className="space-y-3 mb-8 border-t border-ivory-100/5 pt-8">
              {product.composition && (
                <div className="flex gap-2">
                  <span className="text-sm text-tertiary w-32 shrink-0">{t('product.composition')}</span>
                  <span className="text-sm text-secondary">{product.composition}</span>
                </div>
              )}
              {product.size && (
                <div className="flex gap-2">
                  <span className="text-sm text-tertiary w-32 shrink-0">{t('product.size')}</span>
                  <span className="text-sm text-secondary">{product.size}</span>
                </div>
              )}
              {product.tags?.length > 0 && (
                <div className="flex gap-2">
                  <span className="text-sm text-tertiary w-32 shrink-0">{t('product.tags')}</span>
                  <div className="flex flex-wrap gap-2">
                    {product.tags.map((tag) => (
                      <span key={tag} className="text-xs px-2.5 py-1 bg-charcoal-800 text-secondary uppercase tracking-[0.1em]">
                        {tag}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              {product.stock !== undefined && (
                <div className="flex gap-2">
                  <span className="text-sm text-tertiary w-32 shrink-0">{t('product.availability')}</span>
                  <span className={`text-sm ${product.stock > 0 ? 'text-success' : 'text-burgundy'}`}>
                    {product.stock > 0 ? `${t('product.inStock')} (${product.stock} ${t('product.available')})` : t('product.outOfStock')}
                  </span>
                </div>
              )}
            </div>

            {/* Quantity + Add to Cart + Favorite */}
            {product.stock > 0 && (
              <div ref={ctaRef} className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-8">
                <div className="flex gap-3">
                  <div className="flex items-center border border-ivory-100/10">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      aria-label={t('product.decreaseQuantity', 'Decrease quantity')}
                      className="w-12 h-12 flex items-center justify-center text-secondary hover:text-gold-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50"
                    >
                      <HiOutlineMinus className="w-4 h-4" />
                    </button>
                    <span className="w-12 sm:w-16 text-center text-ivory-100 font-medium">{quantity}</span>
                    <button
                      onClick={() => setQuantity(Math.min(product.stock, quantity + 1))}
                      aria-label={t('product.increaseQuantity', 'Increase quantity')}
                      className="w-12 h-12 flex items-center justify-center text-secondary hover:text-gold-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50"
                    >
                      <HiOutlinePlus className="w-4 h-4" />
                    </button>
                  </div>

                  <button
                    onClick={handleToggleFavorite}
                    aria-label={t('product.addToFavorites')}
                    className="sm:hidden w-12 h-12 shrink-0 border border-ivory-100/10 flex items-center justify-center text-secondary hover:text-rose hover:border-rose/30 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50"
                  >
                    <HiOutlineHeart className="w-5 h-5" />
                  </button>
                </div>

                <button onClick={handleAddToCart} className="btn-primary flex-1 group">
                  <HiOutlineShoppingBag className="w-5 h-5 mr-2" />
                  {t('product.addToCart')}
                </button>

                <button
                  onClick={handleToggleFavorite}
                  aria-label={t('product.addToFavorites')}
                  className="hidden sm:flex w-12 h-12 shrink-0 border border-ivory-100/10 items-center justify-center text-secondary hover:text-rose hover:border-rose/30 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50"
                >
                  <HiOutlineHeart className="w-5 h-5" />
                </button>
              </div>
            )}

            {/* Shipping info */}
            <div className="border-t border-ivory-100/5 pt-6 space-y-3">
              <div className="flex items-center gap-3 text-sm text-secondary">
                <HiOutlineTruck className="w-4 h-4 text-gold-ink/70" />
                {t('common.freeDelivery')}
              </div>
              <div className="flex items-center gap-3 text-sm text-secondary">
                <HiOutlineShieldCheck className="w-4 h-4 text-gold-ink/70" />
                {t('common.freshnessGuaranteed')}
              </div>
              <div className="flex items-center gap-3 text-sm text-secondary">
                <HiOutlineArrowPath className="w-4 h-4 text-gold-ink/70" />
                {t('common.easyReturns')}
              </div>
            </div>
          </motion.div>
        </div>

        {/* Related Products */}
        {relatedProducts.length > 0 && (
          <section className="mt-24 pt-16 border-t border-ivory-100/5">
            <motion.div initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} className="mb-12">
              <p className="section-subheading mb-3">{t('product.youMayAlsoLike')}</p>
              <h2 className="section-heading">{t('product.completeYourExperience')}</h2>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
              {relatedProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          </section>
        )}
      </div>

      {/* Sticky mobile add-to-cart bar — shown once the main CTA row scrolls out of view */}
      {product.stock > 0 && (
        <div
          className={`lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-charcoal-900/95 backdrop-blur-lg border-t border-ivory-100/10 px-4 py-3 flex items-center gap-3 transition-transform duration-300 ${
            ctaVisible ? 'translate-y-full' : 'translate-y-0'
          }`}
        >
          <div className="flex-1 min-w-0">
            <p className="text-[11px] text-tertiary uppercase tracking-[0.15em] truncate">{product.name}</p>
            <p className="text-gold-ink font-semibold">
              {(product.discountPrice || product.price).toLocaleString()} {t('common.so\'m')}
            </p>
          </div>
          <button onClick={handleAddToCart} className="btn-primary whitespace-nowrap">
            <HiOutlineShoppingBag className="w-4 h-4 mr-2" />
            {t('product.addToCart')}
          </button>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
