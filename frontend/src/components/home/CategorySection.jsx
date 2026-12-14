
import { Link } from "react-router-dom";

const categories = [
  {
    name: "Electronics",
    image: "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800",
    link: "/shop/electronics"
  },
  {
    name: "Fashion",
    image: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=800",
    link: "/shop/fashion"
  },
  {
    name: "Shoes",
    image: "https://images.unsplash.com/photo-1549298916-b41d501d3772?w=800",
    link: "/shop/shoes"
  },
  {
    name: "Accessories",
    image: "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800",
    link: "/shop/accessories"
  }
];

function CategorySection() {
  return (
    <section className="category-section">
      <div className="container">

        <div className="section-heading">
          <div>
            <span>EXPLORE OUR STORE</span>
            <h2>Shop by Category</h2>
          </div>

          <Link to="/shop">View All →</Link>
        </div>

        <div className="category-grid">
          {categories.map((category) => (
            <Link
              to={category.link}
              className="category-card"
              key={category.name}
            >
              <img
                src={category.image}
                alt={category.name}
              />

              <div className="category-overlay">
                <h3>{category.name}</h3>
                <span>Explore Collection →</span>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}

export default CategorySection;
