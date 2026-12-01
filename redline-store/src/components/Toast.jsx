import { Check } from 'lucide-react'
import { useShop } from '../context/ShopContext.jsx'

export default function Toast() {
  const { toast } = useShop()
  return (
    <div className="toast-wrap" aria-live="polite">
      {toast && (
        <div className="toast" key={toast.id}>
          <Check size={16} /> {toast.message}
        </div>
      )}
    </div>
  )
}
