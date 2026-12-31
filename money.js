/* The money rules. Amounts are whole yen. The two people are "a" and "b".
   amount = full cost, co = a company's part (coT 'direct': the company paid it, 'claim': you paid and claim it back), for = 'both' | 'a' | 'b', pct = a's percentage when it is split. */
const Money = {
  house: e => e.amount - (e.co || 0),                 // what the two of you actually paid
  charged: e => e.amount - (e.coT === 'claim' ? 0 : e.co || 0),   // what left the payer's card or wallet
  claim: e => e.type === 'spend' && e.coT === 'claim' ? e.co : 0,
  // Statement period an entry falls in, named after the month it closes. close = closing day, 31 = month end.
  period(date, close) { const ym = date.slice(0, 7); return +date.slice(8) > close ? Money.addMonth(ym, 1) : ym; },
  // Lines for one payment method: positive = charged, negative = money added (a Suica top-up).
  lines(entries, pm) {
    return entries.flatMap(e => e.type === 'spend' && e.pm === pm && Money.charged(e) ? [{ e, v: Money.charged(e), k: 'rec' }]
      : e.type === 'move' ? [...(e.pm === pm ? [{ e, v: e.amount, k: 'rec' }] : []), ...(e.to === pm ? [{ e, v: -e.amount, k: 'rec2' }] : [])] : []);
  },
  share(e) {                                          // whose spending it is
    const h = Money.house(e);
    const a = e.for === 'a' ? h : e.for === 'b' ? 0 : Math.round(h * e.pct / 100);
    return { a, b: h - a };
  },
  // Above zero: b owes a. Below zero: a owes b.
  balance(entries) {
    let n = 0;
    for (const e of entries) {
      if (e.type === 'pay') n += e.payer === 'a' ? e.amount : -e.amount;
      if (e.type === 'spend') n += e.payer === 'a' ? Money.share(e).b : -Money.share(e).a;
    }
    return n;
  },
  // Spending by category for one month. who = 'all' | 'a' | 'b'
  month(entries, ym, who) {
    const cats = {}; let total = 0, co = 0, cl = 0;
    for (const e of entries) {
      if (e.type !== 'spend' || e.date.slice(0, 7) !== ym) continue;
      const v = who === 'all' ? Money.house(e) : Money.share(e)[who];
      cats[e.cat] = (cats[e.cat] || 0) + v; total += v;
      if (who === 'all' || e.payer === who) { if (e.coT === 'claim') cl += e.co; else co += e.co || 0; }
    }
    return { cats, total, co, cl };
  },
  addMonth(ym, n) { const [y, m] = ym.split('-').map(Number), k = y * 12 + m - 1 + n; return Math.floor(k / 12) + '-' + String(k % 12 + 1).padStart(2, '0'); },
  // Monthly bills that are due but not entered yet. The id is fixed per bill and month, so two phones can't add it twice.
  due(bills, entries, today) {
    const have = new Set(entries.map(e => e.id)), out = [];
    for (const b of bills) {
      if (b.off) continue;
      for (let ym = b.start.slice(0, 7), i = 0; ym <= today.slice(0, 7) && i < 36; ym = Money.addMonth(ym, 1), i++) {
        const [y, m] = ym.split('-').map(Number), last = new Date(y, m, 0).getDate();
        const date = ym + '-' + String(Math.min(+b.start.slice(8), last)).padStart(2, '0'), id = b.id + '_' + ym;
        if (date > today || have.has(id)) continue;
        const { start, off, vary, ...rest } = b;
        out.push({ ...rest, id, type: 'spend', date, bill: b.id, check: !!vary });
      }
    }
    return out;
  }
};
if (typeof module !== 'undefined') module.exports = Money;
