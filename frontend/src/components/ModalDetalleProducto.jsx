import React from 'react';
import Modal from './Modal';
import '../styles/modals.css';

function ModalDetalleProducto({ product, isOpen, onClose }) {
  if (!product) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} maxWidth="580px" showClose={false}>
      <div className="prod-modal">
        {/* Imagen con overlay */}
        <div className="prod-modal-img-wrap">
          <img src={product.img} alt={product.name} className="prod-modal-img" />
          <button className="modal-close modal-close-float" onClick={onClose} aria-label="Cerrar">
            <i className="fa-solid fa-times"></i>
          </button>
          <div className={`prod-modal-status ${product.status === 'Disponible' ? 'status-ok' : 'status-warn'}`}>
            {product.status}
          </div>
        </div>

        {/* Categoría y Nombre */}
        <div className="prod-modal-cat">{product.cat}</div>
        <div className="prod-modal-name">{product.name}</div>

        {/* Grid de detalles */}
        <div className="detail-grid">
          <div className="detail-box">
            <div className="detail-lbl">
              <i className="fa-solid fa-box"></i> Cantidad
            </div>
            <div className="detail-val">{product.qty}</div>
          </div>
          <div className="detail-box">
            <div className="detail-lbl">
              <i className="fa-solid fa-chart-bar"></i> Stock
            </div>
            <div className="detail-val">{product.stock}%</div>
          </div>
          <div className="detail-box">
            <div className="detail-lbl">
              <i className="fa-solid fa-calendar-xmark"></i> Vence
            </div>
            <div className="detail-val">{product.vence}</div>
          </div>
          <div className="detail-box">
            <div className="detail-lbl">
              <i className="fa-solid fa-hourglass"></i> Vida útil
            </div>
            <div className="detail-val">{product.vid}</div>
          </div>
        </div>

        {/* Descripción */}
        <div className="detail-section">
          <div className="detail-section-title">
            <i className="fa-solid fa-align-left"></i> Descripción
          </div>
          <p>{product.desc}</p>
        </div>

        {/* Info Nutricional */}
        <div className="detail-section">
          <div className="detail-section-title">
            <i className="fa-solid fa-apple-whole"></i> Información Nutricional
          </div>
          <p>{product.nutri}</p>
        </div>

        {/* Grid extra */}
        <div className="detail-grid">
          <div className="detail-box">
            <div className="detail-lbl">Proveedor</div>
            <div className="detail-val detail-val-sm">{product.prov}</div>
          </div>
          <div className="detail-box">
            <div className="detail-lbl">Origen</div>
            <div className="detail-val detail-val-sm">{product.origen}</div>
          </div>
          <div className="detail-box">
            <div className="detail-lbl">
              <i className="fa-solid fa-temperature-half"></i> Temperatura
            </div>
            <div className="detail-val">{product.temp}</div>
          </div>
          <div className="detail-box">
            <div className="detail-lbl">
              <i className="fa-solid fa-droplet"></i> Humedad
            </div>
            <div className="detail-val">{product.hum}</div>
          </div>
          <div className="detail-box">
            <div className="detail-lbl">Última auditoría</div>
            <div className="detail-val">{product.aud1}</div>
          </div>
          <div className="detail-box">
            <div className="detail-lbl">Próx. auditoría</div>
            <div className="detail-val">{product.aud2}</div>
          </div>
        </div>

        {/* Botón Cerrar */}
        <div className="modal-foot">
          <button className="modal-btn-confirm" onClick={onClose} style={{ width: '100%' }}>
            <i className="fa-solid fa-check"></i> Cerrar
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default ModalDetalleProducto;