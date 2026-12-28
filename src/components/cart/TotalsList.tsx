import { formatMoney } from '../../lib/money'
import { useStore } from '../../store/useStore'
import type { Totals } from '../../types'

export function TotalsList({ totals }: { totals: Totals }) {
  const mode = useStore((state) => state.mode)
  return (
    <dl className="space-y-2 *:flex *:justify-between *:gap-4">
      <div>
        <dt className="text-muted">Taomlar, {totals.itemCount} ta</dt>
        <dd>{formatMoney(totals.subtotal)}</dd>
      </div>
      {totals.discount > 0 && (
        <div>
          <dt className="text-muted">Chegirma</dt>
          <dd className="font-semibold text-leaf">{formatMoney(-totals.discount)}</dd>
        </div>
      )}
      {mode === 'delivery' && (
        <div>
          <dt className="text-muted">Dastavka</dt>
          <dd>
            {totals.deliveryFee === null
              ? 'tuman tanlangach'
              : totals.deliveryFee === 0
                ? 'bepul'
                : formatMoney(totals.deliveryFee)}
          </dd>
        </div>
      )}
      <div className="border-t border-line pt-3 text-lg font-extrabold">
        <dt>Jami</dt>
        <dd>{formatMoney(totals.total)}</dd>
      </div>
    </dl>
  )
}
