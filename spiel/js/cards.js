'use strict';
/* ================= Große Kartenansicht (Sammelkarten-Design) =================
   Jede Kartenart hat feste Felder. Regeln stehen als Schlagwörter auf der Karte,
   die Erklärung erscheint direkt auf der Karte (PC: beim Überfahren, Handy: beim Antippen).
   Varianten: '' normal (G), 'foil' Glitzer (S), 'full' Vollbild (E), 'alt' alternatives Artwork (L). */

const TC_ICON = {run: 'icons/wert-weglaufen.png', kampf: 'icons/wert-kampf.png', hand: 'icons/icon-haende.png', cards: 'icons/wert-hand.png', coin: 'icons/muenze-voll.png',
  chest: 'icons/truhe-holz-klein.png', gold: 'icons/wert-gold.png', beute: 'icons/sym-beute.png', cls: 'icons/icon-klasse.png', race: 'icons/icon-rasse.png',
  aerger: 'icons/phase-aerger.png', tuer: 'icons/phase-tuer.png', none: 'icons/icon-sonstiges.png',
  slot: {kopf: 'icons/icon-kopf.png', ruestung: 'icons/icon-ruestung.png', schuhe: 'icons/icon-schuhe.png', hand: 'icons/icon-haende.png', none: 'icons/icon-sonstiges.png'}};
const TC_WAVE = '<svg viewBox="0 0 24 24"><path fill="#2a6b9a" d="M2 15c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2v3c-2.5 0-2.5-2-5-2s-2.5 2-5 2-2.5-2-5-2-2.5 2-5 2zM2 9c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2v3c-2.5 0-2.5-2-5-2s-2.5 2-5 2-2.5-2-5-2-2.5 2-5 2z"/></svg>';
// Welten (Decks): Name und Set-Kürzel. icons/welt-<s>.webp ist die Set-Münze, icons/deck-<s>.png die einfarbige Maske (Muster der Rückseite)
const TC_WORLD = {1: {n: 'Grunddeck', s: 'grund'}, 2: {n: 'Keller', s: 'keller'}, 3: {n: 'Wald', s: 'wald'}, 4: {n: 'Strand', s: 'strand'}, 5: {n: 'Hohe See', s: 'meer'}, 6: {n: 'Urwald', s: 'urwald'}};
const TC_SLOT = {kopf: 'Kopf', ruestung: 'Rüstung', schuhe: 'Schuhe', hand: 'Hand', none: 'Kein Platz'};
const TC_FOES = {zwerg: ['Zwergenfeind', 'Zwerge'], elf: ['Elfenfeind', 'Elfen'], halbling: ['Koboldfeind', 'Kobolde'],
  dieb: ['Hehlerfeind', 'Hehler'], krieger: ['Kriegerfeind', 'Krieger'], priester: ['Exorzistenfeind', 'Exorzisten'], zauberer: ['Zaubererfeind', 'Zauberer'], pirat: ['Piratenfeind', 'Piraten']};
const TC_ONLY = {zwerg: 'Zwerge', elf: 'Elfen', halbling: 'Kobolde', dieb: 'Hehler', krieger: 'Krieger', priester: 'Exorzisten', zauberer: 'Zauberer', pirat: 'Piraten'};
const TC_HUNT = {und: ['Untotenjäger', 'Untote'], undead: ['Untotenjäger', 'Untote'], pilzb: ['Pilzjäger', 'Pilze'], pilz: ['Pilzjäger', 'Pilze'], meerb: ['Meeresjäger', 'Meeresmonster'],
  piratb: ['Piratenjäger', 'Piraten'], pirat: ['Piratenjäger', 'Piraten'], tiefb: ['Tiefseejäger', 'Tiefseemonster'], urzb: ['Urzeitjäger', 'Urzeit- und Eiszeit-Monster'], nager: ['Nagerjäger', 'Nager'], moewe: ['Möwenjäger', 'die Möwen-Bande']};
// Vorteile der Völker und Klassen als Schlagwörter (Erklärung wie im Kartentext)
const TC_PERKS = {
  elf: [['Scharfe Augen', 'Durchsuchst du den Raum, ziehst du 2 Karten und behältst 1.']],
  zwerg: [['Packesel', 'Du darfst beliebig viele sperrige Gegenstände tragen, und dein Rucksack fasst 5 statt 3 Karten.']],
  halbling: [['Flink 1', 'Beim Weglaufen hast du +1.'], ['Feilschen', 'Einmal pro Zug bringt dir ein Verkauf 300 Gold extra.']],
  krieger: [['Allein stark 3', 'Kämpfst du ohne Helfer, hast du +3.']],
  zauberer: [['Gegenzauber', 'Einmal pro Kampf 2 Karten abwerfen und eine Laune oder einen Einmal-Gegenstand gegen dich aufheben. Misslingt ein Fluchtwurf: bis zu 3 Karten abwerfen, je +1.']],
  dieb: [['Schwarzmarkt', 'Du darfst auch Flüche und Launen verkaufen, für je 200 Gold.']],
  priester: [['Untotenjäger 3', 'Gegen Untote hast du +3.'], ['Geisterruhe', 'Untote verfolgen dich beim Weglaufen nie.']],
  pirat: [['Plündern', 'Gewinnst du einen Kampf ohne Helfer, ziehst du 1 Schatz mehr.'], ['Seefest', 'Bei Seegang gibst du keine Karte ab.']]
};
const tcKw = (img, t, r, o = {}) => Object.assign({img, t, r}, o);

