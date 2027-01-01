// Player counts through Vercel Web Analytics: no cookies, no names. Steps of the game are sent as page views,
// because custom events need a paid plan. They show up in the dashboard as /sakay/jaro/none, /abot/jaro/none/happy and so on.
// index.html loads the script first, so people who leave while the game loads are counted too.
export const hit = (...p) => { const path = '/' + p.join('/'); (window.HITS ??= []).push(path); window.va?.('pageview', { route: path, path }); };
