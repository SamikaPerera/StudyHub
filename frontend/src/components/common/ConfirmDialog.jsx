import Modal from './Modal';
import { AlertTriangle } from 'lucide-react';

const ConfirmDialog = ({ isOpen, onClose, onConfirm, title = 'Confirm', message, loading }) => (
  <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
    <div className="flex items-start gap-3 mb-5">
      <div className="p-2 bg-red-100 dark:bg-red-900/30 rounded-lg flex-shrink-0">
        <AlertTriangle size={20} className="text-red-600 dark:text-red-400" />
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{message}</p>
    </div>
    <div className="flex justify-end gap-3">
      <button onClick={onClose} className="btn-secondary text-sm">Cancel</button>
      <button
        onClick={onConfirm}
        disabled={loading}
        className="bg-red-600 hover:bg-red-700 text-white font-medium px-4 py-2 rounded-xl text-sm transition-all duration-200 active:scale-95 disabled:opacity-50"
      >
        {loading ? 'Deleting…' : 'Delete'}
      </button>
    </div>
  </Modal>
);

export default ConfirmDialog;
