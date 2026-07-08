import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import useAuthStore from '../store/authStore';
import { api } from '../lib/api';
import toast from 'react-hot-toast';
import AccountLayout from '../components/AccountLayout';
import Panel from '../components/Panel';
import Field from '../components/Field';

const Account = () => {
  const { t } = useTranslation();
  const { user, isAuthenticated, updateUser } = useAuthStore();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState({ name: user?.name || '', phone: user?.phone || '' });
  const [saving, setSaving] = useState(false);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await api.patch('/auth/profile', form);
      updateUser(res.data.user);
      toast.success(t('account.profileUpdated'));
      setEditing(false);
    } catch (err) {
      toast.error(err.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <AccountLayout>
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
        <p className="section-subheading mb-3">{t('account.subtitle')}</p>
        <h1 className="section-heading">{t('account.title')}</h1>
      </motion.div>

      <div className="mt-10 max-w-2xl">
        <Panel tone="subtle">
          <div className="flex items-center justify-between mb-6">
            <h3 className="section-subheading">{t('account.personalInfo')}</h3>
            <button
              onClick={() => setEditing(!editing)}
              className="text-xs uppercase tracking-[0.15em] text-gold-ink hover:text-gold-dark transition-colors focus-visible:outline-none"
            >
              {editing ? t('account.cancel') : t('account.edit')}
            </button>
          </div>

          {editing ? (
            <form onSubmit={handleSubmit} className="space-y-4">
              <Field label={t('account.name')} type="text" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
              <Field label={t('account.phone')} type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
              <button type="submit" disabled={saving} className="btn-primary text-sm">
                {saving ? t('account.saving') : t('account.saveChanges')}
              </button>
            </form>
          ) : (
            <div className="space-y-4">
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-tertiary mb-1">{t('account.name')}</p>
                <p className="text-ivory-100">{user?.name}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-tertiary mb-1">{t('account.email')}</p>
                <p className="text-ivory-100">{user?.email}</p>
              </div>
              {user?.phone && (
                <div>
                  <p className="text-xs uppercase tracking-[0.15em] text-tertiary mb-1">{t('account.phone')}</p>
                  <p className="text-ivory-100">{user?.phone}</p>
                </div>
              )}
              <div>
                <p className="text-xs uppercase tracking-[0.15em] text-tertiary mb-1">{t('account.role')}</p>
                <p className="text-ivory-100 capitalize">{user?.role}</p>
              </div>
            </div>
          )}
        </Panel>
      </div>
    </AccountLayout>
  );
};

export default Account;
