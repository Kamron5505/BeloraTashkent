import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { HiOutlineArrowRight, HiOutlineSparkles, HiOutlineTruck, HiOutlineShieldCheck, HiOutlinePhone, HiOutlineStar, HiOutlineMapPin } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import { api } from '../lib/api';
import ProductCard from '../components/ProductCard';
import { useMotionVariants } from '../lib/motion';

const SECTION_IDS = ['hero', 'bouquets', 'features', 'cta', 'reviews', 'location'];

const Home = () => {
  const { t } = useTranslation();
  const { fadeInUp, stagger, reduce } = useMotionVariants();

  const containerRef = useRef(null);
  const sectionRefs = useRef([]);
  const [activeSection, setActiveSection] = useState(0);

  const FEATURES = [
    { icon: HiOutlineSparkles, title: t('home.feature1Title'), description: t('home.feature1Desc') },
    { icon: HiOutlineTruck, title: t('home.feature2Title'), description: t('home.feature2Desc') },
    { icon: HiOutlineShieldCheck, title: t('home.feature3Title'), description: t('home.feature3Desc') },
    { icon: HiOutlinePhone, title: t('home.feature4Title'), description: t('home.feature4Desc') },
  ];

  const { data: productsData } = useQuery({
    queryKey: ['products', 'featured'],
    queryFn: () => api.get('/products?limit=8&sort=newest'),
  });

  const products = productsData?.data?.products || [];

  // Full-screen snap-scroll "reels" experience: desktop/tablet only (lg+). On
  // narrower viewports the same sections fall back to normal document flow —
  // stacking a 4-item product grid into one screen only works with the room
  // large viewports have.
  useEffect(() => {
    const root = containerRef.current;
    if (!root) return undefined;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.5) {
            const idx = sectionRefs.current.indexOf(entry.target);
            if (idx !== -1) setActiveSection(idx);
          }
        });
      },
      { root, threshold: 0.5 }
    );
    sectionRefs.current.forEach((el) => el && observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const scrollToSection = (idx) => {
    sectionRefs.current[idx]?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
  };

  return (
    <div
      ref={containerRef}
      className={`lg:h-screen lg:overflow-y-scroll ${reduce ? 'lg:snap-none' : 'lg:snap-y lg:snap-proximity lg:scroll-smooth'}`}
    >
      {/* Reels-style progress rail — desktop/tablet only */}
      <div className="hidden lg:flex flex-col gap-3 fixed right-6 top-1/2 -translate-y-1/2 z-30">
        {SECTION_IDS.map((id, idx) => (
          <button
            key={id}
            onClick={() => scrollToSection(idx)}
            aria-label={`${t('common.section', 'Section')} ${idx + 1}`}
            aria-current={activeSection === idx ? 'true' : undefined}
            className="group relative p-1.5 bg-transparent border-0 cursor-pointer focus-visible:outline-none"
          >
            <span
              className={`block rounded-full transition-all duration-500 ${
                activeSection === idx
                  ? 'w-2 h-6 bg-gold-ink'
                  : 'w-2 h-2 bg-ivory-100/25 group-hover:bg-ivory-100/50'
              }`}
            />
          </button>
        ))}
      </div>

      {/* Hero Section */}
      <section
        ref={(el) => (sectionRefs.current[0] = el)}
        className="relative h-screen min-h-[700px] lg:min-h-screen lg:snap-start flex items-center justify-center overflow-hidden"
      >
        <div className="absolute inset-0">
          <div className="absolute inset-0 overflow-hidden">
            <video
              autoPlay
              muted
              loop
              playsInline
              preload="auto"
              poster="/images/flower_1.jpg"
              className="w-full h-full object-cover scale-105"
            >
              <source src="/videos/hero-background.mp4" type="video/mp4" />
            </video>
          </div>
          <div className="absolute inset-0 bg-gradient-to-b from-charcoal-900/70 via-charcoal-900/50 to-charcoal-900" />
        </div>

        <div className="relative z-10 text-center max-w-4xl mx-auto px-6">
          <motion.p
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="text-gold-ink/90 text-[10px] sm:text-xs uppercase tracking-[0.3em] mb-6 font-elegant"
          >
            {t('hero.subtitle')}
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.4 }}
            className="font-elegant text-[clamp(2.5rem,8vw,7rem)] text-ivory-100 leading-[1.1] mb-4"
          >
            {t('hero.title1')}
            <br />
            <span className="text-gradient-gold font-script italic text-hero">{t('hero.title2')}</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.6 }}
            className="text-ivory-200/80 text-sm sm:text-lg md:text-xl max-w-2xl mx-auto mb-10 leading-relaxed px-4"
          >
            {t('hero.description')}
          </motion.p>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.8 }}
            className="flex flex-col sm:flex-row items-center justify-center gap-4"
          >
            <Link to="/catalog" className="btn-primary w-full sm:w-auto min-w-[200px] group">
              {t('hero.cta')}
              <HiOutlineArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link to="/events" className="btn-secondary w-full sm:w-auto min-w-[200px]">
              {t('hero.ctaEvents')}
            </Link>
          </motion.div>
        </div>

        <motion.button
          onClick={() => scrollToSection(1)}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          aria-label={t('common.scrollDown', 'Scroll to next section')}
          className="absolute bottom-10 left-1/2 -translate-x-1/2 bg-transparent border-0 cursor-pointer focus-visible:outline-none"
        >
          <div className="w-[1px] h-16 bg-gradient-to-b from-gold-ink/50 to-transparent" />
        </motion.button>
      </section>

      {/* Popular Bouquets */}
      <section
        ref={(el) => (sectionRefs.current[1] = el)}
        className="lg:min-h-screen lg:snap-start flex items-center py-20 lg:py-16"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full">
          <motion.div {...fadeInUp} className="text-center mb-10 lg:mb-10">
            <p className="section-subheading mb-4">{t('home.featured')}</p>
            <h2 className="section-heading text-balance">{t('home.popularBouquets')}</h2>
          </motion.div>

          <motion.div {...stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 lg:gap-8">
            {products.slice(0, 4).map((product) => (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5 }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </motion.div>

          <motion.div {...fadeInUp} className="text-center mt-10 lg:mt-10">
            <Link to="/catalog" className="btn-outline group">
              {t('home.viewAll')}
              <HiOutlineArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section
        ref={(el) => (sectionRefs.current[2] = el)}
        className="lg:min-h-screen lg:snap-start flex items-center py-20 lg:py-16 bg-charcoal-800/30"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full">
          <motion.div {...fadeInUp} className="text-center mb-10 lg:mb-14">
            <p className="section-subheading mb-4">{t('home.whyUs')}</p>
            <h2 className="section-heading text-balance">{t('home.prestigeDifference')}</h2>
          </motion.div>

          <motion.div {...stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
            {FEATURES.map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="text-center group"
              >
                <div className="w-16 h-16 mx-auto mb-6 rounded-full border border-gold-ink/20 flex items-center justify-center group-hover:border-gold-ink/50 group-hover:bg-gold-ink/5 transition-all duration-500">
                  <feature.icon className="w-7 h-7 text-gold-ink/70 group-hover:text-gold-ink transition-colors duration-500" />
                </div>
                <h3 className="font-elegant text-xl text-ivory-100 mb-3">{feature.title}</h3>
                <p className="text-secondary text-sm leading-relaxed">{feature.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section
        ref={(el) => (sectionRefs.current[3] = el)}
        className="relative lg:min-h-screen lg:snap-start flex items-center py-20 lg:py-16 overflow-hidden"
      >
        <div className="absolute inset-0">
          <img
            src="/images/flower_6.jpg"
            alt="Custom flower arrangement"
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-charcoal-900/90 via-charcoal-900/70 to-charcoal-900/90" />
        </div>

        <div className="relative z-10 max-w-3xl mx-auto px-6 text-center w-full">
          <motion.div {...fadeInUp}>
            <p className="section-subheading mb-4 text-gold-ink/80">{t('home.bespokeArrangements')}</p>
            <h2 className="page-title text-3xl md:text-5xl mb-6">{t('home.ctaTitle')}</h2>
            <p className="text-secondary text-lg mb-10 max-w-xl mx-auto leading-relaxed">{t('home.ctaDesc')}</p>
            <Link to="/catalog" className="btn-primary min-w-[220px] group">
              {t('home.ctaButton')}
              <HiOutlineArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </motion.div>
        </div>
      </section>

      {/* Reviews Section */}
      <section
        ref={(el) => (sectionRefs.current[4] = el)}
        className="lg:min-h-screen lg:snap-start flex items-center py-20 lg:py-16 bg-charcoal-800/30"
      >
        <div className="max-w-7xl mx-auto px-6 lg:px-8 w-full">
          <motion.div {...fadeInUp} className="text-center mb-10 lg:mb-12">
            <p className="section-subheading mb-4">{t('reviews.subtitle')}</p>
            <h2 className="section-heading text-balance">{t('reviews.title')}</h2>
          </motion.div>

          <motion.div {...stagger} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-8">
            {t('testimonials', { returnObjects: true }).slice(0, 6).map((review, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.08 }}
                className="p-6 lg:p-7 border border-ivory-100/5 hover:border-gold-ink/20 transition-all duration-500 group"
              >
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, s) => (
                    <HiOutlineStar
                      key={s}
                      className={`w-3.5 h-3.5 ${s < review.rating ? 'text-gold-ink fill-gold-ink' : 'text-ivory-300/20'}`}
                    />
                  ))}
                </div>
                <p className="text-secondary text-sm leading-relaxed mb-4 italic">&ldquo;{review.text}&rdquo;</p>
                <div className="flex items-center gap-3 pt-4 border-t border-ivory-100/5">
                  <div className="w-8 h-8 rounded-full bg-gold-ink/10 flex items-center justify-center">
                    <span className="text-xs font-medium text-gold-ink">{review.name.charAt(0)}</span>
                  </div>
                  <div>
                    <p className="text-sm text-ivory-100">{review.name}</p>
                    <p className="text-[10px] text-tertiary uppercase tracking-[0.1em]">
                      {review.rating}/5 {t('reviews.rating')}
                    </p>
                  </div>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Location */}
      <section
        ref={(el) => (sectionRefs.current[5] = el)}
        className="lg:min-h-screen lg:snap-start flex items-center py-16 border-t border-ivory-100/5"
      >
        <div className="max-w-4xl mx-auto px-6 w-full">
          <motion.div {...fadeInUp} className="text-center mb-10">
            <p className="section-subheading mb-4">{t('home.locationSubtitle')}</p>
            <h2 className="section-heading text-balance">{t('home.locationTitle')}</h2>
          </motion.div>

          <motion.div {...fadeInUp} className="bg-charcoal-800/30 border border-ivory-100/5 overflow-hidden">
            <div className="aspect-[21/9] min-h-[260px] relative">
              <iframe
                src="https://www.google.com/maps?q=Chilanzar+17-kvartal+40+Tashkent&output=embed"
                width="100%"
                height="100%"
                style={{ border: 0, position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' }}
                allowFullScreen=""
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="BELORA TASHKENT Location"
                className="grayscale opacity-70 hover:opacity-100 transition-opacity duration-700"
              />
            </div>
            <div className="p-4 flex items-center justify-between flex-wrap gap-3">
              <div className="flex items-center gap-2">
                <HiOutlineMapPin className="w-4 h-4 text-gold-ink" />
                <p className="text-sm text-secondary">{t('contacts.address')}</p>
              </div>
              <a
                href="https://www.google.com/maps?q=Chilanzar+17-kvartal+40+Tashkent"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs uppercase tracking-[0.15em] text-gold-ink hover:text-gold-dark transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 rounded-sm"
              >
                {t('home.getDirections')}
              </a>
            </div>
          </motion.div>
        </div>
      </section>
    </div>
  );
};

export default Home;
