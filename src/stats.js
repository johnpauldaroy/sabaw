// Player counts through Vercel Web Analytics: no cookies, no names. Steps of the game are sent as page views,
// because custom events need a paid plan. They show up in the dashboard as /sakay/jaro/none, /abot/jaro/happy and so on.
const on = /(^|\.)vercel\.app$/.test(location.hostname) || (!/^(localhost|127\.|\[|.*claude)/.test(location.hostname) && !location.port && location.protocol === 'https:');
if (on) { window.va ??= (...a) => { (window.vaq ??= []).push(a); }; const s = document.createElement('script'); s.dataset.extra = '1'; s.defer = true; s.src = '/_vercel/insights/script.js'; s.onerror = () => {}; document.head.append(s); }
export const hit = (...p) => { const path = '/' + p.join('/'); (window.HITS ??= []).push(path); if (on) window.va('pageview', { route: path, path }); };