// Fähigkeiten eines Monsters
function tcMonsterKw(c) {
  const k = [];
  if (c.meer) k.push(tcKw(null, 'Meer', 'Bei Flut +3.', {svg: TC_WAVE}));
  if (c.tiefsee) k.push(tcKw(null, 'Tiefsee', 'Weglaufen −1, außer mit Taucherhelm.', {svg: TC_WAVE}));
  if (c.feuer) k.push(tcKw(TC_ICON.aerger, 'Feuer', 'Bricht der Vulkan aus +3, taucht Ilse ab −3.'));
  if (c.urzeit && !c.egg) k.push(tcKw(TC_ICON.aerger, 'Urzeit', 'Bricht der Vulkan aus, gerät er in Panik: +2.'));
  if (c.eiszeit) k.push(tcKw(TC_ICON.aerger, 'Eiszeit', 'Bricht der Vulkan aus, schwitzt es im Fell: −2. Taucht Ilse ab, gefällt ihm das kalte Wasser: +2.'));
  if (c.abMod) k.push(tcKw(TC_ICON.aerger, 'Wasserscheu ' + c.abMod, `Taucht Ilse ab: +${c.abMod}.`));
  if (c.vulkanMod) k.push(tcKw(TC_ICON.aerger, 'Hellwach ' + c.vulkanMod, `Bricht der Vulkan aus: +${c.vulkanMod}.`));
  if (c.vulkanFlee) k.push(tcKw(TC_ICON.run, 'Fluchtartig', 'Bricht der Vulkan aus, fliegt sie davon: Du entkommst automatisch.'));
  if (c.egg) k.push(tcKw(TC_ICON.kampf, 'Schlüpft', 'Der Würfel entscheidet, welcher Dino schlüpft: 1 Raptor, 2 Flugsaurier, 3 Diplodocus, 4 Triceratops, 5 Stegosaurus, 6 T-Rex. Frisch geschlüpft −2.'));
  if (c.soft) k.push(tcKw(null, 'Schmilzt ' + c.soft, `Bei Flut −${c.soft}.`, {svg: TC_WAVE}));
  if (c.run < 0) k.push(tcKw(TC_ICON.run, 'Verfolger ' + -c.run, `Weglaufen −${-c.run}.`));
  if (c.run > 0) k.push(tcKw(TC_ICON.run, 'Träge ' + c.run, `Weglaufen +${c.run}.`));
  if (c.noHelp) k.push(tcKw(TC_ICON.hand, 'Einzelgänger', 'Niemand darf dir in diesem Kampf helfen.', {no: true}));
  if (c.puff) k.push(tcKw(TC_ICON.kampf, 'Aufbläher ' + c.puff, `+${c.puff}, wenn dir jemand hilft.`));
  if (c.vs) {
    const f = TC_FOES[c.vs.race || c.vs.cls];
    if (f) k.push(tcKw(TC_ICON.kampf, `${f[0]} ${c.vs.val}`, `+${c.vs.val} gegen ${f[1]}.`));
  }
  if (c.np) k.push(tcKw(TC_ICON.coin, 'Gnädig ' + c.np, `Verfolgt niemanden unter Stufe ${c.np}: Wer darunter liegt, darf ihn einfach liegen lassen.`));
  return k;
}
// Pech eines Monsters bzw. Wirkung eines Fluchs
function tcBadKw(e, c) {
  if (!e) return [];
  const n = e.n || 1;
  switch (e.t) {
    case 'multi': return e.l.flatMap(x => tcBadKw(x, c));
    case 'lvl': return [tcKw(TC_ICON.coin, 'Stufenverlust ' + n, `Verliere ${n} ${pl(n, 'Stufe', 'Stufen')}.`)];
    case 'hand': return [tcKw(TC_ICON.cards, 'Kartenverlust ' + n, `Wirf ${n} zufällige ${pl(n, 'Handkarte', 'Handkarten')} ab.`)];
    case 'cheap': return [tcKw(TC_ICON.beute, 'Langfinger ' + n, n === 1 ? 'Verliere deinen billigsten Gegenstand.' : `Verliere deine ${n} billigsten Gegenstände.`)];
    case 'best': return [tcKw(TC_ICON.beute, 'Meisterdieb', 'Verliere deinen wertvollsten Gegenstand.')];
    case 'hands': return [tcKw(TC_ICON.hand, 'Entwaffnen', 'Verliere alles, was du in den Händen hältst.')];
    case 'slot': return [tcKw(TC_ICON.slot[e.s], 'Zerschlagen: ' + TC_SLOT[e.s], `Verliere den Gegenstand, den du als ${SLOTN[e.s]} trägst.`)];
    case 'class': return [tcKw(TC_ICON.cls, 'Klassenverlust', 'Verliere deine Klasse.')];
    case 'race': return [tcKw(TC_ICON.race, 'Volksverlust', 'Verliere dein Volk, du bist wieder Mensch.')];
    case 'death': return [tcKw(TC_ICON.aerger, 'Tödlich', 'Du bist tot: Handkarten und Gegenstände sind weg, Stufe, Volk und Klasse bleiben.')];
    case 'sand': return [tcKw(TC_ICON.run, 'Sandig', 'Weglaufen −2, bis du eine Stufe aufsteigst.')];
    case 'tar': return [tcKw(TC_ICON.run, 'Klebrig', 'Weglaufen −1, bis du einen Kampf gewinnst.')];
    case 'sun': return [tcKw(TC_ICON.aerger, 'Sonnenbrand', '−1 in jedem Kampf, und niemand hilft dir, bis du einen Kampf gewinnst. Sonnencreme beseitigt ihn, ein Sonnenschirm schützt davor.')];
    case 'spore': return [tcKw(TC_ICON.aerger, 'Sporen ' + n, `−${n} in jedem Kampf, bis du einen Kampf gewinnst.`)];
    case 'chill': return [tcKw(TC_ICON.kampf, 'Schwächung ' + n, `Im nächsten Kampf −${n}.`)];
    case 'seegang': return [tcKw(TC_ICON.cards, 'Seegang', (c && c.txt) || 'Alle geben 1 Handkarte an den Nachbarn weiter.')];
  }
  return [];
}
// Wirkung eines Gegenstands
function tcItemKw(c) {
  const k = [];
  if (c.b > 0) k.push(tcKw(TC_ICON.kampf, `+${c.b} im Kampf`, `Solange du ihn trägst, hast du +${c.b}.`));
  if (c.req) { const key = c.req.race || c.req.cls; k.push(tcKw(c.req.race ? TC_ICON.race : TC_ICON.cls, 'Nur ' + TC_ONLY[key], `Wirkt nur für ${reqName(c)}.`)); }
  if (c.big) k.push(tcKw(TC_ICON.chest, 'Sperrig', 'Du darfst nur einen sperrigen Gegenstand tragen, Zwerge beliebig viele.'));
  if (c.run > 0) k.push(tcKw(TC_ICON.run, 'Flink ' + c.run, `+${c.run} beim Weglaufen.`));
  if (c.run < 0) k.push(tcKw(TC_ICON.run, 'Schwerfällig ' + -c.run, `Weglaufen −${-c.run}.`));
  ['und', 'pilzb', 'meerb', 'piratb', 'tiefb', 'urzb'].forEach(p => { if (c[p]) k.push(tcKw(TC_ICON.kampf, `${TC_HUNT[p][0]} ${c[p]}`, `Gegen ${TC_HUNT[p][1]} +${c[p]} statt +${c.b || 0}.`)); });
  if (c.shade) k.push(tcKw(TC_ICON.aerger, 'Sonnenschutz', 'Schützt vor Sonnenbrand.'));
  if (c.flutRun) k.push(tcKw(TC_ICON.run, 'Schwimmhilfe ' + c.flutRun, `Bei Flut +${c.flutRun} beim Weglaufen.`));
  if (c.korb) k.push(tcKw(TC_ICON.beute, 'Pilzkorb', 'Für die Pilzpfanne reichen zwei verschiedene Speisepilze.'));
  if (c.diver) k.push(tcKw(TC_ICON.run, 'Taucher', 'In der Tiefsee kein Weglauf-Malus.'));
  if (c.diveRun) k.push(tcKw(TC_ICON.run, 'Taucherglück ' + c.diveRun, `Wenn Ilse abtaucht, +${c.diveRun} beim Weglaufen.`));
  if (c.diveDry) k.push(tcKw(TC_ICON.run, 'Wasserdicht', 'Wenn Ilse abtaucht, kein Weglauf-Malus.'));
  return k;
}
// Wirkung einer Einmal-Karte
function tcOneshotKw(c) {
  const k = [];
  if (c.map) return [tcKw(TC_ICON.beute, 'Schatzkarte', c.txt)];
  if (c.b > 0) k.push(tcKw(TC_ICON.kampf, `+${c.b} einmalig`, `+${c.b} im Kampf, danach wird die Karte abgelegt.`));
  if (c.vs && c.vs.tag && TC_HUNT[c.vs.tag]) k.push(tcKw(TC_ICON.kampf, `${TC_HUNT[c.vs.tag][0]} ${c.vs.val}`, `Gegen ${TC_HUNT[c.vs.tag][1]} sogar +${c.vs.val}.`));
  if (c.escape) k.push(tcKw(TC_ICON.run, 'Flucht', 'Beim Weglaufen entkommst du ohne Würfeln, vor allen Monstern des Kampfes.'));
  if (c.cream) k.push(tcKw(TC_ICON.aerger, 'Sonnenschutz', 'Wer Sonnenbrand hat, ist ihn damit sofort los, auch außerhalb von Kämpfen.'));
  if (c.speise) k.push(tcKw(TC_ICON.beute, 'Speisepilz', 'Steinpilz, Pfifferling und Champignon zusammen ergeben eine Pilzpfanne (+1 Stufe).'));
  return k;
}
// Kartentext ohne die Regeln, die schon als Schlagwort dastehen
function tcFlavor(c) {
  if (c.k !== 'monster') return c.flv || '';
  const out = [];
  (c.txt || '').split(/(?<=[.!?“])\s+/).forEach(s => {
    s = s.replace(/,? dass Weglaufen [+−]\d+\./, '.');
    if (/^(Meer|Tiefsee|Untot|Nager|Pilz|Pirat|Boss|Feuer|Urzeit|Eiszeit)(, (untot|Tiefsee|Pirat|Meer))*\.$/i.test(s) || /^Bringt \d+ Stufen?\./.test(s) || /^Verfolgt niemanden/.test(s)) return;
    const i = s.indexOf(':');
    if (i > 0 && /Weglaufen|Niemand darf|[+−]\d|Bei Flut|verfolg/i.test(s.slice(i + 1))) { out.push(s.slice(0, i).trim() + '.'); return; }
    if (/^(Bei Flut|[+−]\d|Weglaufen|Niemand darf helfen)/.test(s)) return;
    out.push(s);
  });
  return out.join(' ');
}
// Kartennummer innerhalb ihrer Welt (Reihenfolge wie im Kartenpool)
let TC_NO = null;
function tcNumber(c) {
  if (!TC_NO) { TC_NO = {}; const cnt = {}; cardPool().forEach(p => { const w = p.tpl.w || 1; cnt[w] = (cnt[w] || 0) + 1; if (!TC_NO[p.tpl.n]) TC_NO[p.tpl.n] = cnt[w]; }); }
  return TC_NO[c.n] || 0;
}
// Alternative Artworks (Legendär): Kartenname -> Bild im Hochformat
const ALT_ART = {
  'Drache des Montagmorgens': 'art/alt-drache-des-montagmorgens.webp', 'Rattenkönig Rüdiger': 'art/alt-rattenkoenig-ruediger.webp',
  'Diebischer Waschbär': 'art/alt-diebischer-waschbaer.webp', 'Pilzkönigin Morchella': 'art/alt-pilzkoenigin-morchella.webp',
  'Gezeiten-Titan': 'art/alt-gezeiten-titan.webp', 'Krabbenbaron Kneifer': 'art/alt-krabbenbaron-kneifer.webp', 'Riesenkrake Klara': 'art/alt-riesenkrake-klara.webp',
  'Krieger': 'art/alt-krieger.webp', 'Kanal-Krokodil Klaus': 'art/alt-kanal-krokodil-klaus.webp', 'Bärlauch-Bär': 'art/alt-baerlauch-baer.webp',
  'Hai mit Schwimmflügeln': 'art/alt-hai-mit-schwimmfluegeln.webp', 'Käpt’n Achtarm': 'art/alt-kaeptn-achtarm.webp',
  // Runde 3: Publikumslieblinge
  'Wütender Gartenzwerg': 'art/alt-wuetender-gartenzwerg.webp', 'Vampir-Kaninchen': 'art/alt-vampir-kaninchen.webp',
  'Staubmaus-Bande': 'art/alt-staubmaus-bande.webp', 'Spinne mit Strickzeug': 'art/alt-spinne-mit-strickzeug.webp',
  'Trüffelschwein Trude': 'art/alt-trueffelschwein-trude.webp', 'Eichhörnchen-Inkasso': 'art/alt-eichhoernchen-inkasso.webp',
  'Kung-Fu-Pelikan': 'art/alt-kung-fu-pelikan.webp', 'Muskel-Kokosnuss': 'art/alt-muskel-kokosnuss.webp',
  'Seepferdchen-Ritter': 'art/alt-seepferdchen-ritter.webp',
  'Inselschildkröte Ilse': 'art/alt-inselschildkroete-ilse.webp',
  // Welt 6: Ilses Urwald
  'Glutgnom Grummel': 'art/alt-glutgnom-grummel.webp', 'Junger Rentner-Ritter': 'art/alt-junger-rentner-ritter.webp',
  'T-Rex mit kurzen Armen': 'art/alt-t-rex-mit-kurzen-armen.webp', 'Dodo-Bande': 'art/alt-dodo-bande.webp',
  'Mammut im Wollpulli': 'art/alt-mammut-im-wollpulli.webp', 'Raptor mit Rollschuhen': 'art/alt-raptor-mit-rollschuhen.webp'
};
const TC_VAR_RAR = {'': 1, foil: 2, full: 3, alt: 4};

