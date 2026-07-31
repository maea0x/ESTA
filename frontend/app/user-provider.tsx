'use client';

import { createContext, useContext, useState, ReactNode, useEffect } from 'react';

type User = { id: string; firstName: string; lastName: string; email: string; organization: { id: string; name: string; slug: string }; roles: string[] };

interface UserContextType {
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
}

const UserContext = createContext<UserContextType | undefined>(undefined);

export function UserProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem('esta_user');
      if (storedUser) setUser(JSON.parse(storedUser));
    } catch (error) { console.error("Failed to parse user from localStorage", error); }
    finally { setLoading(false); }
  }, []);

  return <UserContext.Provider value={{ user, setUser, loading }}>{children}</UserContext.Provider>;
}

export const useUser = () => { const context = useContext(UserContext); if (!context) { throw new Error('useUser must be used within a UserProvider'); } return context; };