import { Search } from "lucide-react";
import { formatCategory } from "../utils/format.js";

export default function ProductFilters({
  search,
  onSearchChange,
  category,
  categories,
  onCategoryChange,
  maxPrice,
  priceCeiling,
  onMaxPriceChange,
  disabled,
}) {
  return (
    <div className="filters">
      <label className="field field--search">
        <span className="field__label">Search</span>
        <span className="input-wrap">
          <Search size={18} aria-hidden="true" />
          <input
            type="search"
            value={search}
            placeholder="Search products"
            onChange={(event) => onSearchChange(event.target.value)}
            disabled={disabled}
          />
        </span>
      </label>

      <label className="field">
        <span className="field__label">Category</span>
        <select
          value={category}
          onChange={(event) => onCategoryChange(event.target.value)}
          disabled={disabled}
        >
          <option value="all">All categories</option>
          {categories.map((item) => (
            <option key={item} value={item}>
              {formatCategory(item)}
            </option>
          ))}
        </select>
      </label>

      <label className="field">
        <span className="field__label">Max price: ${maxPrice}</span>
        <input
          type="range"
          min="0"
          max={priceCeiling}
          step="1"
          value={maxPrice}
          onChange={(event) => onMaxPriceChange(Number(event.target.value))}
          disabled={disabled}
        />
      </label>
    </div>
  );
}
