// export const products = [
//   { id: 1, title: 'Air Max Pulse', category: 'Footwear', price: '$129.99', oldPrice: '$179.99', rating: 4.8, reviews: 312, badge: 'sale', img: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&q=80', wished: false },
//   { id: 2, title: 'Minimal Watch Pro', category: 'Accessories', price: '$249.00', oldPrice: null, rating: 4.9, reviews: 87, badge: 'new', img: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80', wished: true },
//   { id: 3, title: 'Urban Backpack 32L', category: 'Bags', price: '$89.95', oldPrice: '$110.00', rating: 4.6, reviews: 204, badge: 'hot', img: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400&q=80', wished: false },
//   { id: 4, title: 'Wireless Earbuds X1', category: 'Electronics', price: '$59.00', oldPrice: '$89.00', rating: 4.7, reviews: 519, badge: 'sale', img: 'https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400&q=80', wished: false },
//   { id: 5, title: 'Oversized Hoodie', category: 'Clothing', price: '$64.99', oldPrice: null, rating: 4.5, reviews: 143, badge: 'new', img: 'https://images.unsplash.com/photo-1578681994506-b8f463449011?w=400&q=80', wished: true },
//   { id: 6, title: 'Slim Fit Cargo Pants', category: 'Clothing', price: '$74.99', oldPrice: '$94.99', rating: 4.4, reviews: 98, badge: 'new', img: 'https://images.unsplash.com/photo-1624378441864-6359b0e1f5a4?w=400&q=80', wished: false },
//   { id: 7, title: 'Stainless Tumbler', category: 'Lifestyle', price: '$34.50', oldPrice: null, rating: 4.9, reviews: 671, badge: 'hot', img: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400&q=80', wished: false },
//   { id: 8, title: 'Leather Card Wallet', category: 'Accessories', price: '$45.00', oldPrice: '$60.00', rating: 4.7, reviews: 233, badge: 'sale', img: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400&q=80', wished: true },
// ]

export const categories = [
  { label: 'All', icon: '✦', active: true },
  { label: 'Clothing', icon: '👕', active: false },
  { label: 'Footwear', icon: '👟', active: false },
  { label: 'Accessories', icon: '⌚', active: false },
  { label: 'Electronics', icon: '🎧', active: false },
  { label: 'Bags', icon: '🎒', active: false },
  { label: 'Lifestyle', icon: '✨', active: false },
]


export function Stars({ rating }) {
  const full = Math.floor(rating)
  const half = rating % 1 >= 0.5 ? 1 : 0
  const empty = 5 - full - half
  return (
    <span className="ec-stars">
      {'★'.repeat(full)}{'½'.repeat(half)}{'☆'.repeat(empty)}
    </span>
  )
}

/* ── Icons (inline SVG) ────────────────────────────── */
export const IconSearch = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
)
export const IconFilter = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="4" y1="6" x2="20" y2="6" /><line x1="8" y1="12" x2="16" y2="12" /><line x1="11" y1="18" x2="13" y2="18" />
  </svg>
)
export const IconCart = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <circle cx="9" cy="21" r="1" /><circle cx="20" cy="21" r="1" />
    <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6" />
  </svg>
)
export const IconHeart = ({ filled }) => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill={filled ? '#ff6584' : 'none'} stroke={filled ? '#ff6584' : 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
  </svg>
)
export const IconBell = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" /><path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
)
export const IconPlus = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
  </svg>
)
export const IconGrid = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="3" y="3" width="7" height="7" /><rect x="14" y="3" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" /><rect x="14" y="14" width="7" height="7" />
  </svg>
)
export const IconList = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" /><line x1="3" y1="12" x2="3.01" y2="12" /><line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
)
export const IconX = () => (
  <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
)

export const IconArrowLeft = () => (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
    </svg>
)