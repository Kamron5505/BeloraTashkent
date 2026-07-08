import { useReducedMotion } from 'framer-motion';

// Single canonical easing curve ("premium" ease — quick acceleration, long
// gentle settle) used everywhere instead of the previous mix of framer's
// default easing, ad hoc 'easeOut', and one-off spring configs.
export const easePremium = [0.22, 1, 0.36, 1];

export const durations = {
  fast: 0.3,
  base: 0.5,
  slow: 0.8,
};

// The one spring config the app used (MobileDrawer), promoted so any
// slide-in panel/drawer shares the same feel.
export const springDrawer = { type: 'spring', damping: 30, stiffness: 300 };

const reducedTransition = { duration: 0.01 };

/**
 * Returns entrance-animation variant objects, automatically flattened to a
 * near-instant opacity fade when the visitor prefers reduced motion.
 * Usage: const { fadeInUp, stagger } = useMotionVariants();
 */
export const useMotionVariants = () => {
  const reduce = useReducedMotion();

  const fadeInUp = reduce
    ? { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: { once: true }, transition: reducedTransition }
    : {
        initial: { opacity: 0, y: 30 },
        whileInView: { opacity: 1, y: 0 },
        viewport: { once: true, margin: '-100px' },
        transition: { duration: durations.slow, ease: easePremium },
      };

  const fadeInUpMount = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: reducedTransition }
    : {
        initial: { opacity: 0, y: 20 },
        animate: { opacity: 1, y: 0 },
        transition: { duration: durations.base, ease: easePremium },
      };

  const stagger = reduce
    ? { initial: {}, whileInView: {}, viewport: { once: true } }
    : {
        initial: { opacity: 0 },
        whileInView: { opacity: 1 },
        viewport: { once: true },
        transition: { staggerChildren: 0.12 },
      };

  const scaleIn = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: reducedTransition }
    : {
        initial: { opacity: 0, scale: 0.96 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.96 },
        transition: { duration: durations.fast, ease: easePremium },
      };

  const pageTransition = reduce
    ? { initial: { opacity: 0 }, animate: { opacity: 1 }, exit: { opacity: 0 }, transition: reducedTransition }
    : {
        initial: { opacity: 0, y: 8 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: durations.fast, ease: easePremium },
      };

  const tapScale = reduce ? {} : { whileTap: { scale: 0.97 } };

  return { fadeInUp, fadeInUpMount, stagger, scaleIn, pageTransition, tapScale, reduce };
};
