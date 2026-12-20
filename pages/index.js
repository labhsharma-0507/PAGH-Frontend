import { useState } from 'react';
import Link from 'next/link';
import { api, money, dt } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useT } from '../lib/i18n';
import { Card, Badge, Spinner, useLoad } from '../components/ui';
import { TiltCard, Reveal } from '../components/ui3d';
import { ProgressRail } from '../components/ui/ProgressRail';
import { useScrollProgress } from '../hooks/useScrollProgress';
import { PortalRings } from '../components/cinematic/PortalRings';
import { Shards } from '../components/cinematic/Shards';
import { ScrambleText } from '../components/cinematic/ScrambleText';

const PILLARS = [
  { icon: '🔍', titleKey: 'luxS1t', descKey: 'luxS1d' },
  { icon: '🚪', titleKey: 'luxS2t', descKey: 'luxS2d' },
  { icon: '🛡️', titleKey: 'luxS3t', descKey: 'luxS3d' },
  { icon: '💎', titleKey: 'luxS4t', descKey: 'luxS4d' },
  { icon: '⏱️', titleKey: 'luxS5t', descKey: 'luxS5d' },
  { icon: '👞', titleKey: 'luxS6t', descKey: 'luxS6d' },
];

const STEPS = [
  { num: '01', titleKey: 'luxStep1t', descKey: 'luxStep1d' },
  { num: '02', titleKey: 'luxStep2t', descKey: 'luxStep2d' },
  { num: '03', titleKey: 'luxStep3t', descKey: 'luxStep3d' },
  { num: '04', titleKey: 'luxStep4t', descKey: 'luxStep4d' },
];

const INSPECTION_SPOTS = [
  { id: 'toe', labelKey: 'hsToe' },
  { id: 'heel', labelKey: 'hsHeel' },
  { id: 'sole', labelKey: 'hsSole' },
  { id: 'stitch', labelKey: 'hsStitch' },
];

