import { useState, useEffect } from 'react';
import './Footer.css';
import { menu_list } from '../../assets/assets';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  BrandForkFlameIcon,
  MailIcon,
  SparkleFlameIcon,
  BoltDeliveryIcon,
  HygieneShieldIcon,
  StarRatingIcon,
  CardSecureIcon,
  PhoneIcon,
  MapPinIcon,
  CopyIcon,
  InstagramIcon,
  FacebookIcon,
  UtensilsIcon,
  SmartphoneIcon,
} from './FooterIcons';

const PROMO_OFFERS = [
  { code: 'FIRST50', label: '₹50 Off 1st Order' },
  { code: 'MOODY10', label: '10% Off Any Meal' },
  { code: 'FREESHIP', label: 'Free Delivery' },
];

const LEGAL_CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    body: 'MoodyEats respects your privacy. Your delivery addresses, contact details, and order history are encrypted and used strictly to prepare, dispatch, and personalize your food orders. We never sell personal data to third parties.',
  },
  terms: {
    title: 'Terms of Service',
    body: 'Orders placed on MoodyEats are prepared fresh upon confirmation. Delivery times average 25–35 minutes depending on kitchen load and weather. Promo codes (FIRST50, MOODY10, FREESHIP) apply to eligible cart subtotals.',
  },
  safety: {
    title: 'Food Safety & Hygiene',
    body: 'Every partner kitchen follows strict FSSAI hygiene standards, daily temperature checks, sanitized prep stations, and tamper-evident sealed packaging so your food arrives fresh and safe.',
  },
  cookies: {
    title: 'Cookie Preferences',
    body: 'We use essential browser storage to keep your cart items, login session, and saved meal preferences intact while you browse MoodyEats.',
  },
};