const tcChip = (k, bad) => `<span class="tc-chip${bad ? ' bad' : ''}"${k.r ? ` tabindex="0" data-tip="${esc(`<b>${k.t}:</b> ${k.r}`)}"` : ''}><span class="tc-ic${k.no ? ' no' : ''}">${k.svg || (k.img ? `<img src="${k.img}" alt="">` : '')}</span>${esc(k.t)}</span>`;
const tcZone = (lab, inner, cls) => `<div class="tc-zone ${cls}"><b class="tc-lab">${lab}</b>${inner}</div>`;
const tcNone = t => `<span class="tc-none">${t}</span>`;

// Die große Karte. v = Variante ('', 'foil', 'full', 'alt')
function tcHTML(c, v = '') {
  const human = c === HUMAN, chips = (l, bad) => l.map(k => tcChip(k, bad)).join('');
  let typ = TYPES[c.k] ? TYPES[c.k].l : '', val = '', valL = '', z1 = '', z2 = '', loot = '';
  let flv = tcFlavor(c);
  const flvH = () => flv ? `<span class="tc-flv">${esc(flv)}</span>` : '';
  const gold = g => g ? `<span title="Gold"><img src="${TC_ICON.gold}" alt="">${fmt(g)}</span>` : '';
  switch (c.k) {
    case 'monster': {
      const ab = tcMonsterKw(c);
      typ = [c.boss ? 'Boss' : 'Monster', c.undead && 'Untot', c.meer && 'Meer', c.tiefsee && 'Tiefsee', c.pilz && 'Pilz', c.nager && 'Nager', c.pirat && 'Pirat', c.urzeit && 'Urzeit', c.eiszeit && 'Eiszeit', c.feuer && 'Feuer'].filter(Boolean).join(' · ');
      val = c.egg ? '?' : c.lvl; valL = 'Stufe';
      z1 = tcZone('Fähigkeiten', (ab.length ? chips(ab) : tcNone('Keine besonderen Fähigkeiten')) + flvH(), 'z1');
      z2 = tcZone('Pech', c.egg ? tcNone(esc(c.badTxt)) : chips(tcBadKw(c.bad, c), true) || tcNone(esc(c.badTxt || '')), 'z2 bad');
      loot = `<span title="Schätze"><img src="${TC_ICON.chest}" alt="">${c.egg ? '?' : c.tr}</span><span title="Stufen"><img src="${TC_ICON.coin}" alt="">${c.egg ? '?' : c.up || 1}</span>`;
      break;
    }
    case 'curse': {
      val = '!'; valL = 'Fluch';
      z1 = tcZone('Fluch', (chips(tcBadKw(c.eff, c), true) || tcNone(esc(c.txt || ''))) + flvH(), 'z1');
      z2 = tcZone('Einsatz', chips([tcKw(TC_ICON.tuer, 'Sofort', 'Wer ihn beim Türöffnen aufdeckt, wird sofort getroffen.'), tcKw(TC_ICON.cards, 'Auf jeden', 'Von der Hand darfst du ihn jederzeit auf einen beliebigen Spieler spielen.')]), 'z2');
      break;
    }
    case 'race': case 'class': {
      const race = c.k === 'race', perks = human ? [] : (TC_PERKS[race ? c.r : c.c] || []).map(([t, r]) => tcKw(race ? TC_ICON.race : TC_ICON.cls, t, r));
      val = `<img src="${race ? TC_ICON.race : TC_ICON.cls}" alt="">`; valL = race ? 'Volk' : 'Klasse';
      z1 = tcZone('Vorteil', (perks.length ? chips(perks) : tcNone(human ? 'Keine Besonderheit' : esc(c.txt || ''))) + flvH(), 'z1');
      z2 = tcZone('Regel', human ? chips([tcKw(TC_ICON.race, 'Ohne Volkskarte', c.txt)])
        : chips([tcKw(TC_ICON.cards, race ? 'Nur ein Volk' : 'Nur eine Klasse', race ? 'Du hast höchstens ein Volk. Ein neues ersetzt das alte.' : 'Du hast höchstens eine Klasse. Eine neue ersetzt die alte.'),
          tcKw(TC_ICON.tuer, 'Jederzeit ablegen', 'Du darfst die Karte jederzeit ablegen.')]), 'z2');
      break;
    }
    case 'item': {
      const ab = tcItemKw(c);
      if (ab.some(k => k.r === flv)) flv = '';
      val = c.b ? '+' + c.b : `<img src="${TC_ICON.slot[c.slot] || TC_ICON.none}" alt="">`; valL = c.b ? 'Bonus' : TC_SLOT[c.slot];
      z1 = tcZone('Wirkung', (ab.length ? chips(ab) : tcNone('Keine Besonderheit')) + flvH(), 'z1');
      const eq = [tcKw(TC_ICON.slot[c.slot] || TC_ICON.none, TC_SLOT[c.slot] || 'Kein Platz', c.slot === 'none' ? 'Belegt keinen Platz, du kannst ihn zusätzlich tragen.' : `Belegt den Platz ${SLOTN[c.slot]}.`)];
      if (c.slot === 'hand') eq.push(tcKw(TC_ICON.hand, c.hands === 2 ? 'Zweihändig' : 'Einhändig', c.hands === 2 ? 'Belegt beide Hände.' : 'Belegt eine Hand.'));
      z2 = tcZone('Ausrüstung', chips(eq), 'z2');
      loot = gold(c.g);
      break;
    }
    case 'oneshot': {
      const ab = tcOneshotKw(c);
      val = c.b ? '+' + c.b : `<img src="${c.escape ? TC_ICON.run : TC_ICON.beute}" alt="">`; valL = c.b ? 'Bonus' : 'Einmal';
      z1 = tcZone('Wirkung', (ab.length ? chips(ab) : tcNone(esc(c.txt || ''))) + flvH(), 'z1');
      const use = c.map ? [tcKw(TC_ICON.tuer, 'Eigener Zug', 'Mit beiden Hälften in deinem Zug den Schatz ausgraben.')]
        : c.escape ? [tcKw(TC_ICON.run, 'Beim Weglaufen', 'Statt zu würfeln, wenn du wegläufst.')]
        : [tcKw(TC_ICON.kampf, 'Im Kampf', 'Nur während eines Kampfes spielbar.'), c.pOnly ? tcKw(TC_ICON.hand, 'Nur Kämpfer', 'Nur für die kämpfende Seite, nicht für das Monster.') : tcKw(TC_ICON.cards, 'Jede Seite', 'Für dich, einen Mitspieler oder für das Monster.')];
      z2 = tcZone('Einsatz', chips(use), 'z2');
      loot = gold(c.g);
      break;
    }
    case 'enh': {
      val = sign(c.v); valL = 'Monster';
      const ab = [tcKw(TC_ICON.kampf, 'Monster ' + sign(c.v), `Das Monster bekommt ${sign(c.v)}.`)];
      if (c.trm > 0) ab.push(tcKw(TC_ICON.chest, 'Extra-Beute ' + c.trm, `Wer das Monster besiegt, zieht ${c.trm} ${pl(c.trm, 'Schatz', 'Schätze')} mehr.`));
      if (c.trm < 0) ab.push(tcKw(TC_ICON.chest, 'Magere Beute ' + -c.trm, `Wer das Monster besiegt, zieht ${-c.trm} ${pl(-c.trm, 'Schatz', 'Schätze')} weniger.`));
      z1 = tcZone('Wirkung', chips(ab) + flvH(), 'z1');
      z2 = tcZone('Einsatz', chips([tcKw(TC_ICON.kampf, 'Jeder Kampf', 'In einem beliebigen Kampf auf ein Monster spielen, auch in fremden.')]), 'z2');
      loot = `<span title="Schätze"><img src="${TC_ICON.chest}" alt="">${sign(c.trm)}</span>`;
      break;
    }
    case 'levelup': {
      val = '+1'; valL = 'Stufe';
      z1 = tcZone('Wirkung', chips([tcKw(TC_ICON.coin, 'Aufstieg 1', 'Steige sofort 1 Stufe auf.')]) + flvH(), 'z1');
      z2 = tcZone('Einsatz', chips([tcKw(TC_ICON.tuer, 'Eigener Zug', 'Nur in deinem eigenen Zug, außerhalb von Kämpfen.'), tcKw(TC_ICON.coin, 'Kein Sieg', 'Damit darfst du nicht die letzte Stufe zum Sieg holen.')]), 'z2');
      break;
    }
    case 'amulet': {
      val = '★'; valL = 'Sonder';
      z1 = tcZone('Wirkung', chips([tcKw(TC_ICON.aerger, 'Fluchschutz', 'Der Fluch, der dich gerade trifft, wirkt nicht.')]) + flvH(), 'z1');
      z2 = tcZone('Einsatz', chips([tcKw(TC_ICON.aerger, 'Bei Fluch', 'Spiele die Karte in dem Moment, in dem dich ein Fluch trifft.')]), 'z2');
      break;
    }
    default: {   // Sonderkarten wie Hinterhalt
      val = '★'; valL = 'Sonder';
      z1 = tcZone('Wirkung', chips([tcKw(TC_ICON.aerger, c.n, c.txt || '')]) + flvH(), 'z1');
      z2 = tcZone('Einsatz', chips([tcKw(TC_ICON.kampf, 'Fremder Kampf', 'In einem Kampf, in dem du nicht selbst kämpfst.')]), 'z2');
    }
  }
  const w = TC_WORLD[c.w || 1] || TC_WORLD[1], nr = human ? 0 : tcNumber(c);
  const altArt = v === 'alt' && ALT_ART[c.n];
  if (v === 'alt' && !altArt) v = 'full';
  const art = altArt || ART[c.n];
  const rar = TC_VAR_RAR[v] || 1;
  // Banner hat feste Breite: nur die Schrift wird bei langen Namen kleiner
  const nf = Math.min(7, 150 / Math.max(1, c.n.length));
  const vCls = v === 'foil' ? ' v-foil' : v === 'full' ? ' v-full' : v === 'alt' ? ' v-full v-alt' : '';
  const artH = art ? `<img src="${art}" alt="" draggable="false">` : `<img class="tc-noart" src="${human ? TC_ICON.race : TC_ICON.none}" alt="">`;
  return `<div class="tc k-${c.k}${vCls}"><div class="tc-f">
    <div class="tc-art">${art ? `<i class="tc-blur" style="background-image:url('${art}')"></i>` : ''}${artH}<i class="tc-spk"></i></div><i class="tc-pat"></i>
    <div class="tc-coin tc-lv"><b>${val}</b><small>${valL}</small></div>
    <div class="tc-coin tc-sym" title="${w.n}"><img src="icons/welt-${w.s}.webp" alt="" draggable="false"></div>
    <div class="tc-rib" style="--nf:${nf}cqw">${esc(c.n)}</div><div class="tc-typ">${human ? 'Volk · keine Karte' : typ}</div>
    <div class="tc-zones">${z1}${z2}</div><div class="tc-loot">${loot}</div>
    ${nr ? `<span class="tc-rar" data-rar="${rar}" title="${RARITY ? RARITY[rar].n : ''}"><b>${'GSEL'[rar - 1]}</b>${String(nr).padStart(3, '0')}</span>` : ''}
    <div class="tc-tip"></div><i class="tc-spk tc-spk-all"></i><i class="tc-glare"></i></div></div>`;
}

