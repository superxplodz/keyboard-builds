/* Edit this file to change the site. Nothing else needs touching.

   Build fields
   - layout: a drawing from boards.js: tkl, 75, 65, 60, hhkb, katana, alice, corne
   - size:   the filter it sits under
   - case:   [colour, opacity]. Below 1 the mat shows through (clear cases)
   - switches: count, name, where (optional), spare (a "name" in SUPPLY), zone (optional: frow, nav)
   - cost, costNotes, notes, mods, photo: leave out or '' to hide. photo is a path such as photos/agar.jpg
*/
const BUILDS = [
  { id: 'tiger80-lite', board: 'Tiger80Lite', maker: 'KBDFans', colorway: 'Transparent Blue', layout: 'tkl', size: 'TKL', case: ['#2f7fd6', .62],
    material: 'ABS Plastic', plate: 'Polycarbonate', mount: 'Gasket Mount', pcb: '1.2mm Flex Cut Hotswap', mode: 'Wired', qmk: 'Yes',
    stabs: 'Stock Clip on', keycaps: 'GMK DOTS CYL R2', mods: 'PCB + Case Foam',
    switches: [
      { n: 64, name: 'Stock Obsidian L', where: 'alphas', spare: 'Obsidian L' },
      { n: 17, name: 'Krytox 205g0 lubed Durock Anubis', where: 'F row', spare: 'Anubis', zone: 'frow' },
      { n: 10, name: 'Stock JWK FFF', where: 'insert row and arrow keys', spare: 'FFF', zone: 'nav' } ] },
  { id: 'kbd67-lite-r4', board: 'KBD67 Lite R4', maker: 'KBDFans', colorway: 'Anodized Black', layout: '65', size: '65%', case: ['#1d1f22', 1],
    material: 'Aluminium', plate: 'Polycarbonate', mount: 'Gasket Mount', pcb: '1.2mm Non-Flex Cut Hotswap', mode: 'Wired', qmk: 'Yes',
    stabs: 'Durock V2 Screw In', keycaps: 'PBTFans Pyga', mods: 'Plate and PCB Mute Silicone',
    switches: [{ n: 67, name: 'HMX Vintage Citrus', spare: 'Vintage Citrus' }] },
  { id: 'mmd-ar60-he', board: 'MMD AR60 HE Hole60', maker: 'KP Republic', colorway: 'Black', layout: '60', size: '60%', case: ['#26282a', 1],
    material: 'ABS Plastic', plate: 'FR4', mount: 'Tray Mount', pcb: '1.2mm HE Hotswap', mode: 'Wired', qmk: 'Proprietary web app',
    stabs: 'Payson Stabs', keycaps: 'PBTFans Spark Dark R2', mods: 'Plate and PCB Foam',
    switches: [{ n: 61, name: 'Aeboard Raeds HE' }] },
  { id: 'agar', board: 'Agar', maker: 'KBDFans', colorway: 'Transparent PC', layout: 'hhkb', size: '60%', case: ['#e9f1f2', .42],
    material: 'Polycarbonate', plate: 'Aluminium', mount: 'Silicone Block Mount', pcb: '1.2mm Hotswap', mode: 'Wired', qmk: 'Yes',
    stabs: '2023 TX AP Stabilizers Screw on', keycaps: 'PBTFans Vior', mods: 'Foam Kit',
    switches: [{ n: 61, name: 'HMX T-Rex', spare: 'T-Rex' }] },
  { id: 'hiexa-v76', board: 'Hiexa V76', maker: 'Hiexa Keyboard', colorway: 'Ice Blue', layout: '75', size: '75%', case: ['#a9cfe4', 1],
    material: 'Aluminium', plate: 'POM', mount: 'PCB Gasket Mount', pcb: '1.6mm Wireless 3 mode', mode: 'Bluetooth + 2.4GHz + Wired', qmk: 'Yes',
    stabs: 'Stock Clip on', keycaps: 'PBTFans Soul Blossom', mods: 'Poron plate + IXPE + EPDM + PET insulating foam',
    switches: [{ n: 81, name: 'Hiexa Royal' }] },
  { id: 'hhkb-pro-2', board: 'HHKB Pro 2', maker: 'PFU', colorway: 'White', layout: 'hhkb', size: '60%', case: ['#ded8c3', 1],
    material: 'ABS Plastic', plate: 'Integrated', mount: 'Integrated Plate Mount EC', pcb: 'Stock EC', mode: 'Wired', qmk: 'No',
    stabs: 'None, EC Board', keycaps: 'Stock', mods: 'Stock', notes: 'Yellowed case',
    switches: [{ name: 'Stock EC' }] },
  { id: 'gem80', board: 'Gem80', maker: 'NuPhy', colorway: 'Cosmic Mocha', layout: 'tkl', size: 'TKL', case: ['#8b6a57', 1],
    material: 'Aluminium Top + PC Bottom', plate: 'FR4', mount: 'Gasket Mount', pcb: 'Wireless 3 mode', mode: 'Bluetooth + 2.4GHz + Wired', qmk: 'Yes',
    stabs: 'Stock', keycaps: 'nSA Cosmic Mocha', mods: 'Stock', notes: '2.4GHz wireless receiver is missing, only BT + wired',
    switches: [{ n: 88, name: 'NuPhy Raspberry' }] },
  { id: 'corne-parallax', board: 'Parallax', maker: 'Corne', colorway: 'Anodized Red', layout: 'corne', size: 'Split', case: ['#c1272d', 1],
    material: 'Aluminium', plate: 'G10', mount: 'Tray Mount', pcb: 'Corne v3', mode: 'Wired', qmk: 'Yes',
    stabs: 'None', keycaps: 'Deadline Doys Dat.1', mods: 'PCB Dampening',
    switches: [{ n: 44, name: 'WS Silent', spare: 'Silent' }] },
  { id: 'neo65', board: 'Neo65', maker: 'NEO', colorway: 'Purple', layout: '65', size: '65%', case: ['#7551b8', 1],
    material: 'Aluminium', plate: 'Polycarbonate', mount: 'Gummy O-Ring', pcb: 'Wireless 3 mode', mode: 'Bluetooth + 2.4GHz + Wired', qmk: 'Yes',
    stabs: 'Stock', keycaps: 'GMK Avanguardia', notes: 'Dusk Mirror Weight',
    switches: [{ n: 70, name: 'Invyr Holy Pandas' }] },
  { id: 'arisutea-alice', board: 'Arisutea Alice', maker: 'FateNozomi', colorway: 'Red', layout: 'alice', size: 'Alice', case: ['#e0353a', .85],
    material: 'Acrylic', plate: 'None', mount: 'Gasket Mount', pcb: 'Arisutea Hotswap', mode: 'Wired', qmk: 'Yes',
    stabs: 'Cherry Screw In Stabs', keycaps: 'Aifei GMK Motif Clone',
    switches: [{ n: 73, name: 'KTT Rose', spare: 'Rose' }] },
  { id: 'mad60he', board: 'Mad60HE Tina Case', maker: 'Madlions', colorway: 'Black', layout: '60', size: '60%', case: ['#17181a', 1],
    material: 'Aluminium', plate: 'FR4', mount: 'Tray Mount', pcb: 'Mad60HE', mode: 'Wired', qmk: 'Proprietary web app',
    stabs: 'Payson Stabs', keycaps: 'MW Heresy', notes: 'Tina B alu case',
    switches: [{ n: 61, name: 'Duhuk Herz', spare: 'Herz' }] },
  { id: 'katana60', board: 'Katana60 v1', maker: 'Rominronin', colorway: 'Brown', layout: 'katana', size: '60%', case: ['#83512e', 1], wood: true,
    material: 'Wood', plate: 'Aluminium', mount: 'Tray Mount', pcb: 'Solder Katana60v1', mode: 'Wired', qmk: 'QMK only',
    stabs: 'Stock', keycaps: 'DSA Dolch',
    switches: [{ n: 68, name: 'Durock Anubis', spare: 'Anubis' }, { n: 2, name: 'C3 Tangerines' }] },
  { id: 'bakaneko65', board: 'Bakaneko65', maker: 'Cannonkeys', colorway: 'Black', layout: '65', size: '65%', case: ['#1a1b1d', 1],
    material: 'Aluminium', plate: 'FR4', mount: 'Gummy O-Ring', pcb: 'Bakaneko65', mode: 'Wired', qmk: 'Yes',
    stabs: 'Cherry Clip-In Stabilizers', keycaps: 'GMK Hanami Dango',
    switches: [{ n: 70, name: 'BSUN POM Glaciers' }] },
  { id: 'polygon-7', board: 'Polygon-7', maker: 'Daring Run', colorway: 'Anodized Grey', layout: '65', size: '65%', case: ['#80868b', 1],
    material: 'Aluminium', plate: 'Polypropylene', mount: 'PCB Gasket Mount', pcb: '1.5mm Wireless 3 mode', mode: 'Bluetooth + 2.4GHz + Wired', qmk: 'Yes',
    stabs: '2023 TX AP Stabilizers Screw on', keycaps: 'GMK Oblivion',
    switches: [{ n: 68, name: 'HMX Moksae', spare: 'Moksae' }, { n: 6, name: 'Dusk Panda Blue Linear', spare: 'Dusk Panda Blue' }] }
];

