import { Link } from "react-router-dom";

function HeroSection() {
  return (
    <section className="hero-section">
      <div className="container hero-container">
        <div className="hero-content">
          <span className="hero-label">NEW COLLECTION 2026</span>

          <h1>
            Discover Your
            <br />
            <span>Own Style.</span>
          </h1>

          <p>
            Explore quality products, discover new trends,
            and find everything you need in one place.
          </p>

          <div className="hero-buttons">
            <Link to="/shop" className="hero-primary-btn">
              Shop Now <i className="bi bi-arrow-right"></i>
            </Link>

            <Link to="/categories" className="hero-secondary-btn">
              Explore Categories
            </Link>
          </div>

          <div className="hero-stats">
            <div>
              <h3>10K+</h3>
              <span>Products</span>
            </div>

            <div>
              <h3>5K+</h3>
              <span>Customers</span>
            </div>

            <div>
              <h3>100+</h3>
              <span>Brands</span>
            </div>
          </div>
        </div>

        <div className="hero-image">
          <img
            src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1000"
            alt="Modern fashion store"
          />
          <div className="hero-image-badge">
            <span>Explore</span>
            <strong>New Arrivals</strong>
          </div>
        </div>
      </div>
    </section>
  );
}

export default HeroSection;