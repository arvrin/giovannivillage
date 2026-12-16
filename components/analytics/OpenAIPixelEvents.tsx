'use client';

import { useEffect, useRef } from 'react';
import { usePathname } from 'next/navigation';
import { measure } from '@/lib/openai-pixel';

const digits = (s: string) => s.replace(/\D/g, '');

/** Which conversion-intent event, if any, a link represents. */
function clickEventFor(href: string, ignoredPhone: string): string | null {
  if (href.startsWith('https://live.ipms247.com/')) return 'booking_click';
  if (href.startsWith('https://wa.me/')) return 'whatsapp_click';
  if (href.startsWith('tel:')) {
    return digits(href) === digits(ignoredPhone) ? null : 'phone_click';
  }
  return null;
}

/**
 * Sends page views (including client-side navigations) and booking, WhatsApp
 * and phone clicks to the ChatGPT Ads pixel. One document-level listener covers
 * every link on the site, so new CTAs are tracked without extra wiring.
 *
 * `ignoredPhone` is the HR line: job seekers aren't ad conversions.
 */
export default function OpenAIPixelEvents({ ignoredPhone }: { ignoredPhone: string }) {
  const pathname = usePathname() || '/';
  const isAdmin = /^\/admin(\/|$)/.test(pathname);
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (isAdmin || lastPath.current === pathname) return;
    lastPath.current = pathname;

    measure('page_viewed', {
      type: 'contents',
      contents: [{ id: pathname, content_type: 'page' }],
    });

    const detail = pathname.match(/^\/(room|venue)s\/([^/]+)$/);
    if (detail) {
      measure('contents_viewed', {
        type: 'contents',
        contents: [{ id: detail[2], content_type: detail[1] }],
      });
    }
  }, [pathname, isAdmin]);

  useEffect(() => {
    if (isAdmin) return;
    const onClick = (e: MouseEvent) => {
      const link = e.target instanceof Element ? e.target.closest('a[href]') : null;
      const name = link && clickEventFor(link.getAttribute('href') ?? '', ignoredPhone);
      if (!name) return;
      measure(
        'custom',
        { type: 'custom', contents: [{ id: pathname, content_type: 'page' }] },
        { custom_event_name: name },
      );
    };
    // Capture phase, so a component calling stopPropagation can't hide a click.
    document.addEventListener('click', onClick, true);
    return () => document.removeEventListener('click', onClick, true);
  }, [pathname, isAdmin, ignoredPhone]);

  return null;
}
