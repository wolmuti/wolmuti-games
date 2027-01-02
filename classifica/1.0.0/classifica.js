// ---------- Classifica mondiale dei giochi Wolmuti (uguale in tutti i giochi, versione 1.0.0) ----------
// Nome e punti partono solo dopo che chi gioca è entrato; aprire il menu Score legge soltanto la classifica. Sul sito lo stesso giocatore vale per tutti i giochi.
// Ogni chiamata torna i dati oppure lancia un errore con .code: offline, who, nick_len, nick_chars, nick_bad, nick_taken, slow, score, db.
const Classifica = (() => {
  const KEY = 'wolmuti-player', BASE = (/(^|\.)wolmuti\.com$/.test(location.hostname) ? location.origin : 'https://wolmuti.com') + '/wp-json/wolmuti-classifica/v1/';
  let me = null;
  const valid = o => o && /^[0-9A-Z]{20}$/.test(o.code) && typeof o.nick === 'string' && o.nick.length <= 40 ? { code: o.code, nick: o.nick } : null;
  const load = () => { try { me = valid(JSON.parse(localStorage.getItem(KEY))); } catch (e) { /* si resta con quello in memoria */ } return me; };
  const keep = o => { me = o; try { o ? localStorage.setItem(KEY, JSON.stringify(o)) : localStorage.removeItem(KEY); } catch (e) { /* vale per questa partita */ } };
  const fail = code => Object.assign(new Error(code), { code });
  async function call(what, data) {
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 8000); let r, o;
    try { r = await fetch((window.WOLMUTI_CLASSIFICA || BASE) + what, { method: 'POST', body: new URLSearchParams(data), credentials: 'omit', referrerPolicy: 'no-referrer', signal: stop.signal }); o = await r.json(); } catch (e) { throw fail('offline'); } finally { clearTimeout(t); }
    if (r.ok) return o;
    if (o.code === 'who' && data.code && me && me.code === data.code) keep(null); // cancellato altrove: si può rientrare
    throw fail(/^(who|nick_\w+|slow|score|db)$/.test(o.code) ? o.code : 'offline');
  }
  const mine = d => { if (!load()) throw fail('who'); return { ...d, code: me.code }; };
  const named = o => { if (me && o && typeof o.nick === 'string' && o.nick !== me.nick) keep({ code: me.code, nick: o.nick }); return o; }; // nome cambiato su un altro dispositivo
  load();
  return {
    get me() { return me; },
    async join(nick = '') { const o = valid(await call('join', { nick })); if (!o) throw fail('offline'); keep(o); return me; }, // senza nome: guest unico
    async rename(nick) { const o = await call('name', mine({ nick })); keep({ code: me.code, nick: o.nick }); return me; },
    send: async (game, score, level) => named(await call('score', mine({ game, score, level }))), // { nick, score, rank, total, was, next: { nick, score } | null }
    board: async game => { const o = await call('board', load() ? mine({ game }) : { game }); named(o.me); return o; }, // { top: [{ rank, nick, score, me }], me }
    async leave() { await call('leave', mine({})); keep(null); },
    // Il codice giocatore porta lo stesso nome su un altro dispositivo.
    get pass() { return me ? me.code.match(/.{5}/g).join('-') : ''; },
    async enter(text, game) { const code = text.toUpperCase().replace(/[^0-9A-Z]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1'); const o = code.length === 20 ? await call('board', { game, code }) : null; if (!o || !o.me) throw fail('who'); keep({ code, nick: o.me.nick }); return me; }
  };
})();
