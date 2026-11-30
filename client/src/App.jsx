import React, { useEffect, useState } from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Shell from './components/Shell.jsx';
import CampaignPage from './components/CampaignPage.jsx';
import ApplicationsPage from './components/ApplicationsPage.jsx';
import SchedulePage from './components/SchedulePage.jsx';
import PublicCampaign from './features/public-campaign/PublicCampaign.jsx';
import Workspace from './features/pa3/Workspace.jsx';
import { AuthProvider } from './features/pa3/AuthContext.jsx';
import { createInitialState, hydrateState } from './data.js';
import {
  readThemePreference,
  saveThemePreference,
  toggleTheme,
} from './theme.js';

const STORAGE_KEY = 'clubflow-react-prototype-v1';

function loadInitialState() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (
      saved?.campaign &&
      Array.isArray(saved.applications) &&
      Array.isArray(saved.assignments)
    )
      return hydrateState(saved);
  } catch {
    /* Fall back to deterministic fixtures. */
  }
  return createInitialState();
}

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <Routes>
          <Route index element={<Navigate to="/public" replace />} />
          <Route path="/public" element={<PublicCampaign />} />
          <Route path="/signin" element={<Workspace />} />
          <Route path="/apply" element={<Workspace />} />
          <Route path="/pa3/*" element={<Workspace />} />
          <Route path="/campaign" element={<LegacyPage screen="campaign" />} />
          <Route
            path="/applications"
            element={<LegacyPage screen="applications" />}
          />
          <Route path="/schedule" element={<LegacyPage screen="schedule" />} />
          <Route path="*" element={<Workspace />} />
        </Routes>
      </AuthProvider>
    </HashRouter>
  );
}

function LegacyPage({ screen }) {
  const [state, setState] = useState(loadInitialState);
  const [theme, setTheme] = useState(() => readThemePreference());

  useEffect(() => {
    const titles = {
      campaign: 'Create Recruitment Campaign',
      applications: 'Application Review',
      schedule: 'Interview Scheduling',
      public: 'Chiến dịch tuyển thành viên',
    };
    if (titles[screen]) document.title = `${titles[screen]} · ClubFlow`;
  }, [screen]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* UI remains functional without storage. */
    }
  }, [state]);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor)
      themeColor.content = theme === 'dark' ? '#101a28' : '#142b47';
    saveThemePreference(theme);
  }, [theme]);

  function setCampaign(update) {
    setState((current) => {
      if (current.confirmed) return current;
      const campaign =
        typeof update === 'function' ? update(current.campaign) : update;
      const applications = current.applications.map((application) => {
        const department = campaign.departments.find((item) =>
          item.positions.some(
            (position) => position.id === application.positionId,
          ),
        );
        const position = department?.positions.find(
          (item) => item.id === application.positionId,
        );
        return position
          ? {
              ...application,
              position: position.title,
              department: department.name,
            }
          : application;
      });
      return { ...current, campaign, applications };
    });
  }

  const page =
    screen === 'applications' ? (
      <ApplicationsPage
        state={state}
        setState={setState}
        confirmed={state.confirmed}
      />
    ) : screen === 'schedule' ? (
      <SchedulePage state={state} setState={setState} />
    ) : (
      <CampaignPage
        campaign={state.campaign}
        applications={state.applications}
        setCampaign={setCampaign}
        confirmed={state.confirmed}
      />
    );

  return (
    <Shell
      screen={screen}
      campaign={state.campaign}
      confirmed={state.confirmed}
      canSchedule={state.applications.some(
        (application) => application.status === 'Shortlisted',
      )}
      theme={theme}
      onToggleTheme={() => setTheme((current) => toggleTheme(current))}
    >
      {page}
    </Shell>
  );
}