// Erklärung eines Schlagworts: erscheint auf der Karte direkt über dem Schlagwort
function tcShowTip(ch) {
  const f = ch.closest('.tc-f'), tip = f && f.querySelector('.tc-tip'); if (!tip) return;
  const fr = f.getBoundingClientRect(), cr = ch.getBoundingClientRect();
  tip.innerHTML = ch.dataset.tip; tip.style.bottom = (fr.bottom - cr.top + fr.width * .02) + 'px'; tip.classList.add('on');
}
const tcHideTips = () => document.querySelectorAll('.tc-tip.on').forEach(t => t.classList.remove('on'));
if (typeof document !== 'undefined') {
  document.addEventListener('pointerover', e => { if (e.pointerType !== 'mouse') return; const ch = e.target.closest && e.target.closest('.tc-chip[data-tip]'); if (ch) tcShowTip(ch); });
  document.addEventListener('pointerout', e => { if (e.pointerType !== 'mouse') return; const ch = e.target.closest && e.target.closest('.tc-chip[data-tip]'); if (ch && !ch.contains(e.relatedTarget)) tcHideTips(); });
  document.addEventListener('click', e => {
    const ch = e.target.closest && e.target.closest('.tc-chip[data-tip]');
    const open = ch && ch.closest('.tc-f').querySelector('.tc-tip.on');
    tcHideTips(); if (ch && !open) { e.stopPropagation(); tcShowTip(ch); }
  }, true);
  // Glanz folgt Maus (PC) oder Finger (Handy): Ohne Berührung bleibt nur ein leichter Schimmer, kein Dauerfilm
  glanzInit();

}

