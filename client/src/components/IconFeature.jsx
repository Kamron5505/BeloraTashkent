/**
 * Icon-circle + title + description block, previously duplicated identically
 * between Home's "Why Choose Us" grid and Contacts' info blocks.
 */
const IconFeature = ({ icon: Icon, title, description, className = '' }) => (
  <div className={`text-center group ${className}`}>
    <div className="w-16 h-16 mx-auto mb-6 rounded-full border border-gold-ink/20 flex items-center justify-center group-hover:border-gold-ink/50 group-hover:bg-gold-ink/5 transition-all duration-500">
      <Icon className="w-7 h-7 text-gold-ink/70 group-hover:text-gold-ink transition-colors duration-500" />
    </div>
    <h3 className="font-elegant text-xl text-ivory-100 mb-3">{title}</h3>
    <p className="text-secondary text-sm leading-relaxed">{description}</p>
  </div>
);

export default IconFeature;
