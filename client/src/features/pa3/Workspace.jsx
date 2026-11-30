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

function SignIn({ onSignIn }) {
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
    <Card className="max-w-lg">
      <form className="space-y-4 p-5" onSubmit={submit}>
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
        <Button type="submit" disabled={action.busy}>
          Đăng nhập
        </Button>
        <ActionMessage action={action} />
      </form>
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
  const signingIn =
    path === 'signin' || (!session && (config || path === 'apply'));
  const title = signingIn
    ? 'Đăng nhập'
    : (config?.title ??
      (path === 'apply' ? 'Ứng tuyển' : 'Không tìm thấy trang'));
  React.useEffect(() => {
    document.title = `${title} · ClubFlow`;
  }, [title]);

  function signIn(value) {
    const returnTo =
      new URLSearchParams(search).get('returnTo') ||
      (config || path === 'apply' ? `/${route}` : '');
    const returnPath = returnTo.split('?')[0];
    const authorized =
      getConfig(returnPath)?.role === value.user.role ||
      (value.user.role === 'applicant' && returnPath === '/apply');
    setSession(value);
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
      <header className="university-header border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <ButtonLink href="#/public" variant="quiet">
            ClubFlow
          </ButtonLink>
          <div className="flex flex-wrap items-center gap-3">
            <ThemeToggle theme={theme} onToggleTheme={onToggleTheme} />
            {session && (
              <>
                <span className="font-bold">{session.user.name}</span>
                <Button variant="secondary" type="button" onClick={signOut}>
                  Đăng xuất
                </Button>
              </>
            )}
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-5 py-7">
        {session && (
          <nav
            aria-label="Trang theo vai trò"
            className="mb-5 flex flex-wrap gap-2"
          >
            {Object.entries(routes)
              .filter(([id, item]) => item.role === role && id !== 'result')
              .map(([id, item]) => (
                <ButtonLink
                  key={id}
                  variant={key === id ? 'primary' : 'secondary'}
                  href={`#/pa3/${id}${campaignId && (item.campaign || id === 'campaign') ? `?campaignId=${resourceId(campaignId)}` : ''}`}
                >
                  {item.label}
                </ButtonLink>
              ))}
          </nav>
        )}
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
          <SignIn key={route} onSignIn={signIn} />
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
