import React, { useContext } from 'react'
import { CartContext } from './context.jsx'
import './App.css'
import './index.css'
import { Link, useNavigate } from 'react-router-dom'


function CartPage({ onBack, removeCart }) {
    // const CartContext = createContext();
    // const [cart, setCart] = useState([]);
    const { cart, setCart, loggedInUser } = useContext(CartContext);
    const navigate = useNavigate();
    const total = cart.reduce((sum, item) => {
        const num = parseFloat(item.price.replace('$', ''))
        return sum + (isNaN(num) ? 0 : num)
    }, 0)
    function Stars({ rating }) {
        const full = Math.floor(rating)
        const half = rating % 1 >= 0.5 ? 1 : 0
        const empty = 5 - full - half
        return (
            <span className="ec-stars">
                {'★'.repeat(full)}{'½'.repeat(half)}{'☆'.repeat(empty)}
            </span>
        )
    }

    // const RemoveCart = useCallback((id) => {
    //   return <Child onRemove={removeCart()} />;
    // },[])

    return (
        <div className="ec-app">

            {/* Header */}

            {/* Cart Content */}
            <main className="ec-cart-page">

                {/* Page title row */}
                <div className="ec-cart-header">
                    <div className="ec-cart-title-row">
                        <h1 className="ec-cart-title">🛒 Your Cart</h1>
                    </div>
                    <span className="ec-cart-count">{cart.length} item{cart.length !== 1 ? 's' : ''}</span>
                </div>

                {cart.length === 0 ? (
                    /* Empty state */
                    <div className="ec-cart-empty">
                        <div className="ec-cart-empty-icon">🛒</div>
                        <h2>Your cart is empty</h2>
                        <p>Browse our products and add items to your cart.</p>
                        <Link to='/' >
                            <button className="ec-btn-primary" onClick={onBack} id="btn-continue-shopping">
                                    Continue Shopping →
                            </button>
                        </Link>
                    </div>
                ) : (
                    /* Items + summary side by side */
                    <div className="ec-cart-layout">

                        {/* Left: item list */}
                        <div className="ec-cart-items">
                            {cart.map((item, idx) => (
                                <div
                                    key={`${item.id}-${idx}`}
                                    className="ec-cart-item"
                                    id={`cart-item-${item.id}-${idx}`}
                                >
                                    <div className="ec-cart-item-img">
                                        <img src={item.img} alt={item.title} loading="lazy" />
                                    </div>

                                    <div className="ec-cart-item-info">
                                        <span className="ec-cart-item-cat">{item.category}</span>
                                        <div className="ec-cart-item-title">{item.title}</div>
                                        <div className="ec-cart-item-rating">
                                            <Stars rating={item.rating} />
                                            <span className="ec-rating-num">{item.rating} ({item.reviews})</span>
                                        </div>
                                        {item.badge && (
                                            <span className={`ec-card-badge ${item.badge}`} style={{ position: 'static', display: 'inline-block', marginTop: '6px' }}>
                                                {item.badge === 'sale' ? '🔥 Sale' : item.badge === 'new' ? '✦ New' : '⚡ Hot'}
                                            </span>
                                        )}
                                    </div>

                                    <div className="ec-cart-item-price">
                                        <span className="ec-price">{item.price}</span>
                                        {item.oldPrice && <span className="ec-price-old">{item.oldPrice}</span>}
                                    </div>
                                    <button className="ec-btn-ghost ec-checkout-btn" id="btn-back-shopping" onClick={() => removeCart(item.id)}>
                                        Remove from Cart
                                    </button>
                                </div>
                            ))}
                        </div>

                        {/* Right: order summary */}
                        <div className="ec-cart-summary">
                            <h3 className="ec-cart-summary-title">Order Summary</h3>

                            <div className="ec-cart-summary-row">
                                <span>Subtotal ({cart.length} item{cart.length !== 1 ? 's' : ''})</span>
                                <span>${total.toFixed(2)}</span>
                            </div>
                            <div className="ec-cart-summary-row">
                                <span>Shipping</span>
                                <span className="ec-free">Free</span>
                            </div>
                            <div className="ec-cart-summary-row">
                                <span>Tax (8%)</span>
                                <span>${(total * 0.08).toFixed(2)}</span>
                            </div>

                            <div className="ec-cart-summary-divider" />

                            <div className="ec-cart-summary-row ec-cart-total">
                                <span>Total</span>
                                <span>${(total * 1.08).toFixed(2)}</span>
                            </div>

                            <button className="ec-btn-primary ec-checkout-btn" id="btn-checkout">
                                Proceed to Checkout →
                            </button>
                            <Link to='/'>
                                <button className="ec-btn-ghost ec-checkout-btn" id="btn-back-shopping">
                                    ← Continue Shopping
                                </button>
                            </Link>


                        </div>
                    </div>
                )}
            </main>

            {/* Footer */}
            <footer className="ec-footer">
                <span>© 2025 ShopState · All rights reserved</span>
                <div className="ec-footer-links">
                    <a href="#" id="link-privacy">Privacy</a>
                    <a href="#" id="link-terms">Terms</a>
                    <a href="#" id="link-support">Support</a>
                    <a href="#" id="link-sitemap">Sitemap</a>
                </div>
            </footer>

        </div>
    )
}


export default CartPage