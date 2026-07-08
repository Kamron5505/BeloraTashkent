import { Link, useLocation } from 'react-router-dom';
import { HiOutlineHeart, HiOutlineShoppingBag, HiOutlineUser, HiOutlineArrowRightOnRectangle } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../store/authStore';
import { api } from '../lib/api';
import toast from 'react-hot-toast';

/**
 * Shared shell for /account, /account/favorites, /account/orders — previously
 * three disconnected pages (only Account.jsx had a sidebar; Favorites/Orders
 * had no persistent account navigation at all).
 */
const AccountLayout = ({ children }) => {
  const { t } = useTranslation();
  const location = useLocation();
  const { user, logout } = useAuthStore();

  const LINKS = [
    { label: t('account.myProfile'), path: '/account', icon: HiOutlineUser },
    { label: t('account.favorites'), path: '/account/favorites', icon: HiOutlineHeart },
    { label: t('account.orders'), path: '/account/orders', icon: HiOutlineShoppingBag },
  ];

  const handleLogout = async () => {
    try {
      await api.post('/auth/logout');
    } catch {}
    logout();
    toast.success(t('account.loggedOut'));
  };

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        <div className="flex gap-12 lg:gap-16">
          {/* Sidebar — desktop */}
          <aside className="hidden lg:block w-60 shrink-0">
            <div className="sticky top-28 space-y-1">
              <div className="mb-8">
                <p className="font-elegant text-xl text-ivory-100">{user?.name}</p>
                <p className="text-sm text-tertiary">{user?.email}</p>
              </div>
              {LINKS.map((link) => {
                const active = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-3 px-4 py-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 ${
                      active
                        ? 'text-gold-ink bg-gold-ink/5 border-l-2 border-gold-ink'
                        : 'text-secondary hover:text-gold-ink hover:bg-ivory-100/[0.02]'
                    }`}
                  >
                    <link.icon className="w-4 h-4" />
                    {link.label}
                  </Link>
                );
              })}
              <button
                onClick={handleLogout}
                className="flex items-center gap-3 px-4 py-3 text-sm text-tertiary hover:text-burgundy transition-colors w-full mt-8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50"
              >
                <HiOutlineArrowRightOnRectangle className="w-4 h-4" />
                {t('nav.signOut')}
              </button>
            </div>
          </aside>

          {/* Content */}
          <div className="flex-1 min-w-0">
            {/* Tab strip — mobile/tablet */}
            <nav className="lg:hidden flex items-center gap-1 mb-8 overflow-x-auto border-b border-ivory-100/5">
              {LINKS.map((link) => {
                const active = location.pathname === link.path;
                return (
                  <Link
                    key={link.path}
                    to={link.path}
                    aria-current={active ? 'page' : undefined}
                    className={`flex items-center gap-2 px-4 py-3 text-sm whitespace-nowrap border-b-2 transition-colors focus-visible:outline-none ${
                      active ? 'text-gold-ink border-gold-ink' : 'text-secondary border-transparent hover:text-gold-ink'
                    }`}
                  >
                    <link.icon className="w-4 h-4" />
                    {link.label}
                  </Link>
                );
              })}
              <button
                onClick={handleLogout}
                aria-label={t('nav.signOut')}
                className="ml-auto flex items-center gap-2 px-4 py-3 text-sm text-tertiary hover:text-burgundy transition-colors whitespace-nowrap focus-visible:outline-none"
              >
                <HiOutlineArrowRightOnRectangle className="w-4 h-4" />
              </button>
            </nav>

            {children}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccountLayout;
