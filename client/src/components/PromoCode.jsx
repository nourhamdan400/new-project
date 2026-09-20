import { useState } from "react";
import { BadgeCheck, TicketPercent } from "lucide-react";
import { isValidPromoCode } from "../utils/pricing.js";

export default function PromoCode({ applied, onApply }) {
  const [isOpen, setIsOpen] = useState(false);
  const [code, setCode] = useState("");
  const [feedback, setFeedback] = useState(null);

  const handleSubmit = (event) => {
    event.preventDefault();
    if (applied) return;

    if (isValidPromoCode(code)) {
      onApply();
      setFeedback({ type: "success", text: "Promo code applied successfully" });
    } else {
      setFeedback({ type: "error", text: "Invalid promo code" });
    }
  };

  const message = applied
    ? { type: "success", text: "Promo code applied successfully" }
    : feedback;

  return (
    <div className="panel promo">
      {!isOpen && !applied ? (
        <button type="button" className="link-btn" onClick={() => setIsOpen(true)}>
          <TicketPercent size={18} aria-hidden="true" /> Have a promo code?
        </button>
      ) : (
        <form onSubmit={handleSubmit}>
          <label className="field">
            <span className="field__label">Promo code</span>
            <span className="promo__row">
              <input
                type="text"
                value={code}
                placeholder="Enter promo code"
                onChange={(event) => setCode(event.target.value)}
                disabled={applied}
                autoFocus
              />
              <button
                type="submit"
                className="btn btn--dark"
                disabled={applied || code.trim() === ""}
              >
                {applied ? "Applied" : "Apply"}
              </button>
            </span>
          </label>

          {message && (
            <p
              className={`feedback feedback--${message.type}`}
              role={message.type === "error" ? "alert" : "status"}
            >
              {message.type === "success" && <BadgeCheck size={16} aria-hidden="true" />}
              {message.text}
            </p>
          )}
        </form>
      )}
    </div>
  );
}
