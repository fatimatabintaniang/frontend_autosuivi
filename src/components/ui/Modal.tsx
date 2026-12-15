import type { ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { X } from 'lucide-react';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  className?: string;
  hideCloseButton?: boolean;
}

export default function Modal({
  isOpen,
  onClose,
  title,
  children,
  className = '',
  hideCloseButton = false,
}: ModalProps) {
  if (!isOpen) return null;

  return createPortal(
    <div className="modal-overlay" onClick={onClose}>
      <div className={`modal-content ${className}`} onClick={(e) => e.stopPropagation()}>
        {!hideCloseButton && (
          <button className="modal-close" onClick={onClose} title="Fermer" type="button">
            <X size={20} />
          </button>
        )}
        {title && (
          <div className="modal-header">
            <h2>{title}</h2>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.body,
  );
}

