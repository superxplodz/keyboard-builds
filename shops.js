/* What shops around the world asked for each board and part. Not what was paid.
   PLACES  shop: [name, country, site, currency, note]
   SHOPS   a board's id, or a part's id (sw:, kc:, st: and its key in data.js). One line per price:
           [shop, page, price, what it buys, options]
           options: same (the setup on this site), gb (group buy), sale (the lower price on the day it was checked), n (how many switches), url (when the page is not a product page) */
const CHECKED = '30 December 2026';
const PLACES = {
  divinikey: ['Divinikey', 'US', 'divinikey.com', 'USD'], mk: ['MechanicalKeyboards', 'US', 'mechanicalkeyboards.com', 'USD'], ck: ['CannonKeys', 'US', 'cannonkeys.com', 'USD'], nk: ['NovelKeys', 'US', 'novelkeys.com', 'USD'],
  kfa: ['KeebsForAll', 'US', 'keebsforall.com', 'USD'], milk: ['Milktooth', 'US', 'milktooth.com', 'USD'], kbdfans: ['KBDfans', 'China', 'kbdfans.com', 'USD'], uni: ['Unikeys', 'Canada', 'unikeyboards.com', 'USD'],
  hero: ['Deskhero', 'Canada', 'www.deskhero.ca', 'CAD'], proto: ['ProtoTypist', 'UK', 'prototypist.net', 'GBP', 'before tax'], mods: ['MechMods', 'UK', 'www.mechmods.co.uk', 'GBP'], clack: ['Daily Clack', 'Australia', 'dailyclack.com', 'AUD'],
  sk: ['SwitchKeys', 'Australia', 'www.switchkeys.com.au', 'AUD'], ilumkb: ['iLumKB', 'Singapore', 'ilumkb.com', 'SGD'], panth: ['Pantheon Keys', 'Singapore', 'pantheonkeys.com', 'SGD'], ktechs: ['ktechs', 'Singapore', 'ktechs.store', 'SGD'],
  geon: ['GeonWorks', 'South Korea', 'geon.works', 'USD'], swag: ['Swagkeys', 'South Korea', 'swagkeys.com', 'USD'], klc: ['KLC Playground', 'South Korea', 'klc-playground.com', 'USD'], yusha: ['Yushakobo', 'Japan', '', 'JPY'],
  mark: ['KeebsMark', 'Indonesia', '', 'IDR'], sea: ['SeaNatypes', 'Indonesia', '', 'IDR'], ymdk: ['YMDK', 'China', 'ymdkey.com', 'USD']
};
const SHOPS = {
  'tiger80-lite': [['divinikey', 'kbdfans-tiger-lite-tkl-keyboard-kit', 119, 'Kit, any colour', { same: 1 }], ['mk', 'kbdfans-tiger-lite-transparent-green-diy-keyboard-kit', 129, 'Kit, transparent green'], ['ktechs', 'kbdfans-tiger80-lite', 195, 'Kit']],
  'kbd67-lite-r4': [['divinikey', 'kbdfans-kbd67-lite-mechanical-keyboard-diy-kit', 118.95, 'Plastic kit in black, wired'], ['ktechs', 'kbd-lite-r4', 179, 'Plastic kit in black']],
  agar: [['kbdfans', 'agar', 125, 'Hot-swap PCB, aluminium plate', { same: 1 }], ['kbdfans', 'agar', 115, 'Solder PCB, aluminium or polycarbonate plate'], ['kbdfans', 'agar', 135, 'Wireless PCB'], ['divinikey', 'kbdfans-agar-keyboard', 145, 'Hot-swap PCB, polycarbonate plate'], ['mk', 'kbdfans-agar-barebones-hotswap-diy-keyboard-kit', 155, 'Black, hot-swap PCB, aluminium plate'], ['ktechs', 'agar-keyboard', 175, 'Black, hot-swap PCB']],
  'agar-mini': [['yusha', '', 22000, 'Where this one came from', { same: 1 }], ['kbdfans', 'agar-mini-keyboard-case', 119.5, 'Case US$68, polycarbonate plate US$16.50 and wired PCB US$35, bought apart'], ['divinikey', 'kbdfans-agar-mini-keyboard', 145, 'Full kit with stabs, foam, wired PCB and polycarbonate plate'], ['kbdfans', 'agar-mini-keyboard-case', 170, 'Brass case only'], ['ktechs', 'agar_mini', 90, 'Case only']],
  neo65: [['kfa', 'neo65-keyboard-by-qwertykeys', 141, 'Wireless PCB, mirror Dusk weight', { same: 1 }], ['kfa', 'neo65-keyboard-by-qwertykeys', 129, 'Purple, wireless PCB, brass weight'], ['proto', 'in-stock-neo65-keyboard-kit-1', 122.5, 'Purple, wireless PCB, mirror Dusk weight, POM plate', { same: 1 }], ['divinikey', 'qwertykeys-neo65-case-and-weight', 99.99, 'Black, wireless PCB, brass weight'], ['ktechs', 'neo65-barebones-kit', 207, 'White, mirror gold weight'], ['sk', 'neo65-keyboard-kit-in-stock', 249.99, 'Purple, wired PCB, mirror black weight']],
  zoom64: [['ck', 'zoom64-case-kit', 149, 'Case for a 60% PCB, Midnight Ink Glow', { same: 1 }], ['ck', 'zoom64-case-kit', 129, 'Case for a 60% PCB, plain colours'], ['proto', 'group-buy-zoom64-case-kit', 90, 'Case for a 60% PCB, plain colours', { gb: 1 }], ['ck', 'zoom64', 189, 'With its own wireless PCB, Midnight Ink Glow'], ['ck', 'zoom64', 159, 'With its own wireless PCB, plain colours'], ['ilumkb', 'in-stock-zoom64-keyboard-kit', 209, 'With its own PCB, FR4 plate'], ['hero', 'zoom64-keyboard-barebones-kit', 287, 'With its own PCB, plain colours']],
  bakeneko65: [['ck', 'bakeneko65', 149.99, 'Kit', { same: 1 }]],
  'polygon-7': [['mark', '', 2650000, 'Kit with 3 plates and a 1.6 mm wireless PCB', { same: 1, url: 'https://www.tokopedia.com/keebsmark/daring-run-polygon-7-65-layout-mechanical-keyboard-1731440055957030246' }], ['panth', 'daring-run-polygon-7-barebone-keyboard-kit', 196.5, 'White, 1.6 mm wireless PCB', { same: 1 }], ['panth', 'gb-daring-run-polygon-7-barebone-keyboard-kit', 185.9, 'White, 1.2 mm wireless PCB', { gb: 1 }]],
  'ymdk-np21': [['ymdk', '', 37.99, 'The newer V2, base kit', { url: 'https://ymdkey.com' }]],
  'akko-5075b': [['mk', 'akko-5075b-plus-keyboard', 85.99, 'Dracula Castle, Creamy Yellow Pro switches', { same: 1 }], ['mk', 'akko-5075b-plus-keyboard', 95.99, 'Dracula Castle, Silver Pro switches']],
  nv70: [['proto', 'group-buy-gdk-lab-nv-70-keyboard-kit', 113.33, 'Kit with a plate and PCB of your choice', { gb: 1, same: 1 }], ['geon', '', 105, 'The cheapest kit, no longer listed', { gb: 1 }], ['ktechs', 'nv70', 268, 'Silver, black machined weight']],
  'neo-ergo': [['kfa', 'neo-ergo', 203, 'Black, wireless PCB, cherry wood wrist rest', { same: 1 }], ['mk', 'neo-ergo-aluminum-barebones-65-alice-diy-keyboard-kit', 179, 'Black'], ['hero', 'neo-ergo-keyboard', 290, 'Black, copper weight, wireless PCB'], ['hero', 'neo-ergo-keyboard', 305, 'Black, mirror silver weight, wireless PCB']],
  dolice: [['klc', 'dolice', 620, 'Full kit, sold by raffle', { gb: 1, same: 1 }]],
  krush65: [['proto', 'group-buy-krush65-keyboard-kit', 110, 'Kit with PCB, plate and daughterboard', { gb: 1, same: 1 }], ['proto', 'in-stock-krush65-keyboard-kit', 126.67, 'Cream or lilac, hot-swap PCB', { same: 1 }], ['proto', 'in-stock-krush65-keyboard-kit', 140, 'Copper or brass weight'], ['geon', '', 105, 'No PCB, no longer listed', { gb: 1 }], ['geon', '', 115, 'No PCB, in stock, no longer listed'], ['ktechs', 'krush65-keyboard-kit-instock', 206, 'Silver, factory seconds']],
  link65: [['proto', 'group-buy-link65-keyboard-kit', 305, 'Case and weight £231.67, hot-swap PCB £55 and plate £18.33', { gb: 1, same: 1 }], ['proto', 'in-stock-link65-keyboard-kit', 341.65, 'Kit with PCB and plate, in stock', { same: 1 }], ['proto', 'in-stock-link65-keyboard-kit', 333.33, 'Some colours, in stock']],
  'cendrawasih-alice': [['sea', '', 1480000, 'Case, polished steel weight, POM plate and bag. No PCB', { same: 1, url: 'https://www.tokopedia.com/seanatypes/cenderawasih-group-buy-ss-polish-b-009eb' }]],
  'd60-lite': [['clack', 'd60lite-x-gmk-pharaoh-keyboard-kit', 196, 'Pharaoh edition'], ['hero', 'gmk-pharaoh-d60lite-keyboard-kit-extras', 179.99, 'Pharaoh edition'], ['proto', 'in-stock-epbt-6085-d60lite-keyboard-kit', 100.83, '6085 edition'], ['proto', 'group-buy-gmk-terror-d60-lite-keyboard', 87.5, 'Terror edition', { gb: 1 }]],

  'sw:Cloud': [['mk', 'hmx-cloud-linear-pcb-mount', .35, '', { n: 1, sale: .28 }]],
  'sw:Obsidian L': [['divinikey', '43-studio-obsidian-long-linear-switches', 11.7, '', { n: 18, sale: 3.6 }]],
  'sw:Anubis': [['ck', 'anubis-switch', 23.4, '', { n: 36 }], ['proto', 'in-stock-anubis-switches', 5.42, '', { n: 10 }], ['clack', 'anubis-switches-by-mechs-on-deck', 8.99, 'A pack']],
  'sw:FFF': [['ilumkb', 'pre-order-fff-switch', 6.9, 'A pack', { sale: 3.45 }], ['clack', 'fff-ffff-switches', 9.6, 'A pack', { sale: 7.49 }]],
  'sw:Vintage Citrus': [['mk', 'hmx-vintage-citrus-48g-linear-pcb-mount', .35, '', { n: 1, sale: .28 }], ['ktechs', 'hmx-vintage-citrus-linear-switch', 36.45, '', { n: 81 }]],
  'sw:T-Rex': [['uni', 'hmx-t-rex-linear-switch-factory-lubed-10pcs', 2, '', { n: 10, sale: 1.7 }]],
  'sw:Moksae': [['milk', 'moksae', 3.5, '', { n: 10 }]],
  'sw:Eva': [['divinikey', 'hmx-eva-linear-switches', 6.3, '', { n: 18 }], ['mk', 'hmx-eva-42g-linear-pcb-mount-switch', .4, '', { n: 1 }]],
  'sw:Rose': [['uni', 'ktt-rose-switch-factory-lubed-edition-10pcs', 2.4, '', { n: 10 }], ['kfa', 'ktt-rose-linear-switches', .27, '', { n: 1 }], ['mk', 'ktt-rose-45g-linear-pcb-mount-switch', .29, '', { n: 1, sale: .21 }], ['milk', 'rose', 3.01, '', { n: 10 }], ['hero', 'ktt-rose-linear-switch', 4.5, '', { n: 10 }]],
  'sw:Dusk Panda Blue': [['clack', 'dusk-panda-switches', 7.29, '', { n: 10 }]],
  'sw:Glacier Panda': [['clack', 'pom-glacier-panda-switches', 10.4, 'A pack']],
  'sw:Type A': [['milk', 'type-a', 4.7, '', { n: 10 }]],
  'sw:Silent': [['milk', 'ws-silent-tactile', 4.2, '', { n: 10 }], ['divinikey', 'wuque-ws-silent-tactile-switches', 7.56, '', { n: 18 }], ['kfa', 'wuque-ws-silent-tactile-switches', .42, '', { n: 1 }]],
  'sw:Holy Panda': [['divinikey', 'glorious-panda-tactile-switches', 24.99, 'Unlubed', { n: 36 }], ['divinikey', 'glorious-panda-tactile-switches', 34.99, 'Lubed', { n: 36 }], ['mk', 'glorious-pc-glorious-panda-67g-tactile-unlubed-mechanical-switches-36-pack', 29.95, 'Unlubed', { n: 36, sale: 22 }]],
  'sw:Invyr Holy Panda': [['milk', 'holy-panda', 12, '', { n: 10, sale: 7.17 }]],
  'sw:Raeds HE': [['proto', 'in-stock-raeds-he-switches-35-pack', 16.67, '', { n: 35 }], ['divinikey', 'aeboards-raeds-he-switches', 11.7, '', { n: 18 }], ['mk', 'aeboards-raeds-he-switch-35-pack', 22.75, '', { n: 35 }], ['ck', 'raeds-he-switches', 22.75, '', { n: 35 }], ['panth', 'raeds-he-switches', 32, '', { n: 35 }]],
  'sw:Tangerine': [['divinikey', 'c-equalz-x-tkc-tangerine-linear-switches', 11.7, '', { n: 18 }], ['proto', 'in-stock-c-equalz-tangerine-switches', 4.58, '67 g', { n: 10 }], ['sk', 'tangerines', 9.5, '62 g', { n: 10 }], ['ilumkb', 'c3-tangerine-switch', 9, 'A pack']],
  'sw:Cerulean': [['ck', 'durock-cerulean-switch', 23.4, '', { n: 36, sale: 17.55 }], ['proto', 'in-stock-cerulean-switch', 4.58, '', { n: 10 }], ['ilumkb', 'cerulean-switch-by-durock', 9, 'A pack', { sale: 4.5 }], ['clack', 'cerulean-switches', 8, 'A pack', { sale: 3.89 }]],
  'sw:Ink Red': [['mk', 'gateron-ink-red-v2-45g-linear-pcb-mount', 1.2, 'V2', { n: 1, sale: .58 }], ['kfa', 'gateron-red-ink-v2-switches', .75, 'V2', { n: 1 }]],
  'sw:Naevy': [['divinikey', 'aeboards-naevy-tactile-switches', 8.1, 'Round 2.1', { n: 18 }], ['ck', 'aeboards-naevy-tactile-switch-r2', 18, 'Round 2', { n: 40 }], ['ck', 'aeboards-naevy-switch-r1_5', 22.75, 'Round 1.5', { n: 35, sale: 11.49 }]],
  'sw:Gateron X': [['mk', 'gateron-x-50g-linear-pcb-mount-switch', .35, '', { n: 1, sale: .24 }], ['ck', 'gateron-x-switch', 17.64, 'Not lubed', { n: 36 }], ['proto', 'in-stock-gateron-x-linear-switch', 4.17, 'Lubed', { n: 10 }], ['ilumkb', 'gateron-x-linear-lubed-switches', 7.2, 'A pack, lubed'], ['clack', 'gateron-x-switches', 7.99, 'A pack']],
  'sw:Black Lotus': [['divinikey', 'durock-black-lotus-linear-switches', 8.1, '', { n: 18 }], ['kfa', 'durock-black-lotus-linear-switches', .56, '', { n: 1 }], ['mk', 'durock-black-lotus-55g-linear-pcb-mount', .7, '', { n: 1, sale: .42 }], ['ilumkb', 'instock-durock-black-lotus-linear-switches', 8, 'A pack']],
  'sw:Wild': [['ilumkb', 'ttc-wild-switches', 9.5, '', { n: 10, sale: 4.75 }], ['clack', 'ttc-wild-switches', 9.3, 'A pack', { sale: 4 }]],
  'sw:Irene': [['proto', 'in-stock-irene-switches-10-pack', 4.42, '', { n: 10 }], ['ilumkb', 'irene-switches', 12, 'A pack']],
  'sw:Oil King': [['proto', 'in-stock-gateron-oil-king-switches-10-pack', 4.16, '', { n: 10 }], ['ilumkb', 'gateron-oil-king-linear-switches', 7.8, '', { n: 10 }], ['divinikey', 'gateron-oil-king-linear-switches', 11.7, '', { n: 18 }], ['mk', 'gateron-oil-king-55g-linear-pcb-mount', .65, '', { n: 1 }], ['kfa', 'gateron-oil-king-linear-switches', .65, '', { n: 1 }], ['milk', 'oil-king', 6.5, '', { n: 10 }], ['hero', 'gateron-oil-king-linear-switch', 9, '', { n: 10 }], ['sk', 'gateron-oil-king-switches', 9.9, '', { n: 10 }]],
  'sw:Geon Black': [['divinikey', 'geon-black-linear-switches', 9.25, '', { n: 18 }], ['proto', 'in-stock-geon-black-linear-switches-35-pack', 14.17, '', { n: 35 }]],

  'kc:GMK DOTS CYL R2': [['nk', 'gmk-cyl-dots-r2-keycaps', 135, 'Light base', { same: 1, sale: 70 }], ['clack', 'gmk-dots-r2', 250, 'Light base', { same: 1 }], ['proto', 'group-buy-gmk-dots-r2', 95, 'Dark base', { gb: 1 }], ['proto', 'in-stock-gmk-dots-r2', 120, 'Dark base', { sale: 60 }], ['hero', 'gmk-dots-2-keycaps-extras', 220, 'Dark base', { sale: 164.99 }]],
  'kc:PBTFans Pyga': [['kbdfans', 'pbtfans-pyga', 99, 'Base, round 2'], ['proto', 'in-stock-pbtfans-pyga-keycaps', 82.5, 'Base'], ['ktechs', 'pbtfans-pyga-keycap-set', 140, 'Base']],
  'kc:PBTFans Spark Dark R2': [['mods', 'pbtfans-spark-keycaps-r2-1', 75, 'Base']],
  'kc:PBTFans Spark Light': [['divinikey', 'pbtfans-spark-light-keycap-set-doubleshot-pbt', 78, 'Base'], ['proto', 'in-stock-pbtfans-spark-light', 62.5, 'Base']],
  'kc:GMK Analog Dreams': [['proto', 'group-buy-gmk-analog-dreams-2', 88.33, 'Base, round 2', { gb: 1 }], ['proto', 'in-stock-gmk-analog-dreams-2', 107.5, 'Base, round 2'], ['nk', 'gmk-analog-dreams-r2', 135, 'Base, round 2'], ['clack', 'gmk-analog-dreams-2', 250, 'Base, round 2']],
  'kc:Lelelab Hokkaido': [['divinikey', 'lelelab-hokkaido-white-keycaps', 45, 'Base'], ['swag', 'lelelab-hokkaido-white-keycap', 39.99, 'Base'], ['panth', 'lelelab-hokkaido-white-abs-uv-keycap-set', 54, 'Base']],
  'kc:PBTFans Vior': [['divinikey', 'pbtfans-vior-keycap-set-doubleshot-abs', 75, 'Base'], ['proto', 'pre-order-pbtfans-vior', 62.5, 'Base, pre-order'], ['proto', 'in-stock-pbtfans-vior', 71.67, 'Base, in stock'], ['ktechs', 'pbtfans-vior-keycap-set', 120, 'Base']],
  'kc:PBTFans Soul Blossom': [['kbdfans', 'pbtfans-soul-blossom', 75, 'Base'], ['divinikey', 'pbtfans-soul-blossom-keycap-set-doubleshot-abs', 77.5, 'Base'], ['mods', 'pbtfans-soul-blossom', 75, 'Base', { sale: 65 }]],
  'kc:GMK Avanguardia': [['hero', 'gmk-avanguardia-extras', 209, 'Base'], ['sk', 'gmk-avanguardia', 239.99, 'Base', { gb: 1 }]],
  'kc:MW Heresy': [['nk', 'mw-heresy', 70, 'Base']],
  'kc:GMK Modern Japanese Desko': [['proto', 'group-buy-gmk-modern-japanese-desko', 97.5, 'Base', { gb: 1 }], ['proto', 'in-stock-gmk-modern-japanese-desko-keyset', 112.5, 'Base, in stock'], ['sk', 'gmk-modern-japanese-desko', 229.99, 'Base', { gb: 1 }]],
  'kc:GMK Oblivion': [['proto', 'group-buy-gmk-oblivion-v3-1', 85.83, 'Base, V3.1', { gb: 1 }], ['proto', 'in-stock-gmk-oblivion-v3-1', 115.83, 'Base, V3.1, in stock'], ['nk', 'gmk-cyl-oblivion-v3-1-keycaps', 135, 'Base, V3.1'], ['hero', 'gmk-oblivion-v3-1-keycaps', 214, 'Base, V3.1', { sale: 192.99 }], ['clack', 'gmk-oblivion-v3-1', 220, 'Base, V3.1']],
  'kc:MW Alfheim': [['proto', 'group-buy-mw-alfheim', 68.33, 'Base', { gb: 1 }], ['proto', 'in-stock-mw-alfheim-keyset', 78.33, 'Base, in stock'], ['clack', 'mw-alfheim', 119, 'Base']],
  'kc:GMK Modern Dolch R2': [['clack', 'gmk-modern-dolch', 259, 'Standard kit, round 2']],

  'st:durock': [['kfa', 'durock-v2-screw-in-stabilizers', 21, 'Set with a 6.25u spacebar'], ['ilumkb', 'durock-stabilizers-v2', 19.9, 'Set', {}], ['mods', 'durock-screw-in-stabilisers-v2', 17.5, 'Set with both spacebar sizes'], ['clack', 'durock-v2-screw-in-stabilisers', 21.99, 'Set with a 6.25u spacebar'], ['mk', 'durock-stabilizers-v2-pcb-mount-screw-in-tkl-kit', 29, 'TKL set, smoky', { sale: 23.2 }]],
  'st:tx': [['divinikey', 'tx-ap-screw-in-stabilizers', 18, 'TKL set'], ['geon', 'tx-ap-stabilizer-screw-in', 18, 'TKL set'], ['kfa', 'tx-ap-screw-in-stabilizers', 18, 'Base set'], ['uni', 'tx-ap-stabilizers-rev-4-almost-perfect-edition', 18, 'Rev. 4'], ['mk', 'tx-ap-stabilizers-pcb-mount-screw-in-tkl-kit', 24, 'TKL set'], ['mods', 'tx-ap-screw-in-stabilisers', 18.5, 'Set with both spacebar sizes']],
  'st:cherry-screw': [['kbdfans', 'cherry-pcb-mount-screw-in-stabilizers', 12, 'Set for a 60%'], ['kbdfans', 'cherry-pcb-mount-screw-in-stabilizers', 15, 'Set for a full-size board']],
  'st:cherry-clip': [['kfa', 'cherry-clip-in-stabilizers', 9.9, 'Set'], ['ck', 'cherry-stabilizers', 10, 'Set'], ['panth', 'cherry-clip-in-stabilizers', 9, 'Set'], ['ktechs', 'cherry-clip-in-stabilisers', 10, 'Set']]
};
/* Where a board or keycap set was first announced and sold. Same ids as SHOPS. One line per event:
   [what, when, price, details, link, name of the source]. GH is a Geekhack topic, MZ a page in matrixzj's keycap database. */
