import { useCallback, useEffect, useMemo, useState } from "react";
import ProductFilters from "../components/ProductFilters.jsx";
import ProductList from "../components/ProductList.jsx";
import { fetchProducts } from "../services/api.js";

export default function Home() {
  const [products, setProducts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");
  const [maxPrice, setMaxPrice] = useState(null);

  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError("");

    try {
      const data = await fetchProducts();
      setProducts(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category))].sort(),
    [products]
  );

  const priceCeiling = useMemo(
    () => Math.ceil(Math.max(0, ...products.map((product) => product.price))),
    [products]
  );

  const currentMaxPrice = maxPrice ?? priceCeiling;

  const visibleProducts = useMemo(() => {
    const query = search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch = product.title.toLowerCase().includes(query);
      const matchesCategory = category === "all" || product.category === category;
      const matchesPrice = product.price <= currentMaxPrice;
      return matchesSearch && matchesCategory && matchesPrice;
    });
  }, [products, search, category, currentMaxPrice]);

  const clearFilters = () => {
    setSearch("");
    setCategory("all");
    setMaxPrice(null);
  };

  return (
    <div className="container">
      <div className="page-head">
        <h1>Shop all products</h1>
        <p>
          {isLoading || error
            ? "Browse the full catalogue."
            : `${visibleProducts.length} of ${products.length} products`}
        </p>
      </div>

      <ProductFilters
        search={search}
        onSearchChange={setSearch}
        category={category}
        categories={categories}
        onCategoryChange={setCategory}
        maxPrice={currentMaxPrice}
        priceCeiling={priceCeiling}
        onMaxPriceChange={setMaxPrice}
        disabled={isLoading || Boolean(error)}
      />

      <ProductList
        products={visibleProducts}
        isLoading={isLoading}
        error={error}
        onRetry={loadProducts}
        onClearFilters={clearFilters}
      />
    </div>
  );
}
