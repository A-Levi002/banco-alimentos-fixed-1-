import React, { useState } from 'react';
import Modal from './Modal';
import '../styles/modals.css';

function ModalNuevoMovimiento({ isOpen, onClose, onConfirm, products = [] }) {
  const [movementType, setMovementType] = useState('entrada');
  const [selectedProduct, setSelectedProduct] = useState('');
  const [quantity, setQuantity] = useState(0);
  const [unit, setUnit] = useState('kg');
  const [reason, setReason] = useState('');
  const [errors, setErrors] = useState({});

  const units = ['kg', 'L', 'latas', 'cajas', 'unidades'];

  const validate = () => {
    const newErrors = {};
    if (!selectedProduct) newErrors.product = 'Selecciona un producto';
    if (quantity <= 0) newErrors.quantity = 'La cantidad debe ser mayor a 0';
    if (!reason.trim()) newErrors.reason = 'El motivo es requerido';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const product = products.find(p => p.id === parseInt(selectedProduct) || p.name === selectedProduct);
    
    onConfirm({
      type: movementType,
      product: product?.name || selectedProduct,
      title: product?.name || selectedProduct,
      quantity,
      unit,
      reason,
      badge: movementType === 'entrada' ? 'Entrada' : 'Salida',
      meta: `${movementType === 'entrada' ? 'Ingreso' : 'Egreso'} · ${quantity} ${unit} · ${reason}`
    });
  };

  const resetForm = () => {
    setMovementType('entrada');
    setSelectedProduct('');
    setQuantity(0);
    setUnit('kg');
    setReason('');
    setErrors({});
  };

  return (
    <Modal isOpen={isOpen} onClose={() => { resetForm(); onClose(); }} title="Nuevo Movimiento" subtitle="Registra una entrada o salida del almacén">
      <form onSubmit={handleSubmit}>
        {/* Tipo de movimiento */}
        <div className="modal-label">Tipo de movimiento</div>
        <div className="type-btns">
          <button
            type="button"
            className={`type-btn type-entrada ${movementType === 'entrada' ? 'active' : ''}`}
            onClick={() => setMovementType('entrada')}
          >
            <i className="fa-solid fa-arrow-down"></i> Entrada
          </button>
          <button
            type="button"
            className={`type-btn type-salida ${movementType === 'salida' ? 'active' : ''}`}
            onClick={() => setMovementType('salida')}
          >
            <i className="fa-solid fa-arrow-up"></i> Salida
          </button>
        </div>

        {/* Producto */}
        <div className="modal-label">Producto</div>
        <select
          className={`modal-select ${errors.product ? 'input-error' : ''}`}
          value={selectedProduct}
          onChange={(e) => setSelectedProduct(e.target.value)}
        >
          <option value="">Seleccionar producto...</option>
          {products.map(p => (
            <option key={p.id} value={p.name}>{p.name} ({p.qty})</option>
          ))}
        </select>
        {errors.product && <div className="error-msg">{errors.product}</div>}

        {/* Cantidad y Unidad */}
        <div className="form-row">
          <div className="form-col">
            <div className="modal-label">Cantidad</div>
            <input
              className={`modal-input ${errors.quantity ? 'input-error' : ''}`}
              type="number"
              value={quantity}
              onChange={(e) => setQuantity(Number(e.target.value))}
              min="0"
              step="0.01"
            />
            {errors.quantity && <div className="error-msg">{errors.quantity}</div>}
          </div>
          <div className="form-col">
            <div className="modal-label">Unidad</div>
            <select
              className="modal-select"
              value={unit}
              onChange={(e) => setUnit(e.target.value)}
            >
              {units.map(u => (
                <option key={u} value={u}>{u}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Motivo */}
        <div className="modal-label">Motivo / Destino</div>
        <input
          className={`modal-input ${errors.reason ? 'input-error' : ''}`}
          type="text"
          placeholder="Ej: Donación, distribución, compra..."
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          maxLength={200}
        />
        {errors.reason && <div className="error-msg">{errors.reason}</div>}
        <div className="char-count">{reason.length}/200</div>

        {/* Botones */}
        <div className="modal-foot">
          <button type="button" className="modal-btn-cancel" onClick={() => { resetForm(); onClose(); }}>
            Cancelar
          </button>
          <button type="submit" className="modal-btn-confirm">
            <i className="fa-solid fa-check"></i> Registrar Movimiento
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ModalNuevoMovimiento;