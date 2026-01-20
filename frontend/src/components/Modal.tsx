import React from 'react';
import '../styles/Modal.css';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  message: string;
  type?: 'success' | 'error' | 'warning' | 'confirm';
  confirmText?: string;
  cancelText?: string;
  onConfirm?: () => void;
}

const Modal: React.FC<ModalProps> = ({
  isOpen,
  onClose,
  title,
  message,
  type = 'success',
  confirmText = '确定',
  cancelText = '取消',
  onConfirm
}) => {
  if (!isOpen) return null;

  const handleConfirm = () => {
    if (onConfirm) {
      onConfirm();
    }
    onClose();
  };

  const getIcon = () => {
    switch (type) {
      case 'success':
        return <div className="modal-icon success">✓</div>;
      case 'error':
        return <div className="modal-icon error">✕</div>;
      case 'warning':
        return <div className="modal-icon warning">!</div>;
      case 'confirm':
        return <div className="modal-icon confirm">?</div>;
      default:
        return null;
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {getIcon()}
        {title && <h3 className="modal-title">{title}</h3>}
        <p className="modal-message">{message}</p>
        <div className="modal-actions">
          {type === 'confirm' ? (
            <>
              <button onClick={onClose} className="modal-btn modal-btn-cancel">
                {cancelText}
              </button>
              <button onClick={handleConfirm} className="modal-btn modal-btn-confirm">
                {confirmText}
              </button>
            </>
          ) : (
            <button onClick={onClose} className="modal-btn modal-btn-confirm">
              {confirmText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Modal;