/* Loose switches on hand. type is optional: Linear, Tactile, Hall effect... */
const SUPPLY = [
  { maker: '43 Studio', name: 'Obsidian L', qty: 6 },
  { maker: 'BSUN', name: 'Dusk Panda Blue', qty: 13 },
  { maker: 'BSUN', name: 'Glacier Panda', qty: 100 },
  { maker: 'Duhuk', name: 'Herz', qty: 4 },
  { maker: 'Durock', name: 'Anubis', qty: 5 },
  { maker: 'Durock', name: 'Cerulean', qty: 3 },
  { maker: 'Gateron', name: 'Black', qty: 8 },
  { maker: 'Gateron', name: 'Type A', qty: 79 },
  { maker: 'Glorious', name: 'Holy Panda', qty: 31 },
  { maker: 'HMX', name: 'Eva', qty: 38 },
  { maker: 'HMX', name: 'Moksae', qty: 3 },
  { maker: 'HMX', name: 'T-Rex', qty: 10 },
  { maker: 'HMX', name: 'Vintage Citrus', qty: 8 },
  { maker: 'JWK', name: 'FFF', qty: 30 },
  { maker: 'KTT', name: 'Rose', qty: 7 },
  { maker: 'TBcats', name: 'Blue Balloon', qty: 3 },
  { maker: 'WS', name: 'Silent', qty: 2 },
  { maker: '', name: 'Mad60HE stock', qty: 61 }
];
