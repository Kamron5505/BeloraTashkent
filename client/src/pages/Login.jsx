import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { HiOutlineEye, HiOutlineEyeSlash } from 'react-icons/hi2';
import { useTranslation } from 'react-i18next';
import { api, setAccessToken } from '../lib/api';
import useAuthStore from '../store/authStore';
import Field from '../components/Field';
import toast from 'react-hot-toast';

const Login = () => {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const login = useAuthStore((s) => s.login);
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api.post('/auth/login', form);
      const { user, accessToken } = res.data;
      setAccessToken(accessToken);
      login(user, accessToken);
      toast.success(`${t('auth.welcomeMessage')}, ${user.name}`);
      navigate('/');
    } catch (err) {
      toast.error(err.message || 'Invalid credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      {/* Image side */}
      <div className="hidden lg:block lg:w-1/2 relative overflow-hidden">
        <img src="/images/flower_1.jpg" alt="Luxury flowers" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-charcoal-900/60 to-transparent" />
        <div className="absolute bottom-12 left-12">
          <p className="font-elegant text-3xl text-ivory-100 mb-2">{t('auth.welcomeBack')}</p>
          <p className="text-secondary text-sm">{t('auth.continueJourney')}</p>
        </div>
      </div>

      {/* Form side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 lg:p-16">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="w-full max-w-md">
          <Link to="/" className="mb-10 block">
            <img src="/images/main-logo-transparent.png" alt="BELORA TASHKENT" className="h-16 w-auto object-contain" />
          </Link>

          <h1 className="page-title text-3xl mb-2">{t('auth.signIn')}</h1>
          <p className="text-secondary text-sm mb-10">{t('auth.signInDesc')}</p>

          <form onSubmit={handleSubmit} className="space-y-5">
            <Field
              label={t('auth.email')}
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              placeholder="your@email.com"
              required
            />
            <Field
              label={t('auth.password')}
              type={showPassword ? 'text' : 'password'}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={t('auth.enterPassword', 'Enter your password')}
              required
              endAdornment={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t('auth.hidePassword', 'Hide password') : t('auth.showPassword', 'Show password')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-tertiary hover:text-gold-ink transition-colors focus-visible:outline-none"
                >
                  {showPassword ? <HiOutlineEyeSlash className="w-4 h-4" /> : <HiOutlineEye className="w-4 h-4" />}
                </button>
              }
            />

            <button type="submit" disabled={loading} className="btn-primary w-full">
              {loading ? t('auth.signingIn') : t('auth.signInButton')}
            </button>
          </form>

          <p className="text-center text-sm text-tertiary mt-8">
            {t('auth.noAccount')}{' '}
            <Link to="/register" className="text-gold-ink hover:text-gold-dark transition-colors">
              {t('auth.createOne')}
            </Link>
          </p>

          {/* Demo credentials — visible for portfolio/reviewer testing */}
          <div className="mt-8 p-4 border border-ivory-100/5 bg-charcoal-800/50">
            <p className="text-[11px] text-tertiary uppercase tracking-[0.15em] mb-2">{t('auth.testAccounts')}</p>
            <p className="text-xs text-secondary">{t('auth.adminAccount')}</p>
            <p className="text-xs text-secondary">{t('auth.customerAccount')}</p>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Login;
