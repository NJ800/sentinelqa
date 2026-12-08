import { createContext, useContext } from 'react';

// Kept apart from AuthContext.jsx so that file only exports a component
// (required for React Fast Refresh).
export const AuthContext = createContext(null);

export const useAuth = () => useContext(AuthContext);