/* ================= Glanz: Licht folgt Maus oder Finger =================
   Jede Karte mit Variante bekommt --gx/--gy (wo das Licht steht, 0–100 %) und --gi (wie stark, 0–1).
   Große Karten neigen sich dabei leicht. Lässt man los oder verlässt die Karte, klingt der Glanz weich ab. */
const GLANZ_SEL = '.tc.v-foil .tc-f, .tc.v-full .tc-f, .tc.v-alt .tc-f, .mc.v-foil, .mc.v-full, .mc.v-alt, .art.v-foil, .art.v-full, .art.v-alt';
const GLANZ = new Map();
let glanzRaf = 0;
function glanzSet(el, x, y, i) {
  el.style.setProperty('--gx', (x * 100).toFixed(1) + '%'); el.style.setProperty('--gy', (y * 100).toFixed(1) + '%'); el.style.setProperty('--gi', i.toFixed(3));
}
function glanzAim(el, x, y, on) {
  let s = GLANZ.get(el);
  if (!s) { s = {x, y, i: 0, rx: 0, ry: 0}; GLANZ.set(el, s); }
  s.tx = x; s.ty = y; s.ti = on ? Math.min(1, .35 + Math.hypot(x - .5, y - .5) * 1.7) : 0; s.on = on;
  if (!glanzRaf) glanzRaf = requestAnimationFrame(glanzTick);
}
function glanzTick() {
  glanzRaf = 0;
  for (const [el, s] of GLANZ) {
    if (!el.isConnected) { GLANZ.delete(el); continue; }
    const big = el.classList.contains('tc-f');
    s.x += (s.tx - s.x) * .25; s.y += (s.ty - s.y) * .25; s.i += (s.ti - s.i) * (s.on ? .3 : .12);
    const try_ = s.on && big ? (s.tx - .5) * 22 : 0, trx = s.on && big ? (.5 - s.ty) * 22 : 0;
    s.ry += (try_ - s.ry) * .25; s.rx += (trx - s.rx) * .25;
    glanzSet(el, s.x, s.y, s.i);
    // beim Neigen etwas kleiner, damit die vordere Kante nicht aus dem Fenster ragt und abgeschnitten wird
    if (big) { const k = Math.min(1, (Math.abs(s.rx) + Math.abs(s.ry)) / 12); el.style.transform = k > .004 ? `scale(${(1 - .06 * k).toFixed(3)}) rotateY(${s.ry.toFixed(2)}deg) rotateX(${s.rx.toFixed(2)}deg)` : ''; }
    if (!s.on && s.i < .004 && Math.abs(s.rx) + Math.abs(s.ry) < .05) { glanzSet(el, s.x, s.y, 0); GLANZ.delete(el); continue; }
  }
  if (GLANZ.size) glanzRaf = requestAnimationFrame(glanzTick);
}
function glanzInit() {
  const at = (e, el) => { const r = el.getBoundingClientRect(); return [Math.max(0, Math.min(1, (e.clientX - r.left) / r.width)), Math.max(0, Math.min(1, (e.clientY - r.top) / r.height))]; };
  let cur = null;
  const leave = () => { if (cur) { const s = GLANZ.get(cur); glanzAim(cur, s ? s.tx : .5, s ? s.ty : .5, false); cur = null; } };
  const track = e => {
    if (e.pointerType !== 'mouse' && e.type === 'pointermove' && !e.pressure && !e.buttons) return;
    const el = e.target.closest && e.target.closest(GLANZ_SEL);
    if (el !== cur) leave();
    if (!el || el.classList.contains('ghost')) return;
    cur = el; const [x, y] = at(e, el); glanzAim(el, x, y, true);
  };
  document.addEventListener('pointerdown', track, {passive: true});
  document.addEventListener('pointermove', track, {passive: true});
  document.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') leave(); }, {passive: true});
  document.addEventListener('pointercancel', leave, {passive: true});
  document.addEventListener('pointerout', e => { if (cur && e.pointerType === 'mouse' && !cur.contains(e.relatedTarget)) leave(); }, {passive: true});
}
// Beim Ziehen einer Karte aufs Spielfeld: Die Karte fängt das Licht, je nachdem wohin man sie bewegt
function glanzDrag(g, x, y, x0, y0) {
  if (!g || !/\bv-(foil|full|alt)\b/.test(g.className)) return;
  const gx = .5 + Math.max(-.5, Math.min(.5, (x - x0) / 260)), gy = .5 + Math.max(-.5, Math.min(.5, (y - y0) / 420));
  glanzSet(g, gx, gy, .85);
}