const GH = n => `https://geekhack.org/index.php?topic=${n}.0`, MZ = s => `https://matrixzj.github.io/docs/gmk-keycaps/${s}/`;
const RUNS = {
  dolice: [['Interest check', '16 Sep 2021', '', '500 planned, 100 in each of five colours', GH(114615), 'Geekhack'], ['Raffle', '26 Sep 2021', [620], 'Before shipping, on the KLC Discord', GH(114615), 'Geekhack']],
  krush65: [['Interest check', '30 Jul 2023', '', 'Posted by the designer, NuxrosKB', GH(120988), 'Geekhack'], ['Group buy', 'Opened 30 Apr 2024', '', 'Keygem sold it in Europe and Kukey in Indonesia', GH(120988), 'Geekhack']],
  zoom64: [['Interest check', '8 Jan 2026', '', '', GH(126264), 'Geekhack'], ['Group buy', '3 to 18 Feb 2026', [115, 'From '], 'Aluminium kit with PCB', GH(126264), 'Geekhack']],
  'kbd8x-mkii': [['Interest check', '8 Mar 2019', '', '', 'https://ai03.com/projects/kbd8x-mkii/', 'ai03'], ['First group buy', 'Finished by 27 Jul 2019', [300], '', 'https://ai03.com/projects/kbd8x-mkii/', 'ai03']],
  katana60: [['Interest check', '5 Apr 2017', '', 'Sold through CandyKeys, with no group buy', GH(88719), 'Geekhack']],
  'kc:MW Alfheim': [['Interest check', '23 Aug 2021', '', '', GH(114319), 'Geekhack'], ['Group buy', '18 Nov to 16 Dec 2021', '', '', GH(115339), 'Geekhack']],
  'kc:GMK DOTS CYL R2': [['Group buy, round 2', '5 to 26 Feb 2021', [130], 'Light or dark base', GH(111031), 'Geekhack', MZ('Dots-R2')]],
  'kc:GMK Avanguardia': [['Group buy', '15 Dec 2020 to 15 Jan 2021', [120], 'Base. 736 sold', MZ('Avanguardia'), 'matrixzj']],
  'kc:GMK Modern Japanese Desko': [['Group buy', '19 Apr to 19 May 2021', [135], 'Base. 527 sold', GH(112364), 'Geekhack', MZ('Modern-Japanese-Desko')]],
  'kc:GMK Oblivion': [['Group buy, V3.1', '2 Jul to 4 Aug 2021', [120], 'Any base', GH(113224), 'Geekhack', MZ('Oblivion-R3.1')]],
  'kc:GMK Analog Dreams': [['Group buy, round 2', '4 to 25 Jun 2021', [125], 'Base', GH(113197), 'Geekhack', MZ('Analog-Dreams-R2')]],
  'kc:GMK Laser': [['Group buy, round 2', 'Jul 2020', [110], 'Cyberdeck, the base. 4,317 sold', MZ('Laser-R2'), 'matrixzj']],
  'kc:GMK Modern Dolch R2': [['Group buy, round 2', '3 Jun to 2 Jul 2020', [99.99], 'Standard kit. 7,107 sold', GH(106764), 'Geekhack', MZ('Modern-Dolch-R2')]]
};
const ASKED = (() => {
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
  // The same setup first, then the cheapest. Switches compare by the price of one. Packs of unknown size come last.
  const rows = id => (SHOPS[id] || []).map(([k, page, amount, what, o = {}]) => { const [name, where, site, cur, tax] = PLACES[k], rp = PRICES.cost({ price: { cur, amount } });
    return { name, where, tax, what, o, url: o.url || (site && page ? `https://${site}/products/${page}` : ''), price: PRICES.money({ cur, amount }), sale: o.sale ? PRICES.money({ cur, amount: o.sale }) : '', rp, each: o.n ? rp / o.n : 0 }; })
    .sort((a, b) => (b.o.same || 0) - (a.o.same || 0) || (id.startsWith('sw:') ? (a.each || 1e12) - (b.each || 1e12) : 0) || a.rp - b.rp);
  const list = id => { const r = rows(id); if (!r.length) return ''; const sw = id.startsWith('sw:'), kc = id[2] !== ':';
    return `<ul class="shops">${r.map(x => `<li><div><strong>${x.url ? `<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.name)}</a>` : esc(x.name)}</strong> <span>${esc(x.where)}</span>${[[x.what, sw && x.o.n > 1 && `${x.o.n} switches`, x.o.n === 1 && 'Sold one by one'].filter(Boolean).join(', '), [x.o.gb && 'Group buy', x.tax].filter(Boolean).join(', ').replace(/^./, c => c.toUpperCase())].filter(Boolean).map(t => `<small>${esc(t)}</small>`).join('')}${x.o.same ? `<em>${kc ? 'Same setup as this board' : 'Same set'}</em>` : ''}</div><p><b>${esc(x.price)}</b>${x.price.startsWith('Rp') ? '' : `<small>About ${PRICES.rp(x.each ? Math.round(x.each / 100) * 100 : Math.round(x.rp / 1000) * 1000)}${x.each ? ' each' : ''}</small>`}${x.sale ? `<small>On sale at ${esc(x.sale)}</small>` : ''}</p></li>`).join('')}</ul><p class="tip">Checked ${CHECKED}. Without shipping. Rupiah at today's rate.</p>`; };
  const link = (url, name) => `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(name)}</a>`;
  const runs = id => (RUNS[id] || []).length ? `<ul class="shops">${RUNS[id].map(([what, when, cost, more, url, from, db]) => `<li><div><strong>${esc(what)}</strong><small>${esc(when)}</small>${more ? `<small>${esc(more)}</small>` : ''}<small>${link(url, from)}${db ? `, ${link(db, 'matrixzj')}` : ''}</small></div><p>${cost ? `<b>${esc((cost[1] || '') + PRICES.money({ cur: 'USD', amount: cost[0] }))}</b>` : ''}</p></li>`).join('')}</ul>` : '';
  // The cheapest and dearest of them, in rupiah, for the closed list.
  const span = id => { const r = rows(id).map(x => x.rp).sort((a, b) => a - b); return !r.length ? '' : r.length < 2 ? PRICES.short(r[0]) : `${PRICES.short(r[0])} to ${PRICES.short(r.at(-1))}`; };
  return { rows, list, runs, span };
})();
