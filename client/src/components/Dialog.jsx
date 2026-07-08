import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useMotionVariants, springDrawer, easePremium } from '../lib/motion';

const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

const PANEL_MOTION = {
  center: { initial: { opacity: 0, scale: 0.96 }, animate: { opacity: 1, scale: 1 }, exit: { opacity: 0, scale: 0.96 } },
  'drawer-left': { initial: { x: '-100%' }, animate: { x: 0 }, exit: { x: '-100%' } },
  'drawer-right': { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } },
};

/**
 * Shared modal/drawer primitive: role="dialog", focus trap, Escape-to-close,
 * body-scroll lock, return-focus-to-trigger. Replaces three previously
 * separate, all-imperfect overlay implementations (nav drawer, catalog
 * filter drawer, gallery lightbox).
 */
const Dialog = ({
  isOpen,
  onClose,
  children,
  labelledBy,
  ariaLabel,
  variant = 'center',
  panelClassName = '',
  overlayClassName = '',
}) => {
  const panelRef = useRef(null);
  const triggerRef = useRef(null);
  const { reduce } = useMotionVariants();

  useEffect(() => {
    if (!isOpen) return undefined;
    triggerRef.current = document.activeElement;
    document.body.style.overflow = 'hidden';

    const focusables = () =>
      panelRef.current ? Array.from(panelRef.current.querySelectorAll(FOCUSABLE)) : [];
    const first = focusables()[0];
    (first || panelRef.current)?.focus();

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const els = focusables();
        if (els.length === 0) return;
        const firstEl = els[0];
        const lastEl = els[els.length - 1];
        if (e.shiftKey && document.activeElement === firstEl) {
          e.preventDefault();
          lastEl.focus();
        } else if (!e.shiftKey && document.activeElement === lastEl) {
          e.preventDefault();
          firstEl.focus();
        }
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      document.removeEventListener('keydown', handleKeyDown);
      triggerRef.current?.focus?.();
    };
  }, [isOpen, onClose]);

  const panelMotion = PANEL_MOTION[variant];
  const transition = reduce
    ? { duration: 0.01 }
    : variant === 'center'
    ? { duration: 0.3, ease: easePremium }
    : springDrawer;

  const wrapperClass =
    variant === 'center'
      ? 'fixed inset-0 z-[60] flex items-center justify-center p-4'
      : 'fixed inset-0 z-[60]';

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className={wrapperClass}>
          <motion.div
            className={`absolute inset-0 bg-ink/60 backdrop-blur-sm ${overlayClassName}`}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={onClose}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={labelledBy}
            aria-label={ariaLabel}
            tabIndex={-1}
            className={`relative outline-none ${panelClassName}`}
            {...panelMotion}
            transition={transition}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
};

export default Dialog;
