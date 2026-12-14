
import { Link } from "react-router-dom";
import {
  FaFacebookF,
  FaInstagram,
  FaTwitter,
  FaLinkedinIn
} from "react-icons/fa";

function Footer() {
  return (
    <footer className="nexa-footer">
      <div className="container">

        <div className="footer-grid">

          <div className="footer-brand">
            <h2>Nexa<span>.</span></h2>
            <p>
              Your destination for quality products,
              great prices, and a better shopping experience.
            </p>

            <div className="footer-socials">
              <a href="https://facebook.com" aria-label="Facebook"><FaFacebookF /></a>
              <a href="https://instagram.com" aria-label="Instagram"><FaInstagram /></a>
              <a href="https://twitter.com" aria-label="Twitter"><FaTwitter /></a>
              <a href="https://linkedin.com" aria-label="LinkedIn"><FaLinkedinIn /></a>
            </div>
          </div>

          <div className="footer-column">
            <h3>Shopping</h3>
            <Link to="/shop">All Products</Link>
            <Link to="/categories">Categories</Link>
            <Link to="/wishlist">Wishlist</Link>
            <Link to="/cart">Shopping Cart</Link>
          </div>

          <div className="footer-column">
            <h3>Customer Service</h3>
            <Link to="/contact">Contact Us</Link>
            <Link to="/faq">FAQs</Link>
            <Link to="/shipping">Shipping Information</Link>
            <Link to="/returns">Returns</Link>
          </div>

          <div className="footer-column">
            <h3>About Nexa</h3>
            <Link to="/about">About Us</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms & Conditions</Link>
            <Link to="/seller/register">Become a Seller</Link>
          </div>

        </div>

        <div className="footer-bottom">
          <p>© 2026 Nexa. All rights reserved.</p>
          <p>Designed for a better shopping experience.</p>
        </div>

      </div>
    </footer>
  );
}

export default Footer;
