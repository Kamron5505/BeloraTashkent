import { useState } from 'react';
import { motion } from 'framer-motion';
import { HiOutlineMapPin, HiOutlinePhone, HiOutlineEnvelope, HiOutlineClock } from 'react-icons/hi2';
import { FaTelegramPlane, FaWhatsapp } from 'react-icons/fa';
import { useTranslation } from 'react-i18next';
import { useMotionVariants } from '../lib/motion';
import Field from '../components/Field';
import Panel from '../components/Panel';

const Contacts = () => {
  const { t } = useTranslation();
  const { fadeInUp } = useMotionVariants();
  const [form, setForm] = useState({ name: '', email: '', message: '' });
  const [submitted, setSubmitted] = useState(false);

  // NOTE: no backend endpoint exists yet for contact-form submissions (no
  // /contact or /messages route on the API) — this simulates success
  // locally. Wire it up once a real endpoint is added.
  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 5000);
  };

  const CONTACT_INFO = [
    { icon: HiOutlineMapPin, label: t('contacts.address'), href: null, value: t('contacts.address') },
    { icon: HiOutlinePhone, label: t('contacts.phone'), href: 'tel:+998916604616', value: t('contacts.phone') },
    { icon: HiOutlineEnvelope, label: t('contacts.email'), href: 'mailto:hello@beloratashkent.com', value: 'hello@beloratashkent.com' },
    { icon: HiOutlineClock, label: t('contacts.workingHours'), href: null, value: t('contacts.hours') },
  ];

  return (
    <div className="pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-6 lg:px-8">
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-16 text-center">
          <p className="section-subheading mb-3">{t('contacts.subtitle')}</p>
          <h1 className="section-heading">{t('contacts.title')}</h1>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12 lg:gap-16">
          {/* Left: Contact Info */}
          <motion.div initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }} className="lg:col-span-2 space-y-10">
            {/* Contact Details */}
            <div className="space-y-6">
              {CONTACT_INFO.map((info, i) => (
                <motion.div
                  key={info.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="flex gap-4 group"
                >
                  <div className="w-12 h-12 rounded-full border border-gold-ink/20 flex items-center justify-center shrink-0 group-hover:border-gold-ink/50 group-hover:bg-gold-ink/5 transition-all duration-500">
                    <info.icon className="w-5 h-5 text-gold-ink/70 group-hover:text-gold-ink transition-colors" />
                  </div>
                  <div className="pt-2">
                    {info.href ? (
                      <a href={info.href} className="text-sm text-secondary hover:text-gold-ink transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50 rounded-sm">
                        {info.value}
                      </a>
                    ) : (
                      <p className="text-sm text-secondary whitespace-pre-line">{info.value}</p>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Telegram & WhatsApp */}
            <div className="space-y-4 pt-4 border-t border-ivory-100/5">
              <motion.a
                href="https://t.me/belora_tashkent"
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="flex items-center gap-4 p-4 rounded-lg border border-[#0088cc]/20 hover:border-[#0088cc]/50 hover:bg-[#0088cc]/5 transition-all duration-300 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50"
              >
                <FaTelegramPlane className="w-6 h-6 text-[#0088cc]" />
                <div>
                  <p className="text-sm font-medium text-ivory-100 group-hover:text-[#0088cc] transition-colors">{t('contacts.telegram')}</p>
                  <p className="text-xs text-tertiary mt-0.5">{t('contacts.telegramDesc')}</p>
                </div>
              </motion.a>

              <motion.a
                href="https://wa.me/998916604616"
                target="_blank"
                rel="noopener noreferrer"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="flex items-center gap-4 p-4 rounded-lg border border-[#25D366]/20 hover:border-[#25D366]/50 hover:bg-[#25D366]/5 transition-all duration-300 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50"
              >
                <FaWhatsapp className="w-6 h-6 text-[#25D366]" />
                <div>
                  <p className="text-sm font-medium text-ivory-100 group-hover:text-[#25D366] transition-colors">{t('contacts.whatsapp')}</p>
                  <p className="text-xs text-tertiary mt-0.5">{t('contacts.whatsappDesc')}</p>
                </div>
              </motion.a>
            </div>

            {/* Social Links — same real channels as above, not placeholder links */}
            <div className="pt-4">
              <p className="section-subheading mb-4">{t('contacts.followUs')}</p>
              <div className="flex gap-3">
                {[
                  { icon: FaTelegramPlane, href: 'https://t.me/belora_tashkent', label: 'Telegram' },
                  { icon: FaWhatsapp, href: 'https://wa.me/998916604616', label: 'WhatsApp' },
                ].map((social) => (
                  <a
                    key={social.label}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={social.label}
                    className="w-10 h-10 rounded-full border border-ivory-100/10 flex items-center justify-center hover:border-gold-ink/30 hover:bg-gold-ink/5 transition-all duration-300 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold-ink/50"
                  >
                    <social.icon className="w-4 h-4 text-tertiary group-hover:text-gold-ink transition-colors" />
                  </a>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Right: Contact Form */}
          <motion.div initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6, delay: 0.2 }} className="lg:col-span-3">
            <Panel>
              <h2 className="font-elegant text-xl text-ivory-100 mb-8">{t('contacts.formTitle')}</h2>

              {submitted ? (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-16">
                  <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-gold-ink/10 flex items-center justify-center">
                    <HiOutlineEnvelope className="w-8 h-8 text-gold-ink" />
                  </div>
                  <p className="text-ivory-100 text-lg mb-2">{t('contacts.formSuccess')}</p>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <Field
                    label={t('contacts.formName')}
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                    placeholder={t('contacts.formName')}
                  />
                  <Field
                    label={t('contacts.formEmail')}
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
                    placeholder="your@email.com"
                  />
                  <Field
                    label={t('contacts.formMessage')}
                    as="textarea"
                    required
                    rows={5}
                    value={form.message}
                    onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
                    placeholder={t('contacts.formMessage')}
                    className="resize-none"
                  />

                  <button type="submit" className="btn-primary w-full group">
                    {t('contacts.formSend')}
                    <HiOutlineEnvelope className="w-4 h-4 ml-2 group-hover:translate-x-0.5 transition-transform" />
                  </button>
                </form>
              )}
            </Panel>
          </motion.div>
        </div>

        {/* Map Section */}
        <motion.div {...fadeInUp} className="mt-16">
          <div className="bg-charcoal-800/30 border border-ivory-100/5 overflow-hidden">
            <div className="aspect-[21/9] min-h-[300px] relative">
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
            <div className="p-4 bg-charcoal-800/50">
              <div className="flex items-center gap-2">
                <HiOutlineMapPin className="w-4 h-4 text-gold-ink" />
                <p className="text-xs text-secondary">{t('contacts.address')}</p>
              </div>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default Contacts;
