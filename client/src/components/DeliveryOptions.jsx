import { MapPin, Store, Truck } from "lucide-react";
import { areas } from "../data/areas.js";

export default function DeliveryOptions({
  deliveryMethod,
  onMethodChange,
  areaName,
  onAreaChange,
}) {
  return (
    <fieldset className="panel delivery">
      <legend className="panel__title">Delivery method</legend>

      <div className="choice-row">
        <label className={`choice ${deliveryMethod === "pickup" ? "choice--active" : ""}`}>
          <input
            type="radio"
            name="deliveryMethod"
            value="pickup"
            checked={deliveryMethod === "pickup"}
            onChange={() => onMethodChange("pickup")}
          />
          <Store size={20} aria-hidden="true" />
          <span>
            <strong>Pickup</strong>
            <small>No delivery fee</small>
          </span>
        </label>

        <label className={`choice ${deliveryMethod === "delivery" ? "choice--active" : ""}`}>
          <input
            type="radio"
            name="deliveryMethod"
            value="delivery"
            checked={deliveryMethod === "delivery"}
            onChange={() => onMethodChange("delivery")}
          />
          <Truck size={20} aria-hidden="true" />
          <span>
            <strong>Delivery</strong>
            <small>Fee depends on area</small>
          </span>
        </label>
      </div>

      {deliveryMethod === "delivery" && (
        <label className="field">
          <span className="field__label">
            <MapPin size={14} aria-hidden="true" /> Delivery area
          </span>
          <select value={areaName} onChange={(event) => onAreaChange(event.target.value)}>
            <option value="" disabled>
              Select an area
            </option>
            {areas.map((area) => (
              <option key={area.name} value={area.name}>
                {area.name} — ${area.price}
              </option>
            ))}
          </select>
        </label>
      )}
    </fieldset>
  );
}
