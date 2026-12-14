import React, { useEffect } from 'react';

export default function Modal({ title, children, onClose, actions }) {
  useEffect(() => {
    const closeOnEscape = event => { if (event.key === 'Escape') onClose(); };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);
  return <div className="modal-backdrop" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section className="confirm-modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><div className="panel-heading"><h3 id="modal-title">{title}</h3><button className="text-button" onClick={onClose} aria-label="Close dialog">×</button></div><div>{children}</div><div className="modal-actions">{actions}</div></section>
  </div>;
}
