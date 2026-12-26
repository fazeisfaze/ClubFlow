import React from 'react';
import { Button, ButtonLink, Card } from '../../components/Shared.jsx';
import { request } from '../../lib/api/request.mjs';
import {
  ActionMessage,
  Input,
  Select,
  useAction,
  useResource,
} from './shared.jsx';

export function authHref(route, returnTo) {
  return `#/${route}${returnTo ? `?${new URLSearchParams({ returnTo })}` : ''}`;
}

export function GoogleButton({
  returnTo,
  role = 'applicant',
  inviteCode = '',
}) {
  const executive = role === 'executive';
  return (
    <form action="/api/auth/google/start" method="post">
      <input type="hidden" name="returnTo" value={returnTo} />
      <input type="hidden" name="role" value={role} />
      {executive && (
        <input type="hidden" name="inviteCode" value={inviteCode} />
      )}
      <Button
        type="submit"
        variant="secondary"
        disabled={executive && !inviteCode}
      >
        Tiếp tục với Google
      </Button>
    </form>
  );
}

export function SignUpOptions({ returnTo }) {
  const { data } = useResource('/api/auth/capabilities');
  return (
    <div className="flex flex-wrap items-center gap-3">
      {(data?.emailSignUp || data?.googleSignUp) && (
        <ButtonLink variant="secondary" href={authHref('register', returnTo)}>
          Tạo tài khoản
        </ButtonLink>
      )}
      {data?.googleSignIn && <GoogleButton returnTo={returnTo} />}
    </div>
  );
}

