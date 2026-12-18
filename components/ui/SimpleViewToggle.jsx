import { useT } from '../../lib/i18n';

export function SimpleViewToggle({ simpleView, onToggle }) {
  const { t } = useT();
  return (
    <button
      type="button"
      className="btn ghost sm"
      onClick={onToggle}
      aria-pressed={simpleView}
      title={t('simpleView')}
    >
      {simpleView ? `✨ ${t('full3dView')}` : `◻️ ${t('simpleView')}`}
    </button>
  );
}
