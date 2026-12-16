import React, { useEffect, useState, useContext, useCallback } from 'react'
import { CartContext } from './context.jsx'
import { getProducts, getProductbyCat, markWished, getProductbyName } from './Api/api.js'
import { categories, Stars, IconSearch, IconFilter, IconHeart, IconPlus, IconGrid, IconList, IconX } from './dummydata/dummydata.jsx'
import { toast } from "react-hot-toast";
import './App.css'
import './index.css'

function Shop() {
  const { cart, setCart } = useContext(CartContext);
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ rating: false, stock: false, minPrice: false });

  const fetchProducts = useCallback(async () => {
    try {
      const response = await getProducts(filters);
      if (response.status === 200) {
        setProducts(response.data);
      } else {
        setProducts([]);
      }
    } catch (error) {
      console.log("Error fetching products:", error);
      setProducts([]);
    }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleMarkWish = async (id) => {
    const response = await markWished(id);
    if (response.status === 200) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === id ? { ...item, wished: !item.wished } : item
        )
      );
    }
  };

  const handleFilters = (e) => {
    const key = e.target.dataset.key;
    setFilters((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const AddToCart = (id) => {
    const product = products.find((p) => p.id === id);
    if (product) {
      setCart((prev) => [...prev, product]);
      toast.success("Added to cart!");
    }
  };

  return (
    <div className="animate-fade-in">
      <header className="ec-hero" style={{ padding: '60px 5% 40px', background: 'var(--surface)' }}>
        <h1 style={{ fontSize: '3rem' }}>The <span>Shop</span></h1>
        <p>Explore our full range of premium products tailored for your lifestyle.</p>
      </header>

      <div className="ec-toolbar">
        <div className="ec-search-wrap">
          <span className="ec-search-icon"><IconSearch /></span>
          <input
            className="ec-search"
            type="text"
            placeholder="Search products..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {filters.length > 0 ? (
          <button 
            className={`ec-filter-btn ${showFilters ? 'active' : ''}`}
            onClick={() => setShowFilters(!showFilters)}
          >
            <IconFilter /> Filters
        </button> ) : <></>}
        <select className="ec-sort-select" style={{ height: '48px', background: 'var(--surface)', border: '1px solid var(--border)', color: 'white', borderRadius: 'var(--radius-md)', padding: '0 1rem' }}>
          <option>Newest First</option>
          <option>Price: Low to High</option>
          <option>Price: High to Low</option>
        </select>
      </div>

      <main className="ec-section">
        <div className="ec-grid">
          {products.length > 0 ? (
            products.filter(p => p.title.toLowerCase().includes(search.toLowerCase())).map((p) => (
              <article key={p.id} className="ec-card">
                <div className="ec-card-img">
                  <img src={p.img} alt={p.title} />
                  {p.badge && <span className={`ec-card-badge ${p.badge}`}>{p.badge}</span>}
                  <button 
                    className={`ec-card-wish ${p.wished ? 'wished' : ''}`}
                    onClick={() => handleMarkWish(p.id)}
                  >
                    <IconHeart filled={p.wished} />
                  </button>
                </div>
                <div className="ec-card-body">
                  <div className="ec-card-cat">{p.category}</div>
                  <div className="ec-card-title">{p.title}</div>
                  <div className="ec-card-rating">
                    <Stars rating={p.rating} />
                    <span className="ec-rating-num">{p.rating}</span>
                  </div>
                  <div className="ec-card-footer">
                    <span className="ec-price">${p.price}</span>
                    <button className="ec-add-btn" onClick={() => AddToCart(p.id)}>
                      <IconPlus />
                    </button>
                  </div>
                </div>
              </article>
            ))
          ) : (
            <p style={{ textAlign: 'center', gridColumn: '1/-1', padding: '4rem', color: 'var(--text-muted)' }}>
              No products available right now. Check back later!
            </p>
          )}
        </div>
      </main>
    </div>
  )
}

export default Shop