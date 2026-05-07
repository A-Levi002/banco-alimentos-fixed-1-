import React, { useState } from 'react';
import Modal from './Modal';
import '../styles/modals.css';

function ModalResolverAlerta({ isOpen, onClose, onConfirm, alert: alertData }) {
  const [resolutionText, setResolutionText] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!resolutionText.trim()) {
      setError('Describe la acción tomada para resolver esta alerta');
      return;
    }
    if (resolutionText.length > 200) {
      setError('Máximo 200 caracteres');
      return;
    }
    onConfirm(resolutionText);
    setResolutionText('');
    setError('');
  };

  const handleClose = () => {
    setResolutionText('');
    setError('');
    onClose();
  };

  const getSeverityInfo = () => {
    if (!alertData) return { icon: 'fa-exclamation-circle', color: 'var(--salida)' };
    switch(alertData.severity) {
      case 'critical': return { icon: 'fa-circle-exclamation', color: 'var(--salida)' };
      case 'warning': return { icon: 'fa-triangle-exclamation', color: 'var(--yellow)' };
      case 'expired': return { icon: 'fa-clock', color: '#ff6600' };
      default: return { icon: 'fa-info-circle', color: '#888' };
    }
  };

  const severityInfo = getSeverityInfo();

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Resolver Alerta" subtitle="Describe la acción tomada para resolver esta alerta">
      <form onSubmit={handleSubmit}>
        {/* Info de la alerta */}
        {alertData && (
          <div className="alert-resume" style={{
            background: `${severityInfo.color}10`,
            border: `1px solid ${severityInfo.color}30`,
            borderRadius: '10px',
            padding: '14px',
            marginBottom: '18px'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <i className={`fa-solid ${severityInfo.icon}`} style={{ color: severityInfo.color, fontSize: '1.2rem' }}></i>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: 'var(--text)' }}>{alertData.title}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text2)' }}>{alertData.meta}</div>
              </div>
            </div>
          </div>
        )}

        {/* Texto de resolución */}
        <div className="modal-label">Descripción de la acción</div>
        <textarea
          className={`modal-textarea ${error ? 'input-error' : ''}`}
          placeholder="Ej: Producto redistribuido a comunidad El Alto, verificado por supervisor..."
          value={resolutionText}
          onChange={(e) => {
            setResolutionText(e.target.value);
            setError('');
          }}
          maxLength={200}
          rows={4}
        />
        <div className="char-count">{resolutionText.length}/200</div>
        {error && <div className="error-msg">{error}</div>}

        {/* Botones */}
        <div className="modal-foot">
          <button type="button" className="modal-btn-cancel" onClick={handleClose}>
            Cancelar
          </button>
          <button type="submit" className="modal-btn-confirm">
            <i className="fa-solid fa-check"></i> Confirmar resolución
          </button>
        </div>
      </form>
    </Modal>
  );
}

export default ModalResolverAlerta;