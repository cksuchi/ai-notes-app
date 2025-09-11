// components/Modal.js
"use client";
export default function Modal({ open, title, children, onClose }) {
  if (!open) return null;
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e)=>e.stopPropagation()}>
        <div className="space-between">
          <h3>{title}</h3>
          <button onClick={onClose} className="btn secondary">Close</button>
        </div>
        <div className="mt-2">{children}</div>
      </div>
    </div>
  );
}
