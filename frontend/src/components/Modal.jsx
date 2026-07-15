import { X } from './icons'

export default function Modal({ title, subtitle, onClose, children }) {
  return <div className="modal-layer" role="dialog" aria-modal="true">
    <button className="modal-backdrop" onClick={onClose} aria-label="關閉" />
    <section className="modal">
      <div className="modal-head"><div><h2>{title}</h2>{subtitle && <p>{subtitle}</p>}</div><button className="icon-button" onClick={onClose}><X /></button></div>
      {children}
    </section>
  </div>
}
