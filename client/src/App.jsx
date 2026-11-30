import React, { useEffect, useState } from 'react';
import {
  HashRouter,
  Navigate,
  Route,
  Routes,
  useLocation,
} from 'react-router-dom';
import PublicCampaign from './features/public-campaign/PublicCampaign.jsx';
import Workspace from './features/pa3/Workspace.jsx';
import { AuthProvider } from './features/pa3/AuthContext.jsx';
import {
  readThemePreference,
  saveThemePreference,
  toggleTheme,
} from './theme.js';

function Alias({ target }) {
  const { search } = useLocation();
  return <Navigate to={target + search} replace />;
}

export default function App() {
  const [theme, setTheme] = useState(() => readThemePreference());
  const onToggleTheme = () => setTheme(toggleTheme);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor)
      themeColor.content = theme === 'dark' ? '#101a28' : '#142b47';
    saveThemePreference(theme);
  }, [theme]);

  const workspace = <Workspace theme={theme} onToggleTheme={onToggleTheme} />;
  return (
    <HashRouter>
      <AuthProvider>
        <Routes>
          <Route index element={<Navigate to="/public" replace />} />
          <Route
            path="/public"
            element={
              <PublicCampaign theme={theme} onToggleTheme={onToggleTheme} />
            }
          />
          <Route path="/campaign" element={<Alias target="/pa3/campaign" />} />
          <Route
            path="/applications"
            element={<Alias target="/pa3/review" />}
          />
          <Route path="/schedule" element={<Alias target="/pa3/schedule" />} />
          <Route
            path="/my-applications"
            element={<Alias target="/pa3/mine" />}
          />
          <Route path="*" element={workspace} />
        </Routes>
      </AuthProvider>
    </HashRouter>
  );
}
