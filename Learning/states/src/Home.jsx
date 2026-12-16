import React, { useEffect } from 'react'
import { useCallback, useContext, useMemo, useState } from 'react'
import './App.css'
import './index.css'
import { CartContext } from './context.jsx'
import { categories, Stars, IconSearch, IconFilter, IconHeart, IconPlus, IconGrid, IconList, IconX } from './dummydata/dummydata.jsx'
import { getProductbyCat, getProductbyName, getProducts, markWished } from './Api/api.js'
import { toast } from "react-hot-toast";

function Home() {
  const { cart, setCart } = useContext(CartContext);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ rating: false, stock: false, minPrice: false });
  const activeFilters = Object.entries(filters).filter(([key, value]) => value !== false);

  useEffect(() => {
    if (search === "") {
      const fetchProducts = async () => {
      const response = await getProducts(filters);
      if(response.status === 200){
        setProducts(response.data);
      }
      if (response.status == 404) {
        setProducts([]);
      }
    };
    fetchProducts();
    };
    const fetchSearch = async () => {
      const response = await getProductbyName(search);
      if (response.status == 200) {
        setProducts(response.data);
      }
      if (response.status == 404) {
        setProducts([]);
        // toast.error("No products found");
      }
    };
    fetchSearch();
  }, [search]);

  useEffect(() => {
    const fetchProducts = async () => {
      try {

        // const data = filters;
        const response = await getProducts(filters);
        if(response.status === 200){
          setProducts(response.data);
        }

        if (response.status == 404) {
        setProducts([]);
        toast.error("No products found");
      }
      } catch (error) {
        console.log(">>>>", error)
      }
    };
    fetchProducts();
  }, [filters]);

  const handleMarkWish = useCallback(async (id) => {
    const response = await markWished(id);
    if(response.status === 200){
      setProducts((prev) =>
      prev.map((item) =>
        item.id === id ? { ...item, wished: !item.wished } : item
      )
    );
    }

    if (response.status == 404) {
        setProducts([]);
        toast.error("No products found");
      }
  }, []);

  const handleFilters = useCallback(async (e) => {
    console.log(e.target.dataset.key, e.target.dataset.value)
    setFilters((prev) => ({ ...prev, [e.target.dataset.key]: !prev[e.target.dataset.key] }));

    const response = await getProducts(filters);
    if(response.status === 200){
      setProducts(response.data);
    }

    if (response.status == 404) {
        setProducts([]);
        toast.error("No products found");
      }
  }, [products]);

  const AddToCart = useCallback((id) => {
    const product = products.find((product) => product.id === id)
    if (!product) return
    setCart((prevCart) => [...prevCart, product]);
  }, [products])

  const handleClick = async (e) => {
    if (e == 'All') {
      try{
        const response = await getProducts(filters);
        if(response.status === 200){
          setProducts(response.data);
        }

        if (response.status == 404) {
        setProducts([]);
        toast.error("No products found");
      }
      }catch(error){
        console.log(">>>>", error)
      }
    } else {
      try{
        const response = await getProductbyCat(e);
        if(response.status == 200){

          setProducts(response.data);
        }
        if (response.status == 404) {
        setProducts([]);
      }
      }catch(error){
        console.log(">>>>;;;;", error)
      }
    }
  }
  return (
    <div className="animate-fade-in">


      <section className="ec-hero">
        <div className="ec-hero-content">
          <span className="ec-hero-tag">🔥 Summer Sale — Up to 60% Off</span>
          <h1>Elevate Your<br /><span>Style Game</span></h1>
          <p>Discover curated collections of premium clothing, footwear, and accessories designed for the modern explorer.</p>
          <div className="ec-hero-btns animate-fade-up" style={{ animationDelay: '0.2s' }}>
            <button className="ec-btn-primary" id="btn-shop-now">Shop Now →</button>
            <button className="ec-btn-ghost" id="btn-view-deals">View Deals</button>
          </div>
        </div>
        <div className="ec-hero-stats animate-fade-up" style={{ animationDelay: '0.4s' }}>
          <div className="ec-stat">
            <div className="ec-stat-num">12K+</div>
            <div className="ec-stat-label">Products</div>
          </div>
          <div className="ec-stat">
            <div className="ec-stat-num">98%</div>
            <div className="ec-stat-label">Satisfaction</div>
          </div>
          <div className="ec-stat">
            <div className="ec-stat-num">4.9★</div>
            <div className="ec-stat-label">Avg Rating</div>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="ec-section">
        <div className="ec-section-header">
          <h2 className="ec-section-title">Browse Categories</h2>
          <a className="ec-see-all" href="#" id="link-see-all-cats">See all →</a>
        </div>
        <div className="ec-categories">
          {categories.map((cat) => (
            <button
              key={cat.label}
              className={`ec-cat-pill ${cat.active ? 'active' : ''}`}
              id={`cat-${cat.label.toLowerCase()}`}
              onClick={() => handleClick(cat.label)}
            >
              <span className="ec-cat-icon">{cat.icon}</span>
              {cat.label}
            </button>
          ))}
        </div>
      </section>

      {/* ── Search & Filter Toolbar ── */}
      <div className="ec-toolbar">
        {/* Search bar */}
        <div className="ec-search-wrap">
          <span className="ec-search-icon"><IconSearch /></span>
          <input
            id="search-products"
            className="ec-search"
            type="text"
            value={search}
            placeholder="Search products, brands, categories…"
            onChange={(e) => { setSearch(e.target.value) }}
          />
          <button className="ec-search-clear" id="btn-search-clear" aria-label="Clear search" onClick={() => setSearch('')}>
            <IconX />
          </button>
        </div>

        {/* Filter button with dropdown */}
        <div style={{ position: 'relative' }}>
          <button
            className={`ec-filter-btn ${showFilters ? 'active' : ''}`}
            id="btn-filter"
            onClick={() => setShowFilters(!showFilters)}
          >
            <IconFilter />
            Filters
           {activeFilters.length > 0 ? <span className="ec-badge" style={{ position: 'static', marginLeft: '4px' }}>{activeFilters.length}</span> : <></>}
          </button>

          {showFilters && (
            <div className="ec-filter-dropdown" style={{
              position: 'absolute',
              top: 'calc(100% + 10px)',
              left: 0,
              zIndex: 100,
              background: 'var(--surface)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--radius-md)',
              padding: '1.5rem',
              minWidth: '280px',
              boxShadow: 'var(--shadow-lg)',
              backdropFilter: 'var(--blur-glass)',
              display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              animation: 'fadeUp 0.3s ease-out'
            }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontWeight: '700', letterSpacing: '0.05em' }}>ACTIVE FILTERS</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                {Object.entries(filters)
                  .map(([key, value]) => (
                    <button
                      key={key}
                      data-value={value}
                      data-key={key}
                      className={`ec-cat-pill ${value ? 'active' : ''}`}
                      onClick={(e) => { e.preventDefault(); handleFilters(e) }}
                      style={{ padding: '0.5rem 1rem', fontSize: '0.85rem' }}
                    >
                      {key}
                    </button>
                  ))}
              </div>

              <div style={{ borderTop: '1px solid var(--border)', paddingTop: '1rem' }}>
                <button 
                  onClick={() => setFilters({ rating: false, stock: false, minPrice: false })} 
                  className="ec-btn-ghost" 
                  style={{ width: '100%', padding: '0.75rem', fontSize: '0.9rem', color: 'var(--accent2)', borderColor: 'rgba(255,101,132,0.2)' }}
                >
                  Clear all filters
                </button>
              </div>
            </div>
          )}

        </div>

        <span className="ec-results-count">Showing <strong style={{ color: 'var(--text)' }}>{products?.length > 0 ? products?.length : 0}</strong> of {products?.length > 0 ? products?.length : 0} products</span>

      </div>
      <div className='ec-toolbar' style={{ paddingTop: 0 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-muted)' }}>Active:</span>
          {Object.entries(filters).filter(([key, value]) => value !== false).map(([key, value]) => (
            <span key={key} className='ec-cat-pill active' style={{ padding: '0.4rem 0.8rem', fontSize: '0.8rem' }}>
              {key}
            </span>
          ))}
          {Object.values(filters).some(v => v !== false) && (
            <button 
              onClick={() => setFilters({ rating: false, stock: false, minPrice: false })} 
              style={{ background: 'transparent', color: 'var(--accent2)', fontSize: '0.8rem', fontWeight: '600', textDecoration: 'underline' }}
            >
              Reset
            </button>
          )}
        </div>
      </div>



      {/* ── Product Grid ── */}
      <main className="ec-section">
        <div className="ec-section-header">
          <h2 className="ec-section-title">Featured Products</h2>
          <a className="ec-see-all" href="#" id="link-see-all-products">View all →</a>
        </div>
        <div className="ec-grid">
          { products && products.length > 0 ? products?.map((p) => (
            <article key={p.id} className="ec-card" id={`product-${p.id}`}>
              
              <div className="ec-card-img">
                <img src={p.img} alt={p.title} loading="lazy" />
                {p.badge && (
                  <span className={`ec-card-badge ${p.badge}`}>
                    {p.badge === 'sale' ? '🔥 Sale' : p.badge === 'new' ? '✦ New' : '⚡ Hot'}
                  </span>
                )}
                <button
                  className={`ec-card-wish ${p.wished ? 'wished' : ''}`}
                  id={`wish-${p.id}`}
                  aria-label="Wishlist"
                  onClick={() => handleMarkWish(p.id)}
                >
                  <IconHeart filled={p.wished} />
                </button>
              </div>

              {/* Body */}
              <div className="ec-card-body">
                <div className="ec-card-cat">{p.category}</div>
                <div className="ec-card-title">{p.title}</div>
                <div className="ec-card-rating">
                  <Stars rating={p.rating} />
                  <span className="ec-rating-num">{p.rating} ({p.reviews})</span>
                </div>
                <div className="ec-card-footer">
                  <div className="ec-price-wrap">
                    <span className="ec-price">${p.price}</span>
                    {p.oldPrice && <span className="ec-price-old">{p.oldPrice}</span>}
                  </div>
                  <button
                    className="ec-add-btn"
                    id={`add-to-cart-${p.id}`}
                    aria-label="Add to cart"
                    onClick={() => AddToCart(p.id)}
                  >
                    <IconPlus />
                  </button>
                </div>
              </div>
            </article>
          )) : <p>No products found</p> } 

        </div>
      </main>

      {/* ── Footer ── */}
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

export default Home