export default function Registration({ returnTo, onSignIn }) {
  const capabilities = useResource('/api/auth/capabilities');
  const [verifying, setVerifying] = React.useState(false);
  const [role, setRole] = React.useState('applicant');
  const [inviteCode, setInviteCode] = React.useState('');
  const action = useAction();
  const fields = action.error?.fields;
  const signIn = authHref('signin', returnTo);
  const executive = role === 'executive';

  function register(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    action.run(async () => {
      await request('/api/auth/register', {
        method: 'POST',
        body: { ...body, returnTo, role, ...(executive ? { inviteCode } : {}) },
      });
      setInviteCode('');
      setVerifying(true);
    });
  }

  function verify(event) {
    event.preventDefault();
    const body = Object.fromEntries(new FormData(event.currentTarget));
    action.run(async () => {
      onSignIn(
        await request('/api/auth/register/verify', { method: 'POST', body }),
      );
    });
  }

  function resend() {
    action.run(
      () => request('/api/auth/register/resend', { method: 'POST', body: {} }),
      'Nếu địa chỉ có thể đăng ký, mã mới đã được gửi.',
    );
  }

  return (
    <div className="mx-auto max-w-md pt-2">
      <Card>
        <div className="border-b border-slate-200/80 bg-slate-50/55 px-6 py-5">
          <div className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="brand-emblem grid h-10 w-10 shrink-0 place-items-center rounded-xl font-display text-lg font-extrabold text-white"
            >
              C
            </span>
            <div>
              <p className="font-display text-base font-extrabold text-slate-900">
                Đăng ký tài khoản ClubFlow
              </p>
              <p className="text-sm text-slate-500">
                Tạo tài khoản mới để tham gia ứng tuyển
              </p>
            </div>
          </div>
        </div>
        <div className="space-y-4 p-6">
        {capabilities.loading && (
          <p role="status">Đang kiểm tra phương thức đăng ký…</p>
        )}
        {capabilities.error && (
          <div className="space-y-2">
            <p role="alert">Chưa kiểm tra được phương thức đăng ký.</p>
            <Button onClick={capabilities.retry}>Thử lại</Button>
          </div>
        )}
        {!verifying &&
          (capabilities.data?.emailSignUp ||
            capabilities.data?.googleSignUp) && (
            <>
              <Select
                id="register-role"
                label="Loại tài khoản"
                value={role}
                error={fields?.role}
                disabled={action.busy}
                onChange={(event) => {
                  setRole(event.target.value);
                  setInviteCode('');
                }}
              >
                <option value="applicant">Ứng viên (Applicant)</option>
                <option
                  value="executive"
                  disabled={!capabilities.data.executiveSignUp}
                >
                  Ban điều hành (Executive)
                </option>
              </Select>
              {executive && (
                <Input
                  id="register-invite"
                  label="Mã mời Ban điều hành"
                  type="password"
                  autoComplete="off"
                  maxLength={128}
                  value={inviteCode}
                  onChange={(event) => setInviteCode(event.target.value)}
                  disabled={action.busy}
                  error={fields?.inviteCode}
                />
              )}
            </>
          )}
        {capabilities.data?.emailSignUp &&
          (verifying ? (
            <form className="space-y-4" onSubmit={verify}>
              <p role="status">
                Kiểm tra email để lấy mã hoặc đăng nhập nếu bạn đã có tài khoản.
              </p>
              <Input
                id="register-code"
                name="code"
                label="Mã xác minh"
                autoComplete="one-time-code"
                inputMode="numeric"
                pattern="[0-9]{8}"
                maxLength={8}
                error={fields?.code}
                required
              />
              <div className="flex flex-wrap gap-2">
                <Button type="submit" disabled={action.busy}>
                  Xác nhận
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={resend}
                  disabled={action.busy}
                >
                  Gửi lại mã
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setVerifying(false)}
                  disabled={action.busy}
                >
                  Bắt đầu lại
                </Button>
              </div>
            </form>
          ) : (
            <form className="space-y-4" onSubmit={register}>
              <Input
                id="register-name"
                name="name"
                label="Họ và tên"
                autoComplete="name"
                maxLength={120}
                error={fields?.name}
                required
              />
              <Input
                id="register-email"
                name="email"
                label="Email"
                type="email"
                autoComplete="email"
                maxLength={254}
                error={fields?.email}
                required
              />
              <Input
                id="register-password"
                name="password"
                label="Mật khẩu"
                type="password"
                autoComplete="new-password"
                minLength={15}
                maxLength={72}
                error={fields?.password}
                required
              />
              <Button
                type="submit"
                disabled={action.busy || (executive && !inviteCode)}
              >
                Gửi mã xác minh
              </Button>
            </form>
          ))}
        <ActionMessage action={action} />
        {!verifying && capabilities.data?.googleSignUp && (
          <GoogleButton
            returnTo={returnTo}
            role={role}
            inviteCode={inviteCode}
          />
        )}
        {capabilities.data &&
          !capabilities.data.emailSignUp &&
          !capabilities.data.googleSignUp && (
            <p>Đăng ký tài khoản hiện chưa mở.</p>
          )}
        <ButtonLink variant="secondary" href={signIn} className="w-full">
          Về trang đăng nhập
        </ButtonLink>
      </div>
      </Card>
    </div>
  );
}

export function GoogleCompletion({ onSignIn }) {
  const exchange = React.useRef(null);
  const [failed, setFailed] = React.useState(false);
  React.useEffect(() => {
    exchange.current ??= request('/api/auth/google/session', {
      method: 'POST',
      body: {},
    });
    let active = true;
    exchange.current.then(
      (data) => {
        if (active) onSignIn(data);
      },
      () => {
        if (active) setFailed(true);
      },
    );
    return () => {
      active = false;
    };
  }, [onSignIn]);
  return failed ? (
    <div className="university-card mx-auto max-w-md space-y-4 p-6">
      <p role="alert" className="font-semibold text-red-700">
        Phiên xác thực Google đã hết hạn hoặc chưa hoàn tất.
      </p>
      <ButtonLink href="#/signin">Đăng nhập lại</ButtonLink>
    </div>
  ) : (
    <div className="university-card mx-auto max-w-md p-6">
      <p role="status" className="font-semibold text-slate-600">
        Đang hoàn tất đăng nhập…
      </p>
    </div>
  );
}
