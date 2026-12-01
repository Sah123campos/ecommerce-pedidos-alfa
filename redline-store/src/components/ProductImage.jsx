import { useState } from 'react'

export default function ProductImage({ product, className = '', alt }) {
  const [loaded,setLoaded] = useState(false)
  const transform = [product.flip ? 'scaleX(-1)' : '', product.zoom ? `scale(${product.zoom})` : '']
    .filter(Boolean)
    .join(' ')

  return (
    <img
      onLoad={() => setLoaded(true)}
      onError={() => setLoaded(true)}
      className={`pimg ${loaded ? 'is-loaded' : ''} ${product.blend ? 'pimg--blend' : ''} ${product.image.endsWith('.jpg') && !product.blend ? 'pimg--photo' : ''} ${className}`}
      src={product.image}
      alt={alt ?? product.name}
      loading="lazy"
      draggable="false"
      style={{
        filter: product.filter && product.filter !== 'none' ? product.filter : undefined,
        objectPosition: product.position,
        transform: transform || undefined,
      }}
    />
  )
}