const Footer = () => {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [copiedCode, setCopiedCode] = useState('');
  const [activeLegal, setActiveLegal] = useState(null);

  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape') setActiveLegal(null);
    };
    if (activeLegal) {
      window.addEventListener('keydown', handleEsc);
    }
    return () => window.removeEventListener('keydown', handleEsc);
  }, [activeLegal]);

  const navigateToSection = (sectionId) => {
    if (location.pathname !== '/') {
      navigate('/');
      setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 150);
    } else {
      const el = document.getElementById(sectionId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleSubscribe = (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      toast.error('Please enter a valid email address');
      return;
    }
    setSubscribed(true);
    toast.success('Welcome to the MoodyEats Foodie Club! Try code FIRST50 or MOODY10 in your cart.');
    setEmail('');
  };

  const handleCopyPromo = async (code) => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(code);
      }
      setCopiedCode(code);
      toast.success(`Copied promo code ${code}! Apply it at checkout.`);
      setTimeout(() => setCopiedCode(''), 2200);
    } catch {
      toast.info(`Use promo code ${code} at checkout!`);
    }
  };

  return (
    <footer className="modern-footer" id="footer">
      <div className="footer-ambient-glow" aria-hidden="true" />
      <div className="footer-top-accent-line" aria-hidden="true" />

      {/* 1. Foodie Club Newsletter & Live Promo Strip */}
      <div className="footer-newsletter-strip">
        <div className="newsletter-content">
          <div className="newsletter-text">
            <span className="newsletter-pill">
              <SparkleFlameIcon />
              <span>MoodyEats Foodie Club</span>
            </span>
            <h3>Craving Something Delicious? Unlock Chef Perks</h3>
            <p>
              Join food lovers across the city for seasonal menu drops, mood-matched dish alerts, and exclusive meal savings.
            </p>

            <div className="footer-promo-chips">
              <span className="promo-chips-label">Tap to copy offer:</span>
              {PROMO_OFFERS.map((offer) => (
                <button
                  key={offer.code}
                  type="button"
                  className={`promo-copy-chip ${copiedCode === offer.code ? 'copied' : ''}`}
                  onClick={() => handleCopyPromo(offer.code)}
                  title={`Copy ${offer.code}`}
                >
                  <span className="promo-code-badge">{offer.code}</span>
                  <span className="promo-code-desc">{offer.label}</span>
                  <CopyIcon />
                </button>
              ))}
            </div>
          </div>

          <form onSubmit={handleSubscribe} className="newsletter-form">
            <div className="newsletter-input-box">
              <span className="email-icon">
                <MailIcon />
              </span>
              <input
                type="email"
                placeholder="Enter your email for secret food drops..."
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                aria-label="Email address for MoodyEats newsletter"
                required
              />
              <button type="submit" className="newsletter-btn">
                <span>{subscribed ? 'Joined ✓' : 'Join Foodie Club'}</span>
              </button>
            </div>
            <p className="newsletter-footnote">
              Fresh weekly picks only. No spam, unsubscribe anytime.
            </p>
          </form>
        </div>
      </div>

      {/* 2. Fresh From Our Kitchen - Visual Dish Strip */}
      <div className="footer-kitchen-strip">
        <div className="kitchen-strip-header">
          <span className="kitchen-strip-title">
            <UtensilsIcon />
            <span>Fresh From Our Kitchen</span>
          </span>
          <button
            type="button"
            className="kitchen-browse-btn"
            onClick={() => navigateToSection('explore-menu')}
          >
            Browse Full Menu →
          </button>
        </div>
        <div className="kitchen-dish-rail">
          {menu_list.map((item) => {
            const displayName = item.menu_name === 'Deserts' ? 'Desserts' : item.menu_name;
            return (
              <button
                key={item.menu_name}
                type="button"
                className="kitchen-dish-pill"
                onClick={() => navigateToSection('explore-menu')}
                title={`Explore ${displayName}`}
              >
                <img src={item.menu_image} alt={displayName} />
                <span>{displayName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Culinary Promise & Trust Bar */}
      <div className="footer-trust-bar">
        <div className="trust-item">
          <span className="trust-icon">
            <BoltDeliveryIcon />
          </span>
          <div>
            <b>30-Min Express Delivery</b>
            <p>Piping hot meals from kitchen to table</p>
          </div>
        </div>
        <div className="trust-item">
          <span className="trust-icon">
            <HygieneShieldIcon />
          </span>
          <div>
            <b>Chef-Grade Hygiene</b>
            <p>Tamper-evident &amp; sanitized food packaging</p>
          </div>
        </div>
        <div className="trust-item">
          <span className="trust-icon">
            <StarRatingIcon />
          </span>
          <div>
            <b>4.9 / 5 Foodie Rating</b>
            <p>Loved across 15,000+ neighborhood orders</p>
          </div>
        </div>
        <div className="trust-item">
          <span className="trust-icon">
            <CardSecureIcon />
          </span>
          <div>
            <b>Flexible Secure Checkout</b>
            <p>Stripe Cards, UPI, NetBanking &amp; COD</p>
          </div>
        </div>
      </div>

      {/* 4. Main 4-Column Editorial Grid */}
      <div className="footer-main-grid">
        {/* Column 1: Brand & Kitchen Story */}
        <div className="footer-col footer-col-brand">
          <Link to="/" className="footer-brand-logo">
            <span className="footer-logo-badge">
              <BrandForkFlameIcon />
            </span>
            <h2 className="logo-text">
              Moody<span>Eats</span>
            </h2>
          </Link>
          <p className="brand-desc">
            Every mood deserves the right meal. MoodyEats connects food lovers with handpicked kitchens, chef-crafted comfort bowls, and artisanal treats — cooked fresh and delivered fast.
          </p>

          <div className="operating-status-pill">
            <span className="live-dot" />
            <span>Kitchens Delivering • 8:00 AM – 2:00 AM IST</span>
          </div>

          <div className="footer-social-row">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              title="Follow MoodyEats on Instagram"
              aria-label="Instagram"
              className="social-circle"
            >
              <InstagramIcon />
            </a>
            <a
              href="https://facebook.com"
              target="_blank"
              rel="noreferrer"
              title="Follow MoodyEats on Facebook"
              aria-label="Facebook"
              className="social-circle"
            >
              <FacebookIcon />
            </a>
          </div>
        </div>

        {/* Column 2: Explore MoodyEats */}
        <div className="footer-col">
          <h4 className="footer-col-title">EXPLORE MOODYEATS</h4>
          <ul className="footer-links-list">
            <li>
              <Link to="/">Home Showcase</Link>
            </li>
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => navigateToSection('food-predictor')}
              >
                Predict My Meal
                <span className="footer-mini-tag">AI</span>
              </button>
            </li>
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => navigateToSection('explore-menu')}
              >
                Category Menu
              </button>
            </li>
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => navigateToSection('food-display')}
              >
                Trending Dishes
              </button>
            </li>
            <li>
              <Link to="/cart">Your Food Cart</Link>
            </li>
            <li>
              <Link to="/myorders">Live Order Tracker</Link>
            </li>
            <li>
              <Link to="/profile">Account Profile</Link>
            </li>
          </ul>
        </div>

        {/* Column 3: Chef's Signature Cuisines */}
        <div className="footer-col">
          <h4 className="footer-col-title">SIGNATURE CRAVINGS</h4>
          <ul className="footer-links-list">
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => navigateToSection('food-display')}
              >
                Gourmet Fresh Salads
              </button>
            </li>
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => navigateToSection('food-display')}
              >
                Crispy Stuffed Rolls
              </button>
            </li>
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => navigateToSection('food-display')}
              >
                Italian Truffle Pastas
              </button>
            </li>
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => navigateToSection('food-display')}
              >
                Artisan Grilled Sandwiches
              </button>
            </li>
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => navigateToSection('food-display')}
              >
                Handcrafted Cakes &amp; Desserts
              </button>
            </li>
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => navigateToSection('food-display')}
              >
                Pure Veg Specials
              </button>
            </li>
            <li>
              <button
                type="button"
                className="footer-nav-btn"
                onClick={() => navigateToSection('food-display')}
              >
                Wok-Tossed Noodles
              </button>
            </li>
          </ul>
        </div>

        {/* Column 4: Foodie Concierge & Contact */}
        <div className="footer-col footer-col-contact">
          <h4 className="footer-col-title">FOODIE CONCIERGE</h4>
          <div className="contact-card-box">
            <div className="contact-line">
              <span className="contact-icon-wrap">
                <PhoneIcon />
              </span>
              <div>
                <b>24/7 Order Helpline</b>
                <a href="tel:+919876543210">+91 98765 43210</a>
              </div>
            </div>

            <div className="contact-line">
              <span className="contact-icon-wrap">
                <MailIcon />
              </span>
              <div>
                <b>Customer Care Email</b>
                <a href="mailto:support@moodyeats.com">support@moodyeats.com</a>
              </div>
            </div>

            <div className="contact-line">
              <span className="contact-icon-wrap">
                <MapPinIcon />
              </span>
              <div>
                <b>Culinary Headquarters</b>
                <span>123 Gourmet Food Blvd, Tech Park, Bengaluru</span>
              </div>
            </div>

            <Link to="/contact" className="footer-support-btn">
              Visit Help &amp; Support Center →
            </Link>
          </div>
        </div>
      </div>

      {/* 5. Payment Methods, App Link & Partner Console */}
      <div className="footer-payment-strip">
        <div className="payment-methods-row">
          <span className="payment-label">Accepted Payments:</span>
          <div className="payment-badges">
            <span className="pay-chip">VISA</span>
            <span className="pay-chip">Mastercard</span>
            <span className="pay-chip">Stripe</span>
            <span className="pay-chip">UPI / NetBanking</span>
            <span className="pay-chip">Cash on Delivery</span>
          </div>
        </div>

        <div className="footer-utility-actions">
          <button
            type="button"
            className="app-jump-btn"
            onClick={() => navigateToSection('app-download')}
          >
            <SmartphoneIcon />
            <span>Get Mobile App</span>
          </button>
          <a
            href="http://localhost:5174/"
            target="_blank"
            rel="noopener noreferrer"
            className="admin-portal-link"
          >
            Kitchen Admin Console ↗
          </a>
        </div>
      </div>

      <hr className="footer-divider" />

      {/* 6. Bottom Bar: Copyright, Culinary Signature & Legal */}
      <div className="footer-bottom-bar">
        <p className="footer-copyright">
          © {new Date().getFullYear()} <b>MoodyEats Culinary Inc.</b> All rights reserved.
          <span className="footer-crafted-note">Crafted fresh for food lovers.</span>
        </p>

        <div className="footer-legal-links">
          <button type="button" onClick={() => setActiveLegal('privacy')}>
            Privacy Policy
          </button>
          <span className="separator">•</span>
          <button type="button" onClick={() => setActiveLegal('terms')}>
            Terms of Service
          </button>
          <span className="separator">•</span>
          <button type="button" onClick={() => setActiveLegal('safety')}>
            Food Safety
          </button>
          <span className="separator">•</span>
          <button type="button" onClick={() => setActiveLegal('cookies')}>
            Cookie Preferences
          </button>
        </div>
      </div>

      {/* Lightweight Legal / Food Safety Info Modal */}
      {activeLegal && LEGAL_CONTENT[activeLegal] && (
        <div
          className="footer-legal-backdrop"
          onClick={() => setActiveLegal(null)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="footer-legal-title"
        >
          <div className="footer-legal-modal" onClick={(e) => e.stopPropagation()}>
            <div className="footer-legal-modal-header">
              <h4 id="footer-legal-title">{LEGAL_CONTENT[activeLegal].title}</h4>
              <button
                type="button"
                className="footer-legal-close"
                onClick={() => setActiveLegal(null)}
                aria-label="Close modal"
              >
                ×
              </button>
            </div>
            <p>{LEGAL_CONTENT[activeLegal].body}</p>
            <button
              type="button"
              className="footer-legal-ok"
              onClick={() => setActiveLegal(null)}
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </footer>
  );
};

export default Footer;
