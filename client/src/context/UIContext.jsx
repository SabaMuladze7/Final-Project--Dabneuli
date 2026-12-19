import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';

const UIContext = createContext(null);

// Toast messages, the modal window and the mobile menu, shared by every page.
export function UIProvider({ children }) {
  const [toastText, setToastText] = useState('');
  const [toastOn, setToastOn] = useState(false);
  const [modal, setModal] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const timer = useRef();
  const { pathname } = useLocation();

  const toast = useCallback(text => {
    setToastText(text);
    setToastOn(true);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToastOn(false), 2600);
  }, []);

  // Changing page closes the modal and the menu, as on the original site.
  useEffect(() => { setModal(null); setMenuOpen(false); }, [pathname]);

  // Escape closes them too.
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') { setModal(null); setMenuOpen(false); } };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, []);

  const value = useMemo(() => ({
    toast, openModal: setModal, closeModal: () => setModal(null), menuOpen, setMenuOpen,
  }), [toast, menuOpen]);

  return (
    <UIContext.Provider value={value}>
      {children}
      {modal && (
        <div className="modal" onClick={e => { if (e.target === e.currentTarget) setModal(null); }}>
          <div className="card" role="dialog" aria-modal="true">{modal}</div>
        </div>
      )}
      <div id="toast" className={toastOn ? 'on' : ''} role="status" aria-live="polite">{toastText}</div>
    </UIContext.Provider>
  );
}

export const useUI = () => useContext(UIContext);
