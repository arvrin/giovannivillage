import { OPENAI_PIXEL_ID } from '@/lib/openai-pixel';

/**
 * ChatGPT Ads pixel loader. Rendered inline in <head> so the ad click id
 * (`oppref` in the landing URL) is captured before anything else can drop it;
 * the SDK itself downloads async.
 *
 * Runs only on the live domain, so localhost and Vercel previews don't pollute
 * ad reporting. Set NEXT_PUBLIC_OPENAI_PIXEL_TEST=1 to run it elsewhere.
 * Never runs on /admin: those pages show guests' contact details, which the
 * pixel's automatic advanced matching could pick up.
 *
 * Append ?pixel_debug=1 to a live URL for SDK logs in the browser console.
 */
const testMode = process.env.NEXT_PUBLIC_OPENAI_PIXEL_TEST === '1';

const script = `(function(w,d,s,u){
if(!${testMode}&&!/^(www\\.)?giovannivillage\\.com$/.test(location.hostname))return;
if(/^\\/admin(\\/|$)/.test(location.pathname))return;
if(w.oaiq)return;
var q=function(){q.q.push(arguments)};q.q=[];w.oaiq=q;
var j=d.createElement(s);j.async=1;j.src=u;
var f=d.getElementsByTagName(s)[0];f.parentNode.insertBefore(j,f);
q("init",{pixelId:"${OPENAI_PIXEL_ID}",debug:${testMode}||/[?&]pixel_debug=1/.test(location.search)});
})(window,document,"script","https://bzrcdn.openai.com/sdk/oaiq.min.js");`;

export default function OpenAIPixel() {
  return <script dangerouslySetInnerHTML={{ __html: script }} />;
}
