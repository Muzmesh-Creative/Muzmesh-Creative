// Replaces vercel.json's /studio rewrite + noindex header.
// Real files under /studio (JS, CSS, images) are served as-is; any other
// /studio/... path gets the Studio's index.html so its client router can run.
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    let res = await env.ASSETS.fetch(request);
    if (res.status === 404 && request.method === 'GET' && !/\.[a-z0-9]+$/i.test(url.pathname)) {
      res = await env.ASSETS.fetch(new Request(new URL('/studio', url), request));
    }
    res = new Response(res.body, res);
    res.headers.set('X-Robots-Tag', 'noindex');
    return res;
  },
};
