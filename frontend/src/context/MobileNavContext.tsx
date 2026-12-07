import { createContext, useContext } from 'react';

/** On mobile, `AppShell` shows either the categories sidebar or the current page's content, never
 *  both — the list page's back button calls `showSidebar()` to return to the categories screen.
 *  No-op on desktop, where both panes are always visible. */
const MobileNavContext = createContext<{ showSidebar: () => void }>({
  showSidebar: () => {}
});

export const useMobileNav = () => useContext(MobileNavContext);

export default MobileNavContext;
