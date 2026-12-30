import axios, { AxiosInstance } from 'axios';
import { I18nError, apiRefusal } from "common-frontend/core";

// Always the page's own origin: the session is a cookie, and a cookie does not
// ride a cross-origin request. In dev the Vite server proxies the backend
// (vite.config.ts) the way nginx does in the docker stack.
function apiAxiosInstance(timeoutMs = 10000): AxiosInstance {
  return axios.create({
    baseURL: '/',
    timeout: timeoutMs,
  });
}

/**
 * Sends a request and answers its data, or throws an `I18nError` saying why it
 * failed: the server's code when it refused, otherwise what the browser saw.
 * A failure with no code is an unexpected error to the user, and its details
 * go to the console.
 */
export async function request<T>(
  send: (api: AxiosInstance) => Promise<{ data: T }>,
  { timeoutMs, timedOutKey = 'error.timedOut' }: { timeoutMs?: number, timedOutKey?: string } = {},
): Promise<T> {
  try {
    return (await send(apiAxiosInstance(timeoutMs))).data;
  } catch (e: unknown) {
    if (!axios.isAxiosError(e)) {
      throw e;
    }
    const refusal = apiRefusal(e.response?.data, e);
    if (refusal) {
      throw refusal;
    }
    // t('error.fileTooLarge'), t('error.timedOut'), t('error.noConnection')
    if (e.response?.status === 413) {
      throw new I18nError('error.fileTooLarge', { cause: e });
    }
    if (e.code === 'ECONNABORTED') {
      throw new I18nError(timedOutKey, { cause: e });
    }
    if (e.response === undefined) {
      throw new I18nError('error.noConnection', { cause: e });
    }
    console.error(e.message, e.response.data);
    throw new I18nError('error.unexpected', { cause: e });
  }
}
