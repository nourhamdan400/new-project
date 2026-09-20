import { PackageSearch, TriangleAlert } from "lucide-react";
import ProductCard from "./ProductCard.jsx";

function ProductSkeleton() {
  return (
    <div className="product-card product-card--skeleton" aria-hidden="true">
      <div className="product-card__media skeleton" />
      <div className="product-card__body">
        <div className="skeleton skeleton--line skeleton--short" />
        <div className="skeleton skeleton--line" />
        <div className="skeleton skeleton--line skeleton--short" />
        <div className="skeleton skeleton--button" />
      </div>
    </div>
  );
}

export default function ProductList({ products, isLoading, error, onRetry, onClearFilters }) {
  if (isLoading) {
    return (
      <div className="product-grid" role="status" aria-label="Loading products">
        {Array.from({ length: 8 }, (_, index) => (
          <ProductSkeleton key={index} />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="state" role="alert">
        <TriangleAlert size={36} aria-hidden="true" />
        <h2>Products didn't load</h2>
        <p>{error}</p>
        <button type="button" className="btn btn--primary" onClick={onRetry}>
          Try again
        </button>
      </div>
    );
  }

  if (products.length === 0) {
    return (
      <div className="state">
        <PackageSearch size={36} aria-hidden="true" />
        <h2>No products match</h2>
        <p>Try a different search, or widen the category and price filters.</p>
        <button type="button" className="btn btn--ghost" onClick={onClearFilters}>
          Clear filters
        </button>
      </div>
    );
  }

  return (
    <div className="product-grid">
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  );
}