/* ================= Sammlung: Varianten, die man besitzt, und das gewählte Design ================= */
// STORY.coll[Name] = {foil: 1, full: 1, alt: 1}, STORY.cvar[Name] = gewählte Variante. Normal (G) besitzt jeder.
const VARIANT_NAMES = {'': 'Normal', foil: 'Glitzer', full: 'Vollbild', alt: 'Legendär'};
const collOwned = (n, v) => !v || !!(STORY.coll && STORY.coll[n] && STORY.coll[n][v]);
function collAdd(n, v) {
  STORY.coll = STORY.coll || {}; const e = STORY.coll[n] = STORY.coll[n] || {};
  if (e[v]) return false;
  e[v] = 1; return true;
}
function cardVariant(c) {
  const v = STORY.cvar && STORY.cvar[c.n];
  return v && collOwned(c.n, v) && (v !== 'alt' || ALT_ART[c.n]) ? v : '';
}
function setCardVariant(n, v) {
  if (!collOwned(n, v)) return false;
  STORY.cvar = STORY.cvar || {};
  if (v) STORY.cvar[n] = v; else delete STORY.cvar[n];
  saveStory(); return true;
}
// Welche Varianten es von einer Karte gibt
const cardVariants = n => ['', 'foil', 'full'].concat(ALT_ART[n] ? ['alt'] : []);

