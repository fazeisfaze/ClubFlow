import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Button,
  ButtonLink,
  Card,
  PageHeading,
} from '../../components/Shared.jsx';
import { request } from '../../lib/api/request.mjs';
import ThemeToggle from '../../components/ThemeToggle.jsx';
import {
  ActionMessage,
  Input,
  Resource,
  resourceId,
  useAction,
  useResource,
} from './shared.jsx';
import Setup from './Setup.jsx';
import CampaignEditor from './CampaignEditor.jsx';
import Schedule from './Schedule.jsx';
import Interviews from './Interviews.jsx';
import Results from './Results.jsx';
import Notifications from './Notifications.jsx';
import Apply from './Apply.jsx';
import MyApplications from './MyApplications.jsx';
import Review from './Review.jsx';
import Registration, { GoogleCompletion, SignUpOptions } from './Registration.jsx';
import { roleHomes, useAuth } from './AuthContext.jsx';

const routes = {
  campaign: {
    title: 'Chiến dịch tuyển thành viên',
    label: 'Chiến dịch',
    role: 'executive',
    page: CampaignEditor,
  },
  setup: {
    title: 'Thiết lập phỏng vấn',
    label: 'Thiết lập',
    description: 'Chọn khung giờ, người phụ trách và phòng trước khi tạo lịch.',
    role: 'executive',
    page: Setup,
    campaign: true,
  },
  schedule: {
    title: 'Lịch phỏng vấn PA3',
    label: 'Xếp lịch',
    role: 'executive',
    page: Schedule,
    campaign: true,
  },
  review: {
    title: 'Duyệt hồ sơ',
    label: 'Duyệt hồ sơ',
    role: 'executive',
    page: Review,
    campaign: true,
  },
  results: {
    title: 'Kết quả tuyển thành viên',
    label: 'Kết quả',
    description: 'Quyết định chỉ hiển thị cho ứng viên sau khi được công bố.',
    role: 'executive',
    page: Results,
    campaign: true,
  },
  interviews: {
    title: 'Lịch phỏng vấn được giao',
    label: 'Lịch của tôi',
    role: 'interviewer',
    page: Interviews,
  },
  notifications: {
    title: 'Thông báo của tôi',
    label: 'Thông báo',
    role: 'applicant',
    page: Notifications,
  },
  mine: {
    title: 'Hồ sơ của tôi',
    label: 'Hồ sơ của tôi',
    role: 'applicant',
    page: MyApplications,
  },
  result: { title: 'Kết quả hồ sơ', role: 'applicant', page: Notifications },
};

const navIconPaths = {
  campaign: 'M4 6h16M4 12h10M4 18h14',
  setup:
    'M12 6V4m0 2a2 2 0 1 0 0 4m0-4a2 2 0 1 1 0 4m-6 8a2 2 0 1 0 0-4m0 4a2 2 0 1 1 0-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 1 0 0-4m0 4a2 2 0 1 1 0-4m0 4v2m0-6V4',
  review: 'M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z',
  schedule:
    'M8 2v4m8-4v4M3 10h18M5 6h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
  results: 'M9 19v-6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v6m6 0h6m-6 0V9a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v10m0 0h2a2 2 0 0 0 2-2v-4a2 2 0 0 0-2-2h-2',
  interviews:
    'M8 2v4m8-4v4M3 10h18M5 6h14a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z',
  notifications:
    'M15 17h5l-1.4-1.4A2 2 0 0 1 18 14.2V11a6 6 0 1 0-12 0v3.2a2 2 0 0 1-.6 1.4L4 17h5m6 0a3 3 0 1 1-6 0',
  mine: 'M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2m7-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z',
};

function NavIcon({ id }) {
  const path = navIconPaths[id];
  if (!path) return null;
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4 shrink-0"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={path} />
    </svg>
  );
}

function getConfig(path) {
  const match = /^\/pa3\/([a-z]+)(?:\/([A-Za-z0-9_-]+))?$/.exec(path);
  if (!match || !Object.hasOwn(routes, match[1])) return null;
  const [, key, detail] = match;
  if (
    (key === 'result' && !detail) ||
    (detail && !['result', 'interviews'].includes(key))
  )
    return null;
  return routes[key];
}

function SignIn({ onSignIn, returnTo, googleError }) {
  const action = useAction();
  const fields = action.error?.fields;
  function submit(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    action.run(async () =>
      onSignIn(
        await request('/api/auth/login', { method: 'POST', body: data }),
      ),
    );
  }
  return (
    <Card className="bento-card-accent-0 max-w-lg">
      <form className="space-y-4 p-6" onSubmit={submit}>
        <Input
          id="email"
          name="email"
          label="Email"
          type="email"
          autoComplete="username"
          error={fields?.email}
          required
        />
        <Input
          id="password"
          name="password"
          label="Mật khẩu"
          type="password"
          autoComplete="current-password"
          error={fields?.password}
          required
        />
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <Button
            type="submit"
            className="w-full sm:w-auto"
            disabled={action.busy}
          >
            Đăng nhập
          </Button>
          <a
            href="#/public"
            className="inline-flex min-h-11 items-center text-sm font-semibold text-teal-700 underline hover:text-teal-800"
          >
            Xem chiến dịch công khai
          </a>
        </div>
        <ActionMessage action={action} />
      </form>
      <div className="space-y-3 px-6 pb-6">
        {googleError && <p role="alert">Chưa đăng nhập được bằng Google. Thử lại hoặc chọn phương thức khác.</p>}
        <SignUpOptions returnTo={returnTo} />
      </div>
    </Card>
  );
}

