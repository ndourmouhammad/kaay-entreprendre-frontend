import { environment } from '../../../environments/environment';

export const BACKEND_BASE_URL = environment.backendBaseUrl;

export function toBackendFileUrl(path: string | null | undefined, fallback = ''): string {
  if (!path) return fallback;

  if (
    path.startsWith('http://') ||
    path.startsWith('https://') ||
    path.startsWith('data:')
  ) {
    return path;
  }

  return path.startsWith('/') ? `${BACKEND_BASE_URL}${path}` : `${BACKEND_BASE_URL}/${path}`;
}
