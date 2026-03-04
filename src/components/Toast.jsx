import React, { useEffect } from "react";
import styles from "./css_modules/Toast.module.css";

function Toast({ type = "info", message = "", duration = 2000, onClose }) {
  useEffect(() => {
    if (!onClose) return;
    if (duration <= 0) return;
    const t = setTimeout(() => onClose(), duration);
    return () => clearTimeout(t);
  }, [duration, onClose]);

  return (
    <div className={`${styles.toast} ${styles[type]}`} role="status" aria-live="polite">
      <div className={styles.icon} aria-hidden>
        {type === "success" ? (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M20 6L9 17l-5-5" stroke="#155724" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" width="18" height="18" fill="none" xmlns="http://www.w3.org/2000/svg">
            <circle cx="12" cy="12" r="9" stroke="#7a1f1f" strokeWidth="1.5" fill="none" />
            <line x1="12" y1="7" x2="12" y2="13" stroke="#7a1f1f" strokeWidth="1.5" strokeLinecap="round" />
            <circle cx="12" cy="16" r="0.6" fill="#7a1f1f" />
          </svg>
        )}
      </div>
      <div className={styles.message}>{message}</div>
      <button className={styles.close} onClick={onClose} aria-label="Cerrar">
        ×
      </button>
    </div>
  );
}

export default Toast;
