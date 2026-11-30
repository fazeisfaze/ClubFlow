import React, { createContext, useContext, useState } from 'react';

const sessionKey = 'clubflow-pa3-session';
const auth = createContext(null);
export const roleHomes = {
  executive: '/pa3/setup',
  interviewer: '/pa3/interviews',
  applicant: '/pa3/notifications',
};

function readSession() {
  try {
    const session = JSON.parse(sessionStorage.getItem(sessionKey));
    return typeof session?.token === 'string' &&
      Object.hasOwn(roleHomes, session.user?.role)
      ? session
      : null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [session, updateSession] = useState(readSession);
  function setSession(value) {
    try {
      if (value) sessionStorage.setItem(sessionKey, JSON.stringify(value));
      else sessionStorage.removeItem(sessionKey);
    } catch {
      // Keep the current tab functional if storage is unavailable.
    }
    updateSession(value);
  }
  return (
    <auth.Provider value={{ session, setSession }}>{children}</auth.Provider>
  );
}

export function useAuth() {
  return useContext(auth);
}
