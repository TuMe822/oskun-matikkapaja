import oskuUrl from '../assets/osku.webp'
import { useI18n } from '../i18n/context'

export function Osku({ size = 'md' }: { size?: 'sm' | 'md' | 'lg' }) {
  const { t } = useI18n()
  return (
    <div className={`osku osku--${size}`}>
      <img src={oskuUrl} alt={t.osku} />
    </div>
  )
}