/* ================= Booster ================= */
// Kein Glücksspiel für Echtgeld: Booster gibt es nur für erspielte Münzen oder aus Truhen.
// Dritter Platz: 5 % Legendär, 45 % Vollbild, sonst Glitzer. Die ersten beiden sind immer Glitzer.
const BOOSTER = {price: 60, alt: 0.05, full: 0.45, pity: 0.5, dup: {foil: 10, full: 25, alt: 100}};
// Viertes Fach: Vorteilspaket mit drei zufälligen Boostern, 20 % günstiger
const BUNDLE = {n: 3, pct: 20};
const bundleBase = () => BUNDLE.n * BOOSTER.price, bundlePrice = () => Math.round(bundleBase() * (100 - BUNDLE.pct) / 100);
const BOOSTER_DECK = {2: 'keller', 3: 'wald', 4: 'strand', 5: 'meer', 6: 'urwald'};
// Welten, deren Booster man bekommen kann: Grunddeck immer, die anderen, sobald ihr Deck freigeschaltet ist
const BOOSTER_SLOTS = 4;
const boosterAll = () => Object.keys(TC_WORLD).map(Number).sort((a, b) => a - b);
const boosterWorlds = () => boosterAll().filter(w => w === 1 || (typeof deckById === 'function' && deckById(BOOSTER_DECK[w]) && deckById(BOOSTER_DECK[w]).unlocked()));
const boosterPool = w => [...new Set(cardPool().filter(p => (p.tpl.w || 1) === w).map(p => p.tpl.n))];
const boostersWaiting = () => STORY.boosters || [];
function grantBooster(w) { (STORY.boosters = STORY.boosters || []).push(w); saveStory(); }
// Sammelstand einer Welt
function collStats(w) {
  const pool = boosterPool(w), cnt = v => pool.filter(n => collOwned(n, v)).length;
  return {n: pool.length, foil: cnt('foil'), full: cnt('full'), alt: pool.filter(n => ALT_ART[n] && collOwned(n, 'alt')).length, altN: pool.filter(n => ALT_ART[n]).length};
}
// Alles gesammelt (jede Karte in Glitzer und Vollbild, alle alternativen Artworks): ein Booster brächte nur noch Münzen
function collComplete(w) { const c = collStats(w); return c.n > 0 && c.foil === c.n && c.full === c.n && c.alt === c.altN; }
// Welten, aus denen es Booster gibt: freigeschaltet und noch nicht komplett gesammelt
const boosterEligible = () => boosterWorlds().filter(w => !collComplete(w));
// Vier Booster aus zufälligen Welten: erst jede Welt einmal, doppelt nur, wenn es weniger als vier Welten gibt
function boosterPick(eligible, n = BOOSTER_SLOTS, r = Math.random) {
  const out = []; if (!eligible.length) return out;
  while (out.length < n) {
    const bag = eligible.slice();
    for (let i = bag.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [bag[i], bag[j]] = [bag[j], bag[i]]; }
    for (const w of bag) if (out.length < n) out.push(w);
  }
  return out.slice(0, n);
}
// Booster-Regal im Krämerladen: drei einzelne Booster und im vierten Fach das Vorteilspaket (drei Booster, 20 % günstiger).
// Gekauft ist ein Fach bis morgen leer. Wird tagsüber eine Welt komplett oder neu freigeschaltet, werden nur freie Fächer neu belegt.
const SINGLE_SLOTS = BOOSTER_SLOTS - 1;
function boosterShop() {
  const d = dailyState(), el = boosterEligible(), key = el.join(',');
  let sh = d.bShop, dirty = false;
  if (!sh || sh.day !== d.day) { sh = d.bShop = {day: d.day, key, slots: boosterPick(el, SINGLE_SLOTS).map(w => ({w, sold: false})), bundle: {ws: boosterPick(el, BUNDLE.n), sold: false}}; dirty = true; }
  // Stand von vorher (vier Einzelfächer): viertes Fach wird zum Vorteilspaket
  if (!sh.bundle) { sh.slots = sh.slots.slice(0, SINGLE_SLOTS); sh.bundle = {ws: boosterPick(el, BUNDLE.n), sold: false}; dirty = true; }
  if (sh.key !== key) {
    const keep = sh.slots.filter(s => s.sold || el.includes(s.w)), cand = boosterPick(el, SINGLE_SLOTS * 2);
    for (const w of cand) { if (keep.length >= SINGLE_SLOTS) break; if (!keep.some(s => s.w === w)) keep.push({w, sold: false}); }
    // doppelt nur, wenn es nicht anders geht, und dann gleichmäßig verteilt
    while (el.length && keep.length < SINGLE_SLOTS) { const cnt = w => keep.filter(s => s.w === w).length, min = Math.min(...el.map(cnt)), opt = el.filter(w => cnt(w) === min); keep.push({w: opt[Math.floor(Math.random() * opt.length)], sold: false}); }
    if (!sh.bundle.sold && sh.bundle.ws.some(w => !el.includes(w))) sh.bundle.ws = boosterPick(el, BUNDLE.n);
    sh.slots = keep; sh.key = key; dirty = true;
  }
  if (dirty) saveDaily();
  return sh;
}
function boosterOffers() { return boosterShop().slots.map((s, i) => ({w: s.w, sold: s.sold, i})); }
function boosterBundle() { const b = boosterShop().bundle; return b && b.ws.length ? {ws: b.ws, sold: b.sold, price: bundlePrice(), base: bundleBase()} : null; }
function buyBooster(i) {
  const o = boosterOffers()[i]; if (!o || o.sold) return 'none';
  if (STORY.coins < BOOSTER.price) return 'poor';
  STORY.coins -= BOOSTER.price; dailyState().bShop.slots[i].sold = true; saveDaily(); grantBooster(o.w); return 'ok';
}
function buyBundle() {
  const b = boosterBundle(); if (!b || b.sold) return 'none';
  if (STORY.coins < b.price) return 'poor';
  STORY.coins -= b.price; dailyState().bShop.bundle.sold = true; saveDaily(); b.ws.forEach(grantBooster); return 'ok';
}
// Einen Booster öffnen: 2 Glitzer, dazu ein dritter Platz mit Glitzer, Vollbild oder Legendär (siehe BOOSTER). Jeder Platz zieht mit 50 % aus fehlenden Karten.
// Doppelte werden zu Münzen. Neue Varianten werden gleich als Design gewählt, wenn die Karte bisher normal gespielt wurde.
function openBooster(r = Math.random) {
  const list = STORY.boosters || []; if (!list.length) return null;
  const w = list.shift(), pool = boosterPool(w), picked = new Set(), out = [];
  const pick = (v, from) => {
    const free = from.filter(n => !picked.has(n)), miss = free.filter(n => !collOwned(n, v)), src = miss.length && r() < BOOSTER.pity ? miss : free;
    const n = src[Math.floor(r() * src.length)]; picked.add(n); return n;
  };
  const alts = pool.filter(n => ALT_ART[n]), roll = r();
  const third = alts.length && roll < BOOSTER.alt ? 'alt' : roll < BOOSTER.alt + BOOSTER.full ? 'full' : 'foil';
  ['foil', 'foil', third].forEach(v => {
    const n = pick(v, v === 'alt' ? alts : pool), isNew = collAdd(n, v), coins = isNew ? 0 : BOOSTER.dup[v];
    if (isNew && !(STORY.cvar && STORY.cvar[n])) { STORY.cvar = STORY.cvar || {}; STORY.cvar[n] = v; }
    else if (isNew && (v === 'alt' || (v === 'full' && STORY.cvar[n] === 'foil'))) STORY.cvar[n] = v;
    STORY.coins += coins; out.push({n, v, dup: !isNew, coins});
  });
  saveStory();
  return {w, cards: out, coins: out.reduce((s, x) => s + x.coins, 0)};
}

/* ================= Designauswahl auf der Kartenseite ================= */
// Unter der großen Karte (nur in der Kartenübersicht): Normal, Glitzer, Vollbild, Legendär. Gesperrte lassen sich ansehen, aber nicht wählen.
function cvSelectHTML(c, pv) {
  const cur = cardVariant(c), w = TC_WORLD[c.w || 1] || TC_WORLD[1];
  const btns = cardVariants(c.n).map(v => {
    const own = collOwned(c.n, v), on = (pv != null ? pv : cur) === v;
    return `<button type="button" class="cv-b${on ? ' on' : ''}${own ? '' : ' lock'}${cur === v ? ' sel' : ''}" data-cvar="${v}" data-cvn="${esc(c.n)}" aria-pressed="${on}">` +
      `<i class="cv-r" data-rar="${TC_VAR_RAR[v]}">${'GSEL'[TC_VAR_RAR[v] - 1]}</i><span>${VARIANT_NAMES[v]}</span>${own ? (cur === v ? '<small>Gewählt</small>' : '<small>Wählen</small>') : '<small>Fehlt</small>'}</button>`;
  }).join('');
  const shown = pv != null ? pv : cur;
  const note = collOwned(c.n, shown) ? '' : `<p class="cv-note">Noch nicht in deiner Sammlung. ${shown === 'alt' ? 'Mit viel Glück' : 'Zu finden'} in Boostern der Welt „${w.n}“.</p>`;
  return `<div class="cvsel">${btns}</div>${note}`;
}

