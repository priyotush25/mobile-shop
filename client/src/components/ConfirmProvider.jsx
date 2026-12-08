import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FiAlertTriangle, FiHelpCircle } from 'react-icons/fi';

const ConfirmContext = createContext(null);

// const ok = await confirm({ title, message, confirmText, tone: 'danger' | 'default' })
export const useConfirm = () => useContext(ConfirmContext);

export function ConfirmProvider({ children }) {
  const [dialog, setDialog] = useState(null);
  const resolver = useRef(null);

  const close = useCallback((result) => {
    resolver.current?.(result);
    resolver.current = null;
    setDialog(null);
  }, []);

  const confirm = useCallback((options) => {
    resolver.current?.(false); // a newer dialog replaces an open one
    return new Promise((resolve) => {
      resolver.current = resolve;
      setDialog({ tone: 'danger', confirmText: 'Delete', cancelText: 'Cancel', ...options });
    });
  }, []);

  useEffect(() => {
    if (!dialog) return;
    const onKey = (e) => e.key === 'Escape' && close(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [dialog, close]);

  const danger = dialog?.tone === 'danger';

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <AnimatePresence>
        {dialog && (
          <motion.div
            className="fixed inset-0 z-[100] flex items-end justify-center bg-zinc-900/50 p-4 backdrop-blur-sm sm:items-center"
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onMouseDown={(e) => e.target === e.currentTarget && close(false)}>
            <motion.div
              role="alertdialog" aria-modal="true" aria-labelledby="confirm-title" aria-describedby="confirm-message"
              className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lift"
              initial={{ opacity: 0, y: 24, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 24, scale: 0.97 }} transition={{ type: 'spring', damping: 26, stiffness: 320 }}>
              <div className="flex gap-4">
                <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-full ${danger ? 'bg-red-100 text-red-600' : 'bg-brand-100 text-brand-600'}`}>
                  {danger ? <FiAlertTriangle size={20} /> : <FiHelpCircle size={20} />}
                </span>
                <div>
                  <h2 id="confirm-title" className="text-lg font-semibold">{dialog.title}</h2>
                  {dialog.message && <p id="confirm-message" className="mt-1 text-sm text-zinc-600">{dialog.message}</p>}
                </div>
              </div>
              <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                {/* Cancel is focused first so Enter never confirms a delete by accident */}
                <button autoFocus className="btn-outline" onClick={() => close(false)}>{dialog.cancelText}</button>
                <button className={danger ? 'btn-danger' : 'btn'} onClick={() => close(true)}>{dialog.confirmText}</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </ConfirmContext.Provider>
  );
}
