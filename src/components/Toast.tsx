import React from 'react';
import { Check, AlertCircle } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone?: 'info' | 'danger';
}

interface ToastProps {
  toast: ToastMessage | null;
}

export const Toast: React.FC<ToastProps> = ({ toast }) => {
  if (!toast) return null;
  return (
    <div className={`toast-banner ${toast.tone === 'danger' ? 'danger' : ''}`} role="status">
      {toast.tone === 'danger' ? (
        <AlertCircle size={16} color="var(--danger)" />
      ) : (
        <Check size={16} color="var(--accent-soft)" />
      )}
      <span>{toast.text}</span>
    </div>
  );
};