function CampaignPage({ Page, token, detail, title, campaignId }) {
  const path = campaignId
    ? `/api/campaigns/${resourceId(campaignId)}`
    : '/api/campaigns/published';
  const resource = useResource(path, token);
  return (
    <Resource resource={resource}>
      {({ campaign }) =>
        campaign ? (
          <Page
            key={campaign.id}
            campaign={campaign}
            base={`/api/campaigns/${resourceId(campaign.id)}`}
            token={token}
            detail={detail}
            title={title}
            campaignId={campaignId}
          />
        ) : (
          <p>Hiện chưa có chiến dịch được công bố.</p>
        )
      }
    </Resource>
  );
}

export default function Workspace({ theme, onToggleTheme }) {
  const { session, setSession } = useAuth();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const path = pathname.slice(1);
  const route = path + search;
  const campaignId = new URLSearchParams(search).get('campaignId');
  const [, key, detail] = path.split('/');
  const config = getConfig(pathname);
  const role = session?.user.role;
  const registering = path === 'register';
  const completingGoogle = path === 'auth/google/complete';
  const query = new URLSearchParams(search);
  const requestedReturn = query.get('returnTo') ||
    (config || path === 'apply' ? `/${route}` : '');
  const signingIn =
    path === 'signin' || (!session && (config || path === 'apply'));
  const title = signingIn
    ? 'Đăng nhập'
    : registering ? 'Tạo tài khoản ứng viên'
    : completingGoogle ? 'Đăng nhập bằng Google'
    : (config?.title ??
      (path === 'apply' ? 'Ứng tuyển' : 'Không tìm thấy trang'));
  React.useEffect(() => {
    document.title = `${title} · ClubFlow`;
  }, [title]);

  function signIn(value) {
    const returnTo = value.returnTo || requestedReturn;
    const returnPath = returnTo.split('?')[0];
    const authorized =
      getConfig(returnPath)?.role === value.user.role ||
      (value.user.role === 'applicant' && returnPath === '/apply');
    setSession({ token: value.token, user: value.user });
    navigate(authorized ? returnTo : roleHomes[value.user.role], {
      replace: true,
    });
  }
  function signOut() {
    setSession(null);
    navigate('/public', { replace: true });
  }

  const Page = path === 'apply' ? Apply : config?.page;
  return (
    <div className="university-page min-h-dvh text-slate-800">
      <header className="flat-brand-header sticky top-0 z-20">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <a
            href="#/public"
            className="inline-flex min-h-11 items-center gap-2.5 rounded-lg px-2 font-display text-lg font-extrabold text-white no-underline hover:bg-white/10"
          >
            <span
              aria-hidden="true"
              className="grid h-8 w-8 place-items-center rounded-md bg-teal-700 font-display text-base font-extrabold text-white"
            >
              C
            </span>
            <span>ClubFlow</span>
          </a>
          <div className="flex flex-wrap items-center gap-2.5">
            <ThemeToggle
              theme={theme}
              onToggleTheme={onToggleTheme}
              className="!border-sky-400/40 !bg-sky-950/50 !text-white hover:!bg-sky-900/70"
            />
            {session && (
              <>
                <span className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-sky-400/35 bg-sky-950/40 px-3 text-sm font-bold text-sky-50">
                  <span
                    aria-hidden="true"
                    className="grid h-6 w-6 place-items-center rounded-full bg-teal-700 text-xs font-extrabold text-white"
                  >
                    {String(session.user.name || 'U')
                      .trim()
                      .slice(0, 1)
                      .toUpperCase()}
                  </span>
                  <span>{session.user.name}</span>
                </span>
                <Button
                  variant="secondary"
                  type="button"
                  className="brand-header-action"
                  onClick={signOut}
                >
                  Đăng xuất
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      {session && (
        <div className="flat-subnav">
          <nav
            aria-label="Trang theo vai trò"
            className="mx-auto flex max-w-6xl flex-wrap gap-2 px-5 py-2.5"
          >
            {Object.entries(routes)
              .filter(([id, item]) => item.role === role && id !== 'result')
              .map(([id, item]) => (
                <ButtonLink
                  key={id}
                  variant={key === id ? 'primary' : 'secondary'}
                  href={`#/pa3/${id}${campaignId && (item.campaign || id === 'campaign') ? `?campaignId=${resourceId(campaignId)}` : ''}`}
                >
                  <NavIcon id={id} />
                  <span>{item.label}</span>
                </ButtonLink>
              ))}
          </nav>
        </div>
      )}
      <main className="mx-auto max-w-6xl px-5 py-7">
        <PageHeading
          eyebrow={signingIn ? 'Tài khoản mẫu' : 'ClubFlow · Tuyển thành viên'}
          title={title}
          description={
            signingIn
              ? 'Đăng nhập để tiếp tục với vai trò được cấp.'
              : config?.description
          }
        />
        {signingIn ? (
          <SignIn key={route} onSignIn={signIn} returnTo={requestedReturn} googleError={query.has('google')} />
        ) : registering ? (
          <Registration key={route} returnTo={requestedReturn} onSignIn={signIn} />
        ) : completingGoogle ? (
          <GoogleCompletion onSignIn={signIn} />
        ) : (config && role !== config.role) ||
          (path === 'apply' && role !== 'applicant') ? (
          <p role="alert">Vai trò của bạn không có quyền mở trang này.</p>
        ) : config?.campaign ? (
          <CampaignPage
            key={`${key}:${session.token}`}
            Page={Page}
            token={session.token}
            detail={detail}
            title={title}
            campaignId={campaignId}
          />
        ) : Page ? (
          <Page
            key={`${key}:${session.token}`}
            token={session.token}
            detail={detail}
            campaignId={campaignId}
          />
        ) : (
          <p>Đường dẫn không tồn tại.</p>
        )}
      </main>
    </div>
  );
}
