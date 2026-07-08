import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { HiOutlineXMark } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import Badge from '../components/Badge';
import Dialog from '../components/Dialog';

// One entry per unique source photo — real product photography, captions
// matched to what's actually shown in each shot.
const GALLERY_IMAGES = [
  { src: '/images/flower_1.jpg', alt: 'Crimson Garden Rose Mix', category: 'premium' },
  { src: '/images/flower_2.jpg', alt: 'Blush & Ivory Spray Roses', category: 'seasonal' },
  { src: '/images/flower_3.jpg', alt: 'Magenta Garden Rose Bouquet', category: 'premium' },
  { src: '/images/flower_4.jpg', alt: 'Fifty Red Roses', category: 'premium' },
  { src: '/images/flower_5.jpg', alt: 'Dusty Rose & Lavender Mix', category: 'seasonal' },
  { src: '/images/flower_6.jpg', alt: 'Champagne Garden Roses', category: 'premium' },
  { src: '/images/flower_7.jpg', alt: 'Ivory Spray Rose Bouquet', category: 'wedding' },
  { src: '/images/flower_8.jpg', alt: 'Blush Pink Rose Bouquet', category: 'seasonal' },
  { src: '/images/flower_9.jpg', alt: 'Fuchsia Rose & Statice', category: 'premium' },
  { src: '/images/flower_10.jpg', alt: 'Rose & Statice Signature Bouquet', category: 'premium' },
];

const CATEGORIES = ['all', 'premium', 'seasonal', 'wedding'];

const CATEGORY_TONE = { premium: 'gold', wedding: 'rose', seasonal: 'neutral' };

const Gallery = () => {
  const { t } = useTranslation();
  const [selectedImage, setSelectedImage] = useState(null);
  const [activeCategory, setActiveCategory] = useState('all');

  const filtered = activeCategory === 'all' ? GALLERY_IMAGES : GALLERY_IMAGES.filter((img) => img.category === activeCategory);

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-12 text-center">
          <p className="section-subheading mb-3">{t('gallery.subtitle')}</p>
          <h1 className="section-heading">{t('gallery.title')}</h1>
        </motion.div>

        {/* Category Filter */}
        <div className="flex justify-center gap-2 mb-12 flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              aria-pressed={activeCategory === cat}
              className={`px-6 py-2.5 text-sm uppercase tracking-[0.15em] transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 ${
                activeCategory === cat
                  ? 'bg-gold text-ink font-medium'
                  : 'text-secondary border border-ivory-100/10 hover:border-gold-ink/30 hover:text-gold-ink'
              }`}
            >
              {t(`gallery.${cat}`)}
            </button>
          ))}
        </div>

        {/* Masonry Grid */}
        <motion.div layout className="columns-1 sm:columns-2 lg:columns-3 gap-3 sm:gap-4 lg:gap-6 space-y-3 sm:space-y-4 lg:space-y-6">
          <AnimatePresence mode="popLayout">
            {filtered.map((img, i) => (
              <motion.div
                key={img.src}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.4, delay: i * 0.05 }}
                className="group relative overflow-hidden cursor-pointer break-inside-avoid focus-within:ring-2 focus-within:ring-gold-ink/50"
                onClick={() => setSelectedImage(img)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && setSelectedImage(img)}
                aria-label={img.alt}
              >
                <img
                  src={img.src}
                  alt={img.alt}
                  className="w-full h-auto object-cover transition-all duration-700 group-hover:scale-105"
                  loading="lazy"
                />
                <div className="absolute inset-0 bg-charcoal-900/0 group-hover:bg-charcoal-900/50 transition-all duration-500 flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <div className="text-center p-4">
                    <p className="text-ivory-100 text-sm uppercase tracking-[0.15em]">{img.alt}</p>
                    <Badge tone={CATEGORY_TONE[img.category] || 'neutral'} className="mt-2">
                      {t(`gallery.${img.category}`)}
                    </Badge>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {filtered.length === 0 && (
          <div className="text-center py-20">
            <p className="text-secondary text-lg">{t('gallery.empty')}</p>
          </div>
        )}
      </div>

      {/* Lightbox */}
      <Dialog
        isOpen={!!selectedImage}
        onClose={() => setSelectedImage(null)}
        variant="center"
        ariaLabel={selectedImage?.alt}
        overlayClassName="!bg-black/80"
        panelClassName="max-w-full max-h-full"
      >
        <button
          onClick={() => setSelectedImage(null)}
          className="absolute -top-12 right-0 lg:top-6 lg:right-6 text-ivory-100/70 hover:text-ivory-100 transition-colors z-10 focus-visible:outline-none"
          aria-label={t('common.close', 'Close')}
        >
          <HiOutlineXMark className="w-8 h-8" />
        </button>
        {selectedImage && (
          <img src={selectedImage.src} alt={selectedImage.alt} className="max-w-[90vw] max-h-[85vh] object-contain" />
        )}
      </Dialog>
    </div>
  );
};

export default Gallery;
