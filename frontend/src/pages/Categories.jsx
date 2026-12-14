import CategorySection from "../components/home/CategorySection";

function Categories() {
  return (
    <main>
      <section className="shop-header">
        <div className="container">
          <span>EXPLORE NEXA</span>
          <h1>Our Categories</h1>
          <p>Explore our collections and find what you need.</p>
        </div>
      </section>

      <CategorySection />
    </main>
  );
}

export default Categories;