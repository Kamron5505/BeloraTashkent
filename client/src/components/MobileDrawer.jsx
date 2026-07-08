import { Link, useLocation } from 'react-router-dom';
import { HiOutlineXMark, HiOutlineSun, HiOutlineMoon } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import { useTheme } from '../context/ThemeContext';
import useAuthStore from '../store/authStore';
import Dialog from './Dialog';

const LANGUAGES = [
  { code: 'uz', label: "O'zbek" },
  { code: 'ru', label: 'Русский' },
];

const MobileDrawer = ({ isOpen, onClose }) => {
  const location = useLocation();
  const { t, i18n } = useTranslation();
  const { isDark, toggleTheme } = useTheme();
  const { isAuthenticated, isAdmin } = useAuthStore();

  const LINKS = [
    { label: t('nav.home'), path: '/' },
    { label: t('nav.catalog'), path: '/catalog' },
    { label: t('nav.gallery'), path: '/gallery' },
    { label: t('nav.events'), path: '/events' },
    { label: t('nav.contacts'), path: '/contacts' },
    { label: t('nav.favorites'), path: '/account/favorites' },
    { label: t('nav.cart'), path: '/cart' },
  ];

  return (
    <Dialog
      isOpen={isOpen}
      onClose={onClose}
      variant="drawer-left"
      ariaLabel={t('nav.menu', 'Navigation menu')}
      panelClassName="absolute top-0 left-0 bottom-0 w-80 max-w-[85vw] bg-charcoal-900 border-r border-ivory-100/5 lg:hidden"
    >
      <div className="flex flex-col h-full">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-ivory-100/5">
          <img
            src="/images/main-logo-icon-transparent.png"
            alt="BELORA TASHKENT"
            className="w-8 h-8 object-contain"
          />
          <button
            onClick={onClose}
            className="text-secondary hover:text-gold-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 rounded-sm"
            aria-label={t('common.closeMenu', 'Close menu')}
          >
            <HiOutlineXMark className="w-6 h-6" />
          </button>
        </div>

        {/* Links */}
        <div className="flex-1 py-8 overflow-y-auto">
          {LINKS.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={onClose}
              aria-current={location.pathname === link.path ? 'page' : undefined}
              className={`block px-8 py-4 text-sm uppercase tracking-[0.2em] transition-all duration-300 ${
                location.pathname === link.path
                  ? 'text-gold-ink bg-gold-ink/5 border-l-2 border-gold-ink'
                  : 'text-secondary hover:text-gold-ink hover:bg-ivory-100/[0.02]'
              }`}
            >
              {link.label}
            </Link>
          ))}

          {/* Language Switcher */}
          <div className="mt-8 pt-8 border-t border-ivory-100/5 px-8">
            <p className="text-xs uppercase tracking-[0.2em] text-tertiary mb-4">{t('nav.language')}</p>
            <div className="flex flex-col gap-2">
              {LANGUAGES.map((lng) => {
                const active = i18n.language === lng.code || i18n.language?.startsWith(lng.code);
                return (
                  <button
                    key={lng.code}
                    onClick={() => { i18n.changeLanguage(lng.code); onClose(); }}
                    aria-pressed={active}
                    className={`text-left text-sm py-2 px-3 rounded-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 ${
                      active ? 'text-gold-ink bg-gold-ink/5 font-medium' : 'text-secondary hover:text-gold-ink'
                    }`}
                  >
                    {lng.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Theme Toggle */}
          <div className="px-8 mt-4">
            <button
              onClick={() => { toggleTheme(); onClose(); }}
              className="flex items-center gap-3 text-sm text-secondary hover:text-gold-ink transition-colors w-full py-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 rounded-sm"
            >
              {isDark ? (
                <>
                  <HiOutlineSun className="w-5 h-5" />
                  <span>{t('nav.theme')}: {t('nav.light')}</span>
                </>
              ) : (
                <>
                  <HiOutlineMoon className="w-5 h-5" />
                  <span>{t('nav.theme')}: {t('nav.dark')}</span>
                </>
              )}
            </button>
          </div>

          {/* Auth links */}
          <div className="mt-8 pt-8 border-t border-ivory-100/5 px-8">
            {isAuthenticated ? (
              <>
                <Link
                  to="/account"
                  onClick={onClose}
                  className="block py-3 text-sm uppercase tracking-[0.2em] text-secondary hover:text-gold-ink transition-colors"
                >
                  {t('nav.myAccount')}
                </Link>
                <Link
                  to="/account/orders"
                  onClick={onClose}
                  className="block py-3 text-sm uppercase tracking-[0.2em] text-secondary hover:text-gold-ink transition-colors"
                >
                  {t('nav.myOrders')}
                </Link>
                {isAdmin && (
                  <Link
                    to="/admin"
                    onClick={onClose}
                    className="block py-3 text-sm uppercase tracking-[0.2em] text-gold-ink/70 hover:text-gold-ink transition-colors"
                  >
                    {t('nav.adminPanel')}
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={onClose}
                  className="block py-3 text-sm uppercase tracking-[0.2em] text-secondary hover:text-gold-ink transition-colors"
                >
                  {t('nav.signIn')}
                </Link>
                <Link
                  to="/register"
                  onClick={onClose}
                  className="block py-3 text-sm uppercase tracking-[0.2em] text-secondary hover:text-gold-ink transition-colors"
                >
                  {t('nav.createAccount')}
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </Dialog>
  );
};

export default MobileDrawer;
