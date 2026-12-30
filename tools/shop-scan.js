/* Reads list prices from a Shopify shop. Run it in the browser console on any page of that shop.
   Returns one row per match: item, product, page, and each price with the first option that has it. */
globalThis.SCAN = async (country, only) => {
  const NO = /deskmat|desk mat|accessor|add-?on|artisan|extra|parts|replacement|sample|cable|carry|bag|wrist|feet|sticker|badge|service|tester|plate(?!d)|\bpcb\b(?!.*(mount|switch))|ready to use|bundle deal/i;
  const I = {
    'tiger80-lite': ['tiger lite', /tiger ?(80)? ?lite(?!.*(gaming|he\b))/i], 'kbd67-lite-r4': ['kbd67 lite', /kbd67 ?lite/i], agar: ['agar', /\bagar\b(?!.*(mini|micro))/i], 'agar-mini': ['agar mini', /agar mini(?!.*keycap)/i],
    'mmd-ar60-he': ['tina', /\btina\b/i], 'hiexa-v75': ['hiexa', /hiexa.*75|v75/i], 'hhkb-pro-2': ['hhkb professional', /hhkb pro.*2|professional ?2/i], 'corne-parallax': ['parallax', /parallax/i], neo65: ['neo65', /neo ?65(?!.*(cu\b|core|he\b|sonic))/i],
    zoom64: ['zoom64', /zoom ?64/i], katana60: ['katana60', /katana ?60/i], bakeneko65: ['bakeneko65', /bakeneko ?65(?!.*cnc)/i], 'polygon-7': ['polygon-7', /polygon.?7/i], 'ymdk-np21': ['np21', /np21|ymd-?21/i], 'akko-5075b': ['akko 5075b', /5075b/i],
    nv70: ['nv-70', /nv-?70/i], 'neo-ergo': ['neo ergo', /neo ?ergo/i], dolice: ['dolice', /dolice/i], krush65: ['krush65', /krush ?65/i], link65: ['link65', /link ?65/i], 'kbd8x-mkii': ['kbd8x mkii', /kbd8x mk ?(ii|2)\b/i], 'd60-lite': ['d60 lite', /d60 ?lite/i],
    'sw:Cloud': ['hmx cloud', /hmx.*cloud/i], 'sw:Obsidian L': ['obsidian long', /obsidian.*(long|\bl\b)/i], 'sw:Anubis': ['anubis', /anubis.*switch|durock.*anubis/i], 'sw:FFF': ['fff linear', /\bfff\b/i], 'sw:Vintage Citrus': ['vintage citrus', /vintage citrus/i], 'sw:T-Rex': ['t-rex switch', /t-?rex/i],
    'sw:Moksae': ['moksae', /moksae(?!.*silent)/i], 'sw:Eva': ['hmx eva', /hmx.*eva\b/i], 'sw:Rose': ['ktt rose', /ktt.*\brose\b/i], 'sw:Dusk Panda Blue': ['dusk panda', /dusk.*panda/i], 'sw:Glacier Panda': ['glacier panda', /glacier panda/i], 'sw:Type A': ['type a switch', /type a\b/i],
    'sw:Silent': ['ws silent', /(ws|wuque).*silent/i], 'sw:Holy Panda': ['glorious panda', /glorious.*panda/i], 'sw:Invyr Holy Panda': ['invyr', /invyr/i], 'sw:Herz': ['duhuk', /duhuk/i], 'sw:Raeds HE': ['raeds he', /raeds he/i], 'sw:Tangerine': ['tangerine switch', /tangerine(?!.*he\b).*switch/i],
    'sw:Cerulean': ['cerulean', /cerulean/i], 'sw:Ink Red': ['gateron ink red', /gateron.*ink/i], 'sw:Naevy': ['naevy', /naev(y|ies)(?!.*ec\b)/i], 'sw:Gateron X': ['gateron x', /gateron x (switch|linear|50|\d)/i], 'sw:Black Lotus': ['durock black lotus', /black lotus(?!.*he\b)/i], 'sw:Wild': ['ttc wild', /ttc wild/i],
    'sw:Irene': ['irene', /irene/i], 'sw:Oil King': ['oil king', /oil king(?!.*(v2|tactile|pink|silent))/i], 'sw:Black Jacket': ['black jacket', /black jacket/i], 'sw:Honey': ['hmx honey', /hmx.*honey/i], 'sw:Geon Black': ['geon black', /geon (raptor )?black(?!.*he\b)/i], 'sw:Blue Balloon': ['blue balloon', /blue balloon/i],
    'kc:GMK DOTS CYL R2': ['gmk dots', /dots.*r?2/i], 'kc:PBTFans Pyga': ['pbtfans pyga', /pyga/i], 'kc:PBTFans Spark Dark R2': ['pbtfans spark', /spark.*r2/i], 'kc:PBTFans Spark Light': ['spark light', /spark.*light(?!.*r2)/i], 'kc:GMK Laser': ['gmk laser', /\blaser\b/i], 'kc:GMK Analog Dreams': ['analog dreams', /analog dreams(?!.*r3)/i],
    'kc:Lelelab Hokkaido': ['hokkaido', /hokkaido/i], 'kc:PBTFans Vior': ['pbtfans vior', /\bvior\b/i], 'kc:PBTFans Soul Blossom': ['soul blossom', /soul blossom/i], 'kc:GMK Avanguardia': ['avanguardia', /avanguardia/i], 'kc:MW Asuka R2': ['mw asuka', /(mw|milkyway).*asuka/i], 'kc:MW Heresy': ['mw heresy', /(mw|milkyway).*heresy/i],
    'kc:GMK Modern Japanese Desko': ['modern japanese desko', /desko/i], 'kc:GMK Oblivion': ['gmk oblivion', /oblivion(?!.*mtnu)/i], 'kc:MW Alfheim': ['alfheim', /alfheim/i], 'kc:GMK Modern Dolch R2': ['modern dolch', /modern dolch.*r?2/i], 'kc:Deadline Doys Dat.1': ['deadline', /dat\.? ?1|doys/i], 'kc:nSA Cosmic Mocha': ['cosmic mocha', /mocha/i],
    'st:durock': ['durock v2 stabilizers', /durock.*(stab).*(v2|screw)|durock v2.*stab/i], 'st:tx': ['tx ap stabilizers', /tx.*ap.*stab/i], 'st:payson': ['payson', /payson/i], 'st:cherry-screw': ['cherry stabilizers', /cherry.*screw.*stab|cherry.*stab.*screw/i], 'st:cherry-clip': ['cherry clip stabilizers', /cherry.*clip.*stab|cherry.*stab.*clip/i]
  };
  const q = '?country=' + country, out = [location.host], sleep = t => new Promise(r => setTimeout(r, t));
  const json = async u => { for (let i = 0; i < 3; i++) { const r = await fetch(u); if (r.status === 429) { await sleep(1500 * (i + 1)); continue; } if (!r.ok) throw Error(r.status); return r.json(); } throw Error(429); };
  const jobs = Object.entries(I).filter(([k]) => !only || only.test(k)); let bad = 0;
  await Promise.all([...Array(6)].map(async () => { for (let j; (j = jobs.shift());) { const [id, [term, re]] = j; try {
    const a = (await json(`/search/suggest.json?q=${encodeURIComponent(term)}&resources[type]=product&resources[limit]=8&resources[options][unavailable_products]=show`)).resources.results.products.filter(p => re.test(p.title) && !NO.test(p.title)).slice(0, 4);
    for (const p of a) { const d = (await json(`/products/${p.handle}.json${q}`)).product, m = new Map(); d.variants.forEach(v => { const k = v.price + (+v.compare_at_price > +v.price ? ' was ' + v.compare_at_price : ''); if (!m.has(k)) m.set(k, v.title); });
      out.push([id, d.title.slice(0, 60), p.handle, [...m].slice(0, 7).map(([k, t]) => k + ' ' + t.slice(0, 48)).join(' / '), d.variants[0].price_currency || '', p.available ? '' : 'out'].join(' | ')); }
  } catch (e) { bad++; } } }));
  out.push('failed ' + bad); return out;
};
