/**
 * ChatGPT Ads measurement pixel — shared config and event helpers.
 * Docs: https://developers.openai.com/ads/measurement-pixel
 */

/** Public identifier from Ads Manager → Conversions. Not a secret. */
export const OPENAI_PIXEL_ID = '8v5PwCdHijk3F9N28hp3rW';

type Content = { id?: string; name?: string; content_type?: string };
type EventData =
  | { type: 'contents'; contents?: Content[] }
  | { type: 'customer_action' }
  | { type: 'custom'; contents?: Content[] };
type EventOptions = { event_id?: string; custom_event_name?: string };

declare global {
  interface Window {
    oaiq?: (
      command: 'measure',
      event: string,
      data: EventData,
      options?: EventOptions,
    ) => void;
  }
}

/** No-op wherever the pixel isn't loaded (admin, localhost, previews). */
export function measure(event: string, data: EventData, options?: EventOptions) {
  if (typeof window === 'undefined' || !window.oaiq) return;
  if (options) window.oaiq('measure', event, data, options);
  else window.oaiq('measure', event, data);
}

/** A genuine enquiry was saved. The lead id doubles as the dedupe key. */
export function measureLead(leadId: string) {
  measure('lead_created', { type: 'customer_action' }, { event_id: leadId });
}
