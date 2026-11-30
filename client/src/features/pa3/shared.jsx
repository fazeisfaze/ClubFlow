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
        <p role="alert" className="mt-3 text-red-700">
          {action.error.message}
        </p>
      )}
      {action.message && (
        <p role="status" className="mt-3 font-semibold text-teal-800">
          {action.message}
        </p>
      )}
    </>
  );
}

export function Resource({ resource, children, missing }) {
  const { pathname, search } = useLocation();
  if (resource.loading) return <p role="status">Đang tải dữ liệu…</p>;
  if (resource.error?.status === 404 && missing) return <p>{missing}</p>;
  if (resource.error)
    return (
      <div className="space-y-3">
        <p role="alert">
          {resource.error.status === 401
            ? 'Phiên đăng nhập không còn hợp lệ.'
            : 'Chưa tải được dữ liệu.'}
        </p>
        <Button type="button" onClick={resource.retry}>
          Thử lại
        </Button>
        {resource.error.status === 401 && (
          <ButtonLink
            className="ml-2"
            href={`#/signin?${new URLSearchParams({ returnTo: pathname + search })}`}
          >
            Đăng nhập lại
          </ButtonLink>
        )}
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
