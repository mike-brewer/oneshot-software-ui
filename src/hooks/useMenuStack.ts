import { createContext, useContext, useState, useCallback, useRef, ReactNode, createElement } from 'react';

type MenuId = string;

interface MenuStackContextType {
  activeMenuId: MenuId | null;
  registerMenu: (id: MenuId, onClose: () => void) => void;
  unregisterMenu: (id: MenuId) => void;
  openMenu: (id: MenuId) => void;
  closeMenu: (id: MenuId) => void;
  closeAll: () => void;
}

const MenuStackContext = createContext<MenuStackContextType | undefined>(undefined);

interface MenuStackProviderProps {
  children: ReactNode;
}

export function MenuStackProvider({ children }: MenuStackProviderProps) {
  const [activeMenuId, setActiveMenuId] = useState<MenuId | null>(null);
  const menusRef = useRef(new Map<MenuId, () => void>());

  const registerMenu = useCallback((id: MenuId, onClose: () => void) => {
    menusRef.current.set(id, onClose);
  }, []);

  const unregisterMenu = useCallback((id: MenuId) => {
    menusRef.current.delete(id);
  }, []);

  const openMenu = useCallback((id: MenuId) => {
    menusRef.current.forEach((onClose, menuId) => {
      if (menuId !== id) {
        onClose();
      }
    });
    setActiveMenuId(id);
  }, []);

  const closeMenu = useCallback((id: MenuId) => {
    if (activeMenuId === id) {
      setActiveMenuId(null);
    }
  }, [activeMenuId]);

  const closeAll = useCallback(() => {
    menusRef.current.forEach((onClose) => {
      onClose();
    });
    setActiveMenuId(null);
  }, []);

  const contextValue: MenuStackContextType = {
    activeMenuId,
    registerMenu,
    unregisterMenu,
    openMenu,
    closeMenu,
    closeAll,
  };

  return createElement(
    MenuStackContext.Provider,
    { value: contextValue },
    children
  );
}

export function useMenuStack() {
  const context = useContext(MenuStackContext);
  if (!context) {
    throw new Error('useMenuStack must be used within MenuStackProvider');
  }
  return context;
}
