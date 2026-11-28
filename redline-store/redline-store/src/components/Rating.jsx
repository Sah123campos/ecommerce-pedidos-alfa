import { Star } from 'lucide-react'

export default function Rating({ value, reviews }) {
  return (
    <div className="rating" aria-label={`Avaliação ${value} de 5`}>
      <span className="rating__stars">
        {[1, 2, 3, 4, 5].map((n) => (
          <Star key={n} size={13} className={n <= Math.round(value) ? 'is-on' : ''} />
        ))}
      </span>
      <span className="rating__value">{value.toFixed(1)}</span>
      {reviews != null && <span className="rating__count">({reviews.toLocaleString('pt-BR')})</span>}
    </div>
  )
}
