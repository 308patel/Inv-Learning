import React from 'react';
import './Subscription.css';
import { Check, Shield, Star, Zap } from 'lucide-react';

const Subscription = () => {
  return (
    <div className="subscription-container">
      
      <div className="pricing-grid">
        {/* Free Plan */}
        <div className="pricing-card">
          <div className="plan-name">Free</div>
          <div className="plan-price">$0<span>/mo</span></div>
          <ul className="plan-features">
            <li><Check size={20} className="icon-check" /> Basic expense tracking</li>
            <li><Check size={20} className="icon-check" /> Up to 2 wallets</li>
            <li><Check size={20} className="icon-check" /> Standard statistics</li>
            <li><Check size={20} className="icon-check" /> Community support</li>
            <li style={{ opacity: 0.5 }}><Check size={20} color="transparent" /> No AI Insights</li>
            <li style={{ opacity: 0.5 }}><Check size={20} color="transparent" /> No Custom Categories</li>
          </ul>
          <button className="pricing-btn btn-outline">Current Plan</button>
        </div>

        {/* Pro Plan */}
        <div className="pricing-card pro">
          <div className="popular-badge">
            <Zap size={12} style={{ display: 'inline', marginRight: '4px', marginBottom: '-2px' }} />
            MOST POPULAR
          </div>
          <div className="plan-name">Pro</div>
          <div className="plan-price">$9<span>/mo</span></div>
          <ul className="plan-features">
            <li><Check size={20} className="icon-check" /> Everything in Free</li>
            <li><Check size={20} className="icon-check" /> Unlimited wallets</li>
            <li><Check size={20} className="icon-check" /> Custom categories</li>
            <li><Check size={20} className="icon-check" /> Basic AI financial insights</li>
            <li><Check size={20} className="icon-check" /> Priority email support</li>
            <li style={{ opacity: 0.5 }}><Check size={20} color="transparent" /> No Personal Advisor</li>
          </ul>
          <button className="pricing-btn btn-pro">Upgrade to Pro</button>
        </div>

        {/* Premium Plan */}
        <div className="pricing-card premium">
          <div className="premium-badge">
            <Star size={12} style={{ display: 'inline', marginRight: '4px', marginBottom: '-2px' }} />
            PREMIUM
          </div>
          <div className="plan-name" style={{ color: '#d4af37' }}>Elite</div>
          <div className="plan-price">$29<span>/mo</span></div>
          <ul className="plan-features">
            <li><Check size={20} className="icon-check" /> Everything in Pro</li>
            <li><Check size={20} className="icon-check" /> Advanced predictive AI models</li>
            <li><Check size={20} className="icon-check" /> Bank auto-syncing</li>
            <li><Check size={20} className="icon-check" /> Multi-currency support</li>
            <li><Check size={20} className="icon-check" /> Dedicated personal advisor</li>
            <li><Check size={20} className="icon-check" /> 24/7 VIP phone support</li>
          </ul>
          <button className="pricing-btn btn-premium">Get Premium</button>
        </div>
      </div>
    </div>
  );
};

export default Subscription;
