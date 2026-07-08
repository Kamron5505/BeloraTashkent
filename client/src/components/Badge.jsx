const TONE_STYLES = {
  gold: 'bg-gold text-ink',
  'gold-outline': 'bg-ink/60 backdrop-blur-sm text-gold-ink border border-gold-ink/30',
  burgundy: 'bg-burgundy text-ivory-100',
  rose: 'bg-rose text-ivory-100',
  success: 'bg-success/15 text-success border border-success/30',
  neutral: 'bg-charcoal-800/60 backdrop-blur-sm text-ivory-100 border border-ivory-100/10',
  danger: 'bg-burgundy/15 text-burgundy border border-burgundy/30',
};

/**
 * Single shared status/category pill, replacing the badge styling that was
 * previously reimplemented independently in ProductCard, Orders, Admin, and
 * Gallery (each with its own ad hoc color mapping).
 */
const Badge = ({ tone = 'neutral', className = '', children }) => (
  <span
    className={`inline-flex items-center gap-1 text-[10px] uppercase tracking-[0.15em] px-2.5 py-1 font-medium shadow-elevated ${TONE_STYLES[tone]} ${className}`}
  >
    {children}
  </span>
);

// Ready for Orders/Admin to import instead of keeping their own copies of
// this mapping (order.status -> Badge tone). Reconciles a divergence where
// Admin's inline ternary silently fell back to the "pending" style for
// 'processing' orders.
export const ORDER_STATUS_TONE = {
  pending: 'neutral',
  processing: 'gold-outline',
  confirmed: 'gold-outline',
  delivered: 'success',
  cancelled: 'danger',
};

export default Badge;
