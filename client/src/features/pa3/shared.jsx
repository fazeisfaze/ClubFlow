import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import {
  Button,
  ButtonLink,
  Field,
  inputClass,
} from '../../components/Shared.jsx';
import { request } from '../../lib/api/request.mjs';

export const resourceId = encodeURIComponent;

export function useResource(path, token) {
  const [attempt, setAttempt] = useState(0);
  const [entry, setEntry] = useState(null);
  useEffect(() => {
    if (!path) return;
    const controller = new AbortController();
    const put = (value) => {
      if (!controller.signal.aborted)
        setEntry({ path, token, attempt, ...value });
    };
    request(path, { token, signal: controller.signal }).then(
      (data) => put({ data }),
      (error) => put({ error }),
    );
    return () => controller.abort();
  }, [path, token, attempt]);

  const current =
    entry?.path === path && entry.token === token && entry.attempt === attempt;
  return {
    ...(current ? entry : { loading: true }),
    retry: () => setAttempt((value) => value + 1),
  };
}

export function useAction() {
  const active = useRef(false);
  const [state, setState] = useState({});
  async function run(action, message) {
    if (active.current) return;
    active.current = true;
    setState({ busy: true });
    try {
      await action();
      setState({ message });
    } catch (error) {
      setState({ error });
    } finally {
      active.current = false;
    }
  }
  return { ...state, run };
}

export function ActionMessage({ action }) {
  return (
    <>
      {action.error && (
        <div
          role="alert"
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm font-semibold text-red-700"
        >
          <svg
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <circle cx="12" cy="12" r="10" />
            <path d="M12 8v4m0 4h.01" />
          </svg>
          <span>{action.error.message}</span>
        </div>
      )}
      {action.message && (
        <div
          role="status"
          className="mt-3 flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-sm font-semibold text-teal-800"
        >
          <svg
            aria-hidden="true"
            className="mt-0.5 h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M20 6 9 17l-5-5" />
          </svg>
          <span>{action.message}</span>
        </div>
      )}
    </>
  );
}

export function Resource({ resource, children, missing }) {
  const { pathname, search } = useLocation();
  if (resource.loading)
    return (
      <div role="status" className="space-y-4">
        <p className="text-sm font-semibold text-slate-600">
          Đang tải dữ liệu…
        </p>
        <div aria-hidden="true" className="grid gap-4 md:grid-cols-2">
          <div className="university-card space-y-3 p-5">
            <div className="skeleton-bar h-5 w-1/3" />
            <div className="skeleton-bar h-4 w-5/6" />
            <div className="skeleton-bar h-4 w-2/3" />
          </div>
          <div className="university-card space-y-3 p-5">
            <div className="skeleton-bar h-5 w-2/5" />
            <div className="skeleton-bar h-4 w-4/5" />
            <div className="skeleton-bar h-4 w-1/2" />
          </div>
        </div>
      </div>
    );
  if (resource.error?.status === 404 && missing)
    return (
      <div className="university-card flex items-center gap-3 p-5 text-slate-600">
        <svg
          aria-hidden="true"
          className="h-5 w-5 shrink-0 text-slate-400"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="M12 16v-4m0-4h.01" />
        </svg>
        <p>{missing}</p>
      </div>
    );
  if (resource.error)
    return (
      <div className="university-card max-w-xl space-y-4 p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-red-50 text-red-700"
          >
            <svg
              className="h-5 w-5"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="M12 8v4m0 4h.01" />
            </svg>
          </span>
          <div className="min-w-0">
            <p role="alert" className="font-bold text-red-700">
              {resource.error.status === 401
                ? 'Phiên đăng nhập không còn hợp lệ.'
                : 'Chưa tải được dữ liệu.'}
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Vui lòng thử tải lại hoặc đăng nhập lại nếu phiên đã hết hạn.
            </p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <Button type="button" onClick={resource.retry}>
            Thử lại
          </Button>
          {resource.error.status === 401 && (
            <ButtonLink
              variant="secondary"
              href={`#/signin?${new URLSearchParams({ returnTo: pathname + search })}`}
            >
              Đăng nhập lại
            </ButtonLink>
          )}
        </div>
      </div>
    );
  return children(resource.data);
}

export function Input({ id, label, error, ...props }) {
  return (
    <Field id={id} label={label} error={error}>
      <input id={id} className={inputClass} {...props} />
    </Field>
  );
}

export function Select({ id, label, error, children, ...props }) {
  return (
    <Field id={id} label={label} error={error}>
      <select id={id} className={inputClass} {...props}>
        {children}
      </select>
    </Field>
  );
}

export function saveDownload(blob, name) {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = name;
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
