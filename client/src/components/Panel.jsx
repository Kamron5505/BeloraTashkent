const TONE_CLASSES = {
  default: 'bg-charcoal-800/50',
  subtle: 'bg-charcoal-800/30',
};

/**
 * Shared surface wrapper, standardizing the
 * "bg-charcoal-800/{30,50} border border-ivory-100/5 p-{6,8}" pattern that
 * was previously duplicated ad hoc across Cart/Checkout/Account/Orders/Admin.
 */
const Panel = ({ as: Component = 'div', tone = 'default', className = '', children, ...rest }) => (
  <Component
    className={`${TONE_CLASSES[tone]} border border-ivory-100/5 p-6 lg:p-8 ${className}`}
    {...rest}
  >
    {children}
  </Component>
);

export default Panel;