/* ================= Booster öffnen ================= */
const BOOSTER_LOOK = {1: 'grund', 2: 'keller', 3: 'wald', 4: 'strand', 5: 'meer', 6: 'urwald'};
// Booster-Packung: Bild je Welt (art/booster-*.webp), Weltname auf dem goldenen Banner.
// Der gezackte obere Rand ist ein eigener Ausschnitt desselben Bildes, damit er beim Öffnen abreißen kann.
function boosterPackHTML(w, cls = '') {
  const wd = TC_WORLD[w], src = `art/booster-${BOOSTER_LOOK[w]}.webp`;
  return `<span class="bpack w-${BOOSTER_LOOK[w]}${cls}" style="--bimg:url('${src}')"><img class="bpk-body" src="${src}" alt="" draggable="false">` +
    `<img class="bpk-top" src="${src}" alt="" draggable="false"><b class="bpk-name">${esc(wd.n)}</b><span class="bpk-shine"></span></span>`;
}
// Overlay: Booster wackelt, reißt auf, drei Karten fliegen verdeckt heraus und drehen sich nacheinander um.
// Doppelte bekommen einen Stempel, ihre Münzen fliegen nach oben.
function showBooster(onDone) {
  const w0 = boostersWaiting()[0]; if (!w0 || document.querySelector('.bstov')) return;
  const el = document.createElement('div'); el.className = 'bstov';
  el.innerHTML = `<div class="bst-rays" aria-hidden="true"><i></i></div><div class="bst-box"><span class="bst-name">Booster ${esc(TC_WORLD[w0].n)}</span>` +
    `<button type="button" class="bst-pack idle" aria-label="Booster öffnen">${boosterPackHTML(w0)}</button>` +
    `<p class="bst-hint">Tippe auf den Booster!</p><div class="bst-cards"></div><div class="bst-sum" hidden></div>` +
    `<div class="bst-acts" hidden></div><button type="button" class="bst-later">Später öffnen</button></div>`;
  document.body.appendChild(el); if (typeof Snd !== 'undefined') Snd.sfx('deal');
  const close = () => { el.remove(); onDone && onDone(); };
  el.querySelector('.bst-later').addEventListener('click', close);
  const pack = el.querySelector('.bst-pack');
  pack.addEventListener('click', () => {
    if (pack.disabled) return; pack.disabled = true;
    el.querySelector('.bst-hint').hidden = true; el.querySelector('.bst-later').hidden = true;
    pack.classList.remove('idle'); pack.classList.add('shake');
    if (typeof Snd !== 'undefined') Snd.sfx('foil'); if (typeof buzz === 'function') buzz([20, 60, 20, 60, 30]);
    const fast = typeof UI !== 'undefined' && UI.reduce;
    setTimeout(() => {
      const res = openBooster(); if (!res) { close(); return; }
      pack.classList.remove('shake'); pack.classList.add('torn'); el.classList.add('open');
      if (typeof Snd !== 'undefined') { Snd.sfx('tear'); setTimeout(() => Snd.sfx('whoosh'), 250); }
      const box = el.querySelector('.bst-cards');
      box.innerHTML = res.cards.map((x, i) => `<button type="button" class="bst-card r-${x.v}" style="--i:${i}" data-bcard="${esc(x.n)}" data-bv="${x.v}">` +
        `<span class="bst-in"><span class="bst-back w-${TC_WORLD[res.w].s}"><img class="bb-co" src="icons/welt-${TC_WORLD[res.w].s}.webp" alt=""><img class="bb-wm" src="art/logo-klein.webp" alt=""></span>` +
        `<span class="bst-front">${tcHTML(POOLCAT[x.n] || CATALOG[x.n], x.v)}${x.dup ? `<span class="bst-dup">Doppelt</span><span class="bst-coin"><img src="icons/muenze-voll.png" alt="">+${x.coins}</span>` : '<span class="bst-new">Neu</span>'}</span></span></button>`).join('');
      // Der Spieler dreht jede Karte selbst um (in beliebiger Reihenfolge). Die dritte Karte (Vollbild bzw. Legendär) bekommt den großen Auftritt.
      const hint = el.querySelector('.bst-hint');
      const flip = (i, charged) => {
        const b = box.children[i]; if (!b || b.classList.contains('flip') || b.classList.contains('charge')) return;
        const x = res.cards[i], last = i === res.cards.length - 1;
        // Die seltene dritte Karte: erst zittern und Trommelwirbel, dann aufdecken
        if (last && !charged && !fast) { b.classList.add('charge'); if (typeof Snd !== 'undefined') Snd.sfx('roll', x.v === 'alt' ? 1.1 : 0.7); if (typeof buzz === 'function') buzz([15, 40, 15, 40, 15, 40]);
          setTimeout(() => { b.classList.remove('charge'); flip(i, true); }, x.v === 'alt' ? 1100 : 750); return; }
        b.classList.add('flip');
        if (typeof Snd !== 'undefined') Snd.sfx(x.v === 'alt' ? 'revealL' : x.v === 'full' ? 'revealE' : 'revealS');
        if (last && typeof buzz === 'function') buzz(x.v === 'alt' ? [60, 40, 120] : [40, 30, 60]);
        if (last && x.v !== 'foil') { el.classList.add('peak', 'peak-' + x.v); if (typeof Particles !== 'undefined') { const r = b.getBoundingClientRect(); Particles.burst(r.left + r.width / 2, r.top + r.height / 2, x.v === 'alt' ? 60 : 30, 1.2); } }
        if (x.dup) setTimeout(() => { b.classList.add('dup'); if (typeof Snd !== 'undefined') { Snd.sfx('stamp'); setTimeout(() => Snd.sfx('coin'), 380); } }, fast ? 0 : last ? 900 : 420);
        if (box.querySelectorAll('.bst-card:not(.flip)').length === 0) { hint.hidden = true; setTimeout(finish, fast ? 0 : 900); }
      };
      box.querySelectorAll('.bst-card').forEach((b, i) => b.addEventListener('click', e => { if (!b.classList.contains('flip')) { e.stopPropagation(); flip(i); } }));
      const finish = () => {
        const nNew = res.cards.filter(x => !x.dup).length, sum = el.querySelector('.bst-sum'), acts = el.querySelector('.bst-acts');
        sum.innerHTML = `${nNew ? `<b>${nNew} ${nNew === 1 ? 'neue Karte' : 'neue Karten'}</b>` : '<b>Nur Doppelte</b>'}${res.coins ? `<span>Für Doppelte gibt es stattdessen <img src="icons/muenze-voll.png" alt="">${res.coins} Münzen.</span>` : ''}<small>Tippe auf eine Karte, um sie groß anzusehen.</small>`;
        const more = boostersWaiting().length;
        acts.innerHTML = (more ? `<button type="button" class="btn primary" data-bnext>Nächsten öffnen (${more})</button>` : '') + `<button type="button" class="btn${more ? '' : ' primary'}" data-bdone>Fertig</button>`;
        sum.hidden = false; acts.hidden = false;
        acts.querySelector('[data-bdone]').addEventListener('click', close);
        const nx = acts.querySelector('[data-bnext]'); if (nx) nx.addEventListener('click', () => { el.remove(); showBooster(onDone); });
      };
      setTimeout(() => { box.classList.add('ready'); hint.textContent = 'Tippe auf eine Karte, um sie umzudrehen!'; hint.hidden = false; }, fast ? 0 : 700);
    }, fast ? 50 : 900);
  });
  // Aufgedeckte Karte antippen: groß ansehen
  el.addEventListener('click', e => {
    const b = e.target.closest('.bst-card.flip'); if (!b || e.target.closest('.tc-chip')) return;
    if (typeof openSheet === 'function') openSheet({id: 'card', cname: b.dataset.bcard, pv: b.dataset.bv, look: true});
  });
}
