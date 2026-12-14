
function Newsletter() {
  return (
    <section className="newsletter-section">
      <div className="container">
        <div className="newsletter-content">
          <span className="newsletter-label">STAY CONNECTED</span>

          <h2>Get the Latest from Nexa.</h2>

          <p>
            Subscribe to our newsletter for new arrivals,
            exclusive offers, and shopping inspiration.
          </p>

          <form className="newsletter-form">
            <input
              type="email"
              placeholder="Enter your email address"
              aria-label="Email address"
              required
            />

            <button type="submit">
              Subscribe
              <i className="bi bi-arrow-right"></i>
            </button>
          </form>

          <small>
            By subscribing, you agree to receive updates from Nexa.
          </small>
        </div>
      </div>
    </section>
  );
}

export default Newsletter;