function Landing({ tier = 'low' }) {
  const { t } = useT();
  const { activeRoom } = useScrollProgress();
  const [activeHotspot, setActiveHotspot] = useState(null);

  return (
    <div className="scene" style={{ position: 'relative', zIndex: 1 }}>
      <ProgressRail activeRoom={activeRoom} />
      {/* 3D Perspective Hero */}
      <section className="hero-3d layer">
        <PortalRings />
        <Shards tier={tier} />
        <div className="hero-watermark" aria-hidden="true">AAROH</div>
        <div className="hero-grid">
          <div>
            <span className="eyebrow mono-hud" style={{ color: 'var(--gold-light)', marginBottom: 14 }}>
              <ScrambleText text={t('hudEstd')} />
            </span>
            <h1>
              {t('luxHeroTitle1')} <br />
              <span className="gold-shimmer" style={{ fontStyle: 'italic' }}>{t('luxHeroTitle2')}</span>
            </h1>
            <p>{t('luxHeroSub')}</p>
            <div className="row" style={{ gap: 14 }}>
              <Link className="btn" href="/check">{t('luxCheckCta')}</Link>
              <Link className="btn ghost" href="/login?tab=signup">{t('luxSignupCta')}</Link>
              <Link className="btn ghost" href="/login">{t('login')}</Link>
            </div>
          </div>

          <div className="hero-stage">
            <TiltCard intensity={10} className="glass-dark hero-shoe-card" style={{ padding: 14, overflow: 'hidden' }}>
              <div style={{ position: 'relative', borderRadius: 16, overflow: 'hidden', marginBottom: 14, aspectRatio: '4 / 3', background: '#180D08' }}>
                <img
                  src="https://images.unsplash.com/photo-1614252369475-531eba835eb1?w=900&q=85"
                  alt="AAROH Handcrafted Luxury Footwear"
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(180deg, transparent 45%, rgba(33,18,13,0.85) 100%)' }} />
                <div style={{ position: 'absolute', bottom: 12, left: 14, right: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="mono-hud" style={{ color: 'var(--gold-light)', fontSize: '0.7rem' }}>
                    STEP <span className="gold-shimmer">BEYOND</span>
                  </span>
                  <img
                    src="/images/aaroh-logo.png"
                    alt="AAROH"
                    style={{ height: 26, background: '#FFF9F0', padding: '2px 8px', borderRadius: 6 }}
                  />
                </div>
              </div>
              <div className="hero-chips">
                <span className="hero-chip">{t('luxS2t')}</span>
                <span className="hero-chip">{t('luxS4t')}</span>
                <span className="hero-chip">{t('luxS5t')}</span>
              </div>
            </TiltCard>
          </div>
        </div>
        <div className="scroll-cue" aria-hidden="true"><span /></div>
      </section>

      {/* Trust Coins */}
      <Reveal>
        <div className="coin-row">
          {STEPS.map((s) => (
            <div key={s.num} className="coin-badge">
              <div className="serif-font" style={{ fontSize: '1.5rem', color: 'var(--gold-deep)', fontWeight: 700 }}>{s.num}</div>
              <div style={{ fontWeight: 600, fontSize: '0.95rem', marginTop: 4 }}>{t(s.titleKey)}</div>
            </div>
          ))}
        </div>
      </Reveal>

      {/* Six Pillars of Care (3D TiltCards) */}
      <Reveal delay={80}>
        <div style={{ margin: '18px 0 36px' }}>
          <div style={{ textAlign: 'center' }}>
            <span className="chapter-tag mono-hud"><ScrambleText text={t('ch01')} /></span>
          </div>
          <h2 style={{ textAlign: 'center' }}>{t('luxPillarsTitle')}</h2>
          <p className="mute" style={{ textAlign: 'center', margin: '0 auto 28px' }}>
            {t('luxPillarsSub')}
          </p>
          <div className="grid g3">
            {PILLARS.map((p, idx) => (
              <Reveal key={p.titleKey} delay={idx * 70}>
                <TiltCard intensity={7} className="card" style={{ height: '100%', margin: 0 }}>
                  <div style={{ fontSize: '2rem', marginBottom: 10 }}>{p.icon}</div>
                  <h3>{t(p.titleKey)}</h3>
                  <p className="mute small" style={{ marginBottom: 0 }}>{t(p.descKey)}</p>
                </TiltCard>
              </Reveal>
            ))}
          </div>
        </div>
      </Reveal>

      {/* 4-Step Process */}
      <Reveal delay={120}>
        <div style={{ marginBottom: 10 }}>
          <span className="chapter-tag mono-hud"><ScrambleText text={t('ch02')} /></span>
        </div>
        <Card title={t('luxHowTitle')}>
          <div className="grid g4" style={{ marginTop: 12 }}>
            {STEPS.map((s) => (
              <div key={s.num} style={{ padding: 10 }}>
                <div className="big" style={{ color: 'var(--gold-deep)' }}>{s.num}</div>
                <b>{t(s.titleKey)}</b>
                <p className="small mute" style={{ marginBottom: 0 }}>{t(s.descKey)}</p>
              </div>
            ))}
          </div>
        </Card>
      </Reveal>

      {/* Keyboard-Accessible Inspection Points */}
      <Reveal delay={160}>
        <Card title={t('inspectTitle')}>
          <div className="row" style={{ gap: 10 }}>
            {INSPECTION_SPOTS.map((sp) => (
              <button
                key={sp.id}
                type="button"
                className={`btn sm ${activeHotspot?.id === sp.id ? '' : 'ghost'}`}
                onClick={() => setActiveHotspot(activeHotspot?.id === sp.id ? null : sp)}
              >
                {t(sp.labelKey).split('—')[0].trim()}
              </button>
            ))}
          </div>
          {activeHotspot && (
            <div className="alert info" style={{ marginTop: 14, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
              <span>{t(activeHotspot.labelKey)}</span>
              <button type="button" className="btn ghost sm" onClick={() => setActiveHotspot(null)}>
                {t('inspectClose')}
              </button>
            </div>
          )}
        </Card>
      </Reveal>
    </div>
  );
}

const ACTIVE = [
  'BOOKED', 'PICKED_UP', 'AT_HUB', 'CONDITION_CONFIRMED', 'QUOTE_SENT',
  'QUOTE_APPROVED', 'IN_REPAIR', 'QC', 'READY', 'OUT_FOR_DELIVERY',
  'QUOTE_REJECTED', 'NOT_REPAIRABLE', 'RETURN_READY',
];

function Dashboard({ user }) {
  const { t } = useT();
  const o = useLoad(() => api('/orders'));
  const w = useLoad(() => api('/wallet'));
  const active = (o.d || []).filter((x) => ACTIVE.includes(x.status));
  const needs = (x) => ({
    QUOTE_SENT: t('needQuote'),
    CONDITION_CONFIRMED: t('needCond'),
    QUOTE_APPROVED: x.paid ? null : t('needPay'),
  }[x.status]);

  return (
    <div className="scene">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', flexWrap: 'wrap', gap: 10 }}>
        <h1>{t('welcome', { name: user.name.split(' ')[0] })}</h1>
        <span className="mute small">{t('luxDashSub')}</span>
      </div>

      <div className="grid g3" style={{ margin: '14px 0 24px' }}>
        <TiltCard intensity={6} className="card" style={{ margin: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="mute small">{t('luxS1t')}</div>
              <h3>{t('startCheck')}</h3>
            </div>
            <span style={{ fontSize: '1.8rem' }}>📸</span>
          </div>
          <p className="small mute">{t('luxS1d')}</p>
          <Link className="btn sm" href="/check">{t('startCheck')}</Link>
        </TiltCard>

        <TiltCard intensity={6} className="card" style={{ margin: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="mute small">{t('navWallet')}</div>
              <div className="big">{w.d ? money(w.d.balance) : '…'}</div>
            </div>
            <span style={{ fontSize: '1.8rem' }}>💰</span>
          </div>
          <p className="small mute">{t('luxWalletDesc')}</p>
          <Link href="/wallet" className="small">{t('viewAll')} →</Link>
        </TiltCard>

        <TiltCard intensity={6} className="card" style={{ margin: 0 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
            <div>
              <div className="mute small">{t('activeOrders')}</div>
              <div className="big">{o.d ? active.length : '…'}</div>
            </div>
            <span style={{ fontSize: '1.8rem' }}>📦</span>
          </div>
          <p className="small mute">{t('luxOrdersDesc')}</p>
          <Link href="/orders" className="small">{t('viewAll')} →</Link>
        </TiltCard>
      </div>

      <Card title={t('luxActiveTitle')}>
        {o.busy ? (
          <Spinner />
        ) : !active.length ? (
          <div style={{ padding: '24px 0', textAlign: 'center' }}>
            <p className="mute" style={{ margin: '0 auto 12px' }}>{t('noActive')}</p>
            <Link href="/check" className="btn sm">{t('startCheck')}</Link>
          </div>
        ) : (
          active.slice(0, 5).map((x) => (
            <Link key={x._id} href={`/order/${x._id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="row between" style={{ padding: '12px 0', borderBottom: '1px solid var(--line)' }}>
                <div>
                  <b>{x.orderNo}</b>
                  <div className="small mute">{x.shoe?.brand || x.shoe?.material} · {dt(x.createdAt)}</div>
                  {needs(x) && <div className="small" style={{ color: 'var(--warn)', fontWeight: 600 }}>{needs(x)}</div>}
                </div>
                <Badge s={x.status}>{t('st_' + x.status)}</Badge>
              </div>
            </Link>
          ))
        )}
      </Card>

      <div className="grid g3" style={{ marginTop: 20 }}>
        <Link href="/shop" style={{ textDecoration: 'none', color: 'inherit' }}>
          <TiltCard intensity={5} className="card" style={{ margin: 0, height: '100%' }}>
            <b>🛍️ {t('navShop')}</b>
            <div className="mute small">{t('luxShopDesc')}</div>
          </TiltCard>
        </Link>
        <Link href="/wardrobe" style={{ textDecoration: 'none', color: 'inherit' }}>
          <TiltCard intensity={5} className="card" style={{ margin: 0, height: '100%' }}>
            <b>👞 {t('navWardrobe')}</b>
            <div className="mute small">{t('luxWardrobeDesc')}</div>
          </TiltCard>
        </Link>
        <Link href="/claims" style={{ textDecoration: 'none', color: 'inherit' }}>
          <TiltCard intensity={5} className="card" style={{ margin: 0, height: '100%' }}>
            <b>🛡️ {t('navClaims')}</b>
            <div className="mute small">{t('luxClaimsDesc')}</div>
          </TiltCard>
        </Link>
      </div>
    </div>
  );
}

export default function Home({ tier }) {
  const { user } = useAuth();
  return user ? <Dashboard user={user} /> : <Landing tier={tier} />;
}
