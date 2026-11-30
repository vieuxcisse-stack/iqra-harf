import { useRegisterSW } from 'virtual:pwa-register/react';
import { useI18n } from '../i18n';

export function UpdatePrompt() {
  const { t } = useI18n();
  const {
    needRefresh: [needRefresh],
    updateServiceWorker,
  } = useRegisterSW();
  if (!needRefresh) return null;
  return (
    <div className="toast" role="status">
      <span>{t('update.ready')}</span>
      <button className="btn" onClick={() => updateServiceWorker(true)}>{t('update.reload')}</button>
    </div>
  );
}
