import { weddingConfig } from '../config';

export type ShareResult = 'shared' | 'copied' | 'cancelled' | 'failed';

export function getShareUrl(): string {
  if (weddingConfig.shareUrl) return weddingConfig.shareUrl;
  return `${window.location.origin}${window.location.pathname}`;
}

async function copyToClipboard(text: string): Promise<boolean> {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    /* fall through to the legacy path */
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.cssText = 'position:fixed;top:0;left:0;opacity:0;';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch {
    return false;
  }
}

/** Native share where available, clipboard otherwise. Never reports success it did not achieve. */
export async function shareInvitation(): Promise<ShareResult> {
  const url = getShareUrl();
  const data: ShareData = {
    title: weddingConfig.shareTitle,
    text: weddingConfig.shareText,
    url,
  };

  if (typeof navigator.share === 'function' && (!navigator.canShare || navigator.canShare(data))) {
    try {
      await navigator.share(data);
      return 'shared';
    } catch (err) {
      if (err instanceof DOMException && err.name === 'AbortError') return 'cancelled';
      /* otherwise fall back to copying */
    }
  }
  return (await copyToClipboard(url)) ? 'copied' : 'failed';
}
