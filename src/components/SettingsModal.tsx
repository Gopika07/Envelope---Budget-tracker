import { useState } from 'react';
import { Modal } from './Modal';

interface SettingsModalProps {
  onClose: () => void;
  onReset: () => void;
}

export function SettingsModal({ onClose, onReset }: SettingsModalProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Modal title="Settings" onClose={onClose}>
      <p className="text-sm text-ink mb-1">Reset everything</p>
      <p className="text-xs text-ink-soft mb-3">
        Clears income, envelopes, and all transactions from this browser. Can't be undone.
      </p>
      {!confirmReset ? (
        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="text-sm text-danger-deep hover:underline"
        >
          Reset all data
        </button>
      ) : (
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onReset}
            className="text-sm bg-danger-soft text-danger-deep px-3 py-1.5 rounded-lg hover:bg-danger hover:text-cream transition-colors"
          >
            Yes, reset everything
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(false)}
            className="text-sm text-ink-soft hover:text-ink"
          >
            Cancel
          </button>
        </div>
      )}
    </Modal>
  );
}
