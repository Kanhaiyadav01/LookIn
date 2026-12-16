import { useReaction } from './useReaction'

type Place = 'logo' | 'sidebar' | 'hills' | 'faq'

export function Fox({ place }: { place: Place }) {
  const [pets, pet] = useReaction(1050)

  return (
    <button
      type="button"
      className={`fox fox-${place}`}
      aria-label="Pet the LockIn fox"
      onClick={pet}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true">
        {place === 'logo' && <use href="/mark.svg#meadow" />}
        {place === 'faq' && (
          <path
            transform="translate(71) scale(-1 1)"
            fill="currentColor"
            d="M33 -1h5v1h1v4h-1v1h-1v1h-1v2h-2V5h1V4h1V3h1V1h-3v2h-2V0h1ZM34 9h2v2h-2Z"
          />
        )}
        <g key={pets} className={pets ? 'fox-hop' : undefined}>
          <use className="fox-tail" href="/mark.svg#tail" />
          <use href="/mark.svg#body" />
          <use className="fox-head" href="/mark.svg#head" />
          {pets > 0 && (
            <path
              className="fox-heart"
              fill="#ff5775"
              d="M17 -5h3v1h2v-1h3v1h1v4h-1v1h-1v1h-1v1h-1v1h-2V3h-1V2h-1V1h-1V0h-1v-4h1Z"
            />
          )}
        </g>
      </svg>
    </button>
  )
}
