import { useEffect, useRef } from "react";

export default function Modal({ title, onClose, children }) {
  const ref = useRef(null);

  // showModal() gives a backdrop, focus handling and Escape-to-close.
  useEffect(() => ref.current.showModal(), []);

  return (
    <dialog ref={ref} className="modal" onClose={onClose}>
      <header className="row-between">
        <h2>{title}</h2>
        <button className="btn btn-outline" aria-label="Close" onClick={onClose}>×</button>
      </header>
      {children}
    </dialog>
  );
}
