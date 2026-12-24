import { useState } from 'react';
import { useRouter } from 'next/router';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth';
import { useT } from '../lib/i18n';

export function FeedbackWidget() {
  const { t } = useT();
  const { user } = useAuth();
  const r = useRouter();
  const [open, setOpen] = useState(false);
  const [rating, setRating] = useState(5);
  const [category, setCategory] = useState('experience');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState('');

  const submit = async (e) => {
    e.preventDefault();
    setErr('');
    if (!message.trim()) {
      setErr(t('fbNeedMsg'));
      return;
    }
    setBusy(true);
    try {
      await api('/feedback', {
        method: 'POST',
        body: {
          name: user?.name || 'Guest',
          email: user?.email || '',
          rating,
          category,
          message: message.trim(),
          page: r.asPath,
        },
      });
      setSent(true);
      setMessage('');
      setTimeout(() => {
        setSent(false);
        setOpen(false);
      }, 1800);
    } catch (ex) {
      setErr(ex.message || 'Error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={t('fbTitle')}
        style={{
          position: 'fixed',
          bottom: 20,
          left: 20,
          zIndex: 85,
          borderRadius: 999,
          padding: '10px 16px',
          minHeight: 44,
          background: 'rgba(33, 18, 13, 0.9)',
          color: '#FFF9F0',
          border: '1px solid rgba(198, 161, 107, 0.55)',
          boxShadow: '0 8px 24px rgba(33, 18, 13, 0.25)',
          cursor: 'pointer',
          fontWeight: 600,
          fontSize: '0.84rem',
        }}
      >
        ✦ {t('fbBtn')}
      </button>

      {open && (
        <div className="modal-bg" onClick={() => setOpen(false)}>
          <div className="modal" onClick={(e) => e.stopPropagation()} role="dialog" aria-label={t('fbTitle')}>
            <div className="row between" style={{ marginBottom: 12 }}>
              <h3 style={{ margin: 0 }}>{t('fbTitle')}</h3>
              <button type="button" className="btn ghost sm" onClick={() => setOpen(false)}>✕</button>
            </div>
            {sent ? (
              <div className="alert ok">{t('fbThanks')}</div>
            ) : (
              <form onSubmit={submit}>
                {err && <div className="alert bad">{err}</div>}
                <div className="field">
                  <span>{t('fbRating')}</span>
                  <div className="row" style={{ gap: 6 }}>
                    {[1, 2, 3, 4, 5].map((n) => (
                      <button
                        key={n}
                        type="button"
                        onClick={() => setRating(n)}
                        className={`btn sm ${rating >= n ? '' : 'ghost'}`}
                        aria-label={`${n} stars`}
                      >
                        ★ {n}
                      </button>
                    ))}
                  </div>
                </div>
                <div className="field">
                  <span>{t('fbCat')}</span>
                  <select value={category} onChange={(e) => setCategory(e.target.value)}>
                    <option value="experience">{t('fbCatExp')}</option>
                    <option value="pickup">{t('fbCatPick')}</option>
                    <option value="repair">{t('fbCatRep')}</option>
                    <option value="website">{t('fbCatWeb')}</option>
                  </select>
                </div>
                <div className="field">
                  <span>{t('fbMsg')}</span>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder={t('fbPlaceholder')}
                  />
                </div>
                <button type="submit" className="btn" disabled={busy}>
                  {busy ? '…' : t('submit')}
                </button>
              </form>
            )}
          </div>
        </div>
      )}
    </>
  );
}
