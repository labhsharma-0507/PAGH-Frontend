import { useState } from 'react';
import { useRouter } from 'next/router';
import Link from 'next/link';
import { api } from '../lib/api';
import { useT } from '../lib/i18n';
import { Card, Field, Err } from '../components/ui';

const pwErr = (p) => (p.length < 8 ? 'pwHint' : !/[A-Za-z]/.test(p) || !/\d/.test(p) ? 'pwHint' : null);

export default function ResetPassword() {
  const { t } = useT(), r = useRouter();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [show, setShow] = useState(false);
  const [err, setErr] = useState(null);
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const token = r.query.token ? String(r.query.token) : '';

  const submit = async (e) => {
    e.preventDefault();
    setErr(null);
    if (!token) return setErr(new Error('Reset link invalid or missing'));
    if (pwErr(password)) return setErr(new Error(t('pwHint')));
    if (password !== confirm) return setErr(new Error(t('pwMismatch')));
    setBusy(true);
    try {
      await api('/auth/reset', { method: 'POST', body: { token, password } });
      setDone(true);
      setTimeout(() => r.replace('/login'), 1800);
    } catch (x) {
      setErr(x);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ maxWidth: 440, margin: '40px auto' }}>
      <Card title={t('resetPw')}>
        {done ? (
          <div className="alert ok">
            {t('resetDone')} <Link href="/login">{t('login')}</Link>
          </div>
        ) : !token ? (
          <div className="alert bad">
            Reset link missing or expired. <Link href="/login">{t('back')}</Link>
          </div>
        ) : (
          <form onSubmit={submit} noValidate>
            <Err e={err} />
            <Field label={t('newPassword')} hint={t('pwHint')}>
              <div className="row" style={{ flexWrap: 'nowrap' }}>
                <input
                  type={show ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  autoComplete="new-password"
                />
                <button type="button" className="btn ghost sm" onClick={() => setShow(!show)} aria-label="show password">
                  {show ? '🙈' : '👁'}
                </button>
              </div>
            </Field>
            <Field label={t('confirmPassword')}>
              <input
                type={show ? 'text' : 'password'}
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                autoComplete="new-password"
              />
            </Field>
            <button type="submit" className="btn" disabled={busy}>
              {busy ? '…' : t('resetPw')}
            </button>
          </form>
        )}
      </Card>
    </div>
  );
}
