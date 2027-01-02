self.BO_SIM_STAMP = 'fe85caf2428c';





(function (root) {
  'use strict';
  const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
  const lineOf = m => (m && m.Line) || m;

  function sig(l) {
    if (l.Rule) { const a = l.Args || {}; return 'R:' + l.Rule + '|' + Object.keys(a).filter(k => k !== 'v' && k !== 'look').sort().map(k => k + '=' + a[k]).join(',') + '|' + arr(l.Tags).join(','); }
    return [l.Stat, arr(l.Types).join(','), arr(l.Tags).join(','), l.Of || '', arr(l.When).join(','), arr(l.From).join(','), l.To || '', l.Per || '', l.PerStack || '', l.Read || '', l.N != null ? l.N : ''].concat(l.Pool && l.Pool !== 'life' ? l.Pool : [], l.Stat === 'repeats' && l.Share != null ? 'share' + l.Share : [], l.Also ? 'also ' + l.Also : [], l.Except ? 'except ' + l.Except : []).join('|'); // Share: since Patch 131 a repeat names its own, and one without it would borrow "for 20% of the hit".  Pool: Ar leeches Mana and was worded as Life until 28 Dec 2026. Also, Except: Patch 133 ("You and your Minions deal 7% less Damage" is no wording for your own line)
  }

  const numRe = v => { const s = String(v).replace('.', '\\.'), k = +v >= 1000 && Number.isInteger(+v) ? '(?:' + s + '|' + (+v).toLocaleString('en-US') + ')' : s; return new RegExp('(^|[^\\d.,]|[^\\d],)' + k + '(?![\\d.]|,\\d)'); };

  function pattern(l, text) {
    const v = l.Rule ? (l.Args || {}).v : l.V;
    if (v == null) return text;
    if (Array.isArray(v)) { const m = /\(\d+(?:\.\d+)? to \d+(?:\.\d+)?\)/.exec(text); if (m) return text.replace(m[0], '{v}'); if (v[0] === v[1] && numRe(Math.abs(v[0])).test(text)) return text.replace(numRe(Math.abs(v[0])), '$1{v}'); return null; }
    for (const n of [Math.abs(v), Math.round(Math.abs(v)), Math.floor(Math.abs(v))]) if (numRe(n).test(text)) {
      let t = text.replace(numRe(n), '$1{v}');
      if (l.V2 != null && numRe(Math.abs(l.V2)).test(t)) t = t.replace(numRe(Math.abs(l.V2)), '$1{v2}');
      return t;
    }
    return null;
  }


  function learn(GD) {
    const seen = {}, add = (m, text) => {
      const l = lineOf(m); if (!l || !(l.Stat || l.Rule) || !text) return;
      const p = pattern(l, text); if (!p) return;
      const v = l.Rule ? (l.Args || {}).v : l.V, k = sig(l) + ((Array.isArray(v) ? v[0] : v) < 0 ? '-' : '');
      (seen[k] = seen[k] || {})[p] = ((seen[k] || {})[p] || 0) + 1;
    };

    const split = (mods, text) => {
      mods = mods || []; if (!text || !mods.length) return;
      for (const sep of [' | ', '  ·  ']) { const parts = String(text).split(sep); if (parts.length === mods.length) { mods.forEach((m, i) => add(m, parts[i])); return; } }
      if (mods.length === 1) add(mods[0], text);
    };
    for (const n of Object.values(GD.nodes || {})) split(n.Mods, n.Text);
    for (const u of Object.values(GD.uniques || {})) for (const m of u.Mods || []) add(m, m.Text);
    for (const o of Object.values(GD.oaths || {})) split(o.Mods, o.Text);
    for (const c of Object.values((GD.dragon || {}).raw || (GD.dragon || {}).classes || {})) for (const n of c.Nodes || []) split(n.Mods, n.Text);
    for (const r of GD.runewords || []) for (const m of r.Mods || []) if (m && m.Text) add(m, m.Text);
    for (const m of GD.mythicLines || []) if (m && m.Text) add(m, m.Text);
    const out = {};
    for (const k of Object.keys(seen)) out[k] = Object.entries(seen[k]).sort((a, b) => b[1] - a[1])[0][0];
    return out;
  }

  const cap = s => String(s || '').replace(/_/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase());
  const fmt = v => Array.isArray(v) ? (v[0] === v[1] ? fmtN(v[0]) : '(' + fmtN(v[0]) + ' to ' + fmtN(v[1]) + ')') : fmtN(v);
  const fmtN = v => typeof v === 'number' ? String(Math.round(Math.abs(v) * 100) / 100) : String(v);


  const engineN = size => size > 0 ? +(1035 / size).toPrecision(2) : 0;
  const ENGINE_WHO = { '': 'Your Skills', attack: 'Attacks', spell: 'Spells', melee: 'Melee Skills', holy: 'Holy Skills', golem: 'Golems', minion: 'Minions', holy_elemental: 'Holy Elementals' };
  const ENGINE_READ = { armour: ' Armour', evasion: ' Evasion Rating', energy_shield: ' maximum Energy Shield', life: ' maximum Life', mana: ' maximum Mana', strength: ' Strength', dexterity: ' Dexterity', intelligence: ' Intelligence',
    fortify: ' Fortify', block: '% Chance to Block', attack_speed: '% increased Attack Speed', cast_speed: '% increased Cast Speed', minion_life: ' maximum Life of your Golem' };
  function engineText(l, size) {
    const n = l.N || engineN(size), who = ENGINE_WHO[arr(l.Tags).join()], read = ENGINE_READ[l.Read];
    return n >= 0.1 && who && read ? who + ' gain ' + fmt(l.Part || 1) + '% of Base Damage as extra ' + arr(l.Types).map(t => cap(t) + ' ').join('') + 'Damage for every ' + n.toLocaleString('en-US') + read : '';
  }



  const NTH = ['', '', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth', 'eleventh', 'twelfth'], nth = n => NTH[n] || n + 'th';
  const BODY_TAGS = ['minion', 'golem', 'companion', 'totem', 'zombie', 'skeleton warrior', 'skeletal mage', 'holy elemental'], bodies = b => /Totems/.test(b) && !/Ballistas/.test(b) ? b.replace('Totems', 'Totems and Ballistas') : b;
  const EVENTS = { crit: 'When you critically strike', kill: 'When you kill', hit: 'When you hit', use: 'When you use a Skill', move: 'On a roll or Movement Skill (4 s cooldown)', block: 'When you Block', evade: 'When you Evade', warcry: 'When you Warcry',
    sheathe: 'When you Sheathe', vowbreak: 'When you break a Vow', 'when hit': 'When you are hit', 'ailing death': 'When an enemy dies' };
  const SPREADS = { ignite: 'Ignites', poison: 'Poisons', bleed: 'Bleeds', shock: 'Shock' };
  function ruleText(l, v) {
    const a = l.Args || {}, ev = String(a.event || ''), tag = String(a.tags || '').toLowerCase(), num = v != null ? fmt(v) : '', m = a.m ? ' within ' + a.m + ' m' : '';
    const who = !tag ? '' : BODY_TAGS.includes(tag) ? ' of your ' + bodies(cap(tag) + 's') : ' with ' + ({ slam: 'Slams', spell: 'Spells', attack: 'Attacks' }[tag] || cap(tag) + ' Skills');
    const when = ev === 'nth hit' ? 'Every ' + nth(a.n) + ' hit' + who : ev === 'nth use' ? 'Every ' + nth(a.n) + (tag === 'slam' ? ' Slam' : ' Skill') + ' you use' : ev === 'nth poison' ? 'Every ' + a.n + ' Poisons on one enemy' : /^When /.test(ev) ? ev : EVENTS[ev];
    const only = !a.only ? '' : /around/.test(a.only) ? ', only to ' + a.only : ', only against ' + String(a.only).replace(/ enemies$/, '').replace(/^[a-z]/, c => c.toUpperCase()) + ' enemies';
    const perSecond = " of your Skill's Damage per second";
    if (l.Rule === 'splash') return num && 'Hits' + who + ' also strike ' + (a.n ? a.n + ' ' : '') + (a.n === 1 ? 'enemy' : 'enemies') + m + ' for ' + num + '% of the hit';
    if (!when) return '';
    switch (l.Rule) {
      case 'burst_on': {
        const as = ' as ' + cap(a.type) + ' Damage'; if (!num || ev === 'kill' || (tag && !/^nth (hit|use)$/.test(ev))) return ''; // the game words a kill's burst another way
        if (ev === 'nth hit') return when + ' bursts for ' + num + '% of it' + as + m + only;
        return when + ', a burst deals ' + num + '%' + (['crit', 'use', 'nth use', 'nth poison'].includes(ev) ? ' of that hit' + as : perSecond) + m + only;
      }
      case 'strike_at_once': return ev === 'crit' ? '' : when + ', all your ' + bodies(String(a.bodies)) + (num ? ' strike once together, for ' + num + '%' + (ev === 'nth use' ? ' of the Damage of that use' : perSecond) : ' strike at once');
      case 'stack_on': return /bleeds/i.test(a.stack) ? '' : num && when + ', you gain ' + num + ' ' + cap(a.stack);
      case 'hallow': return when + ', the ground' + m + ' is hallowed for ' + a.s + ' seconds';
      case 'spread': { const of = SPREADS[String(a.of).toLowerCase()]; return ev === 'ailing death' && of ? when + ', your ' + of + ' on it ' + (of === 'Shock' ? 'jumps' : 'jump') + ' to ' + a.n + (a.n === 1 ? ' enemy' : ' enemies') + m : ''; }
      case 'leave_corpse': return when + ', ' + (a.what || 'a corpse') + ' is left behind' + (a.max ? ', ' + a.max + ' at most' : ''); // Kindled Remains names neither: "Every eighth hit, a corpse is left behind."
      case 'call_on': return num && when + (/^[aeiou]/i.test(a.helper) ? ', an ' : ', a ') + a.helper + ' fights for you for ' + a.s + ' seconds, ' + a.max + ' at most. It strikes with each of your uses for ' + num + '% of the Damage of that use';
      case 'entropy_set_off': return when + ', all Entropy' + m + ' bursts at once';
    }
    return '';
  }


  const list = a => a.length > 1 ? a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1] : a.join('');
  const ONE_WORD = { spell: 'Spells', attack: 'Attacks', slam: 'Slams' };
  const skillsOf = t => { const a = arr(t), last = a.find(x => ONE_WORD[x]); return last ? a.filter(x => x !== last).map(cap).concat(ONE_WORD[last]).join(' ') : a.map(cap).join(' ') + ' Skills'; };
  const WHEN = { enemy_shocked: 'against Shocked enemies', enemy_burning: 'against Burning enemies', enemy_sentenced: 'against Sentenced enemies', enemy_far: 'against enemies beyond 7 m',
    enemy_big: 'against Rare, Unique and Guardian enemies', 'you_wield=shield': 'while you wield a Shield' };
  const LAY = { bleed: 'cause Bleeding', ignite: 'Ignite', poison: 'Poison', shock: 'Shock', chill: 'Chill' }, POOL = { life: 'Life', mana: 'Mana', energy_shield: 'Energy Shield' };

  const CHAIN = ['physical', 'lightning', 'cold', 'fire', 'poison'], fromAll = l => CHAIN.every(t => arr(l.From).includes(t) || (l.Stat === 'change_type' && t === l.To));

  function plain(l, v, v2) {
    const types = arr(l.Types).map(cap).join(', '), tags = arr(l.Tags).map(cap).join(' '), who = tags ? ' with ' + skillsOf(l.Tags) : '';
    const cond = arr(l.When), when = !cond.length ? '' : cond.every(w => WHEN[w]) ? ' ' + cond.map(w => WHEN[w]).join(' ') : ' (' + cond.map(w => w.replace(/[_=]/g, ' ')).join(', ') + ')';
    const body = BODY_TAGS.includes(tags.toLowerCase()) ? tags + 's' : '';
    if (l.Rule) { const a = l.Args || {}, said = ruleText(l, v); if (said) return said; return cap(l.Rule) + (v != null ? ' ' + fmt(v) : '') + ': ' + Object.keys(a).filter(k => k !== 'look').map(k => k + ' ' + a[k]).join(', '); }
    switch (l.Stat) {
      case 'added': return 'Adds ' + fmt(v) + ' to ' + fmt(v2 != null ? v2 : v) + ' ' + (types || 'Physical') + ' Damage' + (tags ? ' to ' + skillsOf(l.Tags) : '') + when;
      case 'weapon_added': return 'Adds ' + fmt(v) + ' to ' + fmt(v2 != null ? v2 : v) + ' ' + (types || 'Physical') + ' Damage (this weapon)';
      case 'weapon_damage_inc': return fmt(v) + '% increased Damage of this weapon';
      case 'item_defences_inc': return fmt(v) + '% increased Defences of this item' + (DEFENCE_ON[l.On] ? ' (' + DEFENCE_ON[l.On] + ' base)' : '');
      case 'damage_inc': return fmt(v) + (+v < 0 ? '% reduced ' : '% increased ') + (types ? types + ' ' : '') + 'Damage' + who + when;
      case 'damage_more': return fmt(v) + (+v < 0 ? '% less ' : '% more ') + (types ? types + ' ' : '') + 'Damage' + who + when;
      case 'max_resist': return '+' + fmt(v) + '% to maximum ' + types + ' Resistance';
      case 'resist': return '+' + fmt(v) + '% to ' + list(arr(l.Types).map(t => cap(t) + ' Resistance')) + when;
      case 'gem_level': return '+' + fmt(v) + ' to Level of all ' + (tags ? tags + ' ' : '') + 'Skill Gems';
      case 'crit_multi': return '+' + fmt(v) + '% to Critical Strike Multiplier' + who + when;
      case 'crit_chance_inc': return fmt(v) + (+v < 0 ? '% reduced ' : '% increased ') + 'Critical Strike Chance' + who + when;
      case 'gain_as_extra': return (body ? body + ' gain ' : 'Gain ') + fmt(v) + '% of Base ' + (fromAll(l) ? 'Damage' : list(arr(l.From).map(t => cap(t) + ' Damage'))) + ' as extra ' + cap(l.To) + ' Damage' + (body ? '' : who);
      case 'change_type': return fmt(v) + '% of ' + (fromAll(l) ? 'all Damage' : list(arr(l.From).map(t => cap(t) + ' Damage'))) + who + ' becomes ' + cap(l.To) + ' Damage';
      case 'cooldown_recovery': return 'Cooldowns' + who + ' run ' + fmt(v) + '% faster' + when; // the game's words up to build 129; 130 has them with Movement Skills only
      case 'gold_find': return fmt(v) + '% increased Gold found';
      case 'repeats': return (body || (tags ? skillsOf(l.Tags) : types ? types + ' Skills' : 'Your Skills')) + ' repeat +' + fmt(v) + ' time' + (+v === 1 ? '' : 's') + ' for ' + (l.Share != null ? l.Share : 35) + '% of the hit';
      case 'leech': return 'Leech ' + fmt(v) + '% of maximum ' + (POOL[l.Pool] || 'Life') + ' for each second you use ' + (tags ? skillsOf(l.Tags) : 'your Skills') + when;
      case 'ailment_chance': return fmt(v) + '% chance to ' + (LAY[l.Of] || 'lay ' + cap(l.Of)) + ' on Hit' + who + when;
      case 'effect_inc': return fmt(v) + (+v < 0 ? '% reduced ' : '% increased ') + 'Effect of ' + cap(l.Of) + when;
      case 'armour': return '+' + fmt(v) + ' to Armour' + when;
      case 'evasion': return '+' + fmt(v) + ' to Evasion Rating' + when;
      case 'penetration': return 'Damage Penetrates ' + fmt(v) + '% ' + (isElemental(l) ? 'Elemental Resistances' : types ? list(arr(l.Types).map(t => cap(t) + ' Resistance')) : 'Resistance of every kind') + who + when;
      case 'speed': if (+v < 0 && !body) return fmt(v) + '% reduced ' + (tags === 'Attack' ? 'Attack Speed' : tags === 'Spell' ? 'Cast Speed' : 'Attack and Cast Speed' + who) + when; if (body) return body + ' have ' + fmt(v) + '% increased Attack, Cast and Movement Speed' + when; break;
      case 'engine': return engineText(l, +v) || (tags ? tags + ' Skills' : 'Your Skills') + ' gain extra ' + (types ? types + ' ' : '') + 'Damage from ' + cap(l.Read) + ' (' + fmt(v) + ')';
    }
    return cap(l.Stat) + (v != null ? ' ' + fmt(v) : '') + (l.Of ? ' (' + cap(l.Of) + ')' : '') + (types ? ' [' + types + ']' : '') + who + when;
  }

  const DEFENCE_ON = { Armour: 'pure Armour', 'EnergyShield Evasion': 'Evasion or Energy Shield', EvasionMixed: 'mixed Evasion' };
  const TURNED = { increased: 'reduced', reduced: 'increased', more: 'less', less: 'more', faster: 'slower', slower: 'faster', '+': '-' };


  function text(GD, m, v, v2) {
    const l = lineOf(m);
    if (!l) return { text: '', ours: false };
    if (v == null && m.Text) return { text: m.Text, ours: false };
    const own = l.Rule ? (l.Args || {}).v : l.V;
    if (v == null) v = own; if (v2 == null) v2 = l.V2;
    const first = Array.isArray(v) ? v[0] : v, T = GD.lineTexts || {};
    let p = (first < 0 && T[sig(l) + '-']) || T[sig(l)];


    if (p && first < 0 && !T[sig(l) + '-']) { const q = p.replace(/^\+|\b(?:increased|reduced|more|less|faster|slower)\b/, w => TURNED[w]); p = q !== p ? q : null; }


    if (p && (v != null || !p.includes('{v}')) && (!v2 || p.includes('{v2}'))) return { text: p.replace('{v}', fmt(v)).replace('{v2}', fmt(v2 == null ? v : v2)), ours: false };

    const ts = arr(l.Types);
    if (!l.Rule && ts.length === 1) for (const o of ['fire', 'cold', 'lightning', 'poison', 'physical']) {
      const q = o !== ts[0] && T[sig(Object.assign({}, l, { Types: [o] }))];
      if (q && q.includes(cap(o)) && (!v2 || q.includes('{v2}'))) return { text: q.split(cap(o)).join(cap(ts[0])).replace('{v}', fmt(v)).replace('{v2}', fmt(v2 == null ? v : v2)), ours: false };
    }
    return { text: plain(l, v, v2), ours: true };
  }



  const RULES = new WeakMap();
  function sameRule(GD, l) {
    if (!l.Rule) return l;
    let first = RULES.get(GD);
    if (!first) {
      RULES.set(GD, first = new Map());
      const all = o => Object.values(o || {}), see = a => { for (const m of arr(a)) { const x = lineOf(m); if (x && x.Rule && !first.has(sig(x))) first.set(sig(x), x); } };
      for (const n of all(GD.nodes)) see(n.Mods);
      for (const o of all(GD.oaths)) see(o.Mods);
      for (const b of all(GD.bases)) see(b.Implicits);
      for (const r of all(GD.runes)) { see(r.Weapon); see(r.Armour); }
      for (const p of all(GD.supports)) { see(p.Mods); see(p.Lines); }
      for (const k of all(GD.skills)) { see(k.Lines); for (const r of arr(k.AtLevel)) see(r.Lines); }
      for (const a of all(GD.affixes)) see(a.Line);
      for (const u of all(GD.uniques)) see(u.Mods);
      for (const w of arr(GD.runewords)) see(w.Mods);
      for (const c of all((GD.dragon || {}).raw)) { for (const a of all(c.Aspects)) see(a.Mods); for (const n of arr(c.Nodes)) see(n.Mods); }
    }
    return first.get(sig(l)) || l;
  }


  function say(GD, m, v, v2) {
    const l = lineOf(m); if (!l) return '';
    const own = l.Rule ? (l.Args || {}).v : l.V;
    if (v === undefined) v = Array.isArray(own) ? own[0] : +own || 0;
    if (v2 === undefined) v2 = l.V2 != null ? +l.V2 : Array.isArray(own) ? own[1] : 0;

return text(GD, sameRule(GD, l), v != null && (v !== 0 || own == null || typeof own === 'number') ? v : undefined, v2 || l.V2 != null ? v2 : undefined).text;
  }



  const value = e => { const l = e.l || e; return Array.isArray(l.V) ? (e.roll != null ? e.roll : (l.V[0] + l.V[1]) / 2) : +l.V || 0; };

  const standing = l => !arr(l.When).length && l.Per == null && l.PerStack == null && !arr(l.Tags).length;

  const hitTypes = l => arr(l.Types).filter(t => t !== 'chaos').map(cap);
  const ELEMENTS = ['fire', 'cold', 'lightning'], isElemental = l => arr(l.Types).length === 3 && ELEMENTS.every(t => l.Types.includes(t));

  const api = { engineN, sig, learn, text, plain, say, value, standing, hitTypes, isElemental };
  root.BOLines125 = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

;














(function (root) {
  'use strict';
  const TYPES = ['physical', 'fire', 'cold', 'lightning', 'poison', 'chaos']; // Copy stats order (its "min a/b/c/d/e" and "res" rows), chaos (Entropy) last
  const lc = s => String(s == null ? '' : s).toLowerCase();
  const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
  const TYPES_LC = new WeakMap(); // a line's Types in lower case (calcSkill typed)
  const zero = () => TYPES.map(() => 0);
  const sum = a => a.reduce((s, v) => s + v, 0);
  const lineOf = m => (m && m.Line) || m;

  const stepRow = (rows, x) => { let v = 0; for (const r of rows || []) if (x >= r[0]) v = r[1]; return v; };




  const lineRow = (rows, x) => { let p = null; for (const r of rows || []) { if (x < r[0]) return p ? p[1] + (r[1] - p[1]) * (x - p[0]) / (r[0] - p[0]) : 0; p = r; } return p ? p[1] : 0; };

  const num = (l, roll) => Array.isArray(l.V) ? (roll != null ? roll : (l.V[0] + l.V[1]) / 2) : +l.V || 0;





  function characterFromBuild(b) {
    b = b || {};
    return { classId: b.c || '', level: +b.l || 1, title: b.t || '', passives: arr(b.p).slice(), dragon: { aspect: b.da || '', nodes: arr(b.dn).slice() }, oaths: Object.assign({}, b.om || {}),
      bar: arr(b.h).slice(), skills: arr(b.s).map(s => ({ id: lc(s.k), level: +s.l || 1, supports: arr(s.u).map(lc) })),
      items: arr(b.g).map(g => ({ slot: g.s, base: lc(g.b), rarity: g.r || 'Normal', unique: lc(g.u), name: g.n || '', runes: arr(g.w).map(lc), affixes: arr(g.a).map(a => ({ id: lc(a.id || a.k), v: a.v, v2: a.v2 })), itemLevel: g.il, quality: g.q, x: g.x, y: g.y })) };
  }
  const itemIn = (ch, slot) => (ch.items || []).find(i => i.slot === slot);

  function wield(GD, ch) {
    const mh = itemIn(ch, 'MainHand'), oh = itemIn(ch, 'OffHand'), mb = mh && GD.bases[mh.base], ob = oh && GD.bases[oh.base], w = new Set();
    const cls = b => lc(b && b.Class), tags = b => arr(b && b.Tags).map(lc);

    if (!mb || ['fist', 'claw'].includes(cls(mb))) w.add('fists');
    if (mb) { w.add(cls(mb)); for (const t of tags(mb)) w.add(t); if (mb.bTwoHanded) w.add('two_handed'); if (cls(mb) === 'onehandsword') w.add('sword'); else w.delete('sword'); }




    if (ob) { w.add(cls(ob)); if (mb && tags(ob).includes('weapon')) w.add('two_weapons'); }
    if (mb && !ob && !mb.bTwoHanded) w.add('free_hand');
    return w;
  }






  const DEF_TAGS = ['armour', 'evasion', 'energyshield'], baseCache = new WeakMap();
  const ordinary = b => b.DropWeight == null || b.DropWeight > 0;
  const isMarked = b => !!b && arr(b.Tags).some(t => lc(t) === 'coretouched');
  function itemBase(GD, it) {
    const b = it && GD.bases[it.base], u = b && it.unique && GD.uniques[it.unique]; if (!u) return b;
    const level = +it.itemLevel || Math.max(+u.Level || 1, +b.Level || 1), key = b.Id + '|' + level;
    let m = baseCache.get(GD.bases); if (!m) baseCache.set(GD.bases, m = new Map());
    if (m.has(key)) return m.get(key);
    const defs = x => { const t = arr(x.Tags).map(lc); return DEF_TAGS.map(d => t.includes(d)).join(); }, own = defs(b);
    let best = null;
    for (const x of Object.values(GD.bases)) if (x.Slot === b.Slot && x.Class === b.Class && lc(x.TypeName) === lc(b.TypeName) && !x.bTwoHanded === !b.bTwoHanded && ordinary(x) && (+x.Level || 0) <= level && defs(x) === own && (!best || (+best.Level || 0) < (+x.Level || 0))) best = x;
    m.set(key, best || b); return best || b;
  }








  const inlayShares = GD => arr((((GD.cubeRecipes || {}).Rules || {}).Vows83 || {}).Shares);
  const shareAt = (GD, n) => { const s = inlayShares(GD); return s.length ? +s[Math.min(n, s.length - 1)] : 1; };





  const fullInlay = (GD, A, red) => { const V = ((GD.cubeRecipes || {}).Rules || {}).Vows83 || {}; return arr(V.Full).concat(arr((V.FullOf || {})[lc(red)])).some(g => lc(g) === lc(A.Group)); };
  const lessLevels = (v, k) => { if (k >= 0.9999 || !v) return v; if (Math.abs(v - Math.round(v)) > 1e-8) return Math.floor(v * k * 10 + 0.5) / 10; return Math.floor(v * k + 0.5) || Math.sign(v); };
  const scaleLine = (l, k) => { if (k === 1) return l; if (l.Stat === 'engine') return Object.assign({}, l, { Part: (l.Part || 1) * k }); const x = v => v == null ? v : l.Stat === 'gem_level' ? lessLevels(+v, k) : Array.isArray(v) ? v.map(n => n * k) : v * k; return Object.assign({}, l, { V: x(l.V) }, l.V2 != null ? { V2: x(l.V2) } : {}); };




  const engineN = size => size > 0 ? +(1035 / size).toPrecision(2) : 0;








  const is130 = GD => +GD.apiBuild >= 130, isWhole = x => Math.abs(x - Math.round(x)) < 1e-4, upTo = x => Math.ceil(x - 0.001) + 0;
  function wholeRoll(GD, v, lo, hi, tenths) {
    if (v == null || !is130(GD) || lo == null || hi == null || !(v > 0.5 || (tenths && v > 0))) return v;
    if (isWhole(lo) && isWhole(hi)) return v > 0.5 ? upTo(v) : v;
    return tenths && isWhole(lo * 10) && isWhole(hi * 10) ? upTo(v * 10) / 10 : v;
  }
  const grownValue = (GD, v, share) => share === 1 || !is130(GD) ? v * share : isWhole(v) ? upTo(v * share) : Math.floor(v * share * 10 + 0.5) / 10;

  const rolledAffix = (GD, A, a) => { const t = arr(A.Tiers)[a.tier || 0] || arr(A.Tiers)[0]; return t ? { v: wholeRoll(GD, a.v, t.Min, t.Max, true), v2: t.Max2 ? wholeRoll(GD, a.v2, t.Min2, t.Max2) : a.v2 } : { v: a.v, v2: a.v2 }; };
  const shareWhole = (l, k) => {
    if (l.V2 || !(Math.abs(+l.V) >= 1) || Array.isArray(l.V)) return scaleLine(l, k);
    const v = lessLevels(+l.V, k); return Object.assign({}, l, l.Stat === 'engine' ? { Part: (l.Part || 1) * v / l.V } : { V: v });
  };


  const ownShareOf = (GD, A) => { const O = (((GD.cubeRecipes || {}).Rules || {}).Vows83 || {}).ShareOf || {}, k = Object.keys(O).find(g => lc(g) === lc(A.Group)); return k ? +O[k] : null; };
  const inlayShare = (GD, A, n, red) => { if (fullInlay(GD, A, red)) return 1; const own = ownShareOf(GD, A); return own != null ? own : shareAt(GD, n); };

  function affixLine(GD, A, a, k) {
    const r = rolledAffix(GD, A, a), l = Object.assign({}, A.Line, { V: r.v, V2: r.v2 }, A.Line.Stat === 'engine' && !A.Line.N ? { N: engineN(+a.v) } : {});

    if (k === 1 || l.Rule || (A.Group === 'IdolAncestor' && +A.Weight <= 1)) return { l, sh: 1 };
    const s = is130(GD) ? shareWhole(l, k) : scaleLine(l, k); return { l: s, sh: l.Stat === 'gem_level' && +l.V ? s.V / l.V : k };
  }





  function idleAncestors(GD, items) {
    const best = new Map(), idle = new Set();
    for (const it of items || []) for (const a of it.affixes || []) {
      const A = GD.affixes[a.id]; if (!A || A.Group !== 'IdolAncestor') continue;
      const b = best.get(a.id), at = (a.tier || 0) - ((b || a).tier || 0); if (b && !(at < 0 || (at === 0 && (+a.v || 0) > (+b.v || 0)))) idle.add(a); else { if (b) idle.add(b); best.set(a.id, a); }
    }
    return idle;
  }






  function secondAspect(aspects, own, roll) {
    const list = Object.keys(aspects || {}).sort(), n = list.length; if (!roll || !n) return '';
    if (typeof roll !== 'number') return aspects[roll] && roll !== own ? roll : '';
    const next = s => (Math.imul(s, 0xbb38435) + 0x3619636b) >>> 0, part = (u, k) => Math.floor((u >>> 9) / 0x800000 * k), a = next(roll | 0), i = part(a, n);
    return list[i] !== own || n < 2 ? list[i] : list[(part(next(a), n - 1) + i + 1) % n];
  }

  function affixLines(GD, it, idle) {
    const red = it.unique && GD.uniques[it.unique], out = []; let n = 0;
    for (const a of it.affixes || []) {
      const A = GD.affixes[a.id]; if (!A || !A.Line) continue;
      const l = affixLine(GD, A, a, red && !a.whole ? inlayShare(GD, A, n++, it.unique) : 1).l;
      if (!(idle && idle.has(a))) out.push(l);
    }
    return out;
  }


  const inlayShown = (GD, A, a, n, red) => affixLine(GD, A, a, a.whole || a.crafted || a.oath ? 1 : inlayShare(GD, A, n, red)); // the page's own marks of a whole line (build125.js character)



  function markLine(GD, it) {
    const u = it && it.unique && GD.uniques[it.unique], b = u && GD.bases[it.base], L = b && arr(b.Implicits);
    return L && lc(b.Id) !== lc(u.BaseId) && isMarked(b) && L.length > 1 ? scaleLine(L[L.length - 1], +GD.apiBuild >= 131 ? 1 : shareAt(GD, 0)) : null;
  }



  function redLevels(GD, it) {
    const red = it && it.unique && GD.uniques[it.unique], b = red && GD.bases[it.base]; if (!b) return [[], []];
    const n = red.Steel === 'weapon' ? stepRow((GD.redRules || {}).SteelAttackGemLevels, it.itemLevel || red.Level || 1) : 0;
    return [b.Slot === 'MainHand' && it.slot !== 'OffHand' ? arr(itemBase(GD, it).Implicits).filter(l => l.Stat === 'gem_level') : [], n > 0 ? [{ Stat: 'gem_level', V: n, Tags: ['attack'] }] : []];
  }


  function runeLines(GD, it) {
    if (oathwordOf(GD, it) && (GD.runeRules || {}).WordReplacesRuneLines) return [];
    const b = GD.bases[it.base], side = b && arr(b.Tags).includes('Weapon') ? 'Weapon' : 'Armour';
    return arr(it.runes).map(r => GD.runes[lc(r)]).filter(Boolean).flatMap(R => arr(R[side]).map(l => ({ l, R })));
  }







  function itemDefences(GD, it) {
    const b = itemBase(GD, it); if (!b) return null; // a red's by its item level
    const u = it.unique && GD.uniques[it.unique], RR = GD.redRules || {}, w = oathwordOf(GD, it); let lines = 0;
    const own = affixLines(GD, it).concat(runeLines(GD, it).map(x => x.l), w ? arr(w.Mods).map(lineOf).concat(frameLines(GD, it, w)) : []);
    for (const l of own) if (l && l.Stat === 'item_defences_inc') lines += +l.V || 0;
    if (u && (u.Steel === 'defences' || ['Helm', 'Chest', 'Gloves', 'Boots'].includes(b.Slot))) lines += lineRow(+b.Evasion && (+b.EnergyShield || +b.Armour) ? RR.SteelDefencesMixed : +b.Armour && !+b.EnergyShield ? RR.SteelDefencesArmour : RR.SteelDefencesInc, it.itemLevel || u.Level || 1) || 0;
    const quality = (+it.quality || 0) * ((GD.hands || {}).QualityPerPoint || 0), k = 1 + (lines + quality) / 100;
    return { base: b, lines, quality, Armour: (+b.Armour || 0) * k, Evasion: (+b.Evasion || 0) * k, EnergyShield: (+b.EnergyShield || 0) * k, Block: +b.Block || 0 };
  }





  const TAKES135 = [['Rupture', 100, 10], ['Rupture', 150, 10], ['Rupture', 200, 10], ['Riven Tier', 50, 10], ['Riven Tier', 100, 10]];


  const clearedOf = ch => ({ rupture: +ch.rivenBest > 0 || +ch.clearedTier > 0 || +ch.rivenTier > 0 ? 200 : +ch.cleared > 0 ? Math.min(200, +ch.cleared) : Math.max(0, (+ch.rupture || 0) - 1), riven: +ch.rivenBest || +ch.clearedTier || 0 });
  const takesOf = (GD, ch) => { if (!(+GD.apiBuild >= 135)) return []; const c = clearedOf(ch); return TAKES135.filter(([at, lv]) => (at === 'Riven Tier' ? c.riven : c.rupture) >= lv); };
  const resistTaken = (GD, ch) => takesOf(GD, ch).reduce((n, t) => n + t[2], 0);
  function collectLines(GD, ch) {
    let key = null; // set while a worn item's lines are read
    const out = [], push = (l, src, roll) => { l = lineOf(l); if (l && (l.Stat || l.Rule)) out.push(key ? { l, src, roll, key } : { l, src, roll }); };
    const cls = lc(ch.classId);

    for (const l of ch.extra || []) push(l, l.src || 'What-if');

    for (const b of ch.blessings || []) for (const l of blessingLines(GD, b.id, b.level, b.stacks)) push(l, l.src);


    for (const l of (GD.hands || {}).TwoWeapons || []) push(l, 'Two weapons');
    for (const c of (GD.defenceLayers.ClassLines || [])) if (lc(c.Class) === cls) for (const l of c.Lines || []) push(l, 'Class: ' + c.Name);



    for (const g of (GD.defenceLayers || {}).OathScars || []) if (+ch.rupture > g.Gate) for (const l of g.Lines || []) push(l, 'Gate ' + g.Gate);



    for (const [at, lv, v] of takesOf(GD, ch)) push({ Stat: 'resist', V: -v, Types: ['fire', 'cold', 'lightning', 'poison'] }, at + ' ' + lv + ' cleared');




    const taken = (ch.passives || []).map(id => GD.nodes[id]).filter(Boolean), names = {}, same = new Set();
    for (const n of taken) if (n.Kind === 'Notable') names[n.Name] = (names[n.Name] || 0) + 1;
    for (const n of taken) {
      if ((n.Mods || []).length && (n.Kind === 'Keystone' || (n.Kind === 'Notable' && names[n.Name] > 1))) { const k = JSON.stringify(n.Mods); if (same.has(k)) continue; same.add(k); }
      for (const l of n.Mods || []) push(l, n.Name || n.Id);
    }





    const have = new Set(ch.passives || []), seats = Object.values(GD.masteries || {}).some(m => m.Seat && (ch.passives || []).includes(m.Seat));
    for (const [mid, id] of Object.entries(ch.oaths || {})) {
      const m = GD.masteries[lc(mid)], o = GD.oaths[lc(id)];
      if (o && (!m || !m.Seat || !seats || have.has(m.Seat))) for (const l of o.Mods || []) push(l, o.Name || id);
    }



    const DC = GD.dragon.raw || GD.dragon.classes, dc = DC[lc(ch.dragon && ch.dragon.cls)] || DC[cls];
    if (dc) {
      const asp = (dc.Aspects || {})[ch.dragon && ch.dragon.aspect]; if (asp) for (const l of asp.Mods || []) push(l, 'Dragonling aspect');
      const byId = {}; for (const n of dc.Nodes || []) byId[n.Id] = n;
      for (const id of (ch.dragon && ch.dragon.nodes) || []) { const n = byId[id]; if (n) for (const l of n.Mods || []) push(l, 'Dragonling: ' + (n.Name || id)); }
    }


    const steelOf = it => { const l = it && it.unique && GD.uniques[it.unique] ? redLevels(GD, it)[1][0] : null; return l ? +l.V : 0; };
    const steelItem = arr(ch.items).reduce((best, it) => steelOf(it) > steelOf(best) ? it : best, null);
    const idle = idleAncestors(GD, ch.items), reds = new Set(), worn = new Map(); // worn: each item's own entries in out without its base's, for the mirror below
    for (const it of ch.items || []) {
      const b = GD.bases[it.base], name = it.name || (b && b.Name) || it.base; key = 'item:' + it.slot;





      const red = it.unique && GD.uniques[it.unique];



      const offWeapon = b && it.slot === 'OffHand' && b.Slot === 'MainHand' && !b.bTwoHanded && b.AttacksPerSecond > 0;
      if (b && !red) for (const l of b.Implicits || []) if (!(offWeapon && l.Stat === 'gem_level')) push(l, name);
      const [kept, steel] = red ? redLevels(GD, it) : [[], []]; for (const l of kept) push(l, name);
      { const l = red && markLine(GD, it); if (l) push(l, name); }
      const from = out.length;
      if (it === steelItem) for (const l of steel) push(l, name);
      for (const l of affixLines(GD, it, idle)) push(l, name);
      if (it.unique && GD.uniques[it.unique]) {





        const second = reds.has(it.unique) && !!(GD.redRules || {}).OneCopyCounts;
        if (second && !/^(ring\d*|mainhand|offhand)$/i.test(String(it.slot || ''))) continue;
        reds.add(it.unique);




        const share = redShare(GD, it.itemLevel);
        (GD.uniques[it.unique].Mods || []).forEach((m, i) => {
          const roll = it.rolls && it.rolls[i] != null ? wholeRoll(GD, +it.rolls[i], m.Min, m.Max) : null, l = lineOf(m);
          if (second && !(l && l.Stat)) return;
          if (it.offLines && it.offLines.includes(i)) return; // build125.js redOff: a line left out to see what it is worth
          if (l && l.Rule === 'second_aspect' && dc) { const el = secondAspect(dc.Aspects, ch.dragon && ch.dragon.aspect, it.aspect); if (el) { for (const x of dc.Aspects[el].Mods || []) push(x, name + ' (' + el + ' Aspect)'); return; } }
          if (m.Grow && share !== 1 && l && l.V != null) push(Object.assign({}, l, { V: Array.isArray(l.V) ? l.V.map(v => grownValue(GD, v, share)) : grownValue(GD, l.V, share) }), name, roll != null ? grownValue(GD, roll, share) : null);
          else push(m, name, roll);
        });
      }


      const w = oathwordOf(GD, it);
      for (const { l, R } of runeLines(GD, it)) push(l, name + ' (' + R.Name + ')');
      if (w) for (const l of (w.Mods || []).concat(frameLines(GD, it, w))) push(l, w.Name);
      worn.set(it, out.slice(from));
    }
    key = null;
    mirrorRing(ch, worn).forEach(e => out.push(Object.assign(e, { mirror: true })));







    const liftRune = (own, k) => { for (const e of own) { if (e.l.Stat) e.l = scaleLine(e.l, k); else if (e.l.Args && +e.l.Args.v) e.l = Object.assign({}, e.l, { Args: Object.assign({}, e.l.Args, { v: e.l.Args.v * k }) }); if (e.roll != null) e.roll *= k; } };
    const runeEffect = list => 1 + list.reduce((v, { l, roll }) => l.Stat === 'effect_inc' && lc(l.Of) === 'dwarven_rune' ? v + num(l, roll) : v, 0) / 100;
    if (is132(GD)) { for (const [it, own] of worn) { const k = it.slot !== 'DwarvenRune' ? runeEffect(own) : 1; if (k !== 1) for (const [r, lines] of worn) if (r.slot === 'DwarvenRune' && r.seat === it.slot) liftRune(lines, k); } }
    else { const k = runeEffect(out);
      if (k !== 1) for (const [it, own] of worn) if (it.slot === 'DwarvenRune') liftRune(own, k); }






    for (const id of new Set(ch.bar || [])) { const S = GD.skills[id]; if (S && S.Role === 'helper' && +(S.Minion || {}).AttackEvery > 0) for (const l0 of S.Lines || []) { const l = lineOf(l0); if (l && l.Stat && !arr(l.Tags).length) push(l.Stat === 'enemy_resist_lowered' ? Object.assign({ foe: true }, l) : l, S.Name); } }







    for (const id of new Set((ch.bar || []).map(lc))) { const S = GD.skills[id]; if (S && S.Role === 'summon' && arr((GD.minions || {}).Owners).some(o => lc(o.Id) === id && o.Group === 'Army')) for (const l0 of S.Lines || []) { const l = lineOf(l0); if (l && l.Stat && !['life_inc', 'copy_share'].includes(l.Stat) && arr(l.Tags).length) push(Object.assign({ gemOf: id }, l), S.Name); } }
    return effects(GD, ch, layMarks(GD, ch, out));
  }




  const MIRROR_NOT = new Set(['gem_level', 'skill_becomes', 'change_type', 'repeats', 'copy_share', 'extra_projectiles', 'extra_bodies', 'extra_minions', 'hit_into', 'placed_per_cast', 'chains', 'forks', 'pierce',
    'max_block', 'max_resist', 'taken_as', 'pool_from', 'reservation', 'stack_max', 'extra_curse']);
  function mirrorRing(ch, worn) {
    const rings = arr(ch.items).filter(it => /^ring\d*$/i.test(String(it.slot || '')) && worn.has(it)); if (rings.length !== 2) return [];
    const rule = it => worn.get(it).find(({ l }) => l.Rule === 'mirror'), has = rings.filter(rule); if (has.length !== 1) return [];
    const other = rings.find(it => it !== has[0]), k = (+(rule(has[0]).l.Args || {}).v || 0) / 100;
    if (!(k > 0) || (other.unique && other.unique === has[0].unique)) return [];
    return worn.get(other).filter(({ l }) => l.Stat && l.Stat !== 'engine' && !scaled(l) && !MIRROR_NOT.has(l.Stat)).map(e => ({ l: scaleLine(e.l, k), src: has[0].name || rule(has[0]).src, roll: e.roll == null ? e.roll : e.roll * k }));
  }



  const redShare = (GD, level) => { const R = GD.redRules || {}; return level && R.Grow ? lineRow(R.Grow, Math.max(level, R.Grow[0][0])) : 1; };


  const RED_RANGE = /\((-?[\d.]+) to (-?[\d.]+)\)/;
  function redLine(GD, um, level, v) {
    const share = um.Grow ? redShare(GD, level) : 1, d = share === 1 ? 100 : 10, at = x => Math.round(grownValue(GD, x, share) * d) / d;
    const min = at(um.Min), max = at(um.Max), own = v != null ? String(at(wholeRoll(GD, v, um.Min, um.Max))) : min === max ? String(min) : '(' + min + ' to ' + max + ')';
    let text = String(um.Text || '');
    if (RED_RANGE.test(text)) text = text.replace(RED_RANGE, own);
    else if (um.Grow) text = text.replace(new RegExp('(^|[^\\d.])' + String(Math.abs(um.Max)).replace('.', '\\.') + '(?![\\d]|\\.\\d)'), (m, a) => a + own.replace(/^-/, ''));
    return { share, min, max, text };
  }

  const redRollOf = (GD, um, v, level) => { const k = um.Grow ? redShare(GD, level) : 1; if (k === 1) return v; const r = v / k; return is130(GD) && isWhole(um.Min) && isWhole(um.Max) ? Math.floor(r + 0.002) : r; };



  function oathwordOf(GD, it) {
    const b = it && GD.bases[it.base], runes = arr(it && it.runes).map(lc); if (!b || !runes.length || it.unique || lc(it.rarity || 'Normal') !== 'normal') return null;
    const tags = [b.Class, b.Slot].concat(arr(b.Tags)).map(lc);
    return arr(GD.runewords).find(w => arr(w.Runes).map(lc).join(',') === runes.join(',') && arr(w.Bases).some(t => tags.includes(lc(t)))) || null;
  }




  function frameLines(GD, it, word) {
    const w = word || oathwordOf(GD, it); if (!w || !arr(w.Frame).length) return [];
    const F = GD.runewordFrame || {}, top = Math.max(1, +F.FrameItemLevel || 1), from = +F.FrameWeaponFrom || 0, L = +it.itemLevel || 0, two = (GD.bases[it.base] || {}).bTwoHanded ? +F.FrameTwoHands || 1 : 1;
    const plain = L ? Math.min(1, L / top) : 1, rise = Math.min(1, from / top);
    const weapon = L && from < L && from < +F.FrameItemLevel ? rise + ((+F.FrameWeaponTop || 0) - rise) * Math.min(1, (L - from) / (F.FrameItemLevel - from)) : plain;
    return w.Frame.map(l => { const x = l.V * (l.Stat === 'weapon_damage_inc' ? weapon : plain * two); return Object.assign({}, l, { V: is130(GD) && isWhole(l.V) ? upTo(x) : x }); });
  }





  const SHAPES = ['orbit', 'skyfall', 'rain', 'bomb', 'drift', 'tether', 'volley'];
  const shapeOf = (GD, supId) => { const l = arr((GD.supports[lc(supId)] || {}).Mods).find(m => m && m.Rule === 'form'); return l ? SHAPES.indexOf(lc((l.Args || {}).form)) : -1; };
  const shapesClash = (GD, a, b) => lc(a) !== lc(b) && shapeOf(GD, a) >= 0 && shapeOf(GD, b) >= 0;

  const TEMPER_MORE = 0.13, TEMPER_COST = 0.01, TEMPER_ROWS = 5, TEMPER_BEYOND = 0.5; // per Tempering level of a support gem: see calcSkill
  const temperMore = n => TEMPER_MORE * Math.min(TEMPER_ROWS, n) + TEMPER_BEYOND * Math.max(0, n - TEMPER_ROWS);
  function supportSet(GD, sups) {
    let best = -1, n = 0; for (const s of sups || []) { const k = shapeOf(GD, s); if (k >= 0) { n++; if (best < 0 || k < best) best = k; } }
    const totem = (sups || []).includes('totem_support') && sups.includes('trap_support');
    return n < 2 && !totem ? sups || [] : sups.filter(s => { const k = shapeOf(GD, s); return (k < 0 || k === best) && !(totem && s === 'trap_support'); });
  }


  const supportSockets = (GD, level) => arr(GD.supportSockets).filter(l => (level || 1) >= l).length;







  const ALSO_FITS = { penetration: ['spell'] };

  const FLY = ['projectile', 'chain', 'nova'];
  const FORM_FITS = { trap_support: FLY.concat('skyfall'), totem_support: FLY.concat('skyfall', 'bomb', 'slam', 'rain', 'wave'), skyfall: FLY.concat('brand'),
    bombard: FLY.concat('bomb'), orbit: ['projectile'], rain_support: ['projectile'], driftbolt: ['projectile'] };

  const FORM_TAG = { totem_support: 'totem', trap_support: 'trap', bombard: 'bomb', orbit: 'orbit' };

  const MINION_FITS = ['gather_fury', 'bloodlust_support', 'hunters_mark_support', 'rend', 'deep_wounds', 'living_storm', 'contagion_flame', 'shatter', 'honed_edge', 'deathblow', 'vicious_projectiles', 'added_poison'];
  const CALLS = ['vow', 'woe', 'toll', 'sentence', 'cry', 'banner'], CHANNELS = ['spin', 'beam', 'spray', 'corpsefeast'];
  const LINE_FITS = ['damage_more', 'gain_as_extra', 'crit_chance_inc', 'crit_multi', 'penetration', 'cooldown_recovery'];
  const SHAPE_LINES = ['chains', 'forks', 'pierce', 'extra_projectiles', 'area_inc'];


  function supportWhy(GD, skillId, supId, worn) {
    const id = lc(supId), sid = lc(skillId), S = GD.skills[sid], P = GD.supports[id]; if (!S || !P || S.Kind === 'Utility') return 'none';
    const has = arr(worn).map(lc), others = has.filter(x => x !== id), tags = arr(S.Tags).map(lc), way = lc(S.Delivery), mods = arr(P.Mods);
    const minion = tags.includes('minion'), channel = CHANNELS.includes(way), stat = n => mods.some(m => m.Stat === n), rule = n => mods.some(m => m.Rule === n);
    const need = arr(P.RequiresAnyTag).map(lc), drops = x => x === 'rain_support' || x === 'skyfall';
    if (id === 'homeward' && S.bReturnFlight) return 'returns';
    if (id === 'homeward' ? others.some(drops) : drops(id) && others.includes('homeward')) return 'falls';
    if (arr(S.AcceptsSupports).map(lc).includes(id)) return '';
    if (minion && way === 'summon' && MINION_FITS.includes(id) && (id !== 'vicious_projectiles' || tags.includes('projectile'))) return '';
    if ((id === 'skyfall' || id === 'trap_support') && way === 'totem' && tags.includes('bow')) return '';
    if (id === 'trap_support' && way === 'skyfall') return '';
    if (id === 'spell_echo' && (['woe', 'sentence', 'cry'].includes(way) || (channel && need.some(t => tags.includes(t))))) return '';
    if (tags.includes('totem') && !minion && (id === 'cast_on_crit' || id === 'cast_when_hit')) return '';
    if (stat('repeats') && (CALLS.includes(way) || way === 'blink')) return 'repeat';


    if (!tags.includes('attack') && !(minion && way === 'summon') && (!arr(S.Parts).length || sid === 'grave_call') && mods.length) {
      const live = m => m.Rule ? m.Rule === 'form' || (m.Rule === 'cast_on' && way !== 'vow') || (m.Rule === 'lay_on_hit' && /linked/.test((m.Args || {}).of)) || (way === 'cry' && (m.Args || {}).event === 'warcry')
        : m.V > 0 && !arr(m.Tags).map(lc).includes('minion') && ((m.Stat === 'area_inc' && (tags.includes('area') || tags.includes('aura'))) || (m.Stat === 'duration_inc' && tags.includes('duration'))
          || (m.Stat === 'cooldown_recovery' && S.Cooldown > 0) || (m.Stat === 'skill_cost' && way !== 'vow') || m.Stat === 'reservation' || (m.Stat === 'effect_inc' && !['shock', 'freeze', 'chill', 'brittle'].includes(lc(m.Of)))
          || (m.Stat === 'repeats' && !arr(m.Tags).length && tags.includes('channelling')));
      if (!mods.some(live)) return 'nohit';
    }




    if (['trap_support', 'totem_support', 'skyfall'].includes(id) && ((S.Mirage || {}).Hops || 0) > 0) return 'run';
    const F = FORM_FITS[id], wave = tags.includes('wave') && way === 'melee' && !tags.includes('movement');
    if (F && !F.includes(way) && !(wave && F.includes('wave')) && !(id === 'rain_support' && way === 'totem' && tags.includes('bow'))) return 'form';
    if (id === 'bladewake' && way === 'totem') return 'hand';
    if (id === 'homeward' && way === 'orbit') return 'circles';
    if (id === 'multiple_totems') return tags.includes('totem') || others.includes('totem_support') ? '' : 'totem';
    if (id === 'multistrike' && tags.includes('companion')) return 'swing';



    const turns = others.map(x => arr((GD.supports[x] || {}).Mods).find(m => m.Stat === 'skill_becomes' && m.V >= 100)).filter(Boolean).map(m => lc(m.To)), turned = turns.slice(+GD.apiBuild >= 133 ? 0 : -1), type = turns.length ? turns[turns.length - 1] : lc(S.DamageType);
    const monster = lc((S.Minion || {}).MonsterId), forms = others.map(x => FORM_TAG[x]), isType = t => TYPES.includes(t);
    const meets = t => isType(t) ? (turned.length ? turned.includes(t) : type === t || tags.includes(t)) : tags.includes(t) || forms.includes(t) || (t === 'attack' && !tags.includes('spell')) || (monster && (t === 'minion' || t === monster))


      || (t === 'movement' && (sid === 'thousand_cuts' || sid === 'thousand_sparks')) || (way === 'orb' && !F && (t === 'projectile' || t === 'chain'));
    const byTag = !need.length || id === 'totem_support' || need.some(meets) || arr(ALSO_FITS[id]).some(t => tags.includes(t)) || (way === 'bomb' && (id === 'chain' || (id === 'pierce' && sid === 'skipshell')));

    const no = arr(P.ExcludeTags).find(t => tags.includes(lc(t)) && !(lc(t) === 'movement' && way === 'charge' && id === 'bladewake') && !(lc(t) === 'attack' && F)); if (no) return 'not:' + no;
    if (byTag) return '';


    if (F || rule('form') || (mods.some(m => SHAPE_LINES.includes(m.Stat)) && !has.includes(id))) return 'tags';
    const own = tagsOf(GD, sid, others), hits = arr(S.Parts).length && sid !== 'grave_call';
    return mods.some(m => {
      if (!(m.V > 0) || !LINE_FITS.includes(m.Stat)) return false;
      const T = arr(m.Types).map(lc).filter(isType), lt = arr(m.Tags).map(lc);
      if (m.Stat === 'cooldown_recovery' && !lt.length) return S.Cooldown > 0;
      return hits && (!T.length || T.includes(type)) && lt.every(t => own.has(t)) && (!arr(m.When).includes('you_channelling') || tags.includes('channelling'));
    }) ? '' : 'tags';
  }
  const supportFits = (GD, skillId, supId, worn) => !supportWhy(GD, skillId, supId, worn);

  const HELPS = ['flame_support', 'ice_support', 'zap_support', 'venom_support', 'totem_support', 'trap_support', 'bombard', 'orbit'];
  const supportCould = (GD, skillId, supId) => supportFits(GD, skillId, supId, [supId]) || HELPS.some(h => h !== lc(supId) && supportFits(GD, skillId, h, []) && supportFits(GD, skillId, supId, [supId, h]));




  function supportNeed(GD, supId) {
    const P = GD.supports[lc(supId)], G = (GD.scaling || {}).Gem || {}; if (!P || !P.Attribute) return null;
    const need = Math.floor((G.ReqBase || 0) + (G.ReqPerCharLevel || 0) * ((P.Level || 1) - (G.ReqLevelOffset || 0)) + 0.5);
    return need < (G.ReqMinimum || 0) ? null : { attr: lc(P.Attribute), need };
  }






  const SOCKET_HOME = [0, 0, 0, 0, 110, 160], SOCKET_OFF = [0, 0, 0, 0, 140, 190];
  function socketNeeds(GD, classId, skillId) {
    const id = lc(skillId), h = arr(GD.gemHomes).find(x => lc(x.Id) === id), homes = arr(h && h.HomeClasses).map(lc), home = !homes.length || !classId || homes.includes(lc(classId));
    const c = (GD.classes || {})[lc(classId)], grown = c && ['Str', 'Dex', 'Int'].reduce((b, a) => (+c[a + 'PerLevel'] || 0) > (+c[b + 'PerLevel'] || 0) ? a : b);
    return { home, attr: lc(home && grown ? grown : (GD.skills[id] || {}).Attribute || ''), needs: home ? SOCKET_HOME : SOCKET_OFF };
  }
  const attrOf = (attributes, a) => Math.round((attributes || {})[a] || 0);

  const socketsLit = (GD, classId, skillId, attributes, n) => { const N = socketNeeds(GD, classId, skillId); let k = 0; for (let i = 0; i < n; i++) if (!N.attr || attrOf(attributes, N.attr) >= (N.needs[i] || 0)) k++; return k; };


  function lit(GD, ch, attributes) {
    const dark = [], skills = (ch.skills || []).map(g => {
      if (!(arr(g.supports).length > 4) && !g.at) return g;
      const N = socketNeeds(GD, ch.classId, g.id), have = attrOf(attributes, N.attr); if (!N.attr) return g;
      const keep = arr(g.supports).filter((id, i) => { const k = g.at && g.at[id] != null ? g.at[id] : i, need = N.needs[k] || 0; if (have >= need) return true; dark.push({ skill: g.id, id, socket: k + 1, need, attr: N.attr, have }); return false; });
      return keep.length === arr(g.supports).length ? g : Object.assign({}, g, { supports: keep });
    });
    return dark.length ? Object.assign({}, ch, { skills, dark }) : ch;
  }




  const RULE_TAGS = new Map();
  const ruleTags = l => { const k = String((l.Args || {}).tags || ''); let v = RULE_TAGS.get(k); if (!v) RULE_TAGS.set(k, v = k.split(',').map(t => lc(t.trim()).replace(/^(skeleton|skeletal) /, '$1_')).filter(Boolean)); return v; };
  const gemIds = ch => [...new Set((ch.bar || []).map(lc).concat((ch.skills || []).map(g => g.id)))];




  const homesOf = new WeakMap();
  function gemHeld(GD, ch, id, at) {
    const S = GD.skills[id], G = (GD.scaling || {}).Gem || {}, CL = G.CharLevelForGemLevel; if (!S || S.Kind !== 'Gem' || !at || !arr(CL).length || !dealsDamage(GD, id)) return Infinity;
    if (!homesOf.has(GD)) homesOf.set(GD, new Map(arr(GD.gemHomes).map(h => [lc(h.Id), arr(h.HomeClasses).map(lc)])));
    const homes = homesOf.get(GD).get(lc(id)); if (!homes || !homes.length || !ch.classId || homes.includes(lc(ch.classId))) return Infinity;
    const floor = arr(S.Tags).some(t => lc(t) === 'movement') ? G.OffClassMoveReqFloor || 0 : G.OffClassReqFloor || 0, have = +at[lc(S.Attribute)];
    if (!isFinite(have)) return Infinity;
    let L = 1; while (L < CL.length && Math.floor(G.ReqBase + G.ReqPerCharLevel * (CL[L] - G.ReqLevelOffset) + floor + 0.5) <= have) L++;
    return L >= CL.length ? Infinity : L;
  }












  function tagsOf(GD, id, supports) {
    const S = GD.skills[id] || {}, type = lc(S.DamageType), tags = new Set(arr(S.Tags).map(lc).filter(t => t === type || !TYPES.includes(t))); if (TYPES.includes(type)) tags.add(type); const way = lc(S.Delivery); if (way && way !== 'melee' && way !== 'projectile') tags.add(way); if (way === 'rain') tags.add('skyfall');
    supports = supportSet(GD, supports);
    if (tags.has('minion') && S.Minion && S.Minion.MonsterId) { tags.add(lc(S.Minion.MonsterId)); if (/golem/.test(id)) tags.add('golem'); if (id === 'summon_skeletal_mage') tags.add('skeletal_mage'); }
    if (tags.has('brand')) tags.add('spark');
    for (const sid of supports || []) { if (sid === 'totem_support') tags.add('totem'); if (sid === 'trap_support') tags.add('trap');




      if (sid === 'skyfall' || sid === 'rain_support' && +GD.apiBuild >= 135) tags.add('skyfall');





      if (sid === 'bombard') tags.add('bomb'); }
    return tags;
  }




  const AS = { 'spell damage': 'spell', 'minion damage': 'minion', 'attack damage': 'attack', attacks: 'attack', spells: 'spell', 'totems and ballistas': 'totem', totems: 'totem',
    'melee damage': 'melee', 'thrown skills': 'thrown', projectiles: 'projectile', shield: 'shield' };
  const MINION_TAGS = new Set(['minion', 'golem', 'zombie', 'skeleton_warrior', 'skeletal_mage', 'holy_elemental']);



  const forMinions = l => l.foe || l.minionsToo || lc(l.Also) === 'minion' || arr(l.Tags).some(t => MINION_TAGS.has(lc(t)));



  const golemBodies = (GD, id) => /A line that adds Golems adds one more/.test((GD.skills[id] || {}).Description || '');

  function armyOf(GD, ch, lines) { return armyBodies(GD, ch, lines).reduce((n, x) => n + x.n, 0); }






  function golemLife(GD, ch, lines) {
    const w = wield(GD, ch), when = atRest(), M = GD.minions || {}; let top = 0;
    for (const id of new Set((ch.bar || []).map(lc))) {
      const o = arr(M.Owners).find(x => lc(x.Id) === id && x.LifeCurve), g = (ch.skills || []).find(x => x.id === id) || { level: 1 }, ctx = { tags: tagsOf(GD, id, g.supports), wield: w, when };
      if (!o || !(o.Life > 0) || !ctx.tags.has('golem')) continue;
      let level = g.level || 1, inc = 0, each = 0;
      const add = (l, roll, sup) => { if (scaled(l) || !reaches(l, ctx)) return; if (l.Stat === 'extra_minions' && lc(l.Of) === 'minion') each += num(l, roll); if (l.Stat === 'gem_level') level += num(l, roll); if (l.Stat === 'life_inc' && (sup || forMinions(l))) inc += num(l, roll); };
      for (const e of lines) add(e.l, e.roll);
      for (const sid of supportSet(GD, g.supports)) for (const l of (GD.supports[sid] || {}).Mods || []) add(lineOf(l) || {}, undefined, true);
      const S = GD.skills[id] || {}, own = l0 => { const l = lineOf(l0); if (l && l.Stat === 'life_inc') add(l, undefined, true); }; arr(S.Lines).forEach(own); for (const r of S.AtLevel || []) if (level >= r.Level) arr(r.Lines).forEach(own);
      const C = arr(M.LifeCurve); top = Math.max(top, o.Life * (C[Math.max(1, Math.min(C.length, Math.round(level))) - 1] || 1) * Math.max(0, 1 + inc / 100) * (1 + (+o.GrowInstead || 0) / 100 * Math.floor(each + 1e-9)));
    }
    return top;
  }




  const OF_HERO = new WeakMap();
  const ofHero = (ch, hero, key, make) => { let m = OF_HERO.get(hero.lines); if (!m || m.bar !== ch.bar || m.skills !== ch.skills) OF_HERO.set(hero.lines, m = { bar: ch.bar, skills: ch.skills }); return key in m ? m[key] : (m[key] = make()); };
  const BODY_STATS = new Set(['gem_level', 'extra_minions', 'speed']);
  function armyBodies(GD, ch, lines, only) {
    const w = wield(GD, ch), when = atRest(), out = [];
    for (const id of new Set((ch.bar || []).map(lc))) {
      if (only && !only(id)) continue;
      const o = arr((GD.minions || {}).Owners).find(x => lc(x.Id) === id && x.Group === 'Army' && x.BodyAt); if (!o) continue;
      const g = (ch.skills || []).find(x => x.id === id) || { level: 1 }, ctx = { tags: tagsOf(GD, id, g.supports), wield: w, when };
      let level = g.level || 1, more = 0, speed = 0;
      const add = (l, roll, sup) => { if (!BODY_STATS.has(l.Stat) || scaled(l) || !reaches(l, ctx)) return; if (l.Stat === 'gem_level') level += num(l, roll); if (l.Stat === 'extra_minions' && (!l.Of || ctx.tags.has(lc(l.Of)))) more += num(l, roll); if (l.Stat === 'speed' && (sup || forMinions(l))) speed += num(l, roll); };
      for (const e of lines) add(e.l, e.roll);
      for (const sid of supportSet(GD, g.supports)) for (const l of (GD.supports[sid] || {}).Mods || []) add(lineOf(l) || {}, undefined, true);
      out.push({ id, speed, n: (o.BodyAt.filter(l => level >= l).length || 1) + (+o.GrowInstead && !golemBodies(GD, id) ? 0 : Math.floor(Math.max(0, more) + 1e-9)) });
    }
    return out;
  }








  const ownLays = (uses, sec, bodies) => { const A = sec * uses, B = Math.max(0, sec - 0.5) * uses, G = x => { const f = Math.floor(x + 1e-9); return f * x - f * (f + 1) / 2; }; return (A > B ? (G(A) - G(B)) / (A - B) : 0) + Math.max(0, (bodies || 1) - 1) * uses * Math.max(0, sec - 0.25); };
  const standsOf = (c, n) => 1 - Math.pow(1 - c, Math.floor(n)) * (1 - (n - Math.floor(n)) * c);











  function helperLays(GD, ch, hero) {
    if (hero.helperLays) return hero.helperLays;
    const out = [];
    for (const b of armyBodies(GD, ch, hero.lines, id => (GD.skills[id] || {}).Role === 'helper')) {
      const S = GD.skills[b.id], every = +(S.Minion || {}).AttackEvery || 0; if (!(every > 0)) continue;




      const own = arr(S.Lines).map(lineOf).filter(l => l && l.Rule === 'lay_on_hit'), has = new Set(own.map(l => lc((l.Args || {}).of)));
      const sups = supportSet(GD, ((ch.skills || []).find(g => g.id === b.id) || {}).supports).flatMap(sid => arr((GD.supports[sid] || {}).Mods).map(lineOf).filter(Boolean));
      const turned = sups.filter(x => x.Stat === 'skill_becomes' && +x.V >= 100 && x.To).map(x => lc(x.To)), types = new Set(turned.length ? turned : arr(S.Tags).map(lc));
      const supChance = [...new Set(sups.filter(x => x.Stat === 'ailment_chance' && !scaled(x) && !arr(x.When).length).map(x => lc(x.Of)))]
        .filter(of => !has.has(of) && types.has(lc(((GD.ailments || {})[of] || {}).Type))).map(of => ({ Rule: 'lay_on_hit', Args: { of, chance: 0 } }));
      for (const l of own.concat(supChance)) {
        const a = Object.values(GD.ailments || {}).find(x => x.Id === lc((l.Args || {}).of)); if (!a) continue;



        const ofSups = stat => supportSet(GD, ((ch.skills || []).find(g => g.id === b.id) || {}).supports).reduce((v, sid) => v + arr((GD.supports[sid] || {}).Mods).map(lineOf).reduce((n, x) => x && x.Stat === stat && lc(x.Of) === a.Id && !scaled(x) && !arr(x.When).length ? n + num(x) : n, 0), 0);



        const mine = ofSups('ailment_chance'), effect = Math.max(0, 1 + ofSups('effect_inc') / 100);
        const rate = b.n * Math.max(0, 1 + b.speed / 100) / every, chance = Math.min(100, (l.Args.chance != null ? +l.Args.chance : 100) + mine);
        out.push({ skill: b.id, name: S.Name, of: a.Id, chance, effect, rate, stands: standsOf(chance / 100, rate * (+a.Seconds || 0)) });
      }
    }
    return hero.helperLays = out;
  }












  const mostOf = (GD, id) => { const s = arr(GD.ailmentStates).find(x => lc(x.Id) === id); return (s && +s.Most) || 10; };
  function layMarks(GD, ch, out) {
    const rules = out.filter(({ l }) => l.Rule === 'lay_on_hit');
    const ids = gemIds(ch), lays = re => rules.some(({ l }) => re.test((l.Args || {}).of) && ids.some(id => { const t = tagsOf(GD, id, ((ch.skills || []).find(g => g.id === id) || {}).supports); return ruleTags(l).every(x => t.has(x)); }))
      || (ch.skills || []).some(g => (!arr(ch.bar).length || g.id === lc(ch.main) || ch.bar.some(b => lc(b) === g.id)) && (g.supports || []).some(sid => ((GD.supports[sid] || {}).Mods || []).some(l => l.Rule === 'lay_on_hit' && re.test((l.Args || {}).of))));
    if (!out.some(({ l }) => l.mark) && lays(/mark/i)) for (const l of curseLines(GD, 'hunters_mark', 1)) out.push({ l, src: l.src });
    if (!ch.noUnravel && !out.some(({ l }) => l.fx === 'unravel') && lays(/unravel/i)) {
      const u = (GD.curses || {})['unravel_' + unravelType(GD, ch, lc(ch.main) || ids[0])]; if (u) for (const l of curseLines(GD, u.Id, 1)) out.push({ l, src: l.src });
    }
    return out;
  }





  function unravelType(GD, ch, main) {
    if (!GD.skills[main]) return '';

    const bare = Object.assign({}, ch, { noUnravel: true }), opts = { hand: true, noCalls: true, whole: true, main };
    const r = calcSkill(GD, bare, main, Object.assign({ hero: heroSheet(GD, bare, opts) }, opts)); if (!r || !r.min) return lc(GD.skills[main].DamageType);
    const v = r.min.map((x, i) => x + r.max[i]), at = CORE.filter(i => i < 5).reduce((a, i) => v[i] > v[a] ? i : a, 0);
    return v[5] > v[at] ? '' : TYPES[at];
  }





  function hallowSteady(GD, ch, hero) {
    if (hero.hallowSteady != null) return hero.hallowSteady;
    const bar = arr(ch.bar).length ? ch.bar.map(lc) : gemIds(ch), gem = id => (ch.skills || []).find(g => g.id === id) || {}, rules = hero.lines.map(e => e.l);
    for (const id of new Set(bar.concat(lc(ch.main) || []))) if (GD.skills[id]) rules.push(...arr(GD.skills[id].Lines).map(lineOf), ...supportSet(GD, gem(id).supports).filter(s => supportMet(GD, s, hero.attributes)).flatMap(s => arr((GD.supports[s] || {}).Mods).map(lineOf)));
    const sky = () => bar.some(id => tagsOf(GD, id, gem(id).supports).has('skyfall'));
    return hero.hallowSteady = rules.some(l => { if (!l || l.Rule !== 'hallow') return false; const ev = lc((l.Args || {}).event); return ['use', 'hit', 'nth use', 'nth hit', 'minion hit'].includes(ev) || /skyfall/.test(ev) && sky(); });
  }










  const FX = { vow: ['vows'], herald: ['heralds'], banner: ['banner'], woe: ['woe', 'curses'], sentence: ['sentence', 'curses'], mark: ['hunters_mark'], unravel: ['unravel'] };
  function effectSum(GD, ch, lines, fx, by) {
    const ctx = { tags: new Set(), wield: wield(GD, ch), when: atRest() }; let v = 0;
    for (const { l, roll } of lines) {
      if (l.Stat !== 'effect_inc' || !(FX[fx] || []).includes(lc(l.Of)) || l.PerStack != null || !reaches(l, ctx)) continue;
      v += num(l, roll) * (l.Per == null ? 1 : lc(l.Per) === 'minion' ? armyOf(GD, ch, lines) / (+l.N || 1) : 0);
    }
    const gem = by && (ch.skills || []).find(g => g.id === by);
    for (const sid of (gem && gem.supports) || []) for (const l0 of (GD.supports[sid] || {}).Mods || []) { const l = lineOf(l0); if (l && l.Stat === 'effect_inc' && (FX[fx] || []).includes(lc(l.Of)) && !scaled(l)) v += num(l); }
    return v;
  }



  const noEffect = l => l.fx === 'sentence' && l.Stat === 'ailment_multi';
  function effects(GD, ch, out) {
    const k = {}; let any = false; for (const { l } of out) if (l.fx) any = true; if (!any) return out;
    for (const e of out) { const fx = e.l.fx; const key = fx + ':' + (e.l.by || ''); if (!fx || typeof e.l.V !== 'number' || e.l.Stat === 'effect_inc' || e.l.Stat === 'engine' || noEffect(e.l)) continue; if (k[key] == null) k[key] = Math.max(0, 1 + (effectSum(GD, ch, out, fx, e.l.by) + (+e.l.dreadPct || 0)) / 100); if (k[key] !== 1) e.l = Object.assign({}, e.l, { V: e.l.V * k[key] }); }
    return out;
  }
  const supportMet = (GD, supId, attributes) => { const n = supportNeed(GD, supId); return !n || Math.round((attributes || {})[n.attr] || 0) >= n.need; };











  const small = opts => ['white', 'magic'].includes(lc(opts && opts.rank));





  const shortReach = S => !!S && +S.Range > 0 && +S.Range <= 300 && !arr(S.Tags).some(t => /^(minion|totem)$/i.test(t));
  const atRest = (opts, S) => { const d = +(opts && opts.distance) || 0; return new Set(['you_still'].concat(small(opts) ? [] : ['enemy_big'], (opts && opts.when) || [], d > 7 ? ['enemy_far'] : (d > 0 && d <= 3) || (!d && shortReach(S)) ? ['enemy_near'] : [])); };








  const OWN_TYPE = new Set(['crit_chance_inc', 'crit_chance_base', 'crit_multi', 'area_inc', 'ailment_chance', 'repeats', 'chains', 'extra_projectiles', 'skill_becomes', 'skill_cost']);
  function reaches(l, ctx) {
    for (const t of arr(l.Tags)) if (!ctx.tags.has(lc(t))) return false;
    if (l.Except && ctx.tags.has(lc(l.Except))) return false; // The Open Page, Patch 133: "Spells other than Movement Skills repeat +1 time" (uniques.json Except; notes). Not measured. tests/patch-133.md
    if (OWN_TYPE.has(l.Stat) && arr(l.Types).length && !arr(l.Types).some(t => ctx.tags.has(lc(t)))) return false;
    for (const w of arr(l.When)) {
      const m = /^you_wield=(.+)$/.exec(w);
      if (m ? !ctx.wield.has(m[1]) : !ctx.when.has(w)) return false;
    }
    return true;
  }

  const scaled = l => l.Per != null || l.PerStack != null;
  const AILING = new Set(['enemy_bleeding', 'enemy_poisoned', 'enemy_burning', 'enemy_chilled', 'enemy_shocked', 'enemy_brittle']); // the Freeze bar


  function attributes(GD, ch, lines, ctx) {
    const c = GD.classes[lc(ch.classId)] || {}, lv = Math.max(1, ch.level || 1), out = {};
    for (const [k, name] of [['Str', 'strength'], ['Dex', 'dexterity'], ['Int', 'intelligence']]) {



      let v = (c[k] || 0) + (c[k + 'PerLevel'] || 0) * (lv - 1), inc = 0;
      for (const { l, roll } of lines) {
        if (!reaches(l, ctx) || scaled(l)) continue;
        if (l.Stat === 'attribute' && (l.Of === name || l.Of === 'all_attributes')) v += num(l, roll);
        if (l.Stat === 'attribute_inc' && l.Of === name) inc += num(l, roll);
      }

      out[k.toLowerCase()] = Math.round(v * (1 + inc / 100));
    }
    return out;
  }


  function heroSheet(GD, ch, opts) {
    opts = opts || {};
    const H = GD.scaling.Hero || {}, lines = collectLines(GD, ch), ctx = { tags: new Set(), wield: wield(GD, ch), when: atRest(opts) };
    const at = attributes(GD, ch, lines, ctx), lv = Math.max(1, ch.level || 1);
    const tot = stat => { let v = 0; for (const { l, roll } of lines) if (l.Stat === stat && !arr(l.Tags).length && reaches(l, ctx) && !scaled(l)) v += num(l, roll); return v; };
    const first = Math.min(lv - 1, H.LifeFirstLevels || 0);
    const lifeBase = (H.LifeBase || 0) + first * (H.LifePerFirstLevel || H.LifePerLevel || 0) + (lv - 1 - first) * (H.LifePerLevel || 0);


    const less = lines.reduce((v, { l }) => l.Rule === 'edge_of_death' ? Math.max(v, +(l.Args || {}).v || 0) : v, 0);
    const life = Math.round((lifeBase + tot('life')) * (1 + (tot('life_inc') + at.str / 10 * (H.StrLifePer10 || 0)) / 100) * (1 - less / 100));
    const late = Math.max(0, lv - (H.ManaLateFromLevel || 1e9));
    const manaBase = (H.ManaBase || 0) + (lv - 1 - late) * (H.ManaPerLevel || 0) + late * (H.ManaPerLevelLate || 0);
    const mana = Math.round((manaBase + tot('mana')) * (1 + (tot('mana_inc') + at.int / 10 * (H.IntManaPer10 || 0)) / 100));
    let worn = { Armour: 0, Evasion: 0, EnergyShield: 0, Block: 0 };
    for (const it of ch.items || []) { const d = itemDefences(GD, it); if (d) for (const k of Object.keys(worn)) worn[k] += d[k]; }


    const gone = what => lines.some(({ l }) => l.Rule === 'give_up' && lc((l.Args || {}).what) === what) ? 0 : 1;
    const armour = gone('armour') * Math.round(((H.ArmourPerLevel || 0) * lv + worn.Armour + tot('armour')) * (1 + (tot('armour_inc') + at.str / 10 * (H.StrArmourPer10 || 0)) / 100));
    const evasion = gone('evasion') * Math.round((worn.Evasion + tot('evasion')) * (1 + (tot('evasion_inc') + at.dex / 10 * (H.DexEvasionPer10 || 0)) / 100));




    const fromPool = (read, of) => lines.reduce((v, { l, roll }) => l.Stat === 'pool_from' && lc(l.Pool) === 'energy_shield' && lc(l.Read) === read && reaches(l, ctx) ? v + num(l, roll) : v, 0) * of / 100;
    const es = gone('energy shield') * Math.round((worn.EnergyShield + tot('energy_shield')) * (1 + (tot('energy_shield_inc') + at.int / 10 * (H.IntShieldPer10 || 0)) / 100) + fromPool('evasion', evasion) + fromPool('mana', mana));


    const steps = (H.AttrPipAt || []).filter(n => at.str >= n).length, stepBlock = sum(arr(H.StepBlock).slice(0, steps));
    const block = gone('block') * Math.min(H.BlockMax || 75, worn.Block + tot('block') + stepBlock);
    const res = {}, cap = H.ResistCap || 75;
    for (const t of TYPES.slice(0, 5)) {
      let v = 0; for (const { l, roll } of lines) if (l.Stat === 'resist' && arr(l.Types).map(lc).includes(t) && reaches(l, ctx) && !scaled(l)) v += num(l, roll);

      const top = cap + lines.reduce((s, { l, roll }) => l.Stat === 'max_resist' && arr(l.Types).map(lc).includes(t) && reaches(l, ctx) && !scaled(l) ? s + num(l, roll) : s, 0);
      res[t] = { uncapped: v, max: t === 'physical' ? 0 : top, value: t === 'physical' ? 0 : Math.min(top, v) };
    }
    return { attributes: at, life, mana, es, armour, evasion, block, res, lifeRegen: life * tot('life_regen') / 100, lines };
  }







  function hitOnYou(GD, monsterLevel) {
    const H = (GD.scaling || {}).Hero || {}, lv = Math.max(1, +monsterLevel || 1);
    const armHalf = (H.ArmourHalfPerMonsterLevel || 120) * lv, evHalf = (H.EvasionHalfPerMonsterLevel || 360) * lv;
    return { armourHalf: armHalf, evasionHalf: evHalf, armourCut: A => A > 0 ? A / (A + armHalf) : 0, evade: E => E > 0 ? E / (E + evHalf) : 0,
      blockMax: H.BlockMax || 75, blockCut: (H.BlockReduction || 70) / 100, resistCap: H.ResistCap || 75 };
  }











  function weaponOf(GD, ch) {
    const a = handOf(GD, ch, 'MainHand'), o = itemIn(ch, 'OffHand'), ob = o && GD.bases[o.base];
    if (a.bare || !ob || ob.DamageMin == null || !ob.AttacksPerSecond) return a;
    const b = handOf(GD, ch, 'OffHand');
    return Object.assign({}, a, { min: a.min.map((v, t) => (v + b.min[t]) / 2), max: a.max.map((v, t) => (v + b.max[t]) / 2), time: (a.time + b.time) / 2, notes: a.notes.concat(b.notes) });
  }
  function handOf(GD, ch, slot) {
    const it = itemIn(ch, slot), b = it && itemBase(GD, it), min = zero(), max = zero(), notes = [];
    if (!b || b.DamageMin == null) {
      const row = (GD.hands.BareHands || []).filter(r => (ch.level || 1) >= r[0]).pop() || [1, 0, 0];
      min[0] = row[1]; max[0] = row[2];
      return { min, max, time: 1 / (GD.hands.BareHandsAttacksPerSecond || 1), spellPower: 0, bare: true, notes, kind: 'Fist', row: null };
    }
    min[0] = b.DamageMin; max[0] = b.DamageMax;
    let inc = 0, steel = 0, steelSpell = 0;


    for (const l of affixLines(GD, it)) {
      if (l.Stat === 'weapon_added') { const t = TYPES.indexOf(lc(arr(l.Types)[0] || 'physical')); if (t >= 0) { min[t] += +l.V || 0; max[t] += +(l.V2 != null ? l.V2 : l.V) || 0; } }
      if (l.Stat === 'weapon_damage_inc') inc += +l.V || 0;
    }
    for (const l of frameLines(GD, it)) if (l.Stat === 'weapon_damage_inc') inc += l.V; // an Oathword's Frame, a line of the weapon itself like the affix (0x6fd8340)
    const u = it.unique && GD.uniques[it.unique];
    if (u && u.Steel === 'weapon') {






      const RR = GD.redRules || {}, L = it.itemLevel || u.Level || 1, step = L >= 84 && arr(RR.SteelSteps).find(r => r[0] === (+it.redStep || 0));
      steel = step ? step[1] : lineRow(RR.SteelWeaponDamageInc, L); steelSpell = step ? step[2] : lineRow(RR.SteelSpellPowerInc || RR.SteelWeaponDamageInc, L);
    }
    if (it.quality) inc += it.quality * ((GD.hands || {}).QualityPerPoint || 0);
    for (let t = 0; t < TYPES.length; t++) { min[t] *= 1 + (inc + steel) / 100; max[t] *= 1 + (inc + steel) / 100; }


    return { min, max, time: 1 / (b.AttacksPerSecond || 1), spellPower: (+b.SpellPower || 0) * (1 + (inc + steelSpell) / 100), bare: false, notes, kind: b.Class, row: GD.weapons[lc(b.Weapon)] || null };
  }




  const onPoints = (P, x) => { let i = 0; while (i < P.length - 2 && x > P[i + 1][0]) i++; const [a, u] = P[i], [b, w] = P[i + 1]; return u * Math.pow(w / u, (Math.max(a, x) - a) / (b - a)); };
  function enemyOf(GD, opts) {
    const ML = GD.monsterLevels || {}, rank = Math.max(0, (ML.Ranks || []).indexOf(opts.rank || 'guardian'));
    const rows = opts.rivenTier ? ML.Riven : ML.Rupture, L = opts.rivenTier || opts.ruptureLevel || 1;



    const last = (rows || [])[(rows || []).length - 1], past = opts.rivenTier && last && L > last.L && rank >= 4;


    const LP = (ML.Rules || {}).LifePast, way = opts.rivenTier && last && L > last.L && LP ? LP[(ML.Ranks || [])[rank]] : null, beyond = way ? onPoints(way, L) : 1;
    const row = (rows || []).find(r => r.L === L) || (opts.rivenTier && last && L > last.L ? last : (rows || [])[0]) || {};
    const grown = past ? arr(((ML.Rules || {}).Past100 || {}).PerTier).reduce((k, [from, to, pct]) => k * Math.pow(1 + pct / 100, Math.max(0, Math.min(L, to) - from)), 1) : 1;




    const base = (row.Resist || [])[rank] || 0, R = ML.Rules || {}, set = opts.enemyResist || {};
    const resistBy = TYPES.map(t => set[t] != null && isFinite(+set[t]) ? +set[t]
      : Math.min(R.ResistMost != null ? R.ResistMost : 75, base + (lc(opts.guardianStrong) === t ? R.OwnType || 0 : 0) + (lc(opts.guardianWeak) === t ? R.Opposite || 0 : 0)));
    return { name: 'Guardian of ' + (opts.rivenTier ? 'Riven Tier ' : 'Rupture Level ') + L, resist: base, resistBy, life: ((row.Life || [])[rank] || 0) * grown * beyond };
  }





















  function blessingLines(GD, id, level, stacks) {
    const b = (GD.blessings || {})[lc(id)]; if (!b) return [];
    const out = [], n = +stacks || 0, lv = Math.max(1, +level || 1), both = arr(b.Reach).map(lc).includes('minions');
    for (const l of b.Mods || []) {
      const st = l.PerStack || l.Per != null; if (st && (!(n > 0) || (l.Per != null && lc(l.Per) !== lc(id)))) continue;
      out.push(Object.assign({}, l, { V: Math.round(((l.V || 0) + (l.PerLevel || 0) * (lv - 1)) * (st ? n : 1) * 100) / 100, PerLevel: undefined, PerStack: undefined, Per: undefined, src: b.Name }, both ? { minionsToo: true } : {}, /^vow_/.test(lc(id)) || lc(id) === 'ns103_oath_fallen' || lc(id) === 'ns103_elemental_echo' ? { fx: 'vow', by: lc(id) } : /^herald_of_/.test(lc(id)) ? { fx: 'herald', by: lc(id) } : lc(id) === 'war_banner' ? { fx: 'banner', by: 'war_banner_skill' } : {}));
    }
    return out;
  }





  function vowHold(GD, ch, maxMana, lines) { return Math.max(0, maxMana * vowPct(GD, ch, lines) / 100); }
  function vowPct(GD, ch, lines) {
    const held = (lines || collectLines(GD, ch)).filter(e => e.l.Stat === 'reservation' && !scaled(e.l) && !(e.l.When || []).length); let sum = 0;
    for (const b of ch.blessings || []) {
      const id = lc(b.id), pct = ((GD.blessings || {})[id] || {}).ReservePct || 0; if (!pct) continue;
      const gem = (ch.skills || []).find(g => lc(g.id) === id), on = l => lc(l.Of) !== 'heralds' || id.startsWith('herald_'); let less = 0;
      for (const e of held) if (on(e.l)) less += num(e.l, e.roll);
      for (const sid of gem ? supportSet(GD, gem.supports) : []) for (const m of (GD.supports[sid] || {}).Mods || []) { const l = lineOf(m); if (l && l.Stat === 'reservation' && on(l) && !scaled(l)) less += num(l); }
      sum += pct * (1 - Math.min(100, less) / 100);
    }
    return sum;
  }




  const holdsLife = (GD, ch) => (ch.passives || []).some(id => ((GD.nodes[id] || {}).Mods || []).some(l => l.Rule === 'blood_magic' || l.Rule === 'holds_life'));


  function vowHolds(GD, ch, life, mana, lines) {
    if (!holdsLife(GD, ch)) return { life: 0, mana: vowHold(GD, ch, mana, lines) };
    const R = GD.resources || {}, k = R.VowHoldPct > 0 ? (+R.HeartspendHoldLifePct || 0) / R.VowHoldPct : 0;
    return { life: Math.max(0, life * vowPct(GD, ch, lines) * k / 100), mana: 0 };
  }



  function paysLife(GD, hero, id, supports) {
    const own = tagsOf(GD, id, supports), e = hero.lines.find(({ l }) => l.Rule === 'blood_magic' && ruleTags(l).every(t => own.has(t))); if (e) return e.src;
    const P = supportSet(GD, supports || []).map(s => GD.supports[s]).find(p => p && arr(p.Mods).some(l => l && l.Rule === 'blood_magic')); return P ? P.Name : '';
  }




  function curseLines(GD, id, level, dread) {
    const c = (GD.curses || {})[lc(id)]; if (!c) return [];
    const D = c.Dread || {}, dreadPct = Math.max(0, Math.min(+dread || 0, +D.Cap || 0)) * (+D.EffectPct || 0);
    const kind = lc(c.Kind), mark = kind === 'mark', most = mark || kind === 'unravel' ? mostOf(GD, mark ? 'hunters_mark' : 'unravel') : 0;


    return (c.Mods || []).filter(l => most || (l.Per == null && !l.PerStack)).map(l => Object.assign({}, l, { V: Math.round(((l.V || 0) + (l.PerLevel || 0) * (Math.max(1, +level || 1) - 1)) * (most || 1) * 100) / 100, PerLevel: undefined, Per: undefined, PerStack: undefined, src: c.Name, foe: true }, FX[kind] ? { fx: kind, by: lc(c.Skill || id) } : {}, mark ? { mark: most } : {}, dreadPct ? { dreadPct } : {}));
  }



  const COUNTED = new Set(['damage_inc', 'damage_more', 'crit_chance_inc', 'crit_chance_base', 'crit_multi', 'speed', 'added', 'gain_as_extra', 'change_type', 'skill_becomes',
    'penetration', 'enemy_resist_lowered', 'enemy_takes_more', 'area_inc', 'gem_level', 'skill_cost', 'extra_projectiles', 'repeats', 'ailment_chance', 'ailment_damage_inc', 'ailment_multi',
    'cooldown_recovery', 'copy_share', 'ailment_faster', 'extra_ignite', 'entropy_share', 'hit_into', 'extra_minions', 'extra_bodies']);

  const NOT_DAMAGE = new Set(['attribute', 'attribute_inc', 'life', 'life_inc', 'mana', 'mana_inc', 'mana_regen_inc', 'energy_shield', 'energy_shield_inc', 'es_recharge_inc', 'es_recharge_sooner', 'armour', 'armour_inc', 'evasion', 'evasion_inc',
    'block', 'max_block', 'resist', 'max_resist', 'life_regen', 'move_speed', 'damage_taken', 'enemy_deals_less', 'taken_as', 'taken_over_time', 'recoup', 'recover_on', 'leech', 'mana_before_life', 'armour_vs_elements',
    'item_rarity', 'gold_find', 'flask_charges', 'item_defences_inc', 'weapon_added', 'weapon_damage_inc', 'pool_from', 'reservation', 'hero_max_resist']);
  const NOT_DAMAGE_RULES = new Set(['pet_gathers', 'free_from', 'shared_pain', 'overleech', 'channel_move', 'pull', 'give_up', 'leave_corpse', 'hallow', 'grants_support', 'counts_as']);




  const NOT_ON_SHEET = new Set(['splash', 'spread', 'culling', 'loot_burst', 'seeking', 'never_expire', 'absorb', 'strike_back', 'no_forsworn', 'free_crown', 'duration_inc']);


  const NOT_ON_ONE = new Set(['chains', 'forks', 'pierce', 'jump_damage']);
  const PLANNED = new Set(['enemy_low_life', 'you_not_hit', 'you_blocked', 'enemy_hallowed']);


  const EVENT_RATE = { hit: 2.983, crit: 1.742, use: 2.983, 'nth hit': 2.983, 'nth use': 2.983, 'nth poison': 2.983, warcry: 0.25, move: 0.1, sheathe: 0.333, 'when hit': 0.135, 'life lost': 2.025, evade: 0.045, 'trap off': 1.492, pulse: 1, 'channel pulse': 1 };
  const EVENT_N = { 'nth hit': 8, 'nth use': 8, 'life lost': 10, pulse: 4 }; // the program's own n where a rule names none (0x70646a0, build 126, read 26 Dec 2026, not measured)





  const noAilments = l => !!l && l.Rule === 'give_up' && lc((l.Args || {}).what) === 'ailments';





  const noMovement = l => !!l && l.Rule === 'give_up' && lc((l.Args || {}).what) === 'movement skills';




  const CORE = [0, 3, 2, 1, 4];





  function changeTypes(dmg, A, B, C) {
    const n = 5, row = (M, f) => { let s = 0; for (let t = 0; t < n; t++) s += M[f][t]; return s; };
    const own = (d, withC) => {
      const orig = d.slice();
      for (let f = 0; f < n; f++) { let back = 0; for (let t = 0; t < f; t++) back += A[f][t]; if (!back) continue; for (let t = 0; t < f; t++) { const m = A[f][t] * orig[f] / Math.max(100, back); d[t] += m; d[f] -= m; } }
      for (let f = 0; f < n; f++) {
        let fw = 0, sc = 0; for (let t = f + 1; t < n; t++) { fw += A[f][t]; if (withC) sc += C[f][t]; }
        if (!fw && !sc) continue;
        const cur = d[f], room = Math.max(0, 100 - fw), scale = sc <= room ? 1 : room / sc;
        for (let t = f + 1; t < n; t++) d[t] += cur * (A[f][t] / Math.max(100, fw) + (withC ? C[f][t] / 100 * scale : 0));
        d[f] = cur * Math.max(0, room - (withC ? sc : 0)) / 100;
      }
      return d;
    };
    let anyB = false; for (let f = 0; f < n; f++) if (row(B, f)) anyB = true;
    if (!anyB) return own(dmg.slice(), true);
    const d = own(dmg.slice(), false), conv = [0, 0, 0, 0, 0], remain = [0, 0, 0, 0, 0];
    for (let f = 0; f < n; f++) { const sb = row(B, f); for (let t = 0; t < n; t++) conv[t] += B[f][t] * d[f] / Math.max(100, sb); remain[f] = d[f] * Math.max(0, 100 - sb) / 100; }
    for (let f = 0; f < n; f++) {
      const sc = row(C, f), sa = row(A, f), k = sc ? conv[f] / Math.max(100, sc) + (sa < 100 ? remain[f] / Math.max(100 - sa, sc) : 0) : 0;
      for (let t = 0; t < n; t++) conv[t] += C[f][t] * k;
      d[f] = Math.max(0, conv[f] + remain[f] - sc * k);
    }
    return d;
  }


  const CORE_COOLDOWN = new Set(['leap_slam', 'toll_of_dread', 'flame_dash', 'vampire_dash', 'hammerstorm', 'consecrated_ground', 'holy_charge', 'wind_vault', 'iaido_thrust', 'moonfall', 'shield_charge']);








  const cooldownAt = (S, level) => {
    const c = +S.Cooldown || 0, late = +S.CooldownLate || 0, at = +S.CooldownLateAt || 0;
    return c && late && at > 1 ? c + (late - c) * Math.min(1, Math.max(0, (level - 1) / (at - 1))) : c;
  };
  const CORE_INTERVAL = new Set(['ns103_ancestral_warrior', 'ns103_horn_of_jarls', 'winter_orb', 'storm_brand', 'ember_spark', 'rime_spark', 'venom_spark', 'wayward_orb', 'summon_ballista', 'blade_vortex']);



  const ENGINE_READS = new Set(['strength', 'dexterity', 'intelligence', 'life', 'mana', 'energy_shield', 'armour', 'evasion', 'block', 'attack_speed', 'cast_speed', 'minion_life']);









  const TRIGGER_EVENTS = new Set(['crit', 'use']);
  const triggerRule = P => arr(P && P.Mods).find(l => l && l.Rule === 'cast_on' && lc((l.Args || {}).skill) === 'linked' && TRIGGER_EVENTS.has(lc((l.Args || {}).event)) && +(l.Args || {}).energy > 0);


  const otherUse = (GD, sid) => +((/Any other use charges it by (\d+(?:\.\d+)?)%/.exec((GD.supports[sid] || {}).Text || (GD.supports[sid] || {}).Description || '') || [])[1] || 0);




  const RED_TRIGGERS = new WeakMap();
  const redTriggers = (GD, ch) => {
    let all = RED_TRIGGERS.get(GD);
    if (!all) { all = new Map(); for (const [id, u] of Object.entries(GD.uniques || {})) arr(u.Mods).forEach((m, i) => { const l = lineOf(m), a = (l && l.Args) || {}, energy = lc(a.energy) === 'its use time' ? 10000 : +a.energy; if (l && l.Rule === 'cast_on' && lc(a.skill) === 'linked' && TRIGGER_EVENTS.has(lc(a.event)) && energy > 0) all.set(lc(id), { i, t: { support: lc(id), event: lc(a.event), energy } }); }); RED_TRIGGERS.set(GD, all); }
    const out = []; if (all.size && is132(GD)) for (const it of ch.items || []) { const r = it.unique && all.get(lc(it.unique)); if (r && !(it.offLines || []).includes(r.i)) out.push(r.t); }
    return out;
  };
  const triggerName = (GD, id) => ((GD.supports[id] || (GD.uniques || {})[id] || {}).Name) || '';

  const triggerIn = (GD, gem, ch) => { for (const sid of (gem && gem.supports) || []) { const l = triggerRule(GD.supports[sid]); if (l) return { support: sid, event: lc(l.Args.event), energy: +l.Args.energy }; } return ch && linksOf(gem).length ? redTriggers(GD, ch)[0] || null : null; };



  const ownerOf = (GD, id) => ((GD.skills || {})[id] || {}).Owner || ((GD.supports || {})[id] || {}).Owner || arr((GD.minions || {}).Owners).find(o => lc(o.Id) === id);







  const fillsTriggers = (GD, id) => {
    if (arr((ownerOf(GD, id) || {}).Flags).includes('FillsTriggers')) return true; if (!is130(GD)) return false;
    const T = arr((GD.skills[id] || {}).Tags).map(lc); return (T.includes('orb') || T.includes('spark') || T.includes('brand')) && !['minion', 'totem', 'trap', 'bomb'].some(t => T.includes(t));
  };




  const is132 = GD => +GD.apiBuild >= 132, REST = { crit: 1.3, use: 2.7, least: 0.5 };
  const restOf = (T, need) => { const v = T.energy > 1 ? Math.min(20, (T.event === 'crit' ? 35 : 20) / T.energy) : 1; return Math.max(REST.least * Math.min(1, v), REST[T.event] * need * v); };



  const bodyCrits = (GD, g, event) => is132(GD) && event === 'crit' && (lasting(GD, g.id) || placedBy(g));
  const placedBy = gem => ((gem && gem.supports) || []).some(s => s === 'totem_support' || s === 'trap_support');
  const lasting = (GD, id) => !!(ownerOf(GD, id) && !ownerOf(GD, id).LinkedSkill) || arr((GD.skills[id] || {}).Tags).some(t => ['minion', 'totem'].includes(lc(t)));

  const linksOf = gem => gem && gem.link ? String(gem.link).split(',').map(x => x.trim()).filter(x => x && x !== 'none' && x !== gem.id) : [];
  const linksTo = (gem, id) => !!gem.link && linksOf(gem).includes(id);

  const ownTrigger = (GD, gem) => gem && gem.link !== undefined && !linksOf(gem).length ? triggerIn(GD, gem) : null;





  const CAST_ON = P => arr(P && P.Mods).some(l => l && l.Rule === 'cast_on' && lc((l.Args || {}).skill) === 'linked');
  function curseStands(GD, ch, id, main) {
    const gems = ch.skills || [], bar = new Set((ch.bar || []).map(lc)), me = gems.find(s => s.id === lc(id)), holds = g => ((g && g.supports) || []).some(s => CAST_ON(GD.supports[s])) || !!triggerIn(GD, g, ch);
    if (me && me.supports.includes('woe_bearer')) return true; // 0x6f3b730 passes over a gem with it (row +0x28)
    const by = gems.filter(s => s.id !== lc(id) && bar.has(s.id) && linksTo(s, lc(id)) && holds(s)), own = !!me && me.link !== undefined && !linksOf(me).length && holds(me);
    if (!by.length && !own) return true;
    const m = gems.find(s => s.id === lc(main)); if (!m) return true;
    const T = triggerIn(GD, by.length ? by.find(s => s === m) : me, ch);
    return !!T && dealsDamage(GD, m.id) && (bodyCrits(GD, m, T.event) || (!lasting(GD, m.id) || fillsTriggers(GD, m.id)) && !placedBy(m));
  }

  function triggerOf(GD, ch, id, opts) {
    const gems = ch.skills || [], me = gems.find(s => s.id === id);
    if (!dealsDamage(GD, id) || lasting(GD, id) || placedBy(me)) return null;


    const told = lc(opts.main || ch.main), pin = told && told !== id ? told : lc(opts.pin !== undefined ? opts.pin : told), bar = new Set((ch.bar || []).map(lc)), holder = s => !bar.size || bar.has(s.id) || s.id === pin;
    const byAll = gems.filter(s => s.id !== id && linksTo(s, id) && holder(s) && triggerIn(GD, s, ch)), by = byAll.find(s => s.id === (lc(opts.triggerSource) || pin)) || byAll[0], ownT = ownTrigger(GD, me);
    const fired = g => gems.some(s => s.id !== g.id && holder(s) && linksTo(s, g.id) && triggerIn(GD, s, ch)) || !!ownTrigger(GD, g);
    const canFire = (g, any, ev) => dealsDamage(GD, g.id) && (bodyCrits(GD, g, ev) || (!lasting(GD, g.id) || fillsTriggers(GD, g.id)) && !placedBy(g)) && (any || !fired(g));
    if (opts.triggerSource) {
      const g = gems.find(s => s.id === lc(opts.triggerSource)), t = by && by === g ? triggerIn(GD, by, ch) : ownT || { support: 'cast_on_crit', event: 'crit', energy: +((triggerRule(GD.supports.cast_on_crit) || {}).Args || {}).energy || 0 };
      return g && g.id !== id && canFire(g, true, t.event) && t.energy > 0 ? Object.assign({ source: g.id, mode: 'chosen', turns: [id] }, t) : null;
    }








    if (bar.size && !bar.has(id)) return null;
    if (by) { const t = triggerIn(GD, by, ch); return canFire(by, by.id === pin, t.event) ? Object.assign({ source: by.id, mode: 'link', turns: turnsOf(GD, ch, id, by.id, t.support, by.id === pin) }, t) : null; }
    if (!ownT || (pin && pin === id)) return null;

    const pinned = pin && bar.has(pin) && gems.find(g => g.id === pin), can = pinned ? [pinned].filter(g => canFire(g, true, ownT.event)) : gems.filter(g => g.id !== id && bar.has(g.id) && canFire(g, false, ownT.event));
    const main = can.length < 2 ? can[0] : can.map(g => ({ g, dps: calcSkill(GD, ch, g.id, Object.assign({}, opts, { hand: true, hitsPerSec: 0, projOnTarget: 0, totemCount: 0 })).dps })).sort((a, b) => b.dps - a.dps)[0].g;
    return main ? Object.assign({ source: main.id, mode: 'self', turns: turnsOf(GD, ch, id, main.id, ownT.support, true) }, ownT) : null;
  }



  function turnsOf(GD, ch, id, source, support, isMain) {
    const gems = ch.skills || [], bar = new Set((ch.bar || []).map(lc)), linked = g => bar.size && !bar.has(g.id) ? [] : gems.filter(s => s.id !== g.id && linksTo(s, g.id) && triggerIn(GD, s, ch));
    const out = gems.filter(g => g.id !== source && dealsDamage(GD, g.id) && !lasting(GD, g.id) && !placedBy(g) && (linked(g).length ? linked(g).some(s => s.id === source && triggerIn(GD, s, ch).support === support)
      : isMain && bar.has(g.id) && (ownTrigger(GD, g) || {}).support === support)).map(g => g.id);
    return out.includes(id) ? out : [id];
  }
  function firedPace(GD, ch, id, T, opts) {
    const hand = x => calcSkill(GD, ch, x, Object.assign({}, opts, { hand: true })), p = hand(T.source);
    const uses = !p.barred && p.cycleS > 0 && isFinite(p.cycleS) ? 1 / p.cycleS : 0, events = uses * (T.event === 'crit' ? p.critChance / 100 + (1 - p.critChance / 100) * otherUse(GD, T.support) / T.energy : 1), charge = T.energy / 100 * p.charge.base;
    if (is132(GD)) { // the rest (restOf above)
      const src = (ch.skills || []).find(g => g.id === T.source), ev = uses * (T.event === 'crit' ? p.critChance / 100 * (src && bodyCrits(GD, src, 'crit') && (placedBy(src) || !fillsTriggers(GD, src.id)) ? p.bodies : 1) : 1);
      const rest = sum(T.turns.map(x => { const c = hand(x).charge; return restOf(T, c.need / Math.max(1e-9, 1 + c.faster / 100)); })) / T.turns.length;
      return { source: T.source, sourceName: (GD.skills[T.source] || {}).Name || T.source, support: T.support, mode: T.mode, event: T.event, energy: T.energy, crit: p.critChance, uses, events: ev, rest, pace: ev > 0 ? 1 / (rest + 1 / ev) / T.turns.length : 0 };
    }
    let turns = 0;
    for (const x of T.turns) { const c = hand(x).charge, need = c.need / Math.max(1e-9, 1 + c.faster / 100); if (need > 0 && charge > 0) turns += need / Math.min(need, charge); }
    return { source: T.source, sourceName: (GD.skills[T.source] || {}).Name || T.source, support: T.support, mode: T.mode, event: T.event, energy: T.energy, crit: p.critChance, uses, events, pace: turns > 0 ? events / turns : 0 };
  }



  const BODY_WORDS = { ballista: 'totem', ancestral: 'totem', orbiting: 'orbit' };
  const calledTags = l => lc((l.Args || {}).bodies).replace('skeleton warrior', 'skeleton_warrior').replace('skeletal mage', 'skeletal_mage').replace('holy elemental', 'holy_elemental').replace('left in the ground', '')
    .split(/[\s,]+/).map(w => w.replace(/s$/, '')).filter(w => w && !['and', 'or', 'blade', 'hammer', 'warrior'].includes(w)).map(w => BODY_WORDS[w] || w);


  const ADDED_AT = [[1, 0.01], [5, 0.025], [8, 0.055], [10, 0.08], [13, 0.18], [15, 0.3], [16, 0.52], [18, 0.75], [20, 1], [25, 1.2]];
  const addedAt = lv => { const i = ADDED_AT.findIndex(r => lv <= r[0]); if (i <= 0) return ADDED_AT[i < 0 ? ADDED_AT.length - 1 : 0][1]; const [a, x] = ADDED_AT[i - 1], [b, y] = ADDED_AT[i]; return x + (y - x) * (lv - a) / (b - a); };

  function manaOf(GD, S, level, W) {
    const perS = ((GD.gemGrowth || {}).ManaASecondByLevel || [])[level - 1], own = (S.ManaByLevel || [])[level - 1] != null ? S.ManaByLevel[level - 1] : +S.ManaCost || 0;
    return S.WeaponPct != null && own > 0 && perS && W.row && W.row.AttacksPerSecond ? perS / W.row.AttacksPerSecond * (S.WeaponTimePct != null ? S.WeaponTimePct : 100) / 100 : own;
  }
  const TRIGGER_ROWS = new Set(['channel_conduit', 'cast_on_crit', 'cast_when_hit', 'cast_on_minion_death', 'oathcall', 'oathstone_answer']);






  const TYPE_HINT = new Map(), TYPE_STATES = new Set(['enemy_bleeding', 'enemy_poisoned', 'enemy_burning', 'enemy_chilled']);
  const TYPE_SAFE = new Set(['damage_inc', 'damage_more', 'crit_multi', 'crit_chance_inc', 'crit_chance_base', 'enemy_deals_less', 'enemy_takes_more', 'enemy_resist_lowered', 'leech', 'penetration', 'ailment_damage_inc', 'ailment_multi', 'ailment_chance']);
  function calcSkill(GD, ch, skillId, opts) {
    opts = opts || {};



    if (!opts.layCache && !opts.noCalls && !api.noLayCache) opts = Object.assign({}, opts, { layCache: new Map() });
    const id = lc(skillId), S = GD.skills[id];
    if (!S) return null;
    if (!opts.hand && !opts.fired) {
      const T = triggerOf(GD, ch, id, opts), f = T && firedPace(GD, ch, id, T, opts);
      if (f) return calcSkill(GD, ch, id, Object.assign({}, opts, { fired: f }));
    }
    const gem = (ch.skills || []).find(s => s.id === id) || { id, level: 1, supports: [] };
    const hero = opts.hero || heroSheet(GD, ch, opts), W = weaponOf(GD, ch), notes = W.notes.slice(), notCounted = [];



    const supIds = supportSet(GD, gem.supports).slice();
    for (const d of arr(ch.dark)) if (d.skill === id) notes.push((GD.supports[d.id] || { Name: d.id }).Name + ' not counted: support socket ' + d.socket + ' needs ' + d.need + ' ' + d.attr.replace(/^./, c => c.toUpperCase()) + ', you have ' + d.have + '.');
    for (const s of gem.supports || []) if (!supIds.includes(s)) { const k = shapeOf(GD, s), by = k < 0 ? 'totem_support' : supIds.find(x => shapeOf(GD, x) >= 0); notes.push((GD.supports[s] || { Name: s }).Name + ' does nothing here: ' + (GD.supports[by] || { Name: by }).Name + ' already changes how the Skill travels.'); }


    const shaped = supIds.some(s => shapeOf(GD, s) >= 0);
    { const own = tagsOf(GD, id, supIds); for (const { l } of hero.lines) if (l.Rule === 'grants_support' && ruleTags(l).every(t => own.has(t))) { const P = Object.values(GD.supports || {}).find(p => lc(p.Name) === lc((l.Args || {}).support)); if (P && !supIds.includes(lc(P.Id)) && !(shaped && shapeOf(GD, P.Id) >= 0)) supIds.push(lc(P.Id)); } }
    const tags = tagsOf(GD, id, supIds);
    const ctx = { tags, wield: wield(GD, ch), when: atRest(opts, S) };
    const isAttack = S.WeaponPct != null, isMinion = tags.has('minion');


    let level = Math.min(gem.level || 1, gemHeld(GD, ch, id, hero.attributes));
    for (const { l, roll } of hero.lines) if (l.Stat === 'gem_level' && reaches(l, ctx)) level += num(l, roll);

    level = Math.max(1, Math.min(40, Math.round(level)));


    const lines = hero.lines.filter(e => e.l.gemOf !== id), add = (l, src, own, sup) => { l = lineOf(l); if (l && (l.Stat || l.Rule)) lines.push({ l, src, own: !!own, sup: !!sup }); };
    for (const l of S.Lines || []) add(l, S.Name, true);
    for (const r of S.AtLevel || []) if (level >= r.Level) for (const l of r.Lines || []) add(l, S.Name + ' (gem level ' + r.Level + ')', true);
    let manaMult = 1;
    for (const sid of supIds) {
      const P = GD.supports[sid]; if (!P) { notes.push('Support not in the game data: ' + sid); continue; }




      if (!opts.unmetSupports && !supportMet(GD, sid, hero.attributes)) { const n = supportNeed(GD, sid); notes.push(P.Name + ' not counted: it needs ' + n.need + ' ' + n.attr.replace(/^./, c => c.toUpperCase()) + '.'); continue; }
      for (const l0 of (P.Mods || []).concat(P.Lines || [])) {
        let l = lineOf(l0);
        if (l.Rule === 'cast_on' && l === triggerRule({ Mods: [l] })) continue; // counted at the Skill it fires (triggerOf)




        add(l, P.Name, false, true);
      }













      const tl = TRIGGER_ROWS.has(sid) ? 0 : Math.max(0, +((gem.temper || {})[sid]) || 0);
      if (tl) add({ Stat: 'damage_more', V: temperMore(tl) }, P.Name + ' (Tempered ' + tl + ')', false, true);
      manaMult *= Math.max(1, (+P.ManaMultiplier || 1) - (+P.ManaMultiplier > 1 ? TEMPER_COST * Math.min(TEMPER_ROWS, tl) : 0));
    }







    const noAil = !isMinion && lines.some(({ l }) => noAilments(l));




    if (+GD.apiBuild >= 132 && !noAil) for (const a of Object.values(GD.ailments || {})) {
      const m = /Every (\w+) hit (?:has an? (\d+)% chance to \w+|\w+s)\./.exec(a.Text || ''); if (m && lc(m[1]) === lc(a.Type)) add({ Stat: 'ailment_chance', V: m[2] ? +m[2] : 100, Of: a.Id }, a.Name, true);
    }






    const ruleOwn = new Set(tags), turnedTo = lines.filter(({ l, own, sup, roll }) => (own || sup) && l.Stat === 'skill_becomes' && (l.V == null || num(l, roll) >= 100)).map(({ l }) => lc(l.To)), firstTurn = CORE.map(i => TYPES[i]).find(t => turnedTo.includes(t)); if (firstTurn) ruleOwn.add(firstTurn);
    for (const { l } of hero.lines) { if (l.mark) ctx.when.add('enemy_marked'); if (l.fx === 'woe') ctx.when.add('enemy_woe'); if (l.fx === 'sentence') ctx.when.add('enemy_sentenced'); }



    const critLays = new Set(), helpers = helperLays(GD, ch, hero); let held = [];

    const hintKey = id + (ch.noUnravel ? '|bare' : ''), opts0 = opts; let hinted = false;
    if (!(opts.noType && opts.noType.id === id) && !opts.noHint && !api.noHints) { const h = TYPE_HINT.get(hintKey); if (h && h.length) { hinted = true; opts = Object.assign({}, opts, { noType: { id, of: h } }); } }
    const noType = opts.noType && opts.noType.id === id ? opts.noType.of : [];
    if (!noAil && !isMinion) for (const { l } of lines) if (l.Rule === 'crit_ailment' && reaches(l, ctx) && ruleTags(l).every(t => ctx.tags.has(t))) for (const a of Object.values(GD.ailments || {})) if (lc((l.Args || {}).lay).split(' ').some(w => w === lc(a.Id)) || /of their type/i.test((l.Args || {}).lay)) critLays.add(a.Id);
    {




      const mine = e => !isMinion || e.own || e.sup || forMinions(e.l) || ruleTags(e.l).some(t => MINION_TAGS.has(t)), its = lines.filter(mine);
      const laid = of => its.some(({ l }) => l.Rule === 'lay_on_hit' && lc((l.Args || {}).of) === of && ruleTags(l).every(t => ctx.tags.has(t)));

      if (laid('maim')) ctx.when.add('enemy_maimed');



      if (is132(GD)) for (const [of, types] of [['maim', ['physical']], ['exposed', undefined]]) { const st = arr(GD.ailmentStates).find(x => lc(x.Id) === of); if (st && +st.V > 0 && laid(of)) add({ Stat: 'enemy_takes_more', V: +st.V, Types: types }, st.Name, true); }

      if (ctx.tags.has('channelling')) ctx.when.add('you_channelling');


      const extraBleed = its.some(({ l }) => l.Rule === 'stack_on' && lc((l.Args || {}).stack) === 'extra bleeds' && ruleTags(l).every(t => ctx.tags.has(t)));
      const can = id => critLays.has(id) || !noAil && (laid(id) || id === 'bleed' && extraBleed) || !noAil && its.some(({ l, roll }) => l.Stat === 'ailment_chance' && lc(l.Of) === id && reaches(l, ctx) && !scaled(l) && num(l, roll) > 0);
      for (const [id, w] of [['bleed', 'enemy_bleeding'], ['poison', 'enemy_poisoned'], ['ignite', 'enemy_burning'], ['chill', 'enemy_chilled']]) if (!ctx.when.has(w) && !noType.includes(id) && can(id)) { ctx.when.add(w); held.push({ id, w }); }

      for (const h of helpers) { const w = h.of === 'ignite' ? 'enemy_burning' : ''; if (w && h.stands >= 0.999) { held = held.filter(x => x.w !== w); if (!ctx.when.has(w)) notes.push(h.name + ': the enemy counts as Burning. From the game text, not yet checked in the game.'); ctx.when.add(w); } }
      for (const a of Object.values(GD.ailments || {})) for (const l0 of a.Mods || []) { const l = lineOf(l0); if (l && l.Stat && a.Id !== 'shock') { const k = held.some(x => x.id === a.Id) && opts.ailShare && opts.ailShare.id === id && opts.ailShare[a.Id] < 1 ? opts.ailShare[a.Id] : 1; add(Object.assign({}, l, a.Id === 'chill' ? { ail: 'chill' } : null, k < 1 ? { V: l.V * k } : null), a.Name); } }



      for (const a of GD.ailmentGround || []) for (const l0 of a.Mods || []) { const l = lineOf(l0); if (l && l.Stat) add(l, a.Name, true); } // own: it reaches Minions (hallowSteady)









    }




    const mainId = lc(opts.main || ch.main) || id, focus = { v: 0, v2: 0, src: '' };















    const mainMoves = () => mainTags().has('movement') && !hero.lines.some(({ l }) => noMovement(l)); let barred = false;
    let mainT = null; const mainTags = () => mainT || (mainT = mainId === id ? tags : tagsOf(GD, mainId, ((ch.skills || []).find(g => g.id === mainId) || {}).supports)), onBar = t => tags.has(t) || (arr(ch.bar).length ? ch.bar.map(lc) : gemIds(ch)).concat(id).some(b => tagsOf(GD, b, ((ch.skills || []).find(g => g.id === b) || {}).supports).has(t));
    const words = x => lc(x).replace(/^(an?|the) /, '').replace(/ (hit|hits|skill|skills)$/, '').replace(/ballistas/, 'totem').split(/ and | /).map(t => t.replace(/s$/, '')).filter(Boolean);
    const eventShare = (ev, n, s) => {
      const places = /^(you place|placing) /.test(lc(ev)), mine = () => places ? tagsOf(GD, mainId, []) : mainTags(); ev = lc(ev).replace(/^(you place|placing) /, '');
      if (ev === 'sheathe' || ev === 'you sheathe') return onBar('sheathe') ? 1 - Math.exp(-EVENT_RATE.sheathe / n * s) : 0;
      if (/block|enemy hits|when hit/.test(ev)) return 0;
      if (/warcry/.test(ev)) return onBar('cry') ? 1 - Math.exp(-0.25 / n * s) : 0;
      if (/movement|^move$|roll/.test(ev)) return mainMoves() ? 1 - Math.exp(-0.1 / n * s) : 0;
      if (/tenth of your mana/.test(ev)) return manaShare() >= 0.1 ? 1 : 0;



      if (/^two hits in a row/.test(ev) || ev === 'minion hit') return 0.45;
      if (/of one element/.test(ev)) return 0; // 0.45 in the program, but on the waiting list below: Magetest's sheet, 27 Dec 2026, build 129: More x1.027 over with it, exact without; the log's planned shares do not name it
      if (/^an? .+ or /.test(ev)) return ev.split(' or ').some(p => words(p).every(t => mine().has(t))) ? 1 : 0;
      return /^an? /.test(ev) && words(ev).every(t => mine().has(t)) ? 1 : 0;
    };

    const eventRate = ev => (ev === 'warcry' && !onBar('cry')) || (ev === 'sheathe' && !onBar('sheathe')) || (ev === 'trap off' && !onBar('trap')) || ev === 'move' ? 0 : EVENT_RATE[ev] || 0;



    const beside = ev => ev === 'move' && mainMoves() ? EVENT_RATE.move : eventRate(ev);
    const manaShare = () => { const m = mainId === id ? S : GD.skills[mainId] || {}, g = (ch.skills || []).find(x => x.id === mainId) || gem; return hero.mana > 0 ? manaOf(GD, m, mainId === id ? level : g.level || 1, W) / hero.mana : 0; };
    const comboLine = l => {
      const A = l.Args || {}, of = words(A.b), el = /of another/i.test(A.b), who = el ? ['spell'] : of;
      if (!(A.v > 0) || !who.length || (isMinion ? who[0] !== 'minion' : !who.some(t => tags.has(t)) || (!/ and /i.test(A.b) && !who.every(t => tags.has(t))))) return null;
      const share = eventShare(A.a, Math.max(1, +A.n || 1), +A.s || 0); if (!(share > 0)) return null;
      return Object.assign({ Stat: 'damage_more', V: Math.round(A.v * share * 1e4) / 1e4, combo: true }, el ? { Types: ['lightning', 'cold', 'fire'] } : {});
    };



    const byHand = !isMinion && !tags.has('totem'), moving = arr(S.Tags).some(t => lc(t) === 'movement'); let handsOff = false, again = 0;
    const fit = []; let faster = 0;






    const canChain = tags.has('chain') || +S.Chains > 0 || lines.some(({ l, roll }) => l.Stat === 'chains' && reaches(l, ctx) && num(l, roll) > 0); let jumpHits = 0, jumpWhole = 0;







    const woes = new Set(hero.lines.filter(({ l }) => l.fx === 'woe').map(({ l }) => l.by)).size;
    let armyN = null; const marks = (hero.lines.find(({ l }) => l.mark) || { l: {} }).l.mark || 0;


    const perCount = l => { const p = lc(l.Per); return p === 'hero_level' ? Math.max(1, +ch.level || 1) : p === 'fury' ? (isMinion ? 0 : +((ch.blessings || []).find(b => lc(b.id) === 'fury') || {}).stacks || 0) : p === 'minion_kind' ? new Set((ch.bar || []).map(lc).filter(b => arr((GD.skills[b] || {}).Tags).map(lc).includes('minion'))).size : p === 'mark' ? marks : p === 'woe' ? woes : p === 'minion' ? (armyN == null ? (armyN = ofHero(ch, hero, 'army', () => armyOf(GD, ch, hero.lines))) : armyN) : 0; };













    const typeIn = s => (/^(physical|fire|cold|lightning|poison) damage$/.exec(s) || [])[1];
    const pairs = hero.lines.filter(({ l }) => l.Rule === 'counts_as' && reaches(l, isMinion ? Object.assign({}, ctx, { tags: new Set() }) : ctx)).map(e => ({ src: e.src, a: lc(e.l.Args.a), b: lc(e.l.Args.b), v: +e.l.Args.v || 0 }));



    if (+GD.apiBuild >= 132) { const got = {}; for (const p of pairs) { const k = (AS[p.a] || p.a) + '>' + (AS[p.b] || p.b); p.v = Math.min(p.v, Math.max(0, 100 - (got[k] || 0))); got[k] = (got[k] || 0) + p.v; } }
    const copied = (from, x, how) => from.map(e => Object.assign({}, e, { l: Object.assign({}, e.l, how(e)), roll: undefined, src: e.src + ' (' + x.src + ')' })), at = (e, x) => num(e.l, e.roll) * x.v / 100, incLine = l => l.Stat === 'damage_inc' || l.Stat === 'ailment_damage_inc';
    const all = pairs.length ? lines.concat(...pairs.map(x => {
      const a = AS[x.a], b = x.b === 'minions' ? 'minion' : AS[x.b];
      if (a && b) return tags.has(b) && isMinion === (b === 'minion') ? copied(hero.lines.filter(({ l }) => incLine(l) && (arr(l.Tags).map(lc).includes(a) || (a === 'minion' && l.minionsToo)) && (isMinion ? !forMinions(l) : !tags.has(a))), x, e => ({ V: at(e, x), Tags: arr(e.l.Tags).filter(t => lc(t) !== a).concat(b), minionsToo: undefined })) : [];
      if (x.a === 'your engines') return isMinion && b === 'minion' ? copied(hero.lines.filter(({ l }) => l.Stat === 'engine' && !forMinions(l)), x, e => ({ Part: (e.l.Part || 1) * x.v / 100, Tags: arr(e.l.Tags).concat(b) })) : [];
      if (isMinion) return [];
      if (x.a === 'fire damage' && x.b === 'bleeding') return copied(lines.filter(({ l }) => l.Stat === 'damage_inc' && arr(l.Types).map(lc).includes('fire')), x, e => ({ Stat: 'ailment_damage_inc', Of: 'bleed', Types: undefined, V: at(e, x) }));
      const ta = typeIn(x.a), tb = typeIn(x.b), hasType = (l, t) => arr(l.Types).map(lc).includes(t);
      if (tb && (a || ta)) return copied(lines.filter(({ l }) => l.Stat === 'damage_inc' && !hasType(l, tb) && (a ? arr(l.Tags).map(lc).includes(a) && !tags.has(a) : hasType(l, ta))), x,
        e => ({ V: at(e, x), Tags: arr(e.l.Tags).filter(t => lc(t) !== a), Types: arr(e.l.Types).filter(t => lc(t) !== ta).concat(tb) }));
      if (x.a === 'bleed damage' && x.b === 'poisons') return copied(lines.filter(({ l }) => l.Stat === 'ailment_damage_inc' && lc(l.Of) === 'bleed'), x, e => ({ Of: 'poison', V: at(e, x) }));
      if (x.a === 'chill effect' && x.b === 'shock') return copied(lines.filter(({ l }) => l.Stat === 'effect_inc' && lc(l.Of) === 'chill'), x, e => ({ Of: 'shock', V: at(e, x) }));
      return [];
    })) : lines;








    const raises = !isMinion ? Object.assign({}, ctx, { tags: new Set([...ctx.tags, 'minion']) }) : null;
    let neverCrit = 0, onShock = false, onFreeze = false, comeBack = 0; const frozen = opts.freezeShare && opts.freezeShare.id === id ? opts.freezeShare : null; const hitMore = [], nexts = [];
    if (hero.lines.some(({ l }) => l.Rule === 'edge_of_death')) ctx.when.add('you_low_life');













    let onHallow = false; const hallowCrit = opts.hallowCrit && opts.hallowCrit.id === id ? opts.hallowCrit.rate : null;
    const planned = w => {
      if (w === 'enemy_low_life') return 0.5;
      if (w === 'you_not_hit') return 0.582;
      if (w === 'you_blocked') return 1 - Math.exp(-4 * EVENT_RATE['when hit'] * Math.max(0, Math.min(100, +hero.block || 0)) / 100);


      if (hallowSteady(GD, ch, hero) || opts.hallowed) return 1;
      let off = 1;
      for (const { l } of lines) if (l.Rule === 'hallow' && ruleTags(l).every(t => ctx.tags.has(t))) {
        const A = l.Args || {}, ev = lc(A.event), r = ev === 'block' ? EVENT_RATE['when hit'] * Math.max(0, Math.min(100, +hero.block || 0)) / 100 : ev === 'crit' && hallowCrit != null ? hallowCrit : eventRate(ev);
        if (ev === 'crit') onHallow = true;
        off *= Math.exp(-r / Math.max(1, +A.n || EVENT_N[ev] || 1) * (+A.s || 0));
      }
      return 1 - off;
    };
    const calls = [], lasts = [], standing = placedBy(gem) || !!(ownerOf(GD, id) || {}).BodyAt;
    for (const e0 of all) {
      let e = e0, l = e.l;


      if (arr(l.Tags).includes('by_hand')) { if (!byHand) continue; l = Object.assign({}, l, { Tags: arr(l.Tags).filter(t => t !== 'by_hand') }); e = Object.assign({}, e, { l }); }
      if (l.Rule === 'use_last_skill') { lasts.push({ src: e.src, line: l, roll: e.roll }); continue; } // the strikes step below
      if (l.Rule === 'strike_at_once') { if (standing && calledTags(l).some(t => tags.has(t))) calls.push({ src: e.src, line: l, roll: e.roll }); continue; } // the strikes step below
      if (l.Per !== undefined && l.Per !== null && l.Stat && l.PerLevel == null && (COUNTED.has(l.Stat) || l.Stat === 'effect_inc')) { const c = perCount(l); if (c > 0) { l = Object.assign({}, l, { V: (+l.V || 0) * c / (+l.N || 1), Per: undefined }, l.V2 != null ? { V2: +l.V2 * c / (+l.N || 1) } : {}); e = { l, src: e.src, own: e.own, sup: e.sup }; } }
      if (l.Rule === 'focus') { const A = l.Args || {}; focus.v += +A.v || 0; focus.v2 += +A.v2 || 0; focus.src = focus.src || e.src; fit.push(e); continue; }

      if (l.Stat === 'energy_gain' && !scaled(l) && reaches(l, ctx)) { faster += num(l, e.roll); if (opts.fired) fit.push(e); continue; }
      if (l.Stat && (NOT_DAMAGE.has(l.Stat) || NOT_ON_ONE.has(l.Stat))) continue;
      if (noAilments(l)) { if (noAil) fit.push(e); continue; }

      if (l.Rule === 'grants_support' && !Object.values(GD.supports || {}).some(p => lc(p.Name) === lc((l.Args || {}).support))) { notCounted.push({ src: e.src, line: l }); continue; }
      if (moving && noMovement(l)) { fit.push(e); hitMore.push(-100); handsOff = true; barred = true; continue; }
      if (l.Rule && NOT_DAMAGE_RULES.has(l.Rule)) continue;
      if (l.Rule && (NOT_ON_SHEET.has(l.Rule) || (l.Rule === 'returning' && (l.Args || {}).only))) continue; // "what they missed on the way out": nothing on one enemy
      if (l.Rule === 'edge_of_death') { fit.push(e); continue; } // you_low_life, above

      if (l.Stat) for (const w of arr(l.When)) if (PLANNED.has(w) && !ctx.when.has(w)) { l = Object.assign({}, l, { V: num(l, e.roll) * planned(w), When: arr(l.When).filter(x => x !== w) }); e = { l, src: e.src, own: e.own, sup: e.sup }; }
      if (l.Stat && l !== e0.l && !(Math.abs(+l.V) > 0)) continue;

      if (l.Stat && arr(l.When).includes('enemy_shocked') && !ctx.when.has('enemy_shocked')) {
        const l2 = Object.assign({}, l, { When: arr(l.When).filter(w => w !== 'enemy_shocked') });
        if (NOT_DAMAGE.has(l.Stat) || !reaches(l2, ctx) || (isMinion && !forMinions(l) && !e.own && !e.sup)) continue;
        onShock = true; if (!(opts.shockShare > 0)) continue;
        l = Object.assign(l2, { V: num(l, e.roll) * opts.shockShare, state: true }); e = { l, src: e.src, own: e.own, sup: e.sup };
      }

      if (l.Stat) for (const [w, k] of [['enemy_brittle', 'brittle'], ['enemy_chilled', 'frozen']]) if (arr(l.When).includes(w) && !ctx.when.has(w)) {
        const l2 = Object.assign({}, l, { When: arr(l.When).filter(x => x !== w) });
        if (NOT_DAMAGE.has(l.Stat) || !reaches(l2, ctx) || (isMinion && !forMinions(l) && !e.own && !e.sup)) continue;
        onFreeze = true; if (!(frozen && frozen[k] > 0)) continue;
        l = Object.assign(l2, { V: num(l, e.roll) * frozen[k], state: true }); e = { l, src: e.src, own: e.own, sup: e.sup };
      }




      if (l.Rule === 'heavy_blow' && arr(l.When).includes('enemy_far') && !(+opts.distance > 0 && +opts.distance <= 7)) { l = Object.assign({}, l, { When: arr(l.When).filter(w => w !== 'enemy_far') }); e = Object.assign({}, e, { l }); }
      if (!reaches(l, ctx) && !((e.sup || e.own) && raises && reaches(l, raises))) continue;






      const mainAdds = l.Stat === 'added' && lc(arr(l.Types)[0]) === 'skill' && mainId === id && hero.lines.some(x => x.src === e.src && x.l.Rule === 'focus');



      if (isMinion && !forMinions(l) && !mainAdds && !e.own && !e.sup && l.Stat !== 'extra_minions' && l.Rule !== 'combo' && !ruleTags(l).slice(0, 1).some(t => t.split(' and ').some(x => MINION_TAGS.has(x)))) continue;



      if (l.Rule === 'never_crit') { if (!isMinion && ruleTags(l).every(t => tags.has(t))) { fit.push(e); neverCrit++; hitMore.push(+(l.Args || {}).v || 0); } continue; }


      if (l.Rule === 'hands_off') { if (byHand) { fit.push(e); hitMore.push(-100); handsOff = true; } continue; }




      if (l.Rule === 'aftershock') { if (ruleTags(l).every(t => t.split(' ').every(x => ruleOwn.has(x)))) { fit.push(e); again += (+(l.Args || {}).v || 0) / 100; } continue; }



      if (l.Rule === 'returning') { const A = l.Args || {}; if (e.sup || !isMinion && ruleTags(l).every(t => t.split(' ').every(x => tags.has(x)))) { fit.push(e); if (+A.v && +A.v !== 35) again += A.v / 100; else comeBack++; } continue; }
      if (l.Rule === 'mirror') { if (hero.lines.some(x => x.mirror)) fit.push(e); else notCounted.push({ src: e.src, line: l, roll: e.roll }); continue; } // mirrorRing: its lines are in the sheet already

      if (l.Rule === 'empower_next' || (l.Rule === 'sure_crit' && (l.Args || {}).event)) { if (!isMinion && ruleTags(l).every(t => t.split(' ').every(x => tags.has(x)))) nexts.push(e); continue; }


      if (l.Rule === 'lay_on_hit' && ['bleed', 'poison', 'ignite'].includes(lc((l.Args || {}).of)) && ruleTags(l).every(t => tags.has(t))) { fit.push(e); continue; }


      if (l.Rule === 'spend_stacks' && is132(GD) && lc((l.Args || {}).stack) === 'fury') { const n = +((ch.blessings || []).find(b => lc(b.id) === 'fury') || {}).stacks || 0; if (!isMinion && !standing && ruleTags(l).every(t => tags.has(t))) { if (n > 0) fit.push({ l: { Stat: 'damage_more', V: (+l.Args.v || 0) * n }, src: e.src }); else notCounted.push({ src: e.src, line: l }); } continue; }
      if (l.Rule === 'lay_on_hit' && lc((l.Args || {}).of) === 'maim' && ruleTags(l).every(t => tags.has(t))) { fit.push(e); continue; } // ctx.when, above

      if (l.Rule === 'cast_on' && redTriggers(GD, ch).length && lc((l.Args || {}).skill) === 'linked' && TRIGGER_EVENTS.has(lc((l.Args || {}).event)) && (ch.skills || []).some(g => linksOf(g).length)) continue; // a red's trigger: counted at the Skill it fires (redTriggers)
      if (l.Rule === 'combo') { const c = comboLine(l); if (c) fit.push({ l: c, src: e.src }); else notCounted.push({ src: e.src, line: l }); continue; }
      if (l.Stat === 'engine' && ENGINE_READS.has(lc(l.Read)) && l.N > 0) { fit.push(e); continue; }
      if (l.Rule === 'unused_jumps') { if (canChain && (e.own || ruleTags(l).some(t => tags.has(t)))) { const A = l.Args || {}, n = +A.max || 1; fit.push(e); if (+A.v && +A.v !== 35) { again += n * A.v / 100; jumpWhole += n * (1 - A.v / 100); } else jumpHits += n; } continue; } // the parts step below; its own share: canChain above
      if (['shock', 'chill', 'freeze'].includes(lc(l.Of)) && l.Stat === 'effect_inc' && !scaled(l) && l.PerLevel == null) { fit.push(e); continue; } // the Shock step below, chillK, the Freeze bar
      if (l.Stat === 'effect_inc' && lc(l.Of) === 'dwarven_rune') { if (arr(ch.items).some(x => x.slot === 'DwarvenRune' && (!is132(GD) || x.seat))) fit.push(e); continue; } // in the runes' lines already (collectLines)
      if (l.Stat === 'effect_inc' && !scaled(l) && Object.values(FX).some(k => k.includes(lc(l.Of)))) { if (hero.lines.some(({ l: x }) => x.fx && FX[x.fx].includes(lc(l.Of)))) fit.push(e); continue; } // in the lines already (effects)
      if (l.Rule === 'lay_on_hit' && lc((l.Args || {}).of) === 'shock' && String(l.Args.tags || '').split(',').map(t => lc(t.trim())).filter(Boolean).every(t => tags.has(t))) { fit.push(e); continue; }
      if (!l.Stat || !COUNTED.has(l.Stat) || scaled(l) || l.PerLevel != null) { notCounted.push({ src: e.src, line: l, roll: e.roll, sup: e.sup }); continue; }
      fit.push(e);
    }


    { const k = fit.reduce((v, { l, roll }) => l.Stat === 'effect_inc' && lc(l.Of) === 'chill' ? v + num(l, roll) : v, 0); if (k) fit.forEach((e, i) => { if (e.l.ail === 'chill') fit[i] = Object.assign({}, e, { l: Object.assign({}, e.l, { V: e.l.V * Math.max(0, 1 + k / 100) }) }); }); }


    let byStat = null, byStatN = -1;
    const tot = (stat, test) => {
      if (byStatN !== fit.length) { byStat = new Map(); byStatN = fit.length; for (const e of fit) { const k = e.l.Stat; if (k === undefined) continue; const g = byStat.get(k); if (g) g.push(e); else byStat.set(k, [e]); } }
      const g = byStat.get(stat); let v = 0; if (g) for (const { l, roll } of g) if (!test || test(l)) v += num(l, roll); return v;
    };
    const typed = (l, t) => { let ts = TYPES_LC.get(l); if (!ts) TYPES_LC.set(l, ts = arr(l.Types).map(lc)); return !ts.length || ts.includes(TYPES[t]); };

    const H = GD.scaling.Hero || {};


    const useBase = isAttack ? W.time * (S.WeaponTimePct != null ? S.WeaponTimePct : 100) / 100 : +S.UseTime || 0;
    const speed = 1 + tot('speed') / 100, useS = useBase > 0 ? useBase / speed : 0;





    const recovery = Math.max(0, 1 + (tot('cooldown_recovery') + (tags.has('movement') ? hero.attributes.dex / 10 * (H.DexRechargePer10 || 0) : 0)) / 100), cdS = cooldownAt(S, level);
    const cdEff = !cdS || isMinion ? 0 : CORE_COOLDOWN.has(id) ? (recovery > 0 ? cdS / recovery : Infinity) : 0;
    const sups = (gem.supports || []).map(sid => ownerOf(GD, sid)).filter(o => o && o.LinkedSkill),
      sup = sups.find(o => lc(o.Id) === 'totem_support') || sups[0]; // "With a Trap on the same Skill the Totem counts" (Spell Totem's card, supports.json, build 125.2)
    const mine = ownerOf(GD, id), owner = sup || (mine && mine.BodyAt ? mine : null);



    const armS = useS * Math.max(1, +(owner || {}).ArmTimes || 1);
    const cycle = opts.fired ? (opts.fired.pace > 0 ? 1 / opts.fired.pace : Infinity) : Math.max(armS, cdEff);


    const handK = lasting(GD, id) || placedBy(gem) ? 1 : opts.sameHand && opts.sameHand.id === id ? opts.sameHand.k : handShare(GD, ch, id, Object.assign({}, opts, { hero })), usesK = cycle > 0 && isFinite(cycle) ? handK / cycle : 0;






    let sureShare = 0;
    if (nexts.length) {
      const mainUses = () => { if (mainId === id) return cycle > 0 && isFinite(cycle) ? 1 / cycle : 0; const p = GD.skills[mainId] && calcSkill(GD, ch, mainId, Object.assign({}, opts, { hand: true, fired: null, sameHand: { id: mainId, k: 1 } })); return p && p.cycleS > 0 && isFinite(p.cycleS) ? 1 / p.cycleS : 0; };
      for (const e of nexts) {
        const A = e.l.Args || {}, ev = lc(A.event), n = Math.max(1, +A.n || 1), uses = mainUses();
        const rate = ev === 'move' ? (mainMoves() ? EVENT_RATE.move : 0) : ev === 'crit' || ev === 'block' ? 0 : eventRate(ev) / (ev === 'life lost' ? n : 1), share = uses > 0 ? Math.min(1, rate * n / uses) : 0;
        if (!(share > 0)) { notCounted.push({ src: e.src, line: e.l }); continue; }
        if (e.l.Rule === 'sure_crit') { sureShare = Math.max(sureShare, share); fit.push(e); }
        else fit.push({ l: { Stat: 'damage_more', V: Math.round(num(Object.assign({ V: 0 }, e.l, A.v != null ? { V: A.v } : {}), A.v != null ? undefined : e.roll) * share * 1e6) / 1e6, combo: true }, src: e.src });
      }
    }






    const curve = ((GD.gemGrowth || {}).Curves || {})[S.Curve] || [], growth = (curve[Math.min(level, curve.length) - 1] || 1) * (curve.length > 1 && level > curve.length ? Math.pow(curve[curve.length - 1] / curve[curve.length - 2], level - curve.length) : 1);
    let min = zero(), max = zero();
    const own = Math.max(0, TYPES.indexOf(lc(S.DamageType || 'physical')));
    if (isAttack) for (let t = 0; t < TYPES.length; t++) { min[t] = W.min[t] * S.WeaponPct / 100 * growth; max[t] = W.max[t] * S.WeaponPct / 100 * growth; }
    else if (S.BaseMin != null) { const sp = (W.spellPower || 100) / 100; min[own] = S.BaseMin * sp * growth; max[own] = S.BaseMax * sp * growth; }
    const avg = () => (sum(min) + sum(max)) / 2, steps = {};
    steps.base = avg();
    const baseMin = min.slice(), baseMax = max.slice();






    const addK = (S.AddedPct != null ? S.AddedPct : 100) / 100 * (isAttack && (S.AddedByWeaponTime || S.WeaponTimePct > 0) ? W.time / (((GD.gemGrowth || {}).Fit || {}).StandardUseTime || 0.6) : 1);








    const levelled = new Set(fit.filter(e => e.sup || e.own || focus.src && e.src === focus.src));
    for (const e of fit) if (e.l.Stat === 'added') { const { l, src } = e;




      const flat = lc(arr(l.Types)[0]) === 'skill', t = flat ? (isAttack ? 0 : own) : TYPES.indexOf(lc(arr(l.Types)[0] || 'physical')); if (t < 0) continue;
      if (flat && focus.src && src === focus.src && mainId !== id) continue;
      const k = flat && levelled.has(e) ? addedAt(level) : 1, lo = k * (Array.isArray(l.V) ? l.V[0] : +l.V || 0), hi = k * (l.V2 != null ? +l.V2 : Array.isArray(l.V) ? l.V[1] : +l.V || 0);
      min[t] += lo * addK; max[t] += hi * addK;
    }
    for (const { l, roll } of fit) if (l.Stat === 'gain_as_extra') {
      const to = TYPES.indexOf(lc(l.To)), from = arr(l.From).map(lc); if (to < 0) continue;
      for (let t = 0; t < TYPES.length; t++) if (!from.length || from.includes(TYPES[t])) { min[to] += baseMin[t] * num(l, roll) / 100; max[to] += baseMax[t] * num(l, roll) / 100; }
    }







    {
      const own = isAttack ? 'attack' : 'spell', heroSpeed = () => { let v = 0; const c2 = { tags: new Set([own]), wield: ctx.wield, when: ctx.when }; for (const { l, roll } of hero.lines) if (l.Stat === 'speed' && !scaled(l) && l.PerLevel == null && reaches(l, c2)) v += num(l, roll); return v; };
      const A = hero.attributes, spd = heroSpeed();
      const read = { strength: A.str, dexterity: A.dex, intelligence: A.int, life: hero.life, mana: hero.mana, energy_shield: hero.es, armour: hero.armour, evasion: hero.evasion, block: hero.block, get minion_life() { return tags.has('golem') ? ofHero(ch, hero, 'golem', () => golemLife(GD, ch, hero.lines)) : 0; }, attack_speed: isAttack ? spd : 0, cast_speed: isAttack ? 0 : spd };
      for (const { l } of fit) if (l.Stat === 'engine') {
        const pct = Math.max(0, +read[lc(l.Read)] || 0) / l.N * (l.Part || 1), to = TYPES.indexOf(lc(arr(l.Types)[0]));
        for (let t = 0; t < TYPES.length; t++) { const k = to < 0 ? t : to; min[k] += baseMin[t] * pct / 100; max[k] += baseMax[t] * pct / 100; }
      }
    }
    steps.added = avg();
    const addedMin = min.slice(), addedMax = max.slice(); let cameFrom = null;



    {
      const T5 = () => [0, 1, 2, 3, 4].map(() => [0, 0, 0, 0, 0]), A = T5(), B = T5(), C = T5(), ci = name => CORE.indexOf(TYPES.indexOf(lc(name)));
      const put = (M, from, to, pct, fwdOnly) => { const t = ci(to); if (t < 0 || t > 4) return; for (let f = 0; f < 5; f++) if (f !== t && (!from.length || from.includes(TYPES[CORE[f]])) && (!fwdOnly || t > f)) M[f][t] += pct; };
      if (S.OwnChange) put(A, [lc(S.OwnChange.From)], S.OwnChange.To, +S.OwnChange.Pct || 0);
      for (const e of fit) {
        if (e.l.Stat === 'skill_becomes') put(e.own ? A : B, [], e.l.To, e.l.V != null ? num(e.l, e.roll) : 100);
        if (e.l.Stat === 'change_type') put(C, arr(e.l.From).map(lc), e.l.To, num(e.l, e.roll), true);
      }
      if ([A, B, C].some(M => M.some(row => row.some(x => x > 0)))) { // [first type][finished type]: the middle Damage that went there
        cameFrom = TYPES.map(() => zero());
        for (const f of CORE.slice(0, 5)) { const v = (min[f] + max[f]) / 2; if (!(v > 0)) continue; const d = changeTypes(CORE.map(t => t === f ? v : 0), A, B, C); CORE.forEach((t, i) => { cameFrom[f][t] = d[i] || 0; }); }
      }
      for (const v of [min, max]) { const d = changeTypes(CORE.map(t => v[t]), A, B, C); CORE.forEach((t, i) => { v[t] = d[i]; }); }
    }
    steps.change = avg();
    const changedMin = min.slice(), changedMax = max.slice();





    const attr = { Str: 'str', Dex: 'dex', Int: 'int' }[S.Attribute];

    const attrInc = attr ? hero.attributes[attr] / 10 * (H.AttrDamagePer10 || 0) : 0;


    const mid = TYPES.map((_, t) => (min[t] + max[t]) / 2);





    const typeOf = a => TYPES.indexOf(lc((Object.values(GD.ailments || {}).find(x => x.Id === a) || {}).Type)), gone = held.filter(x => !(mid[typeOf(x.id)] > 0)).map(x => x.id);

    if (hinted && (gone.length || noType.some(x => mid[typeOf(x)] > 0) || all.some(e => e.l && arr(e.l.When).some(w => TYPE_STATES.has(w)) && !TYPE_SAFE.has(e.l.Stat) && e.l.Rule !== 'burst_on'))) return calcSkill(GD, ch, id, Object.assign({}, opts0, { hero, noHint: true }));
    if (gone.length) return calcSkill(GD, ch, id, Object.assign({}, opts, { hero, noType: { id, of: noType.concat(gone) } }));
    if (!api.noHints) TYPE_HINT.set(hintKey, noType);



    const incOf = t => attrInc + tot('damage_inc', l => typed(l, t)) + kept[t];
    const keptOf = (t, test) => is132(GD) && cameFrom && mid[t] > 0 ? sum(cameFrom.map((row, f) => f === t || !(row[t] > 0) ? 0 : row[t] / mid[t] * tot('damage_inc', l => arr(l.Types).length > 0 && typed(l, f) && !typed(l, t) && (!test || test(l))))) : 0;
    const kept = TYPES.map((_, t) => keptOf(t)), incSums = TYPES.map((_, t) => incOf(t));
    for (let t = 0; t < TYPES.length; t++) { const k = 1 + incOf(t) / 100; min[t] *= k; max[t] *= k; }
    steps.increased = avg();
    const moreK = TYPES.map(() => 1);
    for (const { l, roll } of fit) if (l.Stat === 'damage_more') for (let t = 0; t < TYPES.length; t++) if (typed(l, t)) moreK[t] *= Math.max(0, 1 + num(l, roll) / 100);
    if (focus.src) {
      const k = mainId === id ? 1 + focus.v / 100 : Math.max(0, 1 - focus.v2 / 100); for (let t = 0; t < TYPES.length; t++) moreK[t] *= k;
      if (k === 0) notes.push(focus.src + ': only your main Skill deals Damage, and ' + S.Name + ' is not it.');
    }
    for (let t = 0; t < TYPES.length; t++) { min[t] *= moreK[t]; max[t] *= moreK[t]; }
    const ailMoreK = moreK.slice(), hitK = hitMore.reduce((k, v) => k * Math.max(0, 1 + v / 100), 1); // hits and Entropy only
    for (let t = 0; t < TYPES.length; t++) { moreK[t] *= hitK; min[t] *= hitK; max[t] *= hitK; if (handsOff) ailMoreK[t] = 0; }
    steps.more = avg();

    if (opts.besideK) for (let t = 0; t < TYPES.length; t++) { min[t] *= opts.besideK; max[t] *= opts.besideK; mid[t] *= opts.besideK; }
    const hitMin = min.slice(), hitMax = max.slice(), avgHit = avg();



    const R = GD.ailmentRules || {};
    const crit0 = neverCrit ? 0 : Math.min(R.ChanceTop || 100, ((H.CritBase != null ? H.CritBase : 8) + tot('crit_chance_base')) * (1 + tot('crit_chance_inc') / 100)), critChance = neverCrit ? 0 : crit0 + (100 - crit0) * sureShare;
    const critMulti = (H.CritMultiBase || 150) + tot('crit_multi'), critK = 1 + critChance / 100 * (critMulti / 100 - 1);
    steps.crit = avgHit * critK;





    const E = enemyOf(GD, opts);
    let afterEnemy = 0;



    const resistK = TYPES.map((_, t) => (100 - (E.resistBy[t] - tot('penetration', l => typed(l, t)) - tot('enemy_resist_lowered', l => typed(l, t)))) / 100), takes = TYPES.map((_, t) => tot('enemy_takes_more', l => typed(l, t)));
    let enemyK = resistK.map((k, t) => k * (100 + takes[t]) / 100);
    const entShare = Math.max(0, Math.min(100, tot('entropy_share'))) / 100;



    const intoOf = (t, id) => noAil ? 0 : tot('hit_into', l => typed(l, t) && (!id || lc(l.Of) === id)) / 100, intoK = TYPES.map((_, t) => Math.max(0, Math.min(1, intoOf(t))));

    const noBomb = TYPES.map((_, t) => tags.has('bomb') ? (100 + incOf(t) - tot('damage_inc', l => typed(l, t) && arr(l.Tags).some(x => lc(x) === 'bomb'))) / (100 + incOf(t)) : 1);
    let strikeOne = 0, helperOne = 0, calledOne = 0, bareOne = 0, bareHelp = 0; // bare: before the enemy, for a strike that names its type
    const meetEnemy = () => {
      afterEnemy = strikeOne = helperOne = bareOne = bareHelp = 0;
      for (let t = 0; t < TYPES.length; t++) { const h = (hitMin[t] + hitMax[t]) / 2 * critK, b = h * Math.max(0, 1 - entShare); afterEnemy += h * enemyK[t] * Math.max(0, 1 - entShare - intoK[t]); helperOne += b * enemyK[t]; strikeOne += b * enemyK[t] * noBomb[t]; bareHelp += b; bareOne += b * noBomb[t]; }
      calledOne = bareOne * enemyK[0]; steps.enemy = afterEnemy;
    };
    meetEnemy();





    const charge = { base: useBase, need: Math.max(useBase, CORE_COOLDOWN.has(id) ? Math.min(cdS, 1) : CORE_INTERVAL.has(id) ? cdS : 0), faster };









    const parts = arr(S.Parts), share = p => (p.Share != null ? +p.Share : 100) / 100, firsts = parts.filter(p => p.Copy === 'First');
    let hitsOnOne = firsts.length ? sum(firsts.map(p => (+p.OnOne || 0) * share(p))) : (S.HitsOnOne != null ? S.HitsOnOne : 1);
    const price0 = (GD.gemGrowth || {}).CopyPrice != null ? GD.gemGrowth.CopyPrice : 0.35;
    const priceOf = kind => Math.max(0, price0 + tot('copy_share', l => !l.Of || lc(l.Of) === 'all' || lc(l.Of) === kind) / 100), price = priceOf('repeat'), arrowPrice = priceOf('arrow');


    let bodies = 1, bodyK = 1, laying = 1, totems = null, castsPerS = 0; const bodyPrice = () => tot('copy_share', l => !l.Of || ['all', 'body'].includes(lc(l.Of)));
    if (owner) {


      const extraOf = own => Math.max(0, tot(isMinion && !sup ? 'extra_minions' : 'extra_bodies', l => (own ? !!l.Of && lc(l.Of) !== 'minion' : true) && (!l.Of || (sup ? lc(owner.Id).startsWith(lc(l.Of)) : tags.has(lc(l.Of))))));
      const whole = +owner.GrowInstead && golemBodies(GD, id) ? extraOf(true) : 0, extra = extraOf(false) - whole;
      const grow = +owner.GrowInstead || 0, at = arr(owner.BodyAt).filter(l => level >= l).length || 1;
      bodies = at + (grow ? Math.floor(whole + 1e-9) : Math.floor(extra + 1e-9));

      { const per = Object.entries(owner.PerCast || {}).reduce((v, [l, n]) => level >= +l ? Math.max(v, +n) : v, 1); const longer = notCounted.reduce((v, { line: l }) => l.Stat === 'duration_inc' && (!l.Of || tags.has(lc(l.Of))) ? v + num(l) : v, 0); castsPerS = +owner.Lasts > 0 ? bodies / (owner.Lasts * (1 + longer / 100) * per) : 0; }


      if (owner.Group === 'Placed' && (sup ? lc(sup.Id) === 'totem_support' : tags.has('totem'))) {
        totems = { most: bodies, count: opts.totemCount > 0 ? Math.max(1, Math.floor(opts.totemCount)) : bodies };
        bodies = totems.count;
      }



      bodyK = (owner.BodyShare != null ? owner.BodyShare / 100 : 1) * (1 + grow / 100 * extra) * (owner.Group === 'Army' ? bodies : 1 + (bodies - 1) * Math.max(0, (owner.Copy != null ? owner.Copy / 100 : price0) + bodyPrice() / 100));



      laying = Math.min(bodies, +owner.MaxShown || bodies);
    }
    const extraShots = Math.max(0, Math.floor(tot('extra_projectiles') + 1e-9)), repeats = Math.max(0, tot('repeats'));




    const ownShare = fit.filter(e => e.l.Stat === 'repeats' && +e.l.Share > 0).reduce((v, e) => { const n = num(e.l, e.roll); return { n: v.n + n, sum: v.sum + n * e.l.Share / 100 }; }, { n: 0, sum: 0 });
    const repeatWorth = repeats * price + (repeats > 0 ? ownShare.sum - ownShare.n * price0 : 0), hitPrice = repeats > 0 ? repeatWorth / repeats : price;


    const arrowsOf = n => parts.length ? sum(parts.filter(p => p.Copy === 'Arrow').map(p => n * (+p.PerShot || 0) * share(p))) : (tags.has('projectile') ? n : 0);
    const shotsAdd = arrowsOf(extraShots) > 0, onTarget = shotsAdd && opts.projOnTarget > 0 ? Math.min(extraShots, Math.max(0, Math.floor(opts.projOnTarget) - 1)) : extraShots;
    hitsOnOne += again;
    let arrowHits = arrowsOf(onTarget), moreHits = jumpHits + comeBack;
    const hitsFree = usesK * (hitsOnOne + arrowHits * arrowPrice + moreHits * hitPrice) * (1 + repeatWorth);


    let handHits = 1; // what "Hits per second" set by hand does to the hits of a use
    if (opts.hitsPerSec > 0 && hitsFree > 0) { const f = opts.hitsPerSec / hitsFree; handHits = f; hitsOnOne *= f; arrowHits *= f; moreHits *= f; jumpWhole *= f; notes.push('Hits per second set by hand: ' + opts.hitsPerSec + '.'); }
    const hitsK = usesK * (hitsOnOne + arrowHits * arrowPrice + moreHits * hitPrice) * (1 + repeatWorth);












    const hitsUse = (hitsOnOne + jumpWhole + arrowHits + moreHits) * (1 + repeats), ownN = sec => hitsUse * ownLays(usesK, sec, laying) + Math.max(0, hitsUse - 1) / 2;
    let elseList = opts.laysElse && opts.laysElse.id === id ? opts.laysElse.list : null, shockC = 0;
    const laysElse = () => elseList || (elseList = opts.noCalls || opts.ailShare === null ? [] : bodySkills(GD, ch, opts).filter(x => x !== id).map(x => { const m = opts.layCache; if (m && m.has(x)) return m.get(x); const r = calcSkill(GD, ch, x, Object.assign(plainOf(opts), { noCalls: true, ailShare: null, laysElse: undefined })), y = r && r.lay; if (m) m.set(x, y); return y; }).filter(y => y && y.rate > 0));
    const standsAll = (aid, c, sec) => 1 - (c > 0 && usesK > 0 ? 1 - standsOf(Math.min(1, c), ownN(sec)) : 1) * laysElse().reduce((v, y) => v * (y.chance[aid] > 0 ? 1 - standsOf(Math.min(1, y.chance[aid]), y.rate * Math.max(0, sec - 0.25)) : 1), 1);
    let shock = null;
    {
      const sh = Object.values(GD.ailments || {}).find(a => a.Id === 'shock'), sl = sh && (sh.Mods || []).map(lineOf).find(l => l && l.Stat === 'enemy_takes_more'),
        sure = hitMax[TYPES.indexOf('lightning')] > 0 ? fit.reduce((v, { l }) => l.Rule === 'lay_on_hit' && lc((l.Args || {}).of) === 'shock' ? v + (l.Args.chance != null ? +l.Args.chance : 100) : v, 0) : 0;



      const c0 = noAil || !(hitMax[TYPES.indexOf('lightning')] > 0) ? 0 : Math.min(100, tot('ailment_chance', l => lc(l.Of) === 'shock') + sure) / 100, critLay = critLays.has('shock') && hitMax[TYPES.indexOf('lightning')] > 0 ? critChance / 100 : 0, c = 1 - (1 - c0) * (1 - critLay), size = sl ? sl.V * Math.max(0, 1 + tot('effect_inc', l => lc(l.Of) === 'shock') / 100) : 0, n = ownN(sh ? sh.Seconds : 0);




      const by = sl ? helpers.filter(h => h.of === 'shock' && h.stands > 0) : [], own = sl && sh ? standsAll('shock', c, sh.Seconds) : 0; shockC = c;
      if (own > 0 || by.length) {
        const rest = 1 - by.reduce((v, h) => v * (1 - h.stands), 1), any = by.length ? 1 - (1 - own) * (1 - rest) : own;
        const theirs = by.reduce((v, h) => Math.max(v, sl.V * h.effect), 0), avg = size >= theirs ? size * own + theirs * (any - own) : theirs * rest + size * (any - rest);


        enemyK = resistK.map((k, t) => k * (100 + takes[t] + avg) / 100); meetEnemy();
        shock = { chance: own > 0 ? c * 100 : 0, size: any > 0 ? avg / any : size, stands: any, seconds: sh.Seconds, rate: (own > 0 ? n / sh.Seconds * c : 0) + by.reduce((v, h) => v + h.rate * h.chance / 100, 0), by: by.map(h => ({ name: h.name, stands: h.stands })) };
      }
    }





























    const ailing = { bleeding: 'bleed', poisoned: 'poison', burning: 'ignite', chilled: 'chill', 'chilled or frozen': 'chill' }, sureLay = of => fit.reduce((v, { l }) => l.Rule === 'lay_on_hit' && lc((l.Args || {}).of) === of ? v + (l.Args.chance != null ? +l.Args.chance : 100) : v, 0);
    const layChance = of => !(mid[typeOf(of)] > 0) ? 0 : 1 - (1 - Math.min(R.ChanceTop || 100, tot('ailment_chance', l => lc(l.Of) === of) + sureLay(of)) / 100) * (1 - (critLays.has(of) ? critChance / 100 : 0));

    const onlyShare = A => {
      const w = lc(A.only).replace(/^against /, '').replace(/ enemies$/, ''); if (!w) return 1; if (/around/.test(w)) return 0;
      const a = Object.values(GD.ailments || {}).find(x => lc(x.Id) === ailing[w]), st = { bleed: 'enemy_bleeding', poison: 'enemy_poisoned', ignite: 'enemy_burning', chill: 'enemy_chilled' }[ailing[w]] || 'enemy_' + w;
      if (!ctx.when.has(st)) { const k = { brittle: 'brittle', chilled: 'frozen', frozen: 'frozen', 'chilled or frozen': 'frozen' }[w]; if (k) onFreeze = true; return k && frozen ? frozen[k] : 0; }
      const c = a ? layChance(lc(a.Id)) : 0; return c > 0 && a.Seconds > 0 ? standsOf(c, hitsK * laying * a.Seconds) : 1;
    };
    let struck = 0, helperHits = 0, extraLays = 0, coldStrikes = 0, asCold = 0; // the last two: strikes of the hit's own types and of all of it as Cold, for the Freeze bar
    for (const n of notCounted) {
      const l = n.line, A = l.Args || {}, ev = lc(A.event), v = (A.v === 'rolled' ? +n.roll || num(l) : A.v != null ? +A.v : num(l, n.roll)) || 0, every = Math.max(1, +A.n || EVENT_N[ev] || 1);





      const fits = n.sup || !A.tags || String(A.tags).split(/,\s*/).map(lc).every(t => ruleOwn.has(t) || ruleOwn.has(t.replace(' ', '_')) || t.split(' and ').some(p => p.split(' ').every(x => ruleOwn.has(x)))); // ruleOwn: above
      if (!fits || (ev === 'nth poison' && !ctx.when.has('enemy_poisoned'))) continue; // Poisons: only for a Skill that lays them, our reading



      const own = !isMinion || !!n.sup, as = ev === 'move' ? -1 : TYPES.indexOf(lc(A.type)), strikeAs = as < 0 ? strikeOne : bareOne * enemyK[as], helpAs = as < 0 || !(helperOne > 0) ? 1 : bareHelp * enemyK[as] / helperOne, strike = hits => { if (hits > 0) { struck += hits * v / 100 * strikeAs; if (as < 0) coldStrikes += hits * v / 100; else if (TYPES[as] === 'cold') asCold += hits * v / 100; n.used = true; } };
      if (l.Rule === 'stack_on' && lc(A.stack) === 'extra bleeds') {


        if (ev === 'nth hit' && !noAil) { extraLays += hitsK / every * (v || 1); n.used = true; }
        continue;
      }
      if (!(v > 0)) continue;
      if (l.Rule === 'burst_on' || l.Rule === 'dragonling_attack') {
        if (['ailing death', 'kill', 'nth kill'].includes(ev) || /around/.test(lc(A.only))) { n.used = true; continue; } // nothing on one enemy that lives
        const k = onlyShare(A);
        if (ev === 'nth hit') strike(hitsK / every * k);
        else if (ev === 'crit') strike(usesK * critChance / 100 * (critMulti / 100 / critK) * k);
        else if (ev === 'use' || ev === 'nth use' || ev === 'nth poison') strike(usesK * (1 + repeatWorth) / (ev === 'use' && !A.n ? 1 : every) * k);
        else if (own && !opts.fired && beside(ev) > 0) { helperHits += beside(ev) / every * v / 100 * hitsK * helpAs; n.used = true; }
      }
      else if (l.Rule === 'heavy_blow') strike(hitsK / every);
      else if (l.Rule === 'call_on' && own) {
        if (ev === 'kill') { n.used = true; continue; }


        if (opts.noUseCalls && (ev === 'use' || ev === 'nth use') && tags.has('totem')) { n.used = true; continue; }
        const per = ['nth hit', 'nth use', 'nth poison', 'life lost', 'pulse'].includes(ev) ? every : Math.max(1, +A.n || 1), out = ev === 'crit' && !(critChance > 0) ? 0 : Math.min(Math.max(1, +A.max || 1), beside(ev) / per * (+A.s || per));
        if (out > 0) { helperHits += hitsK * out * v / 100; n.used = true; }
      }
    }









    if (calls.length && usesK > 0) {
      const whole = afterEnemy * hitsK + struck, one = calledOne * (1 + repeatWorth), side = Object.assign({}, opts, { hand: true, fired: null, noCalls: true, hitsPerSec: 0 });
      const barPace = of => {
        let best = 0; const all = of.includes('minion');
        for (const b of new Set((ch.bar || []).map(lc))) {
          const G = GD.skills[b]; if (!G) continue; const g = (ch.skills || []).find(x => x.id === b), T = tagsOf(GD, b);
          if (!all && (!of.some(t => T.has(t)) || T.has('minion') || lc(G.Delivery) === 'bomb')) continue;
          const cast = placedBy(g) || (ownerOf(GD, b) || {}).BodyAt ? PLACE_SECONDS : arr(G.Tags).some(t => lc(t) === 'attack') ? W.time * (G.WeaponTimePct != null ? G.WeaponTimePct : 100) / 100 : +G.UseTime || 0;
          if (cast > 0) best = Math.max(best, 1 / (all ? Math.max(cast, +G.Cooldown || 0) : cast));
        }
        return best > 0 ? Math.min(1, best / EVENT_RATE['nth use']) : 1;
      };

      const spellPace = of => [...new Set((ch.bar || []).map(lc))].some(b => GD.skills[b] && of.every(t => tagsOf(GD, b, []).has(t))) ? barPace(of) : 0;
      const critRate = of => {
        let hits = 0, many = 0; const add = (k, c, b) => { hits += k * c / 100 * b; many += b; };
        for (const x of new Set([id].concat(bodySkills(GD, ch, opts)))) {
          const g = (ch.skills || []).find(q => q.id === x) || {}; if (!of.some(t => tagsOf(GD, x, g.supports).has(t))) continue;
          const r = calcSkill(GD, ch, x, x === id ? side : Object.assign(plainOf(opts), { noCalls: true })); if (r && r.cycleS > 0 && isFinite(r.cycleS)) add(1 / r.cycleS, r.critChance, r.bodies);
        }
        return many > 0 ? hits / many : 0;
      };
      for (const c of calls) {
        const A = c.line.Args || {}, ev = lc(A.event), of = calledTags(c.line), n = Math.max(1, +A.n || EVENT_N[ev] || 1);
        const roll = num(c.line, c.roll), v = A.v != null ? +A.v : roll > 2 ? roll : 100; // an idol's rolled number is the percent; a red without one rolls 1

        const usedTags = lc(A.tags).split(/[\s,]+/).filter(Boolean);
        const rate = opts.noCalls ? 0 : ev === 'crit' ? critRate(of) / n : ev === 'move' ? (mainMoves() ? EVENT_RATE.move : 0) : eventRate(ev) / n * (ev === 'nth use' ? usedTags.length ? spellPace(usedTags) : barPace(of) : 1);
        if (rate > 0) { struck += rate * (v === 100 ? whole / usesK : v / 100 * one); c.used = true; }
        notCounted.push(c);
      }
    }








    if (lasts.length) {
      const one = calledOne / (critK || 1) * (1 + repeatWorth);
      for (const c of lasts) {
        const A = c.line.Args || {}, who = lc(A.bodies), need = lc(A.tags).split(/\s+/).filter(Boolean), trap = /trap/.test(who); let rate = 0;
        if (!opts.noCalls && !standing && usesK > 0 && !/^you\b/.test(who) && need.every(t => tags.has(t))) for (const x of bodySkills(GD, ch, opts)) {
          if (x === id) continue; const g = (ch.skills || []).find(q => q.id === x) || {}, T = tagsOf(GD, x, g.supports); if (!T.has(trap ? 'trap' : 'totem')) continue;
          const r = calcSkill(GD, ch, x, Object.assign(plainOf(opts), { noCalls: true })); if (!(r && r.cycleS > 0 && isFinite(r.cycleS))) continue;
          rate = trap ? rate + r.bodies / r.cycleS : Math.max(rate, 1 / r.cycleS);
        }
        if (/movement skill/.test(who) && !opts.noCalls && !standing && lc(opts.main || ch.main) === id && tags.has('movement') && need.every(t => tags.has(t))) rate = EVENT_RATE.move * handK;
        if (rate > 0) { struck += rate * (A.v != null ? +A.v : 100) / 100 * one; c.used = true; }
        notCounted.push(c);
      }
    }







    let tickUses = 0, tickCopies = 0;
    if (usesK > 0) for (const p of firsts) {
      if (!arr(p.Flags).includes('IsOverTime') || !(+p.MostOut > 0) || !(+p.Every > 0)) continue;
      const all = (+p.OnOne || 0) * share(p) * handHits, real = share(p) * Math.min((+p.OnOne || 0) * handHits * usesK * (1 + repeats), +p.MostOut / +p.Every) / critK;
      tickUses += usesK * all - real; tickCopies += usesK * all * (1 + repeatWorth) - real;
    }
    steps.uses = afterEnemy * (usesK * hitsOnOne - tickUses) + struck;
    steps.copies = afterEnemy * (hitsK - tickCopies) + struck + helperOne * helperHits;















    let ail = 0; const ailRows = [], part0 = parts.length ? share(parts[0]) : 1, lays = hitsK;
    const ailInc = (t, of) => incOf(t) + tot('ailment_damage_inc', l => of.includes(lc(l.Of)));
    for (const a of Object.values(GD.ailments || {})) {
      if (!a.PctOfHit || noAil) continue;
      const t = TYPES.indexOf(lc(a.Type)), chance0 = layChance(a.Id), chance = chance0, sureBleeds = a.Id === 'bleed' && extraLays > 0;
      const part = mid[t] * part0; if (!(chance > 0 || sureBleeds) || !(part > 0)) continue;



      const more = a.Id === 'bleed' && extraLays > 0 ? extraLays / part0 : 0;
      const k = (1 + ailInc(t, [a.Id, 'all_dot']) / 100) * ailMoreK[t] * (1 + tot('ailment_multi', l => !l.Of || [a.Id, 'all_dot'].includes(lc(l.Of))) / 100) * enemyK[t];
      const one = part * a.PctOfHit / 100 * k, laid = lays * chance + more;
      const secs = Math.max(0.5, Math.min(7.5, a.Seconds / Math.max(0.01, 1 + tot('ailment_faster', l => !l.Of || lc(l.Of) === a.Id) / 100)));
      let dps, igniteAt = null;
      if (a.Id === 'ignite') {








        const many = owner && owner.Group !== 'Army' && laying > 1 ? laying : 1;

        const n = lays * many * secs, top = Math.min(R.IgnitesTop || 3, 1 + Math.max(0, tot('extra_ignite')));
        dps = one / secs * igniteWorth(R, null, igniteCounts(n, chance), top) / many; igniteAt = { n, chance, top };




        dps *= Math.max(1, chance * lays);
      }
      else dps = one * laid;

      const inLen = laid * secs; ail += dps; ailRows.push({ id: a.Id, chance: chance0 * 100, one, dps, seconds: secs, rate: laid, inc: ailInc(t, [a.Id, 'all_dot']), stands: 1 - Math.pow(1 - chance, Math.floor(lays * secs)) * (1 - (lays * secs - Math.floor(lays * secs)) * chance) * (sureBleeds ? Math.max(0, 1 - more * secs) : 1), held: inLen, at: igniteAt && Object.assign(igniteAt, { dps }) });
    }






    if (!noAil) for (const a of Object.values(GD.ailments || {})) {
      if (!a.PctOfHit) continue;
      const own = TYPES.indexOf(lc(a.Type)), multi = 1 + tot('ailment_multi', l => !l.Of || [a.Id, 'all_dot'].includes(lc(l.Of))) / 100;
      let one = 0; for (let t = 0; t < TYPES.length; t++) { const v = intoOf(t, a.Id); if (v > 0) one += mid[t] * part0 * v / Math.max(1, entShare + intoOf(t)) * (1 + ailInc(t, [a.Id, 'all_dot']) / 100) * ailMoreK[t]; }
      one *= multi * enemyK[own]; if (!(one > 0)) continue;
      const row = ailRows.find(r => r.id === a.Id), secs = Math.max(0.5, Math.min(7.5, a.Seconds / Math.max(0.01, 1 + tot('ailment_faster', l => !l.Of || lc(l.Of) === a.Id) / 100))), n = lays * secs;
      const lit = Math.min(1, n), dps = one * lays; ail += dps;
      if (row) { row.dps += dps; row.into = dps; } else ailRows.push({ id: a.Id, chance: 100, one, dps, into: dps, seconds: secs, rate: lays, inc: ailInc(own, [a.Id, 'all_dot']), stands: lit, held: n });
    }
    if (entShare > 0) {



      let one = 0; for (let t = 0; t < 5; t++) one += mid[t] * part0 * (1 + ailInc(t, ['entropy']) / 100) * moreK[t] * enemyK[t];
      one *= (R.EntropyPaysPct || 155) / 100 * entShare * critK;


      ail += one * hitsK; ailRows.push({ id: 'entropy', chance: 100, one, dps: one * hitsK });
    }










    {
      const gain = {};
      for (const n of notCounted) {
        const l = n.line, A = l.Args || {}; if (l.Rule !== 'pay_out' || !(A.v > 100)) continue;
        const of = lc(A.of).replace(/s$/, ''), ev = lc(A.event), row = ailRows.find(r => r.id === of); if (!row || !(row.dps > 0) || ev === 'sheathe') continue;
        if (ev === 'slam' && !tags.has('slam')) continue;
        const chanceOf = id => ((ailRows.find(r => r.id === id) || {}).chance || 0) / 100;
        const p = usesK * Math.max(1, (hitsOnOne + jumpWhole + arrowHits + moreHits)) * (1 + repeats) * (ev === 'crit' ? critChance / 100 : 1) * (ev === 'ignite' ? chanceOf('ignite') : ev === 'nth poison' ? chanceOf('poison') : 1) / Math.max(1, +A.n || 1);
        if (!(p > 0)) continue;
        const T = 1 / p, D = row.seconds, cover = D < T ? D / (2 * T) : 1 - T / (2 * D);
        gain[of] = Math.max(gain[of] || 0, (A.v - 100) / 100 * cover); n.used = true;
      }
      for (const r of ailRows) if (gain[r.id] > 0) { ail += r.dps * gain[r.id]; r.dps *= 1 + gain[r.id]; r.payOut = gain[r.id]; }
    }








    let freeze = null;
    {
      const A = GD.ailments || {}, F = Object.values(A).find(a => a.Id === 'freeze'), B = Object.values(A).find(a => a.Id === 'brittle'), c = TYPES.indexOf('cold');



      if (F && B && F.BarPctOfLife > 0 && E.life > 0 && !noAil && (hitMax[c] > 0 || asCold > 0)) {
        const free = l => !l.state && !arr(l.When).some(w => AILING.has(w)), gated = fit.filter(({ l }) => l.Stat === 'damage_more' && !free(l));
        const crit = neverCrit ? 0 : Math.min(R.ChanceTop || 100, ((H.CritBase != null ? H.CritBase : 8) + tot('crit_chance_base', free)) * (1 + tot('crit_chance_inc', free) / 100)), chance = neverCrit ? 0 : crit + (100 - crit) * sureShare;
        const freeCrit = 1 + chance / 100 * (((H.CritMultiBase || 150) + tot('crit_multi', free)) / 100 - 1);
        const plain = TYPES.map((_, t) => (hitMin[t] + hitMax[t]) / 2 * (1 + (attrInc + tot('damage_inc', l => typed(l, t) && free(l)) + keptOf(t, free)) / 100) / (1 + incOf(t) / 100) / gated.reduce((k, { l, roll }) => typed(l, t) ? k * Math.max(1e-9, 1 + num(l, roll) / 100) : k, 1) * freeCrit);
        const meets = (100 - (E.resistBy[c] - tot('penetration', l => typed(l, c) && free(l)) - tot('enemy_resist_lowered', l => typed(l, c) && free(l)))) / 100 * (100 + tot('enemy_takes_more', l => typed(l, c) && free(l))) / 100;
        const left = Math.max(0, 1 - entShare), rate = Math.max(0, meets) * bodyK * Math.max(0, 1 + tot('effect_inc', l => lc(l.Of) === 'freeze') / 100)
          * (plain[c] * (Math.max(0, left - intoK[c]) * hitsK + left * noBomb[c] * coldStrikes) + left * sum(plain.map((p, t) => p * noBomb[t])) * asCold);
        if (rate > 0) { const round = E.life * F.BarPctOfLife / 100 / rate + F.Seconds + B.Seconds; freeze = { cold: rate, round, frozen: F.Seconds / round, brittle: totems && +GD.apiBuild >= 130 ? 0 : B.Seconds / round }; }
      }
    }
    const standing2 = {}; // the second pass, with the share of time each state stands


    if (opts.ailShare === undefined) {
      const sh2 = { id }; let any = false;
      for (const x of held) { const a = Object.values(GD.ailments || {}).find(y => y.Id === x.id); if (!a || !(a.Seconds > 0)) continue; const s = 1 - (1 - standsAll(x.id, layChance(x.id), a.Seconds)) * helpers.reduce((v, h) => h.of === x.id ? v * (1 - h.stands) : v, 1); if (s > 0 && s < 0.99995) { sh2[x.id] = s; any = true; } }
      if (any) standing2.ailShare = sh2;
    }
    if (onHallow && opts.hallowCrit === undefined) {
      const free = l => !arr(l.When).some(w => /^enemy_/.test(w));
      standing2.hallowCrit = { id, rate: neverCrit ? 0 : usesK * Math.min(R.ChanceTop || 100, ((H.CritBase != null ? H.CritBase : 8) + tot('crit_chance_base', free)) * (1 + tot('crit_chance_inc', free) / 100)) / 100 };
    }
    if (onShock && shock && shock.stands > 0 && opts.shockShare === undefined) standing2.shockShare = shock.stands;
    if (onFreeze && freeze && !frozen) standing2.freezeShare = { id, frozen: freeze.frozen, brittle: freeze.brittle };
    if (Object.keys(standing2).length) return calcSkill(GD, ch, id, Object.assign({}, opts, standing2, elseList ? { laysElse: { id, list: elseList } } : null, { hero, sameHand: { id, k: handK } })); // neither depends on the shares
    if (ailRows.length) notes.push('Ailment damage follows the published rules but is not yet checked against the game.');
    steps.ailments = steps.copies + ail;


    const army = !!owner && owner.Group === 'Army';
    steps.summons = steps.ailments * (army ? bodyK : 1); steps.placed = steps.summons * (owner && !army ? bodyK : 1);
    if (isMinion) notes.push('Minion damage follows the game\'s own rules but is not yet checked against the game.');
    else if (owner && lc(owner.Id) !== 'trap_support') notes.push('Placed skills follow the game\'s own rules but are not yet checked against the game.');




    const mana = manaOf(GD, S, level, W) * manaMult * (1 - tot('skill_cost') / 100);

    if (owner && !opts.whole) { const k = besideStronger(GD, ch, id, Object.assign({}, opts, { hero }), owner, steps.placed, Math.max(0, (owner.Copy != null ? owner.Copy / 100 : price0) + bodyPrice() / 100)); if (k !== null) return calcSkill(GD, ch, id, Object.assign({}, opts, { hero, whole: true, besideK: k })); }
    return { barred, lay: { rate: barred ? 0 : hitsUse * usesK * laying, chance: { bleed: layChance('bleed'), poison: layChance('poison'), ignite: layChance('ignite'), chill: layChance('chill'), shock: shockC } }, skill: id, name: S.Name, gem: level, supports: (gem.supports || []).slice(), target: E.name, handK, castsPerS, besideK: opts.besideK || 1, steps, growth, addedShare: addK, dps: steps.placed, avgHit, dpsHits: steps.copies,
      min: hitMin, max: hitMax, critChance, critMulti, useS, cycleS: cycle, speedMult: speed, areaMult: Math.sqrt(1 + tot('area_inc') / 100), manaCost: mana, group: owner ? owner.Group : '', beside: Math.max(0, (owner && owner.Copy != null ? owner.Copy / 100 : price0) + bodyPrice() / 100),
      pen: TYPES.map((_, t) => tot('penetration', l => typed(l, t))), ailments: ailRows, shock, freeze, bodies, totems, hitsOnOne,

      parts: { addedMin, addedMax, changedMin, changedMax, inc: incSums, more: moreK, focus: focus.src ? (mainId === id ? focus.v : -Math.min(100, focus.v2)) : 0, enemyK, lowered: TYPES.map((_, t) => tot('enemy_resist_lowered', l => typed(l, t))), entropyShare: entShare, entropyPays: (R.EntropyPaysPct || 155) / 100,
        critBase: neverCrit ? 0 : (H.CritBase != null ? H.CritBase : 8) + tot('crit_chance_base'), critInc: tot('crit_chance_inc'), ailmentMulti: tot('ailment_multi', l => !l.Of || lc(l.Of) === 'all_dot'), ailmentFaster: tot('ailment_faster', l => !l.Of),
        extraShots: shotsAdd ? extraShots : 0, onTarget: shotsAdd ? onTarget : 0, hitsPerSec: hitsK, hitsFree, repeats, cooldown: cdEff, bodyK: steps.ailments > 0 ? steps.placed / steps.ailments : 1 },
      copyPrice: price, charge, fired: opts.fired || null, notCounted: notCounted.filter(n => !n.used), notes, counted: fit.concat(notCounted.filter(n => n.used).map(n => ({ l: n.line, src: n.src }))) };
  }


  function igniteCounts(n, chance) {
    const top = 16, whole = Math.min(400, Math.floor(n + 1e-9)), rest = Math.max(0, n - Math.floor(n + 1e-9)); let p = [1];
    for (let i = 0; i <= whole; i++) { const c = i < whole ? chance : rest * chance; if (!(c > 0)) continue; const q = []; p.forEach((v, k) => { q[k] = (q[k] || 0) + v * (1 - c); const up = Math.min(top, k + 1); q[up] = (q[up] || 0) + v * c; }); p = q; }
    return p;
  }

  function igniteWorth(R, before, counts, top) {
    const part = (R.IgniteAboveFirstPct || 35) / 100, w = k => k === 0 ? 1 : part * Math.max(0, Math.min(1, top - k)); let v = 0;
    (before || [1]).forEach((pa, a) => counts.forEach((pb, b) => { for (let j = 0; j < b; j++) v += pa * pb * w(a + j); }));
    return v;
  }



  function ignitesLost(R, list) {
    const rows = list.map(s => ({ s, a: ((s.ailments || []).find(x => x.id === 'ignite') || {}) })).filter(x => x.a.at && x.a.at.dps > 0).sort((x, y) => y.a.one / y.a.seconds - x.a.one / x.a.seconds), out = {}; let before = [1];
    for (const { s, a } of rows) {
      const own = igniteCounts(a.at.n, a.at.chance), alone = igniteWorth(R, null, own, a.at.top), k = alone > 0 ? igniteWorth(R, before, own, a.at.top) / alone : 1;
      out[s.skill] = a.at.dps * (1 + (a.payOut || 0)) * (1 - k) * (s.steps.ailments > 0 ? s.steps.placed / s.steps.ailments : 1);
      const next = []; before.forEach((pa, i) => own.forEach((pb, j) => { const t = Math.min(16, i + j); next[t] = (next[t] || 0) + pa * pb; })); before = next;
    }
    return out;
  }


  const bodySkills = (GD, ch, opts) => [...new Set([lc(opts.main || ch.main)].concat((ch.bar || []).map(lc)))].filter(x => x && GD.skills[x] && dealsDamage(GD, x) && (lasting(GD, x) || placedBy((ch.skills || []).find(g => g.id === x))));
  const plainOf = opts => Object.assign({}, opts, { whole: true, hand: true, fired: null, besideK: 0, hitsPerSec: 0, projOnTarget: 0, totemCount: 0, shockShare: undefined, freezeShare: undefined, hallowCrit: undefined, sameHand: undefined, ailShare: undefined, laysElse: undefined });






  function besideStronger(GD, ch, id, opts, owner, dps, share) {
    const all = bodySkills(GD, ch, opts), at = all.indexOf(id); if (at < 0 || !(dps > 0)) return null;
    const groupOf = x => placedBy((ch.skills || []).find(g => g.id === x)) ? 'Placed' : (ownerOf(GD, x) || {}).Group;
    return all.some((x, i) => { if (x === id || groupOf(x) !== owner.Group) return false; const r = calcSkill(GD, ch, x, plainOf(opts)); return !!r && (r.dps > dps || r.dps === dps && i < at); }) ? share : null;
  }





  const PLACE_SECONDS = 0.8;
  function handShare(GD, ch, id, opts) {
    let s = 0; for (const x of bodySkills(GD, ch, opts)) if (x !== id && (placedBy((ch.skills || []).find(g => g.id === x)) || +(ownerOf(GD, x) || {}).Lasts > 0)) { const r = calcSkill(GD, ch, x, plainOf(opts)); if (r) s += PLACE_SECONDS * r.castsPerS; }
    return Math.max(0.05, Math.min(1, 1 - s));
  }


  function listSkills(GD, ch) {
    const ids = [], seen = new Set(), push = id => { id = lc(id); if (id && id !== 'move' && GD.skills[id] && !seen.has(id)) { seen.add(id); ids.push(id); } };
    for (const id of ch.bar || []) push(id);
    for (const s of ch.skills || []) push(s.id);
    return ids;
  }

  const dealsDamage = (GD, id) => { const S = GD.skills[lc(id)]; return !!S && (S.WeaponPct != null || S.BaseMin != null); };


  function sheet(GD, ch, opts) {
    let hero = heroSheet(GD, ch, opts); { const on = (opts || {}).unmetSupports ? ch : lit(GD, ch, hero.attributes); if (on !== ch) { ch = on; hero = heroSheet(GD, ch, opts); } }
    const ids = listSkills(GD, ch).filter(id => dealsDamage(GD, id)), run = pin => { const layCache = new Map(); return ids.map(id => calcSkill(GD, ch, id, Object.assign({}, opts, { hero, layCache }, pin ? { main: pin } : {}))); }; // layCache: what each Skill lays, asked once a sheet
    const pin = lc((opts || {}).main || ch.main);
    let skills = run(pin), byDps = skills.filter(s => !s.fired).sort((a, b) => b.dps - a.dps), main = skills.find(s => s.skill === pin) || byDps.find(s => !lasting(GD, s.skill)) || byDps[0] || skills[0] || null;

    if (main && main.skill !== pin && hero.lines.some(({ l }) => l.Rule === 'focus' || l.Rule === 'combo')) { const id = main.skill; skills = run(id); main = skills.find(s => s.skill === id); }








    const bar = new Set((ch.bar || []).map(lc)), stays = id => { const o = ownerOf(GD, id); return (!!o && !o.LinkedSkill) || placedBy((ch.skills || []).find(g => g.id === id)); };
    const inSum = main ? [main].concat(skills.filter(s => s !== main && ((s.fired && s.fired.source === main.skill) || (bar.has(s.skill) && stays(s.skill))))) : [];

    const lost = ignitesLost(GD.ailmentRules || {}, inSum);
    return { hero, skills, main, ignitesLost: lost, total: inSum.reduce((a, s) => a + s.dps - (lost[s.skill] || 0), 0), shares: Object.fromEntries(inSum.map(s => [s.skill, s.besideK])) };
  }



  function parseCopy(text) {
    const out = { skills: {}, steps: null }, rows = String(text || '').split(/\r?\n/);
    const kv = s => { const o = {}; for (const p of s.split('|')) { const m = /^\s*(\S+)\s+(.*?)\s*$/.exec(p); if (m) o[m[1]] = m[2]; } return o; };
    let cur = null;
    for (const r of rows) {
      let m;
      if ((m = /^Broken Oath sheet \| build (\d+) \| class (\w+) \| level (\d+)/.exec(r))) { out.build = +m[1]; out.cls = m[2]; out.level = +m[3]; }
      else if ((m = /^code (\S+)/.exec(r))) out.code = m[1];
      else if (/^steps \|/.test(r)) { const o = kv(r.slice(7)); out.steps = {}; for (const k of Object.keys(o)) out.steps[k] = +o[k]; }
      else if ((m = /^skill (\S+) \| gem (\d+) \| supports (.*)$/.exec(r))) cur = out.skills[m[1]] = { gem: +m[2], supports: m[3].trim() === 'none' ? [] : m[3].split(/[,\s]+/).filter(Boolean) };
      else if (/^ {2}\S/.test(r) && cur) { const o = kv(r); for (const k of Object.keys(o)) cur[k] = /\//.test(o[k]) ? o[k].split('/').map(Number) : +o[k]; }
      else if (/^target /.test(r)) { out.target = kv(r).target; cur = null; }
      else if (/^defence \|/.test(r)) { const o = kv(r.slice(9)); out.defence = {}; for (const k of Object.keys(o)) out.defence[k] = +o[k]; cur = null; }
      else if (/^attributes \|/.test(r)) { const o = kv(r.slice(12)); out.attributes = {}; for (const k of Object.keys(o)) out.attributes[k] = +o[k]; }
      else if ((m = /^res [^|]*\| ([\d./-]+) \(max ([\d./-]+), uncapped ([\d./-]+)\)/.exec(r))) out.res = { value: m[1].split('/').map(Number), max: m[2].split('/').map(Number), uncapped: m[3].split('/').map(Number) };
    }
    return out;
  }

  function targetOpts(name) {
    const m = /(Rupture Level|Riven Tier) (\d+)/.exec(String(name || ''));
    return m ? (m[1] === 'Riven Tier' ? { rivenTier: +m[2] } : { ruptureLevel: +m[2] }) : {};
  }

  const api = { noMovement, resistTaken, socketNeeds, socketsLit, lit, curseStands, vowHolds, holdsLife, paysLife, secondAspect, attributes, supportWhy, supportCould, triggerRule, redTriggers, triggerName, gemHeld, inlayShown, rolledAffix, wholeRoll, redRollOf, engineN, redShare, redLine, itemBase, itemDefences, markLine, redLevels, affixLines, shapeOf, shapesClash, supportSet, oathwordOf, frameLines, TYPES, COUNTED, NOT_DAMAGE, noAilments, hitOnYou, curseLines, blessingLines, vowHold, enemyOf, characterFromBuild, collectLines, heroSheet, helperLays, weaponOf, enemyOf, calcSkill, triggerOf, lasting, listSkills, dealsDamage, sheet, parseCopy, targetOpts, reaches, wield, supportSockets, supportFits, supportNeed, supportMet, oathwordOf };
  api.tagsOf = tagsOf; api.COUNTS_AS = AS; // build125.js tagScope
  root.BOSim125 = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

;




(function (root) {
  'use strict';
  const lc = s => String(s == null ? '' : s).toLowerCase();


  function extractCharacter(save) {
    const R = (save.props || {}).Record;
    if (!R || !R.Summary) throw new Error('This is not a Broken Oath character save (BO_N2_Char_*.sav).');
    const S = R.Summary;
    return {
      id: S.ID, name: S.Name, classId: S.ClassId, level: S.Level || 1 /* a level 1 character's save leaves Level out (BO_N2_Char of a new Warrior, build 125, 25 Dec 2026) */, league: S.League, lastZone: S.LastZone,




      items: (R.Items || []).filter(i => i.EquippedSlot && i.EquippedSlot !== 'None').map(i => Object.assign(i.EquippedSlot === 'Idol' && Number.isInteger(i.GridX) && Number.isInteger(i.GridY) ? { gx: i.GridX, gy: i.GridY } : i.EquippedSlot === 'DwarvenRune' && Number.isInteger(i.GridX) && i.GridX >= 0 ? (i.GridX === 9 && RUNE_SEATS[i.GridY] ? { seat: RUNE_SEATS[i.GridY] } : { socket: 'r60_socket_' + i.GridX }) : {}, {
        slot: i.EquippedSlot, base: i.BaseID, rarity: i.Rarity, unique: i.UniqueID, name: i.Name, level: i.ItemLevel, quality: i.Quality || 0, grade: i.BaseGrade95 || 0, ...(i.RedStep > 0 ? { redStep: i.RedStep } : {}), ...(i.UniqueID === 'the_split_aspect' && i.Seed ? { aspect: i.Seed } : {}) /* sim125 secondAspect */, ...(i.RuneHold251 > 0 ? { hold: true } : {}), ...(i.Needs131 > 0 ? { needs131: 1 } : {}), ...(i.Unsworn93 > 0 ? { unsworn: i.Unsworn93 } : {}), // unsworn: see heldRoll; hold: Rivenhold socket (gearRuneRoom)
        affixes: (i.Affixes || []).map(a => ({ id: a.AffixId, tier: a.Tier, v: a.Value, v2: a.Value2, crafted: !!a.bCrafted, oath: !!a.bOath83, scar: !!a.bScar93, ...(a.RivenGrowNG > 0 ? { grow: a.RivenGrowNG } : {}) })), runes: i.Runes || [], // scar: the line Unswearing added (not boosted on a Great / Flawless Rare, see collectMods)
      })),
      passives: R.PassiveNodeIds || [], bonusPoints: R.BonusPassivePoints || 0, gems: R.Gems || [], gemLevels: R.GemLevels || {},


      sockets: (R.Sockets || []).map(s => { const all = s.Supports || [], supports = all.filter(Boolean), at = Object.fromEntries(all.map((id, i) => [id, i]).filter(([id, i]) => id && i > 3 && supports.indexOf(id) !== i).map(([id, i]) => [String(id).toLowerCase(), i])); return { skill: s.SkillId, supports, conduit: s.ConduitLink || '', ...(Object.keys(at).length ? { at } : {}) }; }),
      hotbar: R.Hotbar || [], weaponId: R.WeaponId, dragonNodes: R.DragonlingNodes || [], dragonAspect: R.DragonlingAspect || '', dragonLineage: typeof R.DragonLineage === 'string' ? R.DragonLineage : '', // the Lineage (dragonClass); not yet seen in a save
      mainSkill: R.MainSkillPin || '',




      swornVows: (Array.isArray(R.ZoneFlags) ? R.ZoneFlags : []).filter(f => typeof f === 'string' && f.startsWith('vow:')).map(f => f.slice(4)),

      ...(f => f ? { had133: +f.split('_')[1] || 0 } : {})((Array.isArray(R.ZoneFlags) ? R.ZoneFlags : []).find(f => typeof f === 'string' && /^had133_\d/.test(f))),

      ...((Array.isArray(R.ZoneFlags) ? R.ZoneFlags : []).includes('slower135') ? { slow135: true } : {}),



      oaths: Object.assign({}, R.OathMasteries95 || {}),


      temper: Object.fromEntries(Object.entries(R.SupportTemper126 || {}).filter(([k, v]) => k && +v > 0).map(([k, v]) => [lc(k), +v])),
      supportGems: R.SupportGems || [], // spare support gems in the inventory




      potItems: savePotions(R),
      rupture: Math.max(+((R.RiftMap || {}).BestML) || 0, +((R.RiftMap || {}).RivenOpen) || 0), // Rupture Level as creator.js ruptureNow()


      rivenTier: +((R.RiftMap || {}).RTOpen102) || 0,


      rivenBest: +((R.RiftMap || {}).RTBest102) || 0,
      dragonWorn: (R.DragonlingNodes || []).slice(), // the nodes as saved, kept beside a changed tree (build125.js awakeNodes)


      rivenReach: Math.max(+((R.RiftMap || {}).InfOpen124) || 0, +((R.RiftMap || {}).RTOpen102) || 0),
      mapLevel: +((R.RiftMap || {}).BestML) || 0, // best map level: a potion's own flat Evasion scales with it (game tooltip, 16 Nov 2026: 1150 x 0.84 = 966 at BestML 84)



      deepBest: +((R.RiftMap || {}).DeepBest) || 0,
      lordDone: +((R.RiftMap || {}).RivenTierDone) || 0,
    };
  }
  const POT_SLOTS = ['LifeFlask', 'ManaFlask', 'UtilityPotion1', 'UtilityPotion2'];
  function savePotions(R) {
    const ids = (R.PotionSlots79 || []).map(x => String(x || '').toLowerCase());
    return (R.PotionSatchel79 || []).map(x => {
      const id = String(x.ID || '').toLowerCase(), at = id && !/^0+$/.test(id) ? ids.indexOf(id) : -1;
      const s = at >= 0 ? POT_SLOTS[at] : x.EquippedSlot;
      if (!s || s === 'None' || !POT_SLOTS.includes(s)) return null;
      return { s, b: String(x.BaseID || '').toLowerCase(), u: x.UniqueID && x.UniqueID !== 'None' ? x.UniqueID : '', r: x.Rarity || 'Normal',
        v: String(x.Look || 'clay').toLowerCase(), il: x.ItemLevel || 0, q: x.Quality || 0,
        a: (x.Affixes || []).map(a => [a.AffixId, a.Tier, Math.round(+a.Value * 1000) / 1000, Math.round(+a.Value2 * 1000) / 1000]) };
    }).filter(Boolean);
  }





  function characterFromCode(GD, j, opt) {
    opt = opt || {};
    if (!j || !j.c || !Array.isArray(j.p)) throw new Error('This build code has no class or passive tree.');
    const roll = opt.uniqueRoll == null ? 0.5 : opt.uniqueRoll;
    const at = (lo, hi) => lo == null ? 0 : Math.round((lo + (hi - lo) * roll) * 100) / 100;
    const warnings = [];
    const bare = [], unknown = [];
    const items = (j.g || []).map(g => {
      const it = { slot: g.s, base: g.b, rarity: g.r || 'Normal', unique: g.u || 'None', name: g.n || '', level: j.l || 1, affixes: [], runes: (Array.isArray(g.w) ? g.w : []).filter(r => r && typeof r === 'string') };
      if (g.s === 'Idol' && Number.isInteger(g.x) && Number.isInteger(g.y) && g.x >= 0 && g.y >= 0) { it.gx = g.x; it.gy = g.y; }
      if (g.u) {
        const u = GD.uniques[lc(g.u)];
        if (!u) unknown.push(g.u);
        else u.Mods.forEach((m, i) => { if (m.Line) it.affixes.push({ id: 'unique:' + i, tier: 0, v: at(m.Min, m.Max), v2: at(m.Min2, m.Max2) }); });
        if (u && !it.name) it.name = u.Name;
      } else if (g.r && g.r !== 'Normal') bare.push(g.s + (g.n ? ' (' + g.n + ')' : ''));
      return it;
    });
    if (bare.length) warnings.push(bare.length + ' rare/magic item' + (bare.length > 1 ? 's' : '') + (bare.length > 1 ? ' show' : ' shows') + ' no stat lines (the code has no rolled stats): ' + bare.join(', ') + '.');
    if (items.some(i => i.unique !== 'None')) warnings.push('Unique items use the middle of each roll.');
    if (unknown.length) warnings.push('Unknown unique' + (unknown.length > 1 ? 's' : '') + ': ' + unknown.join(', ') + '.');
    const skills = j.s || [];
    const gemLevels = {}; for (const s of skills) if (s.k) gemLevels[s.k] = s.l || 1;
    const hotbar = (j.h || []).filter(x => x != null);


    const bar2 = (Array.isArray(j.hb) ? j.hb : []).filter(h => h && typeof h === 'string' && h !== 'move');
    const oaths = {}; for (const [m, o] of Object.entries(j.om && typeof j.om === 'object' ? j.om : {})) if (m && o && typeof o === 'string') oaths[m] = o;



    const supN = id => Math.max(0, ...skills.filter(s => lc(s.k) === lc(id)).map(s => (s.u || []).length)), hits = id => { const S = GD.skills[lc(id)]; return !!S && (S.WeaponPct != null || S.BaseMin != null); };
    const most = ids => ids.filter(id => id && id !== 'move').sort((a, b) => supN(b) - supN(a)), all = [hotbar, bar2, skills.map(s => s.k)].map(most);
    const main = all.map(ids => ids.find(hits)).find(Boolean) || all.map(ids => ids[0]).find(Boolean) || '';
    const sig = JSON.stringify([j.c, j.l, j.p.length, j.p.slice(-3), j.t || '']);
    let hash = 0; for (let i = 0; i < sig.length; i++) hash = (hash * 31 + sig.charCodeAt(i)) | 0;
    return {
      id: 'code:' + (hash >>> 0).toString(16), name: (j.t || j.c + ' build') + ' (code)', classId: j.c, level: j.l || 1, league: '', lastZone: '',
      items, passives: j.p.filter(id => !/^start_/.test(id)), gems: [...new Set([...Object.keys(gemLevels), ...hotbar.filter(h => h && h !== 'move'), ...bar2])], gemLevels, oaths,
      sockets: skills.filter(s => (s.u || []).length).map(s => ({ skill: s.k, supports: s.u.filter(x => x && !String(x).includes('@')) })),
      hotbar, weaponId: '', dragonNodes: j.dn || [], dragonAspect: aspectId(GD, j.da), mainSkill: main, pinned: '', supportGems: [],
      fromCode: true, codeWarnings: warnings,
    };
  }



  function swornOaths(GD, ch) {
    const out = [], M = GD.masteries || {}, O = GD.oaths || {};
    const have = new Set((ch.passives || []).map(id => GD.nodes[id] ? id : (GD.moved || {})[id] || id));
    for (const [mid, oid] of Object.entries(ch.oaths || {})) {
      const mastery = M[mid], oath = O[oid];
      if (mastery && oath && mastery.Oaths.includes(oid) && mastery.Notables.some(n => have.has(n))) out.push({ mastery, oath });
    }
    return out;
  }








  const RUNE_CUT_SLOTS = ['Ring', 'Ring1', 'Ring2', 'Amulet'], RUNE_HOLD_SLOTS = ['Belt', 'Boots'], RUNE_SEATS = ['Ring1', 'Ring2', 'Amulet', 'Belt', 'Boots', 'Chest'];
  const runeHoldOk = it => !!it && (RUNE_CUT_SLOTS.includes(it.slot) || (it.rarity === 'Rare' && RUNE_HOLD_SLOTS.includes(it.slot)));
  const ownRuneSockets = (GD, it) => it && it.rarity === 'Unique' ? (GD.uniques[lc(it.unique || '')] || {}).DwarvenSockets || 0 : 0;

  function gearRuneRoom(GD, items) {
    let n = 0;
    for (const it of items || []) {
      if (!it || it.slot === 'DwarvenRune') continue;
      n += ownRuneSockets(GD, it) || (it.hold && runeHoldOk(it) ? 1 : 0);
    }
    return n;
  }

  const gearSeats = (GD, items) => (items || []).filter(it => it && (ownRuneSockets(GD, it) || (it.hold && runeHoldOk(it)))).map(it => RUNE_SEATS.indexOf(it.slot)).filter(n => n >= 0).sort((a, b) => a - b);

  const liftsRune = (GD, it) => it.rarity === 'Unique' && ((GD.uniques[lc(it.unique || '')] || {}).Mods || []).some(m => { const l = m.Line || m; return l.Stat === 'effect_inc' && lc(l.Of) === 'dwarven_rune'; });


  function runeSeats(GD, ch) {
    const items = (ch && ch.items) || [], runes = items.filter(i => i.slot === 'DwarvenRune');
    const sockets = []; for (const id of (ch && ch.passives) || []) { const rid = GD.nodes[id] ? id : (GD.moved || {})[id]; const n = GD.nodes[rid]; if (n && n.Kind === 'Socket' && !sockets.includes(rid)) sockets.push(rid); }
    sockets.sort();
    const at = it => { const i = RUNE_SEATS.indexOf(it.slot); return liftsRune(GD, it) ? -1 : i < 0 ? 99 : i; };
    const holders = items.filter(it => it && it.slot !== 'DwarvenRune' && gearRuneRoom(GD, [it])).sort((a, b) => at(a) - at(b)).flatMap(it => Array(gearRuneRoom(GD, [it])).fill(it.slot));
    const seat = new Map(), rest = [], gear = [], out = [];
    for (const r of runes) { const i = r.seat ? holders.indexOf(r.seat) : -1; if (i >= 0) gear.push([holders.splice(i, 1)[0], r]); }
    const held = new Set(gear.map(g => g[1]));
    for (const r of runes) if (held.has(r)) continue; else if (r.socket && sockets.includes(r.socket) && !seat.has(r.socket)) seat.set(r.socket, r); else rest.push(r);
    for (const r of rest) { const free = sockets.find(id => !seat.has(id)); if (free) seat.set(free, r); else if (holders.length) gear.push([holders.shift(), r]); else out.push(r); }
    return { seat, gear, deep: gear.map(g => g[1]), out, sockets };
  }
  function socketedRunes(GD, ch) {
    if (!ch || !Array.isArray(ch.items) || !Array.isArray(ch.passives) || !ch.passives.length) return ch;
    if (!ch.items.some(i => i.slot === 'DwarvenRune')) return ch;
    const out = runeSeats(GD, ch).out; if (!out.length) return ch;
    return Object.assign({}, ch, { items: ch.items.filter(i => !out.includes(i)), runesUnsocketed: (ch.runesUnsocketed || []).concat(out) });
  }







  function levelPoints(GD, ch, level) {
    const n = Math.max(0, (level || 1) - 1);
    if (ch && ch.slow135) return Math.floor((Math.min(24, n) * 9 + 5 + Math.max(0, Math.min(79, n) - 24) * 13 + Math.max(0, n - 79) * 6) / 10);
    return Math.floor(n * ((GD.scaling.Hero || {}).PassivePointsPerLevel || 1) + 1e-9);
  }
  const quartzMax = ch => ch && ch.slow135 ? 51 : 49;
  const DRAGON135 = { ruptures: [30, 40, 50, 60, 70, 80, 90, 100, 120, 140, 160, 180, 200], rivenRuptures: [25, 50, 75, 100, 120, 140] };
  const dragonSteps = (tree, ch) => ch && ch.slow135 ? DRAGON135 : { ruptures: (tree || {}).ruptures || [], rivenRuptures: (tree || {}).rivenRuptures || [] };


  function freePoints(GD, ch) {
    if (ch.bonusPoints == null) return null;
    return Math.max(0, levelPoints(GD, ch, ch.level) + ch.bonusPoints - (ch.passives || []).filter(id => !/^(start_|om103_)/.test(id)).length);
  }

  function ownedSupports(ch) {
    const s = new Set((ch.supportGems || []).map(lc));
    for (const so of ch.sockets) for (const id of so.supports) s.add(lc(id));
    return s;
  }







  function aspectId(GD, a) {
    if (!a) return '';
    const A = (GD.dragon && GD.dragon.aspects) || {};
    if (A[a]) return a;
    const want = lc(a); for (const k of Object.keys(A)) if (lc(k) === want) return k;
    return a;
  }
  function aspectOf(GD, ch, id) {
    const A = ((GD.dragon || {}).aspects || {})[id]; if (!A) return null;
    const C = (((GD.dragon || {}).classAspects || {})[dragonClass(GD, ch)] || {})[id];
    return C ? Object.assign({}, A, { Mods: C.Mods, Text: C.Text || A.Text }) : A;
  }




  const dragonClass = (GD, ch) => lc(ch && ch.classId);
  function dragonIds(GD, ch) {
    const cls = dragonClass(GD, ch), T = (GD.dragon.classes || {})[cls] || {}, moved = ((GD.dragon.moved || {})[cls]) || {};
    const out = [];
    for (const id of ch.dragonNodes || []) { const k = T[id] ? id : moved[id]; if (k && T[k] && !out.includes(k)) out.push(k); }
    return out;
  }




  function skillDesc(sk, lvl) {
    const L = +lvl || 1, n = (base, at) => (+base || 0) + (at || []).filter(x => L >= x).length, o = sk.Orbit || {}, b = sk.Brand || {};


    const fl = /\{Flights\} flights(?::| \() ?(\d+), (?:1 more at gem level|plus 1 at gem level) (\d+),? (?:and at|1 at) (\d+)/.exec(sk.Description || '');
    const V = {
      Chains: sk.Chains, BrandChains: sk.BrandChains != null ? sk.BrandChains : b.Chains, BrandLife: sk.BrandDuration != null ? sk.BrandDuration : b.Duration, Pierce: sk.Pierce,
      Projectiles: sk.Projectiles != null ? n(sk.Projectiles, sk.ProjectilesAtLevels) : null,
      OrbitCount: o.Count != null ? n(o.Count, o.CountPerLevels) : null, OrbitMax: o.Max,
      Flights: fl ? n(fl[1], [+fl[2], +fl[3]]) : null,
    };
    return String(sk.Description || '')
      .replace(/\{(\w+)\}\|plural\(one=([^,]+),other=([^)]+)\)/g, (m, k, one, many) => V[k] == null ? m : (+V[k] === 1 ? one : many))
      .replace(/\{(\w+)\}/g, (m, k) => V[k] == null ? m : V[k]);
  }








  function damagePlaces(GD, base) {
    const P = GD.affixPlaces || {}, tags = (base && base.Tags) || [];
    if (!base || +GD.apiBuild >= 130) return Infinity;
    const k = base.Slot === 'MainHand' ? 'Weapon' : Object.keys(P).find(p => base.Slot === p || base.Class === p || tags.includes(p));
    return P[k] > 0 ? P[k] : Infinity;
  }


  const damagePart = (GD, id) => ({ Damage: 1, Half: 0.5 })[(GD.affixes[String(id || '').toLowerCase()] || {}).Seat] || 0;
  const isDamageLine = (GD, id) => damagePart(GD, id) > 0;
  const damageLines = (GD, affixes) => (affixes || []).reduce((n, a) => n + (a.oath || a.scar ? 0 : damagePart(GD, a.id)), 0);



  const lineKind = a => (a || {}).Kind || ((a || {}).Seat === 'Half' ? 'half line' : ''), HALF_TIP = 'Half the value: one of the Lesser crafts at the Forge';
  const damageFits = (GD, base, affixes, id) => { const p = damagePart(GD, id); return !p || damageLines(GD, affixes) + p <= damagePlaces(GD, base); };



  const linkIds = v => [...new Set(String(v || '').split(',').map(x => x.trim()).filter(x => x && x !== 'None'))];
  const same = (a, b) => String(a).toLowerCase() === String(b).toLowerCase();
  const dropLink = (v, id) => linkIds(v).filter(x => !same(x, id)).join(',');
  const swapLink = (v, from, to) => linkIds(linkIds(v).map(x => same(x, from) ? to : x).join(',')).join(',');

















  const keptUp = (t, v) => { const w = x => Math.abs(x - Math.round(x)) < 1e-4, up = Math.ceil(v - 0.001); return !t.Max2 && w(t.Min) && w(t.Max) && up - v > 0.001 && t.Max >= 1 && up - t.Max < 1.5; };
  function liftRolls(GD, ch) {
    for (const it of (ch && ch.items) || []) for (const a of it.affixes || []) {
      const red = it.rarity === 'Unique' && /^unique:(\d+)$/.exec(a.id), um = red && ((GD.uniques[String(it.unique || '').toLowerCase()] || {}).Mods || [])[+red[1]];
      if (um && um.Line && a.v && um.Min <= um.Max) {
        const v = Math.max(um.Min, Math.min(um.Max, a.v)); if (Math.abs(v - a.v) <= 0.011) continue;
        a.v = v; if (a.v2 && (um.Min2 || um.Max2)) a.v2 = um.Max > um.Min ? um.Min2 + (um.Max2 - um.Min2) * (v - um.Min) / (um.Max - um.Min) : um.Min2;
      }
      const A = GD.affixes[a.id], t = A && A.Tiers && !a.grow && A.Tiers[a.tier || 0]; if (!t) continue;
      if (t.Min > 0 && a.v > 0 && a.v < t.Min) a.v = t.Min;
      if (t.Min2 > 0 && a.v2 > 0 && a.v2 < t.Min2) a.v2 = t.Min2;
      if (+GD.apiBuild >= 130) { if (t.Max > 0 && a.v > t.Max + 0.011 && !keptUp(t, a.v)) a.v = t.Max; if (t.Max2 > 0 && a.v2 > t.Max2 + 0.011) a.v2 = t.Max2; }
    }
    return ch;
  }

  const api = { liftRolls, linkIds, dropLink, swapLink, damagePlaces, isDamageLine, damageLines, damagePart, damageFits, lineKind, HALF_TIP, extractCharacter, characterFromCode, swornOaths, runeHoldOk, ownRuneSockets, gearSeats, gearRuneRoom, RUNE_SEATS, liftsRune, runeSeats, socketedRunes, freePoints, levelPoints, quartzMax, dragonSteps, ownedSupports, aspectId, aspectOf, dragonClass, dragonIds, skillDesc };
  root.BOBuildParts = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

;





(function (root) {
  'use strict';
  const node = typeof module !== 'undefined' && typeof require !== 'undefined';
  const S5 = root.BOSim125 || (node ? require('./sim125.js') : null), PARTS = root.BOBuildParts || (node ? require('./buildparts.js') : null);
  const lc = s => String(s == null ? '' : s).toLowerCase();
  const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
  const none = v => !v || v === 'None' ? '' : lc(v);






  function gemLevelOf(GD, ch, id) {
    const lv = (ch && ch.gemLevels) || {}, own = lv[id] || lv[lc(id)]; if (own) return own;
    const S = GD.skills[lc(id)] || {}, at = ((GD.scaling || {}).Gem || {}).XpCharLevelForGemLevel;
    return (S.Kind === 'Weapon' || S.Kind === 'Basic') && Array.isArray(at) ? Math.max(1, at.filter(n => n <= ((ch && ch.level) || 1)).length) : 1;
  }

  function character(GD, ch, o) {
    if (!ch) return null;
    o = o || {};


    ch = PARTS.socketedRunes(GD, ch);

    const inGear = (ch.items || []).some(i => i && i.slot === 'DwarvenRune') ? new Map(PARTS.runeSeats(GD, ch).gear.map(([slot, r]) => [r, slot])) : new Map();
    const off = o.off instanceof Set ? o.off : new Set(), lv = ch.gemLevels || {};



    const tAll = Math.max(0, Math.floor(+o.temperAll) || 0), tOwn = ch.temper || {};
    const temperOf = sups => { const out = {}; for (const x of sups || []) { const id = lc(x); if (!id || /@granted$/.test(id)) continue; const n = Math.max(tAll, Math.floor(+tOwn[id]) || 0); if (n > 0) out[id] = n; } return out; };
    const skills = (ch.sockets || []).filter(s => s && s.skill).map(s => ({ id: lc(s.skill), level: gemLevelOf(GD, ch, s.skill), supports: (s.supports || []).map(x => lc(x).replace('@granted', '')), temper: temperOf(s.supports), ...(s.at ? { at: s.at } : {}), link: s.conduit === undefined ? undefined : none(s.conduit) }));
    for (const h of ch.hotbar || []) if (h && h !== 'move' && !skills.some(s => s.id === lc(h))) skills.push({ id: lc(h), level: gemLevelOf(GD, ch, h), supports: [] });
    const c = { extra: [], blessings: blessingsUp(GD, ch, o), classId: ch.classId, level: ch.level || 1, rupture: +ch.rupture || 0, cleared: +ch.deepBest || +ch.cleared || 0, rivenTier: +ch.rivenTier || 0, rivenBest: +ch.rivenBest || +ch.clearedTier || 0, title: ch.name || '', passives: (ch.passives || []).filter(id => !off.has('node:' + id)), oaths: ch.oaths || {},
      dragon: { aspect: ch.dragonAspect || '', nodes: awakeNodes(GD, ch), cls: PARTS.dragonClass(GD, ch) }, bar: (ch.hotbar || []).filter(h => h && h !== 'move').map(lc), skills,

      items: (ch.items || []).filter(i => i && GD.bases[lc(i.base)] && !off.has('item:' + i.slot)).map(i => ({ slot: i.slot, base: lc(i.base), rarity: i.rarity || 'Normal',
        unique: i.rarity === 'Unique' ? none(i.unique) : '', name: i.name || '', runes: (i.runes || []).map(lc), affixes: (i.affixes || []).filter(a => a && GD.affixes[lc(a.id)]).map(a => ({ id: lc(a.id), tier: a.tier || 0, v: a.v, v2: a.v2, ...(a.crafted || a.oath ? { whole: true } : {}) })),
        rolls: redRolls(GD, i), offLines: redOff(i), itemLevel: i.level || i.itemLevel || undefined, quality: i.quality || 0, redStep: i.redStep || 0, ...(i.aspect ? { aspect: i.aspect } : {}), ...(inGear.has(i) ? { seat: inGear.get(i) } : {}) })) };
    c.extra = whatIf(o.extra).concat(enemyLines(GD, ch, o, c), potionLines(GD, o, ch));
    return c;
  }





  const woesOf = (GD, c) => +GD.apiBuild >= 132 ? Infinity : 1 + S5.collectLines(GD, c).reduce((n, { l, roll }) => n + (l.Stat === 'extra_curse' && lc(l.Of) === 'woe' ? (roll != null ? +roll : +l.V || 0) : 0), 0);



  const curseRoom = (GD, ch, kind, c) => kind === 'Sentence' ? 1 : kind === 'Woe' ? (c ? woesOf(GD, c) : woeLimit(GD, ch)) : Infinity;
  const woeLimit = (GD, ch) => +GD.apiBuild >= 132 ? Infinity : woesOf(GD, character(GD, ch, {}));


  const cursesHeld = (GD, ch, list, c) => ['Woe', 'Sentence'].reduce((l, kind) => kindHeld(GD, ch, l, c, kind), list);
  function kindHeld(GD, ch, list, c, kind) {
    const of = list.filter(x => x.Kind === kind); if (of.length < 2) return list;
    const bar = arr(ch && ch.hotbar).map(lc), at = x => { const i = bar.indexOf(lc(x.Skill || x.Id)); return i < 0 ? 1e3 : i; };
    const keep = new Set(of.map((x, i) => [x, at(x), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(0, curseRoom(GD, ch, kind, c)).map(x => x[0]));
    return list.filter(x => x.Kind !== kind || keep.has(x));
  }



  const curseStands = (GD, ch, id, main) => S5.curseStands(GD, { bar: arr(ch && ch.hotbar).map(lc), skills: arr(ch && ch.sockets).filter(s => s && s.skill).map(s => ({ id: lc(s.skill), supports: arr(s.supports).map(x => lc(x).replace('@granted', '')), link: s.conduit === undefined ? undefined : none(s.conduit) })) }, id, main || (ch && ch.mainSkill));
  const cursesTicked = (GD, o) => Object.entries((o && o.curses) || {}).filter(([id, c]) => c && c.on && (GD.curses || {})[lc(id)]).map(([id]) => GD.curses[lc(id)]);
  const cursesOn = (GD, ch, o, c) => cursesHeld(GD, ch, cursesTicked(GD, o), c);
  function enemyLines(GD, ch, o, c0) {
    const out = [], lv = (ch && ch.gemLevels) || {};
    for (const c of cursesOn(GD, ch, o, c0)) out.push(...S5.curseLines(GD, c.Id, lv[c.Skill] || lv[c.Id] || 1, ((o.curses || {})[c.Id] || (o.curses || {})[lc(c.Id)] || {}).dread));
    if (+o.extraTakenPct) out.push({ Stat: 'enemy_takes_more', V: +o.extraTakenPct, src: 'Configure Enemy', foe: true });
    return out;
  }







  const kindles = (GD, ch, ids) => ids.some(id => { const S = GD.skills[id]; if (!S || S.Role === 'helper' || !S5.dealsDamage(GD, id)) return false; const T = arr(S.Tags).map(lc);
    return T.includes('spell') || T.includes('minion') || arr((arr(ch.sockets).find(x => lc(x.skill) === id) || {}).supports).map(lc).includes('totem_support'); });
  function blessingsUp(GD, ch, o) {
    const off = o.off instanceof Set ? o.off : new Set(), lv = ch.gemLevels || {}, out = [];

    const sworn = !o.vowTicks && Array.isArray(ch.swornVows) && ch.swornVows.length ? new Set(ch.swornVows.map(lc)) : null;
    const bar = [...new Set(arr(ch.hotbar).map(lc))], of = h => arr(ch.hotbar).find(x => lc(x) === h);
    for (const h of bar) { const b = (GD.blessings || {})[h]; if (b && b.Kind === 'Vow' && !off.has('vow:' + b.Id) && (!sworn || sworn.has(lc(b.Id)))) out.push({ id: b.Id, level: lv[of(h)] || lv[h] || 1 }); }
    if (o.vowTicks) {
      const B = (GD.blessings || {}).war_banner; if (B && bar.includes('war_banner_skill') && !off.has('vow:war_banner')) out.push({ id: 'war_banner', stacks: B.Max || 0 });
      for (const [id, n] of Object.entries(o.tryHeralds || {})) if (+n > 0 && (GD.blessings || {})[lc(id)] && !out.some(b => lc(b.id) === lc(id)) && !bar.includes(lc(id))) out.push({ id, level: +n, tried: true });
    }




    { const K = (GD.blessings || {}).kindling; if (K && o.vowTicks && !off.has('vow:kindling') && arr(K.OpensFor).map(lc).includes(lc(ch.classId))) {


      const up = arr(ch.sockets).filter(s => s && s.skill && bar.includes(lc(s.skill))).flatMap(s => arr(s.supports)).flatMap(x => arr(((GD.supports || {})[lc(x).replace('@granted', '')] || {}).Mods)).filter(l => l.Stat === 'stack_max' && lc(l.Of) === 'kindling').reduce((m, l) => Math.max(m, +l.V || 0), 0);
      const max = (K.Max || 0) + up, typed = Math.min(max, +((o.charges || {}).kindling) || 0), n = typed > 0 ? typed : kindles(GD, ch, bar.concat(lc(o.mainSkill))) ? max : 0;
      if (n > 0) out.push({ id: 'kindling', stacks: n });
    } }
    for (const k of ['fury', 'insight', 'resolve']) { const n = +((o.charges || {})[k]) || 0; if (n > 0 && !off.has('charge:' + k)) out.push({ id: k, stacks: n }); }
    return out;
  }

  function sourceRows(GD, ch, o) {
    const all = Object.assign({}, o, { off: new Set() }), out = [];
    for (const b of blessingsUp(GD, ch || {}, all)) { const B = (GD.blessings || {})[b.id] || (GD.blessings || {})[lc(b.id)]; if (B && !b.tried && (B.Kind === 'Vow' || lc(B.Id) === 'war_banner' || lc(B.Id) === 'kindling')) out.push({ key: 'vow:' + B.Id, label: B.Name || B.Id, group: 'Vows & Heralds' }); }
    for (const p of (o || {}).potions || []) if (p && p.key && (!p.held || keepsFlasks(GD, ch, all))) out.push({ key: p.key, label: p.label || p.name || p.src || p.key, group: 'Potions' });
    return out;
  }



  function keepsFlasks(GD, ch, o) {
    const off = (o || {}).off instanceof Set ? o.off : new Set();
    return ((ch || {}).items || []).some(i => i && i.rarity === 'Unique' && !off.has('item:' + i.slot) && ((GD.uniques[lc(i.unique)] || {}).Mods || []).some(m => m.Line && m.Line.Rule === 'never_expire' && /^utility flasks$/i.test((m.Line.Args || {}).of || '')));
  }



  function potionLines(GD, o, ch) {
    const off = o.off instanceof Set ? o.off : new Set(), out = [], feast = (o.potions || []).some(p => p && p.held) && keepsFlasks(GD, ch, o);
    const up = (o.potions || []).filter(p => p && !off.has(p.key) && (!p.held || feast)), size = p => Math.abs(+(((p.mods || [])[0]) || {}).V || 0), first = new Map();
    for (const p of up) if (p.type && p.own && !(first.has(p.type) && size(first.get(p.type)) >= size(p))) first.set(p.type, p);
    for (const p of up) for (const l of whatIf(p.type && p.own && first.get(p.type) !== p ? p.mods.slice(p.own) : p.mods)) out.push(Object.assign({}, l, { src: p.name || p.src || 'Potion' }));
    return out;
  }

  function laidMark(GD, hero, o) {
    const e = hero.lines.find(({ l }) => l.mark && l.Stat === 'enemy_takes_more');
    return e && !cursesTicked(GD, o).some(c => c.Kind === 'Mark') ? { pct: e.l.V } : null;
  }


  function curseRows(GD, ch, o, hero) {
    return cursesOn(GD, ch, o).map(c => {
      const row = { id: c.Id, name: c.Name, kind: c.Kind, eff: 1, taken: 0, elem: {}, dot: 0, resDown: {} };
      const base = S5.curseLines(GD, c.Id, ((ch && ch.gemLevels) || {})[c.Skill] || 1), on = hero ? hero.lines.map(e => e.l).filter(l => l.foe && l.src === c.Name) : [];
      if (on.length === base.length && base.length && base[0].V) row.eff = on[0].V / base[0].V;
      for (const l of on.length ? on : base) {
        const types = arr(l.Types).map(typeName);
        if (l.Stat === 'enemy_takes_more') { if (types.length) for (const t of types) row.elem[t] = l.V; else row.taken = l.V; }
        else if (l.Stat === 'enemy_resist_lowered') for (const t of types.length ? types : TYPE_NAMES.slice(0, 5)) row.resDown[t] = l.V;
        else if (l.Stat === 'ailment_multi') row.dot = l.V;
      }
      return row;
    });
  }


  const whatIf = extra => (extra || []).filter(l => l && (l.V != null || l.Rule));


  const lineAt = (l, v, v2, src) => Object.assign({}, l, v != null && !Array.isArray(l.V) || v ? { V: v } : {}, v2 ? { V2: v2 } : {}, { src: src || 'What-if' });


  function redRolls(GD, i) {
    if (i.rarity !== 'Unique') return undefined;
    if (Array.isArray(i.rolls)) return i.rolls;
    const out = []; for (const a of i.affixes || []) { const m = /^unique:(\d+)$/.exec(a && a.id || ''); if (m && a.v != null) out[+m[1]] = +a.v; }
    return out;
  }


  function redOff(i) {
    const out = (i.affixes || []).filter(a => a && a.off).map(a => /^unique:(\d+)$/.exec(a.id || '')).filter(Boolean).map(m => +m[1]);
    return out.length ? out : undefined;
  }

  function options(GD, ch, o) {
    o = o || {};
    const out = {};
    if (ch && ch.nm && ch.nm.copy) Object.assign(out, S5.targetOpts(S5.parseCopy(ch.nm.copy).target));
    let rl = +o.ruptureLevel || 0;


    if (!rl && +o.enemyLevel > 0) rl = Math.max(1, Math.min(200, Math.round(+o.enemyLevel)));
    if (!rl) rl = +(ch && ch.nm && ch.nm.rl) || +(ch && ch.enemyRL) || 0;


    if (rl > 200) { out.rivenTier = rl - 200; delete out.ruptureLevel; } else if (rl > 0) { out.ruptureLevel = rl; delete out.rivenTier; }
    const rank = o.rank || ({ normal: 'white', white: 'white', magic: 'magic', rare: 'rare', boss: 'guardian', guardian: 'guardian', pinnacle: 'pinnacle' })[lc(o.enemyRarity)];
    if (rank) out.rank = rank;

    const set = {}; for (const [k, v] of Object.entries(o.enemyRes || {})) if (v !== '' && v != null && isFinite(+v)) set[lc(k)] = +v;
    if (Object.keys(set).length) out.enemyResist = set;
    if (o.guardianStrong) out.guardianStrong = lc(o.guardianStrong);
    if (o.guardianWeak) out.guardianWeak = lc(o.guardianWeak);

    const kinds = new Set(cursesTicked(GD, o).map(c => c.Kind)), when = new Set(o.when || []);
    if (kinds.has('Woe')) when.add('enemy_woe'); if (kinds.has('Sentence')) when.add('enemy_sentenced'); if (kinds.has('Mark')) when.add('enemy_marked');
    if (when.size) out.when = [...when];



    const worn = id => id && (ch.sockets || []).some(s => s && lc(s.skill) === lc(id)) ? id : '', own = ch ? worn(ch.mainSkill) : '', pin = o.mainSkill || own;
    if (pin) out.main = lc(pin);
    out.pin = ch ? lc(worn(pinOf(ch))) : '';
    if (o.enemyHallowedGround) out.hallowed = true; // the tick in Configure Enemy (sim125 planned)
    if (+o.totemCount > 0) out.totemCount = +o.totemCount;
    if (+o.projOnTarget > 0) out.projOnTarget = +o.projOnTarget;
    if (+o.hitsPerSecOverride > 0) out.hitsPerSec = +o.hitsPerSecOverride;
    if (+o.enemyDistance > 0) out.distance = +o.enemyDistance;
    if (o.noUseCalls) out.noUseCalls = true; // the Reclaim Finder (sim125 call_on)
    return out;
  }




  function weaponMiss(GD, ch, sk) {
    const kinds = arr(sk.WeaponKinds).map(lc); if (!kinds.length || sk.WeaponPct == null) return '';
    const it = (ch.items || []).find(i => i && i.slot === 'MainHand'), b = it && GD.bases[lc(it.base)], off = (ch.items || []).find(i => i && i.slot === 'OffHand'), ob = off && GD.bases[lc(off.base)];
    const kind = b ? lc((GD.weapons[lc(b.Weapon)] || {}).Kind) : 'fist';
    if (!kind || kinds.includes(kind) || (kind === 'onehandmace' && kinds.includes('maceshield') && ob && ob.Class === 'Shield')) return '';
    return b ? sk.Name + ' cannot be used with ' + (b.TypeName ? 'a ' + lc(b.TypeName) : 'this weapon') : sk.Name + ' needs a weapon';
  }



  function zeroWhy(r) {
    if (!r || r.dps !== 0) return '';
    const off = (r.counted || []).find(e => e.l && e.l.Rule === 'hands_off'); if (off) return '0 because of ' + off.src + ': You deal no Damage yourself';
    const still = (r.counted || []).find(e => S5.noMovement(e.l)); if (still) return '0 because of ' + still.src + ': You have no Movement Skills';
    const main = (r.notes || []).map(n => /^(.+): only your main Skill deals Damage/.exec(n)).find(Boolean); if (main) return '0 because of ' + main[1] + ': only your main Skill deals Damage';
    return r.fired && !(r.fired.pace > 0) ? '0 because the trigger of this Skill never fires' : '';
  }









  function seatRunes(GD, ch, o) {
    if (!(+GD.apiBuild >= 132) || !ch || !ch.mainSkill) return ch;
    const on = (ch.items || []).find(i => i && PARTS.liftsRune(GD, i)), runes = (ch.items || []).filter(i => i && i.slot === 'DwarvenRune');
    if (!on || runes.length < 2 || runes.some(r => r.seat || r.socket)) return ch;
    let best = null, top = 0;
    for (const r of runes) { r.seat = on.slot; let d = 0; try { const s = sheetOf(GD, ch, ch.mainSkill, o); d = (s && s.dps) || 0; } catch (e) { /* not simmed */ } delete r.seat; if (d > top) { top = d; best = r; } }
    if (best) best.seat = on.slot;
    return ch;
  }
  function sheetOf(GD, ch, skillId, o) {
    o = o || {};
    const id = lc(skillId), sk = GD.skills[id];
    if (!sk) return { error: 'Unknown skill ' + skillId };
    if (!S5.dealsDamage(GD, id)) return { unsupported: true, skill: id, notes: [sk.Name + ' deals no damage of its own.'], reason: 'no damage of its own' };
    let c = character(GD, ch, o);
    let g = c.skills.find(s => s.id === id); if (!g) { g = { id, level: gemLevelOf(GD, ch, id), supports: [] }; c.skills.push(g); }
    if (o.gemLevel) g.level = +o.gemLevel;
    const sup = o.supportsOverride || o.supports; if (Array.isArray(sup)) g.supports = sup.map(x => lc(x).replace('@granted', '')); if (o.packed) delete g.at; // packed: a set of the search, without empty sockets
    const opts = options(GD, ch, o); if (opts.main) c.main = opts.main;
    if (o.coc === false) opts.hand = true; else if (o.cocSource) opts.triggerSource = lc(o.cocSource);
    let hero = S5.heroSheet(GD, c, opts);
    { const on = S5.lit(GD, c, hero.attributes); if (on !== c) { c = on; g = c.skills.find(s => s.id === id); hero = S5.heroSheet(GD, c, opts); } } // a fifth or sixth support short of its Attribute is dark (sim125.js lit)
    const r = S5.calcSkill(GD, c, id, Object.assign({}, opts, { hero })), miss = weaponMiss(GD, ch, sk);
    if (miss) { r.weaponMiss = miss; r.notes.push(miss + ': in the game it will not work.'); }
    { const why = zeroWhy(r); if (why) { r.zeroWhy = why; r.notes.unshift(why); } }
    return Object.assign(r, { hero, gemOwn: g.level, isAttack: sk.WeaponPct != null, weapon: S5.weaponOf(GD, c), enemy: Object.assign(S5.enemyOf(GD, opts), { level: opts.ruptureLevel || opts.rivenTier || 1 }),
      curses: curseRows(GD, ch, o, hero), laidMark: laidMark(GD, hero, o), sources: sourceRows(GD, ch, o), mana: manaUse(GD, c, hero, r, S5.paysLife(GD, hero, id, g.supports)) });
  }







  function manaUse(GD, c, hero, r, lifeBy) {
    const max = hero.mana, H = S5.vowHolds(GD, c, Math.floor(hero.life), max, hero.lines), asked = H.mana, held = Math.min(max, asked), cost = lifeBy ? 0 : r.manaCost || 0, spend = cost * (r.cycleS > 0 ? 1 / r.cycleS : 0), regenInc = (hero.lines || []).reduce((a, e) => a + (e.l.Stat === 'mana_regen_inc' && !arr(e.l.Tags).length && !arr(e.l.When).length ? (Array.isArray(e.l.V) ? (e.roll != null ? e.roll : (e.l.V[0] + e.l.V[1]) / 2) : +e.l.V || 0) : 0), 0),
      regen = max * (((GD.scaling || {}).Hero || {}).ManaRegenPct || 0) / 100 * (1 + regenInc / 100);
    return { ...(S5.holdsLife(GD, c) ? { life: { max: Math.floor(hero.life), held: Math.min(hero.life, H.life), asked: H.life } } : {}), ...(lifeBy ? { lifeBy } : {}), max, held, asked, cost, spend, regen, regenInc, lasts: spend > regen ? Math.max(0, max - held) / (spend - regen) : Infinity, sustained: regen >= spend };
  }

  const typeName = t => { t = String(t); return t === 'chaos' ? 'Entropy' : t.charAt(0).toUpperCase() + t.slice(1); };
  const TYPE_NAMES = S5.TYPES.map(typeName);

  const hitTypes = r => { const out = []; if (r && r.min) TYPE_NAMES.forEach((type, t) => { const min = r.min[t] || 0, max = r.max[t] || 0; if (min + max > 0) out.push({ type, t, min, max, avg: (min + max) / 2 }); }); return out; };







  const CLIMB133 = [4, 10, 30, 50, 70, 90], CLIMB134 = [0, 3, 5, 7, 12, 15], climb = GD => +GD.apiBuild >= 134 ? CLIMB134 : CLIMB133;


  const GEM135 = [1, 3, 5, 7, 12, 15];
  const supportSockets = (GD, ch, skill, lvl) => {
    const at = lvl || ((ch && ch.gemLevels) || {})[skill] || 1; if (+GD.apiBuild >= 135) return GEM135.filter(l => at >= l).length;
    const gem = S5.supportSockets(GD, at); if (!(GD.apiBuild >= 133) || !ch) return gem;
    const rungs = climb(GD).filter(r => (+ch.rupture || 0) >= r).length, had = ch.had133;
    return Math.max(rungs, had == null ? gem : Math.min(had, gem));
  };



  const wornIn = (ch, skill) => (((ch && ch.sockets) || []).find(s => lc(s.skill) === lc(skill)) || {}).supports || [];
  function supportChoices(GD, ch, skill, worn) {
    const any = worn === 'any', now = any ? [] : (worn || wornIn(ch, skill)).map(x => lc(x).replace('@granted', ''));
    const goes = id => any || now.includes(id) ? S5.supportCould(GD, skill, id) : S5.supportFits(GD, skill, id, now);
    return Object.values(GD.supports).filter(P => P && P.Name && goes(lc(P.Id))).sort((a, b) => a.Name.localeCompare(b.Name))
      .map(P => ({ id: lc(P.Id), name: P.Name, desc: P.Text || P.Description || '' }));
  }

  const shapesClash = (GD, a, b) => S5.shapesClash(GD, a, b);

  const frameLines = (GD, it) => S5.frameLines(GD, { base: lc(it.base), rarity: it.rarity, unique: '', runes: it.runes, itemLevel: it.level || it.itemLevel });
  const dealsDamage = (GD, id) => S5.dealsDamage(GD, typeof id === 'string' ? id : (id && id.Id));

  function listSkills(GD, ch, all) {
    const seen = new Set(), out = [], push = (id, where) => { if (!id || id === 'move' || seen.has(lc(id)) || !GD.skills[lc(id)]) return; seen.add(lc(id)); out.push({ id, where, name: GD.skills[lc(id)].Name }); };
    (ch.hotbar || []).forEach(id => push(id, 'Hotbar')); (ch.sockets || []).forEach(s => push(s.skill, 'Socketed')); (ch.gems || []).forEach(id => push(id, 'Owned gem'));
    return out;
  }





  const manaLasts = r => !(r && r.mana && r.mana.cost > 0 && !r.mana.sustained);
  function supportSearch(GD, ch, skillId, o, opt) {
    o = o || {}; opt = opt || {};
    const lvl = o.gemLevel || gemLevelOf(GD, ch, skillId), slots = S5.socketsLit(GD, ch.classId, skillId, heroOf(GD, ch, o).attributes, supportSockets(GD, ch, skillId, lvl)); // a socket short of its Attribute takes no support
    const blocked = new Set((opt.blocked || []).map(lc)), owned = PARTS.ownedSupports(ch);
    const fits = supportChoices(GD, ch, skillId, 'any').map(c => c.id);


    const attrs = heroOf(GD, ch, o).attributes, met = id => S5.supportMet(GD, id, attrs);
    const pinned = (opt.pinned || []).map(lc).filter(id => fits.includes(id)).slice(0, slots);
    const pool = fits.filter(id => !blocked.has(id) && !pinned.includes(id) && met(id) && (opt.pool !== 'owned' || owned.has(id)));
    let k = Math.max(0, Math.min(slots - pinned.length, pool.length)); const keep = opt.keep || 15, results = [], seen = new Map();
    let tried = 0;
    const evalSet = picks => {
      const key = picks.slice().sort().join('|'); if (seen.has(key)) return seen.get(key);
      const sup = pinned.concat(picks), r = sheetOf(GD, ch, skillId, Object.assign({}, o, { supportsOverride: sup, packed: true })); tried++;
      let v = -1;
      if (opt.manaOk && !manaLasts(r)) {
        job.manaDropped = (job.manaDropped || 0) + 1;

        if (picks.length === k && !(job.skipped && job.skipped.dps >= r.dps)) job.skipped = { sup, dps: r.dps };
      }
      else {
        v = r.dps;
        if (picks.length === k && (results.length < keep || v > results[results.length - 1].dps)) {
          results.push({ sup, dps: v, manaPerSec: r.mana && r.mana.cost > 0 ? r.mana.spend : null, manaGain: r.mana && r.mana.cost > 0 ? r.mana.regen : null,
            mana: sup.reduce((p, id) => p * ((GD.supports[id] || {}).ManaMultiplier || 1), 1), notOwned: sup.filter(id => !owned.has(id)), lifeBy: (r.mana && r.mana.lifeBy) || '' });
          results.sort((a, b) => b.dps - a.dps); if (results.length > keep) results.pop();
        }
      }
      seen.set(key, v); return v;
    };


    const inNow = new Set((o.supportsOverride || wornIn(ch, skillId)).map(x => lc(x).replace('@granted', '')));
    const out = sups => sups.filter(id => !S5.supportFits(GD, skillId, id, inNow.has(id) ? sups : sups.filter(x => x !== id))).length;
    const lost = sups => sups.length - S5.supportSet(GD, sups).length + out(sups), lost0 = lost(pinned), goes = picks => lost(pinned.concat(picks)) <= lost0;
    function* climb() {
      let cur = [];
      while (cur.length < k) { let best = null, bv = -Infinity; for (const p of pool) if (!cur.includes(p) && goes(cur.concat(p))) { const v = evalSet(cur.concat(p)); yield; if (v > bv) { bv = v; best = p; } } if (best == null) { k = cur.length; seen.clear(); break; } cur = cur.concat(best); }


      let cv = evalSet(cur), better = true;
      while (better) { better = false; for (let i = 0; i < cur.length; i++) for (const p of pool) if (!cur.includes(p)) { const n = cur.slice(); n[i] = p; if (!goes(n)) continue; const nv = evalSet(n); yield; if (nv > cv + Math.abs(cv) * 1e-9) { cur = n; cv = nv; better = true; } } }
    }
    const gen = climb(), guess = k * pool.length * 2;
    let more = k > 0 || pinned.length > 0;
    const job = { pool, sockets: k + pinned.length, pinned, combos: guess, exact: false, owned, results, done: !more,
      get tried() { return tried; }, get total() { return job.done ? tried : Math.max(guess, Math.ceil(tried * 1.1)); },
      step(n) { while (n-- > 0 && more) if (gen.next().done) more = false; job.done = !more; return job; } };
    if (!k && pinned.length) { evalSet([]); more = false; job.done = true; }
    return job;
  }


  function statWeights(GD, ch, skillId, o, baseRes) {
    const base = baseRes && baseRes.dps; if (!(base > 0)) return [];
    const top = hitTypes(baseRes).sort((a, b) => b.avg - a.avg)[0] || { type: 'Physical', t: 0 }, main = top.type, t = S5.TYPES[top.t];
    const cast = !baseRes.isAttack;
    const tests = [
      ['+1 to level of this gem', { Stat: 'gem_level', V: 1 }],
      ['+20% increased Damage', { Stat: 'damage_inc', V: 20 }],
      ['+20% increased ' + main + ' Damage', { Stat: 'damage_inc', V: 20, Types: [t] }],
      ['10% more Damage', { Stat: 'damage_more', V: 10 }],
      ['+10% increased ' + (cast ? 'Cast' : 'Attack') + ' Speed', { Stat: 'speed', V: 10 }],
      ['+30% increased Critical Strike Chance', { Stat: 'crit_chance_inc', V: 30 }],
      ['+30% to Critical Strike Multiplier', { Stat: 'crit_multi', V: 30 }],
      ['10% ' + main + ' Penetration', { Stat: 'penetration', V: 10, Types: [t] }],
      ['+50 Intelligence', { Stat: 'attribute', Of: 'intelligence', V: 50 }],
    ];
    return tests.map(([label, line]) => {
      const r = sheetOf(GD, ch, skillId, Object.assign({}, o, { extra: (o.extra || []).concat([Object.assign({ src: 'What-if' }, line)]) }));
      return { label, dps: r.dps, gain: r.dps / base - 1 };
    }).sort((a, b) => b.gain - a.gain);
  }

  function weaponOf(GD, item, level) {
    return S5.weaponOf(GD, character(GD, { classId: '', level: level || 1, items: item ? [Object.assign({}, item, { slot: 'MainHand' })] : [] }));
  }


  function defencesOf(GD, item) {
    const it = item && character(GD, { classId: '', level: 1, items: [item] }).items[0];
    return it ? S5.itemDefences(GD, it) : null;
  }


  const heroOf = (GD, ch, o) => S5.heroSheet(GD, character(GD, ch, o), options(GD, ch, o));


  const lifeHeld = (GD, ch, o, life) => { if (!ch || !S5.holdsLife(GD, ch)) return 0; const c = character(GD, ch, o); return Math.min(life, S5.vowHolds(GD, c, life, 0).life); };

  const manaHeld = (GD, ch, o, mana) => ch ? Math.min(mana, S5.vowHolds(GD, character(GD, ch, o), 0, mana).mana) : 0;
  const linesOf = (GD, ch, o) => { const c = character(GD, ch, o); return c ? S5.collectLines(GD, c) : []; };




  const pinOf = ch => !ch ? '' : ch.pinned !== undefined ? ch.pinned || '' : ch.plan ? '' : ch.mainSkill || '';



  const holdsUse = (GD, c, id) => c.skills.filter(s => s.id === id || String(s.link || '').split(',').map(x => x.trim()).includes(id)).some(g => (g.supports || []).some(s => lc(((S5.triggerRule((GD.supports || {})[s]) || {}).Args || {}).event) === 'use')); // Oathcall: uses of a body set off nothing
  function triggersFor(GD, ch, skillId) {
    if (skillId && S5.lasting(GD, lc(skillId))) return [];
    const c = character(GD, ch, {}), bodies = +GD.apiBuild >= 132 && !holdsUse(GD, c, lc(skillId)), mine = (c.skills.find(s => s.id === lc(skillId)) || {}).supports || [];
    const by = s => { const t = S5.triggerOf(GD, c, lc(skillId), { triggerSource: s.id, main: lc(skillId) }); return t ? { support: t.support, event: t.event, own: mine.includes(t.support), held: mine.includes(t.support) || s.supports.includes(t.support) } : {}; };
    return c.skills.filter(s => s.id !== lc(skillId) && GD.skills[s.id] && S5.dealsDamage(GD, s.id) && (bodies || !S5.lasting(GD, s.id) && !s.supports.some(x => x === 'totem_support' || x === 'trap_support')))
      .map(s => Object.assign({ id: s.id, name: GD.skills[s.id].Name, spell: !arr(GD.skills[s.id].Tags).includes('Attack') }, by(s)));
  }









  function dragonShape(GD) {
    const D = GD && GD.dragon; if (!D || !(GD.era >= 125) || D.raw) return;
    const raw = D.classes || {}, classes = {}, classAspects = {}, aspects = {};




    let crownCost = 3, version = 125; const crownSlots = {};
    for (const [c, d] of Object.entries(raw)) {
      const into = classes[c] = {}; classAspects[c] = {}; version = d.TreeVersion || version;
      if (!(+GD.apiBuild >= 131)) for (const k of ['War', 'Ward']) if (d.CrownSlots && d.CrownSlots[k] != null) crownSlots[k + 'Crown'] = +d.CrownSlots[k];
      for (const n of arr(d.Nodes)) { into[n.Id] = Object.assign({}, n, { Cost: n.Cost || (n.Kind === 'Core' ? 0 : 1) }); if (n.Kind === 'WarCrown' && n.Cost) crownCost = n.Cost; }
      for (const [aid, a] of Object.entries(d.Aspects || {})) { classAspects[c][aid] = { Mods: a.Mods || [], Text: a.Text || '' }; if (!aspects[aid]) aspects[aid] = { Name: aid, Mods: a.Mods || [], Text: a.Text || '', Color: '' }; }
    }
    GD.dragon = { raw, classes, classAspects, aspects, moved: {}, rules: {}, classAspect: {}, ascend: { enabled: false, classes: [] },
      tree: { asc2: true, d119: true, d121: true, version, crownKinds: ['WarCrown', 'WardCrown'], freeKinds: [], heartCrowns: 1, crownCost, crownSlots, milestones: [], hatch: 0, maxCrowns: 2,
        ruptures: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 140, 160, 180, 200], rivenRuptures: [25, 50, 75, 100] } };
  }





  function awakeNodes(GD, ch) {
    const all = ch.dragonNodes || [], R = (GD.dragon || {}).tree || {}; if (ch.rivenBest == null || !ch.dragonWorn || ch.dragonExtra != null || !(+GD.apiBuild >= 131) || !R.crownKinds) return all;
    const T = (GD.dragon.classes || {})[PARTS.dragonClass(GD, ch)] || {}, ids = PARTS.dragonIds(GD, ch), crownsOf = l => l.filter(id => T[id] && R.crownKinds.includes(T[id].Kind)), crowns = crownsOf(ids); if (!crowns.length) return all;
    const free = 1 + (freeCrowns(GD, ch) ? R.heartCrowns || 1 : 0), usedBy = l => { const c = crownsOf(l); return l.reduce((n, id) => n + (c.includes(id) || !T[id] ? 0 : +T[id].Cost || 0), 0) + Math.max(0, c.length - free) * R.crownCost; };
    const rl = +ch.rupture || 0, D = PARTS.dragonSteps(R, ch), held = D.ruptures.filter(l => rl >= l).length + D.rivenRuptures.filter(t => ch.rivenBest >= t).length + (rl >= 80 ? 1 : 0); // + 1: the Seal of 80 (planner.js dSeal80)
    if (usedBy(PARTS.dragonIds(GD, Object.assign({}, ch, { dragonNodes: ch.dragonWorn }))) <= held) return all;
    const short = Math.ceil(Math.max(0, usedBy(ids) - held) / R.crownCost), asleep = short > 0 ? new Set(crowns.slice(-Math.min(short, Math.max(1, crowns.length - 1)))) : null;
    return asleep ? ids.filter(id => !asleep.has(id)) : all;
  }
  const lineageCost = () => 0; // no Lineage since Patch 125 (buildparts.js dragonClass); treeopt.js still asks, for the build 124 sim

  const freeCrowns = (GD, ch) => ((ch && ch.items) || []).some(it => { const u = it && it.unique && GD.uniques[lc(it.unique)]; return !!u && arr(u.Mods).some(x => ((x && x.Line) || x || {}).Rule === 'free_crown'); });




  const growthAt = (GD, sk, level) => { const c = sk && ((GD.gemGrowth || {}).Curves || {})[sk.Curve] || []; return c[Math.min(+level || 1, c.length) - 1] || 1; };

  const addedShare = (GD, id) => { const k = GD.skills[lc(id)]; return k && k.AddedPct != null ? k.AddedPct / 100 : 1; };

  const readLine = l => S5.COUNTED.has(l.Stat) || S5.NOT_DAMAGE.has(l.Stat) || l.Stat === 'attribute' || ruleRead(l);
  const damageLine = l => S5.COUNTED.has(l.Stat) || ruleRead(l);
  const ruleRead = l => S5.noAilments(l) || (!!l && l.Rule === 'unused_jumps');









  const walkRules = (x, out) => { if (!x || typeof x !== 'object') return out; if (Array.isArray(x)) { for (const y of x) walkRules(y, out); return out; } if (x.Rule === 'counts_as' || x.Rule === 'grants_support') out.push(x); for (const k in x) { const y = x[k]; if (y && typeof y === 'object') walkRules(y, out); } return out; };
  const RULES_IN = new WeakMap();
  const rulesIn = (GD, gear) => { let m = RULES_IN.get(GD); if (!m) RULES_IN.set(GD, m = {}); const k = gear ? 'gear' : 'tree'; return m[k] || (m[k] = walkRules([GD.nodes, GD.oaths, GD.masteries, GD.dragon].concat(gear ? [GD.uniques, GD.affixes, GD.runes, GD.runewords, GD.runewordFrame] : []), [])); };
  const SUPPORT_TAG = { totem_support: 'totem', trap_support: 'trap', skyfall: 'skyfall', bombard: 'bomb' }; // sim125 tagsOf

  function tagScope(GD, ch, o, scope, extra) {
    const c = character(GD, ch, o), alive = new Set(S5.TYPES), AS = S5.COUNTS_AS;
    for (const s of c.skills) for (const t of S5.tagsOf(GD, s.id, s.supports)) alive.add(t);
    for (const id of extra || []) if (GD.skills[lc(id)]) for (const t of S5.tagsOf(GD, lc(id), [])) alive.add(t);
    const rules = rulesIn(GD, scope === 'gear').concat(S5.collectLines(GD, c).map(e => e.l).filter(l => l && (l.Rule === 'counts_as' || l.Rule === 'grants_support')));
    for (const l of rules) {
      const A = l.Args || {};
      if (l.Rule === 'grants_support') { const P = Object.values(GD.supports || {}).find(p => lc(p.Name) === lc(A.support)), t = P && SUPPORT_TAG[lc(P.Id)]; if (t) alive.add(t); continue; }
      const a = AS[lc(A.a)], b = lc(A.b) === 'minions' ? 'minion' : AS[lc(A.b)];
      if (a && (!b || alive.has(b))) alive.add(a); // with b unknown (a Damage type): kept
    }
    const dead = l => { l = (l && l.Line) || l; if (!l || !l.Stat || l.Rule) return false; const ts = arr(l.Tags); for (const t of ts) if (!alive.has(lc(t))) return true; return false; };
    const deadMods = mods => { mods = arr(mods); return mods.length > 0 && mods.every(dead); };
    return { alive, dead, deadMods };
  }


  function ready(GD) { dragonShape(GD); return GD; }

  const api = { pinOf, curseRoom, manaLasts, curseStands, seatRunes, lifeHeld, manaHeld, secondAspect: S5.secondAspect, supportWhy: S5.supportWhy, redShare: S5.redShare, redLine: S5.redLine, itemBase: S5.itemBase, markLine: S5.markLine, redLevels: S5.redLevels, inlayShown: S5.inlayShown, rolledAffix: S5.rolledAffix, redRollOf: S5.redRollOf, wholeRoll: S5.wholeRoll, TYPE_NAMES, typeName, hitTypes, ready, character, options, gemLevelOf, sheetOf, heroOf, linesOf, lineAt, sourceRows, curseRows, keepsFlasks, woeLimit, weaponOf, defencesOf, supportSockets, supportChoices, shapesClash, frameLines, dealsDamage, listSkills, supportSearch, statWeights, triggersFor, lineageCost, freeCrowns, awakeNodes, tagScope, growthAt, addedShare, readLine, damageLine };
  root.BOBuild125 = api;
  if (node) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

;





















































(function (root) {
  'use strict';

  const lc = s => String(s == null ? '' : s).toLowerCase();














  const DMG_KINDS = [['physical', 'Physical'], ['fire', 'Fire'], ['cold', 'Cold'], ['lightning', 'Lightning'], ['holy', 'Holy'], ['poison', 'Poison'], ['bleed', 'Bleed'], ['ignite', 'Ignite'],
    ['dot', 'Damage over time'], ['entropy', 'Entropy'], ['crit', 'Crit'], ['trap', 'Trap'], ['totem', 'Totem'], ['minion', 'Minion']];
  const KIND_AIL_EL = { bleed: 'physical', ignite: 'fire', poison: 'poison' };




  const KIND_NONE = new Set(['resist', 'max_resist', 'damage_taken', 'taken_as', 'taken_over_time', 'recoup', 'armour_vs_elements', 'enemy_deals_less', 'reservation', 'never_crit', 'give_up']);
  const KIND_WHEN125 = { enemy_bleeding: ['bleed', 'dot'], enemy_poisoned: ['poison', 'dot'], enemy_burning: ['ignite', 'dot', 'fire'], enemy_shocked: ['lightning'], enemy_chilled: ['cold'], enemy_brittle: ['cold'] };
  const KIND_DOTS = ['dot', 'bleed', 'ignite', 'poison'];
  const MINION125 = /minion|skelet|zombie|golem|holy[_ ]elemental|risen|husk/;
  const list125 = x => (Array.isArray(x) ? x : x == null ? [] : [x]).map(lc);
  function kindGroups(m) {
    if (!m || !(m.Rule || m.Stat)) return [];
    const stat = lc(m.Rule || m.Stat), out = [], A = m.Args || {}; if (KIND_NONE.has(stat)) return out;
    const tags = list125(m.Tags), of = list125(m.Of).concat(list125(A.of)).join(' '), per = list125(m.Per).join(' '), argTags = lc(A.tags);
    const el = new Set(), ail = new Set();
    const type = t => { if (t === 'elemental') ['fire', 'cold', 'lightning'].forEach(x => el.add(x)); else if (t === 'chaos') out.push(['entropy']); else if (/^(physical|fire|cold|lightning|poison|holy)$/.test(t)) el.add(t); };
    if (m.To != null) list125(m.To).forEach(type); else list125(m.Types).forEach(type);
    list125(A.type).forEach(type); if (A.tags) argTags.split(/[^a-z]+/).forEach(type);
    if (tags.includes('holy')) el.add('holy');
    for (const k of ['bleed', 'ignite', 'poison']) if (of.includes(k)) ail.add(k);
    if (/shock/.test(of)) el.add('lightning');
    if (/chill|freeze|brittle/.test(of)) el.add('cold');
    if (/elemental_status/.test(of)) type('elemental');
    if (ail.size) { for (const k of ail) el.delete(KIND_AIL_EL[k]); out.push([...ail, 'dot']); }
    else if (/all_dot/.test(of) || /^ailment_(multi|faster|damage_inc)$/.test(stat) && !of) out.push(KIND_DOTS.slice());
    if (stat === 'extra_ignite') out.push(['ignite', 'dot']);
    if (el.size) out.push(el.has('poison') ? [...el, 'dot'] : [...el]);
    for (const w of list125(m.When)) if (KIND_WHEN125[w]) out.push(KIND_WHEN125[w].slice());
    if (/^entropy/.test(stat) || /entropy/.test(of)) out.push(['entropy']);
    if (/^crit_|^sure_crit$/.test(stat) || lc(A.event) === 'crit') out.push(['crit']);

    const who = [tags.join(' '), of, per, /spell|attack/.test(argTags) ? '' : argTags, lc(A.bodies), lc(A.b), lc(A.helper), lc(A.who), /^minion_/.test(stat) || lc(A.event) === 'minion death' ? 'minion' : ''].join(' ');
    const body = []; if (/trap/.test(who)) body.push('trap'); if (/totem|ballista/.test(who)) body.push('totem'); if (MINION125.test(who)) body.push('minion');
    if (body.length) out.push(body);
    return out;
  }

  const givesUpAilments = m => !!m && m.Rule === 'give_up' && lc((m.Args || {}).what) === 'ailments';

  function kindFilter(on) {
    if (!on || !DMG_KINDS.some(([k]) => on[k])) return null;
    const ok = m => kindGroups(m).every(g => g.some(k => on[k]));
    ok.never = m => givesUpAilments(m) && KIND_DOTS.some(k => on[k]);
    return ok;
  }




  function kindsWith(on, parts) {
    if (!on || !DMG_KINDS.some(([k]) => on[k]) || !parts) return on;
    const T = ['physical', 'fire', 'cold', 'lightning', 'poison'], moved = t => parts.changedMax[t] - parts.addedMax[t];
    if (!T.some((k, t) => on[k] && moved(t) > 1e-9)) return on;
    const out = Object.assign({}, on); T.forEach((k, t) => { if (moved(t) < -1e-9) out[k] = true; });
    return out;
  }
  const SINGLE = ['Helm', 'Chest', 'Gloves', 'Boots', 'Amulet', 'Ring1', 'Ring2', 'Belt', 'DwarvenRune'];


  const realSlot = key => /^DwarvenRune\d+$/.test(key) ? 'DwarvenRune' : /^Idol\d+$/.test(key) ? 'Idol' : key;
  const nthOf = key => /^DwarvenRune\d+$/.test(key) ? key.slice(11) - 1 : /^Idol\d+$/.test(key) ? +key.slice(4) : 0;
  const baseSlot = key => /^Ring\d$/.test(key) ? 'Ring' : realSlot(key);

  const GRID_N = 5;
  const inGrid = (x, y) => x >= 0 && y >= 0 && x < GRID_N && y < GRID_N && !((x === 0 || x === GRID_N - 1) && (y === 0 || y === GRID_N - 1));
  const GRID_CELLS = []; for (let y = 0; y < GRID_N; y++) for (let x = 0; x < GRID_N; x++) if (inGrid(x, y)) GRID_CELLS.push([x, y]);


  function firstLayout(sizes) {
    const order = sizes.map((s, i) => ({ i, w: s[0], h: s[1] })).sort((a, b) => b.w * b.h - a.w * a.h || b.w - a.w || b.h - a.h);
    let area = 0; for (const o of order) area += o.w * o.h;
    if (area > GRID_CELLS.length) return null;
    const need = []; let a2 = 0; for (let k = order.length - 1; k >= 0; k--) { a2 += order[k].w * order[k].h; need[k] = a2; }
    const used = new Set(), at = new Array(sizes.length); let steps = 0, found = null;
    const go = (k, from) => {
      if (found || steps > 200000) return;
      if (k === order.length) { found = at.slice(); return; }
      if (GRID_CELLS.length - used.size < need[k]) return;
      steps++;
      const { i, w, h } = order[k], same = k > 0 && order[k - 1].w === w && order[k - 1].h === h;
      for (let c = same ? from : 0; c < GRID_CELLS.length && !found; c++) {
        const [x, y] = GRID_CELLS[c], cells = [];
        for (let dy = 0; dy < h; dy++) for (let dx = 0; dx < w; dx++) cells.push([x + dx, y + dy]);
        if (!cells.every(([cx, cy]) => inGrid(cx, cy) && !used.has(cx + ',' + cy))) continue;
        cells.forEach(([cx, cy]) => used.add(cx + ',' + cy)); at[i] = [x, y];
        go(k + 1, c + 1);
        cells.forEach(([cx, cy]) => used.delete(cx + ',' + cy));
      }
    };
    go(0, 0);
    return found;
  }

  const ATTRS = ['Str', 'Dex', 'Int'], PARTS = () => root.BOBuildParts || require('./buildparts.js'), SHEET = () => root.BOSim125 || require('./sim125.js');














  const NEW_NEED = { Tome: 'Int', Wand: 'Int', Staff: 'Int', Quiver: 'Dex' };
  function itemNeeds(GD, it, classId) {
    const b = it && GD.bases[lc(it.base)], old = b ? oldNeeds(GD, it, classId, b) : null, c = GD.classes && GD.classes[lc(classId)];
    if (!b || !it.needs131 || !(+GD.apiBuild >= 131) || !c) return old;
    const a = b.Class === 'Shield' ? ATTRS.find(x => b['Req' + x]) || (b.Armour ? 'Str' : b.Evasion ? 'Dex' : 'Int') : NEW_NEED[b.Class];
    if (!a || !(c[a + 'PerLevel'] < 1.5)) return old;
    const G = (GD.scaling || {}).Gem || {}, lvl = Math.max(+(it.level || it.itemLevel) || 1, b.Level || 1);
    const n = Math.max(14, Math.round((G.ReqBase || 0) + (G.ReqPerCharLevel || 0) * (lvl - (G.ReqLevelOffset || 0)))), q = old || { Str: 0, Dex: 0, Int: 0 };
    return Object.assign({}, q, { [a]: Math.max(q[a], n) });
  }
  function oldNeeds(GD, it, classId, b) {
    if (!(b.ReqStr || b.ReqDex || b.ReqInt)) return null;
    const G = (GD.scaling || {}).Gem || {}, c = GD.classes && GD.classes[lc(classId)];
    const r = ATTRS.map(a => b['Req' + a] || 0), sum = r[0] + r[1] + r[2], lvl = b.Level || 1, il = Math.max(1, +(it.level || it.itemLevel) || lvl);
    const curve = l => { const v = (G.ReqBase || 0) + (G.ReqPerCharLevel || 0) * (l - (G.ReqLevelOffset || 0)); return v < (G.ReqMinimum || 0) ? 0 : v; };
    const out = v => ({ Str: v[0], Dex: v[1], Int: v[2] });
    let q = r;
    if (c) {
      const wields = (c.WeaponClasses || []).includes(b.Class);
      if (!wields && b.Weapon && (b.Slot === 'MainHand' || (b.Slot === 'OffHand' && b.AttacksPerSecond > 0))) {
        const v = curve(Math.max(il, lvl)) * 0.75;
        return out(r.map(x => x ? Math.round(Math.max(x, x * v / sum)) : 0));
      }
      if (wields && b.Slot === 'MainHand') {
        const main = c.Dex > c.Str && c.Dex >= c.Int ? 1 : c.Int > c.Str ? 2 : 0;
        q = [0, 0, 0]; r.forEach((x, i) => { q[i === main || c[ATTRS[i] + 'PerLevel'] >= 2 ? i : main] += x; });
      }
    }
    const lift = Math.max(0, curve(il) - curve(lvl)) * 0.15;
    return out(q.map(x => x + Math.round(x * lift / sum)));
  }

  function attrShort(GD, it, attr, classId) {
    const n = itemNeeds(GD, it, classId); if (n) for (const a of ATTRS) if (n[a] > ((attr || {})[a] || 0)) return { attr: a, need: n[a], have: (attr || {})[a] || 0 };
    return null;
  }


  function attrsWithout(GD, ch, lines, key) {
    const at = SHEET().attributes(GD, ch, (lines || []).filter(e => /^attribute(_inc)?$/.test(e.l.Stat) && e.key !== key), { tags: new Set(), wield: new Set(), when: new Set() });
    return { Str: at.str, Dex: at.dex, Int: at.int };
  }


  const attrLines = r => (r && r.hero && r.hero.lines) || null;



  const sourceKey = it => 'item:' + it.slot;
  function wearShort(GD, ch, lines, it) { return itemNeeds(GD, it, ch.classId) ? attrShort(GD, it, attrsWithout(GD, ch, lines, sourceKey(it)), ch.classId) : null; }




  function wearBlocked(GD, ch, lines, items, held) {
    const need = (items || []).filter(it => it && !(held && held.has(it)) && itemNeeds(GD, it, ch.classId)); if (!need.length) return need;
    const at = (lines || []).filter(e => /^attribute(_inc)?$/.test(e.l.Stat));
    for (let left = need; ;) {
      const off = new Set(left.map(sourceKey)), have = attrsWithout(GD, ch, at.filter(e => !off.has(e.key)), null);
      const next = left.filter(it => attrShort(GD, it, have, ch.classId)); if (!next.length || next.length === left.length) return next;
      left = next;
    }
  }





  function evalSet(S, GD, ctx, items, chk, held) {
    const rs = [];
    const d = ctx.goals.map((g, i) => {
      if (ctx.one ? i > 0 : !g.on) { rs.push(null); return 0; }
      const r = S.sheetOf(GD, Object.assign({}, ctx.ch, { items }), g.id, g.opt);
      rs.push(r);
      return r && !r.error && !r.unsupported && isFinite(r.dps) && r.dps > 0 ? r.dps : 0;
    });
    const rr = ctx.one ? rs[0] : rs.find(r => r);
    const ls = ctx.req ? attrLines(rr) : null;
    return { d, short: !!(ls && chk && (chk.some(i => wearShort(GD, ctx.ch, ls, items[i])) || (held && wearBlocked(GD, ctx.ch, ls, items, new Set(held.map(i => items[i]))).length))) };
  }
  const LIMIT = 3;      // prefixes and suffixes on a rare
  const VOW_MAX = 99;   // the game sets no most (planner.js VOW_MAX, Patch 132; was 11): only keeps a typed number sane
  const VOW_EMPTY = 3;  // Vows tried when no limit is set (owner, 23 Nov 2026: "empty box be 3")
  const MIN_GAIN = 1e-6;
  const PASSES = 4;
  const LISTED = 20;    // affixes that go on to the later steps of the greedy fill (Inlays: 4 for each one asked for, one kind can stand there as several)




  function* optimize(GD, S, ch, skill, simOpt, cfg) {
    const t0 = Date.now(), r = yield* search(GD, S, ch, skill, simOpt, cfg);
    if (!r || !r.blocked || !r.blocked.length) return r;
    const all = +(cfg || {}).seconds || 0, again = yield* search(GD, S, ch, skill, simOpt, Object.assign({}, cfg, { inOrder: true }, all > 0 ? { seconds: Math.max(all / 4, all - (Date.now() - t0) / 1000) } : null));
    if (again && !again.error) { again.ms = Date.now() - t0; again.calcs += r.calcs; again.pooled += r.pooled; }
    return again;
  }
  function* search(GD, S, ch, skill, simOpt, cfg) {
    cfg = cfg || {};
    const t0 = Date.now();
    const ilvl = Math.max(1, Math.min(100, +cfg.ilvl || 84));



    const deadline = cfg.noLimit ? Infinity : t0 + (cfg.seconds > 0 ? cfg.seconds : 80) * 1000;
    const lvOk = lv => cfg.ignoreLevel || !lv || lv <= (ch.level || 1);
    const useRunes = cfg.runes !== false, useLimited = cfg.limited !== false;



    const basicOnly = !!cfg.basicOnly, noCore = !!cfg.noCore || basicOnly;

    const ctBan = b => !!b && ((noCore && (b.Tags || []).includes('CoreTouched')) || (basicOnly && (b.Tags || []).some(t => t === 'Ashen' || t === 'GnomeMade')));




    const blk = new Set((Array.isArray(cfg.block) ? cfg.block : []).map(lc));
    const blkU = id => { if (!blk.size) return false; const u = GD.uniques[lc(id)]; return blk.has('u:' + lc(id)) || (!!u && blk.has('n:' + lc(u.Name))); }, blkW = w => blk.size > 0 && !!w && blk.has('w:' + lc(w.Id));
    const blkB = b => blk.size > 0 && !!b && blk.has('b:' + lc(b.Id));
    const baseBan = b => ctBan(b) || blkB(b);
    const wordOfRunes = it => !it || (it.rarity || 'Normal') !== 'Normal' || !(it.runes || []).length ? null : (GD.runewords || []).find(w => w.Runes.length === it.runes.length && w.Runes.every((r, i) => lc(r) === lc(it.runes[i]))) || null;
    const blockedIt = it => !!it && blk.size > 0 && (it.rarity === 'Unique' ? blkU(it.unique) : blkB(GD.bases[lc(it.base)]) || blkW(wordOfRunes(it)));
    const coreBan = it => !!it && (ctBan(GD.bases[lc(it.base)]) || blockedIt(it));
    const isAshen = b => !!b && (b.Tags || []).includes('Ashen');

    const kindOf = b => b.TypeName || b.Class || b.Slot;
    const markTwins = own => !own ? [] : Object.values(GD.bases).filter(b => b !== own && (b.Tags || []).includes('CoreTouched') && b.Slot === own.Slot && kindOf(b) === kindOf(own) && !baseBan(b));
    const markOk = !noCore && !(+cfg.runeTier > 0 && +cfg.runeTier < 5);

    const lim = (v, max) => v == null || v === '' || !isFinite(+v) ? max : Math.max(0, Math.min(max, Math.round(+v)));
    const vowMax = cfg.maxVows == null || cfg.maxVows === '' || !isFinite(+cfg.maxVows) ? VOW_EMPTY : lim(cfg.maxVows, VOW_MAX);
    const useVows = cfg.vows !== false && vowMax > 0;



    const rivenMax = lim(cfg.maxRiven, 999);

    const frac = (v, d) => v == null || v === '' || !isFinite(+v) ? d : Math.max(0, Math.min(1, +v));
    const lineRoll = frac(cfg.lineRoll, 1), uRoll = frac(cfg.uniqueRoll, 1), forged = !!cfg.forged;
    const topMax = lim(cfg.topLines, 99), lineMax = lim(cfg.rareLines, LIMIT * 2), runeTierMax = lim(cfg.runeTier, 99);
    const uPool = ['regular', 'common'].includes(cfg.uniquePool) ? cfg.uniquePool : 'all';
    const newQuality = Math.max(0, Math.min(999, Math.round(+cfg.quality) || 0)), newGrade = Math.max(0, Math.min(100, Math.round(+cfg.grade) || 0));
    const COMMON_DROP = 10; // DropWeight from which a unique counts as a common drop (the rarer ones are 1, 4 and 6)
    const runeTier = id => (GD.runes[lc(id)] || {}).Tier || 1;
    const chaseRed = u => !!(u.Primal || u.DwarvenSockets || u.Chase || u.Core || u.Limited || (GD.bases[lc(u.BaseId)] || {}).Slot === 'DwarvenRune');


    const GR = root.BOGrail && root.BOGrail.dropsKnown ? root.BOGrail : (() => { try { return typeof require === 'function' ? require('./grail.js') : null; } catch (e) { return null; } })();
    const drops = u => GR && GR.dropsKnown ? GR.dropsKnown(GD, u) : u.DropWeight > 0 || !!u.Signature;
    const uniqueOk = u => uPool === 'all' ? useLimited || !u.Limited
      : (useLimited && u.Limited) || !chaseRed(u) && drops(u) && !((u.Level || 0) > ilvl) && (uPool !== 'common' || u.DropWeight >= COMMON_DROP);

    const rollAt = (lo, hi, roll) => {
      if (hi == null) return 0; if (lo == null) lo = hi;
      const x = lo + (hi - lo) * roll;
      return Number.isInteger(lo) && Number.isInteger(hi) ? Math.round(x) : Math.round(x * 100) / 100;
    };
    const dwTier = +cfg.dwarvenTier > 0 ? Math.min(5, Math.round(+cfg.dwarvenTier)) : 0;
    const seatTier = dwTier || (+cfg.seatRuneTier > 0 ? Math.min(5, Math.round(+cfg.seatRuneTier)) : 0);
    const dwTierOf = tier => af => { const n = (af.Tiers || []).length; return !n ? -1 : Math.min(n - 1, (/_Might$/.test(af.Group) ? tier : 5) - 1); };
    const gearLevel = { lineRoll, topLines: topMax, rareLines: lineMax, runeTier: runeTierMax, uniquePool: uPool, uniqueRoll: uRoll, forged, quality: newQuality, grade: newGrade, oathsworn: !!cfg.oathsworn };
    const TOP = new WeakSet(); // rare lines / Vows on the best tier for the item level (cfg.topLines counts them)
    const isRiven = id => (GD.affixes[lc(id)] || {}).Kind === 'Riven';
    const rivenOn = list => (list || []).filter(a => !a.id.startsWith('unique:') && isRiven(a.id)).length;
    let collect = null; // Sim by Slot: every candidate tried (see cfg.onlySlot below)
    let calcs = 0, lastYield = 0, curPhase = 'Starting', curP = 0, rush = false;
    const late = () => Date.now() > deadline;
    const prog = () => ({ phase: curPhase, p: curP });
    const due = () => calcs - lastYield >= 12 && (lastYield = calcs, true);


    const multi = Array.isArray(skill);
    let goals = (multi ? skill : [{ id: skill, w: 1 }]).filter(x => x && x.id && x.w > 0).map(x => ({ id: x.id, w: +x.w, withMain: !!x.withMain, opt: x.opt || simOpt }));
    const mainSkill = (goals[0] || {}).id;
    const dpsOf = (gl, items) => {
      calcs++;
      const r = gl.r = S.sheetOf(GD, Object.assign({}, ch, { items }), gl.id, gl.opt);
      return r && !r.error && !r.unsupported && isFinite(r.dps) && r.dps > 0 ? r.dps : 0;
    };
    for (const gl of goals) gl.base = dpsOf(gl, ch.items || []);
    const dropped = goals.filter(gl => !(gl.base > 0) && gl.id !== mainSkill).map(gl => gl.id);
    goals = goals.filter(gl => gl.base > 0 || gl.id === mainSkill);




    const mixOf = d => {
      const m = goals.findIndex(g => !g.withMain && g.base > 0);
      let ws = 0, v = 0, na = 0, nb = 0;
      goals.forEach((g, i) => {
        if (!(g.base > 0)) return;
        const x = d[i];
        if (i === m || (g.withMain && m >= 0)) { na += g.base; nb += x; return; }
        ws += g.w; v += g.w * x / g.base;
      });
      if (m >= 0) { ws += goals[m].w; v += goals[m].w * nb / na; }
      return ws ? v / ws : 0;
    };









    const checkReq = !cfg.ignoreAttr && !cfg.reds;
    const lines0 = attrLines(goals[0] && goals[0].r), attr0 = goals[0] && goals[0].r && goals[0].r.hero && goals[0].r.hero.attributes;
    const missed0 = new Set(checkReq && lines0 ? (ch.items || []).filter(it => wearShort(GD, ch, lines0, it)) : []);




    const others0 = cfg.onlySlot || cfg.onlyItem ? new Set(ch.items || []) : null;

    const held0 = new Set([...missed0, ...(others0 || []), ...(checkReq && lines0 ? wearBlocked(GD, ch, lines0, ch.items, missed0) : [])]);
    const reqOk = (items, r) => !checkReq || !attrLines(r) || (items.every(it => missed0.has(it) || (others0 && others0.has(it)) || !wearShort(GD, ch, attrLines(r), it)) && !(cfg.inOrder && wearBlocked(GD, ch, attrLines(r), items, held0).length));

    let pre; // a set's DPS value a pool worker gave (see want below), handed to the next dpsV call
    const dpsV = items => {
      if (pre !== undefined) { const d = pre; pre = undefined; return d; }
      if (!multi || goals.length === 1) { const d = dpsOf(goals[0], items); return d > 0 && reqOk(items, goals[0].r) ? d : 0; }
      const d = goals.map(gl => gl.base > 0 ? dpsOf(gl, items) : 0);
      if (!reqOk(items, (goals.find(gl => gl.base > 0) || {}).r)) return 0;
      return mixOf(d);
    };

    const defW = typeof cfg.defence === 'function' ? Math.max(0, Math.min(1, +cfg.defWeight || 0)) : 0;
    const wantRes = typeof cfg.defence === 'function' && !!cfg.maxRes, resTarget = Math.max(1, +cfg.resTarget || 75);
    const scored = defW > 0 || wantRes;
    const def0 = scored ? cfg.defence(ch.items || []) : null, dps0 = scored ? dpsV(ch.items || []) : 0;
    const Vnow = !scored ? dpsV : items => {
      const d = dpsV(items); if (!(d > 0) || !(dps0 > 0)) return 0;
      const D = cfg.defence(items);
      let s = defW > 0 ? Math.pow(d / dps0, 1 - defW) * Math.pow(Math.max(1, D.ehp) / Math.max(1, def0.ehp), defW) : d / dps0;
      if (wantRes) s /= 1 + 4 * Math.max(0, D.miss) / resTarget;
      return s;
    };






    const wornObj = new Set(ch.items || []), valueOf = new Map();
    const setKey = items => {
      let str = JSON.stringify(items) + '|'; for (const i of items) str += wornObj.has(i) ? '1' : '0';
      let h1 = 0xdeadbeef, h2 = 0x41c6ce57;
      for (let i = 0, c; i < str.length; i++) { c = str.charCodeAt(i); h1 = Math.imul(h1 ^ c, 2654435761); h2 = Math.imul(h2 ^ c, 1597334677); }
      h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
      h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
      return 4294967296 * (2097151 & h2) + (h1 >>> 0);
    };
    const V = items => {
      const k = setKey(items); let v = valueOf.get(k);
      if (v === undefined) { pre = preGot.get(k); if (pre !== undefined) preGot.delete(k); v = Vnow(items); pre = undefined; valueOf.set(k, v); }
      return v;
    };








    const preGot = new Map(), one = !multi || goals.length === 1;
    const poolOn = !!cfg.pool && goals.length > 0;
    const poolCtx = poolOn ? { kind: 'gear', ch, goals: goals.map(g => ({ id: g.id, opt: g.opt, on: g.base > 0 })), one, req: checkReq } : null;
    const simsPer = one ? 1 : goals.filter(g => g.base > 0).length;
    let pooled = 0;
    const fromPool = (items, a) => {
      const ok = !a.short;
      if (one) return a.d[0] > 0 && ok ? a.d[0] : 0;
      return ok ? mixOf(a.d) : 0;
    };
    function* want(sets) {
      if (!poolOn) return;
      const need = [], keys = [], seen = new Set();
      for (const its of sets) { const k = setKey(its); if (valueOf.has(k) || preGot.has(k) || seen.has(k)) continue; seen.add(k); need.push({ items: its, chk: checkReq ? its.map((it, i) => missed0.has(it) || (others0 && others0.has(it)) ? -1 : i).filter(i => i >= 0) : null, held: checkReq && cfg.inOrder ? its.map((it, i) => held0.has(it) ? i : -1).filter(i => i >= 0) : null }); keys.push(k); }
      if (need.length < 2) return;
      const req = { need, ctx: poolCtx, got: null };
      yield req;
      if (!Array.isArray(req.got)) return;
      req.got.forEach((a, i) => { if (a && Array.isArray(a.d)) { preGot.set(keys[i], fromPool(need[i].items, a)); pooled++; calcs += simsPer; } });
    }




    function* together(gens) {
      const out = new Array(gens.length);
      if (!poolOn) { for (let i = 0; i < gens.length; i++) out[i] = yield* gens[i]; return out; }
      let act = gens.map((g, i) => ({ g, i, req: null }));
      while (act.length) {
        const waiting = [];
        for (const a of act) for (;;) {
          const r = a.g.next();
          if (r.done) { out[a.i] = r.value; break; }
          if (r.value && r.value.need) { a.req = r.value; waiting.push(a); break; }
          yield r.value;
        }
        if (waiting.length === 1) yield waiting[0].req;
        else if (waiting.length) {
          const all = { need: [].concat(...waiting.map(a => a.req.need)), ctx: poolCtx, got: null };
          yield all;
          if (Array.isArray(all.got)) { let k = 0; for (const a of waiting) { a.req.got = all.got.slice(k, k + a.req.need.length); k += a.req.need.length; } }
        }
        act = waiting;
      }
      return out;
    }

    const peek = items => { const k = setKey(items); return valueOf.has(k) ? valueOf.get(k) : preGot.has(k) ? V(items) : undefined; };

    const put = (items, key, it) => {
      const s = realSlot(key), n = nthOf(key); let c = -1, placed = false; const out = [];
      for (const i of items) { if (i.slot === s && ++c === n) { if (it) out.push(it); placed = true; } else out.push(i); }
      if (!placed && it) out.push(it);
      return out;
    };
    const at = (items, key) => items.filter(i => i.slot === realSlot(key))[nthOf(key)] || null;

    const isRune = i => i.slot === 'DwarvenRune', runeKey = n => n > 1 ? 'DwarvenRune' + n : 'DwarvenRune', seatsOf = it => PARTS().ownRuneSockets(GD, it);
    const seated = items => PARTS().runeSeats(GD, { items, passives: ch.passives });
    const freeSeats = items => {
      const reds = items.filter(i => seatsOf(i)); if (!reds.length) return [];
      const full = seated(items).gear.map(g => g[0]); return reds.filter(i => full.filter(s => s === i.slot).length < seatsOf(i)).map(i => i.slot);
    };
    const bareRune = it => { const c = Object.assign({}, it); delete c.socket; delete c.seat; return JSON.stringify(c); };

    const dropLoose = items => {
      if (!(ch.passives || []).length || !items.some(i => isRune(i) && !wornObj.has(i))) return items;
      const out = new Set(seated(items).out); return items.filter(i => !(out.has(i) && !wornObj.has(i)));
    };

    function* seatRune(items, slot) {
      if (!freeSeats(items).includes(slot) || late()) return null;
      const was = [collect, curPhase]; collect = null; // its runes are no rows of the slot's own list
      const r = yield* bestFor(runeKey(items.filter(isRune).length + 1), items, null, 3, slot);
      [collect, curPhase] = was;
      return r.item && r.v > V(items) * (1 + MIN_GAIN) ? r.item : null;
    }





    const kinds = ((GD.skills[lc(mainSkill)] || {}).WeaponKinds || []).map(lc).flatMap(k => k === 'twohandsword' ? [k, 'greatsword'] : [k]);
    const mainOk = b => !kinds.length || kinds.includes(lc(b.Class));
    const wordOk = w => (!w.Class || lc(w.Class) === lc(ch.classId)) && !blkW(w); // some Oathwords belong to one class; cfg.block


    const baseOf = it => it && GD.bases[lc(it.base)];
    const twoHanded = b => !!b && (b.bTwoHanded || (b.Tags || []).includes('TwoHand'));





    const oneHandWeapon = b => !!b && b.Slot === 'MainHand' && !twoHanded(b) && (b.Tags || []).includes('OneHand') && b.DamageMin > 0;
    const offOk = (main, off) => !main || !off || (off.Class === 'Quiver' ? main.Class === 'Bow' : oneHandWeapon(off) ? oneHandWeapon(main) : !twoHanded(main));
    const fitsSlot = (b, slot) => b.Slot === baseSlot(slot) || (baseSlot(slot) === 'OffHand' && oneHandWeapon(b));
    const affixesFor = base => {
      const tags = new Set((base && base.Tags) || []);
      return Object.values(GD.affixes).filter(a => (a.BaseTags || []).some(t => tags.has(t)) && !(a.ExcludeTags || []).some(t => tags.has(t)) && (a.Tiers || []).length);
    };


    const kindOk = kindFilter(cfg.dmgKinds);



    const COUNT_STATS = new Set(['extra_bodies', 'extra_minions', 'chains', 'extra_projectiles']);
    const idolCountLine = af => !!af.Line && COUNT_STATS.has(af.Line.Stat) && (af.BaseTags || []).some(t => /^Idol/.test(t));



    let deadLine = () => false;
    if (typeof S.tagScope === 'function' && cfg.noDead !== true) { try { const T = S.tagScope(GD, ch, (goals[0] || {}).opt || simOpt, 'gear', goals.map(g => g.id)); deadLine = af => !!af.Line && T.dead(af.Line); } catch (e) { /* every line is tried */ } }
    const kindLine = af => (!!cfg.idolCount || !idolCountLine(af)) && (!kindOk || !af.Line || kindOk(af.Line)) && !deadLine(af);





    const shapeOf = b => JSON.stringify([b.Class, (b.Tags || []).slice().sort(), (b.Implicits || []).map(l => [l.Stat, l.Rule, l.Types, l.Tags, l.Of, l.When]), b.bTwoHanded, b.Block != null, b.DamageMin != null]);
    const flatFor = (group, b, lead) => { if (cfg.noDead === true) return null; const k = shapeOf(b); if (lead) { const m = { lines: new Set(), runes: new Set(), write: true }; group.set(k, m); return m; } const m = group.get(k); return m ? { lines: m.lines, runes: m.runes, write: false } : null; };
    const tierFor = (af, il) => af.Tiers.findIndex(t => t.ILvl <= (il || ilvl)); // tiers run best first; -1: too low an item level for any
    const runeSlots = base => {
      const R = GD.runeSockets || {}, tags = base.Tags || [], keys = Object.keys(R).filter(k => tags.includes(k) || base.Slot === k);
      return keys.length ? Math.max(...keys.map(k => R[k])) : 0;
    };


    const SOCKET_FROM_ILVL = +(GD.runeRules || {}).SocketFromML || 30;













    const RARE_MAX_SOCKETS = 4;
    const rareCap = cfg.rareSockets === '' || cfg.rareSockets == null || !isFinite(+cfg.rareSockets) ? RARE_MAX_SOCKETS : Math.max(0, Math.min(RARE_MAX_SOCKETS, Math.round(+cfg.rareSockets)));
    const rareSockets = base => ilvl >= SOCKET_FROM_ILVL ? Math.min(rareCap, runeSlots(base)) : 0;



    const redTop = ilvl >= 84 && !cfg.reds ? Math.max(0, ...((GD.redRules || {}).SteelSteps || []).map(x => +x[0] || 0)) : 0;
    const rollUnique = (it, roll) => {
      const u = GD.uniques[lc(it.unique)], pt = (lo, hi) => lo == null ? 0 : Math.round((lo + (hi - lo) * roll) * 100) / 100;

      const fk = i => forged && Array.isArray(u.Forged) ? +u.Forged[i] || 1 : 1;
      const fx = (x, f) => f === 1 || !x ? x : Number.isInteger(x) ? Math.round(x * f) : Math.round(x * f * 100) / 100;
      it.roll = roll;
      if (redTop && u.Steel === 'weapon') it.redStep = redTop;
      it.affixes = u.Mods.map((m, i) => m.Line ? { id: 'unique:' + i, tier: 0, v: fx(pt(m.Min, m.Max), fk(i)), v2: fx(pt(m.Min2, m.Max2), fk(i)) } : null).filter(Boolean);
      if (u.Mods.some((m, i) => m.Line && m.Max != null && fk(i) > 1)) it.forged = 1;
    };
    const oathBases = (slot, word) => {
      const allowed = new Set((word.Bases || []).map(lc));
      return baseList(slot).filter(b => [b.Class, b.Slot, ...(b.Tags || [])].some(tag => tag && allowed.has(lc(tag))) && runeSlots(b) >= word.Runes.length);
    };

    const baseCache = {};
    const baseList = slot => baseCache[slot] || (baseCache[slot] = Object.values(GD.bases).filter(b => fitsSlot(b, slot) && lvOk(b.Level) && !baseBan(b)));
    const sig = b => JSON.stringify([b.Class, (b.Tags || []).filter(t => !/^(Armour|Evasion|EnergyShield|Defences)$/.test(t)).sort(), b.Implicits, b.DamageMin, b.DamageMax, b.AttacksPerSecond, b.Crit, b.bTwoHanded, b.Block]);
    const distinct = list => { const m = new Map(); for (const b of list) { const k = sig(b); const o = m.get(k); if (!o || (b.Level || 0) > (o.Level || 0)) m.set(k, b); } return [...m.values()]; };


    const markGroups = (own, slot, okBase) => {
      const m = new Map();
      for (const b of markTwins(own)) if (fitsSlot(b, slot) && okBase(b) && lvOk(b.Level)) { const k = JSON.stringify((b.Implicits || []).slice(-1)); if (!m.has(k)) m.set(k, []); m.get(k).push(b); }
      return [...m.values()].map(g => g.sort((a, b) => (b.Level || 0) - (a.Level || 0)));
    };





    function* fillAffixes(items, slot, it, vow, L) {
      L = L || { type: LIMIT, total: lineMax };
      const base = baseOf(it), pool = [], cap = vow ? vowMax : L.total;








      const vowStack = !!(GD.rules && GD.rules['d16.ITEMRULES118.bVowStack118'] === true);
      const kindKey = l => (l.Stat || l.Rule) + '|' + (l.Tags || []).slice().sort().join(',');
      const held = new Set(vow && !vowStack ? ((GD.uniques[lc(it.unique || '')] || {}).Mods || []).filter(m => m.Line && !(+m.Max <= 0 && +m.Min <= 0)).map(m => kindKey(m.Line)) : []);
      const lines = (vow && typeof cfg.vowLines === 'function' ? cfg.vowLines(realSlot(slot), base, it) : affixesFor(base))
        .filter(af => !held.has(af.Line ? kindKey(af.Line) : ''))
        .filter(kindLine);

      const entry = (af, ti, top) => {
        const t = af.Tiers[ti], a = { id: af.Id, tier: ti, v: rollAt(t.Min, t.Max, lineRoll), v2: t.Max2 != null ? rollAt(t.Min2, t.Max2, lineRoll) : 0 };
        if (top) TOP.add(a);
        return { af, g: af.Group, type: af.Type, top, a };
      };
      for (const af of lines) {
        const ti = L.tierOf ? L.tierOf(af) : tierFor(af, L.ilvl); if (ti < 0) continue;
        if (L.tierOf) { pool.push(entry(af, ti, false)); continue; }
        if (topMax > 0) pool.push(entry(af, ti, true));
        if (topMax < cap && af.Tiers[ti + 1]) pool.push(entry(af, ti + 1, false));
      }
      const cur = { ...it, affixes: it.affixes.slice() };
      let v = V(put(items, slot, cur));

      const FL = L.flat || null;
      if (FL && !FL.write && v > 0 && FL.lines.size) { for (let i = pool.length - 1; i >= 0; i--) if (FL.lines.has(pool[i].af.Id)) pool.splice(i, 1); }
      const used = () => new Set(cur.affixes.map(a => (GD.affixes[lc(a.id)] || {}).Group));
      const count = t => cur.affixes.filter(a => !a.oath && !a.scar && (GD.affixes[lc(a.id)] || {}).Type === t).length; // a rare's Oathsworn / Scarred line sits on top of its 3 + 3
      const tops = list => list.filter(a => TOP.has(a)).length;

      const BP = PARTS(), placeOk = (c, list) => vow || BP.damageFits(GD, base, list, c.a.id);
      const outsideRiven = put(items, slot, null).reduce((n, i) => n + rivenOn(i.affixes), 0); // Riven lines on every other item
      const rivenOk = (c, list) => !isRiven(c.a.id) || outsideRiven + rivenOn(list) < rivenMax;
      const topOk = (c, list) => !c.top || tops(list) < topMax;
      const room = c => (vow ? cur.affixes.filter(a => !a.id.startsWith('unique:')).length < vowMax : count(c.type) < L.type && cur.affixes.length < L.total) && rivenOk(c, cur.affixes) && topOk(c, cur.affixes) && placeOk(c, cur.affixes);
      const gains = new Map();
      let listed = null;




      for (let step = 0; step < (vow ? vowMax : L.total) && !late(); step++) {
        const u = used(), wearable = v > 0;
        let best = null, bv = v, flat = null;
        if (poolOn) { // the top-tier lines first; then the lower tiers the loop below will not skip as flat
          const ok = (listed || pool).filter(c => !u.has(c.g) && room(c)), setOf = c => put(items, slot, { ...cur, affixes: cur.affixes.concat([c.a]) });
          yield* want(ok.filter((c, i) => c.top || !(i && ok[i - 1].top && ok[i - 1].af === c.af)).map(setOf));
          const low = []; let fl = null;
          for (const c of ok) { if (!c.top && fl === c.af) continue; const s = setOf(c), x = peek(s); if (x === undefined) low.push(s); fl = c.top && x === v ? c.af : null; }
          yield* want(low);
        }
        for (const c of listed || pool) {
          if (u.has(c.g) || !room(c)) continue;




          if (!c.top && flat === c.af) continue;
          cur.affixes.push(c.a);
          const x = V(put(items, slot, cur));
          cur.affixes.pop();
          flat = c.top && x === v ? c.af : null;
          if (FL && FL.write && step === 0 && wearable && x === v && (c.top || L.tierOf)) FL.lines.add(c.af.Id);
          if (!listed && x > v * (1 + MIN_GAIN)) gains.set(c, x);
          if (x > bv * (1 + MIN_GAIN)) { bv = x; best = c; }
          if (due()) yield prog();
        }
        if (!listed) { if (wearable) listed = [...gains.keys()].sort((p, q) => gains.get(q) - gains.get(p)).slice(0, vow ? Math.max(LISTED, 4 * vowMax) : LISTED); else gains.clear(); }
        if (!best) break;
        cur.affixes.push(best.a); v = bv;
        if (vow) v = yield* vowOrder(items, slot, cur, v, true);
      }

      if (!rush && listed) for (let i = cur.affixes.length - 1; i >= 0 && !late(); i--) {
        const a = cur.affixes[i]; if (a.id.startsWith('unique:') || a.oath || a.scar) continue;
        const rest = cur.affixes.filter((_, j) => j !== i), u = new Set(rest.map(x => (GD.affixes[lc(x.id)] || {}).Group));
        let bestA = null;
        yield* want(listed.filter(c => !(u.has(c.g) || c.a === a || !rivenOk(c, rest) || !topOk(c, rest) || !placeOk(c, rest)) && (vow || c.type === (GD.affixes[lc(a.id)] || {}).Type)).map(c => put(items, slot, { ...cur, affixes: rest.concat([c.a]) })));
        for (const c of listed) {
          if (u.has(c.g) || c.a === a || !rivenOk(c, rest) || !topOk(c, rest) || !placeOk(c, rest)) continue;
          if (!vow && c.type !== (GD.affixes[lc(a.id)] || {}).Type) continue;
          const x = V(put(items, slot, { ...cur, affixes: rest.concat([c.a]) }));
          if (x > v * (1 + MIN_GAIN)) { v = x; bestA = c; }
          if (due()) yield prog();
        }
        if (bestA) cur.affixes[i] = bestA.a;
      }
      if (vow && !rush) v = yield* vowOrder(items, slot, cur, v, false);
      return { item: cur, v };
    }






    function* vowOrder(items, slot, cur, v, last) {
      const isV = a => !a.id.startsWith('unique:') && !a.oath && !a.scar && !a.crafted;
      const fixed = cur.affixes.filter(a => !isV(a));
      let vows = cur.affixes.filter(isV);
      if (vows.length < 2) return v;
      for (let pass = 0; pass < (last ? 1 : 3) && !late(); pass++) {
        let moved = false;
        for (const a of last ? [vows[vows.length - 1]] : vows.slice()) {
          if (late()) break;
          const from = vows.indexOf(a);
          let bestL = null;
          if (poolOn) yield* want(vows.map((_, to) => { if (to === from) return null; const list = vows.slice(); list.splice(from, 1); list.splice(to, 0, a); return put(items, slot, { ...cur, affixes: fixed.concat(list) }); }).filter(Boolean));
          for (let to = 0; to < vows.length; to++) {
            if (to === from) continue;
            const list = vows.slice(); list.splice(from, 1); list.splice(to, 0, a);
            const x = V(put(items, slot, { ...cur, affixes: fixed.concat(list) }));
            if (x > v * (1 + MIN_GAIN)) { v = x; bestL = list; }
            if (due()) yield prog();
          }
          if (bestL) { vows = bestL; moved = true; }
        }
        if (!moved) break;
      }
      cur.affixes.splice(0, cur.affixes.length, ...fixed.concat(vows));
      return v;
    }



    const runeList = Object.values(GD.runes).filter(r => r.Kind !== 'jewel' && lvOk(r.Level) && (r.Tier || 1) <= runeTierMax);

    function* fillRunes(items, slot, it, v, sockets, FL) {
      const n = sockets != null ? sockets : rareSockets(baseOf(it));
      let cur = { ...it, runes: [] };
      const list = FL && !FL.write && v > 0 && FL.runes.size ? runeList.filter(r => !FL.runes.has(r.Id)) : runeList;
      for (let i = 0; i < n; i++) {
        let best = null, bv = v;
        yield* want(list.map(r => put(items, slot, { ...cur, runes: cur.runes.concat([r.Id]) })));
        for (const r of list) {
          const x = V(put(items, slot, { ...cur, runes: cur.runes.concat([r.Id]) }));
          if (FL && FL.write && i === 0 && v > 0 && x === v) FL.runes.add(r.Id);
          if (x > bv * (1 + MIN_GAIN)) { bv = x; best = r.Id; }
          if (due()) yield prog();
        }
        if (!best) break;
        cur = { ...cur, runes: cur.runes.concat([best]) }; v = bv;
      }
      return { item: cur, v };
    }






    const useOath = !!cfg.oathsworn;
    function* fillOath(items, slot, it, v) {
      const used = new Set(it.affixes.map(a => (GD.affixes[lc(a.id)] || {}).Group));
      if (it.affixes.some(a => a.oath)) return { item: it, v };
      let best = null, bv = v;
      if (poolOn) yield* want(affixesFor(baseOf(it)).filter(af => !(af.Kind || used.has(af.Group)) && tierFor(af) >= 0 && kindLine(af)).map(af => {
        const ti = tierFor(af), t = af.Tiers[ti];
        return put(items, slot, { ...it, affixes: it.affixes.concat([{ id: af.Id, tier: ti, v: rollAt(t.Min, t.Max, lineRoll), v2: t.Max2 != null ? rollAt(t.Min2, t.Max2, lineRoll) : 0, oath: true }]) });
      }));
      for (const af of affixesFor(baseOf(it))) {
        if (af.Kind || used.has(af.Group) || !kindLine(af)) continue;
        const ti = tierFor(af); if (ti < 0) continue;
        const t = af.Tiers[ti], a = { id: af.Id, tier: ti, v: rollAt(t.Min, t.Max, lineRoll), v2: t.Max2 != null ? rollAt(t.Min2, t.Max2, lineRoll) : 0, oath: true };
        const x = V(put(items, slot, { ...it, affixes: it.affixes.concat([a]) }));
        if (x > bv * (1 + MIN_GAIN)) { bv = x; best = a; }
        if (due()) yield prog();
      }
      return best ? { item: { ...it, affixes: it.affixes.concat([best]) }, v: bv } : { item: it, v };
    }








    const linesOf = it => it.rarity === 'Unique' ? 0 : it.slot === 'Idol' ? (it.rarity === 'Rare' ? 3 : it.rarity === 'Magic' ? 1 : 0) : ({ Magic: 1, Rare: 3 }[it.rarity] || 0);
    const canRefill = it => !!it && (it.rarity === 'Unique' ? useVows : linesOf(it) > 0);
    const gearRefill = it => canRefill(it) && it.slot !== 'DwarvenRune' && it.slot !== 'Idol'; // the full search: gear only
    function* refillItem(items, key, it0) {
      const isU = it0.rarity === 'Unique', per = linesOf(it0);
      const keep = (it0.affixes || []).filter(a => isU ? a.id.startsWith('unique:') : a.oath || a.scar);
      const start = Object.assign({}, it0, { affixes: keep.slice() });
      const f = yield* fillAffixes(items, key, start, isU, isU ? null : { type: per, total: per * 2 + keep.length });


      const affs = f.item.affixes.slice(); let fv = f.v;
      const kind = a => (GD.affixes[lc(a.id)] || {}).Type, grp = a => (GD.affixes[lc(a.id)] || {}).Group;

      const pool = new Set((isU && typeof cfg.vowLines === 'function' ? cfg.vowLines(realSlot(key), baseOf(it0), it0) : affixesFor(baseOf(it0))).map(af => lc(af.Id)));
      let added = false;
      for (const a of it0.affixes || []) {
        if (keep.includes(a) || affs.some(b => grp(b) === grp(a)) || !pool.has(lc(a.id))) continue;
        const n = affs.filter(b => !b.id.startsWith('unique:') && !b.oath && !b.scar && (isU || kind(b) === kind(a))).length;
        if (n >= (isU ? vowMax : per)) continue;
        if (!isU && !PARTS().damageFits(GD, baseOf(it0), affs, a.id)) continue;
        const x = V(put(items, key, Object.assign({}, it0, { affixes: affs.concat([a]) })));
        if (x >= fv * (1 - MIN_GAIN)) { affs.push(a); fv = Math.max(fv, x); added = true; }
        if (due()) yield prog();
      }
      const out = Object.assign({}, it0, { affixes: affs });

      if (isU && added && !late()) yield* vowOrder(items, key, out, V(put(items, key, out)), false);
      return out;
    }



    const locks = cfg.locks || {};
    const refilled = new Set(); // slots whose worn or locked item has had its lines chosen once
    const worn0 = new Set(ch.items || []);




    const qOf = b => !(b.Armour || b.Evasion || b.EnergyShield || b.DamageMin) ? 0 : Math.min(newQuality, (b.Tags || []).includes('Ashen') ? 10 : 999);


    const twiceOk = slot => /^(ring\d*|mainhand|offhand)$/i.test(String(slot || ''));
    const uniqueIds = (items, slot) => new Set(twiceOk(slot) ? [] : items.filter(i => i.rarity === 'Unique').map(i => lc(i.unique)));


    function* bestFor(slot, items, filter, K, seat) {
      const keepIt = at(items, slot), others = put(items, slot, null), taken = uniqueIds(others, slot);
      const mainB = baseOf(at(items, 'MainHand'));

      const okBase = b => (!filter || filter(b)) && ((slot !== 'MainHand' && !(slot === 'OffHand' && oneHandWeapon(b))) || mainOk(b));
      if (keepIt && locks[slot]) {
        if (locks[slot] === 'refill' && !refilled.has(slot) && gearRefill(keepIt)) {
          refilled.add(slot);
          curPhase = phaseName(slot) + ': its lines';
          const it = yield* refillItem(items, slot, keepIt), v = V(put(items, slot, it)), v0 = V(items);
          if (v > v0 * (1 + MIN_GAIN)) return { item: it, v, kept: false };
          return { item: keepIt, v: v0, kept: true };
        }
        return { item: keepIt, v: V(items), kept: true };
      }
      if (isRune({ slot: realSlot(slot) }) && !seat && keepIt && keepIt.seat) seat = keepIt.seat;
      const keepOk = keepIt && okBase(baseOf(keepIt)) && !coreBan(keepIt), keepRune = keepOk && !cfg.onlySlot && !cfg.listAll ? yield* seatRune(items, slot) : null;
      const withRune = (its, rune) => rune ? its.concat([rune]) : its;
      let best = { item: keepIt, v: keepOk ? V(withRune(items, keepRune)) : 0, rune: keepRune };
      const offer = (it, v, kind, rune) => { if (collect && it && v > 0) collect.push({ item: it, v, kind, rune: rune || null }); if (v > best.v * (1 + MIN_GAIN)) best = { item: it, v, rune: rune || null }; };

      if (!cfg.onlySlot && !cfg.listAll && keepIt && worn0.has(keepIt) && !refilled.has(slot) && gearRefill(keepIt) && okBase(baseOf(keepIt)) && !coreBan(keepIt) && !late()) {
        refilled.add(slot);
        curPhase = phaseName(slot) + ': your item';
        const its = withRune(items, keepRune), it = yield* refillItem(its, slot, keepIt);
        offer(it, V(put(its, slot, it)), keepIt.rarity === 'Unique' ? 'unique' : 'rare', keepRune);
      }

      const trial = it => {
        let its = put(items, slot, it);
        if (slot === 'MainHand' && !offOk(baseOf(it), baseOf(at(its, 'OffHand')))) its = put(its, 'OffHand', null);
        return its;
      };
      const mk = (b, over) => {
        const it = { slot: realSlot(slot), base: b.Id, rarity: 'Rare', unique: 'None', name: '', level: ilvl, quality: 0, ...(newGrade ? { grade: newGrade } : {}), needs131: 1, affixes: [], runes: [], ...(seat ? { seat } : {}), ...over };
        it.quality = qOf(b, it.rarity);
        if (it.rarity === 'Unique') delete it.grade;
        return it;
      };
      const bases = baseList(slot).filter(okBase);


      const uniq = Object.values(GD.uniques).filter(u => {
        const b = GD.bases[lc(u.BaseId)];
        return b && fitsSlot(b, slot) && okBase(b) && lvOk(u.Level || b.Level) && !taken.has(lc(u.Id)) && uniqueOk(u) && !ctBan(b) && !blkU(u.Id);
      });
      if (cfg.listAll && !seat) { // seat: the rune of a listed red, searched like any other
        const red = (u, b) => { const it = mk(b, { rarity: 'Unique', unique: u.Id, name: u.Name }); rollUnique(it, uRoll); return it; };
        const list = uniq.map(u => ({ slot, kind: 'unique', item: red(u, GD.bases[lc(u.BaseId)]) }))
          .concat((GD.runewords || []).filter(w => wordOk(w) && w.Runes.every(r => runeTier(r) <= runeTierMax)).flatMap(w => distinct(oathBases(slot, w).filter(okBase)).map(b => ({ slot, kind: 'oathword', item: mk(b, { rarity: 'Normal', runes: w.Runes.slice() }) }))));
        for (const c of list) { c.items = trial(c.item); if (seatsOf(c.item)) { const rune = yield* seatRune(c.items, slot); if (rune) { c.rune = rune; c.items = c.items.concat([rune]); } } }
        return list;
      }
      curPhase = phaseName(slot) + ': uniques';
      const scored = [];
      if (poolOn) { // every red on its own base and on the first Marked base of each group
        const uOn = (u, b) => { const it = mk(b, { rarity: 'Unique', unique: u.Id, name: u.Name }); rollUnique(it, uRoll); return trial(it); };
        yield* want(uniq.flatMap(u => { const own = GD.bases[lc(u.BaseId)]; return [uOn(u, own)].concat(markOk ? markGroups(own, slot, okBase).map(g => uOn(u, g[0])) : []); }));
      }
      for (const u of uniq) {
        if (late()) break;










        const own = GD.bases[lc(u.BaseId)];
        const redOn = b => { const it = mk(b, { rarity: 'Unique', unique: u.Id, name: u.Name }); rollUnique(it, uRoll); return it; };
        const rune = u.DwarvenSockets ? yield* seatRune(trial(redOn(own)), slot) : null; // its own socket is not left empty
        const tryOn = b => {
          const it = redOn(b), v = V(withRune(trial(it), rune)); scored.push({ it, v, rune });
          offer(it, v, 'unique', rune);
          return v;
        };
        tryOn(own); if (due()) yield prog();
        if (markOk) for (const grp of markGroups(own, slot, okBase)) for (const b of grp) { const v = tryOn(b); if (due()) yield prog(); if (v > 0) break; }
      }
      const vowed = new Set(); // reds whose Vows were chosen here
      if (useVows) {
        scored.sort((a, b) => b.v - a.v);
        const filled = yield* together(scored.slice(0, Math.max(1, K - 1)).map(s => (function* () {
          if (late()) return null;
          vowed.add(lc(s.it.unique));
          return { item: (yield* fillAffixes(withRune(items, s.rune), slot, s.it, true)).item, rune: s.rune };
        })()));
        for (const f of filled) if (f) offer(f.item, V(withRune(trial(f.item), f.rune)), 'unique', f.rune);
      }

      curPhase = phaseName(slot) + ': Oathwords';
      if (poolOn) yield* want((GD.runewords || []).filter(w => wordOk(w) && w.Runes.every(r => runeTier(r) <= runeTierMax)).flatMap(w => distinct(oathBases(slot, w).filter(okBase)).map(b => trial(mk(b, { rarity: 'Normal', runes: w.Runes.slice() })))));
      for (const w of (GD.runewords || []).filter(w => wordOk(w) && w.Runes.every(r => runeTier(r) <= runeTierMax))) {
        if (late()) break;
        for (const b of distinct(oathBases(slot, w).filter(okBase))) {
          const it = mk(b, { rarity: 'Normal', runes: w.Runes.slice() });
          offer(it, V(trial(it)), 'oathword');
          if (due()) yield prog();
        }
      }




      if (realSlot(slot) !== 'DwarvenRune') {
        curPhase = phaseName(slot) + ': rares';
        const rs = [];
        if (poolOn) yield* want(distinct(bases.filter(b => !isAshen(b))).map(b => trial(mk(b))));
        for (const b of distinct(bases.filter(b => !isAshen(b)))) { const it = mk(b); rs.push({ it, v: V(trial(it)) }); if (due()) yield prog(); }
        rs.sort((a, b) => b.v - a.v);

        const group = new Map(), top = rs.slice(0, K), leads = [], rest = [];
        for (const s of top) { const k = shapeOf(baseOf(s.it)); if (cfg.noDead !== true && s.v > 0 && !leads.some(x => x.k === k) && top.some(o => o !== s && shapeOf(baseOf(o.it)) === k)) leads.push({ s, k }); else rest.push(s); }
        const fillOne = (s, FL) => (function* () {
          if (late()) return null;
          const f = yield* fillAffixes(items, slot, s.it, false, FL ? { type: LIMIT, total: lineMax, flat: FL } : undefined);
          let item = f.item, v = f.v;
          if (useRunes && rareSockets(baseOf(item)) && !late()) { const r = yield* fillRunes(trial(item).filter(i => i.slot !== slot), slot, item, v, undefined, FL); item = r.item; v = r.v; }
          if (useOath && !late()) { const o = yield* fillOath(trial(item).filter(i => i.slot !== slot), slot, item, v); item = o.item; }
          return item;
        })();
        const got = new Map();
        (yield* together(leads.map(x => fillOne(x.s, flatFor(group, baseOf(x.s.it), true))))).forEach((item, i) => got.set(leads[i].s, item));
        (yield* together(rest.map(s => fillOne(s, flatFor(group, baseOf(s.it), false))))).forEach((item, i) => got.set(rest[i], item));
        const filled = top.map(s => got.get(s));
        for (const item of filled) if (item) offer(item, V(trial(item)), 'rare');
      } else if ((dwTier || (seat && seatTier)) && !late()) { // a crafted Dwarven rune (cfg.dwarvenTier, cfg.seatRuneTier, see the header)
        const used = new Set(others.filter(isRune).map(bareRune));
        for (const o of cfg.runesHave || []) if (!used.has(bareRune(o)) && !(o.rarity === 'Unique' && taken.has(lc(o.unique)))) { // the character's own runes
          const it = seat ? Object.assign({}, o, { seat }) : o; if (seat) delete it.socket;
          offer(it, V(trial(it)), 'own');
        }
        curPhase = phaseName(slot) + ': crafted runes';
        for (const b of distinct(bases)) {
          const f = yield* fillAffixes(items, slot, mk(b), false, { type: LIMIT, total: 4, tierOf: dwTierOf(dwTier || seatTier) });
          if (f.item.affixes.length) offer(f.item, V(trial(f.item)), 'rare');
        }
      }






      if (collect && useVows) {
        const rest = new Map();
        for (const s of scored) { const k = lc(s.it.unique); if (s.v > 0 && !vowed.has(k) && !(rest.has(k) && rest.get(k).v >= s.v)) rest.set(k, s); }
        const list = [...rest.values()].sort((a, b) => b.v - a.v);
        curPhase = phaseName(slot) + ': Inlays on the other uniques';
        for (let i = 0; i < list.length && !late(); i += K) {
          const filled = yield* together(list.slice(i, i + K).map(s => (function* () {
            if (late()) return null;
            return { item: (yield* fillAffixes(withRune(items, s.rune), slot, s.it, true)).item, rune: s.rune };
          })()));
          for (const f of filled) if (f) offer(f.item, V(withRune(trial(f.item), f.rune)), 'unique', f.rune);
        }
      }
      return { item: best.item, v: best.v, kept: best.item === keepIt, rune: best.rune || null };
    }
    const phaseName = slot => ({ MainHand: 'Weapon', OffHand: 'Off hand', Ring1: 'Ring 1', Ring2: 'Ring 2', DwarvenRune: 'Dwarven rune', DwarvenRune2: 'Dwarven rune 2' }[slot] || String(slot).replace(/^DwarvenRune/, 'Dwarven rune '));




    const aboveLevel = (slots, filter) => {
      const high = new Map(), tried = new Set();
      for (const u of Object.values(GD.uniques)) {
        const b = GD.bases[lc(u.BaseId)]; if (!b || !uniqueOk(u) || ctBan(b) || blkU(u.Id) || (filter && !filter(b))) continue;
        if (!slots.some(s => fitsSlot(b, s) && ((s !== 'MainHand' && !(s === 'OffHand' && oneHandWeapon(b))) || mainOk(b)))) continue;
        const k = lc(u.Name), level = u.Level || b.Level;
        if (lvOk(level)) tried.add(k); else if (!high.has(k) || high.get(k).level > level) high.set(k, { name: u.Name, level });
      }
      return [...high].filter(([k]) => !tried.has(k)).map(x => x[1]).sort((a, b) => a.level - b.level || (a.name < b.name ? -1 : 1));
    };









    const idolN = cfg.idolAffixes === '' || cfg.idolAffixes == null ? 0 : Math.max(0, Math.min(6, Math.round(+cfg.idolAffixes) || 0));
    const idolBases = idolN ? Object.values(GD.bases || {}).filter(b => b.Slot === 'Idol' && lvOk(b.Level) && !blkB(b)).map(b => ({ b, w: b.Width || 1, h: b.Height || 1 })) : [];
    const IDOL_L = { type: idolN > 2 ? 3 : 1, total: idolN };
    const idolOf = b => ({ slot: 'Idol', base: b.Id, rarity: idolN > 2 ? 'Rare' : 'Magic', unique: 'None', name: '', level: ilvl, quality: 0, affixes: [], runes: [] });



    const idolUniques = idolN ? Object.values(GD.uniques).map(u => ({ u, b: GD.bases[lc(u.BaseId)] })).filter(x => x.b && x.b.Slot === 'Idol' && lvOk(x.u.Level || x.b.Level) && uniqueOk(x.u) && !ctBan(x.b) && !blkU(x.u.Id))
      .map(x => ({ b: x.b, u: x.u, w: x.b.Width || 1, h: x.b.Height || 1 })) : [];
    const sizeOfIdol = it => { const b = baseOf(it); return [(b && b.Width) || 1, (b && b.Height) || 1]; };
    const idolCount = list => list.filter(i => i.slot === 'Idol').length;



    function* bestIdols(items) {
      let fixed = items.filter(i => i.slot === 'Idol' && i.rarity === 'Unique' && !blockedIt(i));
      const worn = new Set(fixed.map(i => lc(i.unique)));
      if (!firstLayout(fixed.map(sizeOfIdol))) fixed = []; // the red idols worn now do not fit the grid (an odd save): leave them out
      const rest = items.filter(i => i.slot !== 'Idol');
      const build = list => rest.concat(fixed, list.map(m => m.it));
      const sizesOf = list => fixed.map(sizeOfIdol).concat(list.map(m => [m.w, m.h]));
      const mine = [];
      const fill = function* (list, c) { // the best lines for a new idol of shape c, with `list` already placed
        const cur = build(list), key = 'Idol' + idolCount(cur);
        if (c.own) return { item: c.own, v: V(put(cur, key, c.own)) }; // an idol the player has: as it is
        if (!c.u) return yield* fillAffixes(cur, key, idolOf(c.b), false, IDOL_L);
        const it = Object.assign(idolOf(c.b), { rarity: 'Unique', unique: c.u.Id, name: c.u.Name });
        rollUnique(it, uRoll);
        return useVows ? yield* fillAffixes(cur, key, it, true) : { item: it, v: V(put(cur, key, it)) };
      };







      const ownIdols = !cfg.onlyIdols ? [] : items.filter(i => i.slot === 'Idol' && i.rarity !== 'Unique' && !blockedIt(i)).concat((Array.isArray(ch.idolShelf) ? ch.idolShelf : []).filter(i => i && i.base && !blockedIt(i) && !(i.rarity === 'Unique' && worn.has(lc(i.unique)))))
        .map(i => { const b = baseOf(i); if (!b || b.Slot !== 'Idol') return null; const it = Object.assign({}, i, { slot: 'Idol' }); delete it.gx; delete it.gy; return { b, u: i.rarity === 'Unique' ? GD.uniques[lc(i.unique)] || null : null, w: b.Width || 1, h: b.Height || 1, own: it }; }).filter(Boolean);
      const cand = idolBases.concat(idolUniques.filter(c => !worn.has(lc(c.u.Id))), ownIdols).map((c, n) => ({ ...c, key: c.own ? 'o:' + n : c.u ? 'u:' + c.u.Id : c.b.Id, eff: Infinity, stamp: -1, it: null, gain: 0 }));
      const candKey = c => c.key;

      const blocked = (list, c) => (c.u && list.some(m => m.u && m.u.Id === c.u.Id)) || (c.own && list.some(m => m.key === c.key));
      let v = V(build(mine));
      for (let iter = 0; iter < GRID_CELLS.length && !late(); iter++) {
        const fit = cand.filter(c => !blocked(mine, c) && firstLayout(sizesOf(mine).concat([[c.w, c.h]])));
        let pick = null;
        if (poolOn && iter === 0 && !late()) yield* together(fit.map(c => fill(mine, c))); // every shape is filled in the first round: the workers' answers wait for the loop below
        while (fit.length && !late()) {
          fit.sort((a, b) => b.eff - a.eff);
          const top = fit[0];
          if (top.stamp === iter) { pick = top; break; }
          const f = yield* fill(mine, top);
          top.it = f.item; top.gain = f.v / v - 1; top.eff = top.gain / (top.w * top.h); top.stamp = iter;
        }
        if (!pick || !(pick.gain > MIN_GAIN)) break;
        mine.push({ key: pick.key, b: pick.b, u: pick.u, w: pick.w, h: pick.h, it: pick.it }); v = V(build(mine));
      }

      const addMore = function* (list, lv) {
        for (let again = 0; again < GRID_CELLS.length && !late(); again++) {
          let best = null;
          const ok = cand.filter(c => !(blocked(list, c) || !firstLayout(sizesOf(list).concat([[c.w, c.h]]))));
          const fs = yield* together(ok.map(c => fill(list, c)));
          ok.forEach((c, i) => { const f = fs[i]; if (f.v > (best ? best.f.v : lv) * (1 + MIN_GAIN)) best = { c, f }; });
          if (!best) break;
          list.push({ key: best.c.key, b: best.c.b, u: best.c.u, w: best.c.w, h: best.c.h, it: best.f.item }); lv = V(build(list));
        }
        return lv;
      };

      if (!rush && !late()) {
        let tries = 0;
        for (const kind of [...new Set(mine.map(candKey))]) {
          for (const c of cand) {
            if (late() || tries >= 40 || candKey(c) === kind) continue;
            const i = mine.map(candKey).lastIndexOf(kind);



            if (i < 0) break;
            const others = mine.filter((_, j) => j !== i);
            if (blocked(others, c)) continue;
            if (!firstLayout(sizesOf(others).concat([[c.w, c.h]]))) continue;
            if (!c.own) tries++; // an idol the player has is one sheet: it does not use up the swaps
            const f = yield* fill(others, c);
            if (f.v > v * (1 + MIN_GAIN)) { mine.splice(i, 1); mine.push({ key: c.key, b: c.b, u: c.u, w: c.w, h: c.h, it: f.item }); v = V(build(mine)); }
          }
        }
        v = yield* addMore(mine, v); // cells the swaps freed may take one more
      }









      if (!rush && !late()) {
        const sigOf = m => m.key + '|' + JSON.stringify(m.it.affixes);
        for (let round = 0; round < 3 && !late(); round++) {
          const v0 = v;
          for (const sg of [...new Set(mine.map(sigOf))]) {
            if (late()) break;
            const i = mine.findIndex(m => sigOf(m) === sg); if (i < 0) continue;
            const m = mine[i]; if (m.own || (m.u && !useVows)) continue;
            const f = yield* fill(mine.filter((_, j) => j !== i), m);
            const one = mine.map((x, j) => j === i ? { ...x, it: f.item } : x), v1 = V(build(one));
            if (!(v1 > v * (1 + MIN_GAIN))) continue;
            mine.splice(0, mine.length, ...one); v = v1;
            if (m.u) continue; // a red is there once
            const all = mine.map(x => sigOf(x) === sg ? { ...x, it: { ...f.item, affixes: f.item.affixes.slice() } } : x), va = V(build(all));
            if (va > v * (1 + MIN_GAIN)) { mine.splice(0, mine.length, ...all); v = va; }
          }
          const reps = [], seen = new Map();
          mine.forEach((m, i) => { const sg = sigOf(m), n = seen.get(sg) || 0; if (n < 2) reps.push(i); seen.set(sg, n + 1); });
          let quick = [];
          if (poolOn) {
            const sets = [];
            for (let x = 0; x < reps.length; x++) for (let y = x + 1; y < reps.length; y++) {
              const i = reps[x], j = reps[y], A = mine[i].w * mine[i].h, B = mine[j].w * mine[j].h, others = mine.filter((_, q) => q !== i && q !== j);
              for (const c of cand) {
                const ca = c.w * c.h, guess = c.own || c.it;
                if (guess && !(ca <= Math.max(A, B) || ca > A + B || blocked(others, c) || !firstLayout(sizesOf(others).concat([[c.w, c.h]])))) sets.push(build(others.concat([{ ...c, it: guess }])));
              }
            }
            yield* want(sets);
          }
          for (let x = 0; x < reps.length && !late(); x++) for (let y = x + 1; y < reps.length && !late(); y++) {
            const i = reps[x], j = reps[y], A = mine[i].w * mine[i].h, B = mine[j].w * mine[j].h;
            const others = mine.filter((_, q) => q !== i && q !== j);
            for (const c of cand) {
              const ca = c.w * c.h;
              if (ca <= Math.max(A, B) || ca > A + B || blocked(others, c) || !firstLayout(sizesOf(others).concat([[c.w, c.h]]))) continue;
              const guess = c.own || c.it;
              const q = guess ? V(build(others.concat([{ ...c, it: guess }]))) : Infinity;
              quick.push({ i, j, c, q });
              if (due()) yield prog();
            }
          }
          quick = quick.sort((a, b) => b.q - a.q).slice(0, 3);
          let best = null;
          const tried = yield* together(quick.map(t => (function* () {
            if (late()) return null;
            const others = mine.filter((_, q) => q !== t.i && q !== t.j);
            const f = yield* fill(others, t.c);
            const list = others.concat([{ key: t.c.key, b: t.c.b, u: t.c.u, w: t.c.w, h: t.c.h, it: f.item }]);
            return { list, vt: yield* addMore(list, V(build(list))) };
          })()));
          for (const x of tried) if (x && x.vt > (best ? best.v : v) * (1 + MIN_GAIN)) best = { list: x.list, v: x.vt };
          if (best) { mine.splice(0, mine.length, ...best.list); v = best.v; }
          if (!(v > v0 * (1 + MIN_GAIN))) break;
        }
      }




      const layout = firstLayout(sizesOf(mine));
      let k = 0;
      const placed = build(mine).map(i => {
        if (i.slot !== 'Idol') return i;
        const p = layout && layout[k++];
        return p ? Object.assign({}, i, { gx: p[0], gy: p[1] }) : i;
      });
      return { items: placed, v: V(placed), layout, cells: sizesOf(mine).reduce((n, s) => n + s[0] * s[1], 0) };
    }


    let items = (ch.items || []).map(i => i);
    let idolLayout = null, idolCells = 0;
    const base0 = V(items);
    if (!goals.length || !(goals[0].base > 0) || !(base0 > 0)) return { error: 'This skill has no DPS to optimize.' };











    const addGoals = multi ? goals.filter((g, i) => i > 0 && g.withMain && g.base > 0) : [];
    const addDps = its => addGoals.reduce((a, g) => a + dpsOf(g, its), 0);
    const slotInfo = { add: addGoals.map(g => ({ id: g.id, base: g.base })), weighted: multi && goals.some((g, i) => i > 0 && !g.withMain && g.base > 0) };
    if (cfg.onlySlot === 'Weapons') {
      const K = Math.max(1, Math.round(+cfg.slotK || 8)), PAIRS = Math.max(1, Math.round(+cfg.slotPairs || 6));
      const main0 = at(items, 'MainHand'), off0 = at(items, 'OffHand');
      const pairOf = (m, o) => put(put(items, 'MainHand', m), 'OffHand', o || null);
      const rowsOf = list => {
        const best = new Map();
        for (const c of list) {
          const k = c.kind === 'unique' ? 'u:' + lc(c.item.unique) : c.kind === 'oathword' ? 'o:' + c.item.runes.join('+') : 'r:' + lc(c.item.base);
          const o = best.get(k); if (!o || c.v > o.v) best.set(k, c);
        }
        const seen = new Set();
        return [...best.values()].sort((a, b) => b.v - a.v).filter(c => {
          if (c.kind !== 'rare') return true;
          const k = c.v.toPrecision(9) + JSON.stringify(c.item.affixes.map(x => x.id).sort()) + c.item.runes.join();
          return !seen.has(k) && seen.add(k);
        });
      };

      function* offFor(m) {
        const mb = baseOf(m); if (twoHanded(mb) && mb.Class !== 'Bow') return { item: null, v: V(pairOf(m, null)) };
        const its = pairOf(m, off0 && offOk(mb, baseOf(off0)) ? off0 : null);
        const keep = collect; collect = null;
        const o = yield* bestFor('OffHand', its, b => offOk(mb, b), 3);
        collect = keep;
        return o.item && o.v > 0 ? o : { item: at(its, 'OffHand'), v: V(its) };
      }

      collect = []; curPhase = 'Two-handers'; curP = 0; yield prog();
      yield* bestFor('MainHand', put(items, 'OffHand', null), b => twoHanded(b), K);
      const two = rowsOf(collect.filter(c => twoHanded(baseOf(c.item)))).map(c => Object.assign(c, { off: null, hands: 2 }));

      const bows = two.filter(c => baseOf(c.item).Class === 'Bow').slice(0, PAIRS);

      const side = locks.OffHand ? function* (gens) { const o = []; for (const g of gens) o.push(yield* g); return o; } : together;
      collect = null;
      (yield* side(bows.map((b, i) => (function* () {
        if (late()) return null;
        curPhase = 'Quivers for bows'; curP = 0.3 + 0.1 * i / bows.length; yield prog();
        return yield* offFor(b.item);
      })()))).forEach((o, i) => { if (o && o.item && o.v > bows[i].v) Object.assign(bows[i], { off: o.item, v: o.v }); });

      collect = []; curPhase = 'One-handers'; curP = 0.4; yield prog();
      const offKeep = off0 && !twoHanded(baseOf(main0)) && (baseOf(off0) || {}).Class !== 'Quiver' ? off0 : null;
      if (!late()) yield* bestFor('MainHand', put(items, 'OffHand', offKeep), b => !twoHanded(b), K);
      const ones = rowsOf(collect.filter(c => !twoHanded(baseOf(c.item)))).slice(0, PAIRS);
      collect = null;
      (yield* side(ones.map((c, i) => (function* () {
        if (late()) return null;
        curPhase = 'Off hands for one-handers (' + (i + 1) + ' of ' + ones.length + ')'; curP = 0.5 + 0.45 * i / ones.length; yield prog();
        return yield* offFor(c.item);
      })()))).forEach((o, i) => { if (o) Object.assign(ones[i], { off: o.item || null, v: o.v > 0 ? o.v : ones[i].v, hands: 1 }); });
      for (const c of ones) if (!c.hands) Object.assign(c, { off: offKeep && offOk(baseOf(c.item), baseOf(offKeep)) ? offKeep : null, hands: 1 });
      const rows = two.concat(ones).sort((a, b) => b.v - a.v).slice(0, Math.max(1, +cfg.slotRows || 40));
      for (const row of rows) {
        const its = pairOf(row.item, row.off);
        row.gain = row.v / base0 - 1; row.dpsAdd = addDps(its); row.dps = dpsOf(goals[0], its); row.dropsOff = false;


        const rm = checkReq && attrLines(goals[0].r);
        row.short = rm ? its.filter(it => others0.has(it) && !missed0.has(it)).map(it => { const x = wearShort(GD, ch, rm, it); return x && Object.assign({ item: it }, x); }).filter(Boolean) : [];
        yield prog();
      }
      return { onlySlot: 'Weapons', above: aboveLevel(['MainHand', 'OffHand']), rows, worn: main0, wornOff: off0, base: base0, dps0: goals[0].base, empty: V(pairOf(null, null)), calcs, pooled, ms: Date.now() - t0, timedOut: late(), ilvl, vowMax, gearLevel, reqChecked: checkReq, scored, defWeight: defW, multi: multi && goals.length > 1, skills: goals.map(g => g.id), dropped, topKept: 0, ...slotInfo };
    }
    if (cfg.onlySlot) {
      const slot = cfg.onlySlot, K = Math.max(1, Math.round(+cfg.slotK || 8));
      collect = [];
      curPhase = phaseName(slot); curP = 0; yield prog();
      const mainB = baseOf(at(items, 'MainHand'));
      const r = yield* bestFor(slot, items, slot === 'OffHand' ? b => offOk(mainB, b) : null, K);
      const best = new Map();
      for (const c of collect) {

        const k = c.kind === 'unique' ? 'u:' + lc(c.item.unique) : c.kind === 'oathword' ? 'o:' + c.item.runes.join('+') : 'r:' + lc(c.item.base);
        const o = best.get(k); if (!o || c.v > o.v) best.set(k, c);
      }
      const worn = at(items, slot);

      const seen = new Set();
      const rows = [...best.values()].sort((a, b) => b.v - a.v).filter(c => {
        if (c.kind !== 'rare') return true;
        const k = c.v.toPrecision(9) + JSON.stringify(c.item.affixes.map(x => x.id).sort()) + c.item.runes.join();
        return !seen.has(k) && seen.add(k);
      }).slice(0, Math.max(1, +cfg.slotRows || 40));
      const trialOf = it => { let its = put(items, slot, it); if (slot === 'MainHand' && !offOk(baseOf(it), baseOf(at(its, 'OffHand')))) its = put(its, 'OffHand', null); return its; };
      for (const row of rows) { const set = trialOf(row.item).concat(row.rune || []); row.gain = row.v / base0 - 1; row.dpsAdd = addDps(set); row.dps = dpsOf(goals[0], set); row.dropsOff = slot === 'MainHand' && !!at(items, 'OffHand') && !at(trialOf(row.item), 'OffHand');
        const rm = checkReq && attrLines(goals[0].r);
        row.short = rm ? trialOf(row.item).filter(it => others0.has(it) && !missed0.has(it)).map(it => { const s = wearShort(GD, ch, rm, it); return s && Object.assign({ item: it }, s); }).filter(Boolean) : [];
        yield prog(); // up to 40 rows, a sheet or more each: in one piece they froze the page at the end (31 Dec 2026)
      }
      return { onlySlot: slot, above: aboveLevel([slot], slot === 'OffHand' ? b => offOk(mainB, b) : null), rows, worn, base: base0, dps0: goals[0].base, empty: V(put(items, slot, null)), calcs, pooled, ms: Date.now() - t0, timedOut: late(), ilvl, vowMax, gearLevel, reqChecked: checkReq, scored, defWeight: defW, multi: multi && goals.length > 1, skills: goals.map(g => g.id), dropped, topKept: r.kept, ...slotInfo };
    }






    if (cfg.reds) {
      const wornIdols = items.filter(i => i.slot === 'Idol'), idolLoss = new Map(), runesOn = items.filter(i => i.slot === 'DwarvenRune').length;
      const skip = { level: 0, weapon: 0, room: 0, blocked: 0 }, cands = [];
      curPhase = 'Your gear'; curP = 0; yield prog();
      if (wornIdols.length && cfg.reds.some(r => { const u = GD.uniques[lc(r.id)]; return u && (GD.bases[lc(u.BaseId)] || {}).Slot === 'Idol'; })) {
        yield* want(wornIdols.map(i => items.filter(x => x !== i)));
        for (const i of wornIdols) { idolLoss.set(i, base0 - V(items.filter(x => x !== i))); if (due()) yield prog(); }
      }

      const roomCache = {};
      const roomFor = b => {
        const w = b.Width || 1, h = b.Height || 1, k = w + 'x' + h; if (k in roomCache) return roomCache[k];
        const fits = out => firstLayout(wornIdols.filter(i => !out.includes(i)).map(sizeOfIdol).concat([[w, h]]));
        if (fits([])) return (roomCache[k] = []);
        let best = null, bl = Infinity;
        const byLoss = wornIdols.slice().sort((x, y) => idolLoss.get(x) - idolLoss.get(y)); // cheapest first, so most sets are cut before the layout check
        const go = (from, out, loss) => {
          for (let i = from; i < wornIdols.length; i++) {
            const o = out.concat([byLoss[i]]), l = loss + Math.max(0, idolLoss.get(byLoss[i]));
            if (l >= bl) break;
            if (fits(o)) { best = o; bl = l; } else if (o.length < 3) go(i + 1, o, l);
          }
        };
        go(0, [], 0);
        return (roomCache[k] = best);
      };
      for (const { id, ilvl: il } of cfg.reds) {
        const u = GD.uniques[lc(id)], b = u && GD.bases[lc(u.BaseId)]; if (!b) continue;
        if (blkU(u.Id)) { skip.blocked++; continue; }
        if (!lvOk(u.Level || b.Level)) { skip.level++; continue; }
        const it = { slot: b.Slot, base: b.Id, rarity: 'Unique', unique: u.Id, name: u.Name, level: il, quality: qOf(b), needs131: 1, affixes: [], runes: [] };
        rollUnique(it, uRoll);
        const places = [], place = (key, from, out) => { if (!uniqueIds(put(from, key, null), key).has(lc(u.Id))) places.push({ key, from, out: out || [] }); };
        if (b.Slot === 'Idol') {
          const out = roomFor(b); if (!out) { skip.room++; continue; }
          const from = items.filter(i => !out.includes(i)); place('Idol' + idolCount(from), from, out);
        } else if (b.Slot === 'DwarvenRune') {
          const n = Math.max(runesOn, +cfg.runeRoom || 0); if (!n) { skip.room++; continue; }
          for (let k = runesOn < n ? runesOn + 1 : 1; k <= Math.min(9, runesOn < n ? runesOn + 1 : runesOn); k++) place(k > 1 ? 'DwarvenRune' + k : 'DwarvenRune', items);
        } else if (b.Slot === 'MainHand' || b.Slot === 'OffHand') {
          const mb = baseOf(at(items, 'MainHand')), wield = b.Slot === 'OffHand' || mainOk(b);
          if (b.Slot === 'MainHand' && wield) { const ob = baseOf(at(items, 'OffHand')), off = ob && !offOk(b, ob); place('MainHand', off ? put(items, 'OffHand', null) : items, off ? [at(items, 'OffHand')] : []); }
          if ((b.Slot === 'OffHand' || oneHandWeapon(b) && wield && mb) && offOk(mb, b)) place('OffHand', items);
          if (!places.length) { skip.weapon++; continue; }
        } else if (b.Slot === 'Ring') { place('Ring1', items); place('Ring2', items); }
        else place(b.Slot, items);
        for (const p of places) cands.push(Object.assign(p, { u, il, it: Object.assign({}, it, { slot: realSlot(p.key) }) }));
      }
      const setOf = (c, it) => put(c.from, c.key, it);
      curPhase = 'Reds without Inlays'; curP = 0.02; yield prog();
      for (let i = 0; i < cands.length && !late(); i += 60) {
        const part = cands.slice(i, i + 60);
        yield* want(part.map(c => setOf(c, c.it)));
        for (const c of part) { c.v = V(setOf(c, c.it)); if (due()) yield prog(); }
      }
      const byRed = new Map();
      for (const c of cands) if (c.v > 0 && !(byRed.has(c.u.Id) && byRed.get(c.u.Id).v >= c.v)) byRed.set(c.u.Id, c);
      const list = [...byRed.values()].sort((a, b) => b.v - a.v), noDps = new Set(cands.map(c => c.u.Id)).size - list.length, rows = [];
      const side = Math.max(1, Math.round(+cfg.slotK || 8));
      for (let i = 0; i < list.length && !late(); i += side) {
        curPhase = 'Inlays (' + Math.min(list.length, i + side) + ' of ' + list.length + ' reds)'; curP = 0.05 + 0.95 * i / list.length; yield prog();
        const part = list.slice(i, i + side);
        const filled = !useVows ? part.map(c => ({ item: c.it })) : yield* together(part.map(c => (function* () { return yield* fillAffixes(c.from, c.key, c.it, true, { ilvl: c.il }); })()));

        if (useVows && late()) break;
        part.forEach((c, k) => rows.push(Object.assign(c, { item: filled[k].item })));
      }
      for (const row of rows) {
        const its = setOf(row, row.item);
        row.bare = row.v / base0 - 1; row.v = V(its); row.gain = row.v / base0 - 1; row.dpsAdd = addDps(its); row.dps = dpsOf(goals[0], its);
        row.was = [at(row.from, row.key)].filter(Boolean).concat(row.out);
        if (due()) yield prog();
      }
      rows.sort((a, b) => b.v - a.v);
      return { reds: true, rows: rows.map(r => ({ id: r.u.Id, key: r.key, item: r.item, out: r.out, was: r.was, v: r.v, bare: r.bare, gain: r.gain, dps: r.dps, dpsAdd: r.dpsAdd })), tried: cfg.reds.length, left: list.length - rows.length, noDps, skip,
        base: base0, dps0: goals[0].base, calcs, pooled, ms: Date.now() - t0, timedOut: late(), vowMax: useVows ? vowMax : 0, scored, defWeight: defW, multi: multi && goals.length > 1, skills: goals.map(g => g.id), dropped, ...slotInfo };
    }





    if (cfg.onlyItem) {
      const key = cfg.onlyItem.key, it0 = at(items, key);
      if (!it0) return { error: 'There is no item in that slot.' };
      curPhase = 'Choosing lines'; curP = 0; yield prog();
      const isU = it0.rarity === 'Unique';
      if (!canRefill(it0)) return { error: isU ? 'Set how many Inlays to try (1 or more).' : 'A normal item has no lines to choose. Set the rarity to Magic or Rare first.' };







      const gearKey = it0.slot !== 'Idol' && it0.slot !== 'DwarvenRune';

      function* fullFor(src) {
        const doOath = gearKey && !isU && src.rarity === 'Rare' && cfg.itemOath !== false && useOath && !(src.affixes || []).some(a => a.scar);
        const oldOath = doOath ? (src.affixes || []).find(a => a.oath) : null;
        let item = yield* refillItem(items, key, doOath ? Object.assign({}, src, { affixes: src.affixes.filter(a => !a.oath) }) : src);
        if (doOath && !late()) {
          const o = yield* fillOath(items, key, item, V(put(items, key, item)));
          let best = o.item, bv = o.v;
          if (oldOath && affixesFor(baseOf(item)).some(af => lc(af.Id) === lc(oldOath.id)) && !item.affixes.some(a => (GD.affixes[lc(a.id)] || {}).Group === (GD.affixes[lc(oldOath.id)] || {}).Group)) {
            const keepOld = Object.assign({}, item, { affixes: item.affixes.concat([oldOath]) }), x = V(put(items, key, keepOld));
            if (x >= bv) { best = keepOld; bv = x; }
          }
          item = best;
        }
        const sockN = gearKey && cfg.itemRunes !== false && useRunes ? (isU ? (src.runes || []).length : Math.max((src.runes || []).length, rareSockets(baseOf(src)))) : 0;
        if (sockN > 0 && !late()) {
          curPhase = 'Choosing runes';
          const withOld = V(put(items, key, item)), bare = Object.assign({}, item, { runes: [] });
          const r = yield* fillRunes(items, key, bare, V(put(items, key, bare)), sockN);
          if (r.v > withOld * (1 + MIN_GAIN)) item = r.item;
        }
        return { item, v: V(put(items, key, item)) };
      }






      const own0 = baseOf(it0), cands = [it0];
      if (cfg.itemBase && gearKey && own0) {
        const mainB = baseOf(at(items, 'MainHand')), offB = baseOf(at(items, 'OffHand'));
        const baseOk = b => b !== own0 && lvOk(b.Level) && !baseBan(b) && (key === 'MainHand' ? mainOk(b) && offOk(b, offB) : key === 'OffHand' ? offOk(mainB, b) && (!oneHandWeapon(b) || mainOk(b)) : true);
        let list;
        if (isU) { const u = GD.uniques[lc(it0.unique)], ub = u && GD.bases[lc(u.BaseId)]; list = (ub && ub !== own0 && fitsSlot(ub, key) && baseOk(ub) ? [ub] : []).concat(markOk && ub ? markGroups(ub, key, baseOk).flat() : []); }
        else { const l = baseList(key).filter(b => baseOk(b) && !isAshen(b)); list = defW > 0 ? l : distinct(l).filter(b => sig(b) !== sig(own0)); }
        const poolOf = (b, it) => new Set((isU && typeof cfg.vowLines === 'function' ? cfg.vowLines(realSlot(key), b, it) : affixesFor(b)).map(af => lc(af.Id)));
        const moved = b => { const it = Object.assign({}, it0, { base: b.Id }), p = poolOf(b, it);
          it.affixes = (it0.affixes || []).filter(a => a.id.startsWith('unique:') || a.scar || p.has(lc(a.id)));
          if (!isU) it.runes = (it0.runes || []).slice(0, runeSlots(b));
          return it; };
        curPhase = 'Choosing a base';






        const v0 = V(put(items, key, it0)), n0 = (it0.affixes || []).length, r0 = (it0.runes || []).length;
        const sc = [];
        yield* want(list.map(b => put(items, key, moved(b))));
        for (const b of list) { if (late()) break; const it = moved(b); sc.push({ it, b, v: V(put(items, key, it)), all: it.affixes.length === n0 && (it.runes || []).length === r0 }); if (due()) yield prog(); }
        sc.sort((p, q) => q.v - p.v);
        const took = [];
        for (const s of sc) {
          if (took.length >= 3) break;
          if (!isU) { if (s.v > 0) cands.push(s.it); took.push(s); continue; }
          if (!(s.v > 0) || (s.all && s.v <= v0 * (1 + MIN_GAIN))) continue;
          if (took.some(t => sig(t.b) === sig(s.b) && Math.abs(s.v - t.v) <= t.v * MIN_GAIN)) continue;
          took.push(s); cands.push(s.it);
        }
      }
      let item = it0, bestV = -1;
      const fulls = yield* together(cands.map(src => (function* () {
        if (src !== it0 && late()) return null;
        curPhase = src === it0 ? 'Choosing lines' : 'Trying ' + (baseOf(src) || {}).Name;
        return yield* fullFor(src);
      })()));
      for (const f of fulls) if (f && f.v > bestV * (1 + MIN_GAIN)) { item = f.item; bestV = f.v; }


      if (isU && !late()) {
        const re = Object.assign({}, it0, { affixes: (it0.affixes || []).slice() }), rv = yield* vowOrder(items, key, re, V(put(items, key, re)), false);
        if (rv > bestV * (1 + MIN_GAIN)) { item = re; bestV = rv; }
      }
      const withIt = put(items, key, item), v = Vnow(withIt); // afresh: its sheet's lines are read just below
      const rm = checkReq && attrLines(goals[0].r);
      const short = rm ? withIt.filter(i => i !== item && !missed0.has(i)).map(i => { const s = wearShort(GD, ch, rm, i); return s && Object.assign({ item: i }, s); }).filter(Boolean) : [];
      return { onlyItem: key, item, v, v0: base0, gain: v / base0 - 1, better: v > base0 * (1 + MIN_GAIN), dps0: goals[0].base, dps: dpsOf(goals[0], withIt), short, calcs, pooled, ms: Date.now() - t0, timedOut: late(), ilvl, vowMax, scored, defWeight: defW, multi: multi && goals.length > 1 };
    }
    const runesOn = items.filter(i => i.slot === 'DwarvenRune').length;
    if (cfg.runesOnly > 0) {
      let left = Math.round(cfg.runesOnly);

      for (const slot of freeSeats(items)) { if (left <= 0) break; const rune = yield* seatRune(items, slot); if (rune) { items = items.concat([rune]); left--; } }
      for (let k = items.filter(isRune).length + 1, last = k + left; k < last && !late(); k++) {
        const key = k > 1 ? 'DwarvenRune' + k : 'DwarvenRune', r = yield* bestFor(key, items, null, 3);
        if (!r.item || !(r.v > V(items) * (1 + MIN_GAIN))) break;
        items = put(items, key, r.item);
      }
      return { runesOnly: true, items, runes: items.filter(i => i.slot === 'DwarvenRune'), base: base0, value: V(items), calcs, pooled, ms: Date.now() - t0 };
    }
    if (cfg.listAll) {
      const list = []; for (const slot of ['MainHand', 'OffHand', ...SINGLE]) if (!locks[slot] && slot !== 'DwarvenRune') list.push(...(yield* bestFor(slot, items, slot === 'OffHand' ? b => offOk(baseOf(at(items, 'MainHand')), b) : null, 1)));
      return { listAll: true, list, base: base0 };
    }
    const SLOTS = SINGLE.concat(dwTier ? Array.from({ length: Math.max(0, runesOn - 1) }, (_, i) => 'DwarvenRune' + (i + 2)) : runesOn > 1 ? ['DwarvenRune2'] : []);
    const total = 1 + SLOTS.length + (idolN ? 1 : 0);
    let done = 0;
    const apply = (slot, r, tag) => { if (r.item !== at(items, slot)) items = put(items, slot, r.item); if (r.rune) items = items.concat([r.rune]); items = dropLoose(items); };

    const moreRunes = () => items.filter(isRune).map((_, i) => runeKey(i + 1)).filter(k => !SLOTS.includes(k));



    if (cfg.onlyIdols && idolN) {
      curPhase = 'Idols'; curP = 0; yield prog();
      const r = yield* bestIdols(items);
      items = r.items; idolLayout = r.layout; idolCells = r.cells;
    }
    for (let pass = 0; pass < (cfg.onlyIdols ? 0 : PASSES); pass++) {
      const K = pass === 0 ? 5 : 3, before = V(items);
      if (pass > 0 && late()) break;
      if (Date.now() - t0 > (deadline - t0) * 0.55) rush = true;

      curPhase = 'Pass ' + (pass + 1) + ' · weapons'; curP = (pass * total) / (PASSES * total); yield prog();
      {
        const main0 = at(items, 'MainHand'), off0 = at(items, 'OffHand');
        let bestSet = { v: V(items), items };
        const consider = its => { const v = V(its); if (v > bestSet.v * (1 + MIN_GAIN)) bestSet = { v, items: its }; };
        const lockM = locks.MainHand && main0, lockO = locks.OffHand && off0 && !twoHanded(baseOf(main0)) ? off0 : null;

        if (lockM) {
          let its = items;
          const M = yield* bestFor('MainHand', its, null, K); its = put(its, 'MainHand', M.item);
          const mb = baseOf(M.item);
          if (!twoHanded(mb) || mb.Class === 'Bow') { const o = yield* bestFor('OffHand', its, b => offOk(mb, b), K); its = put(its, 'OffHand', o.item); }
          consider(its);
        }

        const A = lockM || lockO ? {} : yield* bestFor('MainHand', put(items, 'OffHand', null), b => twoHanded(b), K);
        if (A.item && twoHanded(baseOf(A.item))) {
          let its = put(put(items, 'OffHand', null), 'MainHand', A.item);
          if (baseOf(A.item).Class === 'Bow') { const o = yield* bestFor('OffHand', its, b => offOk(baseOf(A.item), b), K); its = put(its, 'OffHand', o.item); }
          consider(its);
        }

        if (!late() && !lockM) {
          let its = put(items, 'OffHand', off0 && !twoHanded(baseOf(main0)) ? off0 : null);
          const B = yield* bestFor('MainHand', its, b => !twoHanded(b) && (!lockO || offOk(b, baseOf(lockO))), K);
          if (B.item && !twoHanded(baseOf(B.item))) {
            its = put(its, 'MainHand', B.item);
            const o = yield* bestFor('OffHand', its, b => offOk(baseOf(B.item), b), K);
            its = put(its, 'OffHand', o.item);
            const B2 = yield* bestFor('MainHand', its, b => !twoHanded(b) && (!lockO || offOk(b, baseOf(lockO))), 2);
            if (B2.item) its = put(its, 'MainHand', B2.item);
            consider(its);
          }
        }
        items = bestSet.items;

        { const m = baseOf(at(items, 'MainHand')), o = baseOf(at(items, 'OffHand')); if (o && !offOk(m, o)) items = put(items, 'OffHand', null); }
      }
      done = 1;
      for (const slot of SLOTS) {
        if (isRune({ slot: realSlot(slot) }) && !at(items, slot) && freeSeats(items).length) continue; // filled below, for the socket it goes into
        if (late()) break;
        curPhase = 'Pass ' + (pass + 1) + ' · ' + phaseName(slot); curP = (pass * total + done) / (PASSES * total); yield prog();
        const r = yield* bestFor(slot, items, null, K);
        apply(slot, r); done++;
      }
      for (const slot of moreRunes()) { if (late()) break; apply(slot, yield* bestFor(slot, items, null, K)); }
      for (const slot of freeSeats(items)) { const rune = yield* seatRune(items, slot); if (rune) items = items.concat([rune]); } // a locked red's own socket
      if (idolN && !late()) {
        curPhase = 'Pass ' + (pass + 1) + ' · idols'; curP = (pass * total + done) / (PASSES * total); yield prog();
        const r = yield* bestIdols(items);

        if (pass === 0 || r.v > V(items) * (1 + MIN_GAIN)) { items = r.items; idolLayout = r.layout; idolCells = r.cells; }
        done++;
      }
      const after = V(items);
      if (!(idolN && pass === 0) && after < before * 1.002) break; // a pass that gains under 0.2% ends the search
    }


    const value = V(items);



    const dpsEnd = scored ? dpsV(items) : 0;
    const dpsGainOf = alt => { if (!scored || !(dpsEnd > 0)) return null; const d = dpsV(alt); return d > 0 ? dpsEnd / d - 1 : null; };
    const out = [];
    const runesMore = moreRunes();
    if (poolOn && !cfg.onlyIdols) yield* want(['MainHand', 'OffHand', ...SLOTS, ...runesMore].flatMap(slot => {
      const it = at(items, slot), was = at(ch.items || [], slot);
      return !it && !was ? [] : (it ? [put(items, slot, null)] : []).concat(JSON.stringify(it) !== JSON.stringify(was) ? [put(items, slot, was)] : []);
    }));
    for (const slot of cfg.onlyIdols ? [] : ['MainHand', 'OffHand', ...SLOTS, ...runesMore]) {
      const it = at(items, slot), was = at(ch.items || [], slot);
      if (!it && !was) continue;
      const worth = it ? 1 - V(put(items, slot, null)) / value : 0;
      const changed = JSON.stringify(it) !== JSON.stringify(was);

      out.push({ slot, locked: locks[slot] || '', item: it, was, worth, changed, gain: changed ? value / (V(put(items, slot, was)) || value) - 1 : 0, dpsGain: changed ? dpsGainOf(put(items, slot, was)) : null });
    }


    const worn = s => at(ch.items || [], s);
    for (const o of out) if (o.changed && o.item) {
      if (o.slot === 'MainHand') o.dropsOff = !!worn('OffHand') && !offOk(baseOf(o.item), baseOf(worn('OffHand')));
      if (o.slot === 'OffHand') o.needsMain = !!worn('MainHand') && !offOk(baseOf(worn('MainHand')), baseOf(o.item));
    }

    if (idolN) {
      const was = (ch.items || []).filter(i => i.slot === 'Idol'), now = items.filter(i => i.slot === 'Idol');




      const bare = i => { const c = Object.assign({}, i); delete c.gx; delete c.gy; return JSON.stringify(c); };
      const pair = new Array(now.length).fill(null), left = was.slice();
      const take = (k, ok) => { const j = left.findIndex(ok); if (j >= 0) pair[k] = left.splice(j, 1)[0]; };
      now.forEach((it, k) => take(k, w => bare(w) === bare(it)));
      now.forEach((it, k) => { if (!pair[k]) { const [sw, sh] = sizeOfIdol(it); take(k, w => { const [ww, wh] = sizeOfIdol(w); return ww === sw && wh === sh; }); } });
      now.forEach((it, k) => { if (!pair[k]) take(k, () => true); });
      for (let k = 0; k < now.length + left.length; k++) {
        const it = now[k] || null, w = k < now.length ? pair[k] : left[k - now.length], key = 'Idol' + k;
        const changed = !it || !w || bare(it) !== bare(w);
        out.push({ slot: 'Idol', label: 'Idol ' + (k + 1), item: it, was: w, worth: it ? 1 - V(put(items, key, null)) / value : 0, changed, gain: changed && it ? value / (V(put(items, key, w)) || value) - 1 : 0, dpsGain: changed && it ? dpsGainOf(put(items, key, w)) : null });
      }
    }
    const skills = goals.map(gl => { const v = dpsOf(gl, items); return { id: gl.id, w: gl.w, base: gl.base, value: v, gain: gl.base > 0 ? v / gl.base - 1 : 0 }; });


    const linesEnd = attrLines(goals[0].r);
    if (checkReq && lines0 && linesEnd) for (const o of out) if (o.changed && o.item && !missed0.has(o.item)) {
      const sh = attrShort(GD, o.item, attrsWithout(GD, ch, lines0, sourceKey(o.item)), ch.classId);
      if (sh) o.needs = Object.assign(sh, { withSet: attrsWithout(GD, ch, linesEnd, sourceKey(o.item))[sh.attr] });
    }
    const above = aboveLevel((cfg.onlyIdols ? [] : ['MainHand', 'OffHand', ...SLOTS].filter(s => locks[s] == null)).concat(idolN ? ['Idol'] : []));
    const blocked = checkReq && !others0 && linesEnd ? wearBlocked(GD, ch, linesEnd, items, held0) : [];
    return { base: base0, value, gain: value / base0 - 1, above, items, blocked, slots: out, calcs, pooled, ms: Date.now() - t0, timedOut: late(), ilvl, vowMax, gearLevel, reqChecked: checkReq, attrs: { before: attr0 || null, after: ((goals[0].r || {}).hero || {}).attributes || null }, idolN, idolCells, idolLayout, skills, dropped, multi: multi && goals.length > 1,
      scored, defWeight: defW, maxRes: wantRes, resTarget, def: scored ? { before: def0, after: cfg.defence(items) } : null };
  }

  const api = { optimize, itemNeeds, attrShort, attrsWithout, wearShort, wearBlocked, evalSet, DMG_KINDS, kindGroups, kindFilter, kindsWith };
  root.BOGearOpt = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

;





























(function (root) {
  'use strict';
  const isNode = typeof process !== 'undefined' && !!(process.versions && process.versions.node) && typeof window === 'undefined' && typeof importScripts === 'undefined';


  function evalTree(S, GD, ctx, passives, oaths, dragon) {
    return { d: ctx.goals.map(g => {
      const r = S.sheetOf(GD, Object.assign({}, ctx.ch, { passives, oaths }, dragon ? Object.assign({ dragonNodes: dragon.nodes, dragonAspect: dragon.aspect }, dragon.lineage != null ? { dragonLineage: dragon.lineage } : null) : null), g.id, g.opt);
      return r && r.dps > 0 ? r.dps : 0;
    }) };
  }


  function serve() {
    let S, GD, GEAR, post, ctxs = new Map(), store = new Map();
    const gear = () => GEAR || (GEAR = isNode ? require('./gearopt.js') : root.BOGearOpt);
    const on = m => {
      if (m.init) {
        if (isNode) { S = require(m.init.sim); GD = JSON.parse(require('fs').readFileSync(m.init.gd, 'utf8')); }
        else { GD = m.init.GD; S = root.BOBuild125; }
        S.ready(GD);
        post({ ready: true, stamp: root.BO_SIM_STAMP || '' }); return;
      }
      if (m.ctx) { ctxs.set(m.ctx.id, m.ctx.v); if (ctxs.size > 4) ctxs.delete(ctxs.keys().next().value); return; }
      if (m.jobs) {
        const ctx = ctxs.get(m.cid), out = [];
        if (ctx) { ctxs.delete(m.cid); ctxs.set(m.cid, ctx); } // the one in use stays: the tree's node values make new ones while a search runs
        if (m.wipe) store.clear();
        const items = p => p.map(e => { if (typeof e === 'number') return store.get(e); store.set(e[0], e[1]); return e[1]; });
        for (const p of m.jobs) { let a = null; try { a = ctx.kind === 'gear' ? gear().evalSet(S, GD, ctx, items(p.items), p.chk, p.held) : Array.isArray(p) ? evalTree(S, GD, ctx, p, m.oaths, m.dragon) : evalTree(S, GD, ctx, p.passives, p.oaths, m.dragon); } catch (e) { a = null; } out.push(a); }
        post({ id: m.id, out });
      }
    };
    if (isNode) { const { parentPort } = require('worker_threads'); post = x => parentPort.postMessage(x); parentPort.on('message', on); }
    else { post = x => root.postMessage(x); root.onmessage = e => on(e.data); }
  }


  function defaultThreads() {
    let n = 4;
    try { n = isNode ? require('os').cpus().length : (root.navigator && root.navigator.hardwareConcurrency) || 4; } catch (e) { /* keep 4 */ }
    return Math.max(1, Math.min(6, n - 2)); // two cores stay free for the page and the rest of the machine
  }
  function create(o) {
    o = o || {};
    const threads = Math.max(1, Math.min(16, (o.threads | 0) || defaultThreads()));
    const workers = [], calls = new Map(); let nextId = 1, nextCtx = 1, dead = false, url = null;
    const ctxIds = new WeakMap(), itemIds = new WeakMap(); let nextItem = 1;



    const pack = (w, j) => {
      return { chk: j.chk, held: j.held, items: j.items.map(it => { let id = itemIds.get(it); if (!id) itemIds.set(it, id = nextItem++); if (w.known.has(id)) return id; w.known.add(id); return [id, it]; }) };
    };
    const fail = () => { dead = true; for (const c of calls.values()) c(null); calls.clear(); };



    const storeMax = o.storeMax > 0 ? o.storeMax : 20000; // items a worker keeps before its store is emptied (a test sets it low)
    const touch = (w, cid) => { w.sent.delete(cid); w.sent.add(cid); };
    const mk = () => {
      const w = { sent: new Set(), known: new Set(), ready: null, post: null, end: null };
      let ok; w.ready = new Promise(r => { ok = r; }); w.ok = () => ok(false);
      const onMsg = m => { if (m && m.ready) { if (o.stamp && m.stamp !== o.stamp) { ok(false); return fail(); } return ok(true); } const c = m && calls.get(m.id); if (c) { calls.delete(m.id); c(m.out); } };
      if (isNode) {
        const { Worker } = require('worker_threads');
        const t = new Worker(__filename, { workerData: { boSimPool: true } });
        t.on('message', onMsg); t.on('error', () => { ok(false); fail(); });
        w.post = x => t.postMessage(x); w.end = () => t.terminate();
        w.post({ init: { sim: o.sim || require('path').join(__dirname, 'build125.js'), gd: o.gd } });
      } else {
        if (!o.url) url = url || URL.createObjectURL(new Blob([o.source, '\n;BOSimPool.serve();'], { type: 'text/javascript' }));
        const t = new Worker(o.url || url);
        t.onmessage = e => onMsg(e.data); t.onerror = () => { ok(false); fail(); };
        w.post = x => t.postMessage(x); w.end = () => t.terminate();
        w.post({ init: { GD: o.GD } });
      }
      return w;
    };

    const wake = () => { if (dead || workers.length) return; try { for (let i = 0; i < threads; i++) workers.push(mk()); } catch (e) { dead = true; } };
    const rest = () => { for (const w of workers.splice(0)) { try { w.end(); } catch (e) { /* gone */ } } stats.rests++; };
    const stats = { batches: 0, jobs: 0, ms: 0, rests: 0, used: 0 };
    let running = 0, idleTimer = 0;
    const idle = () => {
      if (!(o.idleMs > 0) || isNode && !o.idleNode) return;
      clearTimeout(idleTimer);
      idleTimer = setTimeout(() => { if (!running && !dead) rest(); }, o.idleMs);
      if (idleTimer && idleTimer.unref) idleTimer.unref();
    };



    const locks = (() => { try { const l = !isNode && o.share && root.navigator && root.navigator.locks; return l && l.request && l.query ? l : null; } catch (e) { return null; } })();
    const budget = Math.max(1, (o.budget | 0) || threads);
    let free = null, asking = null, freeTimer = 0, askedAt = 0, mine = threads;
    const letGo = () => { if (free) { free(); free = null; } askedAt = 0; };
    async function allowed() {
      if (!locks) return threads;
      clearTimeout(freeTimer);
      try {
        if (!free) { // one request, however many searches ask at once
          if (!asking) asking = new Promise(got => { locks.request(o.share, { mode: 'shared' }, () => new Promise(r => { free = r; asking = null; askedAt = 0; got(); })).catch(() => { asking = null; got(); }); });
          await asking;
        }
        if (Date.now() - askedAt > 1000) {
          const held = ((await locks.query()).held || []).filter(l => l.name === o.share);
          const tabs = Math.max(1, new Set(held.map(l => l.clientId)).size);
          mine = Math.max(1, Math.min(threads, Math.floor(budget / tabs))); askedAt = Date.now();
        }
      } catch (e) { mine = threads; }
      return mine;
    }
    const done = () => { if (--running) return; idle(); if (locks) { clearTimeout(freeTimer); freeTimer = setTimeout(() => { if (!running) letGo(); }, 2000); } };

    async function run(req) {
      if (dead || !req || !req.need || !req.need.length) return null;
      running++; clearTimeout(idleTimer);
      try { return await run1(req, await allowed()); } finally { done(); }
    }
    async function run1(req, use) {
      wake(); if (dead) return null;
      const t0 = Date.now(); stats.used = Math.min(use, workers.length);
      let cid = ctxIds.get(req.ctx); const fresh = !cid; if (fresh) ctxIds.set(req.ctx, cid = nextCtx++);
      const n = req.need.length, got = new Array(n); let at = 0;

      const share = Math.max(1, Math.min(8, Math.ceil(n / (workers.length * 3))));
      const one = async w => {
        if (!(await w.ready)) return;
        while (at < n && !dead) {
          const from = at, to = at = Math.min(n, at + share), id = nextId++;
          const out = await new Promise(res => { calls.set(id, res); try { if (!w.sent.has(cid)) { w.post({ ctx: { id: cid, v: req.ctx } }); w.sent.add(cid); if (w.sent.size > 4) w.sent.delete(w.sent.values().next().value); } touch(w, cid);
            const msg = { id, cid, oaths: req.oaths, dragon: req.dragon }; if (w.known.size > storeMax) { w.known.clear(); msg.wipe = true; } msg.jobs = req.need.slice(from, to).map(j => j.items ? pack(w, j) : j.oaths ? { passives: j.passives, oaths: j.oaths } : j.passives); w.post(msg); } catch (e) { calls.delete(id); fail(); res(null); } });
          if (!out) return;
          for (let i = 0; i < out.length; i++) { got[from + i] = out[i]; if (out[i] == null) stats.empty = (stats.empty || 0) + 1; }
        }
      };
      await Promise.all(workers.slice(0, Math.max(1, use)).map(one));
      stats.batches++; stats.jobs += n; stats.ms += Date.now() - t0;
      return dead ? null : got;
    }

    const close = () => { fail(); for (const w of workers) if (w.ok) w.ok(); clearTimeout(idleTimer); clearTimeout(freeTimer); letGo(); for (const w of workers) { try { w.end(); } catch (e) { /* gone */ } } if (url) { try { URL.revokeObjectURL(url); } catch (e) { /* fine */ } } };
    return { threads, run, close, stats, get dead() { return dead; }, get awake() { return workers.length; } };
  }



  async function drive(gen, pool, onStep, sliceMs) {
    const pause = () => new Promise(r => setTimeout(r, 0));
    let t = Date.now();
    for (;;) {
      const r = gen.next();
      if (r.done) return r.value;
      const v = r.value;
      if (v && v.need) { v.got = pool ? await pool.run(v) : null; t = Date.now(); continue; }
      if (v && onStep && onStep(v) === false) return undefined;
      if (sliceMs && Date.now() - t >= sliceMs) { await pause(); t = Date.now(); }
    }
  }



  const home = typeof document !== 'undefined' && document.currentScript && document.currentScript.src || '';
  const api = { create, drive, serve, evalTree, defaultThreads, home };
  root.BOSimPool = api;
  if (typeof module !== 'undefined') module.exports = api;
  if (isNode) { try { const wt = require('worker_threads'); if (!wt.isMainThread && wt.workerData && wt.workerData.boSimPool) serve(); } catch (e) { /* no worker_threads */ } }
})(typeof window !== 'undefined' ? window : globalThis);

;BOSimPool.serve();
