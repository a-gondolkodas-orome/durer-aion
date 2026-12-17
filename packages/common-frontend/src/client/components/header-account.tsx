import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';

/// Who the header names, and how its logout button logs them out, on a page
/// whose session is not a team's: a teacher's (#573). `Main` renders the header
/// outside that page, which alone knows the session, so the page offers it
/// here; without an offer the header names the team, as it does on a team's
/// pages.
export interface HeaderAccount {
  name: string,
  /** Ends the session; its own errors are its to show. */
  logout: () => Promise<void>,
}

// Two contexts, so that offering an account does not make the page offering it
// a reader of the offer, re-rendered by its own offer.
const AccountContext = createContext<HeaderAccount | null>(null);
const OfferContext = createContext<(account: HeaderAccount | null) => void>(() => undefined);

export function HeaderAccountProvider(props: { children: ReactNode }) {
  const [account, setAccount] = useState<HeaderAccount | null>(null);
  return (
    <OfferContext.Provider value={setAccount}>
      <AccountContext.Provider value={account}>{props.children}</AccountContext.Provider>
    </OfferContext.Provider>
  );
}

/// The account offered, or null for the team's.
export function useHeaderAccount(): HeaderAccount | null {
  return useContext(AccountContext);
}

/// Offers `account` while it is not null and the caller is mounted. Pass a
/// stable one: a new one each render offers it anew each render.
export function useOfferHeaderAccount(account: HeaderAccount | null) {
  const setAccount = useContext(OfferContext);
  useEffect(() => {
    setAccount(account);
    return () => { setAccount(null); };
  }, [account, setAccount]);
}
