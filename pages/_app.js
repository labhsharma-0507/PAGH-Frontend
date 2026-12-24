import Head from 'next/head';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useEffect, useState } from 'react';
import '../styles.css';
import { I18nProvider, useT, LANGS } from '../lib/i18n';
import { AuthProvider, useAuth, homeFor, Gate } from '../lib/auth';
import { ToastProvider } from '../components/ui';
import { CustomCursor } from '../components/ui/CustomCursor';
import { SoundToggle } from '../components/ui/SoundToggle';
import { SimpleViewToggle } from '../components/ui/SimpleViewToggle';
import { FeedbackWidget } from '../components/FeedbackWidget';
import { useQualityTier } from '../hooks/useQualityTier';
import { api, getConfig } from '../lib/api';
import { initGA, trackPageView, trackError } from '../lib/track';

const IntroWarp = dynamic(() => import('../components/cinematic/IntroWarp'), { ssr: false });

function Shell({ Component, pageProps }) {
  const { t, lang, setLang } = useT(), { user, logout } = useAuth(), r = useRouter();
  const { tier, tierReady, simpleView, toggleSimpleView } = useQualityTier();
  const [unread, setUnread] = useState(0), [menu, setMenu] = useState(false), [cfg, setCfg] = useState({});
  const [replayKey, setReplayKey] = useState(0);
  useEffect(() => {
    getConfig().then((c) => {
      setCfg(c);
      if (c?.gaMeasurementId) initGA(c.gaMeasurementId);
    });
    trackPageView(r.asPath);
    const onRoute = (url) => trackPageView(url);
    const onErr = (ev) => trackError(ev?.message || 'Script error', { source: ev?.filename, line: ev?.lineno });
    const onRej = (ev) => trackError(ev?.reason?.message || String(ev?.reason || 'Unhandled rejection'));
    r.events?.on('routeChangeComplete', onRoute);
    window.addEventListener('error', onErr);
    window.addEventListener('unhandledrejection', onRej);
    return () => {
      r.events?.off('routeChangeComplete', onRoute);
      window.removeEventListener('error', onErr);
      window.removeEventListener('unhandledrejection', onRej);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => {
    if (!user) { setUnread(0); return; }
    const f = () => api('/notifications').then((d) => setUnread(d.unread)).catch(() => {});
    f(); const id = setInterval(f, 60000); return () => clearInterval(id);
  }, [user]);
  useEffect(() => setMenu(false), [r.asPath]);
  const changeLang = (l) => { setLang(l); if (user) api('/me', { method: 'PATCH', body: { lang: l } }).catch(() => {}); };
  const L = (href, label) => <Link href={href} className={r.pathname === href ? 'on' : ''}>{label}</Link>;
  const customer = user?.role === 'customer';
  const verifyBanner = customer && user && !user.emailVerified && !user.phoneVerified && !user.needsPhone && !['/profile'].includes(r.pathname);

  return (
    <>
      <Head>
        <title>AAROH — Step Beyond | Luxury Footwear Care & Restoration</title>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        {cfg.gscVerification && <meta name="google-site-verification" content={cfg.gscVerification} />}
        <link rel="icon" type="image/png" href="/images/aaroh-logo.png" />
        <meta name="description" content="AAROH: Luxury footwear care, protected restoration, doorstep pickup, and digital shoe wardrobe." />
      </Head>
      <IntroWarp tier={tier} tierReady={tierReady} simpleView={simpleView} replayKey={replayKey} />
      <CustomCursor />
      <FeedbackWidget />
      <a className="skip" href="#main">Skip to content</a>
      <header className="top">
        <div className="wrap bar">
          <Link href="/" className="logo">
            <div className="logo-badge-container">
              <img src="/images/aaroh-logo.png" alt="AAROH" className="logo-img" />
            </div>
            <div className="logo-text-group">
              <span className="brand-name">AAROH</span>
              <span className="brand-tagline">STEP <span className="gold-shimmer">BEYOND</span></span>
            </div>
          </Link>
          <button className="burger" aria-label="Menu" aria-expanded={menu} onClick={() => setMenu(!menu)}>☰</button>
          <nav className={menu ? 'open' : ''} aria-label="Main navigation">
            {customer && (
              <>
                {L('/check', t('navCheck'))}
                {L('/shop', t('navShop'))}
                {L('/orders', t('navOrders'))}
                {L('/wardrobe', t('navWardrobe'))}
                {L('/wallet', t('navWallet'))}
                {L('/claims', t('navClaims'))}
                {L('/guides', t('navGuides'))}
              </>
            )}
            {user && !customer && L(homeFor(user), t('navPanel'))}
            <select value={lang} onChange={(e) => changeLang(e.target.value)} aria-label="Language">
              {LANGS.map(([k, n]) => <option key={k} value={k}>{n}</option>)}
            </select>
            <SoundToggle />
            <SimpleViewToggle simpleView={simpleView} onToggle={toggleSimpleView} />
            {user ? (
              <>
                <Link href="/notifications" className="bell" aria-label={t('notifications')}>
                  🔔{unread > 0 && <i>{unread > 9 ? '9+' : unread}</i>}
                </Link>
                {L('/profile', `👤 ${user.name?.split(' ')[0] || t('navProfile')}`)}
                <button
                  type="button"
                  className="btn sm logout-btn"
                  onClick={async () => { await logout(); r.push('/'); }}
                  aria-label={t('luxSignOut')}
                >
                  {t('luxSignOut')}
                </button>
              </>
            ) : (
              <Link href="/login" className="btn sm">{t('login')} / {t('signup')}</Link>
            )}
          </nav>
        </div>
      </header>
      {verifyBanner && (
        <div className="wrap">
          <div className="alert warn" style={{ marginTop: 14 }}>
            {t('verifyBanner')} <Link href="/profile">{t('verifyNow')}</Link>
          </div>
        </div>
      )}
      <main id="main" className="wrap clip-section">
        <Gate>
          <Component {...pageProps} tier={tier} simpleView={simpleView} />
        </Gate>
      </main>
      <footer className="foot">
        <div className="marquee-wrap" aria-hidden="true">
          <div className="marquee-track mono-hud">
            STEP BEYOND ✦ STEP BEYOND ✦ STEP BEYOND ✦ STEP BEYOND ✦ STEP BEYOND ✦ STEP BEYOND ✦ STEP BEYOND ✦ STEP BEYOND ✦
          </div>
        </div>
        <div className="wrap">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img src="/images/aaroh-logo.png" alt="AAROH" style={{ height: 26, background: '#FFF9F0', borderRadius: 4, padding: '2px 6px' }} />
              <span>© {new Date().getFullYear()} <strong>AAROH</strong> — STEP <span className="gold-shimmer">BEYOND</span></span>
            </div>
            <div className="links">
              <button
                type="button"
                className="btn ghost sm"
                onClick={() => setReplayKey((k) => k + 1)}
              >
                {t('replayIntro')}
              </button>
              <Link href="/page/terms">Terms</Link>
              <Link href="/page/privacy">Privacy</Link>
              <Link href="/page/refund-policy">Refund</Link>
              <Link href="/page/warranty-policy">Warranty</Link>
              <Link href="/page/protection-policy">Protection</Link>
              <Link href="/page/faq">FAQ</Link>
              {customer && <Link href="/apply">{t('becomePartner')}</Link>}
            </div>
          </div>
        </div>
      </footer>
    </>
  );
}

export default function App(props) {
  return (
    <I18nProvider>
      <AuthProvider>
        <ToastProvider>
          <Shell {...props} />
        </ToastProvider>
      </AuthProvider>
    </I18nProvider>
  );
}
