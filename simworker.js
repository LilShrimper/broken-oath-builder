self.BO_SIM_STAMP = '49188ab68094';




(function (root) {
  'use strict';
  const DT = ['Physical', 'Fire', 'Cold', 'Lightning', 'Poison'];
  const CONVERT_ORDER = ['Physical', 'Lightning', 'Cold', 'Fire', 'Poison'];



  const ELEMENTS = ['Fire', 'Cold', 'Lightning'];
  const isNoElem = m => m.stat === 'Keystone' && m.mode === 'Flag' && (m.tags || []).includes('NoElemental');
  const lc = s => String(s == null ? '' : s).toLowerCase();
  const RESIST_FLOOR = -100; // the lowest an enemy's resistance counts after cuts and penetration (see mitig in calcSkill)



  let AUDIT_OFF = null;
  const auditDrop = m => AUDIT_OFF !== null && !!m && (AUDIT_OFF.has('stat:' + m.Stat) || (m.Tags || []).some(t => AUDIT_OFF.has('tag:' + t)));
  const auditOff = k => AUDIT_OFF !== null && AUDIT_OFF.has(k);

  const cocAnySkill = GD => bSwitch(GD, 'r100.BUGS.bCocTurn100', false) || /fires off your skills' crits/i.test((GD.supports.cast_on_crit || {}).Description || '');




  const cocChains = GD => apiBuildAtLeast(GD, 103, '2026-12-05T12');

  const TRAP_HOSTS = ['totem_support', 'arrow_totem'];
  const clamp = (x, a, b) => Math.max(a, Math.min(b, x));
  const sum = a => a.reduce((s, x) => s + x, 0);


  const NON_DAMAGE = new Set(['Life', 'Mana', 'EnergyShield', 'Armour', 'Evasion', 'Defences', 'Block', 'Resist', 'MaxResist',






    'EntropyShare', 'EntropyMore', 'EntropyMulti', 'EntropyMarkedMulti', 'EntropyDelay', 'EntropyCascade', 'EntropySlam', 'EntropySlamMore', 'EntropySlamReach', 'EntropySheathe',
    'EntropySheatheReach', 'EntropyFade', 'EntropyCrit', 'EntropyCritMore', 'EntropyMarks', 'EntropyMarksFewer', 'EntropyMarksKept', 'EntropyVow', 'EntropyVowRest', 'EntropyVowReach',
    'EntropyCorpse', 'EntropyCorpseReach', 'EntropyHunger', 'EntropyHallowSooner', 'EntropyGrievance', 'ChaosPen', 'BurstGen', 'NeverCrit',





    'ItemOathWard114', 'EsLeechInstantVsBurning113', 'EsLeechMoreInHallowed113', 'EvadeRestoreLife113', 'EvasionAsEnergyShield113', 'EvasionMoreMoving113',
    'LeechVsSentenced114', 'MistLeech', 'NoSlow', 'RarityPerHardMod', 'VaultResetOnRareKill113', 'SigilDrop', 'CoreStreak', 'CatacombStack',
    'ChainNoLossVsShocked113', 'ChainToSentenced114', 'ThrowLeap', 'ThrowKeep', 'CrescentFork', 'CloudDrift', 'VoidFeeds', 'VowLock', 'WoeOnSkillHit114',
    'ShockDurVsSentenced114', 'PersistReservation',
    'ManaBeforeLife', 'ShatterOnKill', 'LeechVsBleeding113', 'MaxBlock113', 'BlockRestorePct113', 'ShockDurVsUnique113', 'PierceBleed113',
    'LifeRegen', 'LifeRegenPct', 'ManaRegen', 'MinionReservation', 'LifeLeech', 'ManaLeech', 'LifeOnKill', 'LifeOnKillPct', 'ManaOnKill', 'ManaOnHit', 'LifeOnBlock',
    'MoveSpeed', 'ChannelMoveFull124', 'GoldFind', 'ItemRarity', 'EsRecharge', 'EsRechargeDelay', 'DamageTaken', 'PhysTakenAsElemental', 'ManaCost',
    'Reservation', 'StunKnockback', 'Str', 'Dex', 'Int', 'Attributes', 'MinionLife', 'TotemLife', 'ChannelCostLess', 'Area',
    'Chains', 'Pierce', 'Fork', 'ChillEffect', 'FreezeDuration', 'SkillDuration', 'CurseLimit', 'MinionCap', 'MinionSpeed',
    'Phys70', 'BloodlustDuration', 'BloodlustMax', 'BloodlustOnKill', 'BloodlustOnBossCrit', 'MinionGuard', 'MinionHunt', 'MinionDeathRecover', 'SkyfallDelay', 'TrapRearm',
    'ConduitCostPct', 'ConduitInterval', 'EngineHoldInRupture', 'EngineHoldWhileSentenced', 'Woebringer', 'PassSentence',


    'WoeOnHit', 'WoeLinger', 'CurseMore',
    'BloodMagic', 'LifeLeech', 'Dragonling', 'ShockSpreadOnKill', 'IgniteSpreadOnKill', // IgniteSpreadOnKill: Kindling Rod (build 85), a pack effect like the Shock spread




    'FortifyMax', 'FortifyEffect', 'CryFury', 'PotionSpendFury', 'CryLinger', 'BannerStartValour', 'BannerKeepValour', 'VowReserveLess',
    'AuraDrainLess', 'PoisonSpreadOnKill', 'HeraldKillRadius',

    'TrapChainRadius', 'OrbitMax',

    'BannerEffect',

    'ManaOnKillPct', 'MoveSpeedOnKill',


    'EsRechargeKeep', 'MarkJump', 'CorpseKeepMinion',
    'MoveUseCostPct124', // The Roadless Stride: each movement use costs life and ES (24 Nov 2026)
    'DexLife', // Wind Dancer: "+{v} to maximum Life for every 10 Dexterity" (statText)





    'MinionLifeRegen', 'MinionLifeOnKill', 'EnergyShieldLeech', 'LifeCap124', 'ScabEs124', 'NoMoveSkill124', 'PlantedLess124', 'CritRestoreLife113',
    'SlimeBurst124', 'ReqReduce', 'ManaOnHitPct', 'TrigLifePct', 'ArmourVsElementalPct113', 'WaveCount', 'MarkOnCrit',
    'ChestArmourMore113', 'ManaAsEnergyShield',



    'FreeCrownsNG', 'FlaskEffect']);




  const ONE_ENEMY = new Set(['FissureSpikes', 'CorpsePyre', 'BleedBurst', 'FuryOnKill59', 'CorpseFury', 'FeastTop', 'FeastSec', 'PyreSaint', 'SpectralRise',
    'ChainJumpMore', 'DeathBurst', 'PyreChain', 'PyreChainShare', 'ShockArc103', 'ShockArcCount103', 'IgniteLeap103', 'IgniteLeapCount103', 'IgniteSpreadTick', 'TrapSeed76', 'DamageVsFullLife',
    'FlaskLeech_SR29',





    'Boltwheel', 'Sunpath', 'BrassPhalanx',




    'BombWait', 'MoveSetOff', 'BombFuse', 'SetOff117', 'MinionLob', 'BladeWake']);

  const HANDLED = new Set(['HitOnlyMore1', 'HitOnlyMore', 'PyreBlockTick30', 'CritMore29', 'NoCritBonus29', 'DexCritMultiPer10', 'CritMultiPer1000Evasion', 'DexEvasionGrantLess', 'StrArmourGrantLess', 'IntEsGrantLess', 'CryDamageBuff', 'GolemRoom', 'ItemOathInc114', 'MinionNeverCrit29', 'CutRamp_SR29', 'FlaskBlades_SR29', 'TotemCountInc29', 'MinionOneKind', 'GolemLifeMore', 'RepeatOwnDamage', 'StrMeleeMore', 'RuthlessBlow', 'Afterimages', 'MaimOnHit', 'MarkOnHit', 'MarkMax', 'UnravelOnHit', 'MarkEffect', 'Damage', 'AddedDamage', 'Convert', 'DamageAsExtra', 'CritChance', 'CritMulti', 'CastSpeed', 'AttackSpeed',
    'Cooldown', 'Repeats', 'Projectiles', 'Penetration', 'SkillLevel', 'PoisonChance', 'PoisonDamage', 'IgniteChance', 'IgniteDamage', 'BleedChance', 'BleedDamage',
    'DotMulti', 'AilmentDuration', 'CurseEffect', 'Str', 'Dex', 'Int', 'Attributes', 'GrantSupport', 'SkyfallRepeat', 'OrbitCount',
    'ShockChance', 'ShockEffect', 'ShockStacks', 'ArmourMore', 'LowLifeMore', 'CullingStrike', 'Keystone', 'BrandCount', 'IntSpellMore',

    'EvasionMore', 'EnergyShieldMore', 'LifeMore', 'BlockMore', 'TrapCount', 'OrbitRate', 'TickRate', 'SparkRate', 'BlockToDamage',

    'LeechingMore', 'ChilledLightningMore', 'FocusVolley', 'FocusShare', 'OrbCount', 'OrbRate',

    'PoisonBurst76',


    'KindlingOnKill', 'ChannelRepeats', 'TrapChainLink', 'ValourMax',

    'KindlePct', 'Gravesown',

    'WoeWeave103', 'WoeWeaveLess103', 'BleedTear103', 'HeraldFocus103', 'MinionQuarry103', 'MinionQuarryLess103',

    'DexAttackMore', 'ChannelRamp', 'OrbitMovingDamage', 'CooldownRecovery', 'VowEffect', 'HeraldEffect', 'TrogNote100', 'BleedStacks', 'BallistaVolley76', 'GolemAuraStack76',

    'AfterimageDamage',

    'HallowStill',

    'CritVsChilled113', 'IgniteVsUnique113', 'SureCritVsSentenced113', 'SpellCritVsFaltering113', 'BallistaVsSentenced113', 'BleedDotVsSentenced113', 'HeraldEffectPerHerald113',

    'AspectEffect124', 'SplitAspect124', 'PoisonNoExpire124', 'BellToll124', 'BladeVolley124', 'HammerChorus124', 'SpikeErupt124', 'PierceMore124',



    'ManaMore', 'SpeedMore', 'CastSpeedMore', 'TotemCountMore', 'ItemOath114', 'ManaAsAddedLightning113', 'ManaAsAddedCold114', 'ManaAsAddedFire114', 'ArmourAsAddedHolyPermille113', 'IgniteStacks',



    'Feed85_FuryCharges', 'Feed85_MaimEffect', 'Feed85_IgniteStacks', 'Feed85_MarkStacks', 'Feed85_ChillEffect', 'Feed85_PoisonChance',
    'Feed85_ExtraProjectiles', 'Feed85_CritChance', 'Feed85_WoeEffectMatch', 'Feed85_BlockChance', 'Feed85_OrbitCount',
    'Feed85Ail_FuryCharges', 'Feed85Ail_MarkStacks', 'Feed85Ail_RepeatIndex',



    'Feed85_MinionCount', 'Feed85Crit_IgniteStacks', 'Feed85Exp_MarkStacks', 'WoeEffectPerMinion', 'CritAilSure', 'FurySpender59', 'FuryOnMoonfallHit113',
    'RepStackFull', 'RepeatMore', 'RepeatShare124', 'PoisonAsBleed119', 'PierceToChain119', 'CocOneMore119', 'MinionEngineShare', 'StormMore', 'StormLonger', 'WheelBleedMore', 'RentMore', 'RendChop', 'FangStab', 'ShockFromChillPct113', 'PoisonDurVsMaimed113',
    'WarBanner', 'ReliquaryEffect124', 'CoreSplinter124', 'AlwaysLowLife124', 'SelfLowLifeMore', 'MirrorRing112', // MirrorRing112: The Mirror Oath (collectMods)



    'HolyElementalMore', 'SkeletalMageMore', 'OrbitStillMore', 'SparkThirdMore', 'CritIgniteSure', 'CritBleedSure', 'CritPoisonSure', 'FuseEcho',
    'IgniteVsSentenced114', 'CritVsMaimed113', 'FreezeBreak103', 'TrigCooldown', 'TrigDamage', 'MinionStrikes',

    'CritBleedKeep', 'CritIgniteKeep', 'CritPoisonKeep']);






  const SKYFALL_REPEAT_CAP = 100;








  const BONUS_FULL_LEVELS = 5, BONUS_FADE_SPELL = 1.06, BONUS_FADE_MINION = 1.08, BONUS_FADE_ATTACK = 1.01, BONUS_FADE_ADDED = 1.04;




  const attackFade = (GD, G) => is073(GD) ? ruleNum(GD, 'r83.METAPLAN.BonusFadeAttack', 1.06) : is0568(GD) ? (G.BonusLevelAttackMore > 1 ? G.BonusLevelAttackMore : 1.06) : BONUS_FADE_ATTACK;
  const bonusSplit = bonus => [Math.min(bonus, BONUS_FULL_LEVELS), Math.max(0, bonus - BONUS_FULL_LEVELS)];



  const LAST_BUILD_055 = 26474163;
  const is056 = GD => GD.steamBuild ? +GD.steamBuild > LAST_BUILD_055 : String(GD.filesAt || '') >= '2026-11-06T21';







  const LAST_BUILD_0560 = 26495270;
  const is0562 = GD => GD.steamBuild ? +GD.steamBuild > LAST_BUILD_0560 : String(GD.filesAt || '') >= '2026-11-07T07';



  const LAST_BUILD_0562 = 26505528;
  const is0563 = GD => GD.steamBuild ? +GD.steamBuild > LAST_BUILD_0562 : String(GD.filesAt || '') >= '2026-11-07T20';




  const LAST_BUILD_0563 = 26514814;
  const is0564 = GD => GD.steamBuild ? +GD.steamBuild > LAST_BUILD_0563 : String(GD.filesAt || '') >= '2026-11-08T00';




  const LAST_BUILD_0564 = 26525248;
  const is0565 = GD => GD.steamBuild ? +GD.steamBuild > LAST_BUILD_0564 : String(GD.filesAt || '') >= '2026-11-09';



  const LAST_BUILD_0566 = 26551640;
  const is0567 = GD => GD.steamBuild ? +GD.steamBuild > LAST_BUILD_0566 : String(GD.filesAt || '') >= '2026-11-10';





  const LAST_BUILD_0567 = 26568753;
  const is0568 = GD => GD.steamBuild ? +GD.steamBuild > LAST_BUILD_0567 : String(GD.filesAt || '') >= '2026-11-11';



  const LAST_BUILD_0568 = 26595060;
  const is0569 = GD => GD.steamBuild ? +GD.steamBuild > LAST_BUILD_0568 : false;




  const LAST_BUILD_0569 = 26604566;
  const is070 = GD => GD.steamBuild ? +GD.steamBuild > LAST_BUILD_0569 : false;



  const apiBuildAtLeast = (GD, n, day) => GD.apiBuild ? +GD.apiBuild >= n : String(GD.filesAt || '') >= day;



  const shockExtraShare = GD => apiBuildAtLeast(GD, 106, '2026-12-08T00') ? 0.25 : 1;




  const SIG_MORE_100 = { paladin: 15, samurai: 20 };
  const SIG_KITS_104 = {
    paladin: new Set(['holy_slash', 'judgement', 'orbiting_hammers', 'hammerstorm', 'consecrated_ground', 'holy_charge',
      'summon_holy_elemental', 'pyre_of_faith', 'hallowed_slam', 'shield_throw']),
    samurai: new Set(['flurry', 'iaido_thrust', 'crescent_slash', 'shuriken_fan', 'blade_vortex', 'thousand_cuts', 'sheathe',
      'viper_fang', 'moonfall']),
  };




  const classFold10 = GD => apiBuildAtLeast(GD, 112, '2026-12-12T03');
  const kitClassOf = sid => Object.keys(SIG_KITS_104).find(c => SIG_KITS_104[c].has(sid)) || null;
  const classSkillMore = (GD, ch, sk) => {
    if (!sk || !apiBuildAtLeast(GD, 100, '2026-12-01T03')) return 0;
    const sid = lc(sk.Id || '');
    if (classFold10(GD)) { const c = kitClassOf(sid); return c ? SIG_MORE_100[c] : 0; }
    const cls = lc(ch.classId || ''), v = SIG_MORE_100[cls];
    return v && SIG_KITS_104[cls].has(sid) ? v : 0;
  };


  const classBonusOf = (GD, id) => {
    if (!apiBuildAtLeast(GD, 100, '2026-12-01T03')) return [];
    const sid = lc(id || '');
    if (classFold10(GD)) { const c = kitClassOf(sid); return c ? [{ cls: c, more: SIG_MORE_100[c], extra: sid === 'summon_holy_elemental' ? 20 : 0, every: true }] : []; }
    return Object.keys(SIG_MORE_100).filter(c => SIG_KITS_104[c].has(sid)).map(c => ({ cls: c, more: SIG_MORE_100[c], extra: sid === 'summon_holy_elemental' ? 20 : 0 }));
  };
  const is072 = GD => apiBuildAtLeast(GD, 72, '2026-11-13T01');
  const is073 = GD => apiBuildAtLeast(GD, 73, '2026-11-13T20');

  const is078 = GD => apiBuildAtLeast(GD, 78, '2026-11-16T00');





  const minionDefShare = GD => is078(GD) ? 0.5 : 1;


  const is079 = GD => apiBuildAtLeast(GD, 79, '2026-11-16T17');

  const KINDLE_DMG = 0.5, KINDLE_SPEED = 0.2, KINDLE_MAX = 50, KINDLE_SECONDS = 5, KINDLE_LIFE_PCT = 4, KINDLE_RL_CAP = 150;




  const kindleStack = GD => {
    const ms = (((GD || {}).blessings || {}).kindling || {}).Mods || [];
    const v = st => { const m = ms.find(x => x.Stat === st && x.PerStack && isFinite(+x.Value)); return m ? +m.Value : null; };
    return { dmg: v('Damage') ?? KINDLE_DMG, speed: v('CastSpeed') ?? KINDLE_SPEED };
  };




  const woeAuraLit = (GD, ch, c, s, o) => {
    const i = (s.supports || []).findIndex(x => lc(x) === 'woebringer');
    if (i < 4) return true;
    const rule = slotNeeds(GD, ch, GD.skills[lc(c.Skill)], colMemo(GD, ch, o || {}).mods);
    return !rule || rule.have >= rule.need[i - 4];
  };
  const woeAuraOn = (GD, ch, c, o) => !!c && c.Kind === 'Woe' && !!c.Skill && !(o && o.off && o.off.has('vow:woebringer_aura'))
    && (ch.hotbar || []).some(h => lc(h) === lc(c.Skill))
    && (ch.sockets || []).some(s => lc(s.skill) === lc(c.Skill) && (s.supports || []).some(x => lc(x) === 'woebringer') && woeAuraLit(GD, ch, c, s, o));




  const swornResonance = (GD, ch, c, o) => {
    if (!apiBuildAtLeast(GD, 92, '2026-11-26T13') || !woeAuraOn(GD, ch, c, o)) return 1;






    if (o && o.off && o.off.has('vow:woebringer_unsworn')) return 1;
    const el = (GD.skills[lc(c.Skill)] || {}).DamageType; if (!el) return 1;
    const off = (o && o.off) || new Set(), tryH = (o && o.tryHeralds) || {};
    let n = 0;
    for (const b of Object.values(GD.blessings || {})) {
      if (b.Kind !== 'Vow' || !b.Skill || !/herald/i.test(b.Id) || off.has('vow:' + b.Id)) continue;
      if (!((ch.hotbar || []).some(h => lc(h) === lc(b.Skill)) || tryH[b.Id] > 0)) continue;
      if ((GD.skills[lc(b.Skill)] || {}).DamageType === el) n++;
    }
    for (const x of Object.values(GD.curses || {})) if (x !== c && x.Id !== c.Id && woeAuraOn(GD, ch, x, o) && (GD.skills[lc(x.Skill)] || {}).DamageType === el) n++;
    return 1 + 0.12 * n;
  };




  const auraBossDread = (GD, ch, c, o, isBoss) => isBoss && c && c.Dread && c.Dread.Cap > 0 && apiBuildAtLeast(GD, 102, '2026-12-04T12') && woeAuraOn(GD, ch, c, o) ? c.Dread.Cap : 0;
  const bannerValourMax = (GD, ch, c, mods) => {
    if (!c || c.Kind !== 'Banner') return 0;
    let v = 0, own = 0;
    for (const m of mods || []) if (m.stat === 'ValourMax' && m.mode === 'Flat') own += m.v;
    for (const s of ch.sockets || []) {
      const sk = GD.skills[lc(s.skill)]; if (!sk || !(sk.Tags || []).includes('Banner')) continue;
      for (const sid of s.supports || []) for (const m of ((GD.supports[lc(sid)] || {}).Mods || [])) if (m.Stat === 'ValourMax' && m.Mode === 'Flat') v = Math.max(v, m.Value);
    }
    return v + own;
  };



  const bannerEffectInc = (c, mods) => {
    if (!c || c.Kind !== 'Banner') return 0;
    let v = 0; for (const m of mods || []) if (m.stat === 'BannerEffect' && m.mode === 'Inc') v += m.v;
    return v;
  };





  const curseIncFor = (GD, c, inc, mods) => c && c.Kind === 'Banner' && +GD.apiBuild >= 101 ? bannerEffectInc(c, mods) : inc + bannerEffectInc(c, mods);




  const bannerGuardianValour = (GD, ch, c) => bannerStartValour(GD, ch, c) + (apiBuildAtLeast(GD, 102, '2026-12-04T12') ? 7 : 0);
  const bannerStartValour = (GD, ch, c) => {
    if (!c || c.Kind !== 'Banner') return 0;
    let v = 0;
    for (const s of ch.sockets || []) {
      const sk = GD.skills[lc(s.skill)]; if (!sk || !(sk.Tags || []).includes('Banner')) continue;
      for (const sid of s.supports || []) for (const m of ((GD.supports[lc(String(sid).replace('@granted', ''))] || {}).Mods || [])) if (m.Stat === 'BannerStartValour' && m.Mode === 'Flat') v = Math.max(v, m.Value);
    }
    return v;
  };




  const unravelStacks = (c, cfg) => { const cap = c && c.Kind === 'Unravel' && c.Dread ? c.Dread.Cap || 0 : 0; return cap ? Math.min(+(cfg || {}).dread > 0 ? +cfg.dread : cap, cap) : 0; };
  function stackRow(c, dread, dreadCap, mods, isBoss, start) {
    if (c.Kind === 'Mark') {
      const n = dread > 0 ? dread : dreadCap;
      let inc = 0; for (const m of mods || []) if (m.stat === 'MarkEffect' && m.mode === 'Inc') inc += m.v;
      return { n, base: (c.TakenPct || 0) * n, inc };
    }
    if (c.Kind === 'Banner') { const n = dread > 0 ? Math.min(dread, dreadCap) : isBoss ? Math.min(start || 0, dreadCap) : dreadCap; return { n, base: (c.TakenPct || 0) + n * ((c.Dread || {}).EffectPct || 0) }; }
    return null;
  }






  function cursesWithBanner(GD, ch, mods, o, res) {
    let cur = o.curses || {};
    if (o.plantedBanner === false) return cur;
    const line = modsOf(mods, 'WarBanner').find(m => m.stat === 'WarBanner' && m.v > 0 && !String(m.key || '').startsWith('support:'));




    const bAny = Object.values(GD.curses || {}).find(c => c.Kind === 'Banner');
    if (!line && bAny && cur[bAny.Id] && cur[bAny.Id].on && apiBuildAtLeast(GD, 102, '2026-12-04T12')) {
      const bar = (ch.hotbar || []).filter(Boolean);
      const isBannerGem = id => ((GD.skills[lc(id)] || {}).Tags || []).includes('Banner');
      if (bar.length && !bar.some(isBannerGem) && !(ch.sockets || []).some(s => s && isBannerGem(s.skill || ''))) {
        if (!o._barProbe) res.notes.push((bAny.Name || 'War Banner') + ' is ticked, but its gem is not on your skill bar or in a socket and no line plants it, so the game has no banner: not counted. Take a line that plants it (Grave Standard, Standard of the Oath, Standard of the Last Legion) or put the gem on the bar.');
        cur = Object.assign({}, cur, { [bAny.Id]: Object.assign({}, cur[bAny.Id], { on: false }) });
      }
    }
    const b = line && bAny;
    if (!b || (cur[b.Id] && cur[b.Id].on)) return cur;




    {
      const bar = (ch.hotbar || []).filter(Boolean);






      const offBarEnds = !apiBuildAtLeast(GD, 102, '2026-12-04T12');
      if (offBarEnds && bar.length && !bar.some(id => ((GD.skills[lc(id)] || {}).Tags || []).includes('Banner'))) {
        if (!o._barProbe) res.notes.push((line.src || 'A line') + ' plants your War Banner, but its gem is not on your skill bar and the game ends a planted Banner there (game log "SlotAll97", and a Guardian Post fight of 3 Dec 2026 where it added nothing): not counted. Put War Banner on the bar, or tick it in the curse list, to count it.');
        return cur;
      }
    }
    const full = b.Dread ? Math.max(b.Dread.Cap || 0, b.Dread.BossCap || 0) + bannerValourMax(GD, ch, b, mods) : 0, boss = o.enemyRarity === 'boss';
    res.used.set(line, 'War Banner planted');
    if (!o._barProbe) res.notes.push((line.src || 'A line') + ': your skills plant your War Banner where you stand, so it is counted by the enemy though it is not ticked, ' + (boss ? 'with the Valour a Guardian fight holds on average (' + Math.min(bannerGuardianValour(GD, ch, b), full) + ': nothing dies near it, so it grows 1 every 2 s from the Valour it lands with; game logs 3 and 9 Dec 2026, Guardian Post)' : 'at full Valour (' + full + ': monsters die near it)') + '. Type a Valour in Configure Enemy to change it.');
    return Object.assign({}, cur, { [b.Id]: { on: true, dread: 0 } }); // 0 = auto Valour (stackRow): full off a Guardian, the landing Valour on one
  }

  const guardianRL = (GD, o, lvl) => {
    const D = GD.deep || {}, max = D.MapMaxLevel || 80, mls = D.LadderMonsterLevels || [];
    const deepLvl = mls.length ? mls[mls.length - 1] : 84;
    return +o.ruptureLevel > 0 ? +o.ruptureLevel : lvl > max ? max + Math.max(1, mls.indexOf(Math.min(lvl, deepLvl)) + 1) : lvl;
  };



  const ccLifeK = (GD, o) => {
    const rl = +o.ruptureLevel;
    if (!(rl > 80) || !swOn(GD, 'bCCThreshold', () => apiBuildAtLeast(GD, 103, '2026-12-05T12'))) return 1;
    return Math.sqrt(Math.max(1, (guardianTables(GD) ? deepZoneNew(rl) : deepZoneAt(rl))[0]));
  };



  const GUARDIAN_MODEL = { 22: 214416, 24: 302440, 26: 420057, 28: 587200, 32: 1092477, 34: 1315489, 36: 1540130, 38: 1690316, 42: 2888470, 44: 3355432,
    47: 3543929, 49: 3656576, 52: 5311964, 54: 7262434, 56: 9636988, 58: 12480737, 62: 19810684, 64: 24360456, 66: 29166418, 68: 34120516,
    72: 45430412, 74: 51580824, 77: 57152340, 79: 58777900, 83: 37584772, 86: 33444772, 89: 29760722, 93: 25472062, 96: 22666272, 99: 20169564,
    103: 21406124, 106: 20738020, 109: 19478744, 113: 17490756, 116: 16032674, 119: 14683453, 123: 14072768, 126: 13554035, 133: 6174435,
    136: 5994806, 139: 5816228, 140: 5759735, 143: 5397986, 146: 5029081, 149: 4676142, 151: 4357038, 152: 4195082, 153: 4037856, 154: 3885306,
    155: 3737348, 156: 3593818, 157: 3481394, 158: 3371560, 159: 3264219, 161: 3053035, 162: 2949328, 163: 2881513, 164: 2815038, 165: 2644071,
    166: 2479392, 167: 2320821, 177: 1616738, 178: 1587041, 179: 1557858 };
  const GUARDIAN_GATE = { 20: 50215, 30: 180780, 40: 1859922, 50: 4765650, 60: 20298676, 70: 50760000, 80: 59345324, 90: 20122266, 100: 14464526,
    110: 13417916, 120: 10282982, 129: 9644728, 130: 14774400, 150: 6932148, 160: 5099384, 162: 4811808, 180: 4247640 };
  const GUARDIAN_LORDS = new Set([80, 130, 180]); // 180: switch d11.PACEPOWER bPaceLORDLIFE114113, "Riven Lord life x1.8 / x1.35 / x4.0 at RL 80 / 130 / 180" (read 20 Dec 2026); FAQ label only
  const DEEP_ZONE = { 80: [1, 1], 83: [2.32, 1.32], 86: [2.68, 1.4], 89: [3.1, 1.48], 90: [3.26, 1.51], 93: [3.77, 1.6], 96: [4.37, 1.69], 99: [5.05, 1.79],
    100: [5.31, 1.82], 103: [6.14, 1.93], 106: [7.11, 2.04], 109: [8.23, 2.16], 110: [8.64, 2.2], 113: [10.01, 2.33], 116: [11.58, 2.46],
    119: [13.41, 2.6], 120: [14.08, 2.65], 123: [16.3, 2.81], 126: [18.87, 2.97], 129: [21.84, 3.14], 130: [22.93, 3.2], 133: [57.78, 4.1],
    136: [72.79, 4.2], 139: [91.69, 4.3], 140: [99.03, 4.34], 143: [124.75, 4.44], 146: [157.15, 4.55], 149: [197.96, 4.66], 150: [213.8, 4.7],
    151: [230.9, 4.73], 152: [249.37, 4.77], 153: [269.32, 4.81], 154: [290.87, 4.85], 155: [314.14, 4.89], 156: [339.27, 4.93], 157: [366.41, 4.97],
    158: [395.72, 5.01], 159: [427.38, 5.05], 160: [461.57, 5.09], 161: [498.5, 5.13], 162: [538.37, 5.17], 163: [581.44, 5.21], 164: [627.96, 5.25],
    165: [678.2, 5.29], 166: [732.45, 5.33], 167: [791.05, 5.38],
    177: [1707.82, 5.82], 178: [1844.44, 5.87], 179: [1992.0, 5.92], 180: [2151.36, 5.96] };

  const logLine = (pts, x) => {
    let k = 0; while (k < pts.length - 2 && x > pts[k + 1][0]) k++;
    const p = pts[k], q = pts[k + 1];
    return p[1] * Math.pow(q[1] / p[1], (x - p[0]) / (q[0] - p[0]));
  };
  const tablePts = (t, f) => Object.keys(t).map(Number).sort((a, b) => a - b).map(k => [k, f(t[k])]);
  const ZONE_LIFE_PTS = tablePts(DEEP_ZONE, v => v[0]), ZONE_DMG_PTS = tablePts(DEEP_ZONE, v => v[1]);

  const deepZoneAt = rl => rl <= 80 ? [1, 1] : DEEP_ZONE[rl] ? DEEP_ZONE[rl].slice() : [logLine(ZONE_LIFE_PTS, rl), logLine(ZONE_DMG_PTS, rl)];
  const MODEL_PTS = tablePts(GUARDIAN_MODEL, v => v);
  const GATE_PTS = tablePts(GUARDIAN_GATE, v => v);


  const guardianIsGate = rl => rl % 10 === 0 && rl <= 160 && !GUARDIAN_MODEL[rl] || rl === 129 || rl === 180; // 180: a Gate in the build 88 log ("model at RL 180 (Gate)")











  const GUARDIAN_DPS = [
    330, 450, 540, 645, 960, 1425, 2160, 3210, 4275, 6735, 7590, 8430, 9135, 9870,
    10605, 11564, 12389, 13032, 13475, 13720, 12038.43, 13718.28, 15329.71, 16868.93, 18336.1, 19706.83, 20980.61, 22205.12,
    23887.59, 26754.79, 36940.86, 48661.65, 61781.55, 68210.42, 74232.6, 82655.31, 90669.26, 95206.24, 104111.2, 131887.9, 168952.4, 210224.7,
    255327.7, 303404.1, 343492.6, 353352.3, 363427.6, 373721.4, 384236.4, 394981.8, 481185.2, 560698.1, 645778.1, 736659.8, 833288.5, 937810.7,
    1047847, 1138106, 1226720, 1312578, 1400347, 1481885, 1555658, 1698389, 1846557, 1978444, 2113026, 2250117, 2389445, 2593223,
    2812594, 3039597, 3274180, 3516329, 3765975, 3895859, 4012518, 4115142, 4203027, 3052743, 2010389, 1885878, 1766734, 1652677,
    1543439, 1467719, 1391712, 1315539, 1239266, 1162917, 1126651, 1090735, 1055231, 1020204, 985696.5, 936589.5, 889723.3, 845001,
    802327.6, 807304.1, 814253, 818846.4, 821273.2, 821715.1, 799227.9, 774574.9, 750324.4, 726502.1, 703114.4, 680179.1, 653248.8, 627221.9,
    602084.8, 577812.5, 554375.1, 536213.6, 518539.3, 501339.7, 484607.9, 479642.3, 477620, 475576.5, 473511.8, 471426.1, 469319.3, 459484.2,
    449650.3, 439815.5, 429977.6, 214038.5, 374749.4, 367517.7, 359997.4, 352195, 344124.1, 333237.5, 322004.9, 310414.8, 299971.7, 288554.7,
    274076.2, 258907.8, 243467.9, 227953, 212311.5, 207234, 202227.8, 197287.9, 192417.1, 186051.6, 178992.9, 172144.5, 165496.4, 159046.8,
    152791.9, 149922.3, 148135.4, 146273.5, 144339.7, 142338.8, 140103.1, 137813.9, 137062.9, 136268.7, 130222.5, 124814.7, 119359.5, 113865.7,
    108342.6, 102809.5, 102516.6, 102182.2, 101803.3, 101388.4, 100940, 96690.23, 92446.95, 88201.63, 83948.33, 66745.22, 75512.86, 71288.97,
    66988.65, 62589.63, 58062.62, 58399.67, 58715.57, 59008.62, 59283.82, 59537.93, 57767.8, 56032.79, 54332.52, 52670.53, 51044.21, 48232.41,
    45556.86, 43011.8, 40591.6, 39732.52];
  const GUARDIAN_DPS_106_FROM = 94;
  const GUARDIAN_DPS_106 = [
    1632326, 2037106, 2372693, 2669170, 3098337, 3476753, 4036521, 4396966, 4749309, 5091894, 5423320, 5594596, 5460753, 5327303,
    5194490, 5062424, 4931298, 4768717, 4610081, 4455427, 4304703, 4157813, 4021602, 3889045, 3760048, 3634559, 3597317, 3582150,
    3566824, 3551339, 3535695, 3519895, 3377209, 3237482, 3100699, 2966845, 1444760, 2473346, 2370489, 2267983, 2165999, 2064744,
    1952772, 1841868, 1732115, 1631846, 1529340, 1414233, 1299717, 1188123, 1080497, 976632.9, 940842.2, 905980.5, 872012.4, 838938.7,
    800021.8, 758929.9, 719563.9, 681845.3, 645729.9, 611167.6, 611683, 616243.4, 620199.5, 623547.7, 626290.5, 627662, 628431.2, 635971.9,
    643188.1, 625068, 594118.1, 563376.9, 532891.4, 502709.5, 472923.8, 467475.8, 461863.6, 456078.9, 450164.4, 444136, 421569.4, 399370.8,
    377503, 355940.9, 280329.9, 314133.5, 293710.5, 273313.7, 252862.1, 232250.5, 234766.7, 237210.9, 239575, 241878, 244105.5, 238003.3,
    231975.8, 226023.3, 220162.8, 214385.7, 204505.4, 194983.4, 185811, 176979.4, 174823.1];
  const GUARDIAN_SEC = [
    [1,27.5], [2,27.5], [3,27.5], [4,27.5], [5,27.5], [6,27.5], [7,27.5], [8,27.5], [9,27.5], [10,27.5], [11,27.5], [12,27.5],
    [13,27.5], [14,27.5], [15,27.5], [16,27.5], [17,27.5], [18,27.5], [19,27.5], [20,27.5], [21,108.06], [22,106.41], [23,107.15], [24,109.54],
    [25,112.73], [26,116.07], [27,121.74], [28,127.68], [29,131.55], [30,130.33], [31,124.8], [32,116.88], [33,109.15], [34,101.59], [35,94.19], [38,71.66],
    [40,77.62], [41,98.28], [45,87.7], [79,87.51], [80,86.64], [81,124.52], [82,124.5], [83,124.5], [84,124.48], [85,124.47], [86,124.47], [87,124.47],
    [88,124.45], [89,124.45], [90,124.44], [91,124.43], [92,124.43], [93,124.43], [94,124.41], [95,124.41], [96,124.4], [97,124.4], [98,124.38], [99,124.38],
    [100,119.8], [101,115.58], [102,111.73], [103,108.18], [104,104.91], [105,103.62], [106,102.36], [107,101.15], [108,99.96], [109,98.82], [110,97.71], [111,97.06],
    [112,96.41], [113,95.79], [114,95.17], [115,94.56], [116,93.96], [117,93.36], [118,92.79], [119,92.21], [120,90.25], [121,88.23], [122,86.26], [123,84.34],
    [124,82.46], [125,80.63], [129,78.88], [130,79.46], [131,44.45], [132,46.6], [133,48.86], [134,51.22], [135,53.69], [136,56.27], [137,58.97], [138,61.81],
    [139,64.77], [140,74.68], [141,77.29], [142,79.65], [143,81.66], [144,83.32], [145,84.64], [146,85.68], [147,86.42], [148,86.94], [149,87.24], [150,88.01],
    [151,85.82], [152,83.67], [153,81.63], [154,79.64], [155,77.68], [156,75.81], [157,73.45], [158,71.17], [159,68.99], [160,66.86], [161,64.45], [162,62.12],
    [163,59.23], [164,56.44], [165,55.84], [166,55.35], [167,54.97], [168,54.59], [169,54.22], [170,53.8], [171,50.64], [172,47.65], [173,44.77], [174,42.07],
    [175,39.46], [176,36.87], [177,34.44], [178,33.6], [179,32.98], [180,32.36], [181,31.82], [182,31.27], [183,30.7], [184,30.09], [185,29.48], [186,28.84],
    [187,28.16], [188,27.48], [189,26.77], [190,24.66], [191,25], [192,25.33], [193,25.68], [194,26.02], [195,26.37], [196,26.73], [197,27.09], [198,27.45],
    [199,27.82], [200,28.2], [225,28.2], [250,28.2], [275,28.2], [300,28.2]];
  const GUARDIAN_GATE_SEC = [
    [10,51.6], [20,45], [30,172], [40,102.4], [50,115.8], [60,115.6], [70,115.6], [79,75], [80,147.55], [81,58.32], [90,164.2], [100,158.1],
    [110,129], [120,119.1], [129,58.32], [130,90], [131,58.32], [140,179.2], [150,116.2], [160,88.3], [170,71], [179,58.32], [180,150.3], [181,58.32],
    [229,58.32], [230,45], [231,58.32], [279,58.32], [280,45], [281,58.32], [329,58.32], [330,45], [331,58.32], [379,58.32], [380,45], [381,58.32],
    [429,58.32], [430,45], [431,58.32], [479,58.32], [480,45], [481,58.32], [529,58.32], [530,45], [531,58.32]];
  const GUARDIAN_LIFE_D8 = [
    [1,1], [66,1], [67,1.0779], [68,1.1619], [69,1.2524], [70,1.35], [71,1.35], [72,1.35], [73,1.35], [74,1.35], [75,1.35], [76,1.35],
    [77,1.35], [78,1.35], [79,1.35], [80,1.7], [81,1.7], [82,1.7], [83,1.7], [84,1.7], [85,1.7], [86,1.7], [87,1.7], [88,1.7],
    [89,1.7], [90,1.9], [91,1.9], [92,1.9], [93,1.9], [94,1.1875], [95,1], [96,1], [97,1], [98,1], [99,1], [100,1]];
  const GATE_LIFE_D8 = [
    [1,1], [66,1], [67,1.0779], [68,1.1619], [69,1.2524], [70,1.35], [71,1.35], [72,1.35], [73,1.35], [74,1.35], [75,1.35], [76,1.35],
    [77,1.35], [78,1.35], [79,1.35], [80,1], [81,1.7], [82,1.7], [83,1.7], [84,1.7], [85,1.7], [86,1.7], [87,1.7], [88,1.7],
    [89,1.7], [90,1.9], [91,1.9], [92,1.9], [93,1.9], [94,1.1875], [95,1], [96,1], [97,1], [98,1], [99,1], [100,1]];
  const GUARDIAN_PACE_121 = [
    [1,0.02035], [2,0.0215149], [3,0.0258482], [4,0.0311988], [5,0.0302204], [6,0.0394299], [7,0.0345857], [8,0.0301968], [9,0.0367293], [10,0.0341874],
    [11,0.0444984], [12,0.0504306], [13,0.0587449], [14,0.0741038], [15,0.0942808], [16,0.102035], [17,0.0992027], [18,0.0944316], [19,0.100649], [20,0.111544],
    [21,0.0776717], [22,0.0739114], [23,0.0703423], [24,0.0671369], [25,0.0642203], [26,0.0633026], [27,0.0632661], [28,0.0636154], [29,0.0640683], [30,0.066951],
    [31,0.0587639], [32,0.0537487], [33,0.0508645], [34,0.0558545], [35,0.062463], [36,0.0683989], [37,0.0770337], [38,0.091458], [39,0.0906061], [40,0.0778274],
    [41,0.0542962], [42,0.0517712], [43,0.0506381], [44,0.0506934], [45,0.0530141], [46,0.0645288], [47,0.0771404], [48,0.0922236], [49,0.109215], [50,0.127737],
    [51,0.126606], [52,0.122611], [53,0.120134], [54,0.118842], [55,0.118559], [56,0.118879], [57,0.120064], [58,0.124743], [59,0.130601], [60,0.137739],
    [61,0.13533], [62,0.134049], [63,0.133848], [64,0.12851], [65,0.123897], [66,0.121212], [67,0.110366], [68,0.100784], [69,0.0922942], [70,0.0826969],
    [71,0.0799227], [72,0.0775192], [73,0.0754347], [74,0.0736262], [75,0.0720597], [76,0.0730155], [77,0.0743104], [78,0.0759504], [79,0.0779472], [80,0.090223],
    [81,0.05316], [82,0.0565786], [83,0.0602873], [84,0.0643443], [85,0.068782], [86,0.0722025], [87,0.0760111], [88,0.080283], [89,0.0850735], [90,0.0840789],
    [91,0.0866388], [92,0.0893334], [93,0.0921757], [94,0.0951872], [95,0.0904142], [96,0.0774952], [97,0.0687656], [98,0.0591452], [99,0.0526145], [100,0.0490739],
    [101,0.0444723], [102,0.0405635], [103,0.0372152], [104,0.0343143], [105,0.0320742], [106,0.0316808], [107,0.031298], [108,0.0309336], [109,0.0305779], [110,0.0283461],
    [111,0.0287795], [112,0.0296127], [113,0.0304707], [114,0.031364], [115,0.0322913], [116,0.033197], [117,0.0341366], [118,0.0351004], [119,0.0361044], [120,0.0375508],
    [121,0.0378797], [122,0.0382118], [123,0.0385464], [124,0.0388878], [125,0.0392307], [126,0.0403645], [127,0.0415684], [128,0.0428486], [129,0.0442121], [130,0.0894231],
    [131,0.0445525], [132,0.0423127], [133,0.04025], [134,0.0383643], [135,0.036638], [136,0.0352718], [137,0.0340512], [138,0.0329649], [139,0.031864], [140,0.0317029],
    [141,0.0315953], [142,0.0318194], [143,0.0323831], [144,0.0332871], [145,0.0345782], [146,0.03382], [147,0.0332121], [148,0.0327151], [149,0.0323225], [150,0.0293017],
    [151,0.0301967], [152,0.0311412], [153,0.0321116], [154,0.0331313], [155,0.0342118], [156,0.03339], [157,0.0326099], [158,0.0318778], [159,0.0311806], [160,0.0320442],
    [161,0.0316003], [162,0.0311959], [163,0.0308004], [164,0.030448], [165,0.0301688], [166,0.0305063], [167,0.0308606], [168,0.0312986], [169,0.0318234], [170,0.0325612],
    [171,0.0333312], [172,0.0341474], [173,0.035054], [174,0.0359957], [175,0.0370469], [176,0.039756], [177,0.0427587], [178,0.044129], [179,0.0453811], [180,0.0584892],
    [181,0.0336487], [182,0.034822], [183,0.0362427], [184,0.0380043], [185,0.0401581], [186,0.0386141], [187,0.0372159], [188,0.0359051], [189,0.0347127], [190,0.0366733],
    [191,0.0346033], [192,0.032503], [193,0.030503], [194,0.0286504], [195,0.0269133], [196,0.0258024], [197,0.0265971], [198,0.027435], [199,0.0283083], [200,0.0308344]];
  const GATE_PACE_121 = [
    [1,0.02035], [2,0.0219817], [3,0.026982], [4,0.0332739], [5,0.0329296], [6,0.0326767], [7,0.0317537], [8,0.031473], [9,0.0348098], [10,0.0325458],
    [11,0.0419461], [12,0.0549015], [13,0.0737137], [14,0.0993429], [15,0.134736], [16,0.138046], [17,0.144064], [18,0.153234], [19,0.165927], [20,0.182587],
    [21,0.190852], [22,0.161715], [23,0.144715], [24,0.13494], [25,0.129962], [26,0.128681], [27,0.130425], [28,0.134612], [29,0.138214], [30,0.137735],
    [31,0.104092], [32,0.0836638], [33,0.0706297], [34,0.0692991], [35,0.0696339], [36,0.0689809], [37,0.0699243], [38,0.0746217], [39,0.0770477], [40,0.0691943],
    [41,0.0633732], [42,0.0599366], [43,0.058269], [44,0.0581158], [45,0.0610946], [46,0.0710209], [47,0.0830272], [48,0.0976972], [49,0.115837], [50,0.138588],
    [51,0.129779], [52,0.127074], [53,0.125899], [54,0.125953], [55,0.127089], [56,0.128905], [57,0.131713], [58,0.138465], [59,0.146702], [60,0.156593],
    [61,0.156368], [62,0.157417], [63,0.159749], [64,0.155883], [65,0.152741], [66,0.151873], [67,0.140541], [68,0.130436], [69,0.121399], [70,0.110552],
    [71,0.112998], [72,0.116105], [73,0.119903], [74,0.12444], [75,0.129783], [76,0.140462], [77,0.153088], [78,0.168045], [79,0.185823], [80,0.18703],
    [81,0.239571], [82,0.215622], [83,0.199958], [84,0.189623], [85,0.18301], [86,0.175651], [87,0.170796], [88,0.167992], [89,0.166971], [90,0.155695],
    [91,0.163661], [92,0.172161], [93,0.181229], [94,0.190906], [95,0.185004], [96,0.161769], [97,0.146457], [98,0.128502], [99,0.116634], [100,0.106909],
    [101,0.0952238], [102,0.0855657], [103,0.0774892], [104,0.070666], [105,0.0665631], [106,0.066291], [107,0.0660831], [108,0.0659386], [109,0.0658585], [110,0.0617275],
    [111,0.0625078], [112,0.0641502], [113,0.0658587], [114,0.0676369], [115,0.0694889], [116,0.0712949], [117,0.0731684], [118,0.0751119], [119,0.0771284], [120,0.0788778],
    [121,0.0821635], [122,0.0859021], [123,0.0901848], [124,0.0951319], [125,0.100899], [126,0.111717], [127,0.124724], [128,0.140615], [129,0.160412], [130,0.211017],
    [131,0.0904284], [132,0.0729162], [133,0.0610354], [134,0.0524879], [135,0.0460763], [136,0.0413624], [137,0.0376631], [138,0.0347212], [139,0.0322017], [140,0.0340479],
    [141,0.0362654], [142,0.038919], [143,0.0420501], [144,0.0457398], [145,0.0501422], [146,0.0516685], [147,0.0533696], [148,0.0552721], [149,0.0574057], [150,0.0551449],
    [151,0.0565718], [152,0.0581019], [153,0.0597458], [154,0.0615131], [155,0.0634147], [156,0.0618698], [157,0.0600136], [158,0.0583216], [159,0.056785], [160,0.0581306],
    [161,0.0561581], [162,0.0543265], [163,0.0520168], [164,0.0498589], [165,0.0497565], [166,0.0507932], [167,0.0519989], [168,0.0533942], [169,0.0550034], [170,0.0569948],
    [171,0.0564922], [172,0.0560443], [173,0.0556531], [174,0.055314], [175,0.0550261], [176,0.0568846], [177,0.0589504], [178,0.0612594], [179,0.0638539], [180,0.031593],
    [181,0.0464408], [182,0.0476211], [183,0.0490638], [184,0.0508444], [185,0.0530732], [186,0.0503385], [187,0.0477645], [188,0.0453423], [189,0.0430579], [190,0.0422516],
    [191,0.0407515], [192,0.0391047], [193,0.0375141], [194,0.0359982], [195,0.0345544], [196,0.0338587], [197,0.0356649], [198,0.0375862], [199,0.0396314], [200,0.0441202]];





  const DEEP_ZONE_104 = { 80: [1, 1], 81: [1.88, 1.32], 82: [1.97, 1.39], 83: [2.07, 1.46], 103: [5.07, 2.51], 104: [5.32, 2.55], 105: [5.59, 2.6],
    106: [5.87, 2.65], 107: [6.16, 2.7], 108: [6.47, 2.75], 109: [6.79, 2.8], 110: [7.61, 2.86], 112: [8.39, 2.97], 114: [9.25, 3.08],
    115: [9.71, 3.14], 116: [10.19, 3.2], 118: [11.24, 3.32], 120: [12.15, 3.45], 122: [13.4, 3.58], 124: [14.77, 3.72], 125: [15.51, 3.79],
    127: [17.1, 3.94], 128: [17.95, 4.01], 129: [18.85, 4.09], 130: [19.59, 4.16], 131: [42.31, 5.25], 132: [45.69, 5.29], 134: [53.29, 5.37],
    135: [57.56, 5.42] };
  const ZONE_LIFE_PTS_104 = tablePts(DEEP_ZONE_104, v => v[0]), ZONE_DMG_PTS_104 = tablePts(DEEP_ZONE_104, v => v[1]);
  const guardianTables = GD => apiBuildAtLeast(GD, 104, '2026-12-06T00');
  const deepZoneOld = deepZoneAt;
  const deepZoneNew = rl => rl <= 80 ? [1, 1] : DEEP_ZONE_104[rl] ? DEEP_ZONE_104[rl].slice() : rl > 135 ? (z => [z[0] * 0.854, z[1] * 1.3])(deepZoneOld(rl))
    : [logLine(ZONE_LIFE_PTS_104, rl), logLine(ZONE_DMG_PTS_104, rl)];

  const flatLine = (pts, x) => {
    if (x <= pts[0][0]) return pts[0][1];
    for (let k = 1; k < pts.length; k++) if (x <= pts[k][0]) { const p = pts[k - 1], q = pts[k]; return p[1] + (q[1] - p[1]) * (x - p[0]) / (q[0] - p[0]); }
    return pts[pts.length - 1][1];
  };

  const guardianModelAt = (GD, rl, gate) => {
    const r = Math.min(rl, GUARDIAN_DPS.length);
    const dps = r >= GUARDIAN_DPS_106_FROM && apiBuildAtLeast(GD, 106, '2026-12-08T00') ? GUARDIAN_DPS_106[r - GUARDIAN_DPS_106_FROM] : GUARDIAN_DPS[r - 1];
    return flatLine(gate ? GUARDIAN_GATE_SEC : GUARDIAN_SEC, rl) * dps;
  };




  const ct10 = (GD, rl, gate) => {
    const pt = GD.pace && (gate ? GD.pace.gateCT10 : GD.pace.guardCT10);
    return Array.isArray(pt) && pt.length ? flatLine(pt, rl) : 1;
  };
  const guardianLife8 = (GD, rl, gate) => ct10(GD, rl, gate) * guardianLife8D8(GD, rl, gate);
  const guardianLife8D8 = (GD, rl, gate) => {
    const pt = GD.pace && (gate ? GD.pace.gateLife : GD.pace.guardLife);
    if (Array.isArray(pt) && pt.length) return flatLine(pt, rl);
    const t = gate ? GATE_LIFE_D8 : GUARDIAN_LIFE_D8;
    return t.length && apiBuildAtLeast(GD, 108, '2026-12-09T01') ? flatLine(t, rl) : 1;
  };





  const pace121At = (GD, rl, gate) => {
    const P = (GD.pace || {}).life121 || {}, row = k => (P[k] || []).find(r => r[0] === rl);
    const own = row(gate ? 'gate' : 'guard'), base = own ? own[1] : logLine(gate ? GATE_PACE_121 : GUARDIAN_PACE_121, rl);
    if (!gate || !GUARDIAN_LORDS.has(rl)) return base;
    const lord = row('lord');
    return base * (rl >= 100 ? 0.6 : 1) * (lord && lord[2] > 0 ? lord[1] / lord[2] : 1);
  };
  const guardianLifeAt = (GD, rl, kind) => {
    rl = Math.max(1, Math.round(+rl || 1));
    const gate = kind === 'gate' || (kind !== 'guardian' && guardianIsGate(rl));



    const pace121 = is121(GD) ? pace121At(GD, rl, gate) : 1;
    if (guardianTables(GD)) return guardianModelAt(GD, rl, gate) * deepZoneNew(rl)[0] * guardianLife8(GD, rl, gate) * pace121;
    const model = gate ? (GUARDIAN_GATE[rl] || logLine(rl <= 30 ? GATE_PTS : GATE_PTS.slice(2), rl)) : (GUARDIAN_MODEL[rl] || logLine(MODEL_PTS, rl));
    return model * deepZoneAt(rl)[0];
  };




  const CORPSE_PACK = { 1: 1, 22: 3.88, 30: 6.121, 42: 16.49, 48: 24.14, 60: 44.2, 62: 47.6, 90: 38.22 };
  const CORPSE_PACK_PTS = tablePts(CORPSE_PACK, v => v);
  const CORPSE_KIND = { normal: 1, magic: 2, rare: 5, husk: 0.6 };




  const CORPSE_LIFE_RL = [[100, 409590], [125, 466000], [150, 547000], [175, 1750000], [200, 5500000]];
  const CORPSE_FLOOR = {
    normal: { 1: 1, 5: 2, 6: 2, 18: 10, 20: 12, 27: 115, 29: 161, 30: 186, 32: 222, 34: 260, 36: 303, 60: 1661, 80: 6016, 90: 7282 },
    magic: { 1: 1, 18: 20, 30: 373, 34: 319, 60: 2544, 80: 13672, 90: 18025 },
    rare: { 1: 3, 30: 932, 60: 40738, 90: 551637 },
  };
  const CORPSE_FLOOR_PTS = Object.fromEntries(Object.entries(CORPSE_FLOOR).map(([k, t]) => [k, tablePts(t, v => v)]));
  const corpseLife124 = (GD, rl, kind) => {
    const r = Math.max(1, Math.round(+rl || 1));
    if (r >= 100) {
      const T = CORPSE_LIFE_RL, hi = T.findIndex(p => p[0] >= r);
      const life = hi < 0 ? T[T.length - 1][1] : hi === 0 ? T[0][1] : T[hi - 1][1] + (T[hi][1] - T[hi - 1][1]) * (r - T[hi - 1][0]) / (T[hi][0] - T[hi - 1][0]);





      const unit = GD.unit && GD.unit.SizeStep > 0 ? GD.unit.SizeStep : 0.02;
      return { life: life * unit * (CORPSE_KIND[kind] || 1), pack: 1, rl: Math.min(r, 200) };
    }
    const base = kind === 'magic' || kind === 'rare' ? kind : 'normal', at = Math.min(r, 90);
    const life = CORPSE_FLOOR[base][at] || logLine(CORPSE_FLOOR_PTS[base], at);
    return { life: life * (kind === 'husk' ? CORPSE_KIND.husk : 1), pack: 1, rl: r };
  };
  const corpseLifeAt = (GD, rl, kind, onBoss) => {
    if (bSwitch(GD, 'r112.CORPSE.bCorpseLife124', false)) return corpseLife124(GD, rl, kind);
    const D = GD.deep || {}, max = D.MapMaxLevel || 80, mls = (D.LadderMonsterLevels || []).length ? D.LadderMonsterLevels : [81, 82, 83, 84];
    const ML = ((GD.scaling || {}).Monster || {}).Life || {};
    const K = ML.K > 0 ? ML.K : 0.3487, P = ML.P > 0 ? ML.P : 0.6066;
    const r = Math.max(1, Math.min(150, Math.round(+rl || 1)));
    const ml = r <= max ? r : mls[Math.min(r - max, mls.length) - 1];
    const pack = onBoss || r >= 105 ? 1 : r > 90 ? CORPSE_PACK[90] : (CORPSE_PACK[r] || logLine(CORPSE_PACK_PTS, r));
    return { life: 30 * Math.exp(K * (Math.pow(ml, P) - 1)) * deepZoneAt(r)[0] * pack * (CORPSE_KIND[kind] || 1), pack, rl: r };
  };


  const KINDLED_BANDS = [[50, 13], [100, 5], [150, 54], [200, 99], [Infinity, 360]], KINDLED_BASE = 18;

  const is081 = GD => apiBuildAtLeast(GD, 81, '2026-11-17T15');




  const SPOTTER_RAMP_PER = 2, SPOTTER_RAMP_MAX_91 = 25;
  const spotterRampMax = GD => Math.min(SPOTTER_RAMP_MAX_91, ruleNum(GD, 'r76.UNIQUES.RampMax106', SPOTTER_RAMP_MAX_91));
  const spotterGap = (GD, mods) => {
    for (const m of pickMods(mods, 'BallistaVolley76', 'Flat')) { const t = /once every (\d+(?:\.\d+)?) seconds?/i.exec(m.text || m.Text || ''); if (t) return +t[1]; }
    const u = (GD.uniques || {}).community_binas_spotters_helm, line = u && (u.Mods || []).find(x => x.Mod && x.Mod.Stat === 'BallistaVolley76');
    const t = line && /once every (\d+(?:\.\d+)?) seconds?/i.exec(line.Text || '');
    return t && !(is081(GD) && +t[1] === 3) ? +t[1] : (is081(GD) ? 2 : 3);
  };




  const ATK_LATE_LIFT_101 = { power_shot: 1.272, lightning_arrow: 1.278, split_shot: 1.193, fuse_arrow: 1.18, caustic_arrow: 1.072, summon_ballista: 1.175, blade_vortex: 1.32, flurry: 1.169, shuriken_fan: 1.196, thunderfall: 1.401, crescent_slash: 1.168, viper_fang: 1.402 };
  const atkAddLift = (GD, sk) => (bSwitch(GD, 'r103.META.bAtkAdd103', false) && ATK_LATE_LIFT_101[lc(sk.Id || '')]) || 1;



  const guardianStrongestTaken = GD => { const v = ((GD.scaling || {}).Meta || {}).bGuardianStrongestTaken; return v != null ? !!v : is073(GD); };







  const is082 = GD => apiBuildAtLeast(GD, 82, '2026-11-18T02');




  const is084 = GD => apiBuildAtLeast(GD, 84, '2026-11-19T00');
  const is085 = GD => apiBuildAtLeast(GD, 85, '2026-11-19T19');

  const is086 = GD => apiBuildAtLeast(GD, 86, '2026-11-21T00');

  const is088 = GD => apiBuildAtLeast(GD, 88, '2026-11-23T02');

  const is089 = GD => apiBuildAtLeast(GD, 89, '2026-11-24T00');



  const curseEffK = (GD, inc, dreadPct) => is089(GD) && bSwitch(GD, 'r113.META.bDreadAdd116', true) ? 1 + (inc + dreadPct) / 100 : (1 + inc / 100) * (1 + dreadPct / 100);




  const AIL_BIT = { Bleed: 1, Ignite: 2, Poison: 4 };
  const ailPreCrit = (GD, kind) => (ruleNum(GD, 'r114.META.AilPreCrit114', 0) & AIL_BIT[kind]) !== 0;




  const TEMPER = [null, { less: 0.5, more: 0.1, cost: 0.02 }, { less: 1, more: 0.2, cost: 0.04 }, { less: 1.5, more: 0.3, cost: 0.06 }, { less: 1.75, more: 0.4, cost: 0.06 }, { less: 2, more: 0.5, cost: 0.06 }];
  const TEMPER_LESS = new Set(['Damage', 'RepeatOwnDamage', 'TrigDamage']);



  const temperLevel = (ch, id, o) => {
    const t = ch && ch.temper, own = t ? +(t[lc(id)] ?? t[id]) || 0 : 0, all = o ? +o.temperAll || 0 : 0;
    const n = Math.max(own, all); return n > 0 ? Math.min(TEMPER.length - 1, Math.floor(n)) : 0;
  };
  const temperLessLine = m => TEMPER_LESS.has(m.Stat) && m.Mode === 'More' && (m.Value || 0) < 0;

  const temperCost = (sd, n) => sd && sd.ManaMultiplier ? (n > 0 && sd.ManaMultiplier > 1 ? Math.max(1, sd.ManaMultiplier - TEMPER[n].cost) : sd.ManaMultiplier) : 1;





  const DRAGON_FLAG_NAMES = new WeakMap();
  function dragonFlagName(GD, flag, fallback) {
    let map = DRAGON_FLAG_NAMES.get(GD);
    if (!map) {
      map = {};
      const walk = o => {
        if (!o || typeof o !== 'object') return;
        if (o.Id && o.Name && o.Kind) {
          const lines = (o.Mods || []).concat(...Object.values(o.AspectMods || {}));
          for (const m of lines) if (m && m.Stat === 'Dragonling') for (const t of m.Tags || []) if (!map[t]) map[t] = o.Name;
        }
        for (const v of Object.values(o)) if (v && typeof v === 'object') walk(v);
      };
      walk(GD.dragon);
      DRAGON_FLAG_NAMES.set(GD, map);
    }
    return map[flag] || fallback || String(flag).replace(/^Asc71_/, '');
  }


  const DRAGON_FLAG_DMG = new WeakMap();
  function dragonFlagOwnDamage(GD, flag) {
    let set = DRAGON_FLAG_DMG.get(GD);
    if (!set) {
      set = new Set();
      const walk = o => {
        if (!o || typeof o !== 'object') return;
        if (o.Id && o.Name && o.Kind) {
          const lines = (o.Mods || []).concat(...Object.values(o.AspectMods || {}));
          if (lines.some(m => m && m.Stat === 'Damage')) for (const m of lines) if (m && m.Stat === 'Dragonling') for (const t of m.Tags || []) set.add(t);
        }
        for (const v of Object.values(o)) if (v && typeof v === 'object') walk(v);
      };
      walk(GD.dragon);
      DRAGON_FLAG_DMG.set(GD, set);
    }
    return set.has(flag);
  }
  const VOW_BUILT_IN = 0.15; // every Vow gem's lines x1.15 since patch 82 (gem texts, API game data build 85; see the Vow block)




  const SPELL_ECHO_CURSE = 1.2;
  const curseBossK = (GD, c) => +GD.apiBuild >= 94 ? 1 : c.BossEffect != null ? c.BossEffect : 1;
  const takenRule = (GD, isBoss) => is084(GD) ? 'kinds' : is082(GD) ? 'add' : !!(isBoss && guardianStrongestTaken(GD));





  const curseOpts = GD => apiBuildAtLeast(GD, 112, '2026-12-12T03') ? { elemAdd: true, dotMarks: true } : null;
  const curseTakenK = (rows, d, dot, one, extras, opts) => {





    if (dot && !(opts && opts.dotMarks) && rows.some(r => r.kind === 'Mark')) rows = rows.filter(r => r.kind !== 'Mark');
    const typedOf = r => (d ? r.elem[d] || 0 : 0) + (dot ? r.dot || 0 : 0);
    if (one === 'kinds') {




      const elemAdd = !!(opts && opts.elemAdd);
      let woe = 0, sen = 0, mk = 0, vu = 0, woeG = 0, senG = 0, dotPct = 0, el = 0;
      for (const r of rows) {
        const dv = dot ? r.dot || 0 : 0, ty = typedOf(r) - dv, v = (r.taken || 0) + (elemAdd ? 0 : ty);
        if (elemAdd) el += ty;
        dotPct += dv;
        if (r.kind === 'Banner' || r.kind === 'Mark') mk += v; else if (r.kind === 'Sentence') { sen += v; senG += r.taken || 0; } else { woe += v; woeG += r.taken || 0; }
      }
      for (const x of extras || []) { if (x && typeof x === 'object') { if (x.k === 'elem' && elemAdd) el += x.v || 0; else if (x.k === 'curse' || x.k === 'elem') { woe += x.v || 0; woeG += x.v || 0; } else mk += x.v || 0; } else vu += x || 0; }
      const full = (1 + woe / 100) * (1 + sen / 100) * (1 + mk / 100) * (1 + vu / 100) * (1 + el / 100);
      if (!(dotPct > 0)) return full;
      const gen = (1 + woeG / 100) * (1 + senG / 100) * (1 + mk / 100);
      return full / gen * Math.max(gen, 1 + dotPct / 100);
    }
    if (one === 'add') return 1 + (rows.reduce((a, r) => a + (r.taken || 0) + typedOf(r), 0) + (extras || []).reduce((a, x) => a + (x || 0), 0)) / 100;
    if (!one) return rows.reduce((p, r) => p * (1 + (r.taken + typedOf(r)) / 100), 1) * (extras || []).reduce((p, x) => p * (1 + (x || 0) / 100), 1);
    const general = rows.filter(r => (r.taken || 0) > 0), typedOnly = rows.filter(r => !((r.taken || 0) > 0));
    const top = r => Math.max(r.taken, r.dot || 0, ...Object.values(r.elem || {}));
    const best = Math.max(0, ...general.map(top), ...(extras || []).map(x => x || 0));
    return (1 + best / 100) * typedOnly.reduce((p, r) => p * (1 + typedOf(r) / 100), 1);
  };





  const staticGrowth = (r, room, T, q) => {
    if (!(r > 0) || !(T > 0) || !(room > 0)) return 0;
    const tc = Math.min(T, room / r); // seconds to reach the cap
    const left = T - tc, atCap = left > 0 ? room : 0; // no cap (room Infinity, game data 102 ShockNoCapNG): never reached
    const fT = r * tc * tc / 2 + atCap * left; // growth x time over a whole life
    const iF = r * tc * tc * tc / 6 + (r * tc * tc / 2) * left + atCap * left * left / 2; // the same, summed over every window 0..T
    return (q * iF / T + (1 - q) * fT) / (q * T / 2 + (1 - q) * T);
  };



  const STATIC_FADE_SEC = 1.0;
  const staticFadeSec = GD => { const v = swAny(GD, 'StaticFadeSecNG'); return v != null && +v > 0 ? +v : STATIC_FADE_SEC; };
  const staticFadeOn = GD => swOn(GD, 'bStaticFadeNG', () => apiBuildAtLeast(GD, 103, '2026-12-05T12'));






  const frozenPause = GD => apiBuildAtLeast(GD, 124, '2026-12-22') ? (((GD.scaling || {}).Meta || {}).FreezeMeterSeconds != null ? +GD.scaling.Meta.FreezeMeterSeconds : 1.5) : 0;


  const staticFaded = (g, room, T, up, fadeSec, carry) => {
    if (!(g > 0) || !(T > 0) || !(room > 0) || !(up > 0)) return 0;
    const tau = fadeSec > 0 ? fadeSec : STATIC_FADE_SEC, mu = up >= 1 ? Infinity : -Math.log(1 - up);


    const L = !isFinite(mu) ? Infinity : mu > 1e-9 ? T * Math.expm1(mu) / mu : T;
    if (carry && isFinite(L)) {
      const E = Math.exp(-L / tau), k = 1 / (1 + L * (1 - up) / up / tau), b0 = k * g * tau * (1 - E) / (1 - k * E);
      return Math.min(room, g * tau + (b0 - g * tau) * tau * (1 - E) / L);
    }
    return Math.min(room, g * tau * (1 - tau * (1 - Math.exp(-L / tau)) / L));
  };




  const p80 = (GD, key, nw) => +GD.apiBuild >= 80 ? ruleNum(GD, key, nw) : nw;



  const crackPct = GD => (apiBuildAtLeast(GD, 121, '2026-12-20T00') ? ruleNum(GD, 'd18.SQUISH121.fAilScaleCrack121', 0.2) : 1) * crackStore(GD);
  const crackStore = GD => +GD.apiBuild >= 102 && (GD.rules || {})['r103.AILMENTS.CrackPctFlatNG'] != null ? ruleNum(GD, 'r103.AILMENTS.CrackPctFlatNG', 40) : p80(GD, 'r103.AILMENTS.CrackPct103', 25);
  const STACK_POOL_STATS = new Set(['Damage', 'BleedDamage', 'PoisonDamage', 'IgniteDamage']);



  const stackPoolOf = (GD, kind, m) => apiBuildAtLeast(GD, 102, '2026-12-04T12') && (kind === 'Notable' || kind === 'Choice' && m.Value > 0) && m && m.Mode === 'More' && (STACK_POOL_STATS.has(m.Stat) || (m.Stat === 'MinionDamage' && apiBuildAtLeast(GD, 103, '2026-12-05T12')));




  const CROWN_KINDS = new Set(['Keystone', 'WarCrown', 'WardCrown']);
  const crownPoolOf = (GD, kind, m) => apiBuildAtLeast(GD, 102, '2026-12-04T12') && CROWN_KINDS.has(kind) && m && m.Mode === 'More' && (STACK_POOL_STATS.has(m.Stat) || (m.Stat === 'MinionDamage' && apiBuildAtLeast(GD, 103, '2026-12-05T12')));


  const burstUsesUp = GD => true;




  const heroCut = GD => ruleNum(GD, 'r108.BAL.fHeroDamage108', 1);
  const heroDamage = GD => heroCut(GD) * ruleNum(GD, 'd18.SQUISH121.fUnit121', 1);


  const is121 = GD => apiBuildAtLeast(GD, 121, '2026-12-20T00');
  const sq121 = (GD, key, def) => is121(GD) ? ruleNum(GD, 'd18.SQUISH121.' + key, def) : 1;



  const AIL121 = new WeakMap();
  const ailRules = GD => {
    const A = GD.scaling.Ailments; if (!A || !is121(GD)) return A;
    let r = AIL121.get(GD);
    if (!r) {
      const all = sq121(GD, 'fAilScale121', 0.85), of = k => ruleNum(GD, 'd18.SQUISH121.' + k, all);
      AIL121.set(GD, r = Object.assign({}, A, { PoisonFracPerSec: (A.PoisonFracPerSec || 0) * of('fAilScalePoison121'), IgniteFrac: (A.IgniteFrac || 0) * of('fAilScaleIgnite121'), BleedFracPerSec: (A.BleedFracPerSec || 0.5) * of('fAilScaleBleed121') }));
    }
    return r;
  };

  const on121 = (GD, key) => is121(GD) && (GD.rules || {})[key] !== false;




  const placedPrice = (GD, id) => on121(GD, 'd18.SQUISH121.bPlacedPrice121') ? ruleNum(GD, 'd18.SQUISH121.fPlacedP121', 0.6) : (GD.trapPrice || {})[lc(id)] || 1;


  const shockHalf = GD => is121(GD) ? 0.5 : 1;



  const curseBoost = (GD, pool, parts) => is121(GD) ? pool + parts.reduce((a, k) => a + (k - 1), 0) : parts.reduce((a, k) => a * k, pool);





  const oneUnit = GD => bSwitch(GD, 'd9.DMGUNIT9.bOneUnit9', apiBuildAtLeast(GD, 110, '2026-12-09T17'));
  const dmgUnit = GD => apiBuildAtLeast(GD, 102, '2026-12-04T09') && !oneUnit(GD) ? (GD.unit && GD.unit.SizeStep > 0 ? GD.unit.SizeStep : 0.02) : 1;

  const shownN = (GD, n) => { const v = (+n || 0) * dmgUnit(GD); return Math.abs(v) >= 100 ? Math.round(v).toLocaleString('en-US') : String(+v.toPrecision(3)); };




  function rampEff(GD, sk, baseEff, lvl, earlyLvl) {
    const curveA = curveAnchor(GD, sk); if (curveA) lvl = earlyLvl = curveA; // Patch 119: all three are read once, at the anchor (CURVE119_AT)
    let e = baseEff;
    if (sk.EffectivenessLate != null && sk.EffectivenessLateAt) {
      const f = sk.EffectivenessLateFrom || 1, a = sk.EffectivenessLateAt;
      const late = sk.EffectivenessLate * atkAddLift(GD, sk); // Patch 79 attack lifts the API data lacks (ATK_ADD_LIFT_79)
      e = baseEff + (late - baseEff) * clamp((lvl - f) / Math.max(1, a - f), 0, 1);
    }
    e *= late2K(GD, sk.Id, lvl);
    if (sk.EffectivenessEarly != null) {
      const h = sk.EffectivenessEarlyHold || 1, fu = sk.EffectivenessEarlyFull || h + 1;
      e *= sk.EffectivenessEarly + (1 - sk.EffectivenessEarly) * clamp(((earlyLvl != null ? earlyLvl : lvl) - h) / Math.max(1, fu - h), 0, 1);
    }
    return e;
  }




  const earlyOwn = GD => swOn(GD, 'bEarlyOwn13', () => apiBuildAtLeast(GD, 114, '2026-12-14T03'));
  const spellEff = (GD, sk, lvl, earlyLvl) => {
    const E = sk.Effectiveness > 0 && apiBuildAtLeast(GD, 117, '2026-12-16T19') ? sk.Effectiveness : 0;
    return E ? rampEff(GD, sk, E, lvl, earlyLvl) / E : rampEff(GD, sk, 1, lvl, earlyLvl);
  };




  function lifeBaseK(GD, sk, lvl, L) {





    const id = lc(sk.Id || '');
    let gemK = 1, lifeK = 1 / late2K(GD, id, L != null ? L : lvl);
    if (id === 'pyre_of_faith' && apiBuildAtLeast(GD, 101, '2026-12-01T19')) {
      const t = clamp((lvl - 18) / 2, 0, 1);
      gemK = 1 + 2.25 * t; lifeK *= 1 - 0.65 * t;
    }
    return { gemK, lifeK };
  }
  const late2K = (GD, id, lvl) => {
    const x = (GD.late2 || {})[lc(id)];
    if (!x || !bSwitch(GD, 'r98.META.bLate2_98', false)) return 1;
    return 1 + (x.Mult - 1) * clamp((lvl - x.From) / Math.max(1, x.At - x.From), 0, 1);
  };
  const ruleNum = (GD, key, def) => { const v = (GD.rules || {})[key]; const n = typeof v === 'object' && v ? +v.value : +v; return v != null && isFinite(n) ? n : def; };

  const addsChains = (GD, id) => ((GD.supports[lc(id)] || {}).Mods || []).some(m => m.Stat === 'Chains' && m.Value > 0);
  const bSwitch = (GD, key, def) => { const v = (GD.rules || {})[key]; const x = v && typeof v === 'object' ? v.value : v; return x == null ? !!def : String(x).toLowerCase() === 'true'; };


  const SW_ANY = new WeakMap();

  const TRAP_FIGHTS = new Map();
  const trapFight = (N, throwT, arm, beat, life, secs) => {
    const key = N + '|' + throwT + '|' + arm + '|' + beat + '|' + life + '|' + secs; let r = TRAP_FIGHTS.get(key); if (r) return r;
    const E = 1e-4, thr = Math.max(0.05, throwT), M = Math.max(1, Math.min(4000, Math.ceil(secs / thr - E)));
    let born = [], next = [], cnt = [], total = 0, first = 0;
    const strike = t => { for (let i = 0; i < born.length; i++) while (next[i] <= t + E && next[i] < born[i] + life) { total++; if (!cnt[i]) first++; cnt[i]++; next[i] += beat; } };
    for (let j = 0; j < M; j++) {
      const t = j * thr; strike(t);
      for (let i = born.length - 1; i >= 0; i--) if (!(t + E < born[i] + life)) { born.splice(i, 1); next.splice(i, 1); cnt.splice(i, 1); }
      if (born.length >= N) {
        let idx = 0, best = -1;
        for (let i = 0; i < born.length; i++) { const w = cnt[i] ? Math.max(0, next[i] - t) : 0; if (w > best + E) { best = w; idx = i; } }
        born.splice(idx, 1); next.splice(idx, 1); cnt.splice(idx, 1);
      }
      born.push(t); next.push(t + arm); cnt.push(0);
    }
    strike(secs);
    r = { rate: total / secs, first: first / secs };
    if (TRAP_FIGHTS.size > 500) TRAP_FIGHTS.clear();
    TRAP_FIGHTS.set(key, r); return r;
  };





  const trapFarRate = (N, throwT, arm, beat, ambush) => {
    const thr = Math.max(0.05, throwT);
    const a = Math.max(0, 1 - (arm + Math.min(beat / N, thr / 2)) / beat) / thr + N / beat, b = N / Math.min(arm + thr / 2, beat);
    const r = Math.max(0, Math.min(a, b));
    return r + ambush * Math.min(1 / thr, r);
  };
  const swAny = (GD, key) => {
    const R = GD && GD.rules; if (!R) return undefined;
    let m = SW_ANY.get(R);
    if (!m) { m = new Map(); for (const k of Object.keys(R)) { const n = k.slice(k.lastIndexOf('.') + 1); if (!m.has(n)) m.set(n, R[k]); } SW_ANY.set(R, m); }
    const v = m.get(key);
    return v && typeof v === 'object' && !Array.isArray(v) ? v.value : v;
  };

  const swOn = (GD, key, fallback) => { const v = swAny(GD, key); return v == null ? !!fallback() : String(v).toLowerCase() === 'true'; };




  const SW119 = new WeakMap();

  const sw119 = (GD, key) => {
    if (key.includes('.')) return bSwitch(GD, key, apiBuildAtLeast(GD, 119, '2026-12-18T02'));
    let m = SW119.get(GD);
    if (!m) { m = {}; for (const k of Object.keys(GD.rules || {})) if (/^d17\./.test(k)) m[k.slice(k.lastIndexOf('.') + 1)] = k; SW119.set(GD, m); }
    return bSwitch(GD, m[key] || '', apiBuildAtLeast(GD, 119, '2026-12-18T02'));
  };



  const quakeShare = (GD, flag) => { const q = ((GD.dragon || {}).rules || {}).Aftershock || {}; return flag('D119_QuakeApex') && q.ApexPct > 0 ? q.ApexPct : q.Pct ?? 0.4; };





  const ADDED_EFF_SEEN = { leap_slam: 1.5, blade_vortex: 0.55 };




  const ADDED_EFF_98 = { cyclone: 0.41, rending_slam: 0.86, lightning_arrow: 1.27, flurry: 1.12, thousand_cuts: 0.93, caustic_arrow: 0.26 };





  const ADDED_EFF_101 = {
    shield_throw: 0.95, shuriken_fan: 0.62, hoarfrost_volley: 1.3, glacial_shards: 1.5, summon_ballista: 1.5, fuse_arrow: 1.25,
    iaido_thrust: 1.5, crescent_slash: 1.5, sheathe: 1.5, viper_fang: 1.5, split_shot: 0.91, arrow_rain: 0.7, wheeling_axe: 0.6,
    caustic_arrow: 0.26, lightning_arrow: 1.27, blade_vortex: 0.55, cyclone: 0.41, earthshatter: 1.32, ground_slam: 1.5,
    hallowed_slam: 0.85, holy_charge: 1.5, leap_slam: 1.5, marrow_lance: 1.28, moonfall: 1.5, rending_slam: 0.86, thunderfall: 0.75,
    wind_vault: 1.5, thousand_cuts: 0.93, strike: 1.5, grave_reap: 1.5, flurry: 1.12, holy_slash: 1.5, shield_charge: 1.5,
    punch: 1.5, reap: 1.5, slash: 1.5, twin_cuts: 1.21, quick_shot: 1.5, hammer_blow: 1.5,

    zap: 1.5, arc: 1.5, judgement: 1.5, pyre_of_faith: 1.5, vampire_dash: 1.5, pyre_burst: 1.5, ember_spark: 1.29, rime_spark: 1.13,
    wayward_orb: 0.96, orbiting_hammers: 0.83, storm_brand: 0.8, thousand_sparks: 0.59, ember_bolt: 1.5, frost_nova: 1.5,
    venom_spark: 0.64, flame_dash: 1.5, death_coil: 1.5, arcane_bolt: 1.5,
  };





  const addedEffOf = (GD, id) => {
    id = lc(id);
    if (GD.addedEff && apiBuildAtLeast(GD, 101, '2026-12-02')) return GD.addedEff[id] != null ? GD.addedEff[id] : 1;
    if (apiBuildAtLeast(GD, 101, '2026-12-02')) return ADDED_EFF_101[id] != null ? ADDED_EFF_101[id] : 1;
    if (ADDED_EFF_98[id] != null && apiBuildAtLeast(GD, 98, '2026-11-30')) return ADDED_EFF_98[id];
    const s = (GD.rules || {})['r99.META.sAddedEff99'], txt = s && typeof s === 'object' ? s.value : s;
    for (const kv of String(txt || '').split(',')) { const [k, v] = kv.split('='); if (k && lc(k.trim()) === id && isFinite(+v)) return +v; }
    return bSwitch(GD, 'r100.META.bAddedEff100', false) && ADDED_EFF_SEEN[id] ? ADDED_EFF_SEEN[id] : 1;
  };





  const siegeLift = (GD, mods) => bSwitch(GD, 'r92.BUGSE.bSiegeLift92', is073(GD)) && modsOf(mods, 'TotemCount').some(m => m.stat === 'TotemCount' && /Siege Line/i.test(m.src || '')) ? 1 : 0;




  const is104 = GD => apiBuildAtLeast(GD, 104, '2026-12-06T01');
  const totemBase104 = (GD, kind) => !is104(GD) ? 0 : kind === 'bow' ? 2 : kind === 'spell' ? 4 : 0;
  const moreKnee = m => m <= 8 ? m : 8 * Math.pow(1.41, Math.log2(m / 8));



  function countShare(n, next, past6) {
    if (!(n > 1)) return 1;
    return (1 + (Math.min(n, 6) - 1) * next + Math.max(0, n - 6) * past6) / n;
  }



  const BONUS_CURVE_056 = [1.16, 1.13, 1.10, 1.08];




  const fadeCurve = (GD, key) => {
    const v = (GD.rules || {})[key]; const s = v && typeof v === 'object' ? v.value : v;
    const c = String(s || '').split(',').map(Number);
    return s && c.length && c.every(x => x > 0 && isFinite(x)) ? c : BONUS_CURVE_056;
  };
  const spellFade = GD => is056(GD) ? fadeCurve(GD, 'r83.METAPLAN.BonusFadeSpellCurve') : BONUS_FADE_SPELL;
  const minionFade = GD => is056(GD) ? fadeCurve(GD, 'r85.METAPLAN.BonusFadeMinionCurve') : BONUS_FADE_MINION;

  function fadeGrowth(fade, n) {
    if (!Array.isArray(fade)) return Math.pow(fade, n);
    let p = 1; for (let i = 0; i < n; i++) p *= fade[Math.min(i, fade.length - 1)];
    return p;
  }


  function feedsOnTop(mu, cap) {
    if (!(mu > 0)) return 0;
    let p = Math.exp(-mu), e = 0, cum = 0;
    for (let k = 0; k <= cap; k++) { if (k >= 2) e += Math.min(cap, k - 1) * p; cum += p; p *= mu / (k + 1); }
    return e + cap * Math.max(0, 1 - cum);
  }



  const flatBonus = GD => {
    const G = (GD.scaling || {}).Gem || {};
    return apiBuildAtLeast(GD, 102, '2026-12-04T12') && G.BonusLevelGrowth > 1 && ruleNum(GD, 'r83.METAPLAN.BonusFadeFrom', 5) === 0 ? G.BonusLevelGrowth : 0;
  };



  const G117 = {
    Spell: [1.0, 1.19, 1.4161, 1.6852, 2.0053, 2.3864, 2.8398, 3.3793, 5.2781, 8.2438, 12.8759, 20.1107, 25.4493, 32.2049, 40.7539,
      51.5723, 68.2036, 90.1983, 119.286, 157.7541, 208.6277],
    Attack: [1.0, 1.08, 1.16, 1.24, 1.32, 1.4, 1.48, 1.56, 1.793, 2.0558, 2.3521, 2.6857, 3.1654, 3.7245, 4.3757, 5.1333, 5.7456, 6.423,
      7.1721, 7.9998, 8.9142],
  };
  const g117At = (sk, kind, own) => {
    const t = G117[kind], i = Math.max(1, Math.round(own || 1)) - 1, n = t.length - 1;
    const v = i <= n ? t[i] : t[n] * Math.pow(t[n] / t[n - 1], i - n);
    const trim = sk.GrowthTrim > 0 ? Math.min(1.15, Math.max(0.85, sk.GrowthTrim)) : 1;
    return v * trim;
  };
  const isG117 = (GD, sk) => sk && sk.GrowthCurve === 'G117' && apiBuildAtLeast(GD, 117, '2026-12-16T19');




  const CURVE119_AT = { arcane_bolt: 8, blade_vortex: 7, earthshatter: 9, ember_spark: 10, hammer_blow: 8, hoarfrost_volley: 9, iaido_thrust: 7,
    leap_slam: 8, quick_shot: 8, reap: 1, rime_spark: 10, slash: 1, storm_brand: 10, summon_ballista: 7, winter_orb: 8 };
  const CURVE119_HOLD = new Set(['arrow_rain', 'caustic_arrow', 'consecrated_ground', 'crescent_slash', 'cyclone', 'death_coil', 'drain_life', 'flame_dash', 'flurry', 'fuse_arrow',
    'glacial_shards', 'ground_slam', 'hallowed_slam', 'holy_charge', 'holy_slash', 'judgement', 'lightning_arrow', 'moonfall', 'ns103_ancestral_warrior', 'orbiting_hammers',
    'power_shot', 'punch', 'pyre_burst', 'rending_slam', 'shield_charge', 'shield_throw', 'shuriken_fan', 'split_shot', 'thousand_cuts', 'thousand_sparks', 'toll_of_dread',
    'twin_cuts', 'unholy_void', 'vampire_dash', 'venom_spark', 'viper_fang', 'wayward_orb', 'wheeling_axe', 'wind_vault', 'zap']);





  const CURVE121_AT = {
    arcane_bolt: 8, arrow_rain: 10, blade_vortex: 7, caustic_arrow: 16, consecrated_ground: 10, crescent_slash: 13, cyclone: 19, earthshatter: 9, ember_spark: 10,
    flame_dash: 11, flurry: 6, fuse_arrow: 9, glacial_shards: 13, hammer_blow: 8, hoarfrost_volley: 9, holy_charge: 4, holy_slash: 7, iaido_thrust: 7,
    leap_slam: 8, moonfall: 7, ns103_ancestral_warrior: 13, punch: 8, pyre_burst: 9, quick_shot: 8, reap: 1, rime_spark: 10, shield_charge: 7,
    shuriken_fan: 8, slash: 1, storm_brand: 10, summon_ballista: 7, thousand_cuts: 15, thousand_sparks: 9, toll_of_dread: 14, twin_cuts: 8, unholy_void: 10,
    vampire_dash: 11, venom_spark: 15, viper_fang: 11, wayward_orb: 14, wind_vault: 12, winter_orb: 8 };

  const curveAnchor = (GD, sk) => {
    if (!sk || !sk.Id || !sw119(GD, 'bOneCurve119') || isG117(GD, sk) || isSummon(sk)) return 0;




    if (sk.LifeAsBase > 0) return 0;
    const id = lc(sk.Id), C = GD.curve119;



    if (C) return C.hold.includes(id) ? 0 : (sk.Tags || []).includes('Attack') || sk.SpellMax > 0 ? C.at[id] || 20 : 0;
    const b121 = is121(GD); if (!b121 && CURVE119_HOLD.has(id)) return 0;
    return (sk.Tags || []).includes('Attack') || sk.SpellMax > 0 ? (b121 ? CURVE121_AT : CURVE119_AT)[id] || 20 : 0;
  };

  const ownLaw = (GD, sk, kind, l) => { const G = GD.scaling.Gem; return kind === 'Attack' ? 1 + (G.AttackEffectivenessPerLevel || 0) * (l - 1) : Math.pow(G.DamageGrowth || (1 + (sk.SpellGrowth || 0)), l - 1); };
  const curveOwn = (GD, sk, kind, own) => {
    if (isG117(GD, sk)) return g117At(sk, kind, own) / ownLaw(GD, sk, kind, own);
    const a = curveAnchor(GD, sk);



    const at = Math.min(own, 20);
    return a ? ownLaw(GD, sk, kind, a) * g117At(sk, kind, at) / g117At(sk, kind, a) / ownLaw(GD, sk, kind, at) : 1;
  };
  function spellLevelGrowth(g, own, bonus, fade, flat) {
    if (flat > 0) return Math.pow(g, own - 1) * Math.pow(flat, bonus);
    const [full, faded] = bonusSplit(bonus);
    return Math.pow(g, own - 1 + full) * fadeGrowth(fade || BONUS_FADE_SPELL, faded);
  }


  const ORBIT_MAX_ARROWS = 8;





  const COC_ATTACK_GAP = 0.75, COC_ATTACK_LESS = -44;
  const cocAtkGap = GD => ruleNum(GD, 'r85.TRUST.CocAtkCd', COC_ATTACK_GAP);




  const POISON_ROOM = 256;
  const poisonCap = GD => apiBuildAtLeast(GD, 102, '2026-12-04T12') ? POISON_ROOM : (((GD.scaling || {}).Ailments || {}).PoisonMaxStacks || 40);



  const userPoisonCap = (GD, o) => o && +o.poisonStacks > 0 ? Math.min(+o.poisonStacks, poisonCap(GD)) : poisonCap(GD);





  const cocAtkLess = GD => sw119(GD, 'bCocFree119') ? 0 : -ruleNum(GD, 'r85.TRUST.CocAtkLess', -COC_ATTACK_LESS);

  const LINK_RAMP = [[9, 0], [10, 0.040], [11, 0.146], [12, 0.286], [13, 0.4325], [14, 0.565], [15, 0.7174], [17, 0.870], [19, 0.966], [20, 1]];
  const linkRamp = g => { if (g <= 9) return 0; if (g >= 20) return 1; for (let i = 1; i < LINK_RAMP.length; i++) { const [g1, w1] = LINK_RAMP[i], [g0, w0] = LINK_RAMP[i - 1]; if (g <= g1) return w0 + (w1 - w0) * (g - g0) / (g1 - g0); } return 1; };



  const armyRule = GD => ({ total: ruleNum(GD, 'r81.MINIONS.Army', 40), full: ruleNum(GD, 'r81.MINIONS.ShareFrom', 27), past: ruleNum(GD, 'r81.MINIONS.Marginal', 0.5) });




  const rareBoostOf = (GD, kind) => /flawless/i.test(kind || '') ? ruleNum(GD, 'r85.CRAFT.fRareFlawless85', 1.3) : /great/i.test(kind || '') ? ruleNum(GD, 'r85.CRAFT.fRareGreat85', 1.1) : 1;






  const TOTEM_ECHO = 0.8;





  const totemEchoW = (GD, n) => apiBuildAtLeast(GD, 124, '2026-12-22') ? Math.min(n, 2) + 0.5 * Math.max(0, Math.min(n, 8) - 2) : n;


  const isSummon = s => !!s && (s.Delivery === 'Summon' || (!!s.Minion && !(s.Tags || []).includes('Attack')));




  const CLIP_FLOOR = { ranger: { split_shot: 0.35, hoarfrost_volley: 0.35 }, samurai: { viper_fang: 0.163, flurry: 0.184, twin_cuts: 0.138 }, necromancer: { orbiting_hammers: 0.3733 }, mage: { pyre_of_faith: 0.1 } };






  const CLIP_SETS = {"bomb_bow_lob":[[1.0267,0.6533,1]],"bomb_flick":[[0.5667,0.15,1]],"bomb_lob":[[1.4227,1.0023,1]],"dual_melee":[[0.574,0.287,1],[0.602,0.301,1],[0.574,0.287,1],[0.609,0.3045,1]],"mage_arc":[[0.7833,0.4833,1],[0.6333,0.3927,1]],"mage_bolt":[[0.94,0.58,1],[1.3067,0.686,1]],"mage_leap":[[1.35,0.837,0.7]],"mage_melee":[[0.8657,0.3757,0.85],[0.9583,0.3143,0.85]],"mage_nova":[[1.0133,0.02,1],[0.9333,0.02,1]],"mage_slam":[[1.4667,0.88,0.72]],"martial_both":[[0.42,0.2683,1.1],[0.5447,0.387,1.1],[0.5733,0.3297,1]],"martial_combo":[[0.4533,0.2833,1.1],[0.42,0.2683,1.1],[0.5447,0.387,1.1],[0.77,0.56,1]],"martial_flurry":[[0.3967,0.2683,1.25],[0.516,0.387,1.25],[0.504,0.396,1.25]],"necro_channel":[[1.1667,1.05,1],[0.9,0.45,1],[0.9,0.36,1]],"necro_melee":[[1.0417,0.5,1],[1.3433,0.91,1.1]],"necro_rally":[[0.88,0.4533,1.15]],"necro_reap":[[1.3433,0.52,1.15],[1.2953,0.4578,1.1]],"necro_summon_mage":[[1.5467,1.12,1.15]],"onehand_melee":[[0.525,0.245,1],[0.525,0.245,1],[0.825,0.525,1]],"paladin_buff":[[0.8,0.36,1]],"paladin_cast":[[0.4417,0.1943,1]],"paladin_charge":[[0.9808,0.4458,1]],"paladin_consecrate":[[0.9208,0.7258,1.2]],"paladin_hammer_blow":[[0.5833,0.245,1],[0.4858,0.1943,1],[0.9,0.375,1],[0.8,0.3333,1]],"paladin_holy_slash":[[0.9167,0.35,1.35]],"paladin_judgement":[[0.9333,0.4,1.1]],"paladin_melee":[[0.6417,0.35,1],[0.6508,0.355,1],[0.55,0.3,1],[0.7333,0.4,1]],"paladin_slam":[[1.15,0.7973,1.1]],"raise_ground":[[2.0267,1.3933,1.2]],"ranger_cast":[[0.615,0.369,1]],"ranger_caustic":[[0.84,0.54,1.15]],"ranger_fuse":[[1.45,1.1,1.2]],"ranger_hoarfrost":[[0.75,0.51,1.35]],"ranger_lightning":[[0.6667,0.3067,1.15]],"ranger_nova":[[0.775,0.5,1]],"ranger_place":[[0.8333,0.125,1.3]],"ranger_power":[[0.8983,0.5063,1.2]],"ranger_quick":[[0.56,0.24,1],[0.574,0.2733,1],[0.6017,0.2533,1],[0.6333,0.285,1]],"ranger_rain":[[1.1573,0.504,1.25]],"ranger_split":[[1.4,0.9333,1.35]],"ranger_vault":[[0.9333,0.6417,1.25]],"samurai_chain":[[0.645,0.301,1]],"samurai_charge":[[1.2,0.4,1]],"samurai_crescent":[[0.72,0.464,1.2]],"samurai_flurry":[[1.1,0.2383,1]],"samurai_iaido":[[0.5542,0.3208,1]],"samurai_melee":[[0.7,0.336,1],[0.775,0.372,1],[0.7667,0.368,1],[0.675,0.324,1]],"samurai_mirage":[[0.42,0.07,1]],"samurai_nova":[[0.6,0.23,1]],"samurai_slam":[[1.36,0.864,1.2]],"samurai_spin":[[0.31,0.21,1],[0.2,0.1,1],[0.56,0.28,1]],"samurai_throw":[[0.56,0.294,1]],"samurai_twin_cuts":[[0.615,0.287,1],[0.645,0.301,1],[0.6225,0.2905,1],[0.6525,0.3045,1]],"shield_melee":[[0.5833,0.245,1],[0.6508,0.4733,1],[0.45,0.23,1],[0.7333,0.44,1]],"spin_dr85":[[0.4,0.3,1.3],[2.0717,1.0359,1],[0.7,0.35,1]],"unarmed_punch":[[0.5667,0.2607,1],[0.5833,0.2683,1],[0.78,0.52,1]],"warrior_bolt":[[0.7833,0.3603,1]],"warrior_chain":[[0.9,0.46,1]],"warrior_leap":[[1.612,1.092,0.62]],"warrior_nova":[[1,0.58,1]],"warrior_slam":[[1.4667,0.02,0.72],[1.3933,0.02,0.72]],"warrior_slash":[[0.66,0.345,1],[0.658,0.3603,1],[0.66,0.345,1]],"warrior_strike":[[0.8657,0.3757,1],[0.9583,0.3143,1]]};
  const CLIP_PICK = {"cls":{"warrior":[{"punch":"unarmed_punch","slash":"warrior_slash"},{"melee":"warrior_strike","slam":"warrior_slam","leap":"warrior_leap","projectile":"warrior_bolt","nova":"warrior_nova","chain":"warrior_chain"}],"mage":[{"punch":"unarmed_punch","slash":"warrior_slash"},{"melee":"mage_melee","slam":"mage_slam","leap":"mage_leap","projectile":"mage_bolt","nova":"mage_nova","chain":"mage_arc"}],"necromancer":[{"punch":"unarmed_punch","slash":"warrior_slash","reap":"necro_reap","summon_skeletal_mage":"necro_summon_mage","summon_bone_golem":"necro_summon_mage","grave_call":"necro_rally","grave_reap":"necro_reap","soul_rend":"necro_melee","pyre_burst":"necro_summon_mage","marrow_lance":"necro_melee","summon_flame_golem":"necro_summon_mage","summon_ice_golem":"necro_summon_mage","summon_storm_golem":"necro_summon_mage","summon_venom_golem":"necro_summon_mage"},{"melee":"necro_melee","slam":"mage_slam","leap":"mage_leap","projectile":"mage_bolt","nova":"mage_nova","chain":"mage_arc","summon":"raise_ground","beam":"necro_channel"}],"paladin":[{"punch":"unarmed_punch","hammer_blow":"paladin_hammer_blow","holy_slash":"paladin_holy_slash","judgement":"paladin_judgement","consecrated_ground":"paladin_consecrate","holy_charge":"paladin_charge","orbiting_hammers":"paladin_buff","hammerstorm":"paladin_buff","cyclone":"samurai_spin"},{"melee":"paladin_melee","slam":"paladin_slam","leap":"warrior_leap","projectile":"paladin_cast","nova":"paladin_buff","chain":"paladin_cast","charge":"paladin_charge","orbit":"paladin_buff","skyfall":"paladin_judgement","ground":"paladin_consecrate","summon":"paladin_buff","totem":"paladin_buff","blink":"paladin_cast","rain":"paladin_buff"}],"ranger":[{"punch":"unarmed_punch","quick_shot":"ranger_quick","power_shot":"ranger_power","split_shot":"ranger_split","arrow_rain":"ranger_rain","wind_vault":"ranger_vault","lightning_arrow":"ranger_lightning","summon_ballista":"ranger_place","caustic_arrow":"ranger_caustic","fuse_arrow":"ranger_fuse","hoarfrost_volley":"ranger_hoarfrost"},{"projectile":"ranger_cast","chain":"ranger_cast","nova":"ranger_nova","rain":"ranger_rain","dash":"ranger_vault","totem":"ranger_nova","summon":"ranger_nova"}],"samurai":[{"punch":"unarmed_punch","twin_cuts":"samurai_twin_cuts","flurry":"samurai_flurry","iaido_thrust":"samurai_iaido","crescent_slash":"samurai_crescent","thousand_cuts":"samurai_mirage","sheathe":"samurai_nova"},{"melee":"samurai_melee","slam":"samurai_slam","leap":"warrior_leap","projectile":"samurai_throw","nova":"samurai_nova","chain":"samurai_chain","spin":"samurai_spin","charge":"samurai_charge","orbit":"samurai_nova"}]},"style":{"SwordShield":[["paladin"],{"hammer_blow":"paladin_hammer_blow","holy_slash":"paladin_holy_slash","judgement":"paladin_judgement","consecrated_ground":"paladin_consecrate","holy_charge":"paladin_charge","orbiting_hammers":"paladin_buff","hammerstorm":"paladin_buff","cyclone":"samurai_spin"},{"melee":"shield_melee","slam":"paladin_slam","leap":"warrior_leap","projectile":"paladin_cast","nova":"paladin_buff","chain":"paladin_cast","charge":"paladin_charge","orbit":"paladin_buff","skyfall":"paladin_judgement","ground":"paladin_consecrate","summon":"paladin_buff","totem":"paladin_buff","blink":"paladin_cast","rain":"paladin_buff"}],"DualWield":[[],{"twin_cuts":"samurai_twin_cuts","flurry":"samurai_flurry","iaido_thrust":"samurai_iaido","crescent_slash":"samurai_crescent","thousand_cuts":"samurai_mirage","sheathe":"samurai_nova"},{"melee":"dual_melee","slam":"samurai_slam","leap":"warrior_leap","projectile":"samurai_throw","nova":"samurai_nova","chain":"samurai_chain","spin":"samurai_spin","charge":"samurai_charge","orbit":"samurai_nova"}],"Martial":[[],{"punch":"martial_combo","twin_cuts":"martial_both","flurry":"martial_flurry","cyclone":"samurai_spin"},{"melee":"martial_combo"}],"OneHand":[[],{"slash":"onehand_melee","strike":"onehand_melee","flurry":"onehand_melee","cyclone":"samurai_spin"},{"melee":"onehand_melee"}],"Wield_Bow":[["ranger"],{"quick_shot":"ranger_quick","power_shot":"ranger_power","split_shot":"ranger_split","arrow_rain":"ranger_rain","wind_vault":"ranger_vault","lightning_arrow":"ranger_lightning","summon_ballista":"ranger_place","caustic_arrow":"ranger_caustic","fuse_arrow":"ranger_fuse","hoarfrost_volley":"ranger_hoarfrost"},{"projectile":"ranger_cast","chain":"ranger_cast","nova":"ranger_nova","rain":"ranger_rain","dash":"ranger_vault","totem":"ranger_nova","summon":"ranger_nova"}],"Wield_Staff":[["mage"],{"slash":"warrior_slash"},{"melee":"mage_melee","slam":"mage_slam","leap":"mage_leap","projectile":"mage_bolt","nova":"mage_nova","chain":"mage_arc"}],"Wield_Scythe":[["necromancer"],{"slash":"warrior_slash","reap":"necro_reap","summon_skeletal_mage":"necro_summon_mage","summon_bone_golem":"necro_summon_mage","grave_call":"necro_rally","grave_reap":"necro_reap","soul_rend":"necro_melee","pyre_burst":"necro_summon_mage","summon_flame_golem":"necro_summon_mage","summon_ice_golem":"necro_summon_mage","summon_storm_golem":"necro_summon_mage","summon_venom_golem":"necro_summon_mage"},{"melee":"necro_melee","slam":"mage_slam","leap":"mage_leap","projectile":"mage_bolt","nova":"mage_nova","chain":"mage_arc","summon":"raise_ground","beam":"necro_channel"}],"Wield_TwoHandSword":[["warrior"],{"slash":"warrior_slash"},{"melee":"warrior_strike","slam":"warrior_slam","leap":"warrior_leap","projectile":"warrior_bolt","nova":"warrior_nova","chain":"warrior_chain"}],"Wield_Wand":[["mage","necromancer"],{"slash":"warrior_slash"},{"melee":"mage_melee","slam":"mage_slam","leap":"mage_leap","projectile":"mage_bolt","nova":"mage_nova","chain":"mage_arc"}],"Default":[[],{},{}]},"def":{"melee":"warrior_strike","slam":"warrior_slam","leap":"warrior_leap","projectile":"mage_bolt","nova":"mage_nova","chain":"mage_arc","skill:skipshell":"bomb_bow_lob","skill:viper_smoke":"bomb_flick","skill:cyclone":"spin_dr85","bomb":"bomb_lob"}};










  const CLIP_SHAPES = new Set(['Melee', 'Slam', 'Leap', 'Projectile', 'Nova', 'Chain', 'Skyfall', 'Rain', 'Bomb']);





  const CLIP_BEFORE_117 = { ranger_fuse: ['ranger_power', 'ranger_power'], ranger_caustic: ['ranger_lightning', 'ranger_lightning'], ranger_hoarfrost: ['ranger_split', ''] };





  const weaponStance = (GD, ch) => {
    const kind = slot => { const it = (ch.items || []).find(i => i.slot === slot); const b = it && GD.bases[lc(it.base)]; const k = b ? String(b.Class || '') : ''; return k === 'Greatsword' ? 'TwoHandSword' : k; }; // the game data calls a two-handed sword Greatsword, weapon_styles.json TwoHandSword (Wield_TwoHandSword)
    const n = kind('MainHand'), r = kind('OffHand');
    const two = k => k === 'TwoHandSword' || k === 'Staff' || k === 'Scythe' || k === 'Bow', fist = k => k === 'Claw' || k.includes('Fist');
    const shield = !!r && r.includes('Shield') && r !== 'MaceShield', dual = !!r && !shield && r !== 'Tome' && r !== 'Quiver' && !two(r);
    let st = n ? (n === 'MaceShield' ? 'SwordShield' : n === 'DualBlades' ? 'DualWield' : two(n) ? '' : fist(n) ? 'Martial' : shield ? 'SwordShield' : dual ? 'DualWield' : 'OneHand')
      : shield ? 'SwordShield' : r && fist(r) ? 'Martial' : '';
    if (n && (!st || st === 'OneHand')) { const w = CLIP_PICK.style['Wield_' + n]; if (w && !w[0].includes(lc(ch.classId))) st = 'Wield_' + n; }
    return st;
  };
  const clipSetFor = (GD, ch, skillId, sk) => {
    const id = lc(skillId), dv = lc(sk.Delivery || ''), st = weaponStance(GD, ch), s = st && CLIP_PICK.style[st], c = CLIP_PICK.cls[lc(ch.classId)];
    const old = !apiBuildAtLeast(GD, 117, '2026-12-16T19'), was = (v, i) => v && old && CLIP_BEFORE_117[v] ? CLIP_BEFORE_117[v][i] : v;


    const set = (s && !s[0].includes(lc(ch.classId)) && (was(s[1][id], 1) || s[2][dv])) || (c && (was(c[0][id], 0) || c[1][dv])) || CLIP_PICK.def['skill:' + id] || CLIP_PICK.def[dv]






      || (dv === 'skyfall' ? CLIP_PICK.def.nova : undefined);
    return set && CLIP_SETS[set] ? { set, stance: st, clips: CLIP_SETS[set] } : null;
  };

  const clipCycle = (clips, use, rmin, rmax) => {
    let t = 0;
    for (const [span, blow, rate] of clips) { const u = Math.max(rmin, Math.min(span / Math.max(0.1, use) * Math.max(0.05, rate), Math.max(rmin, rmax))); t += Math.max(span / u, blow / u + 0.02); }
    return t / clips.length;
  };




  const bleedKeepMemo = new Map();
  function bleedKeepHeld(mu, lo, span, cc, cm, nc, shares, cap) {
    const key = [mu.toFixed(2), (span / Math.max(lo, 1e-9)).toFixed(3), cc.toFixed(3), cm.toFixed(3), nc.toFixed(3), shares.map(x => x.toFixed(3)).join('/'), cap].join('|');
    let unit = bleedKeepMemo.get(key);
    if (unit == null) {
      let s = 12345; const rnd = () => { s = (s * 1664525 + 1013904223) % 4294967296; return s / 4294967296; };
      const n = Math.max(200, Math.min(6000, Math.round(mu * 30))), step = 1 / mu, r = new Float64Array(cap), end = new Float64Array(cap);
      let held = 0, sum = 0, cnt = 0;
      for (let i = 0; i < n; i++) {
        const now = i * step, size = shares[i % shares.length] * (1 + (span / Math.max(lo, 1e-9)) * rnd()) * (rnd() < cc ? cm : nc);
        let free = -1, li = -1, lw = Infinity, tot = 0;
        for (let k = 0; k < held; k++) { if (end[k] <= now) { if (free < 0) free = k; r[k] = 0; continue; } tot += r[k]; const w = r[k] * (end[k] - now); if (w < lw) { lw = w; li = k; } }
        if (now >= 2) { sum += tot; cnt++; } // the held Bleeds as this one arrives, after two lives of filling
        if (free >= 0) { r[free] = size; end[free] = now + 1; } else if (held < cap) { r[held] = size; end[held] = now + 1; held++; } else if (size > lw) { r[li] = size; end[li] = now + 1; }
      }
      unit = cnt ? sum / cnt : 0; if (bleedKeepMemo.size > 4000) bleedKeepMemo.clear(); bleedKeepMemo.set(key, unit);
    }
    return unit * lo; // sizes were in units of the lowest roll
  }
  const TC_OVER = { at: 6.74, over: 1.342, slope: 0.1215 }, TC_RATE_TOP = 1 / 0.12;
  const TC_CYCLE = [[1.031, 0.706], [1.077, 0.699], [1.146, 0.693], [1.283, 0.686], [1.321, 0.684], [1.342, 0.683], [1.533, 0.678]];





  const TF_RATE_CAP = 2.20 * (1 + 0.57 + 0.203) * 0.94 * 0.94 / 1.010, TF_CAP_CYCLE = 0.416;






  const STRIKE_RELEASE = 0.65, STRIKE_TAIL = 0.5, STRIKE_SEQ_PROVEN = new Set(['viper_fang']), STRIKE_SEQ_GUESS = new Set(['flurry', 'thunderfall', 'soul_rend', 'twin_cuts']);


  const DRAGON_QUIRKS = {
    ranger_skyhunter_hail_of_talons: {
      skipLess: 'Hail of Talons: its 8% less damage is left out, as the game\'s skill panel does (Split Shot hit ranges match only without it).',
    },
  };


  function extractCharacter(save) {
    const R = (save.props || {}).Record;
    if (!R || !R.Summary) throw new Error('This is not a Broken Oath character save (BO_Char_*.sav).');
    const S = R.Summary;
    return {
      id: S.ID, name: S.Name, classId: S.ClassId, level: S.Level || 1 /* a level 1 character's save leaves Level out (BO_N2_Char of a new Warrior, build 125, 25 Dec 2026) */, league: S.League, lastZone: S.LastZone,



      items: (R.Items || []).filter(i => i.EquippedSlot && i.EquippedSlot !== 'None').map(i => Object.assign(i.EquippedSlot === 'Idol' && Number.isInteger(i.GridX) && Number.isInteger(i.GridY) ? { gx: i.GridX, gy: i.GridY } : i.EquippedSlot === 'DwarvenRune' && Number.isInteger(i.GridX) && i.GridX >= 0 ? { socket: 'r60_socket_' + i.GridX } : {}, {
        slot: i.EquippedSlot, base: i.BaseID, rarity: i.Rarity, unique: i.UniqueID, name: i.Name, level: i.ItemLevel, quality: i.Quality || 0, grade: i.BaseGrade95 || 0, ...(i.RuneHold251 > 0 ? { hold: true } : {}), ...(i.Unsworn93 > 0 ? { unsworn: i.Unsworn93 } : {}), // unsworn: see heldRoll; hold: Rivenhold socket (gearRuneRoom)
        affixes: (i.Affixes || []).map(a => ({ id: a.AffixId, tier: a.Tier, v: a.Value, v2: a.Value2, crafted: !!a.bCrafted, oath: !!a.bOath83, scar: !!a.bScar93, ...(a.RivenGrowNG > 0 ? { grow: a.RivenGrowNG } : {}) })), runes: i.Runes || [], // scar: the line Unswearing added (not boosted on a Great / Flawless Rare, see collectMods)
      })),
      passives: R.PassiveNodeIds || [], bonusPoints: R.BonusPassivePoints || 0, gems: R.Gems || [], gemLevels: R.GemLevels || {},
      sockets: (R.Sockets || []).map(s => ({ skill: s.SkillId, supports: (s.Supports || []).filter(Boolean), conduit: s.ConduitLink || '' })),
      hotbar: R.Hotbar || [], weaponId: R.WeaponId, dragonNodes: R.DragonlingNodes || [], dragonAspect: R.DragonlingAspect || '', dragonLineage: typeof R.DragonLineage === 'string' ? R.DragonLineage : '', // the Lineage (dragonClass); not yet seen in a save
      mainSkill: R.MainSkillPin || '',




      swornVows: (Array.isArray(R.ZoneFlags) ? R.ZoneFlags : []).filter(f => typeof f === 'string' && f.startsWith('vow:')).map(f => f.slice(4)),



      oaths: Object.assign({}, R.OathMasteries95 || {}),


      temper: Object.fromEntries(Object.entries(R.SupportTemper126 || {}).filter(([k, v]) => k && +v > 0).map(([k, v]) => [lc(k), +v])),
      supportGems: R.SupportGems || [], // spare support gems in the inventory




      potItems: savePotions(R),
      rupture: Math.max(+((R.RiftMap || {}).BestML) || 0, +((R.RiftMap || {}).RivenOpen) || 0), // Rupture Level as creator.js ruptureNow()


      rivenTier: +((R.RiftMap || {}).RTOpen102) || 0,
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
        else u.Mods.forEach((m, i) => { if (m.Mod) it.affixes.push({ id: 'unique:' + i, tier: 0, v: at(m.Min, m.Max), v2: at(m.Min2, m.Max2) }); });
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
    const main = skills.slice().sort((a, b) => (b.u || []).length - (a.u || []).length)[0];
    const sig = JSON.stringify([j.c, j.l, j.p.length, j.p.slice(-3), j.t || '']);
    let hash = 0; for (let i = 0; i < sig.length; i++) hash = (hash * 31 + sig.charCodeAt(i)) | 0;
    return {
      id: 'code:' + (hash >>> 0).toString(16), name: (j.t || j.c + ' build') + ' (code)', classId: j.c, level: j.l || 1, league: '', lastZone: '',
      items, passives: j.p.filter(id => !/^start_/.test(id)), gems: [...new Set([...Object.keys(gemLevels), ...hotbar.filter(h => h && h !== 'move'), ...bar2])], gemLevels, oaths,
      sockets: skills.filter(s => (s.u || []).length).map(s => ({ skill: s.k, supports: s.u.filter(x => x && !String(x).includes('@')) })),
      hotbar, weaponId: '', dragonNodes: j.dn || [], dragonAspect: aspectId(GD, j.da), mainSkill: main ? main.k : '', supportGems: [],
      fromCode: true, codeWarnings: warnings,
    };
  }


  function splitTags(tags) {
    const types = []; const conds = []; let gemScaled = false;
    for (const t of tags || []) {
      if (t === 'Elemental') types.push('Fire', 'Cold', 'Lightning');
      else if (DT.includes(t)) types.push(t);
      else if (t === 'GemScaled') gemScaled = true;
      else if (t.includes('=')) { /* trigger parameters */ }
      else conds.push(t);
    }
    return { types, conds, gemScaled };
  }
  const has = (set, t) => set.has(lc(t));




  const TRIG_WHEN = new Set(['Hit', 'Crit', 'SkillUse', 'Kill', 'Roll', 'Block', 'WhenHit', 'MinionDeath', 'Pulse']);




  const TRIG_SHAPE = new Set(['Nova', 'DawnPillar', 'SkySwords', 'Eruption', 'Whirl', 'StormWolf', 'Afterimage']);
  const TRIG_STATE = new Set(['VsBurning', 'VsBurningOrShocked']);


  const trigCounted = m => { const t = trigParse({ tags: m.tags || m.Tags || [] }); return ['Hit', 'Crit', 'SkillUse'].includes(t.when) && t.pct > 0 && (!t.shape || TRIG_SHAPE.has(t.shape)) || (t.when === 'Hit' && t.conds.includes('Fury')); };
  function trigParse(m) {
    const p = {}; let when = null, shape = null; const conds = [], types = [], state = [];
    for (const t of m.tags || []) {
      if (t.includes('=')) { const [k, v] = t.split('='); p[k] = isNaN(+v) ? v : +v; }
      else if (TRIG_WHEN.has(t)) when = t;
      else if (TRIG_SHAPE.has(t)) shape = t;
      else if (TRIG_STATE.has(t)) state.push(t);
      else if (DT.includes(t)) types.push(t);
      else conds.push(t);
    }
    return { when, shape, conds, types, state, nth: p.Nth || 1, pct: p.Pct || 0, count: p.Count || 1, element: p.Element || null, perTarget: p.PerTarget || 0, cooldown: m.v2 || 0, params: p };
  }



  const SUPPORT_TRIGGERS_85 = new Set(['skyward_oath', 'stormhound_pact', 'rimewake', 'dawnbringer', 'venom_bloom']);





  const OATHWORD_2H = 1;
  function wordPower2H(rw, twoHand, GD, mod) {
    if (!(twoHand && rw && rw.Power2H > 1)) return 1;
    if (!(GD && is084(GD))) return OATHWORD_2H;
    if (mod && is088(GD) && mod.bLocal) return 1;
    return rw.Power2H;
  }

  function vowLevelShare(GD) { return is085(GD) ? 1 : is056(GD) ? ruleNum(GD, 'r83.VOWS.VowSkillLevelShare', 0.5) : 1; }
  function vowShare(GD, n) { const s = GD.vowShares || []; return s.length ? s[Math.min(n, s.length - 1)] : 1; }




  const KEEP_OWNED_ROLL = { community_wild_trogs_thunderchord: { 4: 180 } };




  const UNIQUE_LINE_SCALE = {
    wyrmblade_of_the_black_oath: { 0: 1.5, 4: 1.5 }, kingbreaker: { 0: 0.6, 1: 0.6, 3: 1.5 }, gravesong: { 0: 1.5, 1: 1.5, 2: 1.5 },
    gravecleaver: { 1: 1.5, 2: 2 }, stormfang: { 0: 1.75, 1: 1.75, 2: 1.75, 4: 1.75 }, rimecrown_staff: { 0: 1.5, 1: 0.35 },
    dawnforge_maul: { 0: 1.25, 1: 1.25, 2: 1.25, 4: 1.25 }, glass_soul: { 0: 0.5, 1: 0.5 }, the_unyielding_vow: { 0: 0.25 },
    the_patient_bastion: { 0: 0.25 }, the_heartwood_girdle: { 0: 0.25 }, crown_of_the_quiet_ward: { 0: 0.1875 },
    windwrit_treads: { 0: 0.125 }, the_oathkeepers_stand: { 0: 0.25 }, mouth_of_the_mire: { 0: 0.5, 1: 0.5, 2: 0.5 },
    drune_grave_rot: { 1: 0.5 }, cinderwick: { 5: 0.6 }, cinderwick_primal: { 7: 0.6 },
    starcallers_staff: { 3: 1.5 }, wintercall_orb: { 1: 2 }, dawnwardens_verdict: { 0: 1.5, 1: 1.5, 2: 1.5 },
    halo_of_the_restless_saint: { 3: 0.4, 5: 0.39 }, lightsworn_reliquary: { 2: 2 }, hollowhorn: { 2: 1.25, 4: 1.3 },
    charnel_bell: { 2: 0.4 }, wand_of_the_ash_march: { 0: 2, 3: 1.5 }, skyrend: { 2: 2, 3: 3 },
    thornwake: { 2: 0.5, 3: 2 }, ravenmaw: { 2: 2 }, hoarfall: { 2: 2 },
    the_bellwarden: { 3: 1.5 }, the_oathsplit_fang: { 2: 2, 3: 2 }, the_last_harvest: { 3: 2, 4: 3 },
    gravetithe: { 2: 2, 3: 2.5 }, the_last_petal: { 1: 2 }, rimewrit: { 0: 4, 2: 2 },
    templars_troth: { 0: 2, 1: 2 }, the_gate_that_answers: { 0: 1.5 }, overclock_coil: { 1: 1.5 },
    kingbreaker_primal: { 0: 0.3, 1: 0.3, 3: 1.5 }, gravesong_primal: { 0: 1.5, 1: 1.5, 2: 1.5 }, gravecleaver_primal: { 1: 1.5, 2: 2 },
    stormfang_primal: { 0: 1.75, 1: 1.75, 2: 1.75, 4: 1.75 }, rimecrown_staff_primal: { 0: 1.5, 1: 0.35 }, wintercall_orb_primal: { 1: 2 },
    charnel_bell_primal: { 2: 0.4 }, twinscar: { 0: 0.7, 6: 0.7, 7: 0.3334 }, community_sleepy_cats_coil: { 0: 0.8 },
    stormstring: { 0: 0.34, 4: 0.6, 6: 0.6 }, veinwrit_grips: { 0: 0.8 } };










  let LINE_SRC = null, LINE_TABLE = null;
  function lineTable(GD) {
    const g = GD || (typeof window !== 'undefined' ? window.GD : null), s = g && g.rules && g.rules['r85.METASYS.UniqueLineScale'];
    if (typeof s !== 'string' || !s) return UNIQUE_LINE_SCALE;
    if (s === LINE_SRC) return LINE_TABLE || UNIQUE_LINE_SCALE;
    const t = {}; let ok = true; // "id:line=k,..." as the log prints it; entries at x1 left out, as in the block
    for (const e of s.replace(/,\s*$/, '').split(',')) {
      const p = /^\s*(\w+):(\d+)=([\d.]+)\s*$/.exec(e);
      if (!p) { ok = false; break; }
      if (+p[3] !== 1) (t[lc(p[1])] = t[lc(p[1])] || {})[p[2]] = +p[3];
    }
    LINE_SRC = s; LINE_TABLE = ok ? t : null; // a value we cannot read: the coded block
    return LINE_TABLE || UNIQUE_LINE_SCALE;
  }
  function uniqueLineScale(uid, i, GD) {
    const u = lineTable(GD)[lc(uid)]; return (u && u[i]) || 1;
  }

  function uniqueLineValue(uid, i, x, GD) {
    const k = uniqueLineScale(uid, i, GD); if (k === 1 || x == null || typeof x !== 'number') return x;



    const p = Math.pow(10, (String(+x.toPrecision(7)).split('.')[1] || '').length);







    const x7 = +x.toPrecision(7), r = Math.round(x7 * k * p) / p;
    return r === 0 && x !== 0 ? Math.round(x7 * k * p * 10) / (p * 10) : r;
  }

  function uniqueLineShown(uid, i, um, GD) {
    if (!um || uniqueLineScale(uid, i, GD) === 1) return um;
    const o = Object.assign({}, um); for (const f of ['Min', 'Max', 'Min2', 'Max2']) if (o[f] != null) o[f] = uniqueLineValue(uid, i, o[f], GD);
    return o;
  }

  const RARE_COUNT_STATS = new Set(['SkillLevel', 'Projectiles', 'Chains', 'TotemCount', 'MinionCap', 'CurseLimit', 'MaxResist']);


  const MIRROR_COUNTS = new WeakMap();
  const mirrorCountStats = (GD, extra) => {
    let s = MIRROR_COUNTS.get(GD);
    if (!s) { s = new Set([...extra, ...(GD.countStats || ['Repeats', 'Pierce', 'Fork', 'Afterimages', 'BrandCount', 'OrbitMax', 'SkyfallRepeat', 'ChannelRepeats'])]); MIRROR_COUNTS.set(GD, s); }
    return s;
  };



  const IDOL_SCALE = { 'idol_': 0.7, 'idol_phys_': 0.5, 'idol_elemental_': 0.5, 'idol_spell_': 0.5, 'idol_melee_': 0.5, 'idol_crit_': 0.5, 'idol_attack_speed_': 0.55, 'idol_cast_speed_': 0.55,
    'idol_chain_damage_': 1.3, 'idol_orbit_damage_': 1.3, 'idol_slam_': 1.3, 'idol_projectile_damage_': 1.3, 'idol_holy_damage_': 1.3, 'idol_poison_damage_': 1.0, 'idol_fire_damage_': 1.3,
    'idol_cold_damage_': 1.3, 'idol_lightning_damage_': 1.3, 'idol_minion_': 1.0, 'idol_minion_life_': 1.3, 'idol_ballista_': 1.3, 'idol_channel_': 1.3, 'idol_bow_area_': 1.3,
    'idol_trap_damage_': 1.3, 'idol_shield_damage_': 1.3, 'idol_bleed_damage_': 1.3 };
  const IDOL_SCALE_EXACT = { idol_grand_life_inc: 1.0 };




  const idolRound = (x, k) => k === 1 || !x || typeof x !== 'number' ? x : Number.isInteger(x) ? (Math.round(x * Math.fround(k)) || Math.sign(x)) : Math.round(x * Math.fround(k) * 10) / 10;







  const AFFIX_SCALE = { riven95_area: 0.83, riven95_attack_speed_local: 0.89, riven95_cast_speed: 0.85, riven95_cast_speed_2h: 0.86, riven95_cold_added_local: 0.83, riven95_cold_dmg_inc: 0.83, riven95_cold_dmg_inc_2h: 0.83, riven95_cold_spell_added: 0.84, riven95_cold_spell_added_2h: 0.84, riven95_cooldown_recovery: 0.77, riven95_crit_global: 0.87, riven95_crit_local: 0.87, riven95_crit_multi: 0.87, riven95_dot_multi: 0.78, riven95_fire_added_local: 0.83, riven95_fire_dmg_inc: 0.83, riven95_fire_dmg_inc_2h: 0.83, riven95_fire_spell_added: 0.84, riven95_fire_spell_added_2h: 0.84, riven95_lightning_added_local: 0.83, riven95_lightning_dmg_inc: 0.83, riven95_lightning_dmg_inc_2h: 0.83, riven95_lightning_spell_added: 0.84, riven95_lightning_spell_added_2h: 0.84, riven95_minion_dmg: 0.84, riven95_minion_dmg_2h: 0.84, riven95_minion_dmg_jewel: 0.84, riven95_phys_added_local: 0.84, riven95_phys_inc_local: 0.84, riven95_poison_dmg_inc: 0.83, riven95_poison_dmg_inc_2h: 0.83, riven95_poison_spell_added: 0.84, riven95_poison_spell_added_2h: 0.84, riven95_skill_level: 0.66, riven95_skill_level_2h: 0.5, riven95_skill_level_bow: 0.66, riven95_spell_inc: 0.85, riven95_spell_inc_2h: 0.85 };
  const AFFIX_SCALE_PREFIX = { skill_level: 0.75, mythic_breaker_world: 0.3 };




  const AFFIX_SCALE_85 = { riven95_area: 0.93, riven95_attack_speed_local: 0.95, riven95_cast_speed: 0.93, riven95_cast_speed_2h: 0.95, riven95_cold_added_local: 0.95, riven95_cold_dmg_inc: 0.96, riven95_cold_dmg_inc_2h: 0.95, riven95_cold_spell_added: 0.94, riven95_cold_spell_added_2h: 0.95, riven95_cooldown_recovery: 0.85, riven95_crit_global: 0.94, riven95_crit_local: 0.94, riven95_crit_multi: 0.94, riven95_dot_multi: 0.88, riven95_fire_added_local: 0.95, riven95_fire_dmg_inc: 0.96, riven95_fire_dmg_inc_2h: 0.95, riven95_fire_spell_added: 0.94, riven95_fire_spell_added_2h: 0.95, riven95_lightning_added_local: 0.95, riven95_lightning_dmg_inc: 0.96, riven95_lightning_dmg_inc_2h: 0.95, riven95_lightning_spell_added: 0.94, riven95_lightning_spell_added_2h: 0.95, riven95_minion_dmg: 0.95, riven95_minion_dmg_2h: 0.96, riven95_minion_dmg_jewel: 0.94, riven95_phys_added_local: 0.95, riven95_phys_inc_local: 0.95, riven95_poison_dmg_inc: 0.96, riven95_poison_dmg_inc_2h: 0.95, riven95_poison_spell_added: 0.94, riven95_poison_spell_added_2h: 0.95, riven95_spell_inc: 0.95, riven95_spell_inc_2h: 0.96 };




  const IDOL_SCALE_85 = Object.assign({}, IDOL_SCALE, { 'idol_phys_': 0.75, 'idol_elemental_': 0.75, 'idol_spell_': 0.75, 'idol_melee_': 0.75, 'idol_crit_': 0.75, 'idol_grand_eng_': 1.0, 'idol_entropy_': 1.0, 'idol_chaospen_': 1.0 });
  function affixLineScale(GD, id) {
    if (!is082(GD)) return 1;
    id = lc(id);
    if (is084(GD) && /^riven95_skill_level/.test(id)) return 1;
    if (is085(GD) && id.startsWith('skill_level')) return 1;
    const T = is085(GD) ? AFFIX_SCALE_85 : AFFIX_SCALE;





    if (id === 'riven95_dot_multi' && +GD.apiBuild >= 102) return 1;
    if (T[id] != null) return T[id];
    for (const p in AFFIX_SCALE_PREFIX) if (id.startsWith(p)) return AFFIX_SCALE_PREFIX[p];
    return 1;
  }

  function rivenFloor(GD, id) {
    if (!is085(GD) || !/^riven95_/i.test(id || '')) return null;
    const t = ((GD.affixes[lc(id).replace(/^riven95_/, '')] || {}).Tiers || [])[0];
    return t && t.Max > 0 ? [t.Max * 1.05, t.Max2 > 0 ? t.Max2 * 1.05 : 0] : null;
  }





  function rivenRead(x, k, lo) {
    const y = idolRound(x, k);
    if (!(lo > 0) || typeof x !== 'number' || !(x > 0)) return y;
    return Math.max(y, Math.min(x, Number.isInteger(x) ? Math.ceil(lo - 1e-9) : Math.ceil(lo * 10 - 1e-9) / 10));
  }


  function rivenRead2(x, x2, k, rf) {
    if (!rf || !(x > 0) || typeof x2 !== 'number') return rivenRead(x2, k, rf && rf[1]);
    const sc = rivenRead(x, k, rf[0]) / x, y = x2 * sc;
    return Number.isInteger(x2) ? Math.round(y) : Math.round(y * 10) / 10;
  }
  function idolLineScale(GD, id, tier, itemLevel, lines) {
    if (!is082(GD)) return 1;
    id = lc(id); let k = IDOL_SCALE_EXACT[id];
    if (k == null) { let best = ''; const T = is085(GD) ? IDOL_SCALE_85 : IDOL_SCALE; for (const p in T) if (id.startsWith(p) && p.length > best.length) best = p; if (!best) return 1; k = T[best]; }
    if (is084(GD) && k < 0.7 && itemLevel >= 84 && (tier === 1 || lines >= 5)) k = 0.7;
    return k;
  }




  const HELD_PAST = 3;




  const RIVEN_DEF_LINES = new Set(['life_large', 'life', 'life_pct_ng', 'es_pct_ng', 'es_local', 'es_local_small', 'es_global', 'armour_local', 'armour_local_small', 'evasion_local', 'evasion_local_small'].map(x => 'riven95_' + x));
  function heldRoll(GD, it, a) {
    if (a && RIVEN_DEF_LINES.has(lc(a.id || ''))) return a;
    if (!(+GD.apiBuild >= 102) || !a || (it && (it.unsworn || it.grow)) || a.grow || /^unique:/i.test(a.id || '')) return a;
    if (it && it.rarity === 'Unique' && !a.crafted) return a; // a Vow counts its stored roll
    const af = GD.affixes[lc(a.id)], T = af && (af.Tiers || [])[a.tier || 0];
    if (!T || (af.Mod && (af.Mod.Stat === 'SkillLevel' || af.Mod.Mode === 'Flag'))) return a;
    const over = (x, hi) => typeof x === 'number' && hi != null && hi > 0 && x > hi * HELD_PAST;
    if (!over(a.v, T.Max) && !over(a.v2, T.Max2)) return a;
    return Object.assign({}, a, { v: over(a.v, T.Max) ? T.Max : a.v, v2: over(a.v2, T.Max2) ? T.Max2 : a.v2, held: { v: a.v, v2: a.v2 } });
  }



  function inlayDrop(GD, it) {
    const out = new Map();
    const u = it && it.rarity === 'Unique' && GD.uniques[lc(it.unique || '')];
    if (!u || !sw119(GD, 'd17.VOWFIX119.bInlayOne119')) return out;
    const kind = m => m.Stat + '|' + m.Mode + '|' + (m.Tags || []).slice().sort().join(',');
    const num = x => typeof x === 'number' && isFinite(x) ? x : 0, red = {};
    (it.affixes || []).forEach((a, i) => {
      if (!a.id.startsWith('unique:') || a.off) return;
      const ui = +a.id.slice(7), um = u.Mods[ui]; if (!um || um.Gone || !um.Mod || um.Mod.Mode === 'Flag') return;
      red[kind(um.Mod)] = { i, v: num(uniqueLineValue(it.unique, ui, a.v, GD)) + num(uniqueLineValue(it.unique, ui, a.v2, GD)) };
    });
    (it.affixes || []).forEach((a, i) => {
      if (a.id.startsWith('unique:') || a.crafted) return;
      const af = GD.affixes[lc(a.id)]; if (!af || !af.Mod || af.Mod.Mode === 'Flag') return;
      const r = red[kind(af.Mod)]; if (!r) return;
      const s = affixLineShown(GD, it, a), v = num(s.v) + num(s.v2);
      if (r.v >= v) out.set(i, 'red'); else out.set(r.i, 'inlay');
    });
    return out;
  }
  function affixLineShown(GD, it, a) {
    const a0 = a; a = heldRoll(GD, it, a); // a0: the saved line, for its place among the Vows below
    const af = GD.affixes[lc(a.id)], idol = it.slot === 'Idol' || ((GD.bases[lc(it.base)] || {}).Slot === 'Idol');
    const ok = af && af.Mod && af.Mod.Mode !== 'Flag';
    const k = !ok ? 1 : idol ? (RARE_COUNT_STATS.has(af.Mod.Stat) ? 1 : idolLineScale(GD, a.id, a.tier, it.level || 0, it.affixes.length)) : a.held ? 1 : affixLineScale(GD, a.id);




    let sh = 1, vowN = 0;
    if (ok && it.rarity === 'Unique' && !a.crafted && !/^unique:/i.test(a.id)) {
      const vows = (it.affixes || []).filter(x => !/^unique:/i.test(x.id) && !x.crafted && GD.affixes[lc(x.id)]), n = vows.indexOf(a0);
      if (n >= 0) { vowN = n + 1; sh = vowShare(GD, n) * (af.Mod.Stat === 'SkillLevel' ? vowLevelShare(GD) : 1); }
    }
    const cnt = x => sh === 1 || !x || typeof x !== 'number' ? x : Number.isInteger(x) ? (Math.round(x * sh) || Math.sign(x)) : Math.round(x * sh * 10) / 10;
    const cutFirst = +GD.apiBuild >= 102; // the cut and floor, then the Vow share (rivenRead)
    const rf = k < 1 && (cutFirst || sh === 1) && !idol ? rivenFloor(GD, a.id) : null;







    const top = (sh !== 1 || cutFirst) && k === 1 && !idol ? rivenFloor(GD, a.id) : null;
    const val = (x, two, x1) => cutFirst ? cnt(two && rf ? rivenRead2(x1, x, k, rf) : rivenRead(x, k, rf && rf[0])) : rivenRead(cnt(x), k, rf && (two ? rf[1] : rf[0]));

    const sc1 = t => rf && cutFirst && t && t.Min > 0 && t.Max > 0 ? [rivenRead(t.Min, k, rf[0]) / t.Min, rivenRead(t.Max, k, rf[0]) / t.Max] : null;



    const grow = !idol && a.grow > 1 && RIVEN_DEF_LINES.has(lc(a.id)) ? a.grow : 0;
    const T0 = af && (af.Tiers || [])[a.tier || 0], grewOnly = !grow && !idol && T0 && RIVEN_DEF_LINES.has(lc(a.id)) && typeof a.v === 'number' && a.v > T0.Max;
    const grown = t => { if (!t || !grow) return t; const o = Object.assign({}, t); for (const f of ['Min', 'Max', 'Min2', 'Max2']) if (typeof o[f] === 'number') o[f] = Math.round(o[f] * grow); return o; };
    const tier = t => {
      if (grow) return grown(t);
      if (!t || (k === 1 && sh === 1 && !top)) return t;
      const o = Object.assign({}, t), s1 = sc1(t);
      const end2 = (x, s) => cnt(Number.isInteger(x) ? Math.round(x * s) : Math.round(x * s * 10) / 10);
      for (const [f, i] of [['Min', 0], ['Max', 0], ['Min2', 1], ['Max2', 1]]) if (o[f] != null) o[f] = f[1] === 'i' && top && top[i] > o[f] && Number.isInteger(o[f]) ? cnt(Math.ceil(top[i] - 1e-9))
        : i && s1 ? end2(o[f], f === 'Min2' ? Math.min(s1[0], s1[1]) : Math.max(s1[0], s1[1])) : val(o[f], !!i, i ? t.Max : null);
      return o;
    };
    return { k, sh, vowN, v: val(a.v), v2: val(a.v2, true, a.v), tier, held: a.held || null, grow, grewOnly: !!grewOnly };
  }



  function localDefText(GD, it, mod, text) {
    if (!mod || (mod.Stat || mod.stat) !== 'Defences' || !mod.bLocal || !/Defences/.test(text || '')) return text;
    const b = GD.bases[lc(it && it.base)]; if (!b) return text;
    const ar = b.Armour > 0, ev = b.Evasion > 0, es = b.EnergyShield > 0;
    const w = ar && !ev && !es ? 'Armour' : ar && es && !ev ? 'Armour and Energy Shield' : '';
    return w ? text.replace(/Defences/, w) : text;
  }
  function itemLabel(GD, it) {
    const base = GD.bases[lc(it.base)];
    const u = GD.uniques[lc(it.unique)];
    return (it.name || (u && u.Name) || (base && base.Name) || it.base) + ' (' + it.slot + ')';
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






  const RUNE_HOLD_SLOTS = ['Ring1', 'Ring2', 'Belt', 'Boots'];
  const runeHoldOk = it => !!it && it.rarity === 'Rare' && RUNE_HOLD_SLOTS.includes(it.slot);

  function gearRuneRoom(GD, items) {
    let n = 0;
    for (const it of items || []) {
      if (!it || it.slot === 'DwarvenRune') continue;
      if (it.rarity === 'Unique') n += (GD.uniques[lc(it.unique || '')] || {}).DwarvenSockets || 0;
      else if (it.hold && runeHoldOk(it)) n += 1;
    }
    return n;
  }
  function runeSeats(GD, ch) {
    const items = (ch && ch.items) || [], runes = items.filter(i => i.slot === 'DwarvenRune');
    const sockets = []; for (const id of (ch && ch.passives) || []) { const rid = GD.nodes[id] ? id : (GD.moved || {})[id]; const n = GD.nodes[rid]; if (n && n.Kind === 'Socket' && !sockets.includes(rid)) sockets.push(rid); }
    sockets.sort();
    const deepRoom = gearRuneRoom(GD, items);
    const seat = new Map(), rest = [], deep = [], out = [];
    for (const r of runes) if (r.socket && sockets.includes(r.socket) && !seat.has(r.socket)) seat.set(r.socket, r); else rest.push(r);
    for (const r of rest) { const free = sockets.find(id => !seat.has(id)); if (free) seat.set(free, r); else if (deep.length < deepRoom) deep.push(r); else out.push(r); }
    return { seat, deep, out, sockets };
  }
  function socketedRunes(GD, ch) {
    if (!ch || !Array.isArray(ch.items) || !Array.isArray(ch.passives) || !ch.passives.length) return ch;
    if (!ch.items.some(i => i.slot === 'DwarvenRune')) return ch;
    const out = runeSeats(GD, ch).out; if (!out.length) return ch;
    return Object.assign({}, ch, { items: ch.items.filter(i => !out.includes(i)), runesUnsocketed: (ch.runesUnsocketed || []).concat(out) });
  }


  function collectMods(GD, ch, o) {
    ch = socketedRunes(GD, ch);
    const off = o.off || new Set();
    const mods = []; const notes = []; const sources = [];
    for (const it of ch.runesUnsocketed || []) notes.push('Dwarven rune not counted: ' + itemLabel(GD, it) + ' has no Dwarven Rune Socket (take a socket node on the tree, wear a Deep-Forged item, or a rare ring, belt or boots with a Rivenhold socket).');
    const add = (m, v, v2, src, key, extra) => {
      if (!m || !m.Stat || auditDrop(m)) return;
      mods.push(Object.assign({ stat: m.Stat, mode: m.Mode, tags: m.Tags || [], v: v != null ? v : (m.Value || 0), v2: v2 != null ? v2 : (m.Value2 || 0), local: !!m.bLocal, src, key }, extra || {}));
    };






    const redLineOf = stat => { let best = 0; for (const it of ch.items) { if (off.has('item:' + it.slot)) continue; const u = it.unique && GD.uniques[lc(it.unique)]; if (!u) continue;
      (u.Mods || []).forEach((um, i) => { if ((um.Mod || {}).Stat !== stat) return; const a = (it.affixes || []).find(x => x.id === 'unique:' + i); best = Math.max(best, a && a.off ? 0 : a && typeof a.v === 'number' ? a.v : um.Max || 0); }); } return best; };




    const RELIC_COUNT_STATS = new Set([...RARE_COUNT_STATS, 'OrbitCount', 'WaveCount', 'OrbCount', 'TrapCount']);
    const relicPct = redLineOf('ReliquaryEffect124'), relicRune = relicPct > 0 ? runeSeats(GD, ch).deep[0] || null : null;
    const corePct = redLineOf('CoreSplinter124');





    const limitedOnce = (GD.rules || {})['d15.IDOLFIX.bLimitedIdols15'] != null ? ruleNum(GD, 'd15.IDOLFIX.bLimitedIdols15', 0) > 0 : apiBuildAtLeast(GD, 116, '2026-12-15T21'), limitedSeen = new Set();




    const dupOne = is121(GD), dupSeen = new Set();
    for (const it of ch.items) {
      const key = 'item:' + it.slot; const label = itemLabel(GD, it); const base = GD.bases[lc(it.base)];
      const rw = runewordFor(GD, it, base);
      sources.push({ key, label, group: 'Gear', detail: rw ? 'Runeword: ' + rw.Name : (it.rarity || '') });
      if (off.has(key)) continue;
      if (limitedOnce && it.slot === 'Idol' && it.unique && (GD.uniques[lc(it.unique)] || {}).Limited) {
        const uid = lc(it.unique);
        if (limitedSeen.has(uid)) { notes.push(label + ': a second copy of a Limited red idol counts nothing (game build 116: Limited red idols count once).'); continue; }
        limitedSeen.add(uid);
      }
      let dupRed = false;
      if (dupOne && it.rarity === 'Unique' && it.unique && it.unique !== 'None' && !/\bStackable\b/i.test(((GD.uniques[lc(it.unique)] || {}).Mods || []).map(m => m.Text || '').join(' '))) {
        const uid = lc(it.unique);
        if (dupSeen.has(uid)) { dupRed = true; notes.push(label + ': you wear this red twice, and a red worn twice counts once (patch 121), so ' + (it.slot === 'Idol' ? 'this one counts nothing.' : 'its red lines count nothing here.')); if (it.slot === 'Idol') continue; }
        dupSeen.add(uid);
      }
      const relK = it === relicRune ? 1 + relicPct / 100 : 1; // Gloomsilver Reliquary's rune: every line of it but counts and flags
      const relOn = m => relK !== 1 && m && m.Mode !== 'Flag' && !RELIC_COUNT_STATS.has(m.Stat);




      const qualSpell = base && it.quality > 0 && (((base.Tags || []).includes('Caster') && base.Class !== 'Tome' && swOn(GD, 'bQualCaster114', () => apiBuildAtLeast(GD, 114, '2026-12-13T22'))) || ((base.Tags || []).includes('RuneDagger') && swOn(GD, 'bQualRune121', () => false)))
        ? 1 + Math.min(QUALITY_CAP, +it.quality) / 100 : 1;
      const qualOn = m => qualSpell !== 1 && m.Stat === 'Damage' && m.Mode === 'Inc' && (m.Tags || []).length === 1 && m.Tags[0] === 'Spell';
      if (base) for (const m of base.Implicits || []) add(m, (relOn(m) ? (m.Value || 0) * relK : m.Value) * (qualOn(m) ? qualSpell : 1), m.Value2, label + ' · implicit' + (qualOn(m) ? ' (x' + qualSpell.toFixed(2) + ' Quality)' : ''), key);
      if (corePct > 0 && it.slot === 'MainHand' && base && /^Core Touched /i.test(base.Name || '')) {
        const twin = Object.values(GD.bases).find(b => b.Name === base.Name.replace(/^Core Touched /i, '') && !/^ct_/i.test(b.Id));
        const has = new Set(((twin || {}).Implicits || []).map(m => JSON.stringify(m)));
        const core = twin ? (base.Implicits || []).filter(m => !has.has(JSON.stringify(m)) && m.Mode !== 'Flag' && !RARE_COUNT_STATS.has(m.Stat)) : [];
        for (const m of core) add(m, (m.Value || 0) * corePct / 100, (m.Value2 || 0) * corePct / 100, label + ' · Core-touched line again at ' + corePct + '% (Core-Splinter Idol)', key);
        if (core.length) notes.push('Core-Splinter Idol: ' + label + '\'s Core-touched line counts once more at ' + corePct + '% (best guess from the line\'s text, not checked in game).');
        else notes.push('Core-Splinter Idol: ' + label + '\'s Core-touched line is a count or level line, so the idol adds nothing to it.');
      }
      if (relK !== 1) notes.push('Gloomsilver Reliquary: ' + label + ', set in a Deep-Forged item, has ' + relicPct + '% increased effect (not its counts). Best guess from the line\'s text; not checked in game.');


      if (base && base.FamilyLine) add(base.FamilyLine, base.FamilyLine.Value, 0, label + ' · family line', key);
      if (!base) notes.push('Unknown item base ' + it.base + ' on ' + it.slot);
      let vowN = 0; const m0 = mods.length; // m0: this item's first line, for the Inlay rule below



      const rolled = it.rarity === 'Rare' && is056(GD) && it.slot !== 'Idol' ? it.affixes.filter(a => !a.id.startsWith('unique:') && GD.affixes[lc(a.id)]) : [];





      const topAt = a => { const T = (GD.affixes[lc(a.id)] || {}).Tiers || []; const i = T.findIndex(t => t.ILvl <= (it.level || 0)); return i < 0 ? 0 : i; };







      const graded = rolled.filter(a => !a.crafted && !a.oath);
      const topLines = graded.filter(a => a.tier <= topAt(a)).length;





      const rareKind = topLines >= 4 && topLines === graded.length ? 'Flawless Rare' : topLines >= 4 ? 'Great Rare' : '';
      const rareBoost = rareBoostOf(GD, rareKind);
      for (let a of it.affixes) { // let: RollClamp98 below may swap in a clamped copy
        const aix = it.affixes.indexOf(a); // the saved line's place, for the Inlay rule (inlayDrop)
        if (a.id.startsWith('unique:')) {



          if (a.off || dupRed) continue; // dupRed: the second copy of a red (Patch 121)
          const u = GD.uniques[lc(it.unique)]; const ui = +a.id.slice(7), um = u && u.Mods[ui];
          if (um && um.Gone) continue; // a line the game took off this red: counts 0 (src/gamedata.js goneLine)




          const flag = !um || (um.Mod || {}).Mode === 'Flag' || (um.Min === 0 && um.Max === 0); // flags and keystones (range 0-0) keep their value




          const keepTop = +GD.apiBuild >= 105 ? (KEEP_OWNED_ROLL[lc(it.unique)] || {})[ui] : null;
          const fit = (x, lo, hi) => flag || typeof x !== 'number' || lo == null || hi == null || !(+GD.apiBuild >= 83) ? x : clamp(x, Math.min(lo, hi), Math.max(lo, hi, keepTop || -Infinity));
          const rk = um && !flag && relOn(um.Mod) ? relK : 1; // Gloomsilver Reliquary's rune (see relicRune)
          const rkv = x => rk !== 1 && typeof x === 'number' ? x * rk : x;
          if (um) add(um.Mod, rkv(uniqueLineValue(it.unique, ui, fit(a.v, um.Min, um.Max), GD)), rkv(uniqueLineValue(it.unique, ui, fit(a.v2, um.Min2, um.Max2), GD)), label + (rk !== 1 ? ' (rune effect x' + rk + ')' : ''), key, { text: um.Text, uline: lc(it.unique) + ':' + ui, aix }); else notes.push('Unknown unique line ' + a.id + ' on ' + label);
        } else {
          const af = GD.affixes[lc(a.id)];
          if (!af) { notes.push('Unknown affix ' + a.id + ' on ' + label); continue; }


          { const cl = String((GD.rules || {})['r98.META.RollClamp98'] || '').split(',').map(s => lc(s.trim()));
            const T = (af.Tiers || [])[a.tier || 0];
            if (T && cl.includes(lc(a.id)) && typeof a.v === 'number' && T.Max != null && a.v > T.Max) a = Object.assign({}, a, { v: T.Max });
            a = heldRoll(GD, it, a); } // from game data 102: a stored roll past its tier's current top counts at the top (heldRoll)



          const isVow = it.rarity === 'Unique' && !a.crafted;
          let sh = isVow ? vowShare(GD, vowN++) : 1;

          if (isVow && af.Mod && af.Mod.Stat === 'SkillLevel') sh *= vowLevelShare(GD);





          const lvlLine = !!(af.Mod && af.Mod.Stat === 'SkillLevel');


          const boost = rareBoost !== 1 && !lvlLine && !a.crafted && !a.oath && !a.scar && !/^mythic_/i.test(a.id) && !RARE_COUNT_STATS.has(af.Mod && af.Mod.Stat);
          if (boost) sh *= Math.fround(rareBoost);




          const cnt = x => sh === 1 || !x ? x : boost && af.Mod && af.Mod.Stat === 'Resist' ? x * sh : Number.isInteger(x) ? (Math.round(x * sh) || (isVow ? Math.sign(x) : 0)) : Math.round(x * sh * 10) / 10;
          const ik = it.slot === 'Idol' ? (af.Mod && af.Mod.Mode !== 'Flag' && !RARE_COUNT_STATS.has(af.Mod.Stat) ? idolLineScale(GD, a.id, a.tier, it.level || 0, it.affixes.length) : 1) : af.Mod && af.Mod.Mode !== 'Flag' && !a.held ? affixLineScale(GD, a.id) : 1; // a held line reads its top uncut (heldRoll)

          const cutFirst = +GD.apiBuild >= 102;
          const rf = ik < 1 && (cutFirst || sh === 1) && it.slot !== 'Idol' ? rivenFloor(GD, a.id) : null;

          const lineV = (x, two) => cutFirst ? cnt(two && rf ? rivenRead2(a.v, x, ik, rf) : rivenRead(x, ik, rf && rf[0])) : rivenRead(cnt(x), ik, rf && (two ? rf[1] : rf[0]));
          const rkA = relOn(af.Mod) ? relK : 1;
          add(af.Mod, lineV(a.v) * rkA, lineV(a.v2, true) * rkA, label + (rkA !== 1 ? ' (rune effect x' + rkA + ')' : '') + (ik !== 1 ? (it.slot === 'Idol' ? ' (idol line x' : ' (line x') + +ik.toFixed(2) + ')' : '') + (isVow ? ' · Inlay ' + vowN + (sh < 1 ? ' (' + Math.round(sh * 100) + '%)' : '') : boost ? ' (' + rareKind + ' x' + rareBoost + ')' : ''), key, isVow ? { inlayVow: true, aix } : null);
        }
      }




      if (it.rarity === 'Unique' && it.unique && !dupRed && apiBuildAtLeast(GD, 98, '2026-11-30')) {
        const u = GD.uniques[lc(it.unique)];
        if (u) {
          const have = new Set(it.affixes.filter(a => a.id.startsWith('unique:')).map(a => +a.id.slice(7)));
          const moved = u.Mods.some(m => m.Gone);
          u.Mods.forEach((um, ui) => {
            if (have.has(ui) || um.Gone || um.Code || !um.Mod || ['Flag', 'Trigger', 'Keystone'].includes(um.Mod.Mode) || um.Min == null) return;
            const fixed = um.Min === um.Max && (um.Min2 == null || um.Min2 === um.Max2);
            if (!fixed && !moved) return;
            const mid = (a, b) => a == null ? undefined : (a + b) / 2;
            add(um.Mod, uniqueLineValue(it.unique, ui, mid(um.Min, um.Max), GD), uniqueLineValue(it.unique, ui, mid(um.Min2, um.Max2), GD), label + (fixed ? ' (line added since this item dropped)' : ' (moved line, middle roll)'), key, { text: um.Text, uline: lc(it.unique) + ':' + ui });
            if (!fixed) notes.push(label + ': the line "' + (um.Text || um.Mod.Stat) + '" replaced one the game emptied (patch 98) and this save has no roll for it, so it counts at the middle of its range (' + um.Min + '-' + um.Max + '). Best guess; not checked in game.');
          });
        }
      }




      if (it.rarity === 'Unique') {
        const drop = inlayDrop(GD, it);
        if (drop.size) for (let i = m0; i < mods.length; i++) {
          const m = mods[i], why = m.aix != null && drop.get(m.aix); if (!why || m.mode === 'Flag') continue;
          m.v = 0; m.v2 = 0; m.src += why === 'red' ? ' (not counted: the red\'s own line is higher, patch 119)' : ' (not counted: an Inlay of this kind is higher, patch 119)';
        }
      }




      if (it.rarity === 'Unique' && lc(it.unique || '') === 'heart_of_the_white_silence' && apiBuildAtLeast(GD, 99, '2026-11-30T15'))
        add({ Stat: 'ShockChance', Mode: 'Flat', Tags: [] }, -100, undefined, label + ' (your hits cannot Shock, patch 99)', key, { text: 'Your hits cannot Shock', noShock: true });




      const weaponSlot = (it.slot === 'MainHand' || it.slot === 'OffHand') && !!base && (base.Tags || []).includes('Weapon');
      const halfLevels = {};
      for (const r of it.runes) {
        const rd = GD.runes[lc(r)]; if (!rd) { notes.push('Unknown rune ' + r); continue; }



        const rs = it.rarity && it.rarity !== 'Normal' ? 0.5 : 1;




        for (const m of (weaponSlot ? rd.Weapon : rd.Armour) || []) {
          if (m.Stat === 'SkillLevel' && rs < 1) { const k = (m.Tags || []).join('+'); (halfLevels[k] = halfLevels[k] || { m, sum: 0, names: [] }).sum += (m.Value || 0) * rs; halfLevels[k].names.push(rd.Name); continue; }
          add(m, (m.Value || 0) * rs, (m.Value2 || 0) * rs, label + ' · rune ' + rd.Name + (rs < 1 ? ' (half value)' : ''), key);
        }
      }






      for (const h of Object.values(halfLevels)) add(h.m, h.sum, 0, label + ' · rune ' + h.names.join(' + ') + ' (half value)', key, { halfLevel: true });
      if (rw) {
        for (const mm of rw.Mods) add(mm.Mod, mm.Mod.Value, mm.Mod.Value2, label + ' · runeword ' + rw.Name, key);

        const twoHand = base.bTwoHanded || (base.Tags || []).includes('TwoHand');
        const power = runewordPower(rw, it.level);






        const lowK = bSwitch(GD, 'r113.META.bWordLow238', false) && !power.band && (rw.PowerBandILvl || []).length && rw.Level > 0 && it.level > 0 ? Math.min(1, it.level / rw.Level) : 1;
        for (const mm of power.mods) {
          const pm = wordPower2H(rw, twoHand, GD, mm.Mod), lk = mm.Mod.Stat === 'SkillLevel' ? 1 : lowK;
          add(mm.Mod, (mm.Mod.Value || 0) * pm * lk, (mm.Mod.Value2 || 0) * pm * lk, label + ' · runeword ' + rw.Name + ' (power' + (power.band ? ', item level ' + power.band + '+' : '') + (pm > 1 ? ' x' + pm + ' two-handed' : '') + (lk < 1 ? ', x' + lk.toFixed(2) + ': item level ' + it.level + ' under the word\'s ' + rw.Level : '') + ')', key);
        }
      }
    }





    {
      const shareOf = it => { const u = it && it.unique && GD.uniques[lc(it.unique)]; const m = u && (u.Mods || []).find(x => x && x.Mod && x.Mod.Stat === 'MirrorRing112'); return m ? +(m.Max != null ? m.Max : m.Mod.Value) || 0 : 0; };
      const rings = ch.items.filter(it => (it.slot === 'Ring1' || it.slot === 'Ring2') && !off.has('item:' + it.slot));
      const mirror = rings.find(it => shareOf(it) > 0), other = mirror && rings.find(it => it !== mirror && !shareOf(it));
      if (mirror && other) {
        const k = shareOf(mirror) / 100, okey = 'item:' + other.slot, mlabel = itemLabel(GD, mirror), olabel = itemLabel(GD, other);
        const countSet = mirrorCountStats(GD, RELIC_COUNT_STATS);
        const theirs = mods.filter(m => m.key === okey);
        let n = 0;
        for (const m of theirs) {
          if (m.stat === 'SkillLevel' || m.stat === 'VowEffect' || ['Flag', 'Trigger', 'Keystone'].includes(m.mode) || (m.mode === 'Flat' && countSet.has(m.stat))) continue;
          mods.push(Object.assign({}, m, { v: (m.v || 0) * k, v2: (m.v2 || 0) * k, src: mlabel + ' · mirrors ' + Math.round(k * 100) + '% of ' + m.src, key: 'item:' + mirror.slot, mirrored: true }));
          n++;
        }
        notes.push('The Mirror Oath: ' + n + ' of ' + theirs.length + ' lines of ' + olabel + ' mirrored at ' + Math.round(k * 100) + '% (not counts, skill levels or flags). Which lines count as "counts" is our reading; not checked in a fight.');
      }
    }





    const priced = new Set(off.has('passives') ? [] : ch.passives.map(id => ((GD.nodes[id] || GD.nodes[GD.moved[id]] || GD.nodes[lc(id)]) || {}).Id));
    for (const it of ch.items) {
      const u = it.rarity === 'Unique' && it.unique && GD.uniques[lc(it.unique)], key = 'item:' + it.slot;
      if (!u || off.has(key)) continue;
      for (const a of it.affixes || []) {
        const um = a.id.startsWith('unique:') && !a.off && u.Mods[+a.id.slice(7)];
        if (!um || !um.PriceMods || priced.has(um.PriceNode)) continue;
        priced.add(um.PriceNode);
        for (const m of um.PriceMods) add(m, m.Value, m.Value2, itemLabel(GD, it) + ' (keystone price)', key, { text: 'Price: ' + um.Price });
      }
    }

    sources.push({ key: 'passives', label: 'Passive tree (' + ch.passives.length + ' nodes)', group: 'Character' });
    const nevercritHitOnly = apiBuildAtLeast(GD, 100, '2026-12-01T03');
    if (!off.has('passives')) {
      for (const id of ch.passives) {


        const n = GD.nodes[id] || GD.nodes[GD.moved[id]] || GD.nodes[lc(id)];
        if (!n) { notes.push('Passive node not in current tree: ' + id); continue; }




        const ncHit = nevercritHitOnly && (n.Mods || []).some(m => m.Stat === 'NeverCrit')
          || apiBuildAtLeast(GD, 102, '2026-12-04T12') && /\bfor hits only\b/i.test(n.Text || '')




          || (n.Mods || []).some(m => m.Stat === 'HitOnlyMore' && m.Mode === 'Flag');




        const ksAll = n.Kind === 'Keystone' && sw119(GD, 'd17.TREE119.bKeystoneHitAll119');
        for (const m of n.Mods || []) { const hx = ncHit && !ksAll && m.Stat === 'Damage' && m.Mode === 'More' && m.Value > 0 ? { hitOnly: true } : null; add(m, m.Value, m.Value2, 'Passive · ' + n.Name + (n.Kind === 'Keystone' || n.Kind === 'Notable' ? ' (' + n.Kind + ')' : ''), 'passives', stackPoolOf(GD, n.Kind, m) ? Object.assign({ stackPool: true }, hx) : hx); }
      }




      if (apiBuildAtLeast(GD, 97, '2026-11-29T02')) {
        const nc = [];
        for (const id of ch.passives) {
          const n = GD.nodes[id] || GD.nodes[GD.moved[id]] || GD.nodes[lc(id)];
          if (!n || !(n.Mods || []).some(m => m.Stat === 'NeverCrit')) continue;
          const dm = (n.Mods || []).find(m => m.Stat === 'Damage' && m.Mode === 'More' && m.Value > 0);
          if (dm) nc.push({ name: n.Name, v: dm.Value / 100, tags: dm.Tags || [] });
        }
        const subsets = [];
        for (let a = 0; a < nc.length; a++) for (let b = a + 1; b < nc.length; b++) {
          subsets.push([nc[a], nc[b]]);
          for (let c = b + 1; c < nc.length; c++) subsets.push([nc[a], nc[b], nc[c]]);
        }
        const kOf = set => set.reduce((s, x) => s + x.v, 1) / set.reduce((p, x) => p * (1 + x.v), 1);
        for (const set of subsets) {

          const k = set.length === 2 ? kOf(set) : kOf(set) / subsets.filter(s => s.length === 2 && s.every(x => set.includes(x))).reduce((p, s) => p * kOf(s), 1);
          const tags = [...new Set(set.flatMap(x => x.tags))];
          add({ Stat: 'Damage', Mode: 'More', Tags: tags }, (k - 1) * 100, 0, 'Passive · ' + set.map(x => x.name).join(' + ') + ' (patch 97: "cannot crit" notables add)', 'passives', nevercritHitOnly ? { hitOnly: true } : null);
        }
      }
    }









    const sworn = swornOaths(GD, ch);
    if (sworn.length) {
      sources.push({ key: 'oaths', label: 'Oath Masteries (' + sworn.length + ' sworn)', group: 'Character' });
      if (!off.has('oaths')) for (const { mastery, oath } of sworn) for (const m of oath.Mods || []) add(m, m.Value, m.Value2, 'Oath · ' + oath.Name + ' (' + mastery.Name + ')', 'oaths');
    }

    const dcls = GD.dragon.classes[dragonClass(GD, ch)] || {}; // the Lineage's tree (dragonClass)
    const dIds = dragonIds(GD, ch);
    const aspId = aspectId(GD, ch.dragonAspect); // the game data's own spelling of the Aspect ("void" in a save is Void)
    if (dIds.length || ch.dragonAspect || mods.some(m => m.stat === 'SplitAspect124')) {
      sources.push({ key: 'dragon', label: 'Dragonling (' + (aspId || 'no aspect') + ', ' + dIds.length + ' nodes)', group: 'Character' });
      if (!off.has('dragon')) {
        const asp = aspectOf(GD, ch, aspId);




        const aspInc = mods.filter(m => m.stat === 'AspectEffect124').reduce((x, m) => x + (+m.v || 0), 0);




        const split = mods.filter(m => m.stat === 'SplitAspect124' && (m.tags || []).length);
        const splitK = split.length ? Math.max(0, Math.min(...split.map(m => +m.v || 0))) / 100 : 1;
        const aspK = Math.max(0, 1 + aspInc / 100) * splitK;
        const kTxt = aspK !== 1 ? ' (x' + +aspK.toFixed(2) + ')' : '';
        if (asp) for (const m of asp.Mods) add(m, (m.Value || 0) * aspK, m.Value2, 'Dragonling · ' + asp.Name + ' Aspect' + kTxt, 'dragon');
        for (const sm of split) {
          const el = sm.tags[0], a2id = GD.dragon.aspects[el] ? el : (Object.entries(GD.dragon.aspects).find(([, x]) => lc(x.Name || '') === lc(el)) || [])[0], a2 = a2id ? aspectOf(GD, ch, a2id) : null;
          if (!a2) { notes.push('The Split Aspect: no ' + el + ' Aspect in the game data'); continue; }
          for (const m of a2.Mods) add(m, (m.Value || 0) * aspK, m.Value2, 'Dragonling · ' + (a2.Name || el) + ' Aspect (Split Aspect)' + kTxt, 'dragon');
        }


        const ascOn = GD.dragon.ascend && GD.dragon.ascend.enabled && GD.dragon.ascend.classes.includes(lc(ch.classId));





        const ELEM1 = ['Fire', 'Cold', 'Lightning', 'Poison'];
        const aspectAlso = m => {
          if (!aspId || !ELEM1.includes(aspId) || !bSwitch(GD, 'r100.META.bAspectAlso100', false) || !['Damage', 'CritChance'].includes(m.Stat) || m.Mode === 'Flag' || (m.Mode === 'More' && m.Stat === 'Damage' && apiBuildAtLeast(GD, 119, '2026-12-18T02'))) return m;
          const els = (m.Tags || []).filter(t => ELEM1.includes(t));
          return els.length === 1 && els[0] !== aspId ? Object.assign({}, m, { Tags: m.Tags.concat(aspId) }) : m;
        };
        for (const id of dIds) {
          const n = dcls[id]; if (!n) { notes.push('Dragonling node not found: ' + id); continue; }
          const a = ascOn && n.Ascend;
          let list = (a ? a.Mods : n.Mods) || [];





          if (!a && n.AspectMods && n.AspectMods[aspId]) { const twins = new Set(Object.values(n.AspectMods).flat().map(m => JSON.stringify(m))); list = list.filter(m => !twins.has(JSON.stringify(m))); }




          const nodeAspK = lc(aspId) === 'void' ? 1 : aspK;
          if (!a && n.AspectMods && n.AspectMods[aspId]) list = list.concat(n.AspectMods[aspId].map(m => nodeAspK !== 1 && m.Mode !== 'Flag' ? Object.assign({}, m, { Value: (m.Value || 0) * nodeAspK, Value2: m.Value2 != null ? m.Value2 * nodeAspK : m.Value2 }) : m));
          const label = 'Dragonling · ' + (a ? a.Name + ' (ascended ' + n.Name + ')' : n.Name);
          const quirk = DRAGON_QUIRKS[id] || {};
          for (const m0 of list) {
            if (quirk.skipLess && m0.Stat === 'Damage' && m0.Mode === 'More' && m0.Value < 0) { notes.push(quirk.skipLess); continue; }
            const m = aspectAlso(m0);
            const dx = a ? { text: a.Text } : null;
            add(m, m.Value, m.Value2, label + (m !== m0 ? ' (counts for ' + aspId + ' too)' : ''), 'dragon', !a && stackPoolOf(GD, n.Kind, m) ? Object.assign({ stackPool: true }, dx) : !a && crownPoolOf(GD, n.Kind, m) ? Object.assign({ stackPool: 'crown' }, dx) : dx); // StackPool1 / CrownSlot9 (see stackPoolOf, crownPoolOf)
          }
        }
      }
    }





    const tryH = o.tryHeralds || {};
    let echoVowEff = 1; // Elemental Echo's own Vow effect, for its automatic echo below
    for (const b of Object.values(GD.blessings)) {
      const trying = /herald/i.test(b.Id) && tryH[b.Id] > 0 && b.Skill && !ch.hotbar.includes(b.Skill);
      if (b.Kind !== 'Vow' || !b.Skill || !(ch.hotbar.includes(b.Skill) || trying)) continue;
      const key = 'vow:' + b.Id;
      const lvl = blessingGemLevel(GD, ch, b, mods, o, trying ? +tryH[b.Id] : 0);
      const brk = o.vowbreak && o.vowbreak.has(b.Id) && b.Vowbreak ? b.Vowbreak.Mult : 1;
      const echoVow = b.Id === 'ns103_elemental_echo';
      sources.push({ key, label: b.Name + ' (gem ' + lvl + (trying ? ', what-if, not on bar' : '') + ')', group: 'Vows & Heralds', vowbreak: !!b.Vowbreak, vowId: b.Id, defaultOff: !/herald/i.test(b.Id),
        vowbreakTip: echoVow ? 'Vowbreak: 20% more damage for 4 s, then the Echo cannot be sworn for 10 s. The echoes are left out while it is broken.' : '' });
      if (off.has(key)) continue;



      if (echoVow && brk > 1) for (const m of b.Vowbreak.BurstMods || []) add(m, m.Value, m.Value2, b.Name + ' (Vowbreak)', key);



      let lone = 1;
      if (/herald/i.test(b.Id) && is079(GD)) {
        const so = (ch.sockets || []).find(s => lc(s.skill) === lc(b.Skill));
        const per = ((GD.supports.lone_herald || {}).Mods || []).find(m => m.Stat === 'HeraldFocus103');
        if (so && per && so.supports.some(sid => lc(sid) === 'lone_herald')) {
          const all = Object.values(GD.blessings).filter(x => x.Kind === 'Vow' && /herald/i.test(x.Id) && x.Skill);
          const sworn = all.filter(x => ch.hotbar.includes(x.Skill) || (tryH[x.Id] > 0)).length;
          lone = 1 + per.Value / 100 * Math.max(0, all.length - Math.max(1, sworn));
          if (lone > 1) notes.push(b.Name + ' with Lone Herald: ' + (all.length - Math.max(1, sworn)) + ' other Herald' + (all.length - sworn === 1 ? '' : 's') + ' not sworn, so its extra damage is ' + Math.round((lone - 1) * 100) + '% stronger (patch 79 support text).');
        }
      }




      const herald = /herald/i.test(b.Id);
      let eff = 1;
      if (herald) {



        const perH = modsOf(mods, 'HeraldEffectPerHerald113').filter(m => m.stat === 'HeraldEffectPerHerald113').reduce((x, m) => x + m.v, 0);
        const swornH = perH ? Object.values(GD.blessings).filter(x => x.Kind === 'Vow' && /herald/i.test(x.Id) && x.Skill && (ch.hotbar.includes(x.Skill) || (tryH[x.Id] > 0))).length : 0;
        eff = 1 + (modsOf(mods, 'HeraldEffect').filter(m => m.stat === 'HeraldEffect' && m.mode === 'Inc').reduce((x, m) => x + m.v, 0) + perH * swornH) / 100;
      }
      else {
        const inc = modsOf(mods, 'VowEffect').filter(m => m.stat === 'VowEffect' && m.mode === 'Inc').reduce((x, m) => x + m.v, 0);
        const so = (ch.sockets || []).find(s => lc(s.skill) === lc(b.Skill));
        const linked = so ? so.supports.reduce((x, sid) => x + ((GD.supports[lc(sid)] || {}).Mods || []).filter(m => m.Stat === 'VowEffect' && m.Mode === 'Flat').reduce((y, m) => y + (m.Value || 0), 0), 0) : 0;






        const vowAdd = is082(GD) && bSwitch(GD, 'r113.META.bVowAdd131', false);
        eff = vowAdd ? 1 + VOW_BUILT_IN + (inc + linked) / 100 : (1 + inc / 100) * (is082(GD) ? 1 + VOW_BUILT_IN + linked / 100 : 1 + linked / 100);
      }
      if (echoVow) echoVowEff = eff;
      const effOn = m => herald ? m.Stat === 'DamageAsExtra' : true;
      for (const m of b.Mods || []) add(m, ((m.Value || 0) + (m.PerLevel || 0) * (lvl - 1)) * brk * (m.Stat === 'DamageAsExtra' ? lone : 1) * (effOn(m) ? eff : 1), m.Value2, b.Name + (brk > 1 ? ' (Vowbreak x' + brk + ')' : '') + (lone > 1 ? ' (Lone Herald x' + +lone.toFixed(2) + ')' : '') + (eff !== 1 ? ' (' + (herald ? 'Herald' : 'Vow') + ' effect x' + +eff.toFixed(2) + ')' : ''), key);
    }






    if (is079(GD)) for (const id of new Set(ch.hotbar || [])) {
      const sk0 = GD.skills[lc(id)]; if (!sk0 || !/^ns103_/.test(lc(id))) continue;
      const tagsK = sk0.Tags || [];
      const near = Object.values(GD.blessings).find(b => b.Kind === 'Stack' && /_near$/.test(b.Id) && b.Name === sk0.Name);
      if (!near) continue;
      const key = 'companion:' + lc(id);



      const capFit = m => m.stat === 'MinionCap' && m.mode === 'Flat' && (m.tags || []).every(t => tagsK.some(x => lc(x) === lc(t)) || lc(t) === lc((sk0.Minion || {}).MonsterId || ''));
      const capAdd = tagsK.includes('Companion') && sk0.Minion ? mods.filter(capFit).reduce((s, m) => s + (m.v || 0), 0) : 0;




      const lvlC = blessingGemLevel(GD, ch, { Id: near.Id, Skill: id }, mods, o, 0);
      const n = tagsK.includes('Companion') ? (sk0.Minion ? (sk0.Minion.Count || 2) + (sk0.Minion.PerLevels || []).filter(l => lvlC >= l).length + capAdd : 2) : 1;
      sources.push({ key, label: sk0.Name + (n > 1 ? ' x' + n : '') + ' (near you)', group: 'Vows & Heralds' });
      if (off.has(key)) continue;
      for (const m of near.Mods || []) add(m, (m.Value || 0) * (m.PerStack ? n : 1), m.Value2, sk0.Name + (n > 1 ? ' x' + n : '') + ' (patch 79, counted as near you)', key);
    }



    for (const [id, n0] of Object.entries(o.charges || {})) {
      const b = GD.blessings[id]; if (!b || !n0) continue;
      let n = n0;
      if (id === 'bloodlust') {
        const max = 50 + modsOf(mods, 'BloodlustMax').filter(m => m.stat === 'BloodlustMax' && m.mode === 'Flat').reduce((s, m) => s + m.v, 0);
        n = Math.min(n0, max);
        if (n < n0) notes.push('Bloodlust: at most ' + max + ' stacks with your gear and tree (50 + "maximum Bloodlust" lines).');
      }

      if (id === 'kindling' && n > 50) { n = 50; notes.push('Kindling: at most 50 stacks.'); }




      if (/^ns103_echo_/.test(id)) {
        const vow = GD.blessings.ns103_elemental_echo;
        if (!vow || !ch.hotbar.includes(vow.Skill) || off.has('vow:' + vow.Id) || (o.vowbreak && o.vowbreak.has(vow.Id))) continue;
        n = Math.min(n0, b.Max || 1);
        for (const m of b.Mods || []) add(m, (m.Value || 0) * (m.PerStack ? n : 1), m.Value2, vow.Name + ' · ' + b.Name, 'charge:' + id);
        if (!notes.some(x => /^Elemental Echo: /.test(x))) notes.push('Elemental Echo: the ticked echoes are counted as up the whole time. An echo needs a kill by your own hit of that element (minion kills and Herald bursts started none in a logged Rupture, 18 Nov 2026), so on a single boss it is only up while other enemies die. Your minions get the echo of their element too (tooltip, 19 Nov 2026).');
        continue;
      }
      for (const m of b.Mods || []) add(m, (m.Value || 0) * (m.PerStack ? n : 1), m.Value2, b.Name + ' x' + n, 'charge:' + id);
    }




    if (bSwitch(GD, 'r113.ATTACK3.bEchoTough124', false)) {
      const vow = GD.blessings.ns103_elemental_echo;
      if (vow && (ch.hotbar || []).includes(vow.Skill) && !off.has('vow:' + vow.Id) && !(o.vowbreak && o.vowbreak.has(vow.Id)))
        for (const b of Object.values(GD.blessings)) if (/^ns103_echo_/.test(b.Id) && (o.charges || {})[b.Id] == null)
          for (const m of b.Mods || []) add(m, (m.Value || 0) * echoVowEff, m.Value2, vow.Name + ' · ' + b.Name + ' (left by your hits on a Rare or Guardian' + (echoVowEff !== 1 ? ', Vow effect x' + +echoVowEff.toFixed(2) : '') + ')', 'charge:' + b.Id, { echoAuto: (m.Tags || [])[0] || 'all', echoId: b.Id });
    }




    const FORT_BASE = apiBuildAtLeast(GD, 104, '2026-12-05T21') ? 20 : 0;
    if (is070(GD)) {
      const fortLines = modsOf(mods, 'FortifyMax').filter(m => m.stat === 'FortifyMax' && m.mode === 'Flat').reduce((s, m) => s + m.v, 0) + (FORT_BASE && modsOf(mods, 'FortifyMax').some(m => m.stat === 'FortifyMax' && m.mode === 'Flat' && m.v > 0) ? FORT_BASE : 0);
      const fortSet = Math.max(0, Math.round(+(o.charges || {}).fortifyStacks || 0)), fortMax = fortSet || fortLines;
      if (fortMax > 0) {
        sources.push({ key: 'fortify', label: 'Fortified x' + fortMax + (fortSet ? ' (set by hand, melee)' : ' (full stacks, melee)'), group: 'Vows & Heralds' });
        if (!off.has('fortify')) {
          const perMore = modsOf(mods, 'FortifyDamage').filter(m => m.stat === 'FortifyDamage' && m.mode === 'Flat').reduce((s, m) => s + m.v, 0);
          add({ Stat: 'Damage', Mode: 'Inc', Tags: ['Melee'] }, 2 * fortMax, 0, 'Fortified x' + fortMax, 'fortify');
          if (perMore) add({ Stat: 'Damage', Mode: 'More', Tags: ['Melee'] }, perMore * fortMax, 0, 'Fortified x' + fortMax + ' (' + perMore + '% more a stack)', 'fortify');
          notes.push('Fortified: ' + fortMax + ' stacks (' + (fortSet ? 'set by hand' : FORT_BASE ? 'the game\'s base ' + FORT_BASE + ' plus your "maximum Fortified" lines (the base read from one character\'s game, 5 Dec 2026; set your stacks by hand in the Damage settings if yours differ)' : 'your "maximum Fortified" lines; the base the game adds is not in its data: set your stacks by hand in the Damage settings') + '), ' + (2 * fortMax) + '% increased melee damage' + (perMore ? ' and ' + +(perMore * fortMax).toFixed(1) + '% more' : '') + ' (patch 70).');
        }
      }
    }





    for (const p of o.potions || []) {
      if (!p || !p.key) continue;
      sources.push({ key: p.key, label: p.label, group: 'Potions' });
      if (off.has(p.key)) continue;
      for (const m of p.mods || []) add(m, m.Value, m.Value2, p.label, p.key);
    }
    for (const m of o.extra || []) add(m, m.Value, m.Value2, m.src || 'What-if', 'extra');

    return { mods, notes, sources, fury: { have: Math.max(0, +(o.charges || {}).fury || 0), want: o.charges && o.charges.gatherFury != null ? Math.max(0, +o.charges.gatherFury || 0) : 2 } };
  }







  const MINION_KIND = { skeleton_warrior: 'skeletonwarrior', skeleton_wizard: 'skeletalmage', zombie: 'zombie', holy_elemental: 'holyelemental', fire_spider: 'cindermite', fairy_winter: 'rimesprite', robo_steam_warden: 'brasssentinel' };
  function kindTags(sk) {
    const mi = sk && sk.Minion, out = [];
    if (!mi) return out;
    if (MINION_KIND[lc(mi.MonsterId || '')]) out.push(MINION_KIND[lc(mi.MonsterId)]);
    if (mi.GolemAuras) out.push('golem');
    return out;
  }



  function levelBonus(sk, isGem, mods, GD) {
    const tags = new Set([...(sk.Tags || []), sk.Delivery].map(lc)); if (isGem) tags.add('gem');
    let b = 0, halves = 0; // halved rune levels round once over the build (see halfLevels, 9 Dec 2026)
    for (const m of mods) if (m.stat === 'SkillLevel' && m.mode === 'Flat' && (m.tags || []).every(t => tags.has(lc(t)))) { if (m.halfLevel) halves += m.v; else b += Math.ceil(m.v - 0.5); }
    b += Math.floor(halves + 0.5 + 1e-9); // a Dwarven rune's level line counts (tooltip 3 Dec 2026, build 101: see the gem level block in calcSkill)
    return Math.floor(b);
  }


  function attrsFrom(GD, ch, mods, use) {
    const cls = GD.classes[lc(ch.classId)] || {}, attr = {}, attrMods = modIx(mods).attrs;
    for (const a of ['Str', 'Dex', 'Int']) {
      let flat = (cls[a] || 0) + (cls[a + 'PerLevel'] || 0) * Math.max(0, ch.level - 1);
      let inc = 0;
      for (const m of attrMods) {
        if (m.stat === a || m.stat === 'Attributes') {
          if (m.mode === 'Flat') { flat += m.v; if (use) use(m); } else if (m.mode === 'Inc') { inc += m.v; if (use) use(m); }
        }
      }



      attr[a] = Math.round(flat * (1 + inc / 100));
    }
    return attr;
  }


  function slotNeeds(GD, ch, sk, mods) {
    if (!sk || !is079(GD)) return null;
    const home = !sk.HomeClasses || !ch.classId || sk.HomeClasses.some(c => lc(c) === lc(ch.classId));





    const cls = GD.classes[lc(ch.classId)];
    const grown = cls && (['Str', 'Dex', 'Int'].find(a => (cls[a + 'PerLevel'] || 0) >= 2) || ['Str', 'Dex', 'Int'].reduce((b, a) => (cls[a + 'PerLevel'] || 0) > (cls[b + 'PerLevel'] || 0) ? a : b));
    const attr = home && grown ? grown : sk.Attribute || 'Int';
    return { attr, home, need: home ? [110, 160] : [140, 190], have: attrsFrom(GD, ch, mods)[attr] || 0 };
  }
  function blessingGemLevel(GD, ch, blessing, mods, opt, tryLevel) {




    const logged = opt.blessingLevels && opt.blessingLevels[blessing.Id];
    if (Number.isInteger(logged) && logged > 0) return logged;
    const sk = GD.skills[lc(blessing.Skill)];
    let own = tryLevel || ch.gemLevels[blessing.Skill] || 1;




    if (sk && !tryLevel) {
      const play = gemPlayLevel(GD, sk, ch, attrsFrom(GD, ch, mods), own);
      if (play && play.level < own) own = play.level;
    }
    return own + (sk ? levelBonus(sk, tryLevel ? sk.Kind === 'Gem' : ch.gems.includes(blessing.Skill) || sk.Kind === 'Gem', mods, GD) : 0);
  }









  function totemPastFirstLess(GD, ch, off) {
    const re = /(?:Totem|Ballista|Each one) past the first deals (\d+)% less/i; let best = 0;
    const scan = t => { const m = re.exec(t || ''); if (m && (!/^each one/i.test(m[0]) || /Ballista|Totem/i.test(t))) best = Math.max(best, +m[1]); };
    if (!(off && off.has('passives'))) for (const id of ch.passives || []) {
      const n = GD.nodes[id] || GD.nodes[(GD.moved || {})[id]]; if (n) { scan(n.Text); scan(n.Price); }
    }
    for (const it of ch.items || []) {
      if (off && off.has('item:' + it.slot)) continue;
      const u = GD.uniques[lc(it.unique)]; if (u) for (const um of u.Mods || []) scan(um.Text);
    }
    return best;
  }
  function wardAt(GD, rl) { let w = 0; for (const t of GD.ward || []) if (rl >= t.fromRL) w = t.resist; return w; }

  function guardianVariantResist(GD, guardianId, element) { const g = (GD.guardians || {})[guardianId]; const v = g && g.variants.find(x => x.element === element); return v ? v.resist : 40; }
  function runewordPower(rw, itemLevel) {
    const lv = rw.PowerBandILvl || [], cnt = rw.PowerBandCount || [];
    let band = -1; for (let i = 0; i < lv.length; i++) if ((itemLevel || 0) >= lv[i]) band = i;
    if (band < 0 || !rw.PowerBandMods) return { mods: rw.PowerMods || [], band: 0 };
    const from = cnt.slice(0, band).reduce((x, y) => x + y, 0);
    return { mods: rw.PowerBandMods.slice(from, from + cnt[band]), band: lv[band] };
  }
  const RW_BY_RUNES = new WeakMap();
  function runewordFor(GD, it, base) {
    if (!it.runes || !it.runes.length || !base) return null;
    const ids = it.runes.map(lc).join(',');
    const btags = new Set([...(base.Tags || []), base.Class, base.Slot].map(lc));

    let byRunes = RW_BY_RUNES.get(GD.runewords);
    if (!byRunes) { byRunes = new Map(); for (const w of GD.runewords) { const k = w.Runes.map(lc).join(','); if (!byRunes.has(k)) byRunes.set(k, []); byRunes.get(k).push(w); } RW_BY_RUNES.set(GD.runewords, byRunes); }
    return (byRunes.get(ids) || NO_MODS).find(w => w.Bases.some(b => btags.has(lc(b)))) || null;
  }


  function makeCtx(GD, ch, sk, skillId, mainBase, offBase) {
    const tags = new Set();
    for (const t of sk.Tags || []) tags.add(lc(t));
    if (sk.Delivery) tags.add(lc(sk.Delivery));
    for (const t of kindTags(sk)) tags.add(t); // the minion's kind, for the Patch 118 minion supports (kindTags)



    if (sk.Mirage && sk.Mirage.Hops > 0) tags.add('movement');




    if (tags.has('movement') && !tags.has('channelling')) tags.add('dash');
    const isAttack = has(tags, 'Attack');
    const isGem = sk.Kind === 'Gem' || ch.gems.includes(skillId);
    if (isGem) tags.add('gem');

    if (sk && sk.Id) tags.add('skill_' + lc(sk.Id));




    if (sk && sk.DamageType) {
      const el = lc(sk.DamageType);
      if (sk.Brand && swOn(GD, 'bSparkElTag123', () => false)) tags.add(el + 'spark');
      if (swOn(GD, 'bSkillElTag123', () => false)) tags.add(el + 'skill');
    }
    const NOT_TWO_HANDED = new Set(['Bow', 'DualBlades', 'MaceShield']);
    const gear = new Set();
    for (const b of [mainBase, offBase]) if (b) for (const t of [...(b.Tags || []), b.Class]) gear.add(lc(t));
    if (mainBase && offBase && offBase.DamageMin) gear.add('dualwielding');
    if (offBase && lc(offBase.Class) === 'shield') gear.add('holdingshield');





    if (mainBase && (mainBase.bTwoHanded || (mainBase.Tags || []).includes('TwoHand')) && !NOT_TWO_HANDED.has(mainBase.Class)) gear.add('twohanded');
    if (mainBase && (lc(mainBase.Class) === 'staff' || (mainBase.Tags || []).includes('Staff'))) gear.add('wieldingstaff');



    gear.delete('martial');
    if (!mainBase) gear.add('martial');
    if (mainBase && ['fist', 'claw'].includes(lc(mainBase.Class))) gear.add('martial');



    const cls = b => lc((b || {}).Class || '');
    if (cls(offBase) === 'tome') gear.add('holdingtome');
    if (cls(mainBase) === 'bow') gear.add('wieldingbow');
    if (cls(mainBase) === 'wand') gear.add('wieldingwand');
    if (cls(mainBase) === 'scythe') gear.add('wieldingscythe');
    if (cls(mainBase) === 'onehandsword') gear.add('wieldingonehandsword');
    if (cls(mainBase) === 'dagger') gear.add('wieldingdagger'); // Knife Work (Patch 98 notable): "While wielding a Dagger: ..."
    if (!offBase) gear.add('freehand');
    if (!mainBase) gear.add('unarmed');
    if (sk.bBothHands && mainBase && (gear.has('dualwielding') || cls(mainBase) === 'dualblades')) gear.add('bothhands');
    return { tags, gear, isAttack, isSpell: has(tags, 'Spell'), dealt: new Set() };
  }







  const WIELD_CONDS = new Set(['dualwielding', 'holdingshield', 'twohanded', 'wieldingstaff',
    'holdingtome', 'wieldingbow', 'wieldingwand', 'wieldingscythe', 'wieldingonehandsword', 'wieldingdagger', 'freehand', 'unarmed', 'bothhands', 'standingstill', 'lowlife']);
  function condsOk(ctx, conds) {
    for (const c of conds) {
      const t = lc(c);
      if (ctx.tags.has(t)) continue;
      if (WIELD_CONDS.has(t)) { if (ctx.gear.has(t)) continue; return false; }




      if (t === 'melee') return false;




      if (t === 'shield') return false;
      if (ctx.isAttack && ctx.gear.has(t)) continue; // weapon-kind lines (Bow, Staff, TwoHand ...) on attacks
      return false;
    }
    return true;
  }


  function applies(ctx, m, d) {
    const { types, conds } = splitTags(m.tags);
    if (!condsOk(ctx, conds)) return false;
    if (d === undefined) {

      return !types.length || types.some(t => ctx.tags.has(lc(t)) || (ctx.carried || ctx.dealt).has(t));
    }
    return !types.length || types.includes(d);
  }





  const MOD_IX = new WeakMap(), NO_MODS = [], ATTR_STATS = { Str: 1, Dex: 1, Int: 1, Attributes: 1 };
  function modIx(mods) {
    let ix = MOD_IX.get(mods);
    if (!ix || ix.n > mods.length) { ix = { n: 0, by: new Map(), attrs: [] }; MOD_IX.set(mods, ix); }
    for (; ix.n < mods.length; ix.n++) {
      const m = mods[ix.n]; let a = ix.by.get(m.stat);
      if (!a) ix.by.set(m.stat, a = []);
      a.push(m);
      if (ATTR_STATS[m.stat] === 1) ix.attrs.push(m);
    }
    return ix;
  }
  const modsOf = (mods, stat) => modIx(mods).by.get(stat) || NO_MODS;
  function pickMods(mods, stat, mode) { return modsOf(mods, stat).filter(m => (!mode || m.mode === mode) && !m.local); }






  function heroMaxMana(H, ch, mods, attr) {
    const flat = pickMods(mods, 'Mana', 'Flat').reduce((a, m) => a + m.v, 0), inc = pickMods(mods, 'Mana', 'Inc').reduce((a, m) => a + m.v, 0);
    const lvl = ch.level || 1, late = H.ManaPerLevelLate > 0 && H.ManaLateFromLevel > 0 ? H.ManaPerLevelLate * Math.max(0, lvl - H.ManaLateFromLevel + 1) : 0;
    return ((H.ManaBase || 40) + (H.ManaPerLevel || 6) * (H.ManaPerLevelLate > 0 ? lvl - 1 : lvl) + late + (H.ManaPerInt || 0.5) * (attr.Int || 0) + flat) * Math.max(0, 1 + inc / 100);
  }




  const isBloodMagic = mods => modsOf(mods, 'Keystone').some(m => m.stat === 'Keystone' && m.mode === 'Flag' && (m.tags || []).includes('BloodMagic'));
  function heroReservation(GD, ch, mods, o, max, use, notes) {
    o = o || {};
    const econ = is073(GD) && (GD.rules || {})['r98.META.bEcon74'] !== false && String(((GD.rules || {})['r98.META.bEcon74'] || {}).value || '').toLowerCase() !== 'false';
    const inc = st => pickMods(mods, st, 'Inc').reduce((a, m) => a + m.v, 0);




    let reserved = 0; const resInc = inc('Reservation');
    let resMore = 1; for (const m of pickMods(mods, 'Reservation', 'More')) resMore *= Math.max(0, 1 + m.v / 100);
    const resK = resMore / Math.max(0.01, 1 + resInc / 100);




    const persistOf = tag => { let v = 0; for (const m of modsOf(mods, 'PersistReservation')) if (m.stat === 'PersistReservation' && m.mode === 'Inc' && (m.tags || []).some(t => lc(t) === tag)) { v += m.v; if (use) use(m, 'mana reservation'); } return v; };
    const auraPersist = apiBuildAtLeast(GD, 96, '2026-11-28') ? persistOf('aura') : 0, orbitPersist = persistOf('orbit');
    for (const b of Object.values(GD.blessings)) {
      const tryLvl = b.Skill && !ch.hotbar.includes(b.Skill) && /herald/i.test(b.Id) && o.tryHeralds && o.tryHeralds[b.Id] > 0 ? +o.tryHeralds[b.Id] : 0;
      if (!b.Skill || !(ch.hotbar.includes(b.Skill) || tryLvl) || (o.off && o.off.has('vow:' + b.Id))) continue;
      if (!b.ReserveFlat && !b.ReservePct) continue;
      const lvl = blessingGemLevel(GD, ch, b, mods, o, tryLvl);



      const resDesc = /^woebringer/i.test(b.Id) ? (GD.supports.woebringer || {}).Description : (GD.skills[lc(b.Skill)] || {}).Description;
      const resTxt = /reserves (\d+(?:\.\d+)?)% of your mana/i.exec(resDesc || '');

      const resPct = resTxt && b.ReservePct ? +resTxt[1] : (b.ReservePct || 0) * 0.8;
      const flatPart = ((b.ReserveFlat || 0) + (b.ReserveFlatPerLevel || 0) * (lvl - 1)) * (resTxt ? 1 : 0.8);
      const sock = (ch.sockets || []).find(s => lc(s.skill || '') === lc(b.Skill));
      let vowLess = 0;
      for (const sid of (sock && sock.supports) || []) for (const m of ((GD.supports[lc(sid)] || GD.supports[sid] || {}).Mods || [])) if (m.Stat === 'VowReserveLess') vowLess += +m.Value || 0;
      reserved += Math.round((flatPart + resPct / 100 * max) * Math.max(0, 1 - vowLess / 100) * resK / (1 + auraPersist / 100));
    }


    let toggleHeld = 0;
    if (econ) for (const tid of ['orbiting_hammers', 'pyre_of_faith', 'unholy_void']) {
      const ts = GD.skills[tid]; if (!ts || !ch.hotbar.some(h => lc(h) === tid) || (o.off && o.off.has('toggle:' + tid))) continue;
      const home = (ts.StarterClasses || []).some(c => lc(c) === lc(ch.classId || ''));
      toggleHeld += Math.round(max * ruleNum(GD, 'r98.META.fPersistPct74', 30) / 100 * (home ? ruleNum(GD, 'r98.META.fPersistHomeMult74', 0.35) : 1) / (tid === 'orbiting_hammers' ? 1 + orbitPersist / 100 : 1));
    }
    reserved += toggleHeld;





    let woeHeld = 0;
    const wbTxt = /reserves (\d+(?:\.\d+)?)% of your mana/i.exec((GD.supports.woebringer || {}).Description || '');
    if (wbTxt) for (const s of ch.sockets || []) {
      if (!(s.supports || []).some(x => lc(x) === 'woebringer') || !ch.hotbar.some(h => lc(h) === lc(s.skill))) continue;
      const cs = Object.values(GD.curses).find(c => lc(c.Skill) === lc(s.skill));
      if (!cs || cs.Kind !== 'Woe' || (o.off && o.off.has('vow:woebringer_aura'))) continue;
      woeHeld += Math.round(+wbTxt[1] / 100 * max * resK); // efficiency divides, "more" multiplies (see resK)
    }
    reserved += woeHeld;




    const minionEff = Math.max(0.01, 1 + (resInc + inc('MinionReservation')) / 100);
    let minionHeld = 0;




    const noMinionReserve = apiBuildAtLeast(GD, 106, '2026-12-08T00');
    if (ruleNum(GD, 'r95.META.bMinionReserve95', 1) && !noMinionReserve) {




      const seen = new Set(), holds = [];
      for (const h of ch.hotbar) {
        const ms = GD.skills[lc(h)], mi = ms && ms.Minion;
        if (!mi || !mi.ReservePct || seen.has(lc(h)) || !isSummon(ms) || (o.off && o.off.has('minion:' + lc(h)))) continue;
        seen.add(lc(h));
        const home = mi.ReserveHomeClass && lc(mi.ReserveHomeClass) === lc(ch.classId || '');
        holds.push({ v: home ? max * mi.ReservePct / 100 * (mi.ReserveHomeMult || 1) * 0.8 : max * mi.ReservePct / 100 / minionEff, golem: !!mi.GolemAuras });
      }
      const breadth = bSwitch(GD, 'r113.META.bArmyBreadth244', false) ? 1 + ruleNum(GD, 'r113.META.fArmyBreadth244', 0.25) * Math.max(0, holds.length - 2) : 1;




      const golemKinds = apiBuildAtLeast(GD, 103, '2026-12-05T12') ? holds.filter(x => x.golem).length : 0;
      const golemK = golemKinds > 1 ? 1 + 0.5 * (golemKinds - 1) : 1;
      for (const x of holds) minionHeld += Math.round(x.v * breadth * (x.golem ? golemK : 1));
      if (breadth > 1 && notes) notes.push('Minion mana: ' + holds.length + ' kinds of minion on your bar, so each holds x' + +breadth.toFixed(2) + ' mana (25% more for each kind past the second; patch 91, not checked in game).');
      if (golemK > 1 && notes) notes.push('Golem mana: ' + golemKinds + ' Golem kinds on your bar, so each Golem holds x' + +golemK.toFixed(2) + ' mana (50% more for each other Golem kind; patch 103, not checked in game).');
      minionHeld = Math.round(Math.min(minionHeld, Math.max(0, max - reserved - max * 0.1)));
    }
    reserved += minionHeld;
    return { reserved, toggleHeld, woeHeld, minionHeld };
  }






  function conduitHost(GD, ch, skillId, mods, force) {
    if (force === false) return null;
    const sk = GD.skills[lc(skillId)];
    if (!sk || !(sk.Tags || []).includes('Spell') || (sk.Tags || []).includes('Attack')) return null;
    const granted = modsOf(mods || NO_MODS, 'GrantSupport').some(m => m.stat === 'GrantSupport' && (m.tags || []).some(t => lc(t) === 'channel_conduit'));




    const bar = (ch.hotbar || []).filter(Boolean).map(lc), onBar = id => !bar.length || bar.includes(lc(id));
    const hosts = ch.sockets.filter(s => { const hs = GD.skills[lc(s.skill)]; return hs && hs.Channel && lc(s.skill) !== lc(skillId) && onBar(s.skill) && (granted || s.supports.some(x => lc(x) === 'channel_conduit')); });
    const linked = hosts.find(s => s.conduit && lc(s.conduit) === lc(skillId));
    const s = linked || (force === true ? hosts[0] : null);
    if (!s) return null;
    return { skill: s.skill, name: (GD.skills[lc(s.skill)] || {}).Name || s.skill, linked: !!linked, supports: s.supports.filter(x => lc(x) !== 'channel_conduit') };
  }






  function cocSource(GD, ch, skillId, selfSupports, o) {
    o = o || {};
    const isCoc = x => lc(String(x).replace('@granted', '')) === 'cast_on_crit';



    const atk = id => { const s = GD.skills[lc(id)]; return !!s && (s.Tags || []).includes('Attack') && !isSummon(s) && !pulseNoProc(GD, id); };




    const barOrder = () => { const b = (ch.hotbar || []).filter(Boolean); return b.length ? b : ch.sockets.map(x => x.skill).filter(Boolean); };
    let pickWhy = 'only';
    const firstAtk = (skip, ok = atk) => {
      const cands = [...new Set(barOrder().filter(id => ok(id) && (!skip || lc(id) !== lc(skip))))];
      if (!cands.length) return null;
      const main = [ch.mainSkill, o.mainSkill].find(id => id && cands.some(c => lc(c) === lc(id)));
      if (main) { pickWhy = 'main'; return cands.find(c => lc(c) === lc(main)); }
      if (cands.length === 1) return cands[0];
      pickWhy = 'strongest'; return cocStrongest(GD, ch, cands, o);
    };




    const hits = id => { const s = GD.skills[lc(id)]; return !!s && !isSummon(s) && !pulseNoProc(GD, id) && ((s.Tags || []).includes('Attack') || s.SpellMin > 0); };

    const hitsSelf = id => { if (hits(id)) return true; const s = GD.skills[lc(id)]; return !!s && !!s.Totem && totemCocSelf(GD) && !isSummon(s) && ((s.Tags || []).includes('Attack') || s.SpellMin > 0); };
    const linkS = ch.sockets.find(s => lc(s.skill) !== lc(skillId) && s.conduit && lc(s.conduit) === lc(skillId) && s.supports.some(isCoc));
    let src = null, mode = null;


    const own = ch.sockets.find(s => lc(s.skill) === lc(skillId));


    const chained = cocChains(GD) && linkS && !(GD.skills[lc(skillId)] || {}).Tags?.includes('Attack');
    if (!o.cocSource && !chained && own && own.conduit && lc(own.conduit) !== lc(skillId) && own.supports.some(isCoc)) return { source: true, target: own.conduit, name: (GD.skills[lc(own.conduit)] || {}).Name || own.conduit };




    const atkSelf = id => { const s = GD.skills[lc(id)]; return !!s && (s.Tags || []).includes('Attack') && !isSummon(s); };
    if (atkSelf(skillId)) {
      if (!(selfSupports || []).some(isCoc)) return null;
      const src2 = o.cocSource || firstAtk(skillId);
      const unlinked = s => s.supports.some(isCoc) && !(s.conduit && lc(s.conduit) !== lc(s.skill)) && atkSelf(s.skill);
      const shared = Math.max(1, new Set(ch.sockets.filter(unlinked).map(s => lc(s.skill)).concat(lc(skillId))).size);






      if (!src2 && bSwitch(GD, 'r113.TRUST.bCocSelf28', false)) return { skill: skillId, name: (GD.skills[lc(skillId)] || {}).Name || skillId, mode: 'self', why: 'own', attack: true, shared, counted: false, selfRepeat: true };
      return { skill: src2, name: src2 ? (GD.skills[lc(src2)] || {}).Name || src2 : null, mode: o.cocSource ? 'chosen' : 'self', why: pickWhy, attack: true, shared,
        counted: !!src2 && atk(src2) && lc(src2) !== lc(skillId) };
    }

    const selfPick = !linkS && (selfSupports || []).some(isCoc);
    if (o.cocSource) { src = o.cocSource; mode = 'chosen'; }
    else if (linkS) { src = linkS.skill; mode = 'link'; }
    else if ((selfSupports || []).some(isCoc)) {




      const anySkill = cocAnySkill(GD);
      src = anySkill ? firstAtk(skillId, hitsSelf) : firstAtk(null); mode = 'self';
    }
    if (!mode) return null;


    const cocSockets = ch.sockets.filter(s => s.supports.some(isCoc));
    const selfSpells = Math.max(1, new Set(cocSockets.filter(s => !atkSelf(s.skill) && !(s.conduit && lc(s.conduit) !== lc(s.skill))).map(s => lc(s.skill)).concat(mode === 'self' ? [lc(skillId)] : [])).size);
    const users = Math.max(1, new Set(cocSockets.map(s => lc(s.skill))).size);
    return { skill: src, name: src ? (GD.skills[lc(src)] || {}).Name || src : null, mode, why: pickWhy, counted: !!src && (mode === 'self' && !cocAnySkill(GD) ? atk(src) : mode === 'self' || (mode === 'chosen' && selfPick) ? hitsSelf(src) : hits(src)), selfSpells, users, selfPick };
  }




  function cocTurnRate(lam, cds) {
    if (!(lam > 0)) return 0;
    let w = cds.map(() => 1 / lam);
    for (let it = 0; it < 200; it++) {
      const r = cds.map((c, i) => 1 / (c + w[i])), R = r.reduce((a, b) => a + b, 0), le = lam / (1 + 0.15 * R);
      const q = r.map((x, i) => x * w[i]), Q = q.reduce((a, b) => a + b, 0);
      let d = 0; w = w.map((x, i) => { const n = 0.5 * x + 0.5 * (1 + Q - q[i]) / le; d = Math.max(d, Math.abs(n - x)); return n; });
      if (d < 1e-9) break;
    }
    return 1 / (cds[0] + w[0]);
  }


  const cocRank = new WeakMap();
  const cocWhy = c => c.why === 'main' ? 'your main skill' : c.why === 'strongest' ? 'your attack on the bar with the most hit damage; pick another in the Cast on Crit box' : 'the only attack on your bar';
  function cocStrongest(GD, ch, cands, o) {
    const key = JSON.stringify([cands, o.off ? [...o.off].sort() : [], o.enemyLevel, o.enemyRarity, o.enemyRes, o.curses, o.ruptureLevel, o.enemyLife,
      (ch.passives || []).length, (ch.items || []).length, (ch.sockets || []).map(x => x.skill + ':' + (x.supports || []).join(',')), ch.gemLevels]);
    let m = cocRank.get(ch); if (!m) cocRank.set(ch, m = new Map());
    if (m.has(key)) return m.get(key);
    let best = cands[0], top = -1;
    for (const id of cands) {
      let r; try { r = calcSkill(GD, ch, id, { _barProbe: true, off: o.off, coc: false, conduit: false, barShock: false, _noBrittle: true, enemyLevel: o.enemyLevel, enemyRarity: o.enemyRarity, enemyRes: o.enemyRes, curses: o.curses, ruptureLevel: o.ruptureLevel, enemyLife: o.enemyLife }); } catch (e) { continue; }
      const d = r && !r.error && r.crit && r.crit.chance > 0 ? +r.hitDps || 0 : 0;
      if (d > top) { top = d; best = id; }
    }
    if (m.size > 50) m.clear();
    m.set(key, best); return best;
  }





  const BAR_HELD = new Map();
  function barShockPool121(GD, ch, skillId, o) {
    const key = 'barpool121|' + lc(skillId) + '|' + memoVal(o.off);
    if (CALC_MEMO) { const e = CALC_MEMO.get(key); if (e && e.ch === ch) return e.pool; }
    let held1 = null;
    if (AUDIT_OFF === null) {
      let cj = null; try { cj = JSON.stringify(ch); } catch (e) { cj = null; }
      if (cj) {
        held1 = BAR_HELD.get(cj);
        if (held1) { BAR_HELD.delete(cj); BAR_HELD.set(cj, held1); } // newest last
        else { held1 = new Map(); BAR_HELD.set(cj, held1); if (BAR_HELD.size > 8) BAR_HELD.delete(BAR_HELD.keys().next().value); }
      }
    }
    const seen = new Set([lc(skillId)]), list = []; let held = 0, top = 0;
    for (const id of ch.hotbar || []) {
      const lid = lc(id || ''); if (!lid || seen.has(lid)) continue; seen.add(lid);
      const k = GD.skills[lid]; if (!k || isSummon(k) || (k.Tags || []).includes('Movement')) continue;
      const ho = Object.assign({}, o, { _barProbe: true, _panelPass: true, _risen: true, _baseless: true, barShock: false, _noBrittle: true, coc: false, vsOnly: true, _early: true, _shockHeld: true });
      for (const x of ['supportsOverride', 'gemLevel', 'projOnTarget', 'totemCount', 'hitsPerSecOverride', 'castsPerSecOverride', 'conduit', 'cocSource', '_col', '_searchMemo']) delete ho[x];
      let p, hk = null;
      if (held1) { try { hk = memoId(GD) + '|' + lid + '|' + memoVal(ho); } catch (e) { hk = null; } }
      if (hk !== null && held1.has(hk)) p = held1.get(hk);
      else {
        let r; try { r = calcSkill(GD, ch, id, ho); } catch (e) { r = null; }
        const q = r && !r.error && !r.unsupported && r.panelShock;
        p = q ? { held: q.held, top: q.top } : null;
        if (hk !== null) held1.set(hk, p);
      }
      if (!p || !(p.held > 0)) continue;
      list.push({ id: lid, name: k.Name || id, held: p.held, top: p.top }); held += p.held; top = Math.max(top, p.top);
    }
    const pool = { held, top, list };
    if (CALC_MEMO) CALC_MEMO.set(key, { ch, pool });
    return pool;
  }






  const totemCocSelf = GD => swOn(GD, 'bTotemCoc173', () => apiBuildAtLeast(GD, 114, '2026-12-14T03'));
  const pulseNoProc = (GD, id) => (['unholy_void', 'pyre_of_faith'].includes(lc(id)) || !!(GD.skills[lc(id)] || {}).Totem) && apiBuildAtLeast(GD, 95, '2026-11-27T23'); // AuraNoProc109 + totem skills (Rangertest test 27 Nov), see cocSource


  function cocAttacks(GD, ch, skillId) {
    const seen = new Set(skillId ? [lc(skillId)] : []), out = [];

    const own = skillId && ch.sockets.find(x => lc(x.skill) === lc(skillId));
    const totemOk = totemCocSelf(GD) && !!own && (own.supports || []).some(x => lc(String(x).replace('@granted', '')) === 'cast_on_crit') && !(own.conduit && lc(own.conduit) !== lc(skillId)) && !ch.sockets.some(x => x.conduit && lc(x.conduit) === lc(skillId) && lc(x.skill) !== lc(skillId) && (x.supports || []).some(y => lc(String(y).replace('@granted', '')) === 'cast_on_crit'));
    for (const id of [...(ch.hotbar || []), ...ch.sockets.map(s => s.skill)]) {
      const s = id && GD.skills[lc(id)];
      if (!s || seen.has(lc(id)) || isSummon(s) || (pulseNoProc(GD, id) && !(totemOk && s.Totem)) || ((s.Tags || []).includes('Movement') && !(s.Tags || []).includes('Attack')) || !((s.Tags || []).includes('Attack') || s.SpellMin > 0)) continue; // Movement attacks too (see cocSource), not dash spells
      seen.add(lc(id)); out.push({ id, name: s.Name, spell: !(s.Tags || []).includes('Attack') });
    }
    return out;
  }

  function conduitInterval(GD, mods) {
    const cc = GD.supports.channel_conduit || {};
    const base = ((cc.Mods || []).find(m => m.Stat === 'ConduitInterval') || {}).Value || 0.5;
    return modsOf(mods, 'ConduitInterval').filter(m => m.stat === 'ConduitInterval' && m.mode === 'More').reduce((t, m) => t * Math.max(0.05, 1 + m.v / 100), base);
  }



  const UNIT_SHEET = { hitAvg: 1, panelDps: 1, sheetHitDps: 1, panelHitPart: 1, panelBleedPart: 1, tipDps: 1, tipHitDps: 1 };
  const UNIT_FIELDS = Object.assign({}, UNIT_SHEET, { hitAvgCrit: 1, hitDps: 1, totalDps: 1, poisonDps: 1, igniteDps: 1, bleedDps: 1, entropyDps: 1, ownPanelDps: 1,
    hit: { '*': { min: 1, max: 1, avg: 1 } }, hitDpsByType: { '*': 1 }, base: { min: 1, max: 1 }, baseParts: { '*': [1] }, convertedParts: { '*': [1] },
    scaleInfo: { '*': { base: 1, scaledAvg: 1, _w: 1 } },
    ailments: { bleed: { dps: 1, dps1: 1, dpsKept: 1, strong: 1, tear: 1, tearCash: 1, wound: 1 }, chill: { life: 1 }, crack: { dps: 1 }, crackIn: 1, ignite: { dps: 1, dps1: 1 },
      poison: { army: { burst: 1, hold: 1, plain: 1 }, burstDps: 1, dps: 1, eligible: 1, perHitTotal: 1, perStack: 1 }, shock: { life: 1, lightHit: 1 } },
    cocPanel: { triggered: 1 }, corpse: { dps: 1, life: 1, perCast: 1 }, kindled: { dps: 1, life: 1, perBurst: 1 }, entropy: { dps: 1, raw: 1 }, freeze: { coldPerSec: 1, life: 1, helpers: [{ dps: 1 }] },
    fight: { dps: 1, life: 1, helperDps: 1 }, kindling: { lifePerKill: 1, dpsWithout: 1 },
    echoFight: UNIT_SHEET, fortified: UNIT_SHEET, unwrittenFight: UNIT_SHEET, stillFight: UNIT_SHEET, minion: { specAvg: 1, poisonRow: { stack: 1 } }, minionPanel: { poison: 1 },
    pulses: [{ dps: 1, size: 1 }], risen: { dps: 1, hit: 1 }, triggers: [{ dps: 1 }], trigPanel: { add: 1, own: 1, rows: [{ dps: 1 }] } });
  const unitScale = (o, spec, k) => {
    if (!o || typeof o !== 'object') return;
    if (Array.isArray(spec)) { if (Array.isArray(o)) for (let i = 0; i < o.length; i++) { if (spec[0] === 1) { if (typeof o[i] === 'number') o[i] *= k; } else unitScale(o[i], spec[0], k); } return; }
    for (const key of Object.keys(spec['*'] ? o : spec)) {
      const sp = spec['*'] || spec[key], v = o[key];
      if (sp === 1) { if (typeof v === 'number') o[key] = v * k; } else unitScale(v, sp, k);
    }
  };




  let CALC_DEPTH = 0, CALC_MEMO = null, MEMO_NEXT = 0;
  const MEMO_IDS = new WeakMap();
  const memoId = x => { let i = MEMO_IDS.get(x); if (i === undefined) MEMO_IDS.set(x, i = ++MEMO_NEXT); return i; };
  const memoVal = v => {
    if (v === undefined) return 'u';
    if (v === null) return 'n';
    if (typeof v === 'number') return Object.is(v, -0) ? '-0' : String(v); // NaN and Infinity as themselves (JSON writes both as null)
    if (typeof v !== 'object' && typeof v !== 'function') return typeof v === 'string' ? JSON.stringify(v) : typeof v + ':' + String(v);
    if (typeof v === 'function') return '#' + memoId(v);
    if (v instanceof Set) return 'S' + JSON.stringify([...v].map(memoVal));
    if (Array.isArray(v)) return 'A' + JSON.stringify(v.map(memoVal));
    if (Object.getPrototypeOf(v) !== Object.prototype) return '#' + memoId(v);
    return 'O' + JSON.stringify(Object.keys(v).sort().map(k => [k, memoVal(v[k])]));
  };

  const MEMO_BY_ID = new Set(['_col', '_searchMemo']);
  const memoKey = (ch, skillId, o) => {
    let s = memoId(ch) + '|' + skillId;
    if (o) for (const k of Object.keys(o).sort()) s += '|' + k + '=' + (MEMO_BY_ID.has(k) && o[k] && typeof o[k] === 'object' ? '#' + memoId(o[k]) : memoVal(o[k]));
    return s;
  };




  function colMemo(GD, ch, o) {
    if (!CALC_MEMO || !ch || typeof ch !== 'object') return collectMods(GD, ch, o);
    let list = CALC_MEMO.get(ch); if (!list) CALC_MEMO.set(ch, list = []); // keyed by the character object itself (sheet keys are strings)
    const valOf = k => (k in o ? '1' : '0') + memoVal(o[k]);

    try { for (const e of list) if (e.keys.every((k, i) => valOf(k) === e.vals[i])) return e.col; } catch (e) { return collectMods(GD, ch, o); }
    const seen = new Set(); let all = false;
    const p = new Proxy(o, {
      get(t, k) { if (typeof k === 'string') seen.add(k); return t[k]; },
      has(t, k) { if (typeof k === 'string') seen.add(k); return k in t; },
      getOwnPropertyDescriptor(t, k) { if (typeof k === 'string') seen.add(k); return Reflect.getOwnPropertyDescriptor(t, k); },
      ownKeys(t) { all = true; return Reflect.ownKeys(t); },
    });
    const col = collectMods(GD, ch, p);
    if (!all) { const keys = [...seen].sort(); try { list.push({ keys, vals: keys.map(valOf), col }); } catch (e) { /* not kept */ } }
    return col;
  }
  function calcSkill(GD, ch, skillId, o) {
    const k = CALC_DEPTH === 0 ? dmgUnit(GD) : 1;
    if (k !== 1 && o && +o.enemyLife > 0) o = Object.assign({}, o, { enemyLife: o.enemyLife / k });
    let key = null;
    if (CALC_DEPTH > 0 && CALC_MEMO && ch && typeof ch === 'object') {
      try { key = memoKey(ch, skillId, o); } catch (e) { key = null; } // see colMemo: no key, no memo
      if (key !== null && CALC_MEMO.has(key)) return CALC_MEMO.get(key);
    }
    const top = CALC_DEPTH === 0; if (top) CALC_MEMO = new Map();
    CALC_DEPTH++;
    let r;
    try { r = calcSkillRaw(GD, ch, skillId, o); } finally { CALC_DEPTH--; if (top) CALC_MEMO = null; }
    if (key !== null && CALC_MEMO) CALC_MEMO.set(key, r);
    if (k !== 1 && r && typeof r === 'object') { unitScale(r, UNIT_FIELDS, k); r.dmgUnit = k; }

    if (top && r && r.farBlankK > 0 && r.farBlankK !== 1 && r.hit && !r.hitShownK) {
      const f = r.farBlankK, h = {};
      for (const [d, v] of Object.entries(r.hit)) h[d] = v && typeof v === 'object' ? Object.assign({}, v, { min: v.min / f, max: v.max / f, avg: v.avg / f }) : v;
      r.hit = h; if (isFinite(r.hitAvg)) r.hitAvg /= f; if (isFinite(r.hitAvgCrit)) r.hitAvgCrit /= f; r.hitShownK = 1 / f;
    }
    return r;
  }



  function skillNoSheet(sk) {
    if (lc(sk.Id) === 'grave_call') return 'Grave Call deals no damage itself: your minions deal ' + ((sk.Minion || {}).RallyBuff || 30) + '% more damage and attack 20% faster for ' + ((sk.Minion || {}).RallySeconds || 4) + ' s after each cast. Pick a summon to see it: it is counted in their vs-enemy DPS while Grave Call is on your bar.';
    if (isSummon(sk) && !(sk.Minion && sk.Minion.MonsterId && sk.SpellMin)) return 'This summon has no damage of its own to count.';
    if (!sk.SpellMin && !(sk.Tags || []).includes('Attack')) return 'This skill has no hit of its own (a buff, curse, Vow or movement skill). Its effects show up on your damage skills.';
    return null;
  }
  function skillSimmable(GD, skillId) { const sk = GD.skills[lc(skillId)]; return !!sk && !skillNoSheet(sk); }


  const gameName = (GD, kind, id, dflt) => (((GD || {})[kind] || {})[id] || {}).Name || dflt;
  function calcSkillRaw(GD, ch, skillId, o) {
    o = o || {};
    ch = socketedRunes(GD, ch); // worn Dwarven runes without a socket give nothing (see socketedRunes)
    const H = GD.scaling.Hero, G = GD.scaling.Gem, A = ailRules(GD), M = GD.scaling.Monster;
    let sk = GD.skills[lc(skillId)];
    const res = { skillId, notes: [], used: new Map() };
    if (!sk) return Object.assign(res, { error: 'Unknown skill ' + skillId });

    const stopEarly = !!o._early; if (stopEarly) { o = Object.assign({}, o); delete o._early; }
    res.skill = sk;






    if (o._baseless && !sk.SpellMin && !(sk.Tags || []).includes('Attack') && (sk.Tags || []).includes('Spell') && !isSummon(sk)) sk = Object.assign({}, sk, { SpellMin: 1e-9, SpellMax: 1e-9 });
    const noSheet = skillNoSheet(sk); if (noSheet) return Object.assign(res, { unsupported: noSheet });
    const isAttack = (sk.Tags || []).includes('Attack');

    const mainItem = ch.items.find(i => i.slot === 'MainHand');
    const offItem = ch.items.find(i => i.slot === 'OffHand');
    const mainBase = mainItem && GD.bases[lc(mainItem.base)];
    const offBase = offItem && GD.bases[lc(offItem.base)];
    const ctx = makeCtx(GD, ch, sk, skillId, mainBase, offBase);



    if (sw119(GD, 'd17.TREE119.bSentenceSelf119') && Object.entries(o.curses || {}).some(([id, c]) => c && c.on && (GD.curses[id] || {}).Kind === 'Sentence')) { if (!o._sheetPass) ctx.tags.add('whilesentencing'); res.sentSelf = true; }
    const isSpell = ctx.isSpell && !isAttack;






    const NEEDS_MACE = new Set(['orbiting_hammers', 'hammerstorm']);
    if ((/^Needs a mace or hammer/i.test(sk.Description || '') || NEEDS_MACE.has(lc(skillId))) && lc(ch.classId || '') !== 'paladin' && !(mainBase && (mainBase.Tags || []).some(t => /^(Mace|Hammer)$/i.test(t)))) {
      res.notes.push(sk.Name + ' needs a mace or hammer in your hand unless you are a Paladin (patch 82), and your main hand holds ' + (mainBase ? mainBase.Name : 'nothing') + ': in the game it will not work.');
      res.weaponMiss = sk.Name + ' needs a mace or hammer';
    }




    if (apiBuildAtLeast(GD, 93, '2026-11-27T00') && (sk.WeaponKinds || []).length) {
      const kinds = sk.WeaponKinds.map(lc).flatMap(k => k === 'twohandsword' ? [k, 'greatsword'] : [k]), held = mainBase ? lc(mainBase.Class) : '';
      const kindName = k => k === 'twohandsword' ? 'two-handed sword, axe, mace or spear' : k === 'maceshield' ? 'mace and shield' : k === 'dualblades' ? 'dual blades' : k === 'fist' ? 'fist weapon' : k.replace(/^onehand(\w+)/, 'one-handed $1').replace(/^twohand(\w+)/, 'two-handed $1');
      if (kinds.length === 1 && kinds[0] === 'bow' && held !== 'bow') res.weaponMiss = sk.Name + ' needs a bow', res.notes.push(sk.Name + ' needs a bow (patch 93: skills need their own weapon type again), and your main hand holds ' + (mainBase ? mainBase.Name : 'nothing') + ': in the game it will not work.');



      else if (held && !kinds.includes(held) && !(held === 'onehandmace' && kinds.includes('maceshield') && offBase && offBase.Class === 'Shield')) res.weaponMiss = sk.Name + ' cannot be used with ' + (mainBase.TypeName ? 'a ' + lc(mainBase.TypeName) : 'this weapon'), res.notes.push(sk.Name + ' cannot be used with ' + (mainBase.TypeName ? 'a ' + lc(mainBase.TypeName) : 'this weapon') + ' since patch 93 (skills need their own weapon type again; it takes: ' + sk.WeaponKinds.map(k => kindName(lc(k))).join(', ') + '), and your main hand holds ' + mainBase.Name + ': in the game it will not work.');
    }


    const col = o._col || colMemo(GD, ch, o); // _col: reuse when only supports change (search)
    res.notes.push(...col.notes);
    res.sources = col.sources;
    let mods = col.mods.slice();


    if (mods.some(m => m.echoAuto) && (o._noEchoAuto || !['rare', 'boss'].includes(o.enemyRarity || 'rare') || isSummon(sk))) mods = mods.filter(m => !m.echoAuto);




    let echoSheet = null;
    if (mods.some(m => m.echoAuto) && !o._barProbe) {






      echoSheet = calcSkill(GD, ch, skillId, Object.assign({}, o, { _noEchoAuto: true, barShock: false },
        o.vsOnly ? { _early: true, _sheetPass: true, _noSparkPool: true, _noStill: true, _noFort: true, off: new Set([...(o.off || []), 'fortify']) } : null));
      const ph = (echoSheet && echoSheet.hit) || {};
      const mainEl = Object.keys(ph).filter(d => ph[d].avg > 0).sort((a, b) => ph[b].avg - ph[a].avg)[0];
      mods = mods.filter(m => !m.echoAuto || m.echoAuto === mainEl);
    }







    {





      for (const m of modsOf(mods, 'ItemOathInc114')) if (m.stat === 'ItemOathInc114' && m.v > 0 && (m.tags || []).includes('Still')) {
        res.used.set(m, 'increased damage while standing still');
        mods.push({ stat: 'Damage', mode: 'Inc', tags: ['StandingStill'], v: m.v, v2: 0, local: false, src: (m.src || "The Glacier's Oath") + ' (Oath of Stillness)', key: m.key });
      }

      const still = [], low = [];
      for (const m of mods) { const tg = m.tags; if (!tg || !tg.length || m.mode === 'Flag') continue; if (tg.includes('StandingStill')) still.push(m); if (tg.includes('LowLife')) low.push(m); }
      if (!o.moving && !o._noStill) ctx.gear.add('standingstill');
      if (still.length && !o._barProbe) res.notes.push(o.moving ? 'Standing-still lines (' + [...new Set(still.map(m => (m.src || '').replace(/^[^·]*·\s*/, '').replace(/\s*\(.*$/, '')))].join(', ') + ') are not counted in a moving fight.' : 'Standing still: ' + [...new Set(still.map(m => (m.src || '').replace(/^[^·]*·\s*/, '').replace(/\s*\(.*$/, '')))].join(', ') + ' counted as up (you fight standing; from the line text, not checked in game).');
      const alwaysLow = modsOf(col.mods, 'AlwaysLowLife124').find(m => m.stat === 'AlwaysLowLife124' && m.v > 0);
      if (alwaysLow || o.lowLife) ctx.gear.add('lowlife');
      if (low.length && !o._barProbe) res.notes.push(ctx.gear.has('lowlife') ? 'Low Life: ' + (alwaysLow ? (alwaysLow.src || 'Scab of the Wound') + ' makes you count as on Low Life' : 'counted as below half life (your setting)') + ', so your "while below half life" lines count (from the line texts, not checked in game).' : 'Your "while below half life" lines are not counted: the sim takes you above half life.');
    }




    {
      const st = { viper_fang: 'FangStab', soul_rend: 'RendChop' }[lc(skillId)];
      const add = st && sk.Strikes && typeof sk.Strikes === 'object' ? modsOf(col.mods, st).filter(m => m.stat === st && m.v > 0) : [];
      if (add.length) {
        const n = add.reduce((s, m) => s + Math.round(m.v), 0);
        sk = Object.assign({}, sk, { Strikes: Object.assign({}, sk.Strikes, { Count: (sk.Strikes.Count || 1) + n }) });
        res.skill = sk; add.forEach(m => res.used.set(m, 'one more strike'));
        res.notes.push(sk.Name + ': ' + sk.Strikes.Count + ' strikes a use (+' + n + ' from ' + [...new Set(add.map(m => m.src))].join(', ') + '). Best guess from the line\'s text; not checked in game.');
      }
    }
    const socket = ch.sockets.find(s => s.skill === skillId);
    const host = conduitHost(GD, ch, skillId, col.mods, o.conduit);
    if (host) ctx.tags.add('conduit'); // Wake of Spells: "Conduit spells deal 10% less damage"
    const hostSk = host && GD.skills[lc(host.skill)];
    const hostTags = hostSk ? new Set([...(hostSk.Tags || []), hostSk.Delivery].map(lc)) : null;
    const supportList = (o.supportsOverride || (host ? host.supports : (socket ? socket.supports : []))).slice();






    if (!o.supportsOverride && !host && is084(GD) && o.coc !== false) {
      const isCocS = y => lc(String(y).replace('@granted', '')) === 'cast_on_crit';
      const hs = ch.sockets.find(x => lc(x.skill) !== lc(skillId) && x.conduit && lc(x.conduit) === lc(skillId) && x.supports.some(isCocS));
      if (hs) for (const y of hs.supports) {
        const id = lc(String(y).replace('@granted', ''));
        if (id === 'cast_on_crit' || id === 'spell_echo' || !GD.supports[id] || supportList.some(z => lc(z.replace('@granted', '')) === id)) continue;
        supportList.push(id + '@granted');
      }
    }
    for (const m of mods) if (m.stat === 'GrantSupport') {
      const sid = (m.tags || []).find(t => GD.supports[lc(t)]);


      if (!sid || supportList.some(s => lc(s.replace('@granted', '')) === lc(sid))) continue;




      if ((m.tags || []).some(t => lc(t) !== lc(sid) && !ctx.tags.has(lc(t)))) continue;






      if (lc(sid) === 'skyfall' && supportList.some(s => ['orbit', 'rain_support', 'totem_support'].includes(lc(s)))) {
        res.notes.push('Skyfall (granted) is lost: this skill already has a socketed shape (game log "lost to a socketed transform").');
        continue;
      }




      if (lc(sid) === 'rain_support' && supportList.some(s => lc(s) === 'arrow_totem')) {
        res.notes.push('Rain (granted) is lost: Arrow Totem is socketed on this skill (game log "lost to a socketed transform").');
        continue;
      }
      supportList.push(sid + '@granted');
    }
    res.supports = [];
    const totemAttack = !!(sk.Totem && sk.Totem.Interval > 0 && isAttack);





    const slotRule = slotNeeds(GD, ch, hostSk || sk, col.mods);
    const slotAttr = slotRule && slotRule.attr, slotHome = slotRule && slotRule.home, slotNeed = slotRule && slotRule.need, slotHave = slotRule ? slotRule.have : 0;




    const totemLinked = supportList.some(s => { const id = lc(s.replace('@granted', '')), sd = GD.supports[id]; if (!sd || !['totem_support', 'arrow_totem'].includes(id) || (o.off && o.off.has('support:' + id))) return false;
      const req = sd.RequiresAnyTag || []; return (!req.length || req.some(t => ctx.tags.has(lc(t)))) && !exTagsFor(sd, sk, GD).some(t => ctx.tags.has(lc(t))) && !noFit(sd, sk, GD); });
    const hasReq = t => ctx.tags.has(lc(t)) || (totemLinked && lc(t) === 'totem');
    let slotIdx = 0;
    for (const raw of supportList) {
      const granted = raw.endsWith('@granted'); const id = raw.replace('@granted', '');
      const sd = GD.supports[lc(id)];
      const key = 'support:' + lc(id);
      const slot = granted ? 0 : ++slotIdx;
      if (slotNeed && slot >= 5 && slot <= 6 && slotHave < slotNeed[slot - 5]) {
        res.supports.push({ id, key, name: (sd ? sd.Name : id) + ' (dark)', ok: false, dark: true, why: 'slot ' + slot + ' is dark: needs ' + slotNeed[slot - 5] + ' ' + slotAttr + ', you have ' + slotHave + (slotHome ? '' : ' (a gem of another class asks more)') + '. Patch 79: support slots 5 and 6 need an attribute (a gem of your class asks your class\'s main attribute, another class\'s gem its own).', desc: sd ? sd.Description : '' });
        continue;
      }
      if (!sd) { res.supports.push({ id, key, name: id, ok: false, why: 'unknown support' }); continue; }
      const req = sd.RequiresAnyTag || [];




      const acc = acceptsSup(sd, sk); // the skill's own AcceptsSupports (build 89): fits whatever the tags say
      const ex = acc ? [] : exTagsFor(sd, sk, GD).filter(t => !(totemAttack && lc(t) === 'totem' && ['trap_support', 'skyfall'].includes(lc(id))));





      const engShare = minionEngine(GD, sd, sk) ? Math.min(1, minionEngShare(GD) + modsOf(mods, 'MinionEngineShare').filter(m => m.stat === 'MinionEngineShare' && m.mode === 'Flat').reduce((s, m) => (res.used.set(m, 'minion supports'), s + m.v / 100), 0)) : 0;
      const ok = (acc || !req.length || engShare > 0 || req.some(hasReq)) && !ex.some(t => ctx.tags.has(lc(t))) && !noFit(sd, sk, GD);



      const fitsSelf = (acc || !req.length || req.some(hasReq)) && !ex.some(t => ctx.tags.has(lc(t)));
      if (granted && !fitsSelf) continue;
      const fitsHost = hostTags && (!req.length || req.some(t => hostTags.has(lc(t)))) && !ex.some(t => hostTags.has(lc(t)));
      if (hostTags && !granted && !fitsHost) { res.supports.push({ id, key, name: sd.Name, ok: false, why: 'cannot be socketed in ' + host.name + ' (needs ' + req.join(' or ') + ')', desc: sd.Description }); continue; }
      const onHost = !ok && fitsHost && !granted;
      if (onHost) { res.supports.push({ id, key, name: sd.Name + ' (on ' + host.name + ')', ok: true, hostOnly: true, why: '', desc: 'Works on ' + host.name + ' itself; for this spell it only matters through ' + host.name + '\'s ticks. ' + sd.Description }); continue; }
      res.supports.push({ id, key, name: sd.Name + (granted ? ' (granted)' : '') + (ok && engShare ? ' (minions, ' + (engShare === 0.5 ? 'half strength' : Math.round(engShare * 100) + '% strength') + ')' : ''), granted, ok, why: ok ? '' : raiserSup(sd, sk) ? 'works on the minions ' + sk.Name + ' raises from kills, which the sim does not count against one enemy' : noHitMiss(sd, sk) ? 'no effect: ' + sk.Name + ' deals no hits' : familiarMiss(sd, sk, GD) ? 'no effect: ' + sk.Name + ' pulse, they never swing' : statueMiss(sd, sk, GD) ? 'no effect: ' + sk.Name + ' is slammed by its statue on its own timer' : brandTrapMiss(sd, sk) ? 'cannot be thrown as a trap: Brands cannot take it' : meleeOnlyMiss(sd, sk) ? 'the minions of ' + sk.Name + ' cannot use it (melee minions only)' : 'does not support this skill (' + (ex.some(t => ctx.tags.has(lc(t))) ? 'not for ' + ex.filter(t => ctx.tags.has(lc(t))).join(' or ') + ' skills' : 'needs ' + req.join(' or ')) + ')', desc: sd.Description });
      if (!ok || (o.off && o.off.has(key))) continue;
      const k = engShare || 1;

      const tl = granted ? 0 : temperLevel(ch, id, o), T = TEMPER[tl], eased = T && (sd.Mods || []).some(temperLessLine);



      const hoMore = (sd.Mods || []).filter(m => m.Stat === 'HitOnlyMore1' && m.Value > 0).map(m => m.Value);
      for (const m of sd.Mods || []) if (!auditDrop(m)) mods.push(Object.assign({ stat: m.Stat, mode: m.Mode, tags: m.Tags || [], v: (eased && temperLessLine(m) ? ((1 + m.Value / 100) * (1 + T.less / 100) - 1) * 100 : (m.Value || 0)) * k, v2: (m.Value2 || 0) * k, local: false, src: 'Support · ' + sd.Name + (engShare ? ' (minions, x' + engShare + ')' : ''), key, engK: engShare || undefined }, m.Stat === 'Damage' && m.Mode === 'More' && hoMore.includes(m.Value) ? { hitOnly: true } : null));
      if (T && !eased) mods.push({ stat: 'Damage', mode: 'More', tags: [], v: T.more * k, v2: 0, local: false, src: 'Support · ' + sd.Name + ' (Tempered ' + tl + ')', key });
      if (T) res.supports[res.supports.length - 1].temper = tl;



      for (const m of sd.Mods || []) if (m.Stat === 'SelfLowLifeMore') {
        if (ctx.gear.has('lowlife')) mods.push({ stat: 'Damage', mode: 'More', tags: [], v: (m.Value || 0) * k, v2: 0, local: false, src: 'Support · ' + sd.Name + ' (below half life)', key });
        else res.notes.push(sd.Name + ': its extra ' + m.Value + '% more while you are below half your life is not counted (the sim takes you above half life).');
      }

      if (lc(id) === 'kindling_support' && o._kindle > 0) {
        const ks = kindleStack(GD);
        mods.push({ stat: 'Damage', mode: 'Inc', tags: ['Spell'], v: ks.dmg * o._kindle, v2: 0, local: false, src: 'Support · Kindling (' + o._kindle.toFixed(1) + ' stacks)', key });
        mods.push({ stat: 'CastSpeed', mode: 'Inc', tags: [], v: ks.speed * o._kindle, v2: 0, local: false, src: 'Support · Kindling (' + o._kindle.toFixed(1) + ' stacks)', key });
      }
      if (engShare && !MINION_ENGINE_COUNTED.has(lc(id)) && lc(id) !== 'gather_fury') res.notes.push(sd.Name + ': works through ' + sk.Name + '\'s minions at ' + Math.round(engShare * 100) + '% strength (the developer\'s rule file), but what it does there is not counted yet (the sim has no minion ailments, Marks or charges).');
    }




    let gfHeld = false; // passed to the sheets worked out inside this one: the charges are the hero's
    let furyHeldN = 0; // Fury charges held (typed on the page, or Gather Fury's), for the patch 86 feeder lines
    {
      const fb = GD.blessings.fury, isGF = y => lc(String(y).replace('@granted', '')) === 'gather_fury';

      const want = col.fury ? col.fury.want : 2, have = col.fury ? col.fury.have : 0;
      furyHeldN = have;
      if (fb && want > have && !o._sheetPass && !auditOff('gatherFury')) {
        const here = o._gfHeld || res.supports.some(s => isGF(s.id) && s.ok && !s.hostOnly && !(o.off && o.off.has(s.key)));


        const other = here ? null : (ch.sockets || []).find(s => lc(s.skill) !== lc(skillId) && GD.skills[lc(s.skill)] && (ch.hotbar || []).some(h => lc(h) === lc(s.skill)) && (s.supports || []).some(isGF) && !noFit(GD.supports.gather_fury, GD.skills[lc(s.skill)]));
        if (here || other) {
          gfHeld = true; furyHeldN = want;


          for (const m of mods) if (m.stat === 'FuryOnKill') res.used.set(m, 'Fury charges held');
          const n = want - have;
          for (const m of fb.Mods || []) mods.push({ stat: m.Stat, mode: m.Mode, tags: m.Tags || [], v: (m.Value || 0) * (m.PerStack ? n : 1), v2: m.Value2 || 0, local: false, src: 'Fury x' + n + ' (Gather Fury)', key: 'charge:fury' });
          if (!o._gfHeld) res.notes.push('Gather Fury' + (other ? ' (linked to ' + GD.skills[lc(other.skill)].Name + ')' : '') + ': counted as ' + want + ' Fury charges held (8% increased damage, 4% attack and cast speed each). Change the number under Vows, Heralds & charges; how many you really hold depends on how fast things die and is not checked in game.');
        }
      }
    }






    {
      const fb = GD.blessings.fury, FURY_MAX = 5;
      const isCryFury = y => ((GD.supports[lc(String(y).replace('@granted', ''))] || {}).Mods || []).some(m => m.Stat === 'CryFury' && m.Value > 0);
      const cry = (ch.sockets || []).find(s => { const k = GD.skills[lc(s.skill)]; return k && (k.Delivery === 'Cry' || (k.Tags || []).includes('Cry')) && (ch.hotbar || []).some(h => lc(h) === lc(s.skill)) && (s.supports || []).some(isCryFury); });
      if (fb && cry && furyHeldN < FURY_MAX && !(o.off && o.off.has('charge:cryfury')) && !o._sheetPass) {
        const n = FURY_MAX - furyHeldN; furyHeldN = FURY_MAX;
        for (const m of fb.Mods || []) mods.push({ stat: m.Stat, mode: m.Mode, tags: m.Tags || [], v: (m.Value || 0) * (m.PerStack ? n : 1), v2: m.Value2 || 0, local: false, src: 'Fury x' + n + ' (Defiant Roar on ' + GD.skills[lc(cry.skill)].Name + ')', key: 'charge:fury' });
        if (!o._gfHeld) res.notes.push('Defiant Roar on ' + GD.skills[lc(cry.skill)].Name + ': counted as ' + FURY_MAX + ' Fury charges held (one per roar, game log 23 Nov 2026).');
      }

      if (fb && o._furyBleed121 && o._sheetPass) for (const m of fb.Mods || []) if (m.Stat === 'Damage') mods.push({ stat: m.Stat, mode: m.Mode, tags: m.Tags || [], v: (m.Value || 0) * (m.PerStack ? FURY_MAX : 1), v2: m.Value2 || 0, local: false, src: 'Fury x' + FURY_MAX + ' (the sheet\'s bleed)', key: 'charge:fury' });




      {
        const onBar = id => lc(skillId) === id || (ch.hotbar || []).some(h => lc(h) === id);
        const givers = [];
        if (modsOf(mods, 'Dragonling').some(m => (m.tags || []).includes('Asc71_JarlsDue')) && onBar('jarls_roar')) givers.push("Jarl's Due on Jarl's Roar");
        for (const m of modsOf(mods, 'Trigger')) {
          const tg = m.tags || []; if (!(tg.includes('Hit') && tg.includes('Fury'))) continue;
          const sid = tg.find(t => GD.skills[lc(t)]);
          if (sid && onBar(lc(sid))) { givers.push((m.src || 'A line') + ' on ' + GD.skills[lc(sid)].Name); res.used.set(m, 'Fury kept up'); }
        }
        const moon = modsOf(mods, 'FuryOnMoonfallHit113').find(m => m.stat === 'FuryOnMoonfallHit113' && m.v > 0);
        if (moon && onBar('moonfall')) { givers.push((moon.src || 'Moon-Leap Greaves') + ' on Moonfall'); res.used.set(moon, 'Fury kept up'); }
        if (fb && givers.length && furyHeldN < FURY_MAX && !(o.off && o.off.has('charge:cryfury')) && !o._sheetPass && !auditOff('furyGivers')) {
          const n = FURY_MAX - furyHeldN; furyHeldN = FURY_MAX;
          for (const m of fb.Mods || []) mods.push({ stat: m.Stat, mode: m.Mode, tags: m.Tags || [], v: (m.Value || 0) * (m.PerStack ? n : 1), v2: m.Value2 || 0, local: false, src: 'Fury x' + n + ' (' + givers[0] + ')', key: 'charge:fury' });
          if (!o._gfHeld) res.notes.push(givers.join(', ') + ': counted as ' + FURY_MAX + ' Fury charges held (it gives Fury on a hit, so a lone enemy feeds it; counted like Defiant Roar, which the game log showed building to 5 and holding). From the line text; not checked in game.');
        }
      }




      {
        const sp = modsOf(mods, 'Trigger').find(m => (m.tags || []).includes('Spend=Fury') && (m.tags || []).some(t => lc(t) === lc(skillId)));
        if (sp && fb && furyHeldN > 0 && !o._sheetPass) {
          const cryCd = cry && !(o.off && o.off.has('charge:cryfury')) ? +(GD.skills[lc(cry.skill)] || {}).Cooldown || 0 : 0;
          for (const m of fb.Mods || []) mods.push({ stat: m.Stat, mode: m.Mode, tags: m.Tags || [], v: -(m.Value || 0) * (m.PerStack ? furyHeldN : 1), v2: 0, local: false, src: 'Fury x' + furyHeldN + ' spent (' + (sp.src || 'a Fury spending line') + ')', key: sp.key });
          res.furySpend = { income: cryCd > 0 ? 1 / cryCd : 0, held: furyHeldN, src: sp.src || 'A line' };
          furyHeldN = 0;
        }
      }
    }





    {
      const cdb = modsOf(mods, 'CryDamageBuff').filter(m => m.stat === 'CryDamageBuff' && m.v > 0);
      const cry = cdb.length ? [skillId].concat(ch.hotbar || []).map(id => GD.skills[lc(id)]).find(k => k && (k.Delivery === 'Cry' || (k.Tags || []).includes('Cry'))) : null;
      if (cry && !o._sheetPass && !(o.off && o.off.has('buff:crydamage')) && !auditOff('cryDamageBuff')) {
        const node = Object.values(GD.nodes || {}).find(n => (n.Mods || []).some(x => x.Stat === 'CryDamageBuff')) || {};
        const dur = +(/for (\d+(?:\.\d+)?) seconds?/i.exec(node.Text || '') || [0, 4])[1];
        const cryTags = new Set([...(cry.Tags || []), cry.Delivery].map(lc));
        let cdInc = 0; for (const m of pickMods(mods, 'Cooldown', 'Inc')) if (!m.local && (m.tags || []).length && (m.tags || []).every(t => cryTags.has(lc(t)))) cdInc += m.v;
        const cd = cry.Cooldown > 0 ? cry.Cooldown * Math.max(0.1, 1 + cdInc / 100) : 0, up = cd > 0 ? Math.min(1, dur / cd) : 1;
        const v = cdb.reduce((s, m) => s + m.v, 0) * up;
        for (const m of cdb) res.used.set(m, 'increased damage after a war cry');
        mods.push({ stat: 'Damage', mode: 'Inc', tags: [], v, v2: 0, local: false, src: (node.Name || 'Thunder of the Jarls') + ' (' + cry.Name + ', ' + Math.round(up * 100) + '% of the time)', key: 'buff:crydamage' });
        res.notes.push((node.Name || 'Thunder of the Jarls') + ': ' + cry.Name + ' on your bar grants ' + +v.toFixed(1) + '% increased damage (' + dur + ' s after each war cry, cooldown ' + +cd.toFixed(2) + ' s, counted as used on cooldown). From the node text; not checked in game.');
      }
    }




    {
      const spend = modsOf(mods, 'PotionSpendFury').filter(m => m.stat === 'PotionSpendFury' && m.v > 0);
      const fb = GD.blessings.fury;
      if (spend.length && fb) {
        const n = Math.min(fb.Max || 5, furyHeldN), per = spend[0].v;
        if (n > 0) {
          for (const m of fb.Mods || []) mods.push({ stat: m.Stat, mode: m.Mode, tags: m.Tags || [], v: -(m.Value || 0) * (m.PerStack ? n : 1), v2: 0, local: false, src: 'Fury x' + n + ' spent (' + spend[0].src + ')', key: spend[0].key });
          mods.push({ stat: 'Damage', mode: 'More', tags: [], v: per * n, v2: 0, local: false, src: 'Fury Unbottled: ' + per + '% more x ' + n + ' Fury spent (' + spend[0].src + ')', key: spend[0].key });
          furyHeldN = 0;
        }
        if (!o._gfHeld) res.notes.push(n > 0
          ? 'Fury Unbottled: counted while the potion is up: ' + n + ' Fury spent on the drink for ' + +(per * n).toFixed(1) + '% more damage for 6 s, and those charges\' own lines are gone meanwhile. Fury won back inside the 6 s is not counted (not checked in game).'
          : 'Fury Unbottled: no Fury held to spend (set Fury under Vows, Heralds & charges, or link Gather Fury / Defiant Roar), so it adds nothing.');
      }
    }



    {
      const spend = modsOf(mods, 'FurySpender59').find(m => m.stat === 'FurySpender59' && m.v > 0);
      const fb = GD.blessings.fury;
      const cocSock = id => (ch.sockets || []).some(s => lc(s.skill) === lc(id) && (s.supports || []).some(x => lc(String(x).replace('@granted', '')) === 'cast_on_crit'));
      const handOk = id => lc(id) === lc(skillId) ? !cocSock(id) : !cocSock(id) && (!o.barHand || [...o.barHand].map(lc).includes(lc(id)));



      const cdSkill = spend && [skillId].concat(ch.hotbar || []).filter(id => id && handOk(id)).map(id => GD.skills[lc(id)]).find(k => k && k.Cooldown > 0 && !dealsNoHits(k) && !isSummon(k));
      if (spend && fb && cdSkill) {
        const tx = spend.text || '', cap = +(/at most (\d+)/i.exec(tx) || [0, 3])[1], per = +(/(\d+(?:\.\d+)?)% more damage each/i.exec(tx) || [0, 15])[1];
        const n = Math.min(cap, fb.Max || 5, furyHeldN);
        res.used.set(spend, 'Fury Unleashed');
        if (n > 0) {
          for (const m of fb.Mods || []) mods.push({ stat: m.Stat, mode: m.Mode, tags: m.Tags || [], v: -(m.Value || 0) * (m.PerStack ? furyHeldN : 1), v2: 0, local: false, src: 'Fury x' + furyHeldN + ' spent (' + spend.src + ')', key: spend.key });
          mods.push({ stat: 'Damage', mode: 'More', tags: [], v: per * n, v2: 0, local: false, src: 'Fury Unleashed x' + n + ' (' + spend.src + ')', key: spend.key });
          if (!o._gfHeld) res.notes.push(spend.src + ': ' + cdSkill.Name + ' has a cooldown, so using it spends your ' + furyHeldN + ' Fury into ' + n + ' Fury Unleashed, ' + per + '% more damage each (' + (per * n) + '% more, counted as kept up; the charges\' own lines are gone). Best guess from the line\'s text: not checked in game.');
          furyHeldN = 0;
        } else if (!o._gfHeld) res.notes.push(spend.src + ': no Fury held to spend (set Fury under Vows, Heralds & charges, or link Gather Fury / Defiant Roar), so Fury Unleashed adds nothing.');
      }
    }







    const spellDamageAttack = isAttack && (/spell damage modifiers (also )?apply/i.test(sk.Description || '') || (sk.CountsAs || []).includes('Spell'));
    if (spellDamageAttack) res.notes.push(sk.Name + ': spell damage modifiers apply to it (patch 0.56), as with Spellblade.');
    const spellblade = isAttack && (spellDamageAttack || modsOf(mods, 'Keystone').some(m => m.stat === 'Keystone' && (m.tags || []).includes('Spellblade')));





    const spellbladeKey = spellblade && !spellDamageAttack;
    const sbIncOnly = spellbladeKey && bSwitch(GD, 'r91.METAHOLES.bSpellbladeInc91', is073(GD));
    if (sbIncOnly) res.notes.push('Spellblade: your attack takes the increased and reduced Spell Damage lines only, not Spell "more" lines or Boundless Mind (developer\'s rule file, from game build 64).');
    if (spellblade) {
      for (const m of mods.slice()) if (m.stat === 'Damage' && (m.tags || []).includes('Spell') && (!sbIncOnly || m.mode === 'Inc'))
        mods.push(Object.assign({}, m, { tags: m.tags.map(t => t === 'Spell' ? 'Attack' : t), src: m.src + ' (Spellblade)', sbCopy: true }));
    }
    res.mods = mods;
    const use = (m, why) => { res.used.set(m, why || true); };



    const idle = new Set();

    const coc = (isSpell || isAttack) && o.coc !== false ? cocSource(GD, ch, skillId, res.supports.filter(s => s.ok && !(o.off && o.off.has(s.key))).map(s => s.id), o) : null;




    const notByHand = !!(host || (coc && coc.counted && !coc.source && !coc.selfRepeat));
    if (coc && coc.counted) {
      ctx.tags.add('triggered');
      const own = modsOf(mods, 'TrigDamage').filter(m => m.stat === 'TrigDamage' && m.mode === 'More');
      const cs = GD.supports.cast_on_crit || {};
      const lines = own.length ? own : (cs.Mods || []).filter(m => m.Stat === 'TrigDamage').map(m => ({ stat: 'TrigDamage', mode: 'More', tags: [], v: m.Value, v2: 0, local: false, src: 'Support · ' + (cs.Name || 'Cast on Crit') + ' (on ' + coc.name + ')', key: 'support:cast_on_crit' }));
      for (const m of lines) { use(m, 'triggered damage'); mods.push(Object.assign({}, m, { stat: 'Damage', tags: [] })); }
      for (const m of mods) if (m.stat === 'TrigCooldown') use(m, 'trigger cooldown');


      if (coc.attack && cocAtkLess(GD) && !(sk.Orbit && apiBuildAtLeast(GD, 104, '2026-12-05T21'))) mods.push({ stat: 'Damage', mode: 'More', tags: [], v: cocAtkLess(GD), v2: 0, local: false, src: 'Support · ' + (cs.Name || 'Cast on Crit') + ' (attack strikes by itself)', key: 'support:cast_on_crit' });
    }




    const bulwarkN = lc(sk.Id || skillId) === 'holy_charge' ? Math.max(0, Math.round(+(o.charges || {}).bulwark || 0)) : 0;
    if (bulwarkN && bulwarkOn(GD)) {
      const per = ruleNum(GD, 'd8.BULWARK.PerCharge', +((/(d+(?:.d+)?)% more damage per charge/.exec(sk.Description || '') || [])[1] || 4));
      mods.push({ stat: 'Damage', mode: 'More', tags: [], v: per * bulwarkN, v2: 0, local: false, src: 'Bulwark charges x' + bulwarkN + ' (Patch 108)', key: 'charge:bulwark' });
    }


    const SHAPE_TAG = { orbit: 'orbit', skyfall: 'skyfall', rain_support: 'rain', trap_support: 'trap', totem_support: 'totem', arrow_totem: 'totem' };
    const shapeIds = res.supports.filter(s => s.ok && !(o.off && o.off.has(s.key))).map(s => lc(s.id));





    let shapeId =(shapeIds.includes('trap_support') && shapeIds.find(id => TRAP_HOSTS.includes(id))) || shapeIds.find(id => SHAPE_TAG[id]) || null;





    if (shapeId === 'skyfall' && !totemAttack && shapeIds.includes('trap_support')) shapeId = 'trap_support';



    if (shapeId) ctx.tags.add(SHAPE_TAG[shapeId]);



    if (shapeId && TRAP_HOSTS.includes(shapeId) && shapeId !== 'arrow_totem' && shapeIds.includes('trap_support')) ctx.tags.add('trap');




    if (!ctx.tags.has('chain') && !isSummon(sk) && !auditOff('chaintag88') && bSwitch(GD, 'r88.BUGS.bChainTag88', false)) {
      const by = res.supports.find(s => s.ok && !(o.off && o.off.has(s.key)) && addsChains(GD, s.id));
      if (by) { ctx.tags.add('chain'); res.notes.push((by.name || by.id) + ' makes this a Chain skill (the game\'s launch log, build 122 on): lines for Chain skills, such as Leaping Ruin\'s, count on it. That their damage part counts is our reading, not checked on a tooltip.'); }
    }
    if (ctx.tags.has('chain')) ctx.tags.add('firsttarget');

    if (totemAttack) for (const s of res.supports) if (s.ok && !(o.off && o.off.has(s.key)) && ['trap_support', 'skyfall'].includes(lc(s.id))) ctx.tags.add(SHAPE_TAG[lc(s.id)]);




    if (shapeId === 'trap_support' && shapeIds.includes('skyfall')) ctx.tags.add('skyfall');






    if (shapeId === 'totem_support' && shapeIds.includes('skyfall')) ctx.tags.add('skyfall');


    if (shapeIds.includes('trap_support') && (totemAttack || shapeIds.some(id => TRAP_HOSTS.includes(id)))) {
      for (let i = mods.length - 1; i >= 0; i--) {
        const m = mods[i];
        if (m.key === 'support:trap_support' && m.stat === 'Damage' && m.mode === 'More' && (m.tags || []).some(t => lc(t) === 'trap')) mods.splice(i, 1);
      }
    }







    if (shapeIds.includes('trap_support') && !totemAttack && !shapeIds.some(id => TRAP_HOSTS.includes(id)) && ctx.gear.has('standingstill')) {
      ctx.gear.delete('standingstill');
      const i = res.notes.findIndex(n => /^Standing still: /.test(String((n && n.text) || n)));
      if (i >= 0) res.notes.splice(i, 1, 'Standing-still lines are not counted on a thrown trap\'s strikes (Guardian Post test, 3 Dec 2026: Hunter\'s Patience refunded, same damage).');
    }

    const ascFlag = f => modsOf(mods, 'Dragonling').some(m => (m.tags || []).includes(f));
    let deepChillLonger = 0; // Deep Chill: % longer chill (set with the other best-guess Dragonling rules below, read in the chill block)
    const virulence = ascFlag('Asc71_Virulence') ? (GD.dragon.rules || {}).Virulence || { Cap: 60, DurMult: 0.75 } : null;




    const ascTip14 = apiBuildAtLeast(GD, 115, '2026-12-15T15') && bSwitch(GD, 'd14.BURNTRUST.bAscTip14', true);
    const ascSheetOff = o._sheetPass && !ascTip14;




    const siegeTotem = shapeId === 'arrow_totem' || shapeId === 'totem_support';
    const siegeSheetOff = o._sheetPass && siegeTotem;
    if (siegeSheetOff && ascTip14 && ascFlag('Asc71_MarkOfSiege') && o.markOfSiege !== false) res.siegeSheetK = 1 + (((GD.dragon.rules || {}).MarkOfSiege || { More: 30 }).More || 30) / 100;
    if (ascFlag('Asc71_MarkOfSiege') && ((sk.Totem && sk.Totem.Kind === 'Ballista') || (ascTip14 && siegeTotem)) && o.markOfSiege !== false && !siegeSheetOff) {
      const ms = (GD.dragon.rules || {}).MarkOfSiege || { More: 30 };
      mods.push({ stat: 'Damage', mode: 'More', tags: [], v: ms.More || 30, v2: 0, local: false, src: 'Dragonling · ' + dragonFlagName(GD, 'Asc71_MarkOfSiege', 'Mark of the Siege'), key: 'dragon:mark_of_siege' });
      res.notes.push('Mark of the Siege: Ballistas deal ' + (ms.More || 30) + '% more to the enemy you last hit yourself (counted as if you keep hitting it).');
    }





    if (ascFlag('Asc71_Flashfire') && o.flashfire) {
      const ff = (GD.dragon.rules || {}).Flashfire || { Window: 2, More: 40 };
      mods.push({ stat: 'Damage', mode: 'More', tags: ['Fire'], v: ff.More || 40, v2: 0, local: false, src: 'Dragonling · ' + dragonFlagName(GD, 'Asc71_Flashfire', 'Flashfire'), key: 'dragon:flashfire' });
      res.notes.push('Flashfire: Fire hits in the ' + (ff.Window || 2) + ' s after a Flame Dash deal ' + (ff.More || 40) + '% more (counted as if you dash every ' + (ff.Window || 2) + ' s).');
    }






    {
      const R = (GD.dragon || {}).rules || {}, big = ['rare', 'boss', 'unique'].includes(o.enemyRarity || 'rare');



      const own = !isSummon(sk) && !(sk.Totem && sk.Totem.Interval > 0) && !ctx.tags.has('totem') && !host;
      const proj = ctx.tags.has('projectile'), slam = ctx.tags.has('slam'), melee = ctx.tags.has('melee'), orbitSk = ctx.tags.has('orbit');
      const dist = o.enemyDistance != null ? +o.enemyDistance : proj ? 6 : 2;
      const asc = (flag, v, tags, why) => {
        if (!(v > 0)) return;
        const name = dragonFlagName(GD, 'Asc71_' + flag, why.split(':')[0]);
        why = name + why.slice(why.indexOf(':'));
        mods.push({ stat: 'Damage', mode: 'More', tags: tags || [], v, v2: 0, local: false, src: 'Dragonling · ' + name, key: 'dragon:' + flag });
        res.notes.push(why + ' (+' + +v.toFixed(1) + '%; from the node text and the game\'s rule file, not checked in game).');
      };
      if (ascFlag('Asc71_MountainsWeight') && slam && big) asc('MountainsWeight', (R.MountainsWeight || {}).BigMore ?? 35, [], "Mountain's Weight: your Slams deal more to Rare, Unique and Guardian enemies");




      const arrowTotemArrow = !own && !isSummon(sk) && !host && !(sk.Totem && sk.Totem.Interval > 0) && supportList.some(s => lc(s.replace('@granted', '')) === 'arrow_totem');
      if (ascFlag('Asc71_HuntersMark') && proj && (own || (arrowTotemArrow && o._sheetPass)) && big && !ascSheetOff) { asc('HuntersMark', (R.HuntersMark || {}).More ?? 35, [], "Hunter's Mark: your projectile hits on the marked Rare or Guardian you shot"); if (own) res.skyMarkK = 1 + ((R.HuntersMark || {}).More ?? 35) / 100; /* the panel's chill part leaves it out (ColdPen16 block) */ }
      if (ascFlag('Asc71_HuntersMark') && proj && arrowTotemArrow && big && ascTip14 && !o._sheetPass) res.totemAscFight = true;






      const farTotem121 = is121(GD) && bSwitch(GD, 'd19.META121.bFarTotem121', true);
      const farTotem = arrowTotemArrow && !farTotem121 && ascFlag('Asc71_FarShot') && (o._sheetPass ? apiBuildAtLeast(GD, 118, '2026-12-17T00') : apiBuildAtLeast(GD, 115, '2026-12-15T15'));
      if (proj && (own ? ascFlag('Asc71_FarShot') || ascFlag('Asc71_PointBlank') : farTotem)) {
        const F = R.FarShot || {}, P = R.PointBlank || {}, near = (F.Near || 300) / 100, far = (F.Far || 900) / 100;
        const t = clamp((dist - near) / Math.max(0.1, far - near), 0, 1);
        if (ascFlag('Asc71_FarShot')) asc('FarShot', (F.FarMore ?? 30) * t, [], 'Far Shot: the enemy is ' + dist + ' m away (set in Configure Enemy)');
        if (own && ascFlag('Asc71_PointBlank')) asc('PointBlank', (P.NearMore ?? 30) * (1 - t), [], 'Point Blank: the enemy is ' + dist + ' m away');



        const fbK = !apiBuildAtLeast(GD, 113, '2026-12-13') ? 1 : (ascFlag('Asc71_FarShot') ? 1 + (F.FarMore ?? 30) * t / 100 : 1) * (own && ascFlag('Asc71_PointBlank') ? 1 + (P.NearMore ?? 30) * (1 - t) / 100 : 1);

        if (fbK > 1 && (own || apiBuildAtLeast(GD, 118, '2026-12-17T00'))) res.farBlankK = fbK;
      }




      if (ascFlag('Asc71_StillWater') && !o.moving && sk.Delivery === 'Brand' && apiBuildAtLeast(GD, 117, '2026-12-16')) { res.stillRateK = 1 + ((R.StillWater || {}).StillMore ?? 25) / 100; res.farBlankK = (res.farBlankK || 1) * res.stillRateK; }
      const stillOffSheet = ['thousand_cuts', 'blade_vortex', 'four_winds'].includes(lc(skillId));
      if (ascFlag('Asc71_StillWater') && !o.moving && stillOffSheet) res.stillSheetOut = true;
      if (ascFlag('Asc71_StillWater') && !o.moving && !(stillOffSheet && o._noStill)) asc('StillWater', (R.StillWater || {}).StillMore ?? 25, [], 'Still Water: your hits while you stand still (counted as standing)');
      if (ascFlag('Asc71_GaleMomentum') && o.moving) asc('GaleMomentum', (R.GaleMomentum || {}).MoveMore ?? 25, [], 'Gale Momentum: your hits while you move');





      if (ascFlag('Asc71_ArcaneOverflow') && isSpell && !isSummon(sk) && !host && !ascSheetOff) asc('ArcaneOverflow', (R.ArcaneOverflow || {}).MaxMore ?? 30, ['Spell'], 'Arcane Overflow: your spells with half your unreserved mana or more (counted full)');





      if (ascTip14 && ascFlag('Asc71_ArcaneOverflow') && isSpell && !isSummon(sk) && !host) { res.farBlankK = (res.farBlankK || 1) * (1 + ((R.ArcaneOverflow || {}).MaxMore ?? 30) / 100); res.aoSheetK = 1 + ((R.ArcaneOverflow || {}).MaxMore ?? 30) / 100; /* the panel prices it in its tick part from build 117 (see "sheet117") */ }



      if (ascFlag('Asc71_Hurricane') && sk.Channel && !o._sheetPass) asc('Hurricane', (R.Hurricane || {}).Cap ?? 25, [], 'Eye of the Hurricane: your channelling hits after 10 s of channelling (counted at the cap)');





      if (ascFlag('Asc71_EndlessHunger') && sk.Channel && !dragonFlagOwnDamage(GD, 'Asc71_EndlessHunger')) asc('EndlessHunger', 20, [], 'Endless Hunger: your channelling skills');
      if (ascFlag('Asc71_HammerAndAnvil') && melee && (ch.hotbar || []).some(id => { const k = GD.skills[lc(id)]; return k && (k.Delivery === 'Orbit' || (k.Tags || []).includes('Orbit')); }))
        asc('HammerAndAnvil', (R.HammerAndAnvil || {}).More ?? 30, [], 'Hammer and Anvil: your Melee hits on an enemy your Orbit skill struck in the last 2 s (an Orbit skill is on your bar, counted as always)');





      const selfCocSock = id => (ch.sockets || []).some(s => lc(s.skill) === lc(id) && (s.supports || []).some(x => lc(String(x).replace('@granted', '')) === 'cast_on_crit') && !(s.conduit && lc(s.conduit) !== lc(s.skill)));



      const surgeHand = o.barHand ? new Set([...o.barHand].map(lc)) : null;
      if (ascFlag('Asc71_SigilSurge') && isSpell && own && !ascSheetOff && (ch.hotbar || []).some(id => { const k = GD.skills[lc(id)]; return k && ((k.Totem && k.Totem.Interval > 0) || (k.Delivery === 'Orb' && !selfCocSock(id))) && (!surgeHand || surgeHand.has(lc(id)) || lc(id) === lc(skillId)); }))






      {
        if (ascTip14) { res.surgeSheet = true; res.farBlankK = (res.farBlankK || 1) * (1 + ((R.SigilSurge || {}).More ?? 25) * 0.5 / 100); }
        asc('SigilSurge', ((R.SigilSurge || {}).More ?? 25) * (o._sheetPass && ascTip14 ? 0.5 : 1), ['Spell'], 'Sigil Surge: your spells in the 4 s after you place a Totem or cast an Orb (one is on your bar, counted as always' + (o._sheetPass && ascTip14 ? '; the character sheet counts half' : '') + ')');
      }
      if (ascFlag('Asc71_RingingBlows') && orbitSk) {
        const G2 = R.RingingBlows || {}, n2 = (G2.Near || 200) / 100, f2 = (G2.Far || 500) / 100;
        asc('RingingBlows', (G2.NearMore ?? 25) * (1 - clamp((dist - n2) / Math.max(0.1, f2 - n2), 0, 1)), [], 'Ringing Blows: your Orbit hits on an enemy ' + dist + ' m from you');
      }



      if (ascFlag('Asc71_Tempest')) {
        mods.push({ stat: 'ShockChance', mode: 'Flat', tags: [], v: 100, v2: 0, local: false, src: 'Dragonling · ' + dragonFlagName(GD, 'Asc71_Tempest') + ' (always Shock)', key: 'dragon:Tempest' });
        mods.push({ stat: 'ShockEffect', mode: 'More', tags: [], v: (R.Tempest || {}).ShockMore ?? 50, v2: 0, local: false, src: 'Dragonling · ' + dragonFlagName(GD, 'Asc71_Tempest') + ' (Shocks stronger)', key: 'dragon:Tempest' });
      }



      const dnode = flag => { for (const T of Object.values((GD.dragon || {}).classes || {})) for (const n of Object.values(T)) if ((n.Mods || []).some(m => m.Stat === 'Dragonling' && (m.Tags || []).includes(flag))) return n; return null; };
      const dnum = (flag, re, d) => { const n = dnode(flag), t = n && re.exec(n.Text || ''); return t ? +t[1] : d; };
      if (ascFlag('Asc71_Patience112') && slam) asc('Patience112', dnum('Asc71_Patience112', /deal (\d+(?:\.\d+)?)% more damage/i, 12), [], "Mountain's Patience: your Slams on an enemy you hit in the last 2 s (a lasting enemy: counted as always)");
      if (ascFlag('Asc71_SheathedFury') && lc(skillId) === 'sheathe') asc('SheathedFury', (R.SheathedFury || {}).More ?? 25, [], 'Sheathed Fury: Sheathe bursts deal more damage');
      if (ascFlag('Asc71_Shaper112') && ctx.tags.has('fire')) {


        if (!((dnode('Asc71_Shaper112') || {}).Mods || []).some(m => m.Stat === 'IgniteChance')) mods.push({ stat: 'IgniteChance', mode: 'Flat', tags: [], v: 100, v2: 0, local: false, src: 'Dragonling · ' + dragonFlagName(GD, 'Asc71_Shaper112', 'Shaper of Flames') + ' (Fire skills always Ignite)', key: 'dragon:Shaper112' });
        if (!o._sheetPass) asc('Shaper112', dnum('Asc71_Shaper112', /deal (\d+(?:\.\d+)?)% more damage to Ignited/i, 15), [], 'Shaper of Flames: your Fire skills always Ignite, and their hits deal more to the Ignited enemy');
      }
      if (ascFlag('Asc71_DeepChill')) deepChillLonger = dnum('Asc71_DeepChill', /lasts (\d+(?:\.\d+)?)% longer/i, 50);



    }



    if (is086(GD)) {
      const flag = st => modsOf(mods, st).filter(m => m.stat === st);
      const nodeText = id => ((GD.nodes || {})[id] || {}).Text || '';
      const num = (re, id, d) => { const t = re.exec(nodeText(id)); return t ? +t[1] : d; };
      const say = (m, why, v, stat, tags) => {
        use(m, why);
        mods.push({ stat: stat || 'Damage', mode: 'More', tags: tags || [], v, v2: 0, local: false, src: (m.src || '').replace(/\s*\(.*$/, '') + ' (' + why + ')', key: 'tree86:' + m.stat });
        res.notes.push(why + ': ' + +v.toFixed(1) + '% more' + (stat === 'AttackSpeed' ? ' attack speed' : stat ? '' : ' damage') + ' (patch 86 node text; not checked in game).');
      };


      for (const m of flag('MomentumOnChannel')) {
        if (!(sk.Channel && ctx.gear.has('twohanded'))) { use(m, 'Iron Momentum: needs a channelled skill with a two-handed weapon'); continue; }
        if (!o.moving) { use(m, 'Iron Momentum: no Momentum while you stand (set a moving fight to count it)'); continue; }
        const per = num(/(\d+(?:\.\d+)?)% more damage each/i, 'r113_persona_warr_momentum', 2), cap = num(/at most (\d+)(?:\)|\.)/i, 'r113_persona_warr_momentum', 10); // data 96: "2% more damage each, at most 10."
        say(m, 'Iron Momentum, ' + cap + ' Momentum while you move', per * cap);
      }



      for (const m of flag('ElementCadence')) {
        if (!isSpell) { use(m, 'Elemental Cadence: spells only'); continue; }
        if (o._sheetPass) continue; // a fight state: not on the character sheet (see the sheet pass)
        const els = new Set();
        for (const id of ch.hotbar || []) { const k = GD.skills[lc(id)]; if (k && (k.Tags || []).includes('Spell')) for (const e of ELEMENTS) if ((k.Tags || []).includes(e)) els.add(e); }

        const per = num(/(\d+(?:\.\d+)?)% more spell damage (?:for each|per) element/i, 'r113_persona_mage_cadence', 4), cap = num(/up to (\d+)(?:\)|\.|$)/i, 'r113_persona_mage_cadence', 2);
        const n = Math.min(cap, els.size >= 2 ? els.size : 0);
        if (!n) { use(m, 'Elemental Cadence: your bar has spells of only one element'); continue; }
        say(m, 'Elemental Cadence, ' + n + ' elements counting (' + [...els].join(', ') + ' spells on your bar, cast in turn)', per * n, 'Damage', ['Spell']);
      }


      for (const m of flag('EdgeOnMove')) {
        const moves = +o.windburstMoves > 0 ? +o.windburstMoves : 0;
        if (!isAttack) { use(m, 'Reed Wind: attack speed only'); continue; }
        if (!moves) { use(m, 'Reed Wind: set "Movement skills a second" in Configure Enemy to count it'); continue; }
        const per = num(/(\d+(?:\.\d+)?)% more attack speed each/i, 'r113_persona_samu_reedwind', 2), cap = num(/at most (\d+)/i, 'r113_persona_samu_reedwind', 10), dur = num(/for (\d+(?:\.\d+)?) seconds/i, 'r113_persona_samu_reedwind', 6);
        const edges = Math.min(cap, moves * dur);
        say(m, 'Reed Wind, ' + +edges.toFixed(1) + ' Edges', per * edges, 'AttackSpeed', ['Attack']);
      }
    }






    {
      const fMain = modsOf(mods, 'FocusMain98').filter(m => m.stat === 'FocusMain98'), fOther = modsOf(mods, 'FocusOther98').filter(m => m.stat === 'FocusOther98');
      if (fMain.length || fOther.length) {




        const pinOk = ch.mainSkill && (ch.sockets || []).some(s => lc(s.skill || '') === lc(ch.mainSkill));
        const mainId = o.mainSkill || (pinOk ? ch.mainSkill : '') || '';
        const isMain = !mainId || lc(mainId) === lc(skillId);
        const pick = isMain ? fMain : fOther;
        const v = pick.reduce((s, m) => s + (m.v || 0), 0);
        if (v) {
          for (const m of pick) use(m, 'Focus');
          for (const m of isMain ? fOther : fMain) use(m, 'Focus: counts on ' + (isMain ? 'your other skills' : 'your main skill') + ', not this one'); // read, not a gap (3 Dec 2026, tools/coverage.js)
          mods.push({ stat: 'Damage', mode: 'More', tags: [], v: isMain ? v : -v, v2: 0, local: false, src: 'Keystone · Focus (' + (isMain ? 'main skill' : 'not your main skill') + ')', key: 'keystone:focus' });
          res.notes.push('Focus: ' + (isMain ? 'this is your main skill' + (mainId ? '' : ' (no main skill set, so the one you sim counts)') + ', ' + v + '% more damage.' : 'your main skill is ' + ((GD.skills[lc(mainId)] || {}).Name || mainId) + ', so this skill deals ' + v + '% less.'));
        }
      }
    }


    let dexEngine = null; // patch 86: Thousand Feathers' line joins the damage engine (see below)
    const cls = GD.classes[lc(ch.classId)] || {};
    const attr = attrsFrom(GD, ch, mods, use);






    {
      const sumOf = st => { let v = 0; for (const m of mods) if (m.stat === st && m.mode === 'Flat' && !m.local && condsOk(ctx, splitTags(m.tags).conds)) { v += m.v; use(m); } return v; };




      const dexFits = isAttack && (is085(GD) ? ctx.tags.has('projectile') || sk.Delivery === 'Rain' || ctx.tags.has('rain') : ctx.tags.has('bow'));
      const dexMore = dexFits ? sumOf('DexAttackMore') : 0;



      if (dexMore && is086(GD)) dexEngine = { v: dexMore * (attr.Dex || 0) / 10, types: [], src: dexMore + '% more Attack damage per 10 Dexterity (' + (attr.Dex || 0) + ' Dex)' };
      else if (dexMore) mods.push({ stat: 'Damage', mode: 'More', tags: ['Attack'], v: dexMore * (attr.Dex || 0) / 10, v2: 0, local: false, src: dexMore + '% more Attack damage per 10 Dexterity (' + (attr.Dex || 0) + ' Dex)', key: 'dexmore' });



      const ramp = sk.Channel ? sumOf('ChannelRamp') : 0;
      res.channelRamp = ramp;
      if (ramp && !o._sheetPass) mods.push({ stat: 'Damage', mode: 'More', tags: [], v: ramp, v2: 0, local: false, src: 'Channel ramp (full after the first second)', key: 'channelramp' });
      const orbMove = o.moving && ctx.tags.has('orbit') ? sumOf('OrbitMovingDamage') : 0;
      if (orbMove) mods.push({ stat: 'Damage', mode: 'More', tags: [], v: orbMove, v2: 0, local: false, src: 'Orbit damage while you move', key: 'orbitmove' });
    }
    res.attr = attr;
    const per10 = (a, k) => attr[a] / 10 * (H[k] || 0); // not rounded down (Shrimpbow tooltips: 107 Dex = +10.7% attack speed, 52 Int = 4.21 s bleed)




    const dexSpeed = () => (apiBuildAtLeast(GD, 94, '2026-11-27T12') || (attr.Dex >= (attr.Str || 0) && attr.Dex >= (attr.Int || 0)) ? per10('Dex', 'DexAttackSpeedPer10') : 0);




    const mountainAll = is056(GD);




    const engine0565 = is0565(GD);
    let engineU = 0; // the untyped engine sum, for the patch 86 feeder lines worked out after the ailments
    const engine = [];
    if (dexEngine) { if (engine0565) engine.push(dexEngine); else mods.push({ stat: 'Damage', mode: 'More', tags: ['Attack'], v: dexEngine.v, v2: 0, local: false, src: dexEngine.src, key: 'dexmore' }); }
    for (const m of modsOf(mods, 'StrMeleeMore').filter(m => m.stat === 'StrMeleeMore' && m.mode === 'Flat')) {
      if (!isAttack || (!mountainAll && !ctx.tags.has('melee'))) continue;
      use(m, 'more per 10 Strength');
      let strSteps;
      if (engine0565) {

        const nt = /up to (\d+) Strength, and ([\d.]+)% more for every 10 above/i.exec(((GD.nodes || {}).r59_mountain_k3 || {}).Text || '');
        const cap = is0568(GD) ? Infinity : nt ? +nt[1] : 300, past = nt ? +nt[2] : 0.5; // 0.56.8: no strength knee
        strSteps = Math.min(attr.Str, cap) / 10 + Math.max(0, attr.Str - cap) / 10 * (past / m.v);
      } else {

        strSteps = is0564(GD) ? Math.min(attr.Str, 500) / 10 + Math.max(0, attr.Str - 500) / 10 * (0.75 / m.v) : attr.Str / 10;
      }
      const line = { stat: 'Damage', mode: 'More', tags: ['Physical', mountainAll ? 'Attack' : 'Melee'], v: m.v * strSteps, v2: 0, local: false, src: m.src + ' (' + attr.Str + ' Str)', key: m.key };
      if (engine0565) engine.push({ v: line.v, types: ['Physical'], src: line.src }); else mods.push(line);
    }





    const DEF_ENGINE = { ArmourMore: ['Armour', 12000], EvasionMore: ['Evasion', 12000], EnergyShieldMore: ['EnergyShield', 6000], LifeMore: ['Life', 5000], BlockMore: ['Block', 0] };
    if (engine0565) {
      const tot = {}, get = s => tot[s] != null ? tot[s] : (tot[s] = defenceTotal(GD, ch, mods, attr, s));
      const label = { Armour: 'armour', Evasion: 'evasion', EnergyShield: 'energy shield', Life: 'life', Block: '% block' };




      const best = new Map();
      for (const m of mods.filter(m => DEF_ENGINE[m.stat] && (m.mode === 'Flat' || m.mode === 'Highest') && !m.local)) {
        if (!applies(ctx, m)) continue;
        const [s, knee] = DEF_ENGINE[m.stat], t = get(s);
        if (m.mode === 'Highest') {
          const units = (is0568(GD) ? t : Math.min(t, knee) + Math.max(0, t - knee) / 4) / 1000;
          const row = { def: true, armour: s === 'Armour', v: m.v * units, types: splitTags(m.tags).types, src: m.src + ' (' + Math.round(t).toLocaleString('en-US') + ' ' + label[s] + ', estimated, your best defence)' };
          const k = (m.src || '') + '|' + (m.key || ''), was = best.get(k), why = 'more per 1,000 ' + label[s];
          if (!was || row.v > was.row.v) { if (was) use(was.m, 'not your best defence'); best.set(k, { m, row, why }); } else use(m, 'not your best defence');
          continue;
        }
        if (s === 'Evasion' && noEvasion(mods) && !res.notes.some(n => n.startsWith('Glass Cannon:'))) res.notes.push('Glass Cannon: your Evasion is 0, so lines that pay more damage per 1,000 Evasion give nothing (game panel and log, 12 Nov 2026).');
        const units = s === 'Block' ? t : (is0568(GD) ? t : Math.min(t, knee) + Math.max(0, t - knee) / 4) / 1000; // 0.56.8: no knee
        use(m, s === 'Block' ? 'more per 1% block' : 'more per 1,000 ' + label[s]);
        engine.push({ def: true, armour: s === 'Armour', v: m.v * units, types: splitTags(m.tags).types, src: m.src + ' (' + Math.round(t).toLocaleString('en-US') + (s === 'Block' ? '' : ' ') + label[s] + ', estimated)' });
      }
      for (const { m, row, why } of best.values()) { use(m, why); engine.push(row); }




      if (engine.some(r => / armour, estimated/.test(r.src || ''))) {
        const bar = (ch.hotbar || []).map(lc);
        const iceG = bar.some(id => { const k = GD.skills[id]; const a = k && k.Minion && (k.Minion.GolemAuras || {}).Default; return is088(GD) && a && [a.Stat, a.Stat2, a.Stat3].includes('ArmourPct'); });
        const guard = (ch.sockets || []).some(s => bar.includes(lc(s.skill)) && (s.supports || []).some(id => lc(id) === 'bone_guard'));
        if (iceG || guard) res.notes.push('Armour engine: counts your sheet armour. ' + [guard && 'Bone Guard', iceG && (guard ? 'the' : 'The') + ' Ice Golem\'s blessing'].filter(Boolean).join(' and ') + (guard && iceG ? ' raise' : ' raises') + ' only the armour used against hits, which the engine does not read (game log).');
      }


      for (const m of pickMods(mods, 'BlockToDamage', 'Flat')) if (applies(ctx, m) && ctx.tags.has('shield')) {
        const b = get('Block'); use(m, 'more per 1% block');
        mods.push({ stat: 'Damage', mode: 'More', tags: [], v: m.v * b, v2: 0, local: false, src: m.src + ' (' + Math.round(b) + '% block, estimated)', key: m.key });
      }







      for (const m of pickMods(mods, 'ManaMore', 'Flat')) {
        const mana = heroMaxMana(H, ch, mods, attr);
        use(m, 'more per 100 mana');
        engine.push({ v: m.v * mana / 100, types: splitTags(m.tags).types, src: m.src + ' (~' + Math.round(mana) + ' mana, estimated)' });
      }








      const speedSrc = new Set();
      for (const speedLine of pickMods(mods, 'SpeedMore', 'Flat')) {
        if (!applies(ctx, speedLine)) continue;
        if (speedSrc.has(speedLine.src)) { use(speedLine, 'counted once'); continue; }
        speedSrc.add(speedLine.src);
        const atkCtx = Object.assign({}, ctx, { tags: new Set([...ctx.tags, 'attack']), isAttack: true });
        let asInc = dexSpeed();
        for (const m of pickMods(mods, 'AttackSpeed', 'Inc')) if (applies(atkCtx, m)) asInc += m.v;
        use(speedLine, 'more per 10% attack speed');
        engine.push({ v: speedLine.v * Math.max(0, asInc) / 10, types: [], src: speedLine.src + ' (' + Math.round(asInc) + '% increased Attack Speed)' });
      }




      for (const m of pickMods(mods, 'CastSpeedMore', 'Flat')) if (isSpell && applies(ctx, m)) {
        let csInc = 0; for (const c of pickMods(mods, 'CastSpeed', 'Inc')) if (applies(ctx, c)) csInc += c.v;
        use(m, 'more per 10% cast speed');
        engine.push({ v: m.v * Math.max(0, csInc) / 10, types: [], src: m.src + ' (' + Math.round(csInc) + '% increased Cast Speed)' });
      }
      const totemish = !!sk.Totem || supportList.some(s => ['totem_support', 'arrow_totem'].includes(lc(s)));
      const totemsStanding = () => {
        const b104 = totemBase104(GD, (sk.Totem && sk.Totem.Kind === 'Ballista') || (!sk.Totem && supportList.some(s => lc(s) === 'arrow_totem')) ? 'bow' : !sk.Totem && supportList.some(s => lc(s) === 'totem_support') ? 'spell' : '');
        let n = o.totemCount > 0 ? Math.floor(o.totemCount) : Math.max(b104, sk.Totem ? (sk.Totem.Max || 1) : 1);
        if (!(o.totemCount > 0)) for (const t of pickMods(mods, 'TotemCount', 'Flat')) if (applies(ctx, t)) n += t.v;



        const bowEng = (sk.Totem && sk.Totem.Kind === 'Ballista') || (!sk.Totem && supportList.some(s => lc(s) === 'arrow_totem'));
        return Math.max(1, Math.min(n, (bowEng ? ruleNum(GD, 'r80.CAPS.Ballistas', 7) : ruleNum(GD, 'r80.CAPS.Totems', 10)) + siegeLift(GD, mods)));
      };
      for (const m of pickMods(mods, 'TotemCountMore', 'Flat')) if (totemish) {
        const n = totemsStanding();
        use(m, 'more per totem');
        engine.push({ v: m.v * n, types: [], src: m.src + ' (' + n + ' totems or ballistas)' });
      }



      for (const m of pickMods(mods, 'TotemCountInc29', 'Flat')) if (totemish) {
        const n = totemsStanding();
        use(m, 'increased per totem');
        mods.push({ stat: 'Damage', mode: 'Inc', tags: [], v: m.v * n, v2: 0, local: false, src: m.src + ' (' + n + ' totems or ballistas)', key: m.key });
      }





      for (const m of modsOf(mods, 'ItemOath114')) if (m.stat === 'ItemOath114' && !o._sheetPass) {
        const tg = m.tags || [];
        if (tg.includes('Moving') && !o.moving) { use(m, 'item Oath: you fight standing, so it is broken'); continue; }
        if (tg.includes('Still') && o.moving) { use(m, 'item Oath: you fight moving, so it is broken'); continue; }
        use(m, 'item Oath, counted held');
        engine.push({ v: m.v, types: [], src: m.src + ' (item Oath counted held at its ' + m.v + '%)' });
      }




      const statAdds = [];




      for (const [stat, el] of [['ManaAsAddedLightning113', 'Lightning'], ['ManaAsAddedCold114', 'Cold'], ['ManaAsAddedFire114', 'Fire']])
        for (const m of pickMods(mods, stat, 'Flat')) { const v = m.v / 100 * heroMaxMana(H, ch, mods, attr); use(m, 'added ' + el); statAdds.push({ stat: 'AddedDamage', mode: 'Flat', tags: [el, 'Spell'], v, v2: v, local: false, noGrow: true, src: m.src + ' (~' + Math.round(v) + ' from max mana)', key: m.key }); }
      for (const m of pickMods(mods, 'ArmourAsAddedHolyPermille113', 'Flat')) { const v = m.v / 1000 * defenceTotal(GD, ch, mods, attr, 'Armour'); use(m, 'added Physical'); statAdds.push({ stat: 'AddedDamage', mode: 'Flat', tags: ['Physical', 'Holy', 'Spell'], v, v2: v, local: false, src: m.src + ' (~' + Math.round(v) + ' from armour)', key: m.key }); }
      if (statAdds.length) { mods.push(...statAdds); MOD_IX.delete(mods); }
      const shown = Object.keys(tot).map(s => '~' + Math.round(tot[s]).toLocaleString('en-US') + (s === 'Block' ? '' : ' ') + label[s]);
      if (shown.length) res.notes.push('Defence engine: ' + shown.join(', ') + ' (estimated from your gear, tree and attributes; past 12,000 Armour/Evasion, 6,000 Energy Shield, 5,000 Life each 1,000 counts a quarter, patch 0.56.5).');
    }




    const armourMods = modsOf(mods, 'ArmourMore').filter(m => m.stat === 'ArmourMore' && m.mode === 'Flat');
    if (!engine0565 && armourMods.length && isAttack && ctx.tags.has('slam')) {
      let flat = mods.filter(m => !m.local && m.stat === 'Armour' && m.mode === 'Flat').reduce((x, m) => x + m.v, 0);
      for (const it of ch.items) {
        const b = GD.bases[lc(it.base)]; if (!b || !b.Armour) continue;
        const key = 'item:' + it.slot, loc = mods.filter(m => m.local && m.key === key);
        const lf = loc.filter(m => m.stat === 'Armour' && m.mode === 'Flat').reduce((x, m) => x + m.v, 0);
        const li = loc.filter(m => m.mode === 'Inc' && (m.stat === 'Armour' || m.stat === 'Defences')).reduce((x, m) => x + m.v, 0);
        flat += (b.Armour + lf) * (1 + li / 100);
      }
      const gi = mods.filter(m => !m.local && m.mode === 'Inc' && (m.stat === 'Armour' || m.stat === 'Defences')).reduce((x, m) => x + m.v, 0) + (H.StrArmourPctPer10 || 0) * attr.Str / 10;
      const armourTotal = flat * (1 + gi / 100);
      for (const m of armourMods) {
        use(m, 'more per 1,000 armour');
        const k = is0564(GD) ? Math.min(armourTotal, 20000) / 1000 + Math.max(0, armourTotal - 20000) / 1000 * 3 / m.v : armourTotal / 1000;
        mods.push({ stat: 'Damage', mode: 'More', tags: [], v: m.v * k, v2: 0, local: false, src: m.src + ' (' + Math.round(armourTotal).toLocaleString('en-US') + ' armour, estimated)', key: m.key });
      }
      res.notes.push('Hammer of Judgement: ~' + Math.round(armourTotal).toLocaleString('en-US') + ' armour (estimated from your gear and Strength).' + (is0564(GD) ? ' 8% per 1,000 up to 20,000, 3% above (patch 0.56.4).' : ''));
    }



    let ruthK = 1;
    if (!o._sheetPass) for (const m of modsOf(mods, 'RuthlessBlow').filter(m => m.stat === 'RuthlessBlow' && m.mode === 'Flat')) {
      ruthK *= 1 + m.v / 300;
      use(m, 'averaged over 3 blows');
      mods.push({ stat: 'Damage', mode: 'More', tags: ['Physical'], v: m.v / 3, v2: 0, local: false, src: m.src + ' (every 3rd blow, averaged)', key: m.key });
    }






    if (lc(skillId) === 'cyclone' && apiBuildAtLeast(GD, 114, '2026-12-14T03'))
      mods.push({ stat: 'Damage', mode: 'More', tags: ['Physical'], v: 15, v2: 0, local: false, src: 'Cyclone · 15% more Physical (Patch 114)', key: 'cyclonephys114' });


    let own = o.gemLevel || ch.gemLevels[skillId];
    if (!own) { const t = G.CharLevelForGemLevel || []; own = 1; for (let i = 0; i < t.length; i++) if (ch.level >= t[i]) own = i + 1; }

    const play = gemPlayLevel(GD, sk, ch, attr, own);
    if (play && play.level < own) {
      res.notes.push(play.waits ? sk.Name + ' is another class\'s skill: it plays at gem level 1, not ' + own + ', until you have ' + play.need + ' ' + play.attr + ' (you have ' + play.have + '; it asks ' + Math.round(play.share * 100) + '% of your level\'s attribute curve).'
        : sk.Name + ' plays at gem level ' + play.level + ', not ' + own + ': level ' + (play.level + 1) + ' needs ' + play.need + ' ' + play.attr + ' (you have ' + play.have + ')' + (play.offClass ? '. A skill of another class asks more.' : '.'));
      res.gemPlay = { level: play.level, own, attr: play.attr, need: play.need, have: play.have, offClass: play.offClass, waits: !!play.waits, held: !!play.held };
      own = play.level;
    }
    let bonus = 0, halves = 0; // halves: halved rune levels, added up and rounded once (see halfLevels, 9 Dec 2026)
    for (const m of mods) if (m.stat === 'SkillLevel' && m.mode === 'Flat') {
      const { types, conds } = splitTags(m.tags);



      const weaponGem = sk.Kind === 'Weapon' || sk.Kind === 'Basic';
      if (condsOk(ctx, weaponGem ? conds.filter(c => lc(c) !== 'gem') : conds) && types.every(t => ctx.tags.has(lc(t)))) { if (m.halfLevel) halves += m.v; else bonus += Math.ceil(m.v - 0.5); use(m); }
    }
    bonus = Math.floor(bonus) + Math.floor(halves + 0.5 + 1e-9);
    const L = own + bonus;

    const linkOwn = res.gemPlay && res.gemPlay.held ? res.gemPlay.own : own;
    res.gem = { own, bonus, total: L };

    if (o._gemOnly) return res;





    if (is079(GD) && (sk.Kind === 'Gem' || (sk.Kind === 'Weapon' && ctx.tags.has('gem'))) && !o.noLinkRule && lc(sk.Id || skillId) !== 'pyre_of_faith') {
      const from = ruleNum(GD, 'r103.MAIN-SKILL.fLinkFrom103', 9);




      const w = from === 9 ? linkRamp(linkOwn) : clamp((linkOwn - from) / Math.max(1, 20 - from), 0, 1);



      const open = Math.min(6, (G.SocketsAtLevel || [1, 2, 5, 12, 15, 20]).filter(l => linkOwn >= l).length);




      let links = res.supports.filter(s => s.ok && (s.granted || !(o.off && o.off.has(s.key)))).length;
      if (!res.supports.some(s => lc(s.id) === 'tether') && modsOf(mods, 'GrantSupport').some(m => m.stat === 'GrantSupport' && (m.tags || []).some(t => lc(t) === 'tether') && (m.tags || []).every(t => lc(t) === 'tether' || ctx.tags.has(lc(t))))) links++;




      if (is084(GD) && o.coc !== false) {
        const hostSock = ch.sockets.find(x => lc(x.skill) !== lc(skillId) && x.conduit && lc(x.conduit) === lc(skillId) && x.supports.some(y => lc(String(y).replace('@granted', '')) === 'cast_on_crit'));
        if (hostSock) {
          const have = new Set(res.supports.map(x => lc(x.id)));
          let add = 0;
          for (const y of hostSock.supports) {
            const id = lc(String(y).replace('@granted', '')), sd = GD.supports[id];
            if (!sd || id === 'cast_on_crit' || have.has(id)) continue;
            const req = sd.RequiresAnyTag || [], ex = exTagsFor(sd, sk, GD);
            if ((!req.length || minionEngine(GD, sd, sk) || req.some(t => ctx.tags.has(lc(t)))) && !ex.some(t => ctx.tags.has(lc(t))) && !noFit(sd, sk, GD)) { add++; have.add(id); }
          }
          if (add) { links += add; res.notes.push('Links: ' + add + ' of the supports in ' + hostSock.skill.replace(/_/g, ' ') + ' fit ' + sk.Name + ' and count as links here (the game tooltip, build 84).'); }
        }
      }
      links = Math.min(open, links);
      const empty = Math.max(0, open - links);
      const f = 1 - w * empty / (1 + Math.max(1, open));
      res.links = { links, open, empty, ramp: w, factor: f };
      if (f < 1) {
        mods.push({ stat: isSummon(sk) ? 'MinionDamage' : 'Damage', mode: 'More', tags: [], v: (f - 1) * 100, v2: 0, local: false, src: 'Links (patch 79): ' + links + ' of ' + open + ' sockets filled', key: 'links' });
        res.notes.push('Links (patch 79): ' + links + ' of ' + open + ' open sockets hold a working support, so ' + sk.Name + ' deals x' + f.toFixed(2) + ' (each empty socket costs 1/' + (1 + open) + (w < 1 ? ', ' + Math.round(w * 100) + '% of that at own gem level ' + own + ': the rule ramps in from gem ' + from + ' to 20' : '') + '). The game log prints the same number.');
      }
    }
    if (isSummon(sk)) {




      const dShare = minionDefShare(GD), dEng = engine.map(e => Object.assign({}, e, { v: e.v * dShare, half: !e.def }));






      if (ctx.isSpell || ctx.tags.has('spell')) for (const m of pickMods(mods, 'IntSpellMore', 'Flat')) if (applies(ctx, m))
        dEng.push({ intEng: true, half: true, v: m.v * attr.Int / 10 * dShare, types: [], src: m.src + ' (' + attr.Int + ' Int, half for minions)' });

      for (const m of mods) if ((m.key === 'charge:bloodlust' || m.key === 'fortify') && m.stat === 'Damage' && m.mode === 'More' && applies(ctx, m))
        dEng.push({ half: true, v: m.v * dShare, types: splitTags(m.tags).types, src: m.src + ' (half for minions)' });



      {
        const gl = pickMods(mods, 'GolemLifeMore', 'Flat'), per = gl.reduce((t, m) => t + m.v, 0);
        if (per) {
          const golem = /^summon_.*golem$/.test(lc(sk.Id)), life = heroMaxLife(GD, ch, mods, attr), share = golem ? 1 : 0.35;
          gl.forEach(m => use(m, 'minion more damage per 100 life'));
          const v = per * life / 100 * share, src = gl[0].src + ' (' + Math.round(life).toLocaleString('en-US') + ' life' + (golem ? '' : ', 35% for minions other than the golem') + ')';
          mods.push({ stat: 'Damage', mode: 'More', tags: [], v, v2: 0, local: false, src, key: 'engine' }); // key 'engine': the minion sheet takes it; its own multiplier
          res.notes.push(src.replace(/^[^·]*·s*/, '') + ' = ' + v.toFixed(1) + '% more, its own multiplier (game tooltips 25 Nov 2026' + (golem ? '' : '; the 35% for other minions is from its text') + ').');
        }
      }
      if (dEng.length) {
        const U = sum(dEng.filter(e => !e.types.length).map(e => e.v)), byType = {};
        for (const e of dEng) for (const t of e.types) byType[t] = (byType[t] || 0) + e.v;
        if (U) mods.push({ stat: 'Damage', mode: 'More', tags: [], v: U, v2: 0, local: false, src: 'Damage engine (added together, half for minions)', key: 'engine' });
        for (const [t, S] of Object.entries(byType)) mods.push({ stat: 'Damage', mode: 'More', tags: [t], v: ((1 + (U + S) / 100) / (1 + U / 100) - 1) * 100, v2: 0, local: false, src: 'Damage engine, ' + t + ' only', key: 'engine' });
        res.notes.push('Damage engine on minions: ' + dEng.map(e => e.src.replace(/^[^·]*·\s*/, '') + ' +' + e.v.toFixed(1) + '%').join(', ') + (dEng.some(e => e.def) ? ' (defence lines: game panel and log, 11 Nov 2026' + (dShare < 1 ? '; half for minions from patch 78, proven by game tooltips 25 Nov 2026' : '') + ')' : '') + (dEng.some(e => e.intEng) ? ' (Boundless Mind: half for minions, game tooltips 25 Nov 2026)' : '') + (dEng.some(e => e.half && !e.intEng) ? ' (other engine lines: half for minions by the same rule, not checked in game)' : '') + '.');
      }
      const r = minionSheet(GD, ch, sk, res, mods, use, attr, L, o);

      if (r && r.minion && r.minion.dismissed) {
        for (const k of Object.keys(r)) if (/Dps$/.test(k) && typeof r[k] === 'number') r[k] = 0;
        r.notes = r.notes.filter(n => /^Legion of One: you set /.test(n));
      }
      return r;
    }
    if (sk.Minion) res.notes.push(sk.Name + ': enemies it kills rise as minions that fight for you; they are not counted here (only this skill\'s own hits).');





    const effAt = (baseEff) => rampEff(GD, sk, baseEff, o._lateOwn ? own : L, earlyOwn(GD) ? own : undefined);

    const curveA = curveAnchor(GD, sk);
    if (curveA) res.notes.push(sk.Name + ': its own gem levels follow the game\'s shared growth curve (Patch 119), set at gem level ' + curveA + '.');
    else { const k2 = late2K(GD, sk.Id, o._lateOwn ? own : L); if (k2 !== 1) res.notes.push(sk.Name + ': x' + k2.toFixed(3) + ' late gem-level damage (patch 83, at gem level ' + (o._lateOwn ? own : L) + ').'); }

    const parts = {}; DT.forEach(d => parts[d] = [0, 0]);
    const addPart = (d, a, b) => { parts[d][0] += a; parts[d][1] += b; };
    let weapon = null, spellGrowth = 1, lawGrowth = 1, attackMult = 1; // lawGrowth: what flat adds on a spell grow by (the old law for a gem the Patch 119 curve moved)
    if (isAttack) {




      let lifeBase = 0;
      if (sk.LifeAsBase) {
        res.heroLife = heroMaxLife(GD, ch, mods, attr);
        lifeBase = res.heroLife * sk.LifeAsBase / 100;
        res.notes.push(sk.Name + ': ' + sk.LifeAsBase + '% of your ~' + Math.round(res.heroLife) + ' maximum life (+' + lifeBase.toFixed(1) + ') joins the weapon\'s base physical damage. Max life here counts level, Strength and life lines on gear and the tree (checked against the game log); temporary life buffs are not counted.');




        if (apiBuildAtLeast(GD, 96, '2026-11-28') && ctx.gear.has('unarmed')) {
          let fb = 0;
          for (const m of mods) if (m.stat === 'Damage' && m.mode === 'More' && /facebreaker/i.test(m.src || '') && (m.tags || []).some(t => lc(t) === 'unarmed')) fb += m.v;
          if (fb > 0) { lifeBase /= 1 + fb / 100; res.notes.push(sk.Name + ': ' + gameName(GD, 'uniques', 'facebreaker', 'Facebreaker') + '\'s ' + fb + '% more does not raise the life share (patch 96).'); }
        }
      }
      weapon = weaponStats(GD, mainItem, mainBase, mods, use, lifeBase, ch.level);





      const offKinds = apiBuildAtLeast(GD, 117) && (sk.WeaponKinds || []).length ? sk.WeaponKinds.map(lc).flatMap(k => k === 'twohandsword' ? [k, 'greatsword'] : [k]) : null;
      const offMiss = !!(offKinds && offBase && offBase.Class && !offKinds.includes(lc(offBase.Class)));
      if (offItem && offBase && offBase.DamageMin && ctx.gear.has('dualwielding') && !offMiss && (!ctx.gear.has('bothhands') || lc(sk.Id) === 'thousand_cuts')) {
        const ow = weaponStats(GD, offItem, offBase, mods, use, lifeBase, ch.level), mw = weapon, dm = {};
        for (const d of DT) dm[d] = [(mw.dmg[d][0] + ow.dmg[d][0]) / 2, (mw.dmg[d][1] + ow.dmg[d][1]) / 2];
        weapon = Object.assign({}, mw, { name: mw.name + ' / ' + ow.name, dmg: dm, aps: (mw.aps + ow.aps) / 2, crit: (mw.crit + ow.crit) / 2, dual: { main: mw, off: ow } });
        res.notes.push('Dual wielding: your swings alternate between ' + mw.name + ' and ' + ow.name + ', so the hit is the mean of the two weapons (game log and Copy stats, 27 Nov 2026).');
      }
      const [fullB, fadedB] = bonusSplit(bonus);
      const levelFactor = flatBonus(GD) && G.BonusLevelAttackMore > 0 ? (1 + (G.AttackEffectivenessPerLevel || 0) * (own - 1)) * Math.pow(G.BonusLevelAttackMore, bonus) // game data 102: flat, see flatBonus
        : (1 + (G.AttackEffectivenessPerLevel || 0) * (own - 1)) * (G.BonusLevelAttackMore > 0 ? Math.pow(G.BonusLevelAttackMore, fullB) : 1 + (G.AttackEffectivenessPerLevel || 0) * fullB) * Math.pow(attackFade(GD, G), fadedB);
      const lvF = levelFactor * curveOwn(GD, sk, 'Attack', own); // G117 and Patch 119: as for spells
      attackMult = effAt(sk.Effectiveness != null ? sk.Effectiveness : 1) * lvF;
      for (const d of DT) addPart(d, weapon.dmg[d][0] * attackMult, weapon.dmg[d][1] * attackMult);
      res.base = { kind: 'attack', weapon, effectiveness: attackMult, levelFactor: lvF };
    } else {



      spellGrowth = spellLevelGrowth(G.DamageGrowth || (1 + (sk.SpellGrowth || 0)), own, bonus, spellFade(GD), flatBonus(GD));
      lawGrowth = spellGrowth;
      spellGrowth *= curveOwn(GD, sk, 'Spell', own); // G117 and Patch 119: the curve for the own levels, the bonus law above them
      if (isG117(GD, sk)) lawGrowth = spellGrowth;
      const eff = spellEff(GD, sk, o._lateOwn ? own : L, earlyOwn(GD) ? own : undefined); // effAt(1) until 16 Dec 2026
      const d = DT.includes(sk.DamageType) ? sk.DamageType : 'Physical';




      let spellLife = 0, gemK = 1, lifeK = 1;
      if (sk.LifeAsBase) {
        res.heroLife = heroMaxLife(GD, ch, mods, attr);
        spellLife = res.heroLife * sk.LifeAsBase / 100;
        ({ gemK, lifeK } = lifeBaseK(GD, Object.assign({ Id: skillId }, sk), o._lateOwn || sw119(GD, 'bOneCurve119') ? own : L, o._lateOwn ? own : L)); // the gem's own level from 119: hover 21 Dec 2026 and the log lines at lifeBaseK
        const lifeEff = spellLife * lifeK / gemK, share = lifeEff / ((sk.SpellMin + sk.SpellMax) / 2 + lifeEff);
        res.notes.push(sk.Name + ': ' + sk.LifeAsBase + '% of your ~' + Math.round(res.heroLife) + ' maximum life (+' + spellLife.toFixed(1) + ') joins the spell\'s base damage' + (lifeK !== 1 || gemK !== 1 ? ': ' + Math.round(share * 100) + '% of the base after the gem\'s own part' + (gemK !== 1 ? ' (x' + +gemK.toFixed(2) + ')' : '') + ' and the life part' + (lifeK !== 1 ? ' (x' + +lifeK.toFixed(3) + ')' : '') + ' are scaled (game log PyreLife1D and Copy stats, 2 Dec 2026)' : ' (checked against the in-game tooltip and Copy stats)') + '.');
      }
      addPart(d, (sk.SpellMin * gemK + spellLife * lifeK) * spellGrowth * eff, (sk.SpellMax * gemK + spellLife * lifeK) * spellGrowth * eff);
      res.base = { kind: 'spell', min: sk.SpellMin, max: sk.SpellMax, growth: spellGrowth, effectiveness: eff };



      if (mainBase && (lc(mainBase.Class) === 'staff' || lc(mainBase.Class) === 'wand')) {




        let ci = 0;
        if (mainItem) for (const m of mods) if (m.local && m.key === 'item:' + mainItem.slot && m.stat === 'CritChance' && m.mode === 'Inc') { ci += m.v; use(m, 'local'); }
        weapon = { crit: (mainBase.Crit || 0) * (1 + ci / 100), spellCrit: true };
      }
    }



    const gemGrowth = isAttack && is079(GD) ? spellLevelGrowth(G.DamageGrowth || 1.19, own, 0, BONUS_FADE_ADDED) : spellLevelGrowth(G.DamageGrowth || 1.19, own, bonus, BONUS_FADE_ADDED);

    const addEff = isAttack || apiBuildAtLeast(GD, 101, '2026-12-02') ? addedEffOf(GD, skillId) : 1;
    if (addEff !== 1) res.notes.push(sk.Name + ': flat "Adds ..." lines on gear and the tree count x' + addEff + ' (the game\'s Damage Effectiveness for this skill, its tooltip on build 101).');



    const flatSpellPow = !isAttack && !sk.Minion && !isG117(GD, sk) && apiBuildAtLeast(GD, 115, '2026-12-15T15') ? ruleNum(GD, 'd14.W14META6.fFlatSpellGrowth14', 0.6) : 0;




    const flatSpellK = flatSpellPow > 0 && lawGrowth > 1 ? Math.pow(lawGrowth, flatSpellPow) : 1;
    if (flatSpellK > 1 && pickMods(mods, 'AddedDamage', 'Flat').some(m => !splitTags(m.tags).gemScaled)) res.notes.push(sk.Name + ': flat added damage from gear, the tree and heralds grows with the gem on spells from Patch 115: x' + flatSpellK.toFixed(2) + ' (gem growth x' + lawGrowth.toFixed(2) + ' to the power ' + flatSpellPow + ', game launch log).');
    for (const m of pickMods(mods, 'AddedDamage', 'Flat')) {
      const { types, conds, gemScaled } = splitTags(m.tags);






      const condsA = spellDamageAttack && conds.some(c => lc(c) === 'spell') ? conds.filter(c => lc(c) !== 'spell') : conds;
      if (!condsOk(ctx, condsA) || !types.length) continue;




      const supK = gemScaled && apiBuildAtLeast(GD, 101, '2026-12-02') ? addedEffOf(GD, skillId) : 1;
      const k = isAttack ? attackMult * (gemScaled ? gemGrowth * supK : addEff) : (gemScaled ? lawGrowth * supK : addEff * (m.noGrow ? 1 : flatSpellK));
      addPart(types[0], m.v * k, m.v2 * k); use(m, 'adds ' + types[0]);
    }
    res.baseParts = clone(parts);






    let pieces = DT.filter(d => parts[d][1] > 0).map(d => ({ type: d, scales: new Set([d]), min: parts[d][0], max: parts[d][1] }));
    const convTrace = []; // display only: what moved where ({ from, to, pct of that type's damage at that step, src })





    let ownRule = null;
    if (isAttack && sk.DamageType && sk.DamageType !== 'Physical' && DT.includes(sk.DamageType)) {





      const share = sk.ConvertShare != null ? (sk.ConvertShare > 1 ? sk.ConvertShare / 100 : sk.ConvertShare) : (apiBuildAtLeast(GD, 117, '2026-12-16T19') ? 0 : 1);
      if (share > 0) ownRule = { to: sk.DamageType, pct: share * 100, from: () => 1, src: sk.Name + ' (skill)', own: true };




      if (ownRule && ELEMENTS.includes(sk.DamageType) && apiBuildAtLeast(GD, 102, '2026-12-04T12') && mods.some(isNoElem)) {
        ownRule = null;
        res.notes.push('Brutality: ' + sk.Name + '\'s own ' + Math.round(share * 100) + '% ' + sk.DamageType + ' conversion stays Physical (game log, build 102).');
      }
    }



    const convRules = [];
    const noElemKeep = apiBuildAtLeast(GD, 103, '2026-12-05T12') && mods.some(isNoElem);
    for (const m of pickMods(mods, 'Convert', 'Flat')) {
      const tags = m.tags || [];
      const to = tags.find(t => DT.includes(t)); if (!to) continue;
      let rest = tags.filter(t => t !== to);
      const fromSupport = /^Support/.test(m.src);




      if (apiBuildAtLeast(GD, 99, '2026-11-30T15') && !fromSupport && !/^Passive/.test(m.src) && rest.includes('Physical') && sk.DamageType === 'Physical') rest = rest.filter(t => t !== 'Physical');
      if (!condsOk(ctx, rest)) continue;
      let from;








      const fromTree = /^Passive/.test(m.src);
      if (tags.length > 1) from = t => 1; // any skill condition, the Physical one too (also when patch 99 dropped it above)
      else if (fromSupport || fromTree) from = t => 1;




      else if (/ of (?:(?:Physical|Fire|Cold|Lightning)(?:, | and )?)+ ?damage Converted/i.test(m.text || '')) {
        const named = DT.filter(t => new RegExp('\\b' + t + '\\b', 'i').test(/ of (.*?)damage Converted/i.exec(m.text)[1]));
        from = t => (named.includes(t) ? 1 : 0);
      }
      else from = t => (t === 'Physical' ? 1 : 0);



      if (noElemKeep && ELEMENTS.includes(to)) { use(m, 'stays Physical (no elemental damage)'); continue; }
      convRules.push({ to, pct: m.v, from, src: m.src }); use(m, 'conversion');
    }
    if (ownRule) convRules.unshift(ownRule);

    const convPasses = ownRule ? [[ownRule], convRules.slice(1)] : [convRules];
    for (const passRules of convPasses) if (passRules.length) {
      const convRules = passRules;
      const out = [];
      for (const p of pieces) {
        const shares = convRules.map(r => {
          if (r.to === p.type) return 0;
          let f = r.from(p.type); if (f && p.type === 'Poison') f = Math.min(f, 0.5);
          return r.pct * f / 100;
        });




        const selfTot = convRules.reduce((a, r) => a + (!r.own && r.to === p.type ? r.pct * r.from(p.type) / 100 : 0), 0);
        const tot0 = shares.reduce((a, b) => a + b, 0);
        const tot = tot0 + selfTot > 1 ? tot0 + selfTot : tot0; // the own-type share only matters once the pool is over 100%
        const scale = tot > 1 ? 1 / tot : 1;
        const kept = tot0 + selfTot > 1 ? selfTot / tot : 1 - Math.min(1, tot0);
        if (tot0 > 0 && tot0 + selfTot > 1 && selfTot > 0 && res.notes) { const self = convRules.filter(r => !r.own && r.to === p.type && r.from(p.type) > 0).map(r => String(r.src || 'a line').replace(' · ', ' ')); const msg = 'Conversion: the lines on your ' + p.type + ' damage add up to ' + Math.round((tot0 + selfTot) * 100) + '%. ' + self.join(', ') + ' converts to ' + p.type + ' itself and still holds its share, so all are scaled down and ' + Math.round(kept * 100) + '% stays ' + p.type + ' (Copy stats, 29 Nov 2026).'; if (!res.notes.includes(msg)) res.notes.push(msg); }
        if (kept > 0) out.push({ type: p.type, scales: p.scales, min: p.min * kept, max: p.max * kept, own: p.own, orig: p.orig || p.type });
        const byTo = {};

        convRules.forEach((r, i) => { if (!(shares[i] > 0)) return; if (r.own) out.push({ type: r.to, scales: new Set([...p.scales, r.to]), min: p.min * shares[i] * scale, max: p.max * shares[i] * scale, own: true, orig: p.orig || p.type }); else byTo[r.to] = (byTo[r.to] || 0) + shares[i] * scale; });
        convRules.forEach((r, i) => { if (shares[i] > 0) convTrace.push({ from: p.type, to: r.to, pct: shares[i] * scale * 100, src: r.src }); });




        for (const [to, s] of Object.entries(byTo)) out.push({ type: to, scales: new Set([...p.scales, to]), min: p.min * s, max: p.max * s, conv: true, orig: p.orig || p.type });
      }
      pieces = out;
    }




    const extras = [];
    const extraRules = [];
    for (const m of pickMods(mods, 'DamageAsExtra', 'Flat')) {
      const { types, conds } = splitTags(m.tags);
      if (!condsOk(ctx, conds) || !types.length) continue;
      extraRules.push({ m, to: types[types.length - 1], from: types.length >= 2 ? types[0] : null });
      use(m, 'extra ' + types[types.length - 1]);
    }





    const gotExtra = new Map();
    const preConv = bSwitch(GD, 'r113.META.bAsExtraPre113', false);
    const addExtras = (rules, sources) => {
      for (const { m, to, from } of rules) {



        for (const p of sources) if (!from || (preConv && p.orig ? (p.orig === from || p.type === from) : (p.type === from || (p.scales.has(from) && from !== to && !p.own)))) {



          const seen = gotExtra.get(p) || new Map(), k = (m.src || '') + '>' + to, fromK = from || '*';
          if (m.src && seen.has(k) && seen.get(k) !== fromK) continue;
          seen.set(k, fromK); gotExtra.set(p, seen);
          extras.push({ type: to, scales: new Set([to]), min: p.min * m.v / 100, max: p.max * m.v / 100, from: p.type, root: p.root || p.orig || p.type });
          convTrace.push({ from: preConv && p.orig ? p.orig : p.type, to, pct: m.v, src: m.src, extra: true });
        }
      }
    };
    addExtras(extraRules.filter(r => r.to !== 'Fire'), pieces);




    const fireChain = !apiBuildAtLeast(GD, 96, '2026-11-28') && !pieces.some(p => p.conv);
    addExtras(extraRules.filter(r => r.to === 'Fire'), fireChain ? pieces.concat(extras.slice()) : pieces);




    ctx.carried = new Set(pieces.filter(p => p.max > 0).map(p => p.type));




    ctx.convMain = null;
    if (bSwitch(GD, 'r113.META.bConvTag113', false) && pieces.some(p => p.conv)) {
      const w = {}; for (const p of pieces.concat(extras)) w[p.type] = (w[p.type] || 0) + p.min + p.max;
      const main = Object.keys(w).sort((a, b) => w[b] - w[a])[0];
      if (main && main !== sk.DamageType) { ctx.convMain = main; ctx.carried = new Set([main]); }
    }
    pieces = pieces.concat(extras);
    const noElem = mods.filter(isNoElem);
    if (noElem.length) {






      const elemRoot = p => ELEMENTS.includes(p.type);
      const lost = pieces.filter(elemRoot);
      pieces = pieces.filter(p => !elemRoot(p));
      noElem.forEach(m => use(m, 'no elemental damage'));
      if (lost.length) res.notes.push('Brutality: this skill deals no elemental damage, so its ' + [...new Set(lost.map(p => ELEMENTS.includes(p.type) ? p.type : p.root || p.orig))].filter(t => ELEMENTS.includes(t)).join(', ') + ' part is lost (added, converted or extra). Supports that only add elemental damage do nothing beside it (the game shows them "idle").');
    }
    DT.forEach(d => parts[d] = [0, 0]);
    for (const p of pieces) addPart(p.type, p.min, p.max);
    res.convertedParts = clone(parts);
    if (o.vsOnly) res.convTrace = convTrace; // a search sheet is never shown: the trace stays as gathered, copies and all (speed only, 2 Dec 2026)
    else { const seen = new Set(); res.convTrace = convTrace.filter(t => { const k = [t.from, t.to, t.src, t.extra ? 1 : 0, t.pct.toFixed(6)].join('|'); if (seen.has(k)) return false; seen.add(k); return true; }); }
    DT.forEach(d => { if (parts[d][1] > 0) ctx.dealt.add(d); });


    const scaled = {}; const scaleInfo = {};
    const early = earlyDamage(cls, ch.level);
    const spellLike = ctx.isSpell || spellblade;






    const spellAttr = sk.Attribute === 'Str' && ctx.isSpell ? 'Str' : 'Int';
    const intSpell = spellLike ? per10(spellAttr, 'IntSpellDamagePer10') : 0;


    let intMore = 1;
    if (spellLike && !(sbIncOnly && !ctx.isSpell)) for (const m of pickMods(mods, 'IntSpellMore', 'Flat')) {
      use(m, 'more spell damage per Int');
      if (engine0565) engine.push({ v: m.v * attr.Int / 10, types: [], src: m.src + ' (' + attr.Int + ' Int)' });
      else intMore *= 1 + m.v * attr.Int / 10 / 100;
    }





    if (engine0565) {
      for (let i = mods.length - 1; i >= 0; i--) {
        const m = mods[i];
        if (m.key === 'charge:bloodlust' && m.stat === 'Damage' && m.mode === 'More') { engine.push({ v: m.v, types: splitTags(m.tags).types, src: m.src }); mods.splice(i, 1); MOD_IX.delete(mods); }



        else if (m.key === 'fortify' && m.stat === 'Damage' && m.mode === 'More') {
          if (applies(ctx, m)) { engine.push({ v: m.v, types: splitTags(m.tags).types, src: m.src }); use(m); }
          mods.splice(i, 1); MOD_IX.delete(mods);
        }
      }
      if (engine.length) {
        const U = sum(engine.filter(e => !e.types.length).map(e => e.v));
        engineU = U;
        const byType = {};
        for (const e of engine) for (const t of e.types) byType[t] = (byType[t] || 0) + e.v;




        if (U) mods.push({ stat: 'Damage', mode: 'More', tags: [], v: U, v2: 0, local: false, src: 'Damage engine (added together, patch 0.56.5)', key: 'engine' });
        for (const [t, S] of Object.entries(byType)) mods.push({ stat: 'Damage', mode: 'More', tags: [t], v: ((1 + (U + S) / 100) / (1 + U / 100) - 1) * 100, v2: 0, local: false, src: 'Damage engine, ' + t + ' only (added together, patch 0.56.5)', key: 'engine' });
        res.engine = engine.map(e => ({ v: e.v, types: e.types, src: e.src }));
        if (engine.length > 1) res.notes.push('Damage engine (patch 0.56.5): ' + engine.map(e => e.src.replace(/^[^·]*·\s*/, '') + ' +' + e.v.toFixed(1) + '%' + (e.types.length ? ' (' + e.types.join(', ') + ' only)' : '')).join(', ') + ' add together = ' + (U + Math.max(0, ...Object.values(byType), 0)).toFixed(1) + '% more, instead of multiplying.');
      }
    }






    let shieldInc = 0;




    if (is0563(GD) && (sk.Id === 'shield_throw' || sk.Id === 'shieldglare') && offBase && offBase.Class === 'Shield') {
      const loc = mods.filter(m => m.local && m.key === 'item:OffHand');
      let total = 0;
      for (const st of ['Armour', 'Evasion', 'EnergyShield']) {
        const flat = loc.filter(m => m.stat === st && m.mode === 'Flat').reduce((x, m) => x + m.v, 0);
        const incp = loc.filter(m => m.mode === 'Inc' && (m.stat === st || m.stat === 'Defences')).reduce((x, m) => x + m.v, 0);
        if (!offBase[st] && !flat) continue;
        total += ((offBase[st] || 0) * gradeMult(itemGrade(GD, offItem)) + flat) * (1 + (incp + armourQuality(offItem, offBase)) / 100);
      }




      shieldInc = total / (+((GD.scaling || {}).Hero || {}).ShieldSkillDefencePerPct || 5);
      res.notes.push(sk.Name + ': +' + Math.round(shieldInc) + '% increased damage from ' + Math.round(total) + ' armour, evasion and energy shield on your shield (patch 0.56.3).');
    }




    { const cb = classSkillMore(GD, ch, sk); if (cb) { mods.push({ stat: 'Damage', mode: 'More', tags: [], v: cb, v2: 0, local: false, src: classFold10(GD) ? 'Skill · ' + kitClassOf(lc(sk.Id || '')) + ' skill bonus (Patch 112, every class)' : 'Class · ' + ch.classId + ' signature skill (patch 100)', key: 'classsig' }); MOD_IX.delete(mods); } }
    let kneeHit = 0;

    const dmgLines = mode => pickMods(mods, 'Damage', mode).map(m => { const { types, conds } = splitTags(m.tags); return condsOk(ctx, conds) ? { m, types } : null; }).filter(Boolean);
    const dmgInc = dmgLines('Inc'), dmgMore = dmgLines('More');
    const critPool = [];
    const redMoreAdd = apiBuildAtLeast(GD, 98, '2026-11-30');



    const incFor = new Map(), moreFor = new Map(), incTypeFor = new Map();
    for (const p of pieces) {
      let inc = intSpell + shieldInc, more = intMore;
      const sKey = [...p.scales].join('|');
      let incL = incFor.get(sKey);
      if (!incL) { incFor.set(sKey, incL = dmgInc.filter(e => !e.types.length || e.types.some(t => p.scales.has(t)))); for (const e of incL) use(e.m); }
      for (const e of incL) inc += e.m.v;



      const redAdd = redMoreAdd ? {} : null;


      let hitOnlyK = 1;



      const moreKey = is121(GD) ? p.type : sKey;
      let moreL = moreFor.get(moreKey);
      if (!moreL) { moreFor.set(moreKey, moreL = dmgMore.filter(e => !e.types.length || (is121(GD) ? e.types.includes(p.type) : e.types.some(t => p.scales.has(t))))); for (const e of moreL) use(e.m); }
      const pools = {}; // StackPool1 (game data 102): notable more lines add into one more (see stackPoolOf); CrownSlot9: the crowns' into another
      for (const e of moreL) {
        if (e.m.stackPool) { const q = pools[e.m.stackPool] || (pools[e.m.stackPool] = [0, 0]); q[0] += e.m.v; if (e.m.hitOnly) q[1] += e.m.v; continue; }
        if (redAdd && e.m.uline) redAdd[e.m.uline] = (redAdd[e.m.uline] || 0) + e.m.v; else more *= 1 + e.m.v / 100; if (e.m.hitOnly) hitOnlyK *= 1 + e.m.v / 100;
      }
      for (const [pool, poolHit] of Object.values(pools)) if (pool) { more *= Math.max(0, 1 + pool / 100); if (poolHit) hitOnlyK *= Math.max(0, 1 + pool / 100) / Math.max(0.01, 1 + (pool - poolHit) / 100); }





      if (apiBuildAtLeast(GD, 124, '2026-12-22')) { let hs = 0; for (const e of moreL) if (e.m.hitOnly) hs += e.m.v; hitOnlyK = hs > 0 ? 1 + hs / 100 : 1; }
      if (redAdd) for (const v of Object.values(redAdd)) more *= 1 + v / 100;

      if (is0567(GD) && !is0568(GD) && more > 8) { kneeHit = Math.max(kneeHit, more); more = moreKnee(more); }
      more *= early * heroDamage(GD);
      if (p.scales.has('Physical') && ctx.tags.has('melee')) inc += per10('Str', 'StrMeleePhysPer10');






      let incC = intSpell + shieldInc;
      let incT = incTypeFor.get(p.type);
      if (!incT) incTypeFor.set(p.type, incT = dmgInc.filter(e => !e.types.length || e.types.includes(p.type)));
      for (const e of incT) incC += e.m.v;
      if (p.type === 'Physical' && ctx.tags.has('melee')) incC += per10('Str', 'StrMeleePhysPer10');
      const k = Math.max(0, 1 + inc / 100) * more;
      critPool.push({ w: (p.min + p.max) / 2 * more, inc: incC, type: p.type }); // Patch 98 crit rule (below): a crit adds into this pool
      const s = scaled[p.type] || (scaled[p.type] = [0, 0]);
      s[0] += p.min * k; s[1] += p.max * k;
      const si = scaleInfo[p.type] || (scaleInfo[p.type] = { base: 0, scaledAvg: 0 });
      si.base += (p.min + p.max) / 2; si.scaledAvg += (p.min + p.max) / 2 * k;
      if (!si.inc || (p.min + p.max) > (si._w || 0)) { si.inc = inc; si.more = more; si.hitOnly = hitOnlyK; si._w = p.min + p.max; }
    }
    if (kneeHit) res.notes.push('More damage knee (patch 0.56.7): your more multipliers reach x' + kneeHit.toFixed(2) + ', counted as x' + moreKnee(kneeHit).toFixed(2) + ' (full up to x8, each doubling past it adds x1.41).');
    for (const d of Object.keys(scaleInfo)) scaleInfo[d].k = scaleInfo[d].scaledAvg / scaleInfo[d].base;
    res.scaleInfo = scaleInfo;



    let baseCrit = isAttack ? (weapon ? weapon.crit : H.CritBase) : (weapon && weapon.spellCrit ? weapon.crit : H.SpellCritBase);
    let critFlat = 0, critInc = 0, critMore = 1, multi = H.CritMultiBase;
    for (const m of pickMods(mods, 'CritChance')) if (applies(ctx, m)) {
      if (m.mode === 'Flat') critFlat += m.v; else if (m.mode === 'Inc') critInc += m.v; else if (m.mode === 'More') critMore *= 1 + m.v / 100; use(m);
    }
    for (const m of pickMods(mods, 'CritMulti', 'Flat')) if (applies(ctx, m)) { multi += m.v; use(m); }



    if (['dagger', 'claw', 'fist'].includes(lc((mainBase || {}).Class || ''))) for (const m of pickMods(mods, 'DexCritMultiPer10', 'Flat')) if (applies(ctx, m)) { multi += m.v * attr.Dex / 10; use(m, 'Still Blade'); }




    for (const m of pickMods(mods, 'CritMultiPer1000Evasion', 'Flat')) if (applies(ctx, m)) { multi += m.v * defenceTotal(GD, ch, mods, attr, 'Evasion') / 1000; use(m, 'per 1,000 Evasion'); }
    const multiLines = multi - H.CritMultiBase; // the Critical Strike Multiplier lines alone (Patch 98 reads them as increased crit damage)






    const hallowSrc = o.enemyHallowedGround ? hallowedSources(GD, ch, mods, !!o.hallowedCG, !o.moving) : [];
    const hallowCrit = hallowSrc.reduce((b, s) => Math.max(b, s.crit || 0), 0);
    const critBase = clamp((baseCrit + critFlat) * (1 + critInc / 100) * critMore, 0, 95);







    const cannotCrit = critMore <= 0;
    let critChance = cannotCrit ? 0 : hallowCrit ? Math.min(95, critBase + hallowCrit) : critBase;

    let critRaw = cannotCrit ? 0 : Math.max(0, (baseCrit + critFlat) * (1 + critInc / 100) * critMore) + hallowCrit;



    const bigFoe = ['rare', 'boss', 'unique'].includes(o.enemyRarity || 'rare');
    if (!cannotCrit && ascFlag('Asc71_GroundedStorm') && (ctx.convMain ? ctx.convMain === 'Lightning' : ctx.dealt.has('Lightning'))) {
      const gs = ((GD.dragon || {}).rules || {}).GroundedStorm || {};
      const before = critChance;
      critChance = bigFoe ? Math.min(95, critChance + (gs.BigCrit ?? 12)) : critChance * (1 - (gs.OtherCritLess ?? 25) / 100);
      critRaw = bigFoe ? critRaw + (gs.BigCrit ?? 12) : critRaw * (1 - (gs.OtherCritLess ?? 25) / 100);
      res.notes.push('Grounded Storm: your Lightning hits ' + (bigFoe ? 'on a Rare or Guardian get +' + (gs.BigCrit ?? 12) + '% final critical strike chance' : 'on normal enemies have ' + (gs.OtherCritLess ?? 25) + '% less critical strike chance') + ' (' + +before.toFixed(1) + '% -> ' + +critChance.toFixed(1) + '%; from the node text, not checked).');
    }
    multi = Math.max(100, multi);


    const overload = !!(ch.passives && ch.passives.includes('elemental_overload'));
    if (overload) multi = 100;



    let crit29 = null;

    let critSpellMore = 1;
    if (bSwitch(GD, 'mo29.META.bCrit29', false)) {
      const base29 = ruleNum(GD, 'mo29.META.fCritBase29', 175);
      let W = 0, Wc = 0;




      for (const x of critPool) { W += x.w * Math.max(0, 1 + x.inc / 100); Wc += x.w * Math.max(0, 1 + x.inc / 100 + 2.5 * multiLines / 100); }
      const poolK = W > 0 ? Wc / W : 1;
      let cMore = 1; for (const m of pickMods(mods, 'CritMore29', 'More')) if (applies(ctx, m)) { cMore *= 1 + m.v / 100; if ((m.tags || []).includes('Spell')) critSpellMore *= 1 + m.v / 100; use(m, 'crit'); }
      let noBonus = overload; for (const m of pickMods(mods, 'NoCritBonus29', 'Flat')) if (applies(ctx, m) && m.v > 0) { noBonus = true; use(m, 'crit'); }
      multi = noBonus ? 100 : Math.max(100, base29 * poolK * cMore);
      crit29 = { base: base29, lines: multiLines, poolK, more: cMore, noBonus };
    } else if (apiBuildAtLeast(GD, 102, '2026-12-04T12')) {




      let cMore = 1; for (const m of pickMods(mods, 'CritMore29', 'More')) if (applies(ctx, m)) { cMore *= 1 + m.v / 100; if ((m.tags || []).includes('Spell')) critSpellMore *= 1 + m.v / 100; use(m, 'crit'); }
      let noBonus = overload; for (const m of pickMods(mods, 'NoCritBonus29', 'Flat')) if (applies(ctx, m) && m.v > 0) { noBonus = true; use(m, 'crit'); }
      multi = noBonus ? 100 : Math.max(100, multi * cMore);
    }





    const ijRule = ((GD.dragon || {}).rules || {}).InevitableJudgement || {};
    const ijBonus = ijRule.CritBonusMult != null ? +ijRule.CritBonusMult : 1.5, ijNonCrit = 1 - (ijRule.NonCritLess != null ? +ijRule.NonCritLess : 10) / 100;

    const hallowedCritBonus = ascFlag('Asc71_InevitableJudgement') && !!o.enemyHallowedGround && hallowSrc.length > 0;
    let effectiveMulti = hallowedCritBonus ? 100 + (multi - 100) * ijBonus : multi, moonMore = 0;


    if (ascFlag('Asc71_MoonlitStance') && bigFoe) {
      const mm = (((GD.dragon || {}).rules || {}).MoonlitStance || {}).BigCritMore ?? 20;
      effectiveMulti *= 1 + mm / 100; moonMore = mm;
      res.notes.push('Moonlit Stance: your critical strikes on a Rare or Guardian deal ' + mm + '% more (critical damage counted as ' + Math.round(effectiveMulti) + '%).');
    }
    const nonCritMult = hallowedCritBonus ? ijNonCrit : 1;
    const critFactor = (1 - critChance / 100) * nonCritMult + critChance / 100 * effectiveMulti / 100;




    const layCritFactor = hallowedCritBonus ? (1 - critChance / 100) + critChance / 100 * (effectiveMulti * multi / (100 + (multi - 100) * ijBonus)) / 100 : critFactor;
    res.crit = { base: baseCrit, chance: critChance, raw: critRaw, multi: effectiveMulti, factor: critFactor, inc: critInc, crit29, sheetMulti: ascFlag('Asc71_MoonlitStance') && bigFoe ? multi : null }; // sheetMulti: without Moonlit Stance, as the game's sheet and Copy stats show it (JudgeTip40 adds it apart)
    if (crit29 && critChance > 0) res.notes.push('Critical strikes (patch 98): ' + (crit29.noBonus ? 'no extra damage (100%)' : crit29.base + '% of the hit' + (crit29.lines ? ', your +' + +crit29.lines.toFixed(1) + '% multiplier lines read as ' + +(crit29.lines * 2.5).toFixed(1) + '% increased damage on crits (x' + crit29.poolK.toFixed(3) + ' on the crit)' : '') + (crit29.more !== 1 ? ', x' + crit29.more.toFixed(2) + ' from crit more lines' : '') + ' = ' + Math.round(multi) + '%') + '. Rule from the patch notes and rules.json, checked against the game log.');







    const ailKeepMemo = {};
    const ailKeep = kind => {
      if (ailKeepMemo[kind] != null) return ailKeepMemo[kind];
      let k = 0;
      if (bSwitch(GD, 'r114.META.bAilCritKeep140', true)) for (const m of pickMods(mods, 'Crit' + kind + 'Keep', 'Flat')) if (applies(ctx, m)) { k += m.v; use(m, 'crit ' + kind.toLowerCase() + ' keep'); }
      ailKeepMemo['_' + kind] = clamp(k, 0, 100) / 100; // the Keep lines alone: what the sheet prices (see below)






      return ailKeepMemo[kind] = ailKeepMemo['_' + kind];
    };



    const ailMulti = effectiveMulti;
    const ailCrit = kind => !ailPreCrit(GD, kind) ? critFactor : 1 + ailKeep(kind) * critChance / 100 * Math.max(0, ailMulti / 100 - 1); // patch 90: ailments from the hit before crit (AilPreCrit114); patch 93: the Keep lines give a share back
    if (hallowedCritBonus) res.notes.push('Inevitable Judgement: on this enemy your critical strikes keep ' + ijBonus + 'x their critical bonus (' + multi + '% becomes ' + +effectiveMulti.toFixed(1) + '% critical damage) and your non-critical hits deal ' + Math.round((1 - ijNonCrit) * 100) + '% less.');


    let speedInc = 0, speedMore = 1;




    if (isAttack && ctx.gear.has('dualwielding') && apiBuildAtLeast(GD, 92, '2026-11-26T13')) {
      const dw = +((GD.scaling || {}).Hero || {}).DualWieldAttackSpeedMore || 0;
      if (dw > 0) {
        mods.push({ stat: 'AttackSpeed', mode: 'More', tags: ['Attack'], v: dw, v2: 0, local: false, src: 'Dual wielding', key: 'dualwield' });

        res.notes.push('Dual wielding: ' + dw + '% more attack speed (game data 92, checked in game 27 Nov 2026).');
      }
    }
    const speedStat = isAttack ? 'AttackSpeed' : 'CastSpeed';



    const untaggedOn = apiBuildAtLeast(GD, 94, '2026-11-27T12');
    const untaggedTreeLess = m => !untaggedOn && isAttack && m.key === 'passives' && m.mode === 'More' && m.v < 0 && !(m.tags || []).length;
    for (const m of pickMods(mods, speedStat)) if (applies(ctx, m)) {
      if (untaggedTreeLess(m)) { use(m, 'not applied to attacks by the game'); continue; }
      if (m.mode === 'Inc') speedInc += m.v; else if (m.mode === 'More') speedMore *= 1 + m.v / 100; use(m);
    }
    if (isAttack) speedInc += dexSpeed();
    let rateMult = (1 + speedInc / 100) * speedMore * (sk.ActionSpeed || 1);
    rateMult = clamp(rateMult, H.ActionRateMin || 0, H.ActionRateMax || 99);
    const speedRate = rateMult; // attack/cast speed alone, before the clip's own Rate
    const META = (GD.scaling && GD.scaling.Meta) || {};

    const animRate = ((GD.animRate || {})[lc(ch.classId)] || {})[skillId] || 1;


    const clip = is084(GD) && !auditOff('clipModel') && !(sk.Channel && sk.Channel.Tick) && !(sk.Mirage && sk.Mirage.Hops > 0) && !(isAttack && sk.Strikes && typeof sk.Strikes === 'object' && sk.Strikes.Count > 1)
      && CLIP_SHAPES.has(sk.Delivery) ? clipSetFor(GD, ch, skillId, sk) : null;
    const animOn = !clip && animRate !== 1 && !(sk.Channel && sk.Channel.Tick);
    if (animOn) rateMult *= animRate;
    let usesPerSec, useTime, countFactor = 1, countOnly = 1, totemOver = 0; // totemOver: bow engines past the limit (see the Ballista block)
    if (sk.Channel && sk.Channel.Tick) { usesPerSec = rateMult / sk.Channel.Tick; useTime = sk.Channel.Tick / rateMult; }
    else if (isAttack) { const aps = weapon ? weapon.aps : 1.2; usesPerSec = aps * rateMult; useTime = 1 / usesPerSec; }
    else { const ct = sk.CastTime || 0.5; usesPerSec = rateMult / ct; useTime = ct / rateMult; }
    let clipOver = 1;
    if (clip) {
      const baseT = isAttack ? 1 / (weapon ? weapon.aps : 1.2) : (sk.CastTime || 0.5);
      const use = baseT / Math.max(0.01, (1 + speedInc / 100) * speedMore * (sk.ActionSpeed || 1)); // the sheet's use time (Copy stats use_s), not held to the 0.75-4 range: that is the clip's




      const stop = (sk.Delivery === 'Slam' || sk.Delivery === 'Leap') && sk.HeroHitStop > 0 ? Math.min(sk.HeroHitStop + clamp(critChance / 100, 0, 1) * 0.015, 0.075) : 0;
      const rmin = H.ActionRateMin || 0.75, rmax = H.ActionRateMax || 4;
      useTime = clipCycle(clip.clips, use, rmin, rmax) + stop; usesPerSec = 1 / useTime; rateMult = baseT / useTime;



      clipOver = useTime / (clipCycle(clip.clips, Math.max(use, 0.12), rmin, 1000) + stop);
      res.clip = { set: clip.set, stance: clip.stance, use, cycle: useTime };
    }





    const chanPace = isAttack && sk.Channel && sk.Channel.Tick ? 0.1 : 0;
    if (chanPace && useTime < chanPace) {
      res.notes.push(sk.Name + ': pulses at most every ' + chanPace + ' s (' + (1 / chanPace).toFixed(0) + ' a second); you have speed for ' + usesPerSec.toFixed(2) + ' a second, and the rest adds nothing (Copy stats, 27 Nov 2026).');
      usesPerSec = 1 / chanPace; useTime = chanPace; res.speedCapped = true;
    }







    let speedOverTC = 1;
    const mirage = isAttack && sk.Mirage && sk.Mirage.Hops > 0 ? sk.Mirage : null;
    if (mirage && !(sk.Channel && sk.Channel.Tick)) {
      const aps = weapon ? weapon.aps : 1.2;
      const swing = 1 / (aps * rateMult / (sk.ActionSpeed || 1));
      const gap = mirage.HopTime || 0.09, hops = (mirage.Hops - 1) * gap;
      useTime = swing + hops; usesPerSec = 1 / useTime;
      res.notes.push(sk.Name + ': one swing at your attack speed (' + swing.toFixed(2) + ' s) plus ' + (mirage.Hops - 1) + ' gaps of ' + gap + ' s between its ' + mirage.Hops + ' hops (' + hops.toFixed(2) + ' s, not sped up by attack speed): ' + useTime.toFixed(2) + ' s per use.');





      if (lc(skillId) === 'thousand_cuts' && apiBuildAtLeast(GD, 104, '2026-12-05T21')) {




        const rate = Math.min(aps * (sk.ActionSpeed || 1) * (1 + speedInc / 100) * speedMore, TC_RATE_TOP); // the shown rate (SpeedBase113: base x speed)
        const over = TC_OVER.over + TC_OVER.slope * (rate - TC_OVER.at);
        if (over > 1) {
          let cyc = TC_CYCLE[0][1];
          for (let i = 1; i < TC_CYCLE.length; i++) if (over > TC_CYCLE[i - 1][0]) { const [a, ta] = TC_CYCLE[i - 1], [b, tb] = TC_CYCLE[i]; cyc = ta + (tb - ta) * Math.min(1, (over - a) / (b - a)); }



          cyc = Math.max(0.12, cyc - Math.max(0, 5 - mirage.Hops) * (is121(GD) ? 0.08 : gap));





          if (is121(GD) && pickMods(mods, 'Repeats', 'Flat').some(q => q.v > 0 && applies(ctx, q))) cyc += 0.075;
          speedOverTC = Math.sqrt(over); useTime = cyc; usesPerSec = 1 / useTime; res.speedCapped = true;
          res.speedOver = { over, damage: speedOverTC };
          res.notes.push(sk.Name + ': past its speed cap (' + rate.toFixed(2) + ' attacks a second' + (rate >= TC_RATE_TOP ? ', the most the game counts' : '') + '), so a use takes ' + cyc.toFixed(3) + ' s and the speed past the cap becomes damage: x' + speedOverTC.toFixed(3) + ' (the square root of x' + over.toFixed(3) + '; game logs and Copy stats, 5 and 6 Dec 2026).');
        }
      }
    }




    const pierceChain = (() => {
      if (!sw119(GD, 'd17.ITEMBUILD119.bPierceChain119') || !pickMods(mods, 'PierceToChain119', 'Flat').some(m => applies(ctx, m) && (use(m), true))) return 0;
      let p = 0; for (const m of pickMods(mods, 'Pierce', 'Flat')) if (applies(ctx, m)) p += m.v;
      if (p > 0) res.notes.push("Stormcaller's Fletching: " + p + ' Pierce become ' + p + ' more Chain' + (p === 1 ? '' : 's') + ' (patch 119; not seen in a fight yet).');
      return Math.max(0, p);
    })();
    const flight = !isAttack && sk.Mirage && sk.Mirage.Hops > 0 && !(sk.Channel && sk.Channel.Tick) ? sk.Mirage : null;
    let flights = 0;
    if (flight) {
      flights = flight.Hops + [10, 20].filter(l => own >= l).length;
      for (const m of pickMods(mods, 'Chains', 'Flat')) if (applies(ctx, m)) { flights += m.v; use(m); }
      flights += pierceChain;
      const cast = useTime, gap = (flight.HopTime || 0.15) / Math.max(0.1, speedRate);
      useTime = cast + (flights - 1) * gap; usesPerSec = 1 / useTime;
      res.notes.push(sk.Name + ': ' + flights + ' flights a cast (4, one more at gem 10 and 20, one more per Chain): the cast (' + cast.toFixed(2) + ' s) plus ' + (flights - 1) + ' flights of ' + gap.toFixed(2) + ' s = ' + useTime.toFixed(2) + ' s per use. From the gem text; not checked in a fight.');
    }



    let speedOverK = speedOverTC, speedCapNote = -1, floorOver = null; // speedOverTC: Thousand Cuts past its cap (above); floorOver: the 0.12 s floor's overshoot (see the cooldown block)




    const clipFloor = clip ? 0 : (CLIP_FLOOR[lc(ch.classId)] || {})[skillId];




    const channelOver = is084(GD) && !!(sk.Channel && sk.Channel.Tick) && !isAttack;




    const floor = clipFloor || (!mirage && !flight && sk.Delivery !== 'Summon' ? (channelOver ? 0.1 : 0.12) : 0);
    if (clip) {



      let over = clipOver; if (useTime < 0.12) { over *= 0.12 / useTime; useTime = 0.12; usesPerSec = 1 / useTime; }
      if (over > 1.0005) {
        const pays = ['Melee', 'Projectile', 'Chain', 'Nova'].includes(sk.Delivery) || (!isAttack && sk.Delivery === 'Skyfall');
        res.speedCapped = true;
        res.notes.push('Speed cap: ' + sk.Name + '\'s animation plays at most ' + (H.ActionRateMax || 4) + 'x its own speed, so a use takes at least ' + useTime.toFixed(3) + ' s (' + usesPerSec.toFixed(2) + ' a second; the game\'s clip times; Copy stats agree for melee, leap, projectile, chain and skyfall skills). ' + (pays ? 'The speed past the cap becomes damage: x' + Math.sqrt(over).toFixed(3) + ' (the square root of the overshoot; game log, 12 Nov 2026).' : 'More ' + (isAttack ? 'attack' : 'cast') + ' speed adds nothing to this skill (the game\'s own tooltip and log for Leap Slam and Ground Slam, 6 Dec 2026' + (sk.Delivery === 'Bomb' ? ', and for Skipshell, 16 Dec 2026' : '') + ').'));
        if (pays) { speedOverK *= Math.sqrt(over); res.speedOver = { over, damage: speedOverK }; speedCapNote = res.notes.length - 1; }
      }
    } else if (floor && (channelOver || !(sk.Channel && sk.Channel.Tick)) && useTime < floor) {
      res.notes.push('Speed cap: ' + skillId.replace(/_/g, ' ') + ' can\'t be used faster than once per ' + floor + ' s (' + (1 / floor).toFixed(2) + ' a second; ' + (clipFloor ? 'the game\'s animation plays at most ' + (H.ActionRateMax || 4) + 'x its speed' : 'the game\'s shortest use time for any skill') + '). You have ' + usesPerSec.toFixed(2) + ' a second of speed, so more attack speed adds nothing to this skill.');



      const over = usesPerSec * floor, overK = Math.sqrt(over);
      speedOverK = overK; res.speedOver = { over, damage: overK }; speedCapNote = res.notes.length - 1; floorOver = { k: overK, note: speedCapNote };
      res.notes[res.notes.length - 1] = res.notes[res.notes.length - 1].replace('so more attack speed adds nothing to this skill.', 'and the speed past the cap becomes damage: x' + overK.toFixed(3) + ' (the square root of the overshoot; game log, 12 Nov 2026).');
      usesPerSec = 1 / floor; useTime = floor; res.speedCapped = true;
    }

    const strikeSeq = isAttack && (STRIKE_SEQ_PROVEN.has(lc(skillId)) || STRIKE_SEQ_GUESS.has(lc(skillId)) && !auditOff('strikeGuess')) && !mirage && !(sk.Channel && sk.Channel.Tick) && sk.Strikes && typeof sk.Strikes === 'object' && sk.Strikes.Count > 1 && sk.Strikes.Interval > 0 ? sk.Strikes : null;
    if (strikeSeq && lc(skillId) === 'thunderfall' && apiBuildAtLeast(GD, 104, '2026-12-05T21')) {


      const rate = (weapon ? weapon.aps : 1.2) * speedRate, cap = TF_RATE_CAP;
      if (rate > cap) {
        const over = rate / cap, k = Math.sqrt(over);
        speedOverK *= k; res.speedOver = { over, damage: speedOverK }; res.speedCapped = true;
        useTime = TF_CAP_CYCLE; usesPerSec = 1 / useTime;
        res.notes.push(sk.Name + ': past its speed cap (' + rate.toFixed(2) + ' attacks a second against ' + cap.toFixed(2) + '), so a use takes ' + TF_CAP_CYCLE + ' s and the speed past the cap becomes damage: x' + k.toFixed(3) + ' (game log, 6 Dec 2026: "cycle 0.416 s", five uses every 2.04 s in a fight).');
      } else {
        useTime = TF_CAP_CYCLE * cap / Math.max(0.01, rate); usesPerSec = 1 / useTime;
        res.notes.push(sk.Name + ': a use (3 strikes) takes ' + useTime.toFixed(3) + ' s at ' + rate.toFixed(2) + ' attacks a second (0.416 s at its cap of ' + cap.toFixed(2) + ', game log 6 Dec 2026; shorter with speed under the cap is our reading, not checked in game).');
      }
    } else if (strikeSeq) {
      const swing = useTime, gaps = (strikeSeq.Count - 1) * strikeSeq.Interval;
      useTime = swing * STRIKE_RELEASE + gaps + swing * (1 - STRIKE_RELEASE) * STRIKE_TAIL; usesPerSec = 1 / useTime;
      res.notes.push(sk.Name + ': a use is the swing to its release (' + (swing * STRIKE_RELEASE).toFixed(3) + ' s), ' + (strikeSeq.Count - 1) + ' more strikes ' + strikeSeq.Interval + ' s apart (not sped up by attack speed), then the end of the swing: ' + useTime.toFixed(3) + ' s, ' + usesPerSec.toFixed(2) + ' uses a second (' + (STRIKE_SEQ_PROVEN.has(lc(skillId)) ? 'game log and skill panel, Viper Fang, 17 Nov 2026' : lc(skillId) === 'flurry' ? 'the rule proven on Viper Fang; one Flurry use in the game log fits it, 27 Nov 2026; not yet checked on the skill panel' : 'best guess: the rule proven on Viper Fang, not checked in game for this skill') + ').');
    }
    const animUses = animOn ? usesPerSec : null;






    const dropOver = () => {
      if (speedOverK !== 1 && speedCapNote >= 0) res.notes[speedCapNote] = 'Speed cap: your ' + (isAttack ? 'attack' : 'cast') + ' speed is past this skill\'s cap, but a totem uses it on its own clock, so the overshoot adds no damage here.';
      speedOverK = 1; delete res.speedOver; delete res.speedCapped;
    };
    let cooldown = 0;
    if (sk.Cooldown > 0) {
      let cdInc = 0;
      for (const m of pickMods(mods, 'Cooldown', 'Inc')) if (applies(ctx, m)) { cdInc += m.v; use(m); }



      const lateT = sk.CooldownLate > 0 && sk.CooldownLateAt > 1 && res.gem ? clamp((res.gem.total - 1) / (sk.CooldownLateAt - 1), 0, 1) : 0;
      const cdBase = sk.Cooldown + ((sk.CooldownLate || 0) - sk.Cooldown) * lateT;
      const moveRecharge = ctx.tags.has('movement') && H.DexMoveRechargePer10 > 0 ? 1 + (attr.Dex || 0) / 10 * H.DexMoveRechargePer10 / 100 : 0;



      let cdRec = 0; for (const m of pickMods(mods, 'CooldownRecovery', 'Inc')) if (applies(ctx, m)) { cdRec += m.v; use(m, 'cooldown recovery'); }
      cooldown = cdBase * Math.max(0.1, 1 + cdInc / 100) / Math.max(0.1, 1 + cdRec / 100);
      const cdBeforeSpeed = cooldown;


      if (META.bRainCooldownBySpeed && isAttack && sk.Delivery === 'Rain') {
        cooldown = Math.max(META.RainCooldownFloor || 0, cooldown / speedRate);
        res.notes.push('Rain cooldown recovers with attack speed: ' + cooldown.toFixed(2) + ' s (at least ' + (META.RainCooldownFloor || 0) + ' s).');
      }



      if (!isAttack && sk.Delivery === 'Brand' && speedRate > 0) {
        cooldown = cooldown / Math.max(speedRate, 1); // a cast speed under 1 does not lengthen it (Ember Spark tooltip 10 Nov: 1.0 s at x0.97)
        res.notes.push('Spark cooldown recovers with cast speed: ' + cooldown.toFixed(2) + ' s.');
      }

      if (moveRecharge) {



        cooldown = Math.max(Math.min(cooldown, 0.3), cooldown / moveRecharge);
        res.notes.push('Movement skill: its cooldown recovers with Dexterity (1% per 10), not with ' + (isAttack ? 'attack' : 'cast') + ' speed: ' + cooldown.toFixed(2) + ' s at ' + (attr.Dex || 0) + ' Dexterity.');
      } else if (sk.Delivery === 'Ground' && sk.Ground && sk.Ground.Duration > 0) {





      } else if (is0562(GD) && !(META.bRainCooldownBySpeed && isAttack && sk.Delivery === 'Rain') && !(!isAttack && sk.Delivery === 'Brand') && speedRate > 0) {



        const spellFloor = is084(GD) && !isAttack && !sk.MinCooldown && cdBeforeSpeed > 0.5 + 1e-9 ? 0.5 : 0;
        const cdRaw = cooldown / speedRate, cdFloor = Math.min(sk.MinCooldown || spellFloor, cdBeforeSpeed);
        cooldown = Math.max(cdFloor, cdRaw);
        res.notes.push('Cooldown recovers with ' + (isAttack ? 'attack' : 'cast') + ' speed: ' + cooldown.toFixed(2) + ' s.');






        if (is084(GD) && !isAttack && cdFloor > 0 && cdRaw < cdFloor && usesPerSec >= 1 / cooldown && !(spellFloor && (sk.Delivery === 'Orb' || sk.Delivery === 'Summon'))) {
          const k = Math.sqrt(cdFloor / cdRaw); speedOverK *= k;
          res.notes.push('Cooldown floor: speed would take the cooldown to ' + cdRaw.toFixed(2) + ' s, under its ' + cdFloor.toFixed(2) + ' s floor, so the overshoot becomes damage x' + k.toFixed(3) + ' (patch 84: "CastOver110", the game log; exponent 0.5: Toll of Dread x1.200 -> x1.095 in the log, 7 Dec 2026).');
        }
      }
      usesPerSec = Math.min(usesPerSec, 1 / cooldown);



      const standOver = !isAttack && (sk.Delivery === 'Aura' || sk.Delivery === 'Orbit');
      if (floorOver && cooldown > useTime + 1e-9 && !standOver) {
        speedOverK /= floorOver.k; delete res.speedOver;
        res.notes[floorOver.note] = 'Speed: ' + sk.Name + '\'s ' + cooldown.toFixed(2) + ' s cooldown is longer than its shortest use time, so the cooldown sets the pace and the speed past the cap adds no damage (Copy stats, 7 Dec 2026).';
        speedCapNote = -1; floorOver = null;
      }
    }


    const SHAPES = ['orbit', 'skyfall', 'rain_support', 'trap_support', 'totem_support', 'arrow_totem'];
    const activeSup = res.supports.filter(s => s.ok && !(o.off && o.off.has(s.key))).map(s => lc(s.id));
    let shape = activeSup.find(id => SHAPES.includes(id)) || null;




    if (shape === 'skyfall' && !totemAttack && activeSup.includes('trap_support')) shape = 'trap_support'; // a trap whatever the socket order (19 Dec 2026, see shapeId)
    if (shape === 'trap_support') { const tot = activeSup.find(id => TRAP_HOSTS.includes(id)); if (tot) shape = tot; }
    res.shape = shape;

    if (shape === 'trap_support' && sk.Delivery === 'Brand') res.notes.push(sk.Name + ' thrown as a trap (game data, patch 89): it latches onto the first enemy that sets it off and strikes on its own Spark clock, so Trap adds its damage lines and the Trap tag only. Not checked in game.');
    if (shape === 'skyfall' && acceptsSup(GD.supports.skyfall, sk)) res.notes.push(sk.Name + ' with Skyfall (game data, patch 89): a meteor lands at the fissure\'s end; each enemy is struck once per use, so one Guardian takes one hit of the shown size, with Skyfall lines counted. Not checked in game.');


    const totemShape = shape === 'totem_support' || (shape === 'arrow_totem' && isAttack);
    if (totemShape) {

      const t = /every ([\d.]+) s(?:econds)?\b/i.exec((GD.supports[shape] || {}).Description || ''); const every = t ? +t[1] : 0.8;



      const bowEngine = shape === 'arrow_totem';
      let tcount = Math.max(1, totemBase104(GD, bowEngine ? 'bow' : 'spell')); // patch 104: 2 / 4 (totemBase104), before it 1
      for (const m of pickMods(mods, 'TotemCount', 'Flat')) if (applies(ctx, m)) { tcount += m.v; use(m); }
      for (const m of pickMods(mods, 'TotemTotalLift', 'Flat')) if (is104(GD)) use(m, 'the shared total'); // the same +2 as Ancestral Host's TotemCount (totemBase104)
      if (o.totemCount > 0) tcount = Math.max(1, Math.floor(o.totemCount));
      const tCap = (bowEngine ? ruleNum(GD, 'r80.CAPS.Ballistas', 7) : ruleNum(GD, 'r80.CAPS.Totems', 10)) + siegeLift(GD, mods);

      totemOver = bowEngine || apiBuildAtLeast(GD, 102, '2026-12-04T12') ? Math.max(0, tcount - tCap) : 0;
      if (is0562(GD)) tcount = Math.min(tcount, tCap);



      let tsInc = 0; for (const m of pickMods(mods, 'TotemSpeed', 'Inc')) if (applies(ctx, m)) { tsInc += m.v; use(m); }



      const heroK = is104(GD) ? Math.max((1 + speedInc / 100) * speedMore, H.ActionRateMin || 0) : 1;
      const baseEvery = every, sheetEvery = baseEvery / Math.max(0.1, 1 + tsInc / 100 + (heroK - 1));


      const TOTEM_CHAIN_FLOOR = 0.25, floorSheet = apiBuildAtLeast(GD, 114, '2026-12-14T03');
      const fightFloor = is104(GD) && (!isAttack && sk.Delivery === 'Chain' || floorSheet && (!isAttack || bowEngine)) && sheetEvery < TOTEM_CHAIN_FLOOR && (!o._sheetPass || floorSheet) && !auditOff('totemChainFloor');
      const spellEvery = fightFloor ? TOTEM_CHAIN_FLOOR : sheetEvery;
      if (fightFloor) { res.totemFloor = { sheet: sheetEvery, fight: TOTEM_CHAIN_FLOOR }; res.notes.push(floorSheet ? 'Totem floor: these totems cast every ' + TOTEM_CHAIN_FLOOR + ' s at the fastest, not every ' + sheetEvery.toFixed(2) + ' s; from game build 114 the tooltip and panel DPS count the same floor as a fight.' : 'Totem floor: in a fight these totems cast every ' + TOTEM_CHAIN_FLOOR + ' s at the fastest, though the tooltip counts ' + sheetEvery.toFixed(2) + ' s (game log, Chain Lightning totems on the Guardian Post, 7 Dec 2026). The vs-enemy DPS uses ' + TOTEM_CHAIN_FLOOR + ' s; the panel DPS keeps the clock of the tooltip.'); }
      usesPerSec = tcount / spellEvery; useTime = 1 / usesPerSec;



      const tLife = /\(\d+ at a time, (?:lasts )?([\d.]+) s(?:econds)?\)/i.exec((GD.supports[shape] || {}).Description || '');
      res.totem = { count: tcount, every: spellEvery, baseLife: on121(GD, 'd18.NEWSKILLS120.bTotemLife120') ? ruleNum(GD, 'd18.NEWSKILLS120.TotemLifeSec120', 12) : tLife ? +tLife[1] : 8, shotsPerSec: 1 / spellEvery };






      if (!(is104(GD) && !isAttack)) dropOver();
      else if (speedOverK !== 1 && speedCapNote >= 0) res.notes[speedCapNote] += ' A Spell Totem keeps this (hover tooltip and game log, 7 Dec 2026).';
      res.notes.push('Totem: ' + tcount + ' totem' + (tcount > 1 ? 's' : '') + ', each ' + (isAttack ? 'firing' : 'casting') + ' it every ' + spellEvery.toFixed(2) + ' s' + (tsInc || heroK !== 1 ? ' (' + baseEvery + ' s' + (tsInc ? ' with ' + Math.round(tsInc) + '% increased totem speed' : '') + (heroK !== 1 ? (tsInc ? ' plus ' : ' with ') + Math.round((heroK - 1) * 100) + '% from your ' + (isAttack ? 'attack' : 'cast') + ' speed, added together' : '') + ')' : '') + (is104(GD) ? '; patch 104: your ' + (isAttack ? 'attack' : 'cast') + ' speed adds to totem speed (Arrow Totem tooltips, 5 Dec 2026' + (isAttack ? '' : '; Spell Totem tooltips, 7 Dec 2026') + ')' : '; your ' + (isAttack ? 'attack' : 'cast') + ' speed only places totems faster') + '; assumes every totem ' + (isAttack ? 'shoots' : 'casts at') + ' this enemy.');

      if (is0565(GD) && tcount > 1) {
        const tt = /each past the first adds (\d+)% of one's damage/i.exec((GD.supports.multiple_totems || {}).Description || '');


        const tNext = is0568(GD) ? (tt && !is121(GD) ? +tt[1] / 100 : ruleNum(GD, 'r85.METASYS.fTotemExtraShare', 0.5)) : 0.8, tPast = is0568(GD) ? tNext : 0.2; // 0.56.8 text: 50% each, no second step
        countFactor = countOnly = countShare(tcount, tNext, tPast);
        res.notes.push('Totems share their damage (patch 0.56.5): each past the first adds ' + Math.round(tNext * 100) + '% of one' + (tPast !== tNext ? ', past the sixth 20%' : '') + ' (x' + countFactor.toFixed(3) + ' on average over ' + tcount + ').');
      }
    } else if (shape === 'trap_support' && !totemAttack && sk.Delivery !== 'Brand') { // a Spark thrown as a trap (AcceptsSupports, build 89) latches on and strikes on its own Spark clock below: Trap adds its numbers and Trap tag only (the traps' re-arm, count share and Chain Detonation are about trap strikes, which a latched Spark does not make; our reading of the Sparks' text, not checked in game)





      const d = GD.supports.trap_support.Description; const n = /up to (\d+)/i.exec(d), re = /re-arms ([\d.]+) seconds/i.exec(d);




      let rearm = re ? +re[1] : /re-arms (?:after )?about (?:a second|1 s\b)/i.test(d) ? 1 : 2.5; let traps = n ? +n[1] : 3;

      if (is0565(GD)) for (const m of pickMods(mods, 'TrapCount', 'Flat')) if (applies(ctx, m)) { traps += m.v; use(m); }


      const trapTop = ruleNum(GD, 'r108.CAPS.TrapTop', 0);
      if (trapTop > 0 && traps > trapTop) {

        if (apiBuildAtLeast(GD, 102, '2026-12-04T12')) totemOver = traps - trapTop;
        res.notes.push('Traps: ' + traps + ' capped at ' + trapTop + ' (game rule TrapTop).'); traps = trapTop;
      }




      let trapPoolK = 1;
      if (apiBuildAtLeast(GD, 102, '2026-12-04T12') && !o._noSparkPool) {
        const trapLinked = id => (ch.sockets || []).some(s => lc(s.skill || '') === lc(id) && (s.supports || []).some(x => lc(x) === 'trap_support') && !(s.supports || []).some(x => TRAP_HOSTS.includes(lc(x))));
        const k = o.trapSkills > 0 ? Math.floor(o.trapSkills) : new Set((ch.hotbar || []).filter(id => id && trapLinked(id)).map(lc).concat(lc(skillId))).size;
        if (k > 1) { res.notes.push('Traps (patch 102): your ' + k + ' trap skills share one trap limit, so this one holds ' + +(traps / k).toFixed(2) + ' of its ' + traps + ' on average (our reading of the patch notes, like the Spark pool; not checked in game).'); traps = traps / k; trapPoolK = k; }
      }


      if (is0564(GD)) {
        const ri = pickMods(mods, 'TrapRearm', 'Inc').filter(m => applies(ctx, m)); let inc = 0; for (const m of ri) { inc += m.v; use(m); }



        const eff = inc <= 100 || is0568(GD) ? inc : 100 + (inc - 100) / 2;
        if (inc > 0) { rearm /= 1 + eff / 100; res.notes.push('Trap re-arm speed +' + Math.round(inc) + '% increased' + (inc > 100 ? ' (counts as +' + Math.round(eff) + '%, patch 0.56.4)' : '') + '.'); }
      }







      const swRearm = ruleNum(GD, 'r62.PLAY.TrapReArmSec', 0), swLock = (GD.rules || {})['r62.PLAY.TrapLockSec'] != null ? ruleNum(GD, 'r62.PLAY.TrapLockSec', 0.15) : null;
      if (swRearm > 0 && is0565(GD)) rearm = rearm / (re ? +re[1] : /re-arms (?:after )?about (?:a second|1 s\b)/i.test(d) ? 1 : 2.5) * swRearm; // keeps the re-arm speed division above
      else if (!re && /re-arms (?:after )?about (?:a second|1 s\b)/i.test(d) && is0565(GD)) { rearm *= 0.9; } // scales the same before or after the re-arm speed division
      const trapLock = swLock != null && is0565(GD) ? swLock : !re && is0565(GD) ? 0.15 : 0;
      const handCycle = useTime; // one throw by hand, before the traps' own clock replaces it (the sheet's cycle_s)
      usesPerSec = traps / (rearm + trapLock); useTime = 1 / usesPerSec;
      res.trapSheet = { traps, cycle: handCycle, beat: rearm + trapLock, ambush: 0, ambushK: 1 };
      res.notes.push('Trap: ' + traps + ' traps each striking every ' + Math.round((rearm + trapLock) * 1000) / 1000 + ' s once laid (re-arm ' + Math.round(rearm * 1000) / 1000 + ' s + ' + trapLock + ' s lock); assumes the boss stands on them.');


      const xt = /each extra trap deals (\d+)% less/i.exec(d);
      const extraLess = xt ? +xt[1] : is056(GD) ? 10 : 0;


      const tx = /past the first adds (\d+)% of a Trap's damage, and each past your sixth[^.]*?adds (\d+)%/i.exec(d);
      if (is0565(GD) && traps > 1) {




        const swShare = (GD.rules || {})['r86.ARROWFIX.fTrapExtraShare86'] != null;
        const t68 = is0568(GD) && !swShare ? /each Trap past the first adds (\d+)%/i.exec(d) : null;
        const a = is0568(GD) && swShare ? ruleNum(GD, 'r86.ARROWFIX.fTrapExtraShare86', 0.2) : t68 ? +t68[1] / 100 : tx ? +tx[1] / 100 : is0568(GD) ? ruleNum(GD, 'r86.ARROWFIX.fTrapExtraShare86', 0.2) : 0.9, b = is0568(GD) && swShare ? a : t68 ? a : tx ? +tx[2] / 100 : is0568(GD) ? a : is0567(GD) ? 0.25 : 0.4;
        countFactor = countOnly = countShare(traps, a, b);
        res.notes.push('Traps share their damage (patch 0.56.5): each past the first adds ' + Math.round(a * 100) + '% of one, past the sixth ' + Math.round(b * 100) + '% (x' + countFactor.toFixed(3) + ' on average over ' + traps + '; other Trap skills count toward the six in game, not here).');
      } else if (extraLess && traps > 1) {
        countFactor = countOnly = (1 + (traps - 1) * (1 - extraLess / 100)) / traps;
        res.notes.push('Trap: each trap past the first deals ' + extraLess + '% less (x' + countFactor.toFixed(3) + ' on average over ' + traps + ' traps, patch 0.56).');
      }




      let link = 0; for (const m of pickMods(mods, 'TrapChainLink', 'Flat')) if (applies(ctx, m)) { link += m.v; use(m); }







      if (link > 0 && traps > 1 && o._sheetPass && apiBuildAtLeast(GD, 122, '2026-12-20T10')) {
        const chainK = 1 + link / 100 * (traps - 1) / traps;
        countFactor *= chainK; res.trapSheet.chainK = chainK;
      }
      if (link > 0 && traps > 1) {
        res.notes.push('Chain Detonation: on one enemy standing on your traps each trap goes off on its own, so the ' + link + '% more per trap down the chain never applies (game log, 30 Nov 2026: no chain waves with the traps at the Guardian, "link 0" otherwise). It only helps traps that are out of reach of the enemy.');
      }




      const ambush = bSwitch(GD, 'r79.TRAPSNAP.bOn', false) ? ruleNum(GD, 'r79.TRAPSNAP.AmbushMore', 0) : 0;
      if (ambush > 0) {
        const lt = /up to \d+, ([\d.]+) s(?:econds)?(?: each)?\)/i.exec(d), life = lt ? +lt[1] : 16;
        const strikes = Math.max(1, life / (rearm + trapLock));
        const ambushK = 1 + ambush / 100 / strikes;
        countFactor *= ambushK; res.trapSheet.ambush = ambush; res.trapSheet.ambushK = ambushK; res.trapSheet.life = life;
        res.notes.push('Trap first strike: each thrown trap\'s first strike deals ' + ambush + '% more (patch 96); over a ' + life + ' s trap life of ' + strikes.toFixed(1) + ' strikes that is x' + ambushK.toFixed(3) + ' (assumes each trap is thrown again when it runs out).');
      }



      const skyTrap = sk.Delivery === 'Skyfall' && !isAttack && acceptsSup(GD.supports.trap_support, sk);

      if (swOn(GD, 'bTrapFar2FS', () => apiBuildAtLeast(GD, 105, '2026-12-07')) && !skyTrap && trapPoolK <= 1 && handCycle > 0 && traps >= 1 && !(o.hitsPerSecOverride > 0)) {




        const trapReps = swOn(GD, 'bTrapRep124', () => false) ? pickMods(mods, 'Repeats', 'Flat').reduce((a, m) => a + (applies(ctx, m) ? m.v : 0), 0) : 0;
        const throwT = handCycle / (1 + Math.max(0, trapReps));
        if (trapReps > 0) res.trapRep = { repeats: trapReps, throw: throwT };
        const beat = rearm + trapLock, land = 0.2, ambK = res.trapSheet.ambushK || 1;
        const wait = Math.min(beat, Math.max(beat - Math.max(0, throwT - land), beat * (traps - 1) / traps));




        const fightOn = swOn(GD, 'bTrapSim121', () => false);
        const tf = fightOn ? trapFight(traps, throwT, ruleNum(GD, 'r79.TRAPSNAP.LandSec', 0.2) + ruleNum(GD, 'r79.TRAPSNAP.FirstBurrowSec', 0), beat, Math.max(1, res.trapSheet.life || 16), 30) : null;
        const rate = tf ? tf.rate : traps / beat + (wait - land) / (beat * throwT);
        const thrown = tf ? tf.rate + ambush / 100 * tf.first : rate + ambush / 100 / throwT; // each throw's landing strike is a first strike
        res.trapSheet.throw = throwT; if (tf) res.trapSheet.fight = { rate: tf.rate, first: tf.first, shown: thrown };
        if ((tf ? rate > 0 : wait > land) && thrown > traps / beat * ambK) {
          usesPerSec = rate; useTime = 1 / rate;
          countFactor *= thrown / rate / ambK;
          res.trapSheet.own = thrown; res.trapThrow = { strikesPerSec: rate, throws: 1 / throwT, standing: traps / beat };
          res.notes.push('Traps while you keep throwing (game build 105): a throw past the limit replaces the trap furthest from striking, which is the one you threw last, so each throw (every ' + throwT.toFixed(2) + ' s) lands a strike with the first strike\'s ' + ambush + '% more and your other traps keep striking: ' + rate.toFixed(2) + ' strikes a second, against ' + (traps / beat).toFixed(2) + ' from ' + traps + ' traps laid and left (game log, 7 Dec 2026). It takes the mana to keep throwing.');
        }
      }




      if (sk.Delivery === 'Skyfall' && !isAttack && acceptsSup(GD.supports.trap_support, sk)) {
        const arm = 0.5, beat = rearm + trapLock, life = traps * handCycle; // "arm 0.50 s" on every TrapTip96 / TrapSheet91 line
        const perTrap = 1 + Math.max(0, (life - arm) / beat - 0.5);
        const perThrow = perTrap + ambush / 100;
        const ambK = res.trapSheet.ambushK || 1, price = placedPrice(GD, skillId);
        if (perThrow / handCycle > traps / beat * ambK) {
          usesPerSec = 1 / handCycle; useTime = handCycle;
          countFactor *= perThrow / ambK * price;
          res.trapSky = { perThrow, price, life, strikesPerSec: perThrow / handCycle };
          res.notes.push(sk.Name + ' thrown as a trap: a trap a throw at your cast pace, each throw past the ' + traps + ' trap limit replaces the oldest, so a trap lives ' + life.toFixed(2) + ' s and strikes once on landing with its ' + ambush + '% more (x' + perThrow.toFixed(2) + ' a throw, ' + (perThrow / handCycle).toFixed(2) + ' strikes a second; game log 6 Dec 2026), each strike ' + Math.round(price * 100) + '% of your own cast. Counting it this way in the fight is our reading (you keep throwing); not checked in a fight.');
        }
      }
    }

    let hitFactor = 1; const desc = sk.Description || '';
    let auraBlows = 0; // Pyre of Faith's ticks as Patch 121 blows (see copyK)
    let pyreBurnK = 0; // its burn scale, kept for the build 124 blows below
    let sparkClock = false; // a Spark's strikes on their own clock: Patch 121 prices them as blows a second (see copyK)
    let shapeWeight = 1, ownClock = false, ownRate = null; // ownRate: casts a second -> hits a second, for skills that strike on their own clock (Sparks, Winter Orb), so a Conduit's casts feed it; a delivery whose hits are not all the full hit (Winter Orb's burst); ownClock: repeats add no hits
    if (sk.Delivery === 'Aura' || (sk.Ground && sk.Ground.Tick && !sk.Ground.Duration)) {


      let tps, scale;
      if (sk.Ground && sk.Ground.Tick) { tps = 1 / sk.Ground.Tick; scale = sk.Ground.TickScale || 1; }
      else {
        const tw = /(once|twice|three times|four times|(\d+(?:\.\d+)?) times) a second/i.exec(desc);
        const words = { once: 1, twice: 2, 'three times': 3, 'four times': 4 };
        tps = tw ? (words[tw[1].toLowerCase()] || parseFloat(tw[2])) : 2;
        const pct = /(\d+)% of the damage shown/i.exec(desc); scale = pct ? +pct[1] / 100 : 1;
      }
      hitFactor = scale;




      if (lc(sk.Id || skillId) === 'pyre_of_faith' && on121(GD, 'd18.SQUISH121.bPyreBurn121')) {
        const k = ruleNum(GD, 'd18.SQUISH121.fAilScaleIgnite121', sq121(GD, 'fAilScale121', 0.85));




        hitFactor *= k; auraBlows = tps * k; pyreBurnK = k; res.farBlankK = (res.farBlankK || 1) * k;
        res.notes.push('Pyre of Faith burns at x' + +k.toFixed(3) + ' of its hit since patch 121, as Ignite does (game files, not checked in game).');
      }

      let tickInc = 0; for (const m of pickMods(mods, 'TickRate', 'Inc')) if (applies(ctx, m)) { tickInc += m.v; use(m); }






      if (lc(sk.Id || skillId) === 'pyre_of_faith') for (const m of pickMods(mods, 'PyreBlockTick30', 'Flat')) if (m.v > 0) {
        const blk = defenceTotal(GD, ch, mods, attr, 'Block'); tickInc += m.v * blk; use(m, 'faster per 1% block');
        res.notes.push('The Kindled Ward: Pyre of Faith burns ' + +(m.v * blk).toFixed(1) + '% faster (' + m.v + '% per 1% of your ' + Math.round(blk) + '% Chance to Block).');
      }
      if (tickInc) tps *= Math.max(0.1, 1 + tickInc / 100);





      if (pyreBurnK > 0 && swOn(GD, 'bSustainRep124', () => false)) auraBlows = tps * pyreBurnK;
      usesPerSec = tps; useTime = 1 / tps;
      res.notes.push('Aura: ' + tps + ' ticks a second at ' + Math.round(hitFactor * 100) + '% of the shown damage; cast speed does not change it.');
    } else if (sk.Delivery === 'Brand') {







      const ev = /Every ([\d.]+) seconds?(?: \([^)]*\))? it strikes/i.exec(desc) || (sk.BrandInterval > 0 ? [0, sk.BrandInterval] : null);
      if (ev) {
        const lasts = /Lasts ([\d.]+) seconds/i.exec(desc) || (sk.BrandDuration ? [0, sk.BrandDuration] : null), capM = /up to (\d+) sparks/i.exec(desc) || (sk.BrandMax ? [0, sk.BrandMax] : null);





        const gather = is0562(GD);




        const sparkLife = GD.steamBuild && +GD.steamBuild >= 26551640 ? ruleNum(GD, 'r87.SPARKS.DurAdd', 7) : 4;
        const baseDur = lasts ? +lasts[1] + (gather ? sparkLife : 0) : 0;
        let durInc = 0; for (const m of pickMods(mods, 'SkillDuration', 'Inc')) if (applies(ctx, m)) { durInc += m.v; use(m); }



        let durMore = 1; for (const m of pickMods(mods, 'SkillDuration', 'More')) if (applies(ctx, m)) { durMore *= Math.max(0, 1 + m.v / 100); use(m); }
        const dur = baseDur * Math.max(0, 1 + durInc / 100) * durMore;



        const choirFlag = modsOf(mods, 'SigilChoir').find(m => m.v > 0), choirOff = choirFlag && (notByHand || shape === 'totem_support' || shape === 'trap_support') ? choirFlag.src : null;
        let extra = 0; for (const m of pickMods(mods, 'BrandCount', 'Flat')) if (applies(ctx, m) && !(choirOff && m.src === choirOff)) { extra += m.v; use(m); }
        const cap = capM ? Math.min(ruleNum(GD, 'r80.CAPS.Sparks', 27), +capM[1] + extra) : 0;

        if (capM && apiBuildAtLeast(GD, 102, '2026-12-04T12') && +capM[1] + extra > cap) { totemOver = +capM[1] + extra - cap; res.sparkOver = true; }




        const spark565 = is0565(GD);



        const sparkSpeedCap = is079(GD) && floor > 0 ? (sk.CastTime || 0.5) / floor : Infinity;
        if (speedRate > sparkSpeedCap) res.notes.push('Spark strikes: your cast speed (x' + speedRate.toFixed(2) + ') is past the cast speed cap (x' + sparkSpeedCap.toFixed(2) + '), and from patch 79 the strikes stop speeding up there.');
        let strikeEvery = gather ? +ev[1] / Math.pow(Math.max(Math.min(speedRate, sparkSpeedCap), 1), ruleNum(GD, 'r87.SPARKS.CastSpeedExp', 0.7)) : +ev[1];
        let sparkRate = 0; for (const m of pickMods(mods, 'SparkRate', 'Inc')) if (applies(ctx, m) && !(choirOff && m.src === choirOff)) { sparkRate += m.v; use(m); }
        if (sparkRate) strikeEvery /= Math.max(0.1, 1 + sparkRate / 100);




        if (host && res.notes) res.notes.push('Convergence: not counted while Channel Conduit casts the Sparks: each conduit cast replaces them, so they never build it (game log, 22 Nov 2026).');





        const convOn = ruleNum(GD, 'r99.META.bConverge99', (GD.rules || {})['r99.META.fConvergeMax99'] != null ? 1 : 0);
        if (!host && convOn && o.convergence !== false && (['rare', 'boss'].includes(o.enemyRarity || 'rare') || o._convPanel)) {
          if (apiBuildAtLeast(GD, 99, '2026-11-30T15') && ruleNum(GD, 'r113.META.bPostRamp247', 0)) res.convSheetK = 1 + ruleNum(GD, 'r99.META.fConvergeMax99', 0.5) / 2; // the panel's half ramp, also with other Spark skills on the bar (set again below when the fight counts it)
          const isSparkSk = id => { const k = GD.skills[lc(id)]; return k && k.Delivery === 'Brand'; };
          const kinds = o.sparkSkills > 0 ? Math.floor(o.sparkSkills) : new Set((ch.hotbar || []).map(lc).filter(isSparkSk).concat(lc(skillId))).size;
          const cMax = ruleNum(GD, 'r99.META.fConvergeMax99', 0.5), cPer = ruleNum(GD, 'r99.META.fConvergePerSec99', 0.02);






          const halfPanel = apiBuildAtLeast(GD, 99, '2026-11-30T15');
          if (kinds === 1 && cMax > 0) {
            if (halfPanel) res.convSheetK = (1 + cMax / 2) / (1 + cMax);
            strikeEvery /= 1 + cMax; res.convergence = { max: cMax, perSec: cPer };
            res.notes.push('Convergence: ' + (sk.Name || skillId) + ' is your only Spark skill, so on a Rare or Guardian its Sparks strike ' + Math.round(cPer * 100) + '% faster every second, counted at the full ' + Math.round(cMax * 100) + '% (reached after ' + Math.round(cMax / cPer) + ' s). Packs do not get it.');
          }
        }


        {
          let trog = 0; for (const m of pickMods(mods, 'TrogNote100', 'Flat')) { trog += m.v; use(m, 'Sparks strike faster'); }
          const isSparkSk2 = id => { const k = GD.skills[lc(id)]; return k && k.Delivery === 'Brand'; };
          const kinds2 = o.sparkSkills > 0 ? Math.floor(o.sparkSkills) : new Set((ch.hotbar || []).map(lc).filter(isSparkSk2).concat(lc(skillId))).size;
          if (trog > 0 && kinds2 === 1) { strikeEvery /= 1 + trog / 100; res.notes.push("Wild Trog's Thunderchord: your only Spark skill, so its Sparks strike " + Math.round(trog) + '% faster.'); }
        }




        const SPARK565_STRIKE = 1;
        const baseSparks = capM ? Math.min(+capM[1], 3) : 3; // 0.56.9: your first 3 Sparks strike in full, extra ones from tree and gear for 50% each

        const sparkW = n => is0569(GD) && !is070(GD) ? Math.min(n, baseSparks) + 0.5 * Math.max(0, n - baseSparks) : n;
        const strikeRate = n => spark565 && gather ? sparkW(n) * ruleNum(GD, 'r87.SPARKS.DamageMult', 0.85) * SPARK565_STRIKE / strikeEvery : gather ? (Math.floor(n / 3) * 3 * 0.85 + (n % 3)) / strikeEvery : n / strikeEvery;
        const throwsPerSec = usesPerSec; // cast rate, already capped by the cooldown


        const allAtOnce = is0565(GD);





        const poolKinds = ruleNum(GD, 'r125.SPARKPOOL.bOn', 0) ? String((GD.rules || {})['r125.SPARKPOOL.Kinds'] || '').split(',').map(s => lc(s.trim())).filter(Boolean) : [];
        const poolK = o._noSparkPool || !poolKinds.includes(lc(skillId)) ? 1 : o.sparkSkills > 0 ? Math.min(Math.floor(o.sparkSkills), poolKinds.length) : new Set((ch.hotbar || []).map(lc).filter(id => poolKinds.includes(id)).concat(lc(skillId))).size;



        let trogChord = false; for (const m of pickMods(mods, 'TrogChord100', 'Flat')) if (m.v > 0) { trogChord = true; use(m, 'every Spark its own body'); }





        const totalBodies = trogChord && ruleNum(GD, 'r113.META.bSparkTotal25', 0) && !apiBuildAtLeast(GD, 101, '2026-12-01T18') ? Math.floor(ruleNum(GD, 'r80.CAPS.Sparks', 27) / Math.max(1, ruleNum(GD, 'r87.SPARKS.PerBody', 3))) : Infinity;





        const freeSparkMods = modsOf(mods, 'Trigger').filter(m => { const t = m.tags || []; return t.includes('Pulse') && t.includes('Spark') && m.v2 > 0; });
        const freeSpark123 = freeSparkMods.length > 0 && swOn(GD, 'bItemSpark123', () => apiBuildAtLeast(GD, 123, '2026-12-21T12'));
        const freeStand = freeSpark123 && cap && dur && !o._sheetPass && !auditOff('itemSparks') ? dur * freeSparkMods.reduce((a, m) => a + 1 / m.v2, 0) : 0;
        const ownSparksFor = rate => Math.min(totalBodies, !(cap && dur) ? 1 : allAtOnce ? cap * Math.min(1, dur * rate) : Math.max(1, Math.min(cap, dur * rate))) / poolK;
        const freeFill = own => freeStand > 0 ? Math.min(freeStand, Math.max(0, Math.min(totalBodies, cap) / poolK - own)) : 0;
        const sparksFor = rate => { const own = ownSparksFor(rate); return own + freeFill(own); };
        const sparks = sparksFor(throwsPerSec);
        usesPerSec = strikeRate(sparks); useTime = 1 / usesPerSec;
        if (freeSparkMods.length) {
          const fill = freeFill(ownSparksFor(throwsPerSec));
          freeSparkMods.forEach(m => use(m, fill > 0 ? 'free Sparks in the room under your Spark limit' : 'free Sparks: no room under your Spark limit'));
          const fName = freeSparkMods[0].src || 'Stormwake Treads';
          if (!freeSpark123) res.notes.push(fName + ': its free Sparks are not counted on game data before Patch 123 (one could put out a fuller Spark body then).');
          else if (fill > 0) res.notes.push(fName + ': a free Spark every ' + freeSparkMods[0].v2 + ' s fills the room your casts leave under the Spark limit, ' + +fill.toFixed(1) + ' more on the enemy (Patch 123: they never put out one of yours). Counted against the enemy only; from the line\'s text and the 123 rule, not checked in game.');
          else if (freeStand > 0) res.notes.push(fName + ': your casts keep the Spark limit full, so its free Sparks find no room and add nothing (Patch 123: an item Spark never puts out one of yours).');
        }




        const choir = modsOf(mods, 'SigilChoir').find(m => m.v > 0), choirTop = choir && modsOf(mods, 'Damage').find(m => m.mode === 'More' && m.src === choir.src && (m.tags || []).some(t => lc(t) === 'brand'));
        if (choirTop) {
          use(choir, 'Sparks on the enemy');
          const choirPct = choirOff ? 0 : Math.min(choirTop.v, 8 * Math.max(0, sparks - 1));
          hitFactor *= (1 + choirPct / 100) / (1 + choirTop.v / 100);
          res.notes.push('Sigil Choir: ' + (choirPct ? +sparks.toFixed(1) + ' Sparks on the enemy, so each deals ' + +choirPct.toFixed(1) + '% more (8% for each other Spark, up to ' + choirTop.v + '%)' : 'nothing here: only Sparks you cast yourself count') + ' (from its text, not checked in game).');
        }
        res.brand = { sparks, every: strikeEvery, duration: dur, cap: cap || 1, rate: strikeRate, sparksFor, allAtOnce, castsPerSec: throwsPerSec, pool: poolK > 1 ? { kinds: poolK, share: 1 / poolK } : null, total: isFinite(totalBodies) ? totalBodies : null };
        let throwN = 0; // the bodies a cast throws (SparkTwo92, see SparkAil28 in the ailment block)
        if (ruleNum(GD, 'r92.SPARKTWO.bOn', 0)) {





          const p123 = ruleNum(GD, 'd20.PLACED123.bOn', 0), gemT = (res.gem || {}).total || own;
          throwN = p123 ? (gemT >= ruleNum(GD, 'd20.PLACED123.ThreeAt', 20) ? 3 : gemT >= ruleNum(GD, 'd20.PLACED123.TwoAt', 10) ? 2 : 1)
            : ruleNum(GD, 'r92.SPARKTWO.Base', 2) + (gemT >= ruleNum(GD, 'r92.SPARKTWO.ThreeAtGem', 20) ? 1 : 0);
          for (const m of pickMods(mods, 'SparkThrow', 'Flat')) if (applies(ctx, m)) throwN += m.v;
          if (p123) throwN = Math.min(throwN, ruleNum(GD, 'd20.PLACED123.Most', 3));
        }
        Object.defineProperty(res.brand, "throwN", { value: throwN });
        Object.defineProperty(res.brand, "trog", { value: trogChord }); // not enumerable: kept out of the result compare
        ownRate = casts => strikeRate(sparksFor(casts)); sparkClock = true;
        if (allAtOnce && cap > 1) res.notes.push('One cast throws all ' + cap + ' Sparks (patch 0.56.5).' + (sparkRate ? ' Sparks strike ' + Math.round(sparkRate) + '% faster.' : ''));
        res.notes.push('Spark: ' + (sparks % 1 ? sparks.toFixed(1) : sparks) + ' on the target' + (cap ? ' (up to ' + cap + ', each lasting ' + dur.toFixed(1) + ' s, thrown ' + throwsPerSec.toFixed(2) + ' times a second)' : '') + ', each striking every ' + (gather ? strikeEvery.toFixed(2) : ev[1]) + ' s' + (gather ? ', every 3 gathered into one body (x0.85 per spark)' : '') + (poolKinds.includes(lc(skillId)) ? '.' : '. Different Spark skills stack on the same enemy.'));
        if (cap > totalBodies) res.notes.push("Wild Trog's Thunderchord throws every Spark as a body of its own, and the game keeps " + totalBodies + ' Spark bodies in all: ' + totalBodies + ' of your ' + cap + ' Sparks stand (x' + (totalBodies / cap).toFixed(2) + ', on the character sheet too; game log, 29 Nov 2026).');
        if (poolK > 1) res.notes.push('Shared Spark maximum: you have ' + poolK + ' Spark skills on your bar, and from build 92 they share one maximum (a cast fades the oldest Spark of any kind). Counted as cast in turn, so ' + (sk.Name || skillId) + ' holds 1/' + poolK + ' of its ' + cap + '. If you only cast this one on the enemy, it holds them all.');





        if (is070(GD)) {
          const f = ruleNum(GD, 'r96.META.fSparkHost70', 0.6);
          const isSpark = id => { const k = GD.skills[lc(id)]; return k && k.Delivery === 'Brand'; }; // Wayward Orb included (log above)
          const K = o.sparkSkills > 0 ? Math.floor(o.sparkSkills) : isSpark(skillId) ? new Set((ch.hotbar || []).map(lc).filter(isSpark).concat(lc(skillId))).size : 1;



          if (K > 1 && f < 1 && !o._sheetPass) {
            const share = (1 + (K - 1) * f) / K;
            hitFactor *= share; res.sparkHost = { skills: K, share };
            res.notes.push('You have ' + K + ' Spark skills on your bar: on an enemy that carries Sparks of all ' + K + ', each strike deals ' + Math.round(share * 1000) / 10 + '% (the game\'s rule for several Spark skills on one enemy). With only this one on the enemy it strikes in full.');
          }
        }
      }
    } else if (sk.Orbit && sk.Orbit.AngularSpeed && sk.Delivery === 'Orbit') {



      const ob = sk.Orbit;
      let count = (ob.Count || 0) + (ob.CountPerLevels || []).filter(l => own >= l).length;




      const fullRing = ob.Max > (ob.Count || 0) && !(ob.CountPerLevels || []).length;
      if (fullRing) {
        count = ob.Max;
        for (const m of pickMods(mods, 'OrbitMax', 'Flat')) if (applies(ctx, m)) { count += m.v; use(m, 'blades in the ring'); }
      }
      for (const m of pickMods(mods, 'OrbitCount', 'Flat')) if (applies(ctx, m)) { count += m.v; use(m); }




      if (lc(skillId) === 'blade_vortex') {
        let fb = 0; for (const m of pickMods(mods, 'FlaskBlades_SR29', 'Flat')) { fb += m.v; use(m, 'blades a flask drink adds, up to the full ring'); }
        if (fb > 0) {
          if (!fullRing) count += fb;
          res.notes.push('Nugiyen\'s Bladebrew: a Life or Mana flask drink adds ' + fb + ' ' + gameName(GD, 'skills', 'blade_vortex', 'Blade Vortex') + ' blades without a cast, never past the full ring' + (fullRing ? ', which is counted already' : '') + ' (game log, 8 Dec 2026).');
        }
      }





      for (const m of pickMods(mods, 'Projectiles', 'Flat')) if (applies(ctx, m)) { count += m.v; use(m, 'hammers in the ring'); }

      let orbInc = 0; for (const m of pickMods(mods, 'OrbitRate', 'Inc')) if (applies(ctx, m)) { orbInc += m.v; use(m); }
      let turns = ob.AngularSpeed / 360 * Math.max(0.1, 1 + orbInc / 100);






      function orbitPassCuts() {
        if (!(ob.HitInterval > 0 && ob.Radius > 0 && ob.HitRadius > 0 && (ob.BodyLock || 0) >= 0.5) || !apiBuildAtLeast(GD, 101, '2026-12-01T18')) return null;
        let aInc = 0, aMore = 1;
        for (const m of pickMods(mods, 'Area', 'Inc')) if (applies(ctx, m)) aInc += m.v;
        for (const m of pickMods(mods, 'Area', 'More')) if (applies(ctx, m)) aMore *= 1 + m.v / 100;
        const sc = clamp(Math.sqrt(aMore * Math.max(0.1, 1 + aInc / 100)), 0.5, 2);
        const body = ruleNum(GD, 'r113.META.fSheetBody246', 77);
        const stand = Math.max(sc * (ob.RadiusMin || 0), Math.min(sc * ob.Radius, 200));
        const theta = 2 * Math.asin(clamp((body + ob.HitRadius) / stand, 0, 1)) * 180 / Math.PI;
        const spin = ob.AngularSpeed * Math.max(0.1, 1 + orbInc / 100), contact = theta / spin;
        if (apiBuildAtLeast(GD, 103, '2026-12-05T12')) return { cuts: Math.min(3, 0.5 + contact / ob.HitInterval), contact, v103: true };
        return { cuts: clamp(contact / (0.9 * ob.HitInterval), 1, 3), contact, v103: false };
      }




      if (o.hammerstorm !== false && (ch.hotbar || []).some(id => lc(id) === 'hammerstorm') && ob.EmpowerSpeed > 0) {




        const pc = orbitPassCuts(), stormShare = apiBuildAtLeast(GD, 103, '2026-12-05T12') ? (pc && pc.v103 ? 0.5 / pc.cuts : 0.32) : 0.1;
        const stormSpeed = apiBuildAtLeast(GD, 101, '2026-12-01T18') ? 1 + (ob.EmpowerSpeed - 1) * stormShare : ob.EmpowerSpeed;
        count += ob.EmpowerExtra || 0; turns *= stormSpeed; res.stormUp = true;
        if (ob.EmpowerMore) hitFactor *= 1 + ob.EmpowerMore / 100;
        res.notes.push('Hammerstorm (on your bar, counted as always up: 6 s on a ' + ((GD.skills.hammerstorm || {}).Cooldown || 5) + ' s cooldown): +' + (ob.EmpowerExtra || 0) + ' hammers, turning x' + ob.EmpowerSpeed + (stormSpeed !== ob.EmpowerSpeed ? ' (x' + +stormSpeed.toFixed(3) + ' more hits on one enemy, game log 101)' : '') + ', ' + (ob.EmpowerMore || 0) + '% harder.');



        let sm = 0; for (const m of pickMods(mods, 'StormMore', 'Flat')) { sm += m.v; use(m, 'during Hammerstorm'); }
        for (const m of pickMods(mods, 'StormLonger', 'Flat')) use(m, 'Hammerstorm already counted as always up');
        if (sm > 0) { hitFactor *= 1 + sm / 100; res.notes.push('Mainspring Maul: your hammers deal ' + sm + '% more during Hammerstorm (counted as always up). Best guess from the line\'s text; not checked in game.'); }
      }
      res.orbitRing = count; // the hammers / blades circling you (Hammer Choir reads it from an Orbiting Hammers sheet)





      const pcNow = orbitPassCuts();
      const passStrikes = pcNow ? +pcNow.cuts.toFixed(3) : lc(skillId) === 'blade_vortex' ? 1.4 : 1;







      const bvExtra = lc(skillId) === 'blade_vortex' && pcNow && pcNow.v103 ? 1 : 0;
      if (bvExtra) { count += bvExtra; res.notes.push(sk.Name + ': the game counts one blade more than the ring shows (its panel fits ' + count + '; our reading: the blade a landed attack adds).'); }




      if (pcNow && ob.RingSplitAt > 0 && count >= ob.RingSplitAt && ob.OuterRadiusMult > 1 && apiBuildAtLeast(GD, 102, '2026-12-04T12')) {
        const rIn = 0.8 * ob.Radius, rOut = ob.OuterRadiusMult * ob.Radius, reach = 200 + ruleNum(GD, 'r113.META.fSheetBody246', 77) + ob.HitRadius;
        const share = 1 - Math.acos(2 * clamp((reach - rIn) / (rOut - rIn), 0, 1) - 1) / Math.PI;
        const was = count; count = Math.ceil(count / 2) + Math.floor(count / 2) * share;
        res.notes.push(sk.Name + ': ' + was + ' in the ring, in two circles past ' + ob.RingSplitAt + '; the outer one reaches one enemy ' + (share * 100).toFixed(0) + '% of the time, so ' + count.toFixed(2) + ' count (game launch log "outer share 0.39"; which hammers go outside is our reading, not checked).');
      }
      usesPerSec = count * turns * passStrikes; useTime = 1 / usesPerSec;
      res.orbitRing = { count, turnsPerSec: turns, passStrikes };
      res.notes.push(sk.Name + ': ' + count + ' in the ring, turning ' + turns.toFixed(2) + ' times a second' + (passStrikes !== 1 ? ', each ' + (lc(skillId) === 'blade_vortex' ? 'blade' : 'hammer') + ' striking ' + passStrikes + ' times a pass (the game\'s skill panel)' : '') + ', so a target is struck ' + usesPerSec.toFixed(2) + ' times a second (cast speed does not change it).');




      if (lc(skillId) === 'orbiting_hammers') res.notes.push(sk.Name + ': this counts every hammer striking the enemy on every turn, as the game\'s own panel does. That holds when the enemy is right next to you; from farther away the ring strikes it less often (game test: about 95% of these hits when touching, about 75% at 3.7 m, under 20% at the edge of the ring\'s reach).');
    } else if (sk.Totem && sk.Totem.Interval > 0 && shape !== 'totem_support' && (shape !== 'trap_support' || totemAttack)) {



      const tt = sk.Totem;

      let count = Math.max(tt.Kind === 'Ballista' ? totemBase104(GD, 'bow') : 0, tt.Max || 1) + (tt.PerLevels || []).filter(l => own >= l).length;
      for (const m of pickMods(mods, 'TotemCount', 'Flat')) if (applies(ctx, m)) { count += m.v; use(m); }
      for (const m of pickMods(mods, 'TotemTotalLift', 'Flat')) if (is104(GD)) use(m, 'the shared total'); // see totemBase104
      if (o.totemCount > 0) count = Math.floor(o.totemCount); // set by hand (owner request, 9 Nov 2026)

      const tCap = (tt.Kind === 'Ballista' ? ruleNum(GD, 'r80.CAPS.Ballistas', 6) : ruleNum(GD, 'r80.CAPS.Totems', 10)) + siegeLift(GD, mods);
      if (tt.Kind === 'Ballista') totemOver = Math.max(0, count - tCap);
      if (is0562(GD)) count = Math.min(count, tCap);
      let tsInc = 0; for (const m of pickMods(mods, 'TotemSpeed', 'Inc')) if (applies(ctx, m)) { tsInc += m.v; use(m); }




      const heroK = is104(GD) && tt.Kind === 'Ballista' ? clamp((1 + speedInc / 100) * speedMore, H.ActionRateMin || 0, H.ActionRateMax || 99) : 1;
      const every = tt.Interval / Math.max(0.25, 1 + tsInc / 100 + (heroK - 1)); // formulas.md section 3 (public API archive, 12 Nov 2026; still worded so in b104, before the attack speed term): "interval = Totem.Interval / max(0.25, 1 + increased totem speed)", which also settles that totem speed fires a Ballista faster
      usesPerSec = count / every; useTime = 1 / usesPerSec;





      if (tt.Kind === 'Ballista' && pickMods(mods, 'BallistaVolley76', 'Flat').length) {
        pickMods(mods, 'BallistaVolley76', 'Flat').forEach(m => use(m, 'extra volleys on crit'));
        const gap = spotterGap(GD, mods);
        const extra = Math.min(count / gap, usesPerSec * critChance / 100 * count);
        usesPerSec += extra; useTime = 1 / usesPerSec;
        res.notes.push("Bina's Spotter's Helm: crits make each Ballista fire an extra volley (at most one every " + gap + ' s each): +' + extra.toFixed(2) + ' volleys a second.');
      }
      res.totem = { count, every, baseLife: tt.Duration || 10, shotsPerSec: usesPerSec / Math.max(1, count) }; dropOver();



      const totemLess = totemPastFirstLess(GD, ch, o.off);
      if (is0565(GD) && count > 1) {


        const k = 1 - totemLess / 100;

        const bNext = is0568(GD) ? ruleNum(GD, 'r85.METASYS.fTotemExtraShare', 0.5) : 0.8, bPast = is0568(GD) ? bNext : 0.2;
        countFactor = countOnly = (1 + ((Math.min(count, 6) - 1) * bNext + Math.max(0, count - 6) * bPast) * k) / count;
        res.notes.push('Totems share their damage (patch 0.56.5): each past the first adds ' + Math.round(bNext * 100) + '% of one' + (bPast !== bNext ? ', past the sixth 20%' : '') + (totemLess ? ', and your keystone makes each past the first deal ' + totemLess + '% less' : '') + ' (x' + countFactor.toFixed(3) + ' on average over ' + count + ').');
      } else if (totemLess && count > 1) {
        countFactor = countOnly = (1 + (count - 1) * (1 - totemLess / 100)) / count;
        res.notes.push('Totems: your keystone makes each one past the first deal ' + totemLess + '% less (x' + countFactor.toFixed(3) + ' on average over ' + count + ').');
      }
      res.notes.push(sk.Name + ': ' + count + ' totem' + (count > 1 ? 's' : '') + ', each firing every ' + every.toFixed(2) + ' s (' + (heroK !== 1 ? Math.round(tsInc) + '% increased totem speed plus ' + Math.round((heroK - 1) * 100) + '% from your attack speed, added together (patch 104; proven on Arrow Totems, Ballistas taken the same)' : 'attack speed only places them faster') + '); assumes every totem shoots this enemy.');
    } else if (sk.Delivery === 'Rain' && sk.Rain && sk.Rain.Waves > 0) {
      if (!(coc && coc.attack && coc.counted)) res.notes.push(sk.Name + ': every use rains ' + sk.Rain.Waves + ' waves on the area; an enemy that stays in it is struck by each.');
    } else if (sk.Delivery === 'CorpseBurst') {


    } else if (sk.Delivery === 'Orb' && sk.Orb && sk.Orb.Interval > 0) {



      const ob = sk.Orb;
      let durInc = 0; for (const m of pickMods(mods, 'SkillDuration', 'Inc')) if (applies(ctx, m)) { durInc += m.v; use(m); }
      let durMore = 1; for (const m of pickMods(mods, 'SkillDuration', 'More')) if (applies(ctx, m)) { durMore *= Math.max(0, 1 + m.v / 100); use(m); }
      const dur = (ob.Duration || 6) * Math.max(0, 1 + durInc / 100) * durMore;
      let orbs = ob.Max || 1; for (const m of pickMods(mods, 'OrbCount', 'Flat')) if (applies(ctx, m)) { orbs += m.v; use(m); }
      let orbInc = 0; for (const m of pickMods(mods, 'OrbRate', 'Inc')) if (applies(ctx, m)) { orbInc += m.v; use(m); }
      const orbSpeedCap = is079(GD) && floor > 0 ? (sk.CastTime || 0.55) / floor : Infinity;
      const orbSpeed = Math.pow(Math.max(Math.min(speedRate, orbSpeedCap), 1), ruleNum(GD, 'r87.SPARKS.CastSpeedExp', 0.7));
      const every = ob.Interval / Math.max(0.1, 1 + orbInc / 100) / orbSpeed, burstScale = ob.ExplodeScale || 0;
      const orbPace = casts => {
        const up = Math.min(1, casts * dur), live = orbs * up, life = casts > 0 ? Math.min(dur, orbs / casts) : dur;
        const icicles = live / every, bursts = burstScale > 0 && life > 0 ? live / life : 0;
        return { up, live, life, icicles, bursts, rate: icicles + bursts, weight: icicles + bursts > 0 ? (icicles + bursts * burstScale) / (icicles + bursts) : 1 };
      };
      const usesPerSecCast = usesPerSec, p0 = orbPace(usesPerSec);
      ownRate = casts => orbPace(casts).rate;
      usesPerSec = p0.rate; useTime = 1 / usesPerSec; ownClock = true;
      shapeWeight = p0.weight;
      res.orb = { orbs, every, duration: dur, burstScale, life: p0.life, bursts: p0.bursts, ownCasts: usesPerSecCast, live: p0.live };

      Object.defineProperty(res.orb, 'setCasts', { enumerable: false, value: casts => {
        const p = orbPace(casts); shapeWeight = p.weight; res.orb.life = p.life; res.orb.bursts = p.bursts; res.orb.casts = casts;
        res.notes = res.notes.map(x => x.startsWith(sk.Name + ': ' + orbs + ' orb') ? x.replace(/after [\d.]+ s \(its ([\d.]+) s life(, cut short: a cast at the cap bursts the oldest orb)?\)/, (_, d) => 'after ' + p.life.toFixed(1) + ' s (its ' + d + ' s life' + (p.life < dur - 1e-9 ? ', cut short: a cast at the cap bursts the oldest orb' : '') + ')') : x);
        return p.rate;
      } });
      res.notes.push(sk.Name + ': ' + orbs + ' orb' + (orbs > 1 ? 's' : '') + (p0.up < 1 ? ' up ' + Math.round(p0.up * 100) + '% of the time' : '') + ', each throwing an icicle every ' + every.toFixed(2) + ' s and bursting for ' + Math.round(burstScale * 100) + '% of an icicle after ' + p0.life.toFixed(1) + ' s (its ' + dur.toFixed(1) + ' s life' + (p0.life < dur - 1e-9 ? ', cut short: a cast at the cap bursts the oldest orb' : '') + '). Cast speed quickens the icicles (x' + orbSpeed.toFixed(2) + ' from cast speed, the game\'s speed^0.70' + (speedRate > orbSpeedCap ? ', stopped at the cast speed cap' : '') + ').');
    } else if (['Orb', 'Orbit', 'Ground', 'Skyfall', 'Rain', 'Totem'].includes(sk.Delivery) && !(sk.Delivery === 'Ground' && sk.Ground && sk.Ground.Duration > 0 && sk.Ground.Tick > 0)) { // a ground that stays: its ticks are counted further down
      res.notes.push(sk.Delivery + ' skills hit on their own pattern; this sheet counts one hit per cast. Set "hits per second" by hand if you know the real rate.');
    }
    if (host) {
      const hostSup = supportList.map(s => s.replace('@granted', '')).filter(s => lc(s) !== 'channel_conduit');




      const hr = calcSkill(GD, ch, host.skill, { vsOnly: true, _early: true, _col: col, _gfHeld: gfHeld, _barProbe: !!o._barProbe, off: o.off, supportsOverride: hostSup, conduit: false, barShock: false, _noBrittle: true, enemyLevel: o.enemyLevel, enemyRarity: o.enemyRarity, enemyHallowedGround: o.enemyHallowedGround, flashfire: o.flashfire });
      const interval = conduitInterval(GD, col.mods);
      if (hr.speed && hr.speed.usesPerSec > 0) {
        const tick = 1 / hr.speed.usesPerSec, ticks = Math.max(1, Math.ceil(interval / tick - 1e-9));
        let casts = 1 / (tick * ticks); if (cooldown > 0) casts = Math.min(casts, 1 / cooldown);



        if (sk.Delivery === 'CorpseBurst' && (o.enemyRarity || 'rare') === 'boss' && !(+o.corpsesPerSec > 0) && !o.corpseKind) {
          const sown = hostSup.some(s => lc(s) === 'gravesown'), husks = sown ? 1 / (Math.max(1, Math.ceil(0.8 / tick - 1e-9)) * tick) : 0;
          const found = Math.min(casts, husks);
          res.conduitCorpse = { casts, husks, found, every: sown ? Math.ceil(0.8 / tick - 1e-9) : 0 };
          res.notes.push('On a Guardian only Gravesown\'s Husks give corpses: ' + (sown ? husks.toFixed(2) + ' Husks a second (one every ' + res.conduitCorpse.every + ' ' + host.name + ' ticks)' : 'no Gravesown on ' + host.name + ', so none') + ', so ' + found.toFixed(2) + ' of the ' + casts.toFixed(2) + ' Conduit casts a second find one; the rest fizzle (game log, 13 Dec 2026). Pick a corpse or set fresh corpses a second in Configure Enemy for a fight with packs.');
          casts = Math.max(found, 1e-6);
        }






        usesPerSec = res.orb && res.orb.setCasts ? res.orb.setCasts(casts) : ownRate ? ownRate(casts) : casts; useTime = 1 / usesPerSec;
        if (res.brand) { res.brand.castsPerSec = casts; res.brand.sparks = res.brand.sparksFor(casts); }
        res.conduit = { host: host.skill, hostName: host.name, linked: host.linked, tick, interval, ticks, casts };
        res.notes.push('Cast by ' + host.name + '\'s Channel Conduit' + (host.linked ? '' : ' (no saved link: assumed)') + ' with ' + host.name + '\'s supports: one cast every ' + ticks + ' ' + host.name + ' tick' + (ticks > 1 ? 's' : '') + ' (tick ' + Math.round(tick * 1000) + ' ms, Conduit interval ' + Math.round(interval * 1000) + ' ms) = ' + casts.toFixed(2) + ' casts a second while you channel' + (ownRate ? ' (each ' + (res.brand ? 'throws the Sparks' : 'forms the orb') + ', which then strike on their own clock)' : '') + '. Faster ' + host.name + ' (attack speed) means more casts until a tick is shorter than the interval.');
      }
    }





    let cocSrcOpts = null; // the source skill's sheet options, for the bleeds the two share (see the bleed block)
    if (coc && coc.source) {
      res.notes.push('Cast on Crit: this skill\'s crits cast ' + coc.name + ' (its link). Pick ' + coc.name + ' to see that damage; it is not part of this skill\'s DPS.');
    } else if (coc && coc.selfRepeat) {



      const cs = GD.supports.cast_on_crit || {};
      const trig = (cs.Mods || []).filter(m => m.Stat === 'TrigDamage').reduce((k, m) => k * (1 + m.Value / 100), 1);
      const price = trig * (1 + cocAtkLess(GD) / 100);
      const c = clamp(critChance / 100, 0, 1), lam = usesPerSec * c, T = usesPerSec > 0 ? 1 / usesPerSec : Infinity, tau = cocAtkGap(GD);
      let rate = lam / (1 + lam * Math.max(0, tau - T)); rate = Math.min(rate, 1 / tau) / (coc.shared || 1);
      if (usesPerSec > 0 && rate > 0) {
        const k = 1 + price * rate / usesPerSec;
        usesPerSec *= k; useTime = 1 / usesPerSec;
        res.coc = { source: skillId, sourceName: coc.name, mode: 'self', attack: true, selfRepeat: true, shared: coc.shared || 1, crit: critChance, rate, tau, price };
        res.notes.push('Cast on Crit alone in this attack (patch 96): its own crits strike it again, ' + rate.toFixed(2) + ' strikes a second at ' + critChance.toFixed(1) + '% crit (at most one per ' + tau + ' s' + ((coc.shared || 1) > 1 ? ', shared by your ' + coc.shared + ' attacks with it' : '') + '), each x' + price.toFixed(2) + ' damage: x' + k.toFixed(3) + ' on this skill. Counted because no other attack on your bar can strike it; not checked in game.');
      }
    } else if (coc) {
      if (!coc.counted) {
        res.notes.push(coc.attack ? 'Cast on Crit with nothing linked: this attack strikes by itself when your other attacks crit, and there is no other attack on your bar' + (coc.skill ? ' (' + coc.name + ' does not count)' : '') + '. Pick one in the Cast on Crit box.'
          : coc.skill && pulseNoProc(GD, coc.skill) ? 'Cast on Crit: ' + coc.name + '\'s hits never trigger it (' + ((GD.skills[lc(coc.skill)] || {}).Totem ? 'totem skills, game test 27 Nov 2026' : 'its pulses, game log build 95') + '), so no triggered casts are counted. Arrow Totem shots do trigger it.'
          : coc.skill ? 'Cast on Crit: ' + coc.name + ' has no hit of its own to crit with, so no triggered casts are counted.'
          : 'Cast on Crit in this spell\'s own sockets is cast by your attacks\' crits, and there is no attack on your bar. If it is linked to another skill in game (build codes do not carry links), pick that skill in the Cast on Crit box.');
      } else {






        const chainSrc = cocChains(GD) && !((GD.skills[lc(coc.skill)] || {}).Tags || []).includes('Attack') && !(o._cocChain && o._cocChain.has(lc(coc.skill)));
        const ho = { vsOnly: true, _early: true, _col: col, _gfHeld: gfHeld, _barProbe: !!o._barProbe, off: o.off, coc: chainSrc ? undefined : false, _cocChain: chainSrc ? new Set([...(o._cocChain || []), lc(skillId)]) : undefined, conduit: false, barShock: false, _noBrittle: true, enemyLevel: o.enemyLevel, enemyRarity: o.enemyRarity, enemyRes: o.enemyRes, curses: o.curses, enemyHallowedGround: o.enemyHallowedGround, flashfire: o.flashfire };


        const memo = o._searchMemo, mk = memo && memo.col === col ? JSON.stringify([coc.skill, [...(ho._cocChain || [])], gfHeld, !!o._barProbe, [...(o.off || [])].sort(), o.enemyLevel, o.enemyRarity, o.enemyRes, o.curses, o.enemyHallowedGround, o.flashfire]) : null;
        const hr = mk && memo.map.has(mk) ? memo.map.get(mk) : calcSkill(GD, ch, coc.skill, ho);
        cocSrcOpts = ho;
        if (mk) memo.map.set(mk, hr);
        if (hr.speed && hr.hits && hr.crit) {
          const cs = GD.supports.cast_on_crit || {};
          const cdLine = modsOf(mods, 'TrigCooldown').find(m => m.stat === 'TrigCooldown') || (cs.Mods || []).map(m => ({ v: m.Stat === 'TrigCooldown' ? m.Value : 0 })).find(m => m.v > 0);
          const srcSk = GD.skills[lc(coc.skill)] || {};

          const totemSrc = !!(srcSk.Totem || hr.shape === 'totem_support') && !(srcSk.Totem && (coc.mode === 'self' || coc.selfPick) && totemCocSelf(GD));
          let tau = coc.attack ? cocAtkGap(GD) : totemSrc ? Math.max(1, cdLine ? cdLine.v : 0.15) : (cdLine ? cdLine.v : 0.15);

          const coc565 = is0565(GD) && !coc.attack && !totemSrc;
          const selfTurns = coc565 && coc.mode === 'self' ? (coc.selfSpells || 1) : 1;
          if (coc565 && coc.mode === 'self') tau = Math.max(tau, 0.3);
          const per = Math.max(1, hr.hits.projOnTarget || 1);
          const volleys = (hr.hits.hitsPerSec || 0) / per;

          const srcCrit = hr.crit.vsEnemy != null ? hr.crit.vsEnemy : hr.crit.chance;
          const c = clamp(srcCrit / 100, 0, 1);
          const p = c;




          const drawSk = GD.skills[lc(coc.skill)] || {};
          const drawUses = ascFlag('Asc71_FinalDraw') && ((drawSk.Tags || []).includes('Movement') || (drawSk.Mirage && drawSk.Mirage.Hops > 0)) && hr.speed.usesPerSec > 0 ? hr.speed.usesPerSec * (1 - c) : 0;
          const lam = volleys * p + drawUses, T = volleys > 0 ? 1 / volleys : Infinity;
          let rate = drawUses > 0 && !(p > 0) ? drawUses / Math.max(1, Math.ceil(tau * drawUses - 1e-9)) : lam / (1 + lam * Math.max(0, tau - T));
          rate = Math.min(rate, 1 / tau);

          if (coc.attack && coc.shared > 1) rate /= coc.shared;




          const rateAlone = rate; let turnTakers = 1; // Starsplitter Wand below
          if (coc.attack && cocAnySkill(GD) && lam > 0) {
            const barT = (ch.hotbar || []).filter(Boolean).map(lc), isCocT = x => lc(String(x).replace('@granted', '')) === 'cast_on_crit';
            const others = [...new Set(ch.sockets.filter(s => s.skill && lc(s.skill) !== lc(skillId) && (!barT.length || barT.includes(lc(s.skill))) && (s.supports || []).some(isCocT) && !(s.conduit && lc(s.conduit) !== lc(s.skill))).map(s => lc(s.skill)))]
              .filter(id => GD.skills[id] && !(GD.skills[id].Tags || []).includes('Attack') && !isSummon(GD.skills[id]));
            if (others.length) {
              const cds = others.map(id => { const k = GD.skills[id], kt = new Set((k.Tags || []).map(lc)); let rec = 0;
                for (const m of pickMods(mods, 'CooldownRecovery', 'Inc')) if ((m.tags || []).every(t => kt.has(lc(t)))) rec += m.v;
                return Math.max(0.3, (+k.Cooldown || 0) / Math.max(0.1, 1 + rec / 100)); });
              const lock = tau * (coc.shared || 1), alone = cocTurnRate(lam, [lock]), turns = cocTurnRate(lam, [lock].concat(cds));
              if (alone > 0 && turns < alone) {
                rate *= turns / alone; turnTakers = others.length + 1;
                res.notes.push('Cast on Crit turns: your ' + others.length + ' spell' + (others.length > 1 ? 's' : '') + ' holding it on the bar (' + others.map(id => GD.skills[id].Name || id).join(', ') + ') take turns with this attack on the same crits, each passing while on its own cooldown: x' + (turns / alone).toFixed(2) + ' strikes (game log, 9 Dec 2026).');
              }
            }
          }


          if (selfTurns > 1) { rate /= selfTurns; turnTakers = Math.max(turnTakers, selfTurns); }





          if (turnTakers > 1 && sw119(GD, 'd17.ITEMBUILD119.bStarsplitter119') && pickMods(mods, 'CocOneMore119', 'Flat').some(m => applies(ctx, m) && (use(m), true))) {
            const was = rate; rate = Math.min(rateAlone, rate * 2);
            res.notes.push('Starsplitter Wand: each crit also casts the next spell in turn, so ' + sk.Name + ' is cast ' + (rate / was).toFixed(2) + 'x as often (' + turnTakers + ' spells share the crits; patch 119, not seen in a fight yet).');
          }

          if (coc565 && (coc.users || 1) > 1 && !(chainSrc && hr.coc)) rate = Math.min(rate, 1 / (0.15 * coc.users));
          if (coc565 && (selfTurns > 1 || (coc.users || 1) > 1)) res.notes.push('Cast on Crit (patch 0.56.5): one critical hit casts one spell' + (selfTurns > 1 ? '; your ' + selfTurns + ' spells holding it take turns (at most one every 0.3 s)' : '') + ((coc.users || 1) > 1 ? '; your ' + coc.users + ' skills with Cast on Crit share one 0.15 s clock' : '') + '.');



          usesPerSec = (res.conduit ? usesPerSec : 0) + rate; useTime = usesPerSec > 0 ? 1 / usesPerSec : Infinity;

          if (res.brand) {
            const b = res.brand, sparks = b.sparksFor ? b.sparksFor(usesPerSec) : b.duration ? Math.max(1, Math.min(b.cap, b.duration * usesPerSec)) : 1;
            res.notes = res.notes.filter(x => !/^Spark: /.test(x));
            res.notes.push('Spark: ' + (sparks % 1 ? sparks.toFixed(1) : sparks) + ' on the target (up to ' + b.cap + ', each lasting ' + b.duration.toFixed(1) + ' s, cast ' + usesPerSec.toFixed(2) + ' times a second by Cast on Crit), each striking every ' + b.every.toFixed(2) + ' s.');
            b.sparks = sparks; usesPerSec = b.rate(sparks); useTime = 1 / usesPerSec;
          }


          if (res.orb && res.orb.setCasts && !res.conduit) { usesPerSec = res.orb.setCasts(rate); useTime = 1 / usesPerSec; }





          const cocRing = coc.attack && sk.Orbit && res.orbitRing && res.orbitRing.count && apiBuildAtLeast(GD, 104, '2026-12-05T21');
          if (cocRing) {
            const ringCycle = 1, strikes = res.orbitRing.count * res.orbitRing.turnsPerSec * (res.orbitRing.passStrikes || 1);
            usesPerSec = rate * strikes * ringCycle; useTime = 1 / usesPerSec;
          }
          res.coc = { source: coc.skill, sourceName: coc.name, mode: coc.mode, attack: !!coc.attack, shared: coc.shared || 1, crit: srcCrit, perVolley: per, volleysPerSec: volleys, pVolley: p, rate, tau, cooldown };
          if (cocRing) res.notes.push('Cast on Crit with nothing linked: ' + sk.Name + ' opens a whole ring each time ' + coc.name + (coc.mode === 'self' ? ' (' + cocWhy(coc) + ')' : ' (picked on the page)') + ' crits: ' + volleys.toFixed(2) + ' volleys a second at ' + srcCrit.toFixed(1) + '% crit, at most one every ' + tau + ' s = ' + rate.toFixed(2) + ' rings a second, each worth one second of the ring (' + usesPerSec.toFixed(1) + ' strikes a second), with no further less (game log and skill panel, build 104). Using it by hand is not counted.');
          else if (coc.attack) res.notes.push('Cast on Crit with nothing linked: this attack strikes by itself when ' + coc.name + (coc.mode === 'self' ? ' (' + cocWhy(coc) + ')' : ' (picked on the page)') + ' crits: ' + volleys.toFixed(2) + ' volleys a second at ' + srcCrit.toFixed(1) + '% crit' + (drawUses > 0 ? ' and The Final Draw\'s sure crit each use' : '') + ', at most one strike per ' + tau + ' s' + (coc.shared > 1 ? ' shared by your ' + coc.shared + ' attacks with it (split evenly)' : '') + ' = ' + rate.toFixed(2) + ' strikes a second, each 25% and a further 44% less (patch notes 5 Nov). Using it by hand is not counted.' + (sk.Delivery === 'Rain' ? ' A triggered Rain drops one wave.' : ''));
          else
          res.notes.push('Cast on Crit from ' + coc.name + (coc.mode === 'self' ? ' (' + cocWhy(coc) + ')' : coc.mode === 'chosen' ? ' (picked on the page)' : ' (its link)') + ': ' + volleys.toFixed(2) + ' volleys a second at ' + srcCrit.toFixed(1) + '% crit (one roll per volley, so ' + Math.round(p * 100) + '% of volleys crit); at most one cast per ' + tau + ' s' + (cooldown > 0 ? ' (the spell\'s ' + cooldown.toFixed(2) + ' s cooldown does not apply to triggered casts)' : '') + ' = ' + rate.toFixed(2) + ' casts a second' + (res.conduit ? ' on top of the Conduit casts' : '') + '. Each triggered cast deals 25% less. Rate matched the 1 Nov log (Ember Bolt from Split Shot).');
        }
      }
    }


    if (o.castsPerSecOverride > 0 && !(o.hitsPerSecOverride > 0)) { usesPerSec = o.castsPerSecOverride; useTime = 1 / usesPerSec; res.notes.push('Casts per second from your fights: ' + o.castsPerSecOverride + ' (each cast keeps all its hits).'); }
    if (o.hitsPerSecOverride > 0) { usesPerSec = o.hitsPerSecOverride; useTime = 1 / usesPerSec; res.notes.push('Hits per second set by hand: ' + o.hitsPerSecOverride + '.'); }
    if (res.clip && Math.abs(res.clip.cycle - res.clip.use) > 0.0005 && !res.speedCapped && Math.abs(usesPerSec - 1 / res.clip.cycle) < 1e-9) res.notes.push('Animation: a use takes ' + res.clip.cycle.toFixed(3) + ' s where the ' + (isAttack ? 'weapon and attack speed' : 'cast time and cast speed') + ' alone give ' + res.clip.use.toFixed(3) + ' s (the skill\'s animation' + (res.clip.stance ? ' in your weapon stance' : '') + ' has its own speed' + (sk.HeroHitStop > 0 && (sk.Delivery === 'Slam' || sk.Delivery === 'Leap') ? ', and the hit stop on contact counts' : '') + '; the game\'s clip times).');
    if (animUses != null && usesPerSec === animUses) res.notes.push('Animation speed: this skill\'s clip plays ' + Math.round(Math.abs(animRate - 1) * 100) + '% ' + (animRate > 1 ? 'faster' : 'slower') + ' than the weapon\'s attack time or the cast time (the game\'s animation Rate ' + animRate + '; matches the attack timing in the game log).');
    res.speed = { inc: speedInc, more: speedMore, animRate: animOn ? animRate : 1, rateMult, usesPerSec, useTime, cooldown, stat: speedStat, hitFactor };


    let repeats = 0;






    const noEcho = ['Aura', 'Vow', 'Woe', 'Toll', 'Sentence', 'Blink', 'Dash'].includes(sk.Delivery) || ctx.tags.has('aura') || /press again to (?:turn it off|stop)/i.test(sk.Description || '');




    const sparkKeepsEcho = sk.Delivery === 'Brand' && swOn(GD, 'bEchoTrig91', () => false);
    const cocNoEcho = !!res.coc && !res.conduit && !sparkKeepsEcho;



    let repSup = 0, repGear = 0; const repByKey = {};




    const chanRep = ctx.tags.has('channelling') ? pickMods(mods, 'ChannelRepeats', 'Flat').filter(m => applies(ctx, m)) : [];




    const chanNoRep = ctx.tags.has('channelling');




    const statue = !!(sk.Totem && sk.Totem.Kind === 'Ancestral');





    const chanRep119 = chanNoRep && sw119(GD, 'd17.TREE119.bChannelRepeat119'), CHAN_REP_SHARE = 0.75;
    let chanDropped = 0, statueDropped = 0, chanEcho = false, statueRep = 0, chanGear = 0;
    if (!noEcho && !cocNoEcho) for (const m of pickMods(mods, 'Repeats', 'Flat').concat(chanRep)) if (applies(ctx, m)) {
      if (chanRep119 && m.stat === 'Repeats' && !String(m.key || '').startsWith('support:') && !statue) { const v = m.v * CHAN_REP_SHARE; repeats += v; repGear += v; chanGear += m.v; use(m); continue; }
      if (chanNoRep && m.stat === 'Repeats' && !String(m.key || '').startsWith('support:')) { chanDropped += m.v; use(m, 'channelled skills never repeat'); continue; }


      if (chanNoRep && m.stat === 'Repeats' && m.key === 'support:spell_echo') { const v = m.v * 0.5 * 0.9; repeats += v; use(m); repSup += v; repByKey[m.key] = (repByKey[m.key] || 0) + v; chanEcho = true; continue; }





      if (statue && ancRep(GD) && ['support:afterimage', 'support:multistrike'].includes(String(m.key || ''))) {
        if (o._sheetPass) { use(m, 'the game\'s sheet counts no extra slam'); continue; }
        statueRep += m.v; repeats += m.v; use(m); continue;
      }
      if (statue) { statueDropped += m.v; use(m, 'the statue slams on its own timer'); continue; }
      repeats += m.v; use(m); if (String(m.key || '').startsWith('support:')) { repSup += m.v; repByKey[m.key] = (repByKey[m.key] || 0) + m.v; } else repGear += m.v; }
    if (statueRep) { res.statueRep = statueRep; res.notes.push('Repeats: the statue\'s slam repeats ' + statueRep + ' time' + (statueRep > 1 ? 's' : '') + ' in a fight (counted in the vs-enemy DPS). The game\'s tooltip counts no extra slam, only the support\'s less damage (hovers, 12 Dec 2026); the fight side is the developer\'s rule text, not seen in a fight log yet.'); }
    if (statueDropped) res.notes.push('Repeats: ' + sk.Name + ' is slammed by its statue on its own timer, so the ' + statueDropped + ' repeat' + (statueDropped > 1 ? 's' : '') + ' from your gear or passives add' + (statueDropped > 1 ? '' : 's') + ' nothing.');
    if (chanEcho) res.notes.push(gameName(GD, 'supports', 'spell_echo', 'Spell Echo') + ' on a channelled spell: an extra pulse every 2nd tick at 90% of the hit (x1.45 pulses; its text, not checked in game).');
    if (chanGear) res.notes.push('Repeats (patch 119): ' + sk.Name + ' is channelled, so each of the ' + chanGear + ' repeat' + (chanGear > 1 ? 's' : '') + ' from your gear or passives is an extra pulse at ' + Math.round(CHAN_REP_SHARE * 100) + '% of the hit (patch notes; not seen in a fight yet).');
    if (chanDropped) res.notes.push('Repeats: ' + sk.Name + ' is channelled, so the ' + chanDropped + ' repeat' + (chanDropped > 1 ? 's' : '') + ' from your gear or passives add' + (chanDropped > 1 ? '' : 's') + ' nothing (Way of the Blade: "Channelled skills such as Cyclone never repeat").');




    const aiSide = (() => {
      if ((GD.rules || {})['r113.META.bAiStack250'] !== true || o.hitsPerSecOverride > 0 || !isAttack || !ctx.tags.has('melee') || statue || ctx.tags.has('channelling') || !(repSup > 0)) return 0;
      const mv = ctx.tags.has('movement'); let n = 0;
      for (const m of pickMods(mods, 'Afterimages', 'Flat')) if (applies(ctx, m) && (!mv || (m.tags || []).some(x => lc(x) === 'movement'))) n += m.v;
      return Math.max(0, n);
    })();
    const repShare = ruleNum(GD, 'r91.METAALL.fRepStackShare91', 0.5), gearSide = repGear + aiSide;






    const repFull = repSup > 0 && gearSide > 0 && repSup !== gearSide && pickMods(mods, 'RepStackFull', 'Flat').some(m => m.v > 0 && (use(m, 'repeats stack in full'), true));
    if (repFull) res.notes.push('The Mirror Oath: your support repeats and gear repeats stack at full damage (no 50% less on the smaller set). Best guess from the line\'s text; not checked in game.');




    const repFlat = sw119(GD, 'bRepeatFlat119'), noHalf = repFull || repFlat;



    const aiNoHalf = is121(GD) ? repFull : noHalf;


    const gearRepServed = swAny(GD, 'fGearRepeatShareNG');
    const gearRepK = repFlat ? 1 : gearRepServed != null && isFinite(+gearRepServed) ? +gearRepServed : apiBuildAtLeast(GD, 102, '2026-12-04T12') ? 0.75 : 1;

    const supSmall = repSup < gearSide, aiStackK = aiSide > 0 && !aiNoHalf && !supSmall ? repShare : 1;
    let repeatWeight = is0565(GD) && repSup > 0 && repGear > 0 && !noHalf
      ? (1 + (!supSmall ? repSup + 0.5 * repGear * gearRepK : repGear * gearRepK + 0.5 * repSup)) / (1 + repeats)
      : aiSide > 0 && !noHalf && supSmall && !repGear ? (1 + repShare * repSup) / (1 + repeats)
      : repGear > 0 && gearRepK < 1 ? (1 + repSup + repGear * gearRepK) / (1 + repeats) : 1;
    if (repFlat && repSup + repGear + aiSide > 0 && !chanGear) res.notes.push('Repeats (patch 119): every repeat from gear, passives and supports deals the full hit; a support keeps only its own less damage (patch notes; not seen in a fight yet).');
    if (aiSide > 0 && !aiNoHalf && repSup > 0) res.notes.push('Afterimages and a repeat support (the game\'s AiStack rule): ' + aiSide + ' Afterimage' + (aiSide > 1 ? 's' : '') + (repGear ? ' + ' + repGear + ' gear repeat' + (repGear > 1 ? 's' : '') : '') + ' against ' + repSup + ' support repeat' + (repSup > 1 ? 's' : '') + '; the ' + (supSmall ? 'support repeat' + (repSup > 1 ? 's deal' : ' deals') : (repGear ? 'Afterimages and gear repeats deal' : aiSide > 1 ? 'Afterimages deal' : 'Afterimage deals')) + ' ' + Math.round((1 - repShare) * 100) + '% less (launch log, 12 Dec 2026; not seen on a tooltip yet).');
    if (repGear > 0 && gearRepK < 1) res.notes.push('Repeats (patch 102): the ' + repGear + ' repeat' + (repGear > 1 ? 's' : '') + ' from your gear or passives deal' + (repGear > 1 ? '' : 's') + ' ' + Math.round(gearRepK * 100) + '% of the hit (patch notes; not checked in game).');






    let repFirst = 1; // what the first strike is worth inside repeatWeight x (1 + repeats)
    let aiTerm = 0; // what the Afterimages are worth, in first strikes (Patch 121 copies)
    let echoPriced = false; // Patch 121: these repeats already carry their copy price
    let brandEcho = 0; // Patch 121: repeats that hold up one more body of 3 Sparks each (priced as repeats, see copyK)
    if (is073(GD) && repSup > 0 && repGear > 0) {
      let undo = 1, own = 0, plain = 0;
      for (const [key, n] of Object.entries(repByKey)) {
        const ownMods = pickMods(mods, 'RepeatOwnDamage', 'More').filter(m => m.key === key);
        if (!ownMods.length) { plain += n; continue; }
        for (const m of pickMods(mods, 'Damage', 'More')) if (m.key === key && !(m.tags || []).length) undo *= 1 + m.v / 100;
        const f = ownMods.reduce((p, m) => p * (1 + m.v / 100), 1);
        own += n * f; ownMods.forEach(m => use(m));
      }
      if (undo !== 1) {



        const tie = !noHalf && repSup === gearSide; // noHalf: The Mirror Oath, or every repeat flat from patch 119 (repFlat above)
        const supHalf = noHalf ? 1 : supSmall || tie ? 0.5 : 1, gearHalf = noHalf ? 1 : supHalf === 1 ? 0.5 : 1;
        repeatWeight = (1 + repGear * gearHalf * gearRepK + (own + plain) * supHalf) / (1 + repeats) / undo; repFirst = 1 / undo;
        res.notes.push('Repeats (patch 73): your gear or tree already repeats this skill, so the support\'s less damage hits only its own repeats.');
      }
    }




    const ballistaRepeats = is070(GD) && sk.Totem && sk.Totem.Kind === 'Ballista' && repeats > 0;
    if (ballistaRepeats) {
      const had = repeats; repeats = Math.min(8, repeats);



      const knee = sw119(GD, 'bKneeFree119') ? 1 : 0.5;
      repeatWeight = (1 + Math.min(repeats, 2) + knee * Math.max(0, repeats - 2)) / (1 + repeats); repFirst = 1;
      if (knee < 1 && (repeats > 2 || had > repeats)) res.notes.push('Ballista repeats: ' + repeats + (had > repeats ? ' (at most 8 count, you have ' + had + ')' : '') + ' a volley; the first two at full damage, each one after that at 50% (the game\'s rule for Ballistas).');
    }



    if (siegeTotem && !o._sheetPass && repeats > 0 && !ballistaRepeats && apiBuildAtLeast(GD, 118, '2026-12-17T00')) {




      const echo = is121(GD) ? ruleNum(GD, 'r81.SKILLBUGS.fTotemEchoScale', 0.5) : 0.8; echoPriced = is121(GD);
      repeatWeight = (1 + echo * repeats) / (1 + repeats); repFirst = 1;
      res.notes.push('Totem repeats in a fight: each repeat is an echo at ' + Math.round(echo * 100) + '% of the cast, and a repeat support\'s less damage stays on every cast (game log and two Guardian Post fights, 17 Dec 2026). The skill panel prices them its own way.');
    } else
    if (repeatWeight < 1 && !ballistaRepeats && !repFlat) res.notes.push('Repeats: ' + repSup + ' from supports and ' + repGear + ' from gear or passives stack; the ' + (supSmall ? 'support' : 'gear/passive') + ' repeat' + (Math.min(repSup, repGear) > 1 ? 's deal' : ' deals') + ' 50% less (patch 0.56.5).');
    if (cocNoEcho && pickMods(mods, 'Repeats', 'Flat').some(m => applies(ctx, m))) res.notes.push(gameName(GD, 'supports', 'spell_echo', 'Spell Echo') + ' does not repeat a spell cast by Cast on Crit (the game log shows one cast per trigger, never an echo), so it only costs this spell 15% damage here. The skill panel still shows it, as the game\'s tooltip does.');




    if (repeats > 0 && repGear > 0 && !ballistaRepeats && swOn(GD, 'bRepeatShare124', () => false)) {
      let rs = 0; for (const m of pickMods(mods, 'RepeatShare124', 'Flat')) if (applies(ctx, m)) { rs += m.v; use(m); }
      if (rs) {
        const all = repeatWeight * (1 + repeats), one = (all - repFirst) / repeats * Math.min(1, repeats);
        repeatWeight = Math.max(repFirst, all + one * Math.max(-100, rs) / 100) / (1 + repeats);
        res.notes.push('The Mirage Bowyer: its repeat deals ' + Math.abs(rs) + '% ' + (rs < 0 ? 'less' : 'more') + ' damage (game data 124; not checked in game).');
      }
    }



    if (repeats > 0) {
      let rm = 0; for (const m of pickMods(mods, 'RepeatMore', 'Flat')) if (applies(ctx, m)) { rm += m.v; use(m); }
      if (rm) { const all = repeatWeight * (1 + repeats); repeatWeight = (repFirst + (all - repFirst) * (1 + rm / 100)) / (1 + repeats); res.notes.push('Repeats deal ' + rm + '% more damage (The Mirror Oath, patch 120; not seen in a fight yet).'); }
    }
    let projectiles = 0;
    if (ctx.tags.has('projectile')) {
      projectiles = (sk.Projectiles || 1) + (sk.ProjectilesAtLevels || []).filter(l => L >= l).length;
      for (const m of pickMods(mods, 'Projectiles', 'Flat')) if (applies(ctx, m)) { projectiles += m.v; use(m); }
    }


    const orbitOn = shape === 'orbit';



    if (orbitOn && projectiles) for (const m of pickMods(mods, 'OrbitCount', 'Flat')) if (applies(ctx, m)) { projectiles += m.v; use(m); }
    let focusShare = 0; for (const m of pickMods(mods, 'FocusShare', 'Flat')) if (applies(ctx, m)) { focusShare = Math.max(focusShare, m.v / 100); use(m); }
    let projOnTarget = 1, projWeight = 1;
    let rollShares = null; // each projectile's share of a full hit, when they differ (Focused Volley, Orbit); for the bleed's strongest roll
    if (projectiles && shape === 'rain_support') {





      const ballistaRain = !!(sk.Totem && sk.Totem.Kind === 'Ballista');




      const rainFlat = swOn(GD, 'bRainFlatNG', () => !/\bfour\b/i.test((GD.supports.rain_support || {}).Description || 'four'));
      projOnTarget = o.projOnTarget || (ballistaRain ? 2 : projectiles >= 4 && !rainFlat ? 4 : 3); projWeight = projOnTarget;
      res.notes.push('Rain: the target is struck ' + projOnTarget + ' times per use' + (ballistaRain ? ' (a Ballista\'s bolts rain down twice)' : '') + '.');
    } else if (projectiles && shape === 'skyfall') {
      projOnTarget = 1; projWeight = 1;
      res.notes.push('Skyfall: each enemy is struck once per use; extra projectiles only add targets.');
    } else if (projectiles && sk.Totem && sk.Totem.Kind === 'Ballista' && !orbitOn && !(focusShare > 0 && focusShare < 1)) {


      projOnTarget = clamp(o.projOnTarget || 1, 1, projectiles); projWeight = projOnTarget;
      if (projectiles > 1) res.notes.push('Ballista: ' + projectiles + ' bolts a shot spread out; one strikes this enemy, as the game\'s tooltip counts it (the others hit other enemies).');
    } else if (projectiles && focusShare > 0 && focusShare < 1 && (!shape || shape === 'arrow_totem') && sk.Delivery !== 'Rain') {





      projOnTarget = clamp(o.projOnTarget || projectiles, 1, projectiles);
      projWeight = (1 - Math.pow(focusShare, projOnTarget)) / (1 - focusShare);
      rollShares = Array.from({ length: projOnTarget }, (_, k) => Math.pow(focusShare, k));




      const foldBelow = apiBuildAtLeast(GD, 113, '2026-12-13') && !auditOff('focusFold') ? 0.02 : 0;
      const fly = foldBelow > 0 ? Math.max(1, rollShares.filter(s => s >= foldBelow).length) : projOnTarget;
      if (fly < projOnTarget) {
        const folded = rollShares.slice(fly).reduce((a, b) => a + b, 0);
        rollShares = rollShares.slice(0, fly); rollShares[0] += folded;
        res.notes.push('Focused Volley: ' + (projOnTarget - fly) + ' faint arrow' + (projOnTarget - fly > 1 ? 's' : '') + ' (under ' + Math.round(foldBelow * 100) + '% of a hit) fold into the lead arrow: their damage counts, but only ' + fly + ' arrows strike as hits (the game\'s FocusFoldBelow setting, build 113).');
        projOnTarget = fly;
      }
      res.notes.push('Focused Volley: all ' + projOnTarget + ' arrows strike this enemy, each after the first for ' + Math.round(focusShare * 100) + '% of the one before (worth ' + projWeight.toFixed(2) + ' full hits per use). From the support text; not checked in a fight.');
    } else if (projectiles) {

      const orbitCount = orbitOn && isAttack ? Math.min(projectiles, ORBIT_MAX_ARROWS) : projectiles;
      if (orbitCount < projectiles) res.notes.push('Orbit holds at most ' + ORBIT_MAX_ARROWS + ' arrows: ' + orbitCount + ' of your ' + projectiles + ' circle and strike this enemy (game log "arrows=' + ORBIT_MAX_ARROWS + '", skill panel "' + ORBIT_MAX_ARROWS + ' spheres").');
      projOnTarget = clamp(o.projOnTarget || (orbitOn ? orbitCount : 1), 1, projectiles);




      const orbTxt = /(?:already struck(?: this cast)? deals|repeat hits on (?:an enemy in the same cast|one enemy from one cast) deal) (\d+)% less[^(]*\([^)]*?(\d+)% less/i.exec((GD.supports.orbit || {}).Description || '');
      let orbitLess = isAttack ? (orbTxt ? +orbTxt[2] : 90) : (orbTxt ? +orbTxt[1] : 60);
      if (!isAttack && is056(GD)) orbitLess = Math.max(orbitLess, 75);
      const orbSw = ruleNum(GD, isAttack ? 'r86.METAFIX.fOrbitSameFoeScaleAttack178' : 'r86.METAFIX.fOrbitSameFoeScale86', NaN);
      if (isFinite(orbSw)) orbitLess = Math.round((1 - clamp(orbSw, 0, 1)) * 1000) / 10;
      projWeight = orbitOn ? 1 + (projOnTarget - 1) * (1 - orbitLess / 100) : projOnTarget;
      if (orbitOn && projOnTarget > 1) rollShares = Array.from({ length: projOnTarget }, (_, k) => k ? 1 - orbitLess / 100 : 1);
      if (orbitOn && projOnTarget > 1) res.notes.push('Orbit: all ' + projOnTarget + ' projectiles strike this enemy; each after the first deals ' + orbitLess + '% less (worth ' + projWeight.toFixed(2) + ' full hits per cast).');
    }




    const fallsFromAbove = activeSup.includes('skyfall') || activeSup.includes('rain_support');
    let homewardNoPierce = 0;
    if (projectiles && fallsFromAbove && sk.Delivery !== 'Rain' && sk.Delivery !== 'Skyfall' && !sk.bReturnFlight && pickMods(mods, 'Homeward', 'Flat').some(m => applies(ctx, m)))
      res.notes.push('Homeward adds nothing here: ' + sk.Name + ' falls from above with Rain or Skyfall, so nothing flies out to come home (the game\'s own message, 16 Dec 2026).');
    if (projectiles && !fallsFromAbove && shape !== 'rain_support' && shape !== 'skyfall' && sk.Delivery !== 'Rain' && sk.Delivery !== 'Skyfall' && !sk.bReturnFlight) {
      let homeward = 0; for (const m of pickMods(mods, 'Homeward', 'Flat')) if (applies(ctx, m)) { homeward = Math.max(homeward, m.v / 100); use(m, 'return hit'); }





      const ownReturn = sk.ReturnShare > 0 && shape !== 'trap_support' && shape !== 'totem_support' && shape !== 'arrow_totem' ? clamp(+sk.ReturnShare, 0.01, 1) : 0;
      const ownOnly = ownReturn > homeward;
      if (ownOnly && !o._sheetPass) { let pierce = +sk.Pierce || 0; for (const m of pickMods(mods, 'Pierce', 'Flat')) if (applies(ctx, m)) pierce += m.v; res.homeward = { share: ownReturn, pierce: pierce > 0, own: true }; }
      if (homeward > 0) {
        let pierce = +sk.Pierce || 0; for (const m of pickMods(mods, 'Pierce', 'Flat')) if (applies(ctx, m)) pierce += m.v;
        if (pierceChain) pierce = +sk.Pierce || 0; // Stormcaller's Fletching: the Pierce lines are Chains now; the skill's own piercing stays
        res.homeward = { share: homeward, pierce: pierce > 0 };




        const oneReturn = !o._sheetPass && pierce > 0 && projOnTarget > 1;
        if (oneReturn) {
          const was = projWeight;
          projWeight += homeward;
          res.notes.push('Homeward: each projectile pierces this enemy, flies on and comes back, but the enemy takes one return hit a volley, for ' + Math.round(homeward * 100) + '% of a hit (x' + (projWeight / was).toFixed(2) + ' on the ' + projOnTarget + ' projectiles\' hits and ailments here; the skill panel counts x' + (1 + homeward).toFixed(2) + '). Game log, 17 Dec 2026: 4,000 returns for 16,093 projectiles turning home.');
        } else if (pierce > 0 || o._sheetPass) {
          projWeight *= 1 + homeward;
          res.notes.push('Homeward: each projectile pierces this enemy, flies on, comes back and strikes it again for ' + Math.round(homeward * 100) + '% (x' + (1 + homeward).toFixed(2) + ' on the hits and their ailments). Tooltip and Training Post fight, 12 Dec 2026.');
        } else {
          homewardNoPierce = homeward;
          res.notes.push('Homeward: without Pierce the projectile stops on this enemy and flies home from inside it, so the return never strikes it in a fight (Training Post log, 12 Dec 2026). The game\'s tooltip counts the return anyway (x' + (1 + homeward).toFixed(2) + '), and so does this page\'s hit and panel DPS. Link Pierce to have it land.');
        }
      }
    }

    let skyRep = 0;




    const skySheet121 = is121(GD) && bSwitch(GD, 'd18.FIX121.bSkySheet121', true) && sk.Delivery === 'Nova'
      || apiBuildAtLeast(GD, 124, '2026-12-22') && (sk.Delivery === 'Projectile' || sk.Delivery === 'Chain');
    const totemSky = shape === 'totem_support' && !totemAttack && activeSup.includes('skyfall') && (!o._sheetPass || skySheet121);
    const placedSky = (shape === 'trap_support' && !totemAttack && (res.supports || []).some(x => x.ok && lc(x.id) === 'skyfall')) || totemSky;

    if ((sk.Delivery === 'Skyfall' || shape === 'skyfall' || placedSky) && sk.Delivery !== 'Brand' && !ownClock) {
      for (const m of pickMods(mods, 'SkyfallRepeat', 'Flat')) if (applies(ctx, m)) { skyRep += m.v; use(m); }





      const ownFall = /From gem level (\d+), its strikes fall again [\d.]+ seconds later for (\d+(?:\.\d+)?)% of the damage/i.exec(sk.Description || '');
      if (ownFall && res.gem && res.gem.own >= +ownFall[1]) { skyRep += +ownFall[2]; res.notes.push(sk.Name + ': from gem level ' + ownFall[1] + ' its strikes fall again for ' + ownFall[2] + '% (the gem\'s own line; added to other second-fall lines).'); }

      skyRep = (apiBuildAtLeast(GD, 102, '2026-12-04T12') ? skyRep : Math.min(SKYFALL_REPEAT_CAP, skyRep)) / 100;
      if (skyRep > 0 && totemSky && !skySheet121 && !(sk.Delivery === 'Skyfall' || shape === 'skyfall')) res.totemSkyFight = true;
      if (skyRep > 0) res.notes.push('Skyfall falls again 0.4 s later for ' + Math.round(skyRep * 100) + '% of the damage' + (skyRep >= SKYFALL_REPEAT_CAP / 100 ? ' (the game caps this at ' + SKYFALL_REPEAT_CAP + '%)' : '') + ': the target is struck a second time each cast.');
    }
    const falls = skyRep > 0 ? 2 : 1;
    let perHitFactor = projWeight / projOnTarget * (1 + skyRep) / falls; // average share of a full hit per hit





    const arrowShare = projWeight / projOnTarget;

    const rainWaves = sk.Delivery === 'Rain' && sk.Rain && sk.Rain.Waves > 0 ? (res.coc && res.coc.attack ? 1 : sk.Rain.Waves) : 0;
    const hopper = mirage || flight, hops = mirage ? mirage.Hops : flights;



    const axeFromTrapTotem = bSwitch(GD, 'r95.META.bTrapRet69', is0569(GD)) && (res.totem || shape === 'trap_support' || shape === 'totem_support');


    const orbitHome = orbitOn && sk.bReturnFlight && !axeFromTrapTotem && swOn(GD, 'bOrbitTip113', () => apiBuildAtLeast(GD, 124, '2026-12-22'))
      ? (swOn(GD, 'bOrbitReturn', () => true) ? clamp(isFinite(+swAny(GD, 'fOrbitReturnShare113')) ? +swAny(GD, 'fOrbitReturnShare113') : 0.1, 0, 1) : 0) : null;
    if (orbitHome != null) res.notes.push('Orbit on ' + sk.Name + ': the sphere\'s way home deals ' + Math.round(orbitHome * 100) + '% of the hit, not a second whole cut (the game\'s sheet rule OrbitTip113 and the Orbit text).');
    const returnHits = sk.bReturnFlight ? (axeFromTrapTotem ? 1 + ruleNum(GD, 'r95.META.fTrapRetShare69', 0.5) : orbitHome != null ? 1 + orbitHome : 2) : 1;
    const strikes = (hopper ? hops : rainWaves || (typeof sk.Strikes === 'object' && sk.Strikes ? (sk.Strikes.Count || 1) : (+sk.Strikes || 1))) * returnHits;

    if (hopper) {
      const fin = hopper.FinalScale || 1;
      perHitFactor *= (hops - 1 + fin) / hops;
      res.notes.push(sk.Name + (mirage ? ' cuts ' : ' bursts ') + hops + ' times per use; the last ' + (mirage ? 'cut' : 'burst') + ' deals ' + Math.round(fin * 100) + '% (' + (hops - 1 + fin).toFixed(1) + ' full hits per use).');



      let ramp = 0; if (lc(skillId) === 'thousand_cuts') for (const m of pickMods(mods, 'CutRamp_SR29', 'Flat')) { ramp += m.v; use(m, 'flight ramp'); }
      if (ramp > 0 && hops > 1) {
        let s = 0; for (let k = 0; k < hops; k++) s += (k === hops - 1 ? fin : 1) * (1 + ramp * k / 100);
        const rk = s / (hops - 1 + fin);
        perHitFactor *= rk;
        res.notes.push('Milky Bushido Kote: each flight deals ' + ramp + '% more for every flight before it: x' + rk.toFixed(3) + ' over a use of ' + hops + ' flights (from the line\'s text, not checked in game).');
      }
    }


    const strikeFin = !hopper && !rainWaves && typeof sk.Strikes === 'object' && sk.Strikes && sk.Strikes.FinalScale > 0 && strikes > 1 ? sk.Strikes.FinalScale : 0;
    if (strikeFin) {
      perHitFactor *= (strikes - 1 + strikeFin) / strikes;
      res.notes.push(sk.Name + ' strikes ' + strikes + ' times per use; the last strike deals ' + Math.round(strikeFin * 100) + '% (' + (strikes - 1 + strikeFin).toFixed(1) + ' full hits per use). The finisher share is from the game\'s skill data; not checked in a fight.');
    } else if (returnHits > 1) res.notes.push(sk.Name + (returnHits === 1.5 ? ' thrown by a trap or totem cuts for 100% on the way out and 50% on the way back (patch 0.56.9).' : ' cuts the enemy twice per throw: on the way out and on the way back.'));
    else if (strikes > 1 && !rainWaves && !hopper) res.notes.push(sk.Name + ' strikes ' + strikes + ' times per use; every strike is counted at the full hit.');



    const echoTrap = shape === 'trap_support' && !totemAttack && repeats > 0 && !res.trapSky; // a Judgement trap's repeat lands its own strike (trapSky above)
    let hitsPerUse = o.hitsPerSecOverride > 0 ? 1 : (echoTrap || ownClock ? 1 : 1 + repeats) * projOnTarget * strikes * falls;




    let xh = null;



    const WORDN = { two: 'two', three: 'three', four: 'four' }, vaultN = { 2: 'two', 3: 'three', 4: 'four' }[sk.OnLandArrows];
    const mSheathe = /sheathe cut (\d+)% of it/i.exec(desc) || (sk.SheatheScale > 0 ? [0, Math.round(sk.SheatheScale * 100)] : null), mVault = /loosing (two|three|four) arrows[\s\S]*?each landing arrow deals (\d+)% of it and the gust (\d+)%/i.exec(desc) || (vaultN && sk.OnLandScale > 0 && WORDN[vaultN] ? [0, vaultN, Math.round(sk.OnLandScale * 100), 15] : null);
    if (sk.Channel && sk.Channel.bStrike && sk.Channel.StrikeScale > 0) xh = { n: 2, w: 1 + sk.Channel.StrikeScale, t: 'every turn also strikes one enemy for ' + Math.round(sk.Channel.StrikeScale * 100) + '% of the hit' };
    else if (mSheathe) xh = { n: 2, w: 1 + mSheathe[1] / 100, t: 'the sheathe cut lands again for ' + mSheathe[1] + '% of the hit' };
    else if (/cut again for half the damage/i.test(desc)) xh = { n: 2, w: 1.5, t: 'the sheathe cuts the enemy again for half the hit' };
    else if (mVault) { const na = { two: 2, three: 3, four: 4 }[mVault[1].toLowerCase()]; xh = { n: na + 1, w: na * mVault[2] / 100 + mVault[3] / 100, t: na + ' arrows at ' + mVault[2] + '% of the shown hit each and the gust at ' + mVault[3] + '%' }; }




    let mLone = /come back into that enemy as one extra strike, so a lone boss takes about (\d+)% more/i.exec(desc);




    if (!mLone && ruleNum(GD, 'r100.META.bChainBack100', 0) && String(ruleNum(GD, 'r100.META.ChainBackSkills100', '') || (GD.rules || {})['r100.META.ChainBackSkills100'] || '').split(',').map(s => lc(s.trim())).includes(lc(skillId)) && sk.ChainScale > 0) {
      let leaps = (sk.Chains || 0) + pierceChain; for (const m of pickMods(mods, 'Chains', 'Flat')) if (applies(ctx, m)) leaps += m.v;
      const per = sk.ChainScale * ruleNum(GD, 'r100.META.fChainBack100', 0);
      let sum = 0; for (let k = 0; k < Math.floor(leaps); k++) sum += Math.pow(0.9, k);
      if (leaps > 0 && per > 0) mLone = [0, +(sum * per * 100).toFixed(2)];
    }

    if (mLone && homewardNoPierce > 0) mLone = [0, +(mLone[1] * homewardNoPierce).toFixed(2)];




    const currentMod = modsOf(mods, 'UnbrokenCurrent').find(m => m.v > 0), currentId = lc(sk.Id || skillId);
    let unusedK = 1, ownBlows = 1; // ownBlows: the gem's own 7% strikes as CopyAdd121 blows (see copyK)
    const current = currentMod && !o._noStill && !notByHand && (GD.rules || {})['d20.ENGINE121.bCurrent121'] !== false && ['arc', 'zap', 'drain_life', 'thousand_sparks'].includes(currentId)
      && !(o.hitsPerSecOverride > 0) && !res.totem && shape !== 'totem_support' && shape !== 'trap_support' && !xh && !mLone;
    const ownUnused = /each unused chain adds (\d+(?:\.\d+)?)% of a hit to the last enemy/i.exec(desc);
    if (current) {






      let moreChains = 0;
      if (currentId !== 'drain_life' && currentId !== 'thousand_sparks' && swOn(GD, 'bCurrentAllChains123', () => false)) for (const m of pickMods(mods, 'Chains', 'Flat')) if (applies(ctx, m)) { moreChains += m.v; use(m, 'unused chains (Unbroken Current)'); }
      const n = currentId === 'thousand_sparks' ? 0 : (sk.Chains || 0) + moreChains, stacks = currentId === 'drain_life' || (currentId === 'thousand_sparks' && flights > 1) ? 5 : 0;
      const price = is121(GD) ? sq121(GD, 'fCopyPBlow121', 0.5) : 1, worth = 1 + 0.5 * n * price;
      if (n > 0 && currentId === 'drain_life') { hitsPerUse *= 1 + n; perHitFactor *= (1 + 0.5 * n) / (1 + n); }


      else if (n > 0) {
        if (ownUnused && is121(GD)) ownBlows = 1 + +ownUnused[1] * n / 100;
        unusedK = worth * ownBlows / (1 + price * (ownBlows - 1)); res.unusedChains = { chains: n, pct: 50 * price, k: unusedK };
      }
      if (stacks > 0) hitFactor *= 1 + 0.04 * stacks;
      use(currentMod, n ? 'strikes that come back' : 'Current');
      res.current = { returns: n, share: 0.5, stacks };
      res.notes.push('Unbroken Current: ' + [n ? 'on one enemy ' + n + ' unused ' + (currentId === 'drain_life' ? 'fork' : 'chain') + (n === 1 ? '' : 's') + ' strike' + (n === 1 ? 's' : '') + ' it again for 50% each, and extra blows count ' + Math.round(price * 100) + '% (patch 121; that it covers these is our reading), so the hits deal x' + worth.toFixed(2) + ( currentId === 'arc' ? ', in place of the gem\'s own 7% a chain' : '') : '',
        stacks ? 'Current is counted at its full ' + 4 * stacks + '% more damage' : ''].filter(Boolean).join('; ') + '. Only spells you cast yourself (from its text and the game log, not checked in a fight). The game\'s own sheet leaves it out (Copy stats, 20 Dec 2026), so it counts in the vs-enemy DPS only.');
    }
    const mUnused = !current && !xh && !mLone ? /each unused chain adds (\d+(?:\.\d+)?)% of a hit to the last enemy/i.exec(desc) : null;
    if (mUnused && !(o.hitsPerSecOverride > 0)) {



      const chains = sk.Chains || 0;
      if (chains > 0) {
        const w = 1 + chains * mUnused[1] / 100;
        unusedK = w; if (is121(GD)) ownBlows = w; res.unusedChains = { chains, pct: +mUnused[1], k: w };
        res.notes.push(sk.Name + ' on one enemy: its ' + chains + ' chain' + (chains === 1 ? '' : 's') + ' find no one to jump to, and each adds ' + mUnused[1] + '% of a hit to it = x' + w.toFixed(2) + ' on the hits (gem text; the game\'s skill panel counts it, tooltip 4 Dec 2026). Ailments are rolled from the hit itself.');
      }
    }


    if (!xh && mLone) xh = { n: 2, w: 1 + mLone[1] / 100, panelOff: !bSwitch(GD, 'r113.META.bLoneSheet247', false), t: 'with no other enemy in reach its leaps come back into this one as an extra strike of about ' + mLone[1] + '% of the hit' };




    if (!xh && sk.Winds117 && sk.Winds117.LineShare > 0 && sk.Winds117.MaxLines > 0 && !o._sheetPass && !auditOff('windsLines')) {
      const hand = o.barHand ? new Set([...o.barHand].map(lc)) : null;
      const movers = (ch.hotbar || []).filter(id => { const k = id && lc(id) !== lc(skillId) && GD.skills[lc(id)]; return k && ((k.Tags || []).includes('Movement') || k.Mirage) && (!hand || hand.has(lc(id))); });
      const life = sk.Winds117.LineLife > 0 ? sk.Winds117.LineLife : 4;
      const kept = movers.reduce((a, id) => { const cd = GD.skills[lc(id)].Cooldown; return a + (cd > 0 ? life / cd : sk.Winds117.MaxLines); }, 0);
      const lines = +Math.min(sk.Winds117.MaxLines, o.windsLines >= 0 ? o.windsLines : kept).toFixed(2);
      if (lines > 0) {
        res.windsLines = { lines, share: sk.Winds117.LineShare, from: movers.map(id => GD.skills[lc(id)].Name) };
        xh = { n: 1 + lines, w: 1 + lines * sk.Winds117.LineShare, t: 'it also cuts along the hanging paths of your Movement skills, ' + lines + ' up at a time (' + (res.windsLines.from.join(', ') || 'set by hand') + ' kept up), each at ' + Math.round(sk.Winds117.LineShare * 100) + '% of the hit; in the vs-enemy DPS only' };
      } else if (!o._barProbe) res.notes.push(sk.Name + ': no hanging paths counted (they come from your last ' + sk.Winds117.MaxLines + ' Movement skill uses within ' + sk.Winds117.LineLife + ' s' + (hand ? '; tick a Movement skill under the bar skills you cast by hand to count them' : ': no Movement skill on the bar') + ').');
    }
    if (xh && !(o.hitsPerSecOverride > 0)) {
      hitsPerUse *= xh.n; perHitFactor *= xh.w / xh.n; res.extraHits = { hits: xh.n, weight: xh.w };
      if (xh.panelOff) res.notes.push('The game\'s own skill panel does not count ' + sk.Name + '\'s extra strike, so its DPS reads about ' + Math.round((1 - 1 / xh.w) * 100) + '% lower than this sheet (tooltip, 11 Nov 2026).');
      res.notes.push(sk.Name + ': ' + xh.t + ' (' + xh.w.toFixed(2) + ' full hits per use). From the game\'s skill ' + (sk.Channel && sk.Channel.bStrike || !/sheathe cut|each landing arrow|cut again for half|come back into that enemy/i.test(desc) ? 'data' : 'text') + '; not checked in a fight.');
    }




    const steel = modsOf(mods, 'WheelOfSteel').find(m => m.v > 0);



    const steelUp = steel && res.homeward && !notByHand && ctx.tags.has('thrown') && !res.totem && shape !== 'trap_support' && shape !== 'arrow_totem' && !(o.hitsPerSecOverride > 0) ? Math.max(0, 0.8 - res.homeward.share) : 0;
    if (steelUp > 0 && (res.homeward.pierce || o._sheetPass)) {
      perHitFactor *= (1 + 0.8) / (1 + res.homeward.share); use(steel, 'the flight back');
      res.notes.push('Returning Steel: ' + sk.Name + ' already flies home, so the keystone only raises that return from ' + Math.round(res.homeward.share * 100) + '% to 80% (the game takes the larger share; program build 124).');
    }
    if (steel && !res.homeward && !notByHand && ctx.tags.has('thrown') && !sk.bReturnFlight && !(o.hitsPerSecOverride > 0) && !res.totem && shape !== 'trap_support' && shape !== 'arrow_totem') {
      hitsPerUse *= 2; perHitFactor *= 1.8 / 2; use(steel, 'the flight back');
      res.notes.push('Returning Steel: ' + sk.Name + ' flies back once and hits for 80% on the way back (x1.80 hits; from its text, not checked in game).');
    }




    if (sk.Delivery === 'Ground' && sk.Ground && sk.Ground.Duration > 0 && sk.Ground.Tick > 0 && !(o.hitsPerSecOverride > 0)) {
      let tickInc = 0; for (const m of pickMods(mods, 'TickRate', 'Inc')) if (applies(ctx, m)) { tickInc += m.v; use(m); }
      const every = sk.Ground.Tick / Math.max(0.1, 1 + tickInc / 100), ticks = sk.Ground.Duration / every, scale = sk.Ground.TickScale || 1;
      hitsPerUse *= ticks; perHitFactor *= scale;
      res.ground = { ticks, every, duration: sk.Ground.Duration, scale };
      res.notes.push(sk.Name + ': every tick of its ground is a hit, ' + +ticks.toFixed(1) + ' a cast (one every ' + +every.toFixed(2) + ' s for ' + sk.Ground.Duration + ' s' + (scale !== 1 ? ', each ' + Math.round(scale * 100) + '% of the hit' : '') + '; game log 26 Nov 2026). The game\'s skill panel counts one more, so it reads about ' + Math.round(100 / ticks) + '% higher. A ground laid before the last one ended keeps ticking too (game log 26 Nov 2026, two grounds).');
    }
    if (ownClock && repeats > 0) res.notes.push('Repeats add no hits here: ' + sk.Name + ' strikes on its own clock.');
    if (echoTrap) res.notes.push(res.trapRep ? 'Repeats on a Trap (game data 124): each repeat throws the next trap sooner (a throw every ' + res.trapRep.throw.toFixed(2) + ' s); your traps still stand under one cap (game log, 22 Dec 2026).' : gameName(GD, 'supports', 'spell_echo', 'Spell Echo') + ' on a Trap: the repeat throws another trap, but your traps stand under one cap, so it adds no strikes (Training Post, 11 Nov 2026).');


    if (sk.Delivery === 'Brand' && res.brand && res.brand.rate && repeats > 0 && !(o.hitsPerSecOverride > 0)) {




      const echoAdd = (res.brand.total != null || res.brand.trog) && apiBuildAtLeast(GD, 99, '2026-11-30T15') ? 1 : 3; // from data 101 the wand has no body total (trog), Echo still adds one Spark
      if (echoAdd === 3) brandEcho = repeats;
      const echoTotal = res.brand.total != null ? res.brand.total + repeats : ruleNum(GD, 'r80.CAPS.Sparks', 27);
      const sp = Math.min(echoAdd === 1 ? echoTotal / (res.brand.pool ? res.brand.pool.kinds : 1) : ruleNum(GD, 'r80.CAPS.Sparks', 27), res.brand.sparks + echoAdd * repeats * (res.brand.pool ? res.brand.pool.share : 1)); // the Echo body is part of this kind's max, so the shared pool splits it too
      usesPerSec = res.brand.rate(sp); useTime = 1 / usesPerSec; hitsPerUse = projOnTarget * strikes * falls;
      res.brand.sparks = sp;
      const spTxt = sp % 1 ? sp.toFixed(1) : sp;
      const echoName = gameName(GD, 'supports', 'spell_echo', 'Spell Echo');
      res.notes.push(echoAdd === 1 ? (res.brand.total != null ? echoName + " adds one more Spark (Wild Trog's Thunderchord: at most 9, 10 with " + echoName + "): " : echoName + " adds one more Spark (Wild Trog's Thunderchord, patch 101: no 9 Spark limit): ") + spTxt + ' Sparks in all (patch 99).' : (repSup > 0 ? echoName + ' adds ' : 'Repeats from your gear or passives add ') + repeats + ' more body of 3 Sparks: ' + spTxt + ' Sparks in all (the cast is not repeated).');
    }
    if (!(o.hitsPerSecOverride > 0)) perHitFactor *= repeatWeight;


    if (shape === 'totem_support' && repeats > 0 && !(o.hitsPerSecOverride > 0)) {
      perHitFactor *= (1 + ruleNum(GD, 'r81.SKILLBUGS.fTotemEchoScale', TOTEM_ECHO) * totemEchoW(GD, repeats)) / (1 + repeats); echoPriced = true;
      res.notes.push(gameName(GD, 'supports', 'spell_echo', 'Spell Echo') + ' on a Spell Totem: the totem\'s casts are echoed, each echo at ' + Math.round(ruleNum(GD, 'r81.SKILLBUGS.fTotemEchoScale', TOTEM_ECHO) * 100) + '% of the cast (patch notes 4 Nov; the echoes fire in a fight, log 9 Nov). The game\'s skill panel counts them too.');



    }




    let afterimages = 0;
    if (!(o.hitsPerSecOverride > 0) && isAttack && ctx.tags.has('melee')) {
      let n = 0; let ai = pickMods(mods, 'Afterimages', 'Flat').filter(m => applies(ctx, m)); for (const m of ai) n += m.v;
      const META = (GD.scaling && GD.scaling.Meta) || {};
      let moveDropped = 0;
      if (n > 0 && ctx.tags.has('movement') && !ctx.tags.has('channelling') && !(sk.Totem && sk.Totem.Kind === 'Ancestral')) {
        const named = m => (m.tags || []).some(t => lc(t) === 'movement');
        for (const m of ai) if (!named(m)) { moveDropped += m.v; use(m, 'Movement skills take only the Afterimage lines that name Movement'); }
        ai = ai.filter(named); n = 0; for (const m of ai) n += m.v;
        if (moveDropped) res.notes.push('Afterimages: ' + sk.Name + ' is a Movement skill, so only lines "on Movement Skills" count; the ' + moveDropped + ' from your Melee lines add' + (moveDropped > 1 ? '' : 's') + ' nothing (the game\'s texts; not checked in game).');
      }
      if (n > 0 && sk.Totem && sk.Totem.Kind === 'Ancestral') { for (const m of ai) use(m, 'the statue slams, not your swing'); res.notes.push('Afterimages: ' + sk.Name + ' is slammed by its statue, not by your swing, so it gets none (the game\'s text).'); }





      else if (n > 0 && ctx.tags.has('channelling') && !sw119(GD, 'd17.TREE119.bChannelAfterimage119')) res.notes.push('Afterimages: ' + sk.Name + ' is a Channelling skill, so it gets none (the game\'s rule).');
      else if (n > 0) {
        for (const m of ai) use(m);
        const cap = META.AfterimageCap || 3; afterimages = Math.min(cap, n); let pct = (META.AfterimageDamagePct || 40) / 100 * aiStackK; // aiStackK: the AiStack250 rule, at the repeats above




        let aiInc = 0; for (const m of pickMods(mods, 'AfterimageDamage', 'Inc')) if (applies(ctx, m)) { aiInc += m.v; use(m); }
        if (aiInc) {
          let wInc = 0, wSum = 0; for (const si of Object.values(res.scaleInfo || {})) if (si.scaledAvg > 0) { wInc += (si.inc || 0) * si.scaledAvg; wSum += si.scaledAvg; }
          const inc = wSum > 0 ? wInc / wSum : 0, k = Math.max(0, 1 + (inc + aiInc) / 100) / (1 + inc / 100);
          pct *= k;
          res.notes.push('Afterimages deal ' + aiInc + '% increased damage, added to your ' + Math.round(inc) + '% increased: each afterimage x' + k.toFixed(3) + '.');
        }






        const extra = is0564(GD) ? Math.max(0, n - cap) : 0, tail = ruleNum(GD, 'r90.METAFIX.fAfterimageTail90', 0.5);
        const blow = hitsPerUse / (1 + repeats), full = perHitFactor * hitsPerUse;
        aiTerm = (afterimages * pct + extra * pct * tail) * repeatWeight;
        hitsPerUse += afterimages * blow; perHitFactor = (full + (afterimages * pct + extra * pct * tail) * full / (1 + repeats)) / hitsPerUse;
        res.notes.push('Afterimages: ' + afterimages + (extra ? ' + ' + extra + ' past the cap, each adding ' + +(pct * tail * 100).toFixed(1) + '% of the blow to those swings' : n > afterimages ? ' (capped from ' + n + ')' : '') + ', each repeats the blow for ' + Math.round(pct * 100) + '% of its damage.');
      }
    }





    if (is081(GD) && o.spotterRamp !== false && res.totem && pickMods(mods, 'BallistaVolley76', 'Flat').length && ['rare', 'boss'].includes(o.enemyRarity || 'rare')) {
      let durInc = 0, durMore = 1;
      for (const m of pickMods(mods, 'SkillDuration', 'Inc')) if (applies(ctx, m)) { durInc += m.v; use(m); }
      for (const m of pickMods(mods, 'SkillDuration', 'More')) if (applies(ctx, m)) { durMore *= Math.max(0, 1 + m.v / 100); use(m); }




      const noExpire = modsOf(mods, 'Keystone').some(m => m.stat === 'Keystone' && m.mode === 'Flag' && (m.tags || []).includes('TotemNoExpire'));




      const eyrie = ascFlag('Asc71_EyrieWatch') && ((sk.Totem && sk.Totem.Kind === 'Ballista') || shape === 'arrow_totem');
      if (eyrie) {
        const longer = (((GD.dragon || {}).rules || {}).EyrieWatch || {}).Longer;
        durMore *= 1 + (Number.isFinite(longer) ? longer : 60) / 100;
      }
      const life = noExpire || eyrie ? Infinity : res.totem.baseLife * Math.max(0, 1 + durInc / 100) * durMore, rate = res.totem.shotsPerSec || 0;
      const SPOTTER_RAMP_MAX = spotterRampMax(GD);
      const capShot = SPOTTER_RAMP_MAX / SPOTTER_RAMP_PER + 1, toCap = rate > 0 ? (capShot - 1) / rate : Infinity;
      const shots = life * rate, endless = !Number.isFinite(shots);
      let avg;
      if (endless) avg = rate > 0 ? SPOTTER_RAMP_MAX : 0;
      else {


        const n = Math.max(1, shots), whole = Math.floor(n), c = capShot;
        const upTo = w => w <= c ? SPOTTER_RAMP_PER * w * (w - 1) / 2 : SPOTTER_RAMP_PER * c * (c - 1) / 2 + SPOTTER_RAMP_MAX * (w - c);
        avg = (upTo(whole) + (n - whole) * Math.min(SPOTTER_RAMP_MAX, SPOTTER_RAMP_PER * whole)) / n;
      }
      hitFactor *= 1 + avg / 100; res.spotterRamp = avg;
      res.spotterRampInfo = { life, shotsPerSec: rate, shots, toCap, noExpire, eyrie };
      res.notes.push("Bina's Spotter's Helm: each Ballista's shots in a row deal " + SPOTTER_RAMP_PER + '% more each (its own count, from 0 again for a new one), up to ' + SPOTTER_RAMP_MAX + '% from shot ' + capShot + '. ' + (endless
        ? (noExpire ? 'The Unfallen Ancestor: your Ballistas never expire, so each keeps its count: '
          : eyrie ? 'Eyrie Watch: placing one at your maximum refreshes them all (counted as the node says; a game test did not show it yet), so each keeps its count: '
          : 'Each Ballista keeps its count: ') + SPOTTER_RAMP_MAX + '% after ' + toCap.toFixed(1) + ' s, counted in full'
        : 'Each fires ' + rate.toFixed(2) + ' shots a second for ' + +life.toFixed(1) + ' s (' + Math.round(shots) + ' shots' + (toCap <= life ? ', ' + SPOTTER_RAMP_MAX + '% after ' + toCap.toFixed(1) + ' s' : ', never reaching ' + SPOTTER_RAMP_MAX + '%') + '): ' + avg.toFixed(1) + '% more on average over its life') + ' on a Rare or Guardian. Packs do not get it.');
    }




    const overF = ruleNum(GD, 'r107.TOTEMPOOL.fOverflow107', 0);
    if (totemOver > 0 && overF > 0) {
      const bowOver = !res.sparkOver && ((sk.Totem && sk.Totem.Kind === 'Ballista') || shape === 'arrow_totem');
      countFactor *= 1 + totemOver * overF;
      res.notes.push((res.sparkOver ? 'Spark limit: ' : shape === 'trap_support' && !sk.Totem ? 'Trap limit: ' : (sk.Totem && sk.Totem.Kind === 'Ballista') || shape === 'arrow_totem' ? 'Bow engine limit: ' : 'Totem limit: ') + totemOver + ' count' + (totemOver > 1 ? 's' : '') + ' past it, so ' + (bowOver ? 'every bow engine deals ' + Math.round(totemOver * overF * 100) + '% more (Ballista text; checked in game).' : 'each deals ' + Math.round(totemOver * overF * 100) + '% more (game launch log OverflowNG, build 102+; not checked in game).'));
    }


    const smokeBlows = sk.Delivery === 'Bomb' && sk.Ground && sk.Ground.Duration > 0 && sk.Ground.Tick > 0 && sk.Ground.TickScale > 0 ? 1 + sk.Ground.Duration / sk.Ground.Tick * sk.Ground.TickScale : 1;




    let copyK = 1, ailRepK = 1;
    if (is121(GD) && !(o.hitsPerSecOverride > 0)) {
      const pB = sq121(GD, 'fCopyPBlow121', 0.5), pR = sq121(GD, 'fCopyPRepeat121', 0.5);
      const ring = sk.Delivery === 'Orbit' && !!(res.orbitRing && res.orbitRing.count > 0), all = ownClock || echoTrap ? repFirst + aiTerm : repeatWeight * (1 + repeats) + aiTerm;






      const orbBlows = sk.Delivery === 'Orb' && res.orb && res.orb.every > 0 ? res.orb.live / res.orb.every : 0;
      const was = hitsPerUse * perHitFactor * (ring ? usesPerSec : 1), blows = auraBlows > 0 ? auraBlows : orbBlows > 0 ? orbBlows : sparkClock ? usesPerSec * hitsPerUse * (res.convSheetK || 1) : (echoPriced ? hitsPerUse / (1 + repeats) : all > 0 ? was / all : 1) * ownBlows * smokeBlows;
      const echoes = sparkClock ? 0 : (echoPriced ? aiTerm : Math.max(0, all - repFirst)) + brandEcho;
      const sustain = (ring || auraBlows > 0) && echoes > 0 && repFirst > 0 && swOn(GD, 'bSustainRep124', () => false);
      const blowsAll = sustain ? blows * (repFirst + echoes) / repFirst : blows, repK = sustain ? 1 : (repFirst + pR * echoes) / (repFirst + echoes);
      copyK = (1 + pB * Math.max(0, blowsAll - 1)) / Math.max(1, blowsAll) * repK;
      if (repK > 0 && repK < 1 && swOn(GD, 'bAilRep124', () => false)) ailRepK = 1 / repK;
      if (Math.abs(copyK - 1) > 1e-6) {
        res.copies = { blows, echoes, k: copyK };
        res.notes.push('Copies (patch 121): ' + (blows > 1.005 ? +blows.toFixed(2) + (ring ? ' strikes a second' : orbBlows > 0 ? ' icicles a second' : ' blows a use') : '') + (blows > 1.005 && echoes > 0 ? ' and ' : '') + (echoes > 0 ? 'repeats and Afterimages worth ' + +echoes.toFixed(2) : '') + ' count for less each, so every hit deals x' + copyK.toFixed(3) + ' (game log, 20 Dec 2026).');
      }
    }
    if (res.totem) Object.assign(res.totem, { share: countFactor, over: totemOver });

    if (res.homeward && res.homeward.own && res.homeward.pierce) {
      perHitFactor *= 1 + res.homeward.share;
      res.notes.push(sk.Name + ': each enemy takes one blade going out and one coming back, the return at ' + Math.round(res.homeward.share * 100) + '% of the hit (x' + (1 + res.homeward.share).toFixed(2) + ' on the hits and their ailments in a fight). Game log, 24 Dec 2026: "return hit blade_bloom ... at x0.50 of the hit". The game\'s skill panel leaves the return out.');
    }
    perHitFactor *= countFactor * shapeWeight;






    const strikePrice = placedPrice(GD, skillId), flat121 = on121(GD, 'd18.SQUISH121.bPlacedPrice121');
    const trapStrike = shape === 'trap_support' && !totemAttack && (isAttack || (flat121 && sk.Delivery !== 'Brand' && !res.trapSky));
    if (strikePrice > 0 && strikePrice !== 1 && (trapStrike || shape === (isAttack ? 'arrow_totem' : 'totem_support'))) {
      hitFactor *= strikePrice; res.strikePrice = strikePrice;
      res.notes.push('A ' + (shape === 'trap_support' ? 'trap' : 'totem') + ' strike of ' + sk.Name + ' deals ' + Math.round(strikePrice * 100) + '% of your own ' + (isAttack ? 'throw' : 'cast') + (flat121 ? ' (Patch 121: every trap and totem strike; game log, 20 Dec 2026).' : ' (the game\'s trap and totem price table).'));
    }




    for (const m of modsOf(mods, 'OathkinTime')) if (m.stat === 'OathkinTime') use(m, 'how long the Oathkin stays after a use');
    for (const m of modsOf(mods, 'OathkinPace')) if (m.stat === 'OathkinPace' && m.mode === 'Flat' && m.v > 0) {
      const placed = !!res.totem || shape === 'trap_support' || shape === 'arrow_totem' || shape === 'totem_support';
      if (placed || !isAttack || !(usesPerSec > 0) || o.hitsPerSecOverride > 0) { idle.add(m); continue; }



      const oathkinTip = apiBuildAtLeast(GD, 115, '2026-12-15T15') && bSwitch(GD, 'd14.BURNTRUST.bOathkinTip14', true);
      use(m, oathkinTip ? 'the Oathkin\'s shots' : 'the Oathkin\'s shots, in the vs-enemy DPS only');
      if ((o._sheetPass && !oathkinTip) || res.oathkin) continue;
      const time = (modsOf(mods, 'OathkinTime').find(x => x.stat === 'OathkinTime') || {}).v || 4, up = Math.min(1, time * usesPerSec);
      const k = 1 + m.v / 100 * up;
      res.oathkin = { pace: m.v, time, up, shotsPerSec: usesPerSec * (k - 1), k, sheet: oathkinTip };
      res.notes.push('Oathkin: your own shots keep it called' + (up < 1 ? ' ' + Math.round(up * 100) + '% of the time' : '') + ', and it fires ' + sk.Name + ' ' + res.oathkin.shotsPerSec.toFixed(2) + ' times a second (' + m.v + '% of your ' + (usesPerSec).toFixed(2) + ' uses a second), each a whole use at full damage. ' + (oathkinTip ? 'The game\'s tooltip counts these shots from Patch 115 (launch log, 15 Dec 2026).' : 'Counted in the vs-enemy DPS only: the game\'s tooltip leaves the Oathkin out (support hover, 11 Dec 2026).') + ' Pace matched the game log (Guardian Post, 11 Dec 2026).');
      usesPerSec *= k;
    }
    const hitsPerSec = usesPerSec * hitsPerUse;
    res.hits = { repeats, projectiles, projOnTarget, projWeight, perHitFactor, orbit: orbitOn, strikes, skyfallRepeat: skyRep, afterimages, hitsPerUse, hitsPerSec, fullHitsPerSec: hitsPerSec * perHitFactor };


    const hit = {}; let hitAvg = 0;
    for (const d of Object.keys(scaled)) { const a = scaled[d][0] * hitFactor * speedOverK * copyK, b = scaled[d][1] * hitFactor * speedOverK * copyK; hit[d] = { min: a, max: b, avg: (a + b) / 2 }; hitAvg += hit[d].avg; }
    res.hit = hit;
    res.hitAvg = hitAvg; res.hitAvgCrit = hitAvg * critFactor;
    res.sheetHitDps = hitAvg * critFactor * hitsPerSec * perHitFactor * unusedK * (res.convSheetK || 1); // convSheetK: the panel's half Convergence (see Convergence)






    if (mods.some(m => m.echoAuto)) {
      const kept = new Set();
      const mainEl = Object.keys(hit).filter(d => hit[d].avg > 0).sort((a, b) => hit[b].avg - hit[a].avg)[0];
      mods = mods.filter(m => !m.echoAuto || (m.echoAuto === mainEl && (kept.add(m.echoId), true)));
      if (kept.size) {
        res.echoAuto = [...kept];
        res.notes.push('Elemental Echo: your hits on a Rare or Guardian leave an echo of their main element (' + [...kept].map(id => (GD.blessings[id] || {}).Name || id).join(', ') + '), counted as up: 12% more damage of that element, grown by the Vow\'s effect (game log, 29 Nov 2026) (game build 92; untick an echo in the Damage settings to leave it out). The hit and the panel DPS shown are without it, as on the character sheet out of combat.');
      }
    }


    const lvl = o.enemyLevel || ch.level;
    const rarity = o.enemyRarity || 'rare';
    const isBoss = rarity === 'boss';
    const resist = {};
    for (const d of DT) resist[d] = o.enemyRes && o.enemyRes[d] != null ? o.enemyRes[d] : (d === 'Physical' ? 0 : Math.min(M.ResistMax, lvl * M.ResistPerLevel));






    {
      const from = +M.ResistRLFrom, per = +M.ResistPerRL, mx = +M.ResistRLMax, rl = guardianRL(GD, o, lvl);
      const add = per > 0 && rl > from ? Math.min(mx > 0 ? mx : Infinity, (rl - from) * per) : 0;
      if (add > 0) {
        for (const d of ['Fire', 'Cold', 'Lightning']) if (!(o.enemyRes && o.enemyRes[d] != null)) resist[d] += add;
        res.notes.push('Rupture ' + rl + ': enemies resist Fire, Cold and Lightning ' + +add.toFixed(2) + '% more (' + per + '% per Rupture Level past ' + from + ', at most ' + mx + '%; game log, 22 Nov 2026).');
      }
    }



    const GUARDIAN_RES_CAP = 75;
    let guardian = null;




    const idPct = (() => { for (const g of Object.values(GD.guardians || {})) for (const v of Object.values(g.identity || {})) if (v > 0) return v; return 20; })();
    const identity = {};
    if (isBoss) for (const [E, sign] of [[o.guardianStrong, 1], [o.guardianWeak, -1]]) {
      if (!E || !DT.includes(E) || (o.enemyRes && o.enemyRes[E] != null) || identity[E] != null) continue;
      identity[E] = sign * idPct; resist[E] += identity[E];
    }
    if (Object.keys(identity).length) {
      guardian = { identity };
      res.notes.push('Guardian strong / weak element: ' + Object.entries(identity).map(([E, v]) => E + ' ' + (v > 0 ? '+' : '') + v + '%').join(', ') + ' resistance, added to its level resistance and colour (checked in the game, 12 Nov 2026).');
    }
    if (isBoss && o.guardianElement && DT.includes(o.guardianElement) && !(o.enemyRes && o.enemyRes[o.guardianElement] != null)) {
      const E = o.guardianElement;
      const variant = o.guardianVariantResist != null ? +o.guardianVariantResist : 40;
      const ward = o.guardianWard != null ? +o.guardianWard : wardAt(GD, lvl);
      resist[E] = Math.min(GUARDIAN_RES_CAP, resist[E] + variant + ward);
      guardian = Object.assign(guardian || {}, { element: E, variant, ward, resist: resist[E] });
      res.notes.push('Guardian element ' + E + ': its colour variant resists ' + E + ' ' + variant + '% more' + (ward ? ' and its Ward ' + ward + '% more' : '') + ' (' + resist[E] + '% in all, before penetration; a Guardian resists at most ' + GUARDIAN_RES_CAP + '%).');
    }
    for (const E of Object.keys(identity)) resist[E] = Math.min(GUARDIAN_RES_CAP, resist[E]);
    const pen = {}; DT.forEach(d => pen[d] = 0);
    for (const m of pickMods(mods, 'Penetration', 'Flat')) {
      const { types, conds } = splitTags(m.tags);
      if (!condsOk(ctx, conds)) continue;
      let hit1 = false; for (const d of (types.length ? types : DT)) { pen[d] += m.v; if (ctx.dealt.has(d)) hit1 = true; }
      if (hit1) use(m);
    }
    const armour = o.enemyArmour != null ? o.enemyArmour : lvl * M.ArmourPerLevel;




    let curseEffInc = 0;
    for (const m of pickMods(mods, 'CurseEffect', 'Inc')) { curseEffInc += m.v; use(m); }

    const woeMinK = pickMods(mods, 'WoeEffectPerMinion', 'Flat').length && Object.entries(o.curses || {}).some(([id, cfg]) => cfg && cfg.on && (GD.curses[id] || {}).Kind === 'Woe')
      ? woePerMinionK(GD, mods, minionsHeld(GD, ch, o), use, res) : 1;
    const curseRows = [];
    for (const [id, cfg] of Object.entries(cursesWithBanner(GD, ch, mods, o, res))) { // the ticked curses, plus a War Banner a line plants
      const c = GD.curses[id]; if (!c || !cfg || !cfg.on) continue;

      const tough = (rarity === 'rare' || isBoss) && c.Tough && c.Tough.Holds ? (c.Tough.Cap || 0) : 0;







      const dreadCap = (isBoss ? Math.max(c.Dread ? c.Dread.BossCap || c.Dread.Cap || 0 : 0, tough, auraBossDread(GD, ch, c, o, isBoss)) : c.Dread ? c.Dread.Cap : 0) + (c.Dread ? bannerValourMax(GD, ch, c, mods) : 0) + (c.Kind === 'Mark' ? pickMods(mods, 'MarkMax', 'Flat').reduce((a, m) => a + m.v, 0) : 0);

      const aura = c.Dread && woeAuraOn(GD, ch, c, o);
      const dread = +cfg.dread > 0 ? +cfg.dread : aura ? Math.max(dreadCap, tough) : tough;
      const stack = stackRow(c, dread, dreadCap, mods, isBoss, bannerGuardianValour(GD, ch, c));
      const dreadPct = !stack && c.Dread && dread ? Math.min(dread, dreadCap) * c.Dread.EffectPct : 0;
      const unr = unravelStacks(c, cfg);




      const woeSups = c.Skill && lc(c.Skill) === lc(skillId) && o.supportsOverride ? o.supportsOverride : ((ch.sockets || []).find(s => c.Skill && lc(s.skill) === lc(c.Skill)) || {}).supports || [];
      let curseMore = 0;
      for (const sid of woeSups) for (const m of ((GD.supports[lc(sid)] || {}).Mods || [])) if (m.Stat === 'CurseMore' && m.Mode === 'Flat') curseMore += m.Value;






      const echoCurse = woeSups.some(sid => lc(String(sid).replace('@granted', '')) === 'spell_echo') ? SPELL_ECHO_CURSE : 1;




      const curseSk = c.Skill && GD.skills[lc(c.Skill)];
      const curseLv = curseSk && (c.Kind === 'Woe' || c.Kind === 'Sentence') && apiBuildAtLeast(GD, 118, '2026-12-17T10') ? levelBonus(curseSk, curseSk.Kind === 'Gem', mods, GD) : 0;
      const curseLvK = curseLv > 0 ? Math.pow(1.04, curseLv) : 1;
      const isMark = stack && c.Kind === 'Mark', woeK = c.Kind === 'Woe';
      const effPool = isMark ? 1 + stack.inc / 100 : curseEffK(GD, curseIncFor(GD, c, curseEffInc, mods), dreadPct);
      const effParts = [isMark ? 1 : 1 + curseMore / 100, !isMark && woeK ? woeMinK : 1, echoCurse, curseLvK, woeK ? swornResonance(GD, ch, c, o) : 1]; // each multiplied until Patch 121, added from it (curseBoost)
      const effBoss = !isMark && isBoss ? curseBossK(GD, c) : 1;
      const eff = unr ? 1 : curseBoost(GD, effPool, effParts) * effBoss;




      const why = unr ? { unravel: unr, per: Object.values(c.ElementTakenPct || {})[0] || 0 } : stack && c.Kind === 'Mark' ? { per: c.TakenPct || 0, inc: stack.inc, echo: echoCurse } : { inc: curseIncFor(GD, c, curseEffInc, mods), dreadPct, more: curseMore, minK: c.Kind === 'Woe' ? woeMinK : 1, boss: isBoss ? curseBossK(GD, c) : 1, echo: echoCurse, lv: curseLv, lvK: curseLvK, reson: c.Kind === 'Woe' ? swornResonance(GD, ch, c, o) : 1, adds: is121(GD) };


      const row = { id, kind: c.Kind || '', name: c.Name, taken: (stack ? stack.base : c.TakenPct || 0) * eff, elem: {}, eff, why, dread: unr ? unr : stack ? stack.n : dreadPct ? dreadPct / c.Dread.EffectPct : 0, dreadCap, aura: !!aura, more: curseMore,





        dot: (c.DotTakenPct || 0) * (c.Kind === 'Sentence' && !unr && is121(GD) ? curseBoost(GD, effPool, effParts.concat(woeMinK)) * effBoss : eff * (c.Kind === 'Sentence' ? woeMinK : 1)) };
      for (const [d, v] of Object.entries(c.ElementTakenPct || {})) row.elem[d] = v * eff * (unr || 1);

      if (c.ChaosTakenPct) row.elem.Chaos = c.ChaosTakenPct * eff;


      row.resDown = {}; for (const [d, v] of Object.entries(c.ResistDown || {})) row.resDown[d] = v * eff;
      curseRows.push(row);
    }
    const takenFor = (rows, d) => rows.reduce((p, r) => p * (1 + (r.taken + (r.elem[d] || 0)) / 100), 1);




    let woeExtra = 0; for (const m of pickMods(mods, 'CurseLimit', 'Flat')) { woeExtra += m.v; use(m); }




    const LIMIT = { Sentence: 1, Woe: 2 + woeExtra };
    const hitTotal = Object.values(hit).reduce((a, h) => a + h.avg, 0) || 1;


    const laysDot = !!hit.Poison || ['PoisonChance', 'BleedChance', 'IgniteChance'].some(st => mods.some(m => m.stat === st && m.v > 0)) || (A.IgniteChance > 0 && !!hit.Fire);


    const laysPoison = !!hit.Poison || mods.some(m => m.stat === 'PoisonChance' && m.v > 0);
    const worth = r => Object.keys(hit).reduce((a, d) => a + hit[d].avg / hitTotal * (r.taken + (r.elem[d] || 0) + (r.resDown[d] || 0)), 0) + (laysDot ? (r.dot || 0) / 2 : 0) + (laysPoison ? (r.elem.Poison || 0) / 2 : 0);
    const kindOf = r => (GD.curses[r.id] || {}).Kind || '';
    let activeCurses = [];
    for (const kind of new Set(curseRows.map(kindOf))) {
      const rows = curseRows.filter(r => kindOf(r) === kind).sort((a, b) => worth(b) - worth(a));
      activeCurses.push(...(LIMIT[kind] ? rows.slice(0, LIMIT[kind]) : rows));
    }




    let markArmy = false; // the Marks counted are laid by the hero's minions (Called Shot's share)
    let marks = 0, markPct = 0, markHeld = 0, markAll = 0; // markAll: how many Marks "all your Marks" is for the Marks counted here
    let markAnyHit = false; // a Mark line that is not a linked support (tree, gear: "Your hits put a Hunter's Mark") marks every hit
    for (const m of pickMods(mods, 'MarkOnHit', 'Flat')) if (applies(ctx, m)) { marks += m.v; use(m); if (!/^Support · /.test(m.src || '')) markAnyHit = true; }
    if (marks > 0) {
      const t = markText(GD);
      const per = t ? +t[1] : 1.4; let cap = t ? +t[2] : 10;
      for (const m of pickMods(mods, 'MarkMax', 'Flat')) { cap += m.v; use(m); }
      if (isBoss && !is0568(GD)) cap *= 2; // 0.56.8: "no longer doubles on Guardians and Uniques"
      let eff = 0; for (const m of pickMods(mods, 'MarkEffect', 'Inc')) { eff += m.v; use(m); }


      const held = hitsPerSec * marks >= 1 / 3 ? cap : 0;
      markHeld = held; markAll = cap;




      markPct = held * per * (1 + eff / 100);







      if (coc && coc.counted && !markAnyHit && trigMarkHalf(GD)) { markPct *= minionEngShare(GD) || 0.5; res.notes.push('Hunter\'s Marks from a triggered skill count at half strength (Patch 108).'); }
    }
    if (!markPct) { const am = armyMarkPct(GD, ch, mods, use); if (am > 0) { markArmy = true; markPct = am; markHeld = armyMarkPct.cap; markAll = armyMarkPct.cap; res.notes.push('Hunter\'s Marks from your minions (Hunter\'s Mark Support on a summon gem): the enemy takes ' + +am.toFixed(1) + '% more damage at ' + armyMarkPct.cap + ' Marks' + (bSwitch(GD, 'r113.META.bMinionMark234', false) ? ' (a minion-laid Mark counts half since game data 92; not checked in game).' : ' (Guardian debuff in the game, 23 Nov 2026).')); } }


    const markRow = activeCurses.find(r => r.kind === 'Mark');
    if (markRow && markPct > 0) {
      if (markRow.taken >= markPct) { markArmy = false; markPct = 0; markHeld = markRow.dread; markAll = markRow.dreadCap; } else activeCurses = activeCurses.filter(r => r !== markRow);
    } else if (markRow) { markHeld = markRow.dread; markAll = markRow.dreadCap; }
    res.marks = markPct ? { pct: markPct } : null;






    if (res.crit && isSpell && critChance > 0 && activeCurses.some(r => lc(r.id) === 'woe_of_faltering')) {
      let fal = 0; for (const m of pickMods(mods, 'SpellCritVsFaltering113')) if (applies(ctx, m)) fal += m.v;
      if (fal) res.crit.vsEnemy = Math.min(95, critChance + fal * (1 + critInc / 100) * critMore);
    }




    if (bSwitch(GD, 'r113.ATTACK3.bTollSentence126', false) && (ch.hotbar || []).some(id => lc(id) === 'toll_of_dread') && activeCurses.some(r => r.kind === 'Sentence'))
      res.notes.push('Toll of Dread ends your Sentence on the enemies it hits and gives you its charge (game build 92). The Sentence is counted as cast again right away; if you leave it off after a Toll, its bonus is lost for that time.');




    if (lc(sk.Id || skillId) === 'toll_of_dread' && apiBuildAtLeast(GD, 99, '2026-11-30T15')) {
      const per = +((/(\d+(?:\.\d+)?)% more per Dread/.exec(sk.Description || '') || [])[1] || 10);
      const tollShare = apiBuildAtLeast(GD, 109, '2026-12-09'), allWoes = activeCurses.filter(r => r.kind === 'Woe').map(r => r.dread || 0).sort((a, b) => b - a);
      const woes = tollShare ? allWoes : allWoes.slice(0, 2);
      const dreadSum = woes.reduce((a, b) => a + b, 0) * (tollShare && woes.length > 2 ? 2 / woes.length : 1);
      if (dreadSum > 0) {
        const k = 1 + per / 100 * dreadSum;
        hitAvg = 0; for (const d of Object.keys(hit)) { hit[d].min *= k; hit[d].max *= k; hit[d].avg *= k; hitAvg += hit[d].avg; }
        res.tollDread = { dread: dreadSum, more: k };
        res.notes.push('Toll of Dread: ' + per + '% more per Dread on the enemy\'s Woes, ' + +dreadSum.toFixed(1) + ' Dread on ' + woes.length + ' Woe' + (woes.length === 1 ? '' : 's') + ' = x' + k.toFixed(2) + ' against the enemy (gem text, game data 99; ' + (tollShare ? 'three or more Woes each count at 2 / their number, the game\'s rule line TollWoes109' : 'three or more Woes count as two') + '). The Toll then removes those Woes; they are counted as cast again.');
      } else res.notes.push('Toll of Dread deals ' + per + '% more per Dread on the enemy\'s Woes (game data 99): tick your Woes in the enemy setup to count it.');
    }




    let spotterInc = 0;
    if (markHeld > 0) for (const m of pickMods(mods, 'Feed85Exp_MarkStacks', 'Flat')) {
      use(m, 'shock effect per Mark'); spotterInc += m.v * markHeld;
      mods.push({ stat: 'ShockEffect', mode: 'Inc', tags: [], v: m.v * markHeld, v2: 0, local: false, src: (m.src || 'Storm Spotter') + ' (' + m.v + '% x ' + markHeld + ' Marks)', key: m.key });
      res.notes.push('Storm Spotter: your Shocks have ' + +(m.v * markHeld).toFixed(1) + '% increased effect (' + m.v + '% for each of the ' + markHeld + ' Hunter\'s Marks on the enemy). Best guess from the line\'s text; not checked in game.');
    }


    const golemB = golemBlessing(GD, ch, sk, o, mods, attr);
    const golemTaken = golemB && golemB.taken > 0 ? 1 + golemB.taken / 100 : 1;

    res.golemArmourPct = golemB && golemB.parts ? +golemB.parts.ArmourPct || 0 : 0;
    if (golemTaken !== 1) res.notes.push('Your ' + golemB.name + ' makes enemies near it take ' + +golemB.taken.toFixed(2) + '% more damage (counted as if it is always within 9 m of the enemy).');



    const extraTaken = (1 + (o.extraTakenPct || 0) / 100) * (1 + markPct / 100) * golemTaken;




    const hallowBest = hallowSrc.reduce((b, s) => s.taken > (b ? b.taken : 0) ? s : b, null);
    const groundPct = hallowBest ? hallowBest.taken : 0;

    const groundTaken = groundPct && takenRule(GD, isBoss) !== 'add' && takenRule(GD, isBoss) !== 'kinds' ? 1 + groundPct / 100 : 1;
    res.hallowed = { sources: hallowSrc, best: hallowBest, taken: groundTaken, crit: cannotCrit ? 0 : hallowCrit, critBefore: critBase };
    if (o.enemyHallowedGround) res.notes.push(hallowBest
      ? 'Hallowed ground: the enemy takes ' + +hallowBest.taken.toFixed(1) + '% more damage from your hits (' + hallowBest.name + (hallowBest.half ? ', half outside the Paladin' : '') + '). Only your strongest hallowed ground counts, on top of your curses (game log 14 Nov, on a Guardian).' +
        (!(ch.hotbar || []).map(lc).includes('consecrated_ground') && hallowBest.name === (GD.skills.consecrated_ground || {}).Name ? ' Consecrated Ground is not on your skill bar: counted anyway, as ticked.' : '') +
        (hallowCrit && cannotCrit ? ' Its critical strike chance reaches only the hits your skill triggers (pillars, bursts, Aftershock): the skill itself cannot crit (game log, 11 Dec 2026).' : hallowCrit ? ' Your hits on it get +' + +hallowCrit.toFixed(1) + '% critical strike chance, added after your increased crit (' + +critBase.toFixed(1) + '% becomes ' + +critChance.toFixed(1) + '%).' : '')
      : 'Hallowed ground: none of your skills or Dragonling nodes makes hallowed ground, so no extra damage taken is counted.');



    let maimPct = 0;
    for (const m of pickMods(mods, 'MaimOnHit', 'Flat')) if (applies(ctx, m)) { maimPct += m.v; use(m); }



    if (ascFlag('Asc71_FaultLines') && ctx.tags.has('slam')) {
      const fl = +((((GD.dragon || {}).rules || {}).FaultLines || {}).Maim) || 12;
      if (fl > maimPct) { maimPct = fl; res.notes.push('Fault Lines: your Slams Maim the enemy (best guess from the node text, not checked in game).'); }
    }
    if (maimPct) res.notes.push('Maim: the enemy takes ' + maimPct + '% more Physical damage from your hits' + (apiBuildAtLeast(GD, 102, '2026-12-04T12') ? ' in a fight (the game\'s skill panel leaves it out from build 102).' : ' (the game\'s skill panel counts it too).'));





    let exposePct = 0, exposeOwn = false; // exposeOwn: this skill's own Trap / Bomb hits carry it (its Poisons then do too, see poisonDps)
    if (ascFlag('Asc71_FirstStrike') && !o.noShadeWyrm) {
      const FS = (((GD.dragon || {}).rules || {}).FirstStrike) || {};
      const xp = +FS.ExposePct || 0, xs = +FS.ExposeSeconds || 4;
      const trapSock = s => (s.supports || []).some(x => lc(String(x).replace('@granted', '')) === 'trap_support') && !(s.supports || []).some(x => TRAP_HOSTS.includes(lc(String(x).replace('@granted', ''))));


      const bombToo = ascFlag('D119_BombExpose'), isBomb = k => bombToo && !!k && (k.Tags || []).includes('Bomb');
      const selfTrap = isBomb(sk) || shapeIds.includes('trap_support') && !totemAttack && !shapeIds.some(id => TRAP_HOSTS.includes(id));
      const ownKeeps = selfTrap && hitsPerSec * xs >= 1;
      const helper = (ch.hotbar || []).filter(id => id && lc(id) !== lc(skillId)).find(id => isBomb(GD.skills[lc(id)]) || (ch.sockets || []).some(s => lc(s.skill || '') === lc(id) && trapSock(s)));
      const name = dragonFlagName(GD, 'Asc71_FirstStrike', 'Shade Wyrm');
      if (xp > 0 && (ownKeeps || helper)) {
        exposePct = xp; exposeOwn = ownKeeps;
        res.notes.push(name + ': ' + (ownKeeps ? (isBomb(sk) ? 'your bomb hits' : 'your trap hits') : 'the ' + (isBomb(GD.skills[lc(helper)]) ? 'bomb' : 'trap') + ' hits of ' + ((GD.skills[lc(helper)] || {}).Name || helper) + ' (on your bar, counted as hitting at least every ' + xs + ' s)') + ' Expose the enemy: it takes ' + xp + '% more damage from your hits (node text and the game\'s rule file, game data 102; counted with Maim as vulnerability, not checked in game).');
      } else if (xp > 0) res.notes.push(name + ': ' + (selfTrap ? 'this ' + (isBomb(sk) ? 'bomb' : 'trap') + ' hits less than once every ' + xs + ' s and no other Trap skill is on your bar' : 'no Trap skill on your bar (a skill linked to Trap Support, no totem)') + ', so its Expose (' + xp + '% more damage taken from your hits) is not counted.');
    }




    const rule = takenRule(GD, isBoss); // 'add' from data build 82; else scaling.json Meta.bGuardianStrongestTaken (true from data build 73)
    const strongestTaken = rule === true;


    let barIds = null; const barSheets = new Map();
    const barOthers = () => {
      if (barIds) return barIds;
      barIds = new Map();
      for (const id of ch.hotbar || []) if (id) barIds.set(lc(id), id);
      for (const s of ch.sockets || []) if (s.conduit && barIds.has(lc(s.skill)) && !barIds.has(lc(s.conduit))) barIds.set(lc(s.conduit), s.conduit);
      barIds.delete(lc(skillId));
      for (const lid of [...barIds.keys()]) { const k = GD.skills[lid]; if (!k || isSummon(k) || !((k.Tags || []).includes('Attack') || k.SpellMin > 0)) barIds.delete(lid); }
      return barIds;
    };




    const barHand = o.barHand ? new Set([...o.barHand].map(lc)) : null;
    const handOut = (lid, r) => !!barHand && !(r && r.coc) && !barHand.has(lid);

    const barEarly = new Map();
    const barSheet = (lid, id, early) => {
      if (barSheets.has(lid)) return barSheets.get(lid);
      if (early && barEarly.has(lid)) return barEarly.get(lid);
      const ho = Object.assign({}, o, { _barProbe: true, _panelPass: true, _risen: true, _col: col, _gfHeld: gfHeld });
      if (early) ho._early = true;
      for (const k of ['supportsOverride', 'gemLevel', 'projOnTarget', 'totemCount', 'hitsPerSecOverride', 'castsPerSecOverride', 'conduit', 'coc', 'cocSource']) delete ho[k];


      const memo = o._searchMemo, mk = memo && memo.col === col ? 'bar|' + id + '|' + JSON.stringify(Object.keys(ho).sort().filter(k => k !== '_col' && k !== '_searchMemo').map(k => [k, ho[k] instanceof Set ? [...ho[k]].sort() : ho[k]])) : null;
      if (mk && memo.map.has(mk)) { const r = memo.map.get(mk); (early ? barEarly : barSheets).set(lid, r); return r; }
      const r = calcSkill(GD, ch, id, ho); (early ? barEarly : barSheets).set(lid, r); if (mk) memo.map.set(mk, r); return r;
    };




    const UNR = ['Fire', 'Cold', 'Lightning'].concat((GD.curses || {}).unravel_poison ? ['Poison'] : []);
    const unravel = {}, unravelFrom = {};
    if (isSpell && !o.noUnravel && pickMods(mods, 'UnravelOnHit', 'Flat').some(m => applies(ctx, m) && (use(m), true)) && hitsPerSec >= 0.25) {
      for (const d of UNR) {
        const c = (GD.curses || {})['unravel_' + d.toLowerCase()]; if (!c || !hit[d] || !(hit[d].avg > 0)) continue;
        unravel[d] = ((c.ElementTakenPct || {})[d] || 0) * ((c.Dread || {}).Cap || 0);
      }
    }
    if (!o.noUnravel && !o._barProbe && o.barShock !== false && !isSummon(sk) && UNR.some(d => !unravel[d] && hit[d] && hit[d].avg > 0)) {

      const anyWide = (col.mods || []).some(m => m.stat === 'UnravelOnHit');
      for (const [lid, id] of barOthers()) {
        const k = GD.skills[lid]; if (!k || (k.Tags || []).includes('Attack') || !(k.SpellMin > 0)) continue;
        const sock = (ch.sockets || []).find(s => lc(s.skill) === lid);
        if (!anyWide && !(sock && (sock.supports || []).some(x => lc(String(x).replace('@granted', '')) === 'unravel_support'))) continue;
        const r = barSheet(lid, id, true);
        if (!r || r.error || r.unsupported || !r.unravel) continue;
        if (handOut(lid, r)) continue; // a hand-cast spell the player did not name (o.barHand above)
        for (const d of Object.keys(r.unravel)) if (!unravel[d] && hit[d] && hit[d].avg > 0) { unravel[d] = r.unravel[d]; unravelFrom[d] = k.Name || id; }
      }
    }


    const unrTyped = new Set(); for (const r of activeCurses) if (r.kind === 'Unravel') for (const d of Object.keys(r.elem)) unrTyped.add(d);
    const unrOf = d => unrTyped.has(d) ? 0 : unravel[d] || 0;
    {
      const ks = Object.keys(unravel).filter(d => !unrTyped.has(d));
      if (ks.length) res.notes.push('Unravel: the enemy takes ' + ks.map(d => +unravel[d].toFixed(1) + '% more ' + d.toLowerCase() + (unravelFrom[d] ? ' (stacks laid by ' + unravelFrom[d] + ' on your bar)' : '')).join(', ') + ' damage at full stacks (counted for this skill\'s hits, added with your other "takes more damage" effects; ailments left out' + (ks.includes('Poison') ? ', except Poison ticks, which take Poison Unravel' : '') + ').');
    }
    res.unravel = Object.keys(unravel).length ? unravel : null;
    res.unravelFrom = Object.keys(unravelFrom).length ? unravelFrom : null;
    const golemTakenAll = golemTaken, markPctAll = markPct;
    const marksOnDot = apiBuildAtLeast(GD, 112, '2026-12-12T03'); // Marks on ticks and in the Ignite's roll: see markV in takenOf




    const takenOf = (d, phys, dot, nohit, skipKind, igRoll) => {

      const onHit = !dot && !nohit;




      const unrTick = dot && d === 'Poison' && !!(GD.curses || {}).unravel_poison, unrIn = onHit || unrTick;
      const rowsIn = activeCurses.filter(r => r.kind !== skipKind && (onHit || r.kind !== 'Unravel' || (unrTick && r.elem && r.elem.Poison > 0)));

      const golemTaken = igRoll ? 1 : golemTakenAll, markPct = igRoll && !marksOnDot ? 0 : markPctAll;


      const markV = dot && !marksOnDot ? 0 : markPct;
      const extras = [o.extraTakenPct || 0, markV]; if (phys) extras.push(maimPct);
      if (unrIn && unrOf(d)) extras.push(unrOf(d));
      if (onHit && exposePct) extras.push(exposePct); // Shade Wyrm's Expose: hits only


      if (rule === 'kinds') {



        const golemOnNohit = apiBuildAtLeast(GD, 96, '2026-11-28');
        const vuln = [o.extraTakenPct || 0].concat(phys ? [maimPct] : [], golemTaken - 1 && (!nohit || golemOnNohit) ? [(golemTaken - 1) * 100] : [], onHit && groundPct ? [groundPct] : [], onHit && exposePct ? [exposePct] : []);





        return curseTakenK(rowsIn, d, dot, 'kinds', [{ k: 'mark', v: markV }, { k: 'elem', v: unrIn ? unrOf(d) : 0 }].concat(vuln), curseOpts(GD));
      }
      if (rule === 'add') return curseTakenK(rowsIn, d, dot, 'add',extras.concat(golemTaken - 1 ? [(golemTaken - 1) * 100] : [], onHit && groundPct ? [groundPct] : []));




      return curseTakenK(rowsIn, d, dot, strongestTaken, extras) * golemTaken;
    };
    if (rule === 'kinds') {
      res.notes.push('"Takes more damage" effects (patch 84): the same kind adds, different kinds multiply. The game names five kinds: Woes, Sentences, Marks with the War Banner, the shock family, and vulnerability (game log, build 84). We count Maim, the venom golem and hallowed ground as vulnerability and Unravel with the Woes: not checked in game yet.');
    }
    if (rule === 'add') {
      const n = activeCurses.filter(r => r.taken > 0 || r.dot > 0 || Object.values(r.elem).some(v => v > 0)).length + (o.extraTakenPct > 0) + (markPct > 0) + (maimPct > 0) + (golemTaken > 1) + (groundPct > 0);
      if (n > 1) res.notes.push('"Takes more damage" effects: your ' + n + ' sources add together into one bonus (patch 82: "All takes more damage effects add together now, bosses included"). Counted with the venom golem and hallowed ground in that sum and shock apart; not checked in game yet.');
    }
    if (strongestTaken) {
      const n = activeCurses.filter(r => r.taken > 0).length + (o.extraTakenPct > 0) + (markPct > 0) + (maimPct > 0);

      const typed = activeCurses.filter(r => !(r.taken > 0) && (r.dot > 0 || Object.values(r.elem).some(v => v > 0))).map(r => r.name);
      const mixed = activeCurses.filter(r => r.taken > 0 && (r.dot > 0 || Object.values(r.elem).some(v => v > 0))).map(r => r.name);
      if (mixed.length) res.notes.push('Guardian: ' + mixed.join(', ') + ' counts at its biggest line in that choice, for all your damage (its lines do not add there; game logs 17 Nov).');
      if (n > 1) res.notes.push('Guardian: only your strongest "takes more damage" effect counts (patch 73), so of your ' + n + ' sources only the biggest is counted here.' + (golemTaken > 1 ? ' The venom golem is not one of them: it multiplies on top (game log 13 Nov).' : ''));
      if (typed.length && (n > 0 || typed.length > 1)) res.notes.push('Guardian: typed lines (' + typed.join(', ') + ': more Physical / elemental damage, more damage from Bleed, Poison and Ignite) are not part of that choice and multiply on top (game logs 16 Nov).');
    }
    const enemy = { level: lvl, rarity, resist, pen, armour, guardian, curses: curseRows, activeCurses: activeCurses.map(r => r.id), curseEffInc };
    res.enemy = enemy;
    const mitig = {};
    for (const d of DT) {


      const down = activeCurses.reduce((a, r) => a + (r.resDown[d] || 0), 0), base = resist[d] - down;




      const physPenArm = d === 'Physical' && apiBuildAtLeast(GD, 115, '2026-12-15T15');
      const effRes0 = physPenArm ? base : o.penFloor ? Math.min(base, Math.max(0, base - pen[d])) : base - pen[d];
      const effRes = Math.max(RESIST_FLOOR, effRes0);
      if (effRes0 < RESIST_FLOOR && hit[d] && hit[d].avg > 0 && !o._barProbe) res.notes.push(d + ' resistance: your curses and penetration take the enemy to ' + Math.round(effRes0) + '%, counted as ' + RESIST_FLOOR + '% (a hit doubles at most; Guardian Post fights on two builds, 3 Dec 2026).');
      let k = 1 - Math.min(H.ResistHardCap || 90, effRes) / 100;
      if (d === 'Physical') {
        const ph = hit.Physical ? hit.Physical.avg * critFactor : 0;
        const dr0 = ph > 0 ? Math.min(H.ArmourMaxReduction, 100 * armour / (armour + H.ArmourFactor * ph)) : 0;
        const dr = physPenArm ? Math.max(-100, dr0 - (pen.Physical || 0)) : dr0;
        k = (1 - dr / 100) * (1 - effRes / 100);
        mitig.armourReduction = dr;
        if (physPenArm && pen.Physical > 0 && hit.Physical && hit.Physical.avg > 0 && !o._barProbe) res.notes.push('Physical Penetration ' + pen.Physical + '%: the enemy\'s armour reduction ' + dr0.toFixed(1) + '% becomes ' + dr.toFixed(1) + '% (game data 115: penetration lowers armour\'s reduction, to -100%).');
      }
      mitig[d] = { effRes, k, taken: takenOf(d, d === 'Physical') };
    }
    res.mitig = mitig;
    let hitDpsVs = 0; const byType = {};


    const extraBy = {};






    let finalDrawK = 1;
    if (ascFlag('Asc71_FinalDraw') && !o._sheetPass && (ctx.tags.has('movement') || sk.Mirage) && res.hits && res.hits.hitsPerUse > 0 && critChance < 100 && critFactor > 0) {
      const full = res.hits.hitsPerUse * (res.hits.fullHitsPerSec > 0 && res.hits.hitsPerSec > 0 ? res.hits.fullHitsPerSec / res.hits.hitsPerSec : 1);
      const gain = (1 - critChance / 100) * (effectiveMulti / 100 - nonCritMult) / Math.max(1, full);
      if (gain > 0) {
        finalDrawK = 1 + gain / critFactor;
        res.notes.push('The Final Draw: the first hit of each use is a sure critical strike (game log, 15 Dec 2026: one per use on the Guardian Post): 1 of ' + full.toFixed(1) + ' full hits a use, x' + finalDrawK.toFixed(3) + ' on the hits.');
      }
    }





    let needleK = 1;
    if (sk.Needle117 && sk.Needle117.StorePct > 0 && shape === 'totem_support') { if (!o._sheetPass && !o._barProbe) res.notes.push(sk.Name + ' on Spell Totems: the needles do not burst (game log, 16 Dec 2026: no burst from 904 totems, one hit per totem cast in eight Guardian fights), so the stored ' + sk.Needle117.StorePct + '% is not counted.'); }
    else if (sk.Needle117 && sk.Needle117.StorePct > 0 && !o._sheetPass && !auditOff('needleBurst')) {
      needleK = 1 + sk.Needle117.StorePct / 100; res.needleBurst = { pct: sk.Needle117.StorePct, fuse: sk.Needle117.Fuse };
      if (!o._barProbe) res.notes.push(sk.Name + ': each needle bursts ' + sk.Needle117.Fuse + ' s later for ' + sk.Needle117.StorePct + '% of its damage: x' + needleK.toFixed(2) + ' on the hits in the vs-enemy DPS (game log, 16 Dec 2026: hand casts on the Guardian Post, one burst a needle). The game\'s skill panel leaves the burst out.');
    }
    for (const d of Object.keys(hit)) {
      const v = hit[d].avg * critFactor * finalDrawK * needleK * hitsPerSec * perHitFactor * unusedK * mitig[d].k * mitig[d].taken * groundTaken;
      byType[d] = v; hitDpsVs += v;
    }




    res.entropy = null;
    if (is088(GD) && bSwitch(GD, 'r114.CHAOS.bEntropy', true)) {
      const bySrc = new Map();
      for (const m of pickMods(mods, 'EntropyShare', 'Flat')) if (applies(ctx, m)) { const k = m.src || m.key || ''; if (!bySrc.has(k) || bySrc.get(k).v < m.v) bySrc.set(k, m); }
      const share = clamp([...bySrc.values()].reduce((a, m) => (use(m, 'Entropy share'), a + m.v), 0), 0, 100) / 100;
      if (share > 0) {



        const layVuln = 1 + (Math.max(0, golemTaken - 1) * 100 + (groundPct || 0)) / 100;




        const layLift = shape === 'totem_support' ? 1 : 1 / (heroCut(GD) || 1);
        const echoK = d => mods.reduce((k, m) => /^charge:ns103_echo_/.test(m.key || '') && m.stat === 'Damage' && m.mode === 'More' && (!(m.tags || []).length || m.tags.includes(d)) ? k * (1 + m.v / 100) : k, 1);
        const raw = Object.keys(hit).reduce((a, d) => a + hit[d].avg / echoK(d), 0) * layCritFactor * hitsPerSec * perHitFactor * layLift * layVuln;
        let multi = 0;
        for (const m of pickMods(mods, 'EntropyMulti', 'Flat')) if (applies(ctx, m)) { multi += m.v; use(m, 'Entropy multiplier'); }
        if (markPct > 0) for (const m of pickMods(mods, 'EntropyMarkedMulti', 'Flat')) if (applies(ctx, m)) { multi += m.v; use(m, 'Entropy multiplier, Marked enemy'); }
        let more = 1;
        for (const m of pickMods(mods, 'EntropyMore')) if (applies(ctx, m)) { more *= 1 + m.v / 100; use(m, 'Entropy more'); }
        const flag = st => modsOf(mods, st).find(m => m.stat === st);
        const sumFlat = st => pickMods(mods, st, 'Flat').reduce((a, m) => a + (m.v || 0), 0);
        const bar = new Set((ch.hotbar || []).filter(Boolean).map(lc));
        const why = [];
        let trig = 1;



        let panelTrig = 1;




        const ledgerMelee = apiBuildAtLeast(GD, 102, '2026-12-04T12'), ledgerHit = t => t.has('slam') || (ledgerMelee && t.has('melee'));
        const slamOther = flag('EntropySlam') && !ledgerHit(ctx.tags) ? [...bar].map(id => GD.skills[id]).find(s => s && !isSummon(s) && ledgerHit(new Set((s.Tags || []).map(lc)))) : null;
        if (flag('EntropySlam') && (ledgerHit(ctx.tags) || slamOther)) {
          trig = (1 + ruleNum(GD, 'r114.CHAOS.SlamImplodeMorePct', 20) / 100) * (1 + sumFlat('EntropySlamMore') / 100);
          if (slamOther && flag('EntropySheathe')) panelTrig = 0; // "QuietSheet145: orbiting_hammers Quiet Ruin, 85% laid, drawn x0.0" (27 Nov, a Slam on the bar)
          why.push(slamOther ? 'your ' + slamOther.Name + ' implodes it at once (Blood Ledger, x' + trig.toFixed(2) + '; taken as used before it ' + (flag('EntropySheathe') ? 'fades' : 'implodes on its own') + ')' : 'your Slam implodes it at once (Blood Ledger, x' + trig.toFixed(2) + ')');
        }
        else if (flag('EntropySheathe')) {





          const crit = flag('EntropyCrit') && isSpell && critChance > 0;
          const pc = crit ? 1 - Math.pow(1 - clamp(critChance, 0, 100) / 100, Math.max(0, hitsPerSec * perHitFactor) * 3) : 0;
          const kc = 1.2 * (1 + sumFlat('EntropyCritMore') / 100);
          if (bar.has('sheathe')) { trig = 1.3; why.push('Sheathe implodes it at once for 30% more (Quiet Ruin; taken as cast before it fades)'); }
          else if (bar.has('iaido_thrust')) why.push('Iaido Thrust implodes it as it passes (Quiet Ruin)');
          else if (crit) { trig = kc * pc; panelTrig = kc; why.push('Quiet Ruin holds it, but your spell crits implode it at once for x' + kc.toFixed(2) + ' (Entropic Overload), ' + Math.round(pc * 100) + '% of it; the rest fades'); }
          else { trig = 0; panelTrig = 0; why.push('Quiet Ruin: your Entropy never implodes on its own and neither Sheathe nor Iaido Thrust is on your bar, so it only fades'); }
        } else if (flag('EntropyCrit') && isSpell && critChance > 0) {
          const p = 1 - Math.pow(1 - clamp(critChance, 0, 100) / 100, Math.max(0, hitsPerSec * perHitFactor) * 3);
          const k = 1.2 * (1 + sumFlat('EntropyCritMore') / 100);
          trig = 1 + (k - 1) * p; panelTrig = k; why.push('spell crits implode it at once for x' + k.toFixed(2) + ' (Entropic Overload), ' + Math.round(p * 100) + '% of it');
        } else if (flag('EntropyMarks') && markPct > 0) { trig = 1.25; why.push('10 Hunter\'s Marks implode it at once for 25% more (Ruin Fletching)'); }





        else if (sw119(GD, 'd17.TREE119.bChaosFold119') && apiBuildAtLeast(GD, 120, '2026-12-18T18')) {
          const sm = ctx.tags.has('slam') ? sumFlat('EntropySlamMore') : 0, cm = !sm && critChance > 0 ? sumFlat('EntropyCritMore') : 0;
          if (sm) { trig = 1 + sm / 100; pickMods(mods, 'EntropySlamMore', 'Flat').forEach(m => use(m, 'Slam implosions')); why.push('your Slam implodes it for ' + sm + '% more (item and Oath text, not seen in a fight yet)'); }
          else if (cm) {
            const p = 1 - Math.pow(1 - clamp(critChance, 0, 100) / 100, Math.max(0, hitsPerSec * perHitFactor) * 3);
            trig = 1 + cm / 100 * p; pickMods(mods, 'EntropyCritMore', 'Flat').forEach(m => use(m, 'crit implosions'));
            why.push('your crits implode it for ' + cm + '% more, ' + Math.round(p * 100) + '% of it (item text, not seen in a fight yet)');
          }


          panelTrig = Math.max(0, 1 + (ctx.tags.has('slam') ? sumFlat('EntropySlamMore') : sumFlat('EntropyCritMore')) / 100);
        }
        const rl = guardianRL(GD, o, lvl);




        const hitSum = Object.keys(hit).reduce((a, d) => a + hit[d].avg, 0);
        const carriedPen = hitSum > 0 ? Object.keys(hit).reduce((a, d) => a + (d === 'Physical' ? 0 : hit[d].avg * (pen[d] || 0)), 0) / hitSum : 0;
        const chaosRes = Math.max(0, (+M.ChaosResPerRL || 0) * Math.max(0, rl || 0) - sumFlat('ChaosPen')) - carriedPen;
        if (carriedPen > 0) why.push('its lays carry the hit\'s own penetration, ' + +carriedPen.toFixed(1) + '% (chaos resistance can go below 0)');
        const taken = takenOf('Chaos', false, false, true);



        const entE = 1 - share + share * Math.max(0, 1 + multi / 100) * more * panelTrig;
        const entK = is121(GD) && entE > 1 ? (1 + sq121(GD, 'fCopyPEntropy121', 0.15) * (entE - 1)) / entE : 1;
        if (entK < 1) {
          for (const d of Object.keys(hit)) { hit[d] = Object.assign({}, hit[d], { avg: hit[d].avg * entK, min: hit[d].min * entK, max: hit[d].max * entK }); byType[d] *= entK; }
          hitDpsVs *= entK; hitAvg *= entK; res.hitAvg = hitAvg; res.hitAvgCrit *= entK; res.sheetHitDps *= entK;
          res.notes.push('Entropy counts as copies of the hit (patch 121): with it the hit is worth x' + entE.toFixed(2) + ', so the whole hit deals x' + entK.toFixed(3) + ' (program text; not seen in a fight yet).');
        }
        const dps = entK * raw * share * Math.max(0, 1 + multi / 100) * more * trig * taken * (1 - Math.min(90, chaosRes) / 100);
        const keep = 1 - share;
        res.hit = Object.assign({}, hit); // the page shows the full hit; the struck part below is what lands
        for (const d of Object.keys(hit)) { hit[d] = Object.assign({}, hit[d], { avg: hit[d].avg * keep, min: hit[d].min * keep, max: hit[d].max * keep }); byType[d] *= keep; }
        hitDpsVs *= keep;
        res.entropy = { share, multi, more, trig, panelTrig, chaosRes, taken, dps, raw: raw * share * entK, rl, why }; // rl, why: for the page's Stats panel
        res.notes.push('Entropy (patch 88): ' + Math.round(share * 100) + '% of each hit is laid as Entropy instead of striking (no ailments from it) and implodes as Chaos damage, ignoring Armour and elemental resistance: x' + Math.max(0, 1 + multi / 100).toFixed(2) + ' Entropy multiplier' + (more !== 1 ? ', x' + more.toFixed(2) + ' more' : '') + (taken !== 1 ? ', enemy takes x' + taken.toFixed(2) : '') + ', ' + +chaosRes.toFixed(2) + '% chaos resistance (Rupture ' + rl + ')' + (why.length ? '; ' + why.join('; ') : '') + ' = ' + shownN(GD, dps) + ' DPS. Every implosion counted (a lasting enemy); from the 88 texts and data, not checked in game.');
      }
    }




    let woeWeaveK = 1; // Woeweaver's more also raises the skill's bleeds (see Bleeding below)
    {
      let k = 1; const why = [];
      const sv = id => (GD.supports[id] || {}).Mods || [];
      const lit = id => res.supports.some(x => x.ok && lc(x.id) === id && !(o.off && o.off.has(x.key)));
      if (lit('woeweaver')) {
        const woes = activeCurses.filter(r => ((GD.curses[r.id] || {}).Kind || '') === 'Woe').length;
        const w1 = (sv('woeweaver').find(m => m.Stat === 'WoeWeave103') || {}).Value || 25, wl = (sv('woeweaver').find(m => m.Stat === 'WoeWeaveLess103') || {}).Value || 15;
        const more = woes === 1 ? w1 : woes === 2 ? w1 - wl : 0;
        woeWeaveK = 1 + more / 100;
        k *= 1 + more / 100; why.push('Woeweaver: ' + woes + ' Woe' + (woes === 1 ? '' : 's') + ' on the enemy, ' + more + '% more' + (woes ? '' : ' (lay one Woe for ' + w1 + '%)'));
      }
      if (lit('haemorrhage')) {
        const bleeds = id => { const so = (ch.sockets || []).find(x => lc(x.skill) === lc(id)); return !!so && so.supports.some(sid => sv(lc(sid)).some(m => m.Stat === 'BleedChance')); };
        const gearBleed = modsOf(col.mods, 'BleedChance').some(m => m.stat === 'BleedChance' && !String(m.key || '').startsWith('support:'));
        const auto = (ch.hotbar || []).filter(id => id && lc(id) !== lc(skillId) && GD.skills[lc(id)]).some(id => bleeds(id) || (gearBleed && ((GD.skills[lc(id)].Tags || []).includes('Attack'))));


        const set = typeof o.enemyBleeding === 'boolean', other = set ? o.enemyBleeding : auto;
        const more = other ? ((sv('haemorrhage').find(m => m.Stat === 'BleedTear103') || {}).Value || 40) : 0;
        res.haemorrhage = { auto, set, on: other, more };
        k *= 1 + more / 100; why.push('Haemorrhage: ' + (set ? (other ? more + '% more, the enemy set as bleeding from another skill (Configure Enemy)' : 'nothing, the enemy set as not bleeding from another skill (Configure Enemy)') : other ? more + '% more, counted as if another skill on your bar keeps the enemy bleeding' : 'no other skill on your bar bleeds, so nothing (set the enemy as bleeding in Configure Enemy if another source keeps it bleeding)'));
      }


      if (ascFlag('Asc71_TempestEdge') && ctx.tags.has('melee')) {
        const te = ((GD.dragon || {}).rules || {}).TempestEdge || {};
        const more = Math.min(te.Cap ?? 25, (te.PerHit ?? 3) * hitsPerSec);
        k *= 1 + more / 100; why.push('Tempest Edge: ' + hitsPerSec.toFixed(1) + ' melee hits a second, ' + +more.toFixed(1) + '% more');
      }
      if (k !== 1) { for (const d of Object.keys(byType)) byType[d] *= k; hitDpsVs *= k; }
      if (why.length) res.notes.push(why.join('. ') + '. Patch 79 supports, from their texts.');
    }




    let cloud = null;
    {
      const g = sk.Ground, hallow = lc(skillId) === 'hallowed_slam' && apiBuildAtLeast(GD, 111, '2026-12-10');
      if ((lc(skillId) === 'caustic_arrow' || hallow) && g && g.Duration > 0 && g.Tick > 0 && g.TickScale > 0 && sk.Delivery !== 'Ground' && hitsPerSec > 0 && perHitFactor > 0 && !o._sheetPass && !auditOff('causticCloud')) {
        const laid = hallow ? usesPerSec / Math.max(1, Math.ceil(usesPerSec - 1e-9)) : Math.min(1, hitsPerSec), ticks = laid * g.Duration / g.Tick;
        cloud = { laid, ticks, scale: g.TickScale, k: ticks * g.TickScale / (hitsPerSec * perHitFactor), hallow };





        if (!hallow && countOnly !== 1 && !swOn(GD, 'bCloudShare123', () => apiBuildAtLeast(GD, 123, '2026-12-21T12'))) { cloud.k *= countOnly; cloud.share = countOnly; }
        for (const d of Object.keys(byType)) byType[d] *= 1 + cloud.k; hitDpsVs *= 1 + cloud.k;
        res.cloud = cloud;
        if (hallow) res.notes.push(sk.Name + '\'s ground: one ground a second at most (every ' + Math.max(1, Math.ceil(usesPerSec - 1e-9)) + (Math.ceil(usesPerSec - 1e-9) === 2 ? 'nd' : Math.ceil(usesPerSec - 1e-9) === 3 ? 'rd' : 'th') + ' slam), each hitting every ' + g.Tick + ' s for ' + g.Duration + ' s at ' + Math.round(g.TickScale * 100) + '% of the slam = ' + +ticks.toFixed(1) + ' more hits a second, each rolling its own ailments (+' + Math.round(cloud.k * 100) + '% hit damage; game log, 11 Dec 2026). Counted against the enemy only: the skill panel has its own count.');
        else res.notes.push(sk.Name + '\'s cloud: one cloud a second, each hitting every ' + g.Tick + ' s for ' + g.Duration + ' s at ' + Math.round(g.TickScale * 100) + '% of the hit = ' + +ticks.toFixed(1) + ' more hits a second, each rolling its own Poisons (+' + Math.round(cloud.k * 100) + '% hit damage; game log, 6 Dec 2026' + (cloud.share ? '; before Patch 123 the count share of your traps or totems rides the cloud, x' + cloud.share.toFixed(3) : '') + '). Counted against the enemy only: the skill panel has its own count.');
      }



      else if (g && g.Duration > 0 && g.Tick > 0 && g.TickScale > 0 && sk.Delivery === 'Bomb' && hitsPerSec > 0 && perHitFactor > 0 && !o._sheetPass && !auditOff('bombSmoke')) {
        const per = g.Duration / g.Tick, k = per * g.TickScale;
        cloud = { laid: hitsPerSec, ticks: hitsPerSec * perHitFactor * per, scale: g.TickScale, k, bomb: true };
        for (const d of Object.keys(byType)) byType[d] *= 1 + k; hitDpsVs *= 1 + k;
        res.cloud = cloud;
        res.notes.push(sk.Name + '\'s smoke: every Bomb leaves its own, hitting every ' + g.Tick + ' s for ' + g.Duration + ' s at ' + Math.round(g.TickScale * 100) + '% of the blast = ' + +per.toFixed(0) + ' more hits a Bomb, each rolling its own Poisons (+' + Math.round(k * 100) + '% hit damage; game log, 21 Dec 2026). The enemy is taken to stay in the smoke.');
      }
    }




    if (!o._sheetPass && !auditOff('extra117') && hitsPerSec > 0 && perHitFactor > 0) {
      const full = hitsPerSec * perHitFactor, flat = st => { let v = 0; for (const m of pickMods(mods, st, 'Flat')) if (applies(ctx, m)) { v += m.v; use(m); } return v; };
      const list = [], isBomb = sk.Delivery === 'Bomb'; let k = 1;
      const CW = sk.ChannelWave, fp = sk.Pyre117;
      if (CW && CW.Scale > 0) { const more = Math.min(1 / CW.Every, hitsPerSec) * CW.Scale / full; k *= 1 + more; list.push('its tide every ' + CW.Every + ' s, ' + CW.Scale + 'x the hit (+' + Math.round(more * 100) + '%)'); }
      if (fp && fp.FrontShare > 0) { const more = usesPerSec * fp.FrontShare / full; k *= 1 + more; list.push('the fire that runs down the furrow, ' + fp.FrontShare + 'x one arrow\'s hit, once a shot (+' + Math.round(more * 100) + '%)'); }
      const pulse = flat('DriftboltPulse'), burst = flat('Driftbolt');
      if (burst > 0) { const n = Math.floor(2.5 / 0.3 + 1e-9), kd = burst / 100 + n * pulse / 100; k *= kd; list.push('Driftbolt: the orb\'s burst ' + burst + '% and ' + n + ' strikes of ' + pulse + '% in place of the hit (x' + kd.toFixed(2) + ', the enemy within its 3 metres all 2.5 s)'); }
      if (isBomb) {
        if (sk.BombTolls > 1) { k *= sk.BombTolls; list.push('each bell tolls ' + sk.BombTolls + ' times, every toll a full hit (x' + sk.BombTolls + ')'); }
        const seeds = flat('Seedburst'), seedPct = flat('SeedburstShare');





        if (seeds > 0 && seedPct > 0) { const smoke = cloud && cloud.bomb ? cloud.k : 0; k *= 1 + seedPct / 100 / (1 + smoke); if (smoke) cloud.seed = seedPct / 100; list.push('Seedburst: one bomblet of each blast, +' + seedPct + '% of the blast'); }
        const link = flat('BombChainLink');




        const waits = flat('BombWait') > 0;
        if (link > 0 && !waits) res.notes.push('Bomb chain: ' + link + '% more a link is not counted without The Sapper\'s Bandolier\'s wait: thrown nonstop, your Bombs go off one by one (3% of the blasts on a Guardian were links; game log, 21 Dec 2026).');
        if (link > 0 && waits) { let n = 3; for (const m of pickMods(mods, 'TrapCount', 'Flat')) if (applies(ctx, m)) { n += m.v; use(m); } const kc = 1 + link / 100 * (n - 1) / n; k *= kc; list.push('Bomb chain: ' + (n - 1) + ' of ' + n + ' Bombs taken as set off by the first, ' + link + '% more each (x' + kc.toFixed(3) + ')'); }
        const fan = lc(skillId) === 'bellstrike' ? flat('BellFan') : 0;
        if (fan > 1) {
          let aInc = 0, aMore = 1;
          for (const m of pickMods(mods, 'Area', 'Inc')) if (applies(ctx, m)) aInc += m.v;
          for (const m of pickMods(mods, 'Area', 'More')) if (applies(ctx, m)) aMore *= 1 + m.v / 100;
          const r = ((sk.Area || {}).Burst || 300) / 100 * Math.sqrt(Math.max(0.1, aMore * (1 + aInc / 100))), d = o.enemyDistance > 0 ? +o.enemyDistance : 6;
          let bells = 0; for (let i = 0; i < fan; i++) if (2 * d * Math.sin(Math.abs(i - (fan - 1) / 2) * 15 * Math.PI / 180) <= r) bells++;
          k *= bells * 0.6; list.push('The Vesper Carillon: ' + bells + ' of ' + fan + ' bells reach an enemy at ' + d + ' m (toll radius ' + r.toFixed(1) + ' m), each 40% less (x' + (bells * 0.6).toFixed(2) + ')');
        }
      }


      const cs = sk.CorpseSwell117;
      if (cs && cs.MorePerCorpse > 0) {
        const n = +o.corpsesPerSec > 0 && usesPerSec > 0 ? Math.min(cs.MaxCorpses || 12, +o.corpsesPerSec / usesPerSec) : 0;
        if (n > 0) { k *= 1 + cs.MorePerCorpse * n / 100; list.push(n.toFixed(1) + ' corpses a wave, ' + cs.MorePerCorpse + '% more each'); }
        else res.notes.push(sk.Name + ': ' + cs.MorePerCorpse + '% more damage for each fresh corpse the wave passes is not counted, as one lasting enemy leaves none. Type "Fresh corpses a second" in Configure Enemy to count them.');
        res.corpseSwell = { n, more: cs.MorePerCorpse };
      }
      if (k !== 1) {
        for (const d of Object.keys(byType)) byType[d] *= k; hitDpsVs *= k;
        res.extra117 = { k, list };
        res.notes.push(sk.Name + ', counted against the enemy only: ' + list.join('; ') + ' (game texts and data, not checked in a fight).');
      }
      if (pickMods(mods, 'MoveSetOffMore', 'Flat').length && isBomb) res.notes.push('Flintstride: its more damage for Bombs you set off with a Movement skill is not counted (it depends on how you dash).');
      if (pickMods(mods, 'CrossFire', 'Flat').length && sk.Pyre117) res.notes.push('Ploughwright\'s Grips: the pillar where two burning lines cross is not counted (lines laid from one spot do not cross; it depends on how you move).');
    }
    res.hitDpsByType = byType;
    res.hitDps = hitDpsVs;




    let ailDur = per10('Int', 'IntAilmentDurPer10');
    for (const m of pickMods(mods, 'AilmentDuration', 'Inc')) { ailDur += m.v; use(m); }
    const snap = s => (o.combatDuration ? Math.max(0.5, Math.floor(s / 0.5) * 0.5) : s);


    let shockF = 1; // set below once the ailment modifiers are read; shock + chill + Brittle (added) raise hit damage taken



    let dotShockF = 1;





    const shockOther = bSwitch(GD, 'r113.META.bShockType119', false) ? ruleNum(GD, 'r113.META.fShockOtherShare119', 0.5) : 1;

    const shock121 = shockHalf(GD), shockW = d => (d === 'Lightning' ? 1 : shockOther) * shock121;
    if (shock121 < 1) res.shockHalf = shock121;
    let shockRaw = 0, shockMean = 0; // shock counted (full size, %) and its part of shockF
    const shockFOf = d => shockF - shockMean + shockRaw / 100 * shockW(d);
    const addShock = (pct, byType) => { // pct: % more taken in full; returns the hit's raise
      const before = Object.values(byType).reduce((a, v) => a + v, 0);
      for (const d of Object.keys(byType)) byType[d] *= (shockFOf(d) + pct / 100 * shockW(d)) / shockFOf(d);
      const after = Object.values(byType).reduce((a, v) => a + v, 0);
      const k = before > 0 ? after / before : 1 + pct / 100 * shockOther * shock121;
      const meanAdd = shockF * (k - 1);
      shockF += meanAdd; shockMean += meanAdd; shockRaw += pct; dotShockF += pct / 100 * shockOther * shock121;
      return k;
    };




    const dteOn = o.dotElementTaken !== false;
    const dotTakenFor = d => (dteOn && (rule === 'add' || rule === 'kinds') ? takenOf(d, false, true) : dteOn ? mitig[d].taken * takenOf(undefined, false, true) / takenOf(undefined, false) : takenOf(undefined, false, true)) * dotShockF;






    let dotMulti = 0; const dotTagged = {};
    for (const m of pickMods(mods, 'DotMulti', 'Flat')) {
      const t = (m.tags || []).find(x => /^(Poison|Bleed|Ignite)$/.test(x));
      if (t) dotTagged[t] = (dotTagged[t] || 0) + m.v; else dotMulti += m.v;
      use(m);
    }
    const dotMultiOf = kind => dotMulti + (dotTagged[kind] || 0);
    const sumMod = (stat, mode) => { let s = mode === 'More' ? 1 : 0; const pools = {}; for (const m of pickMods(mods, stat, mode)) if (applies(ctx, m)) { if (mode === 'More' && m.stackPool) pools[m.stackPool] = (pools[m.stackPool] || 0) + m.v; else s = mode === 'More' ? s * (1 + m.v / 100) : s + m.v; use(m); } if (mode === 'More') for (const p of Object.values(pools)) s *= Math.max(0, 1 + p / 100); return s; }; // AilPool9: notable ailment more lines add (stackPoolOf)
    const ail = { dotMulti, durationInc: ailDur };
    res.ailments = ail;




    const dotInc = () => sumMod('DotDamage', 'Inc');
    const ailSpill = (raw, what) => {
      const over = is086(GD) && bSwitch(GD, 'r113.META.bAilSpill113', true) ? Math.max(0, raw - 100) : 0;
      const x = over * ruleNum(GD, 'r113.META.AilSpillPer113', 1);
      if (x > 0) res.notes.push(what + ' chance ' + Math.round(raw) + '%: the ' + Math.round(over) + '% past 100 counts as ' + +x.toFixed(1) + '% increased ' + what.toLowerCase() + ' damage (patch 86 notes; ' + (x < over ? 'half as much since game data 92' : '1 for 1') + ').');
      return x;
    };





    const pyreTick = lc(sk.Id || skillId) === 'pyre_of_faith';
    const pyreNoAil = pyreTick && apiBuildAtLeast(GD, 95, '2026-11-27T23'), pyreNoIgnite = pyreTick && apiBuildAtLeast(GD, 91, '2026-11-25T20');





    const pyreBar = pyreNoAil && apiBuildAtLeast(GD, 124, '2026-12-22');
    if (pyreNoAil) res.notes.push('Pyre of Faith: its burn lays no ailment (no shock, chill, Ignite, Bleed or Poison: game log, build 95)' + (pyreBar ? '; its Cold still fills a Guardian\'s freeze bar (Guardian Post, 23 Dec 2026)' : '') + '; shocks from your other skills still count.');
    else if (pyreNoIgnite) res.notes.push('Pyre of Faith: its burn no longer ignites (patch notes, 25 Nov 2026).');
    if (A.bEnabled && hit.Lightning && A.ShockCoef && !pyreNoAil) {


      const noShockLine = pickMods(mods, 'ShockChance', 'Flat').find(m => m.noShock);
      const chance = noShockLine ? 0 : clamp(A.ShockChance + sumMod('ShockChance', 'Flat'), 0, 100);
      if (noShockLine && res.notes) res.notes.push(noShockLine.src.replace(' (your hits cannot Shock, patch 99)', '') + ': your hits cannot Shock (patch 99), even with an "always Shock" line.');
      if (chance > 0) {
        const ML = M.Life || { Base: 20, K: 0.225, P: 0.7 };
        const rar = (M.Rarity || {})[{ normal: 0, magic: 1, rare: 2 }[rarity]] || {};



        const guardianLife = () => guardianLifeAt(GD, guardianRL(GD, o, lvl));
        const life = o.enemyLife || (isBoss ? guardianLife() : 30 * ML.Base * Math.exp(ML.K * Math.pow(lvl, ML.P)) * (rar.Life || 1) * ccLifeK(GD, o));
        const lightHit = hit.Lightning.avg * critFactor * mitig.Lightning.k * mitig.Lightning.taken;
        const effK = Math.max(0, 1 + sumMod('ShockEffect', 'Inc') / 100) * sumMod('ShockEffect', 'More');
        const raw = A.ShockCoef * Math.pow(Math.max(0, lightHit) / life, A.ShockPow);




        const noCap = apiBuildAtLeast(GD, 102, '2026-12-04T12');
        const shockMin = noCap && A.ShockMinNG != null ? A.ShockMinNG : A.ShockMin;
        const cap = noCap ? Infinity : effK > 1 ? Math.min(A.ShockMaxCap || A.ShockMax, A.ShockMax * effK) : A.ShockMax;




        let allHit = 0;
        for (const t of Object.keys(hit)) if (hit[t] && hit[t].avg > 0 && mitig[t]) allHit += hit[t].avg * critFactor * mitig[t].k * mitig[t].taken;
        const lShare = allHit > 0 ? clamp(lightHit / allHit, 0, 1) : 1;
        const floorPct = shockMin * (1 - clamp(A.ShockFloorShare || 0, 0, 1) * (1 - lShare));
        const size = noCap ? Math.max(raw, floorPct) * effK : Math.min(cap, clamp(raw, floorPct, A.ShockMax) * effK);




        let allSheet = 0; for (const t of Object.keys(hit)) if (hit[t] && hit[t].avg > 0) allSheet += hit[t].avg * (1 + (pen[t] || 0) / 100);
        const lShareSheet = allSheet > 0 ? clamp(hit.Lightning.avg * (1 + (pen.Lightning || 0) / 100) / allSheet, 0, 1) : 1;
        const floorSheet = shockMin * (1 - clamp(A.ShockFloorShare || 0, 0, 1) * (1 - lShareSheet)) * Math.max(0, 1 + (sumMod('ShockEffect', 'Inc') - spotterInc) / 100) * sumMod('ShockEffect', 'More');





        const stackLines = Math.max(1, Math.round(1 + sumMod('ShockStacks', 'Flat')));
        const stacks = isBoss && !is084(GD) ? 1 : stackLines;

        const ls = /(?:at most|up to) (\d+)% more damage taken/i.exec((GD.supports.living_storm || {}).Description || '');

        const allCap = noCap ? Infinity : stacks > 1 ? (ls ? +ls[1] : is0564(GD) ? (A.ShockStackCap || 75) : 60) : cap; // ShockNoCapNG (above): none from 102







        const durTip = snap(A.ShockSeconds * (1 + ailDur / 100));
        let sentDur = 0;
        if (apiBuildAtLeast(GD, 124, '2026-12-22') && activeCurses.some(r => r.kind === 'Sentence')) for (const m of pickMods(mods, 'ShockDurVsSentenced114', 'Flat')) if (applies(ctx, m)) { sentDur += m.v; use(m, 'shock duration'); }
        const dur = sentDur > 0 ? durTip * (1 + sentDur / 100) : durTip;
        if (sentDur > 0) res.notes.push('Your Shocks last ' + Math.round(sentDur) + '% longer on the Sentenced enemy: ' + dur.toFixed(1) + ' s (game program, build 124).');

        const hps = hitsPerSec * perHitFactor * hitFactor, rate = hps * chance / 100;

        const mu = rate * dur; let many = 0, p = Math.exp(-mu), cum = 0;
        for (let k = 0; k < stacks; k++) { cum += p; many += 1 - cum; p *= mu / (k + 1); }



        const staticOn = is079(GD) && (rarity === 'rare' || isBoss);




        const skyTotem = res.strikePrice > 0 && falls > 1 && isSpell && ctx.tags.has('totem');




        const homeBack = !o._sheetPass && res.homeward && res.homeward.pierce ? 1 / ((res.extraHits ? res.extraHits.hits : 1) * Math.max(1, (res.hits && res.hits.projOnTarget) || 1)) : 0;
        const wholeStatic = !o._sheetPass && !(o.hitsPerSecOverride > 0) && (homeBack > 0 || (res.extraHits && mLone));
        const hpsStatic = res.strikePrice > 0 ? hitsPerSec * (sk.bReturnFlight && returnHits > 0 ? 2 / returnHits : 1) / (skyTotem ? falls : 1) + (skyTotem && ascFlag('Asc71_AncestralEcho') ? usesPerSec : 0) : wholeStatic ? hitsPerSec * (1 + homeBack) : hps;
        const staticPer = staticOn ? p80(GD, 'r103.AILMENTS.StaticPerHit103', 0.5) : 0, growRate = hpsStatic * staticPer;
        const up1 = 1 - Math.exp(-mu);
        const staticFade = staticOn && staticFadeOn(GD); // build 103+: adds fade (staticFaded, top of the file)


        const staticCarry = staticFade && !o._sheetPass && apiBuildAtLeast(GD, 124, '2026-12-22') && !!(hit.Cold && hit.Cold.avg > 0);
        const staticAvg = !staticOn ? 0 : staticFade ? staticFaded(growRate, cap - size, dur, up1, staticFadeSec(GD), staticCarry) : staticGrowth(growRate, cap - size, A.ShockSeconds * (1 + ailDur / 100), stacks > 1 ? clamp(many - 1, 0, 1) : 0);

        const up = stacks === 1 && staticAvg > 0 ? mu / (1 + mu) : up1; // share of the time at least one shock is on it
        const avg = stacks > 1 ? many : up; // shocks on it on average

        const extraK = shockExtraShare(GD);
        const pct = Math.min(allCap, size * (stacks > 1 ? up + extraK * Math.max(0, avg - up) : avg) + staticAvg * up);
        const kShock = addShock(pct, byType);
        ail.shock ={ chance, life, lightHit, raw, size, cap, stacks, allCap, duration: dur, durTip, staticCarry, rate, avg, up, hps, hpsStatic, staticPer, pct, effInc: (effK - 1) * 100, staticBuild: staticAvg, floor: floorPct * effK, floorSheet, staticOn };
        if (staticAvg > 0 && staticFade) res.notes.push('Static Build: each of your lightning hits on a shocked rare or Guardian adds ' + staticPer + '% to its shock, and each add fades over about ' + staticFadeSec(GD).toFixed(1) + ' s (game build 103, game log 5 Dec 2026), so steady hits hold it near ' + (growRate * staticFadeSec(GD)).toFixed(1) + '%; about +' + staticAvg.toFixed(1) + '% on average while the enemy is shocked.');
        else if (staticAvg > 0) res.notes.push('Static Build (patch 79): your lightning hits grow the strongest shock on a rare or Guardian by ' + staticPer + '% each ' + (isFinite(cap) ? 'up to its ' + Math.round(cap) + '% cap' : 'with no cap (game data 102: "no shock caps")') + ', about +' + staticAvg.toFixed(1) + '% while it is the strongest (game log 26 Nov 2026: steps of 0.5%, gone when that shock runs out; a weaker new shock does not renew it).');
        hitDpsVs *= kShock; res.hitDps = hitDpsVs;
        if (shockOther < 1) res.notes.push('Shock (patch 97): Lightning damage takes it in full, every other type and ailment ticks ' + Math.round(shockOther * 100) + '% of it (switch r113.META fShockOtherShare119)' + (shock121 < 1 ? ', and from Patch 121 every Shock counts half (game log, 20 Dec 2026)' : '') + ': this hit x' + kShock.toFixed(3) + '.');
        res.notes.push('Shock: ' + Math.round(chance) + '% chance a hit, each shock ' + size.toFixed(1) + '% more damage taken (' + (raw < floorPct ? "the game's floor, " + (lShare < 0.999 ? shockMin + '% x ' + Math.round(lShare * 100) + '% of the hit being Lightning = ' + floorPct.toFixed(1) + '% (game log 21 Nov 2026)' : shockMin + '%') + ': your lightning hit is small next to its ~' + Math.round(life).toLocaleString('en-US') + ' life' : 'from your lightning hit vs its ~' + Math.round(life).toLocaleString('en-US') + ' life') + (effK !== 1 ? ', shock effect x' + effK.toFixed(2) : '') + '), ' + avg.toFixed(2) + ' of ' + stacks + ' on it on average = +' + pct.toFixed(1) + '%.' + (stacks > 1 && extraK < 1 ? ' Patch 106: the strongest Shock counts in full, each other Shock adds ' + Math.round(extraK * 100) + '% of its size (patch notes, 7 Dec 2026; not checked in a fight).' : '') + (isBoss ? (stackLines > 1 ? (stacks > 1 ? (extraK < 1 ? '' : ' Stacked shocks add on a Guardian too (game log 26 Nov 2026, Guardian Post).') : ' On a Guardian only one shock counts (game log 13 Nov), so your extra shock stacks do nothing here.') : '') + (o.enemyLife ? '' : ' Guardian life is an estimate from the Rupture level; type the real one in the life box for an exact shock.' + (apiBuildAtLeast(GD, 106, '2026-12-08T00') && guardianRL(GD, o, lvl) >= 94 ? ' Patch 106 gave Guardians from Rupture Level 94 4 to 7 times the life (patch notes, 7 Dec 2026); this estimate is still the older, lower one.' : '')) : ' Not checked against the game yet.'));
      }
    }



    function ownPanelShock() {
      let panelShock = 0;
      if (!(ail.shock && ail.shock.floor > 0 && apiBuildAtLeast(GD, 103, '2026-12-05T12'))) return 0;
      {





      const tip107 = apiBuildAtLeast(GD, 107, '2026-12-08T00');
      const rateS = (ail.shock.rate || 0) * (tip107 && res.unusedChains && res.unusedChains.k > 1 ? res.unusedChains.k : 1);
      const s = ail.shock, size = tip107 && s.floorSheet != null ? s.floorSheet : s.floor, slots = Math.max(1, s.stacks || 1), mu = rateS * ((s.durTip != null ? s.durTip : s.duration) || 0);
      const slotsUp = slots * (1 - Math.exp(-mu / slots)), upS = mu / (1 + mu);




      const hitsS = tip107 && s.chance > 0 && s.chance < 100 ? rateS / (s.chance / 100) : rateS;
      const avgS = size + (s.staticOn ? (s.staticPer || 0) * hitsS * (tip107 ? staticFadeSec(GD) : (s.duration || 0) / 2) : 0);


      let wSum = 0, wAll = 0; for (const d of Object.keys(hit)) if (hit[d] && hit[d].avg > 0) { const w = hit[d].avg * (tip107 ? 1 + (pen[d] || 0) / 100 : 1); wSum += w * shockW(d); wAll += w; }
      const share = wAll > 0 ? wSum / wAll : 1;


      const othersK = apiBuildAtLeast(GD, 118, '2026-12-17T00') ? shockExtraShare(GD) : 1;



      const top = is121(GD) ? avgS * Math.min(1, slotsUp) : avgS * upS;
      panelShock = Math.max(0, (Math.max(0, slotsUp - 1) * size * othersK + top) / 100 * share);
      if (panelShock > 0) res.panelShock = { size, rate: rateS, slotsUp, up: upS, staticAvg: avgS, share, take: panelShock, top, held: top + Math.max(0, slotsUp - 1) * size };
      }
      return panelShock;
    }
    if (stopEarly && o._shockHeld) ownPanelShock();
    if (stopEarly && !(o._kindle === undefined && !o.armyProbe && res.supports.some(s => s.ok && !s.hostOnly && lc(s.id) === 'kindling_support' && !(o.off && o.off.has(s.key))))) return res;
    res.barShock = [];



    const shockPick = o.barShockPick ? lc(o.barShockPick) : '';
    const shockOn = (lid, key) => shockPick ? shockPick !== 'none' && lid === shockPick : !(o.off && o.off.has(key));
    res.barShockNone = [];
    if (A.bEnabled && A.ShockCoef && o.barShock !== false && !o._barProbe) {



      const shockOnly = !(isBoss && ((byType.Cold || 0) > 0 || res.supports.some(x => x.ok && lc(x.id) === 'frostbreak')));
      for (const [lid, id] of barOthers()) {
        const k = GD.skills[lid];
        const r = barSheet(lid, id, shockOnly);
        const s = r && !r.error && !r.unsupported && r.ailments && r.ailments.shock;
        if (!s || !(s.rate > 0)) { res.barShockNone.push({ id, name: k.Name || id }); continue; }
        const key = 'barshock:' + lid;






        const uptime = s.up != null ? s.up : 1 - Math.exp(-s.rate * s.duration);
        const one = Math.min(s.cap, s.size + (s.staticBuild || 0));
        const stacked = s.stacks > 1 && uptime > 0 ? Math.min(s.allCap || 75, s.pct / uptime) : 0;
        res.barShock.push({ id, key, name: k.Name || id, size: Math.max(one, stacked), stacks: stacked > one ? s.stacks : 1, uptime, coc: !!r.coc, hand: !r.coc, on: shockOn(lid, key) && (!!shockPick || !handOut(lid, r)),
          src: { size: s.size, cap: s.cap, slots: s.stacks, count: s.avg, up: uptime, hps: s.hpsStatic || s.hps || 0, dur: s.duration, allCap: s.allCap || 75 } }); // its single shock, for the shared slots below
      }


      if (golemB && golemB.shock > 0 && is088(GD)) {
        const key = 'barshock:' + lc(golemB.id);
        res.barShock.push({ id: golemB.id, key, name: (GD.skills[lc(golemB.id)] || {}).Name || golemB.name, size: golemB.shock, uptime: 1, golem: true, on: shockOn(lc(golemB.id), key), src: { size: golemB.shock, cap: golemB.shock, slots: 1, count: 1, up: 1, hps: 0, dur: 0, allCap: 75 } });
      }



      if (!o._barProbe && swOn(GD, 'bFamiliarShock247', () => apiBuildAtLeast(GD, 115, '2026-12-15T15'))) {
        for (const id of ch.hotbar || []) {
          const lid = id && lc(id), k = lid && GD.skills[lid];
          if (!k || lid === lc(skillId) || !isSummon(k) || !(k.Tags || []).includes('Companion') || k.DamageType !== 'Lightning' || !/\bShocks?\b/.test(k.Description || '')) continue;
          let m = null; try { const r = calcSkill(GD, ch, id, { vsOnly: true, _barProbe: true, off: o.off, conduit: false, barShock: false, _noBrittle: true, enemyLevel: o.enemyLevel, enemyRarity: o.enemyRarity }); m = r && r.minion; } catch (e) { m = null; }
          if (!m || !(m.alive > 0) || !(m.pace > 0)) continue;
          const key = 'barshock:' + lid, rate = m.alive / m.pace, dur = snap(A.ShockSeconds * (1 + ailDur / 100));
          const up = 1 - Math.exp(-rate * dur), base = (A.ShockMin || 7) * 0.5;
          const per = is079(GD) && (rarity === 'rare' || isBoss) ? p80(GD, 'r103.AILMENTS.StaticPerHit103', 0.5) : 0;
          const grown = staticFadeOn(GD) ? staticFaded(rate * per, Infinity, dur, up, staticFadeSec(GD)) : 0;
          res.barShock.push({ id, key, name: k.Name || id, size: base + grown, uptime: up, familiar: true, on: shockOn(lid, key),
            src: { size: base, cap: Infinity, slots: 1, count: 1, up, hps: rate, dur, allCap: 75 } });
          res.notes.push(k.Name + ': ' + m.alive + ' of them pulse every ' + m.pace.toFixed(2) + ' s, each pulse a Shock of ' + base.toFixed(1) + '% (7% at the minion share, the game\'s log, 15 Dec 2026), +' + grown.toFixed(1) + '% from Static Build on their own hits, up ' + Math.round(up * 100) + '% of the time.');
        }
      }
      const helpers = res.barShock.filter(b => b.on && b.size > 0);
      if (helpers.length) {
        const own = ail.shock, ownPct = own ? own.pct : 0;
        const ownUp = own ? (own.up != null ? own.up : 1 - Math.exp(-own.rate * own.duration)) : 0;
        const srcs = (own ? [{ size: own.size, cap: own.cap, slots: own.stacks, count: own.avg, up: ownUp, hps: own.hpsStatic || own.hps || 0, dur: own.duration, allCap: own.allCap }] : []).concat(helpers.map(b => b.src)).sort((a, b) => b.size - a.size);
        const slots = Math.max(1, ...srcs.map(x => x.slots || 1));
        let pct = 0, miss = 1;
        if (slots > 1) {



          let left = slots, grow = 0, T = 0, best = 0;
          for (const x of srcs) { const take = Math.min(x.count, left); pct += take * x.size; best += x.size * x.up * miss; left -= take; miss *= 1 - x.up; grow += x.hps; T = Math.max(T, x.dur); }
          const extraK = shockExtraShare(GD);
          if (extraK < 1) pct = Math.min(pct, best) + extraK * Math.max(0, pct - best);
          const top = srcs[0], per = own && own.staticPer ? own.staticPer : (is079(GD) && (rarity === 'rare' || isBoss) ? p80(GD, 'r103.AILMENTS.StaticPerHit103', 0.5) : 0);
          pct += (staticFadeOn(GD) ? staticFaded(grow * per, top.cap - top.size, T, 1 - miss, staticFadeSec(GD), !!(own && own.staticCarry)) : staticGrowth(grow * per, top.cap - top.size, T, clamp(slots - left - 1, 0, 1))) * (1 - miss);
          pct = Math.min(Math.max(...srcs.filter(x => x.slots > 1).map(x => x.allCap || 75)), pct);
        } else {


          const list = (own ? [{ size: Math.min(own.cap, own.size + (own.staticBuild || 0)), uptime: ownUp }] : []).concat(helpers).sort((a, b) => b.size - a.size);
          for (const x of list) { pct += x.size * x.uptime * miss; miss *= 1 - x.uptime; }
        }
        ail.barShockPct = Math.max(0, pct - ownPct);
        if (pct > ownPct) {
          const k = addShock(pct - shockRaw, byType);
          hitDpsVs *= k; res.hitDps = hitDpsVs;
          res.notes.push('Shock from your other skills: ' + helpers.map(b => b.name + ' ' + b.size.toFixed(1) + '% up ' + Math.round(b.uptime * 100) + '% of the time').join(', ') + ' -> the enemy takes ' + pct.toFixed(1) + '% more' + (own ? ' (your own shock alone: ' + ownPct.toFixed(1) + '%)' : '') + ', ' + (slots > 1 ? 'up to ' + slots + ' shocks on it at once from all your skills, ' + (shockExtraShare(GD) < 1 ? 'the strongest in full and each other at a quarter (patch 106 notes)' : 'their sizes added') + ', Static Build growing the strongest (game log 26 Nov 2026)' : 'the strongest shock counting (game logs 17 and 26 Nov 2026)') + '. Helpers are taken as kept up; pick which skill shocks the enemy in Configure Enemy (Vows, Heralds & charges).');
        }
      }
    }




    if (is079(GD) && A.bEnabled && byType.Cold > 0 && !pyreNoAil) {
      let ce = 0; for (const m of pickMods(mods, 'ChillEffect', 'Inc')) if (applies(ctx, m)) { ce += m.v; use(m, 'chill size'); }





      const CM = (GD.scaling && GD.scaling.Meta) || {};
      const cMin = CM.ChillMinPct > 0 ? CM.ChillMinPct : 10, cMax = CM.ChillMaxPct > 0 ? CM.ChillMaxPct : 30, cFull = CM.ChillFullAtPct > 0 ? CM.ChillFullAtPct : 10;
      const cLife = o.enemyLife || (isBoss ? guardianLifeAt(GD, guardianRL(GD, o, lvl)) : (() => { const ML = M.Life || { Base: 20, K: 0.225, P: 0.7 }, rar = (M.Rarity || {})[{ normal: 0, magic: 1, rare: 2 }[rarity]] || {}; return 30 * ML.Base * Math.exp(ML.K * Math.pow(lvl, ML.P)) * (rar.Life || 1) * ccLifeK(GD, o); })());
      const coldHit = hit.Cold && mitig.Cold ? hit.Cold.avg * critFactor * mitig.Cold.k * mitig.Cold.taken : 0;
      const coldPctLife = cLife > 0 ? 100 * Math.max(0, coldHit) / cLife : 0;




      const chillCap = A.ChillEffectCap > 0 ? +A.ChillEffectCap : 50;
      const chillRaw = (cMin + (cMax - cMin) * Math.min(1, coldPctLife / cFull)) * Math.max(0, 1 + ce / 100);
      const chill = Math.min(chillCap, chillRaw);




      const coldRate = hitsPerSec * perHitFactor * hitFactor;





      const chillDur124 = apiBuildAtLeast(GD, 124, '2026-12-22');
      const chillSec = (chillDur124 && CM.ChillSeconds > 0 ? +CM.ChillSeconds : 2) * (chillDur124 ? Math.max(0, 1 + ailDur / 100) : 1) * (1 + deepChillLonger / 100);
      const up = 1 - Math.exp(-coldRate * chillSec);
      const chillF = 1 + ruleNum(GD, 'r103.AILMENTS.ChillTakenPer103', 0.5) * chill * up / 100;
      ail.chill = { size: chill, uptime: up, taken: (chillF - 1) * 100, coldPctLife, life: cLife, chillEffect: ce, capped: chillRaw >= chillCap, minSize: Math.min(chillCap, cMin * Math.max(0, 1 + ce / 100)), per: ruleNum(GD, 'r103.AILMENTS.ChillTakenPer103', 0.5) };





      {
        const chillPct = (chillF - 1) * 100, k = (shockF + chillPct / 100) / shockF;
        ail.chill.counted = true; ail.chill.k = k; ail.chill.addedTo = (shockF - 1) * 100;
        for (const d of Object.keys(byType)) byType[d] *= k;
        hitDpsVs *= k; res.hitDps = hitDpsVs; shockF += chillPct / 100;
        res.notes.push('Chill: ' + Math.round(chill) + '% chill makes the enemy take ' + (chillPct / Math.max(up, 1e-9)).toFixed(1) + '% more damage from hits (' + ruleNum(GD, 'r103.AILMENTS.ChillTakenPer103', 0.5) + '% per 1% chill), on ' + Math.round(up * 100) + '% of the time, added to your shock (shock, chill and Brittle add together: developer stacking table, game tooltips). Poison, ignite and bleed ticks do not take it. Chill is ' + cMin + '% for a small cold hit up to ' + cMax + '% at a hit worth ' + cFull + '% of the enemy\'s life (game log 19 Nov 2026), chill effect raises it up to ' + chillCap + '%; yours is about ' + (coldPctLife < 0.1 ? 'under 0.1' : coldPctLife.toFixed(1)) + '% of its ~' + Math.round(cLife).toLocaleString('en-US') + ' life' + (isBoss || o.enemyLife ? '.' : ' (a typical rare of this level: an estimate).') + (chillRaw >= chillCap && ce > 0 ? ' Your +' + Math.round(ce) + '% chill effect would make it ' + Math.round(chillRaw) + '%: it is at the ' + chillCap + '% cap, so more chill effect (Oath of the Long Winter, Heartscale, ...) adds nothing here.' : ''));
      }





      {
        let sfc = 0; for (const m of pickMods(mods, 'ShockFromChillPct113', 'Flat')) if (applies(ctx, m)) { sfc += m.v; use(m, 'shock from chill'); }
        if (sfc > 0) {
          const size = Math.min(apiBuildAtLeast(GD, 102, '2026-12-04T12') ? Infinity : A.ShockMax || 20, chill * sfc / 100), pct = size * up, had = shockRaw; // no shock caps from 102 (ShockNoCapNG, shock block)
          if (pct > had) {
            const k = addShock(pct - had, byType);
            hitDpsVs *= k; res.hitDps = hitDpsVs;
            ail.chillShock = { size, uptime: up, pct, replaced: had };
            res.notes.push('The Prismatic Codex: your ' + Math.round(chill) + '% chill also Shocks for ' + sfc + '% of its value = ' + size.toFixed(1) + '% more damage taken, up ' + Math.round(up * 100) + '% of the time' + (had > 0 ? ' (in place of the ' + had.toFixed(1) + '% shock counted before: the stronger shock counts)' : '') + '. Best guess from the line\'s text; not checked in game.');
          }
        }
      }




      const crackFd = !(+GD.apiBuild >= 102 && (GD.rules || {})['r103.AILMENTS.CrackPctFlatNG'] != null);
      let fd = 0; if (crackFd) for (const m of pickMods(mods, 'FreezeDuration', 'Inc')) if (applies(ctx, m)) { fd += m.v; use(m, 'Crack'); }
      const crackK =Math.max(0, 1 + dotMulti / 100) * Math.max(0, 1 + fd / 100);




      res.crackPanel = crackPct(GD) / 100 * crackK;
      if (rarity === 'rare' || rarity === 'unique' || isBoss) { // text: "a rare, unique or Guardian stores 25% of the cold damage it takes"



        const crackNoHit = mitig.Cold && mitig.Cold.taken > 0 ? takenOf('Cold', false, false, true) / mitig.Cold.taken : 1;





        const crack = byType.Cold / ((ail.chill && ail.chill.k) || 1) / (woeWeaveK > 1 ? woeWeaveK : 1) * Math.min(1, crackNoHit) * crackPct(GD) / 100 * crackK;
        byType.Cold += crack; hitDpsVs += crack; res.hitDps = hitDpsVs; extraBy.Cold = (extraBy.Cold || 0) + crack;
        ail.crack = { dps: crack, freezeInc: fd, ofCold: byType.Cold > 0 ? crack / byType.Cold : 0 }; ail.crackIn = crack; // crackIn: the Crack inside byType.Cold, carried through every whole-sheet factor below (Frostbreak / Brittle leave it out)
        res.notes.push('Crack (patch 79): the ' + (isBoss ? 'Guardian' : 'rare') + ' stores ' + crackPct(GD) + '% of the cold it takes (x' + Math.max(0, 1 + dotMulti / 100).toFixed(2) + ' from your damage over time multiplier' + (crackFd ? ', x' + Math.max(0, 1 + fd / 100).toFixed(2) + ' from freeze duration, multiplied' : '') + ') and it breaks as a cold hit every 3 s: +' + Math.round(crack).toLocaleString('en-US') + ' DPS. ' + (crackFd ? 'Both raises and how they multiply checked against the game log (21 Nov 2026).' : 'From game build 102 freeze duration no longer raises it (game text and log, 4 Dec 2026).'));
      }
    }



    let chillTip = ail.chill;
    if (pyreNoAil && !ail.chill && is079(GD) && A.bEnabled && byType.Cold > 0 && apiBuildAtLeast(GD, 124, '2026-12-22')) {
      let ce = 0; for (const m of pickMods(mods, 'ChillEffect', 'Inc')) if (applies(ctx, m)) ce += m.v;
      const CM = (GD.scaling && GD.scaling.Meta) || {}, cMin = CM.ChillMinPct > 0 ? CM.ChillMinPct : 10, chillCap = A.ChillEffectCap > 0 ? +A.ChillEffectCap : 50;
      chillTip = { minSize: Math.min(chillCap, cMin * Math.max(0, 1 + ce / 100)), per: ruleNum(GD, 'r103.AILMENTS.ChillTakenPer103', 0.5) };
      res.crackPanel = crackPct(GD) / 100 * Math.max(0, 1 + dotMulti / 100);
    }




    if (is079(GD) && A.bEnabled && golemB && golemB.chill > 0 && is088(GD) && !(o.off && o.off.has('golemchill'))) {
      const per = ruleNum(GD, 'r103.AILMENTS.ChillTakenPer103', 0.5);
      const ownPct = ail.chill && ail.chill.counted ? ail.chill.taken : 0, gPct = per * golemB.chill;
      if (gPct > ownPct) {
        const k = (shockF + (gPct - ownPct) / 100) / shockF;
        for (const d of Object.keys(byType)) byType[d] *= k; if (ail.crackIn) ail.crackIn *= k;
        for (const d of Object.keys(extraBy)) extraBy[d] *= k;
        hitDpsVs *= k; res.hitDps = hitDpsVs; shockF += (gPct - ownPct) / 100;
        ail.golemChill = { size: golemB.chill, taken: gPct, own: ownPct };
        res.notes.push('Your ' + golemB.name + ' chills enemies near it ' + +golemB.chill.toFixed(1) + '%: they take ' + gPct.toFixed(1) + '% more damage from hits (' + per + '% per 1% chill' + (ownPct > 0 ? ', in place of your own chill\'s ' + ownPct.toFixed(1) + '%' : '') + '), added to shock. Counted as if it always stands by the enemy (patch 88 gem text, not checked in game).');
      }
    }





    {
      const takenK = (mitig.Cold ? mitig.Cold.taken : 1) * groundTaken * shockFOf('Cold');
      let fdBar = 0; for (const m of pickMods(mods, 'FreezeDuration', 'Inc')) if (applies(ctx, m)) { fdBar += m.v; use(m, 'freeze bar'); }




      const barAilK = apiBuildAtLeast(GD, 124, '2026-12-22') ? Math.max(0, 1 + ailDur / 100) : 1;
      res.freeze = { buildUp: Math.max(0, 1 + fdBar / 100) * barAilK, coldPerSec: takenK > 0 && !(pyreNoAil && !pyreBar) ? Math.max(0, 1 + fdBar / 100) * barAilK * Math.max(0, (byType.Cold || 0) - (ail.crack ? ail.crack.dps : 0)) / takenK : 0, coldHitsPerSec: byType.Cold > 0 ? hitsPerSec * perHitFactor * hitFactor : 0 };
    }

    let frzHelpers = null;
    const freezeHelpers = () => {
      if (frzHelpers) return frzHelpers;
      frzHelpers = [];
      for (const [lid, id] of barOthers()) {
        const r = barSheet(lid, id);
        const c = r && !r.error && !r.unsupported && r.freeze ? r.freeze.coldPerSec : 0;
        if (!(c > 0)) continue;
        const key = 'barfreeze:' + lid;
        frzHelpers.push({ id, key, name: (GD.skills[lid] || {}).Name || id, coldPerSec: c, coldHitsPerSec: r.freeze.coldHitsPerSec || 0, dps: r.totalDps || 0, hand: !r.coc, on: !(o.off && o.off.has(key)) && !handOut(lid, r) });
      }
      return frzHelpers;
    };
    let poisonDps = 0, igniteDps = 0, bleedDps = 0;
    let poisonRefill = null; const trigPoison = []; // the Poisons a Poison burst lays (see poisonRefill in the Poison block and the trigger loop)






    const ailPool = bSwitch(GD, 'mo29.META.bAilPool29', false);


    const ailIncK = (ia, type, spill) => {
      spill = spill || 0;
      const si = (res.scaleInfo || {})[type] || (res.scaleInfo || {}).Physical;




      const ho = si && si.hitOnly > 0 ? si.hitOnly : 1; // build 100 hit-only more lines (see the pieces loop): taken back out of the ailment (not for a Bleed on game data 124, which does not come through here: see bleed124)
      if (!ailPool) return Math.max(0, 1 + (ia + spill) / 100) / ho;
      const I = si && si.inc != null ? si.inc : 0;
      return (Math.max(0, 1 + I / 100 + ia / 100) / Math.max(0.01, 1 + I / 100) + (apiBuildAtLeast(GD, 99, '2026-11-30T15') ? spill / 100 : spill / 100 / Math.max(0.01, 1 + I / 100))) / ho;
    };



    const SPARK_AIL_KINDS = ['ember_spark', 'rime_spark', 'venom_spark', 'storm_brand'];
    let sparkAilK = 1;
    if (res.brand && res.brand.sparks > 0 && SPARK_AIL_KINDS.includes(lc(skillId)) && is0562(GD) && apiBuildAtLeast(GD, 96, '2026-11-27')) {
      const sp = res.brand.sparks, per = Math.max(1, ruleNum(GD, 'r87.SPARKS.PerBody', 3));
      const bodies = res.brand.total != null ? Math.max(1, sp) : Math.max(1, Math.ceil(sp / per - 1e-9), Math.min(Math.ceil(sp - 1e-9), res.brand.throwN || 0));
      sparkAilK = sp * ruleNum(GD, 'r87.SPARKS.DamageMult', 0.85) / bodies;
      res.sparkAil = { bodies, sparks: sp, strike: sparkAilK };


      const perN = Math.round(per);
      if (res.brand.total == null && Math.abs(sp - Math.round(sp)) < 1e-9 && bodies === Math.ceil(sp / perN - 1e-9) && sp % perN) {
        const m = ruleNum(GD, 'r87.SPARKS.DamageMult', 0.85), full = Math.floor(sp / perN);
        Object.defineProperty(res.sparkAil, 'bodyMix', { value: Array(full).fill(perN * m).concat([(Math.round(sp) - full * perN) * m]) }); // not enumerable: kept out of the result compare
      }
      res.notes.push('Spark ailments (game build 96 on): each body strike rolls its ailments from the whole strike, ' + +sp.toFixed(1) + ' Sparks in ' + bodies + (bodies === 1 ? ' body' : ' bodies') + ' = x' + sparkAilK.toFixed(2) + ' a strike, ' + (hitsPerSec / sparkAilK).toFixed(2) + ' ailment strikes a second (game log "SparkAil28", 30 Nov 2026).');
    }
    if (A.bEnabled && !pyreNoAil) {
      const poisonChanceStat = sumMod('PoisonChance', 'Flat');
      const hasPoison = !!hit.Poison;



      const gemPChance = (GD.gemPoison || {})[lc(skillId)];
      const basePChance = gemPChance != null ? gemPChance : A.PoisonChance;
      const pChanceRaw = (hasPoison ? basePChance : 0) + poisonChanceStat;




      const multiPoison = apiBuildAtLeast(GD, 102, '2026-12-04T12');







      const pExtraRaw = swAny(GD, 'fPoisonCount121'), pExtra = pExtraRaw != null && isFinite(+pExtraRaw) ? Math.max(0, +pExtraRaw) : is121(GD) ? 0 : 1;
      let pChance = multiPoison ? Math.min(100, Math.max(0, pChanceRaw)) + Math.max(0, pChanceRaw - 100) * pExtra : clamp(pChanceRaw, 0, 100);
      if (multiPoison && pChanceRaw > 100 && res.notes) res.notes.push(pExtra > 0 ? 'Poison chance ' + Math.round(pChanceRaw) + '%: each hit lays ' + (pChance / 100).toFixed(2) + ' Poisons on average (patch 102 notes; not checked in game).' : 'Poison chance ' + Math.round(pChanceRaw) + '%: the part over 100% adds nothing, as the extra Poisons of a hit deal no damage since Patch 121 (the game\'s own tooltip, 22 Dec 2026).');





      const eligible = ((hit.Poison ? hit.Poison.avg : 0) + (poisonChanceStat > 0 && hit.Physical ? hit.Physical.avg / ruthK : 0)) * ailCrit('Poison') / hitFactor; // ruthK: Ruthless does not raise the poison (its text, build 85)
      if (!hasPoison && !(poisonChanceStat > 0 && hit.Physical)) pChance = 0;
      if (pChance > 0 && eligible > 0) {





        let pbInc = 0, pbMore = 1, pbAdd = 0;
        if (sw119(GD, 'd17.ITEMBUILD119.bPoisonBleed119') && pickMods(mods, 'PoisonAsBleed119', 'Flat').some(m => applies(ctx, m) && (use(m), true))) { pbInc = sumMod('BleedDamage', 'Inc'); pbMore = sumMod('BleedDamage', 'More'); pbAdd = pbInc + dotInc(); }
        const pSpill = multiPoison ? 0 : ailSpill(pChanceRaw, 'Poison'), pInc = sumMod('PoisonDamage', 'Inc') + pbInc + dotInc() + pSpill, pMore = sumMod('PoisonDamage', 'More') * pbMore;



        const tipDur = snap(A.PoisonSeconds * (1 + ailDur / 100));






        let pdm = 0; if (maimPct > 0) for (const m of pickMods(mods, 'PoisonDurVsMaimed113', 'Flat')) if (applies(ctx, m)) { pdm += m.v; use(m, 'poison duration'); }
        const maimDur = pdm > 0 ? 1 + pdm / 100 : 1;
        if (pdm > 0) res.notes.push('Poisons last ' + pdm + '% longer on the Maimed enemy (x' + maimDur.toFixed(2) + ' duration; game log, 24 Dec 2026).');
        const dur = (virulence ? tipDur * virulence.DurMult : tipDur) * maimDur;




        const capGame = virulence && (rarity === 'rare' || rarity === 'boss') ? Math.max(virulence.Cap || 0, poisonCap(GD)) : poisonCap(GD);
        const cap = +o.poisonStacks > 0 ? Math.min(capGame, +o.poisonStacks) : capGame; // the player's limit (userPoisonCap above)





        const pPoolOwn = apiBuildAtLeast(GD, 117, '2026-12-16') ? ['Physical', 'Poison'].includes(sk.DamageType) : true;
        const pPool = pPoolOwn && (res.scaleInfo || {})[sk.DamageType] && hit[sk.DamageType] ? sk.DamageType : hit.Poison ? 'Poison' : 'Physical';





        let poisonRateK = 1;
        if (apiBuildAtLeast(GD, 100, '2026-12-01T03')) { const pr = sumMod('PoisonRate', 'Inc'); if (pr) poisonRateK = Math.max(0, 1 + pr / 100); }
        const perStack = eligible * sparkAilK * A.PoisonFracPerSec * (ailIncK(pInc - pSpill - (pbAdd > 0 ? pbInc : 0), pPool, pSpill) + pbAdd / 100 * ailIncK(0, pPool, 0)) * pMore * Math.max(0, 1 + dotMultiOf('Poison') / 100) * poisonRateK; // sparkAilK: a Spark's poison is the body strike's (SparkAil28, above)





        const virK = virulence && virulence.DurMult > 0 && virulence.DurMult < 1 ? 1 / virulence.DurMult : 1;

        const rolls = hitsPerSec / sparkAilK * perHitFactor / arrowShare * hitFactor * pChance / 100;
        const rate = rolls * arrowShare;






        let layK = 1;
        if (apiBuildAtLeast(GD, 124, '2026-12-22') && mitig.Physical && mitig.Poison) {
          const pPart = hit.Poison ? hit.Poison.avg : 0, phPart = poisonChanceStat > 0 && hit.Physical ? hit.Physical.avg / ruthK : 0, gen = takenOf(undefined, true);
          const phK = mitig.Physical.k * (gen > 0 ? mitig.Physical.taken / gen : 1);
          if (pPart + phPart > 0) layK = (phPart * phK + pPart * mitig.Poison.k) / (pPart + phPart);
          if (Math.abs(layK - 1) > 0.005 && !o._barProbe) res.notes.push('Poisons in a fight are laid from what the hit dealt: x' + layK.toFixed(2) + ' a stack from Physical Penetration, the enemy\'s Physical damage taken and its Poison resistance (game program and log, 24 Dec 2026).');
        }
        const stackAvg = perStack * virK * arrowShare * layK; // a weaker arrow lays a smaller stack

        const cloudRolls = cloud ? cloud.ticks * cloud.scale * hitFactor * pChance / 100 / arrowShare : 0;
        const stacksRaw = (rolls + cloudRolls) * dur;



        const cloudN = cloud && cloud.scale > 0 ? cloudRolls / cloud.scale * dur : 0, countRaw = rolls * dur + cloudN;
        let stacks = Math.min(stacksRaw, cap);
        const m = A.bPoisonTakesDamageTaken ? dotTakenFor('Poison') : 1;



        let keptDmg = stacks * stackAvg;
        if (countRaw > cap) {
          const one = perStack * virK * layK, groups = [];
          if (rollShares && rollShares.length > 1) for (const s of rollShares) groups.push([one * s, rolls / rollShares.length * dur]);
          else groups.push([stackAvg, rolls * dur]);
          if (cloudN > 0) groups.push([stackAvg * cloud.scale, cloudN]);
          let left = cap; keptDmg = 0;
          for (const [size, n] of groups.sort((a, b) => b[0] - a[0])) { const k = Math.min(left, n); keptDmg += k * size; left -= k; }
          if (stackAvg > 0) stacks = keptDmg / stackAvg; // in full-size stacks, as before
          res.notes.push('Poison: ' + Math.round(countRaw) + ' Poisons laid over their time' + (cloudN > 0 ? ' (' + Math.round(cloudN) + ' of them the small ones of the ' + (cloud.bomb ? 'smoke' : 'cloud') + '\'s ticks)' : '') + ', the enemy holds ' + cap + (cap < capGame ? ' (your setting under More fight settings)' : ' (game log, 11 Dec 2026)') + '; the strongest stay.');
        }
        poisonDps = keptDmg * m;




        if (exposeOwn && exposePct > 0) poisonDps *= 1 + exposePct / 100;




        const exposeK = exposeOwn && exposePct > 0 ? 1 + exposePct / 100 : 1, one0 = perStack * virK * layK;
        poisonRefill = extra => {
          const groups = [];
          if (rollShares && rollShares.length > 1) for (const s of rollShares) groups.push([one0 * s, rolls / rollShares.length * dur]);
          else groups.push([stackAvg, rolls * dur]);
          if (cloudN > 0) groups.push([stackAvg * cloud.scale, cloudN]);
          let bursts = 0;
          for (const x of extra) { const n = x.events * pChance / 100 * dur; if (n > 0 && x.ratio > 0) { groups.push([one0 * x.ratio, n]); bursts += n; } }
          const count = groups.reduce((a, g) => a + g[1], 0);
          let left = cap, kept = 0;
          for (const [size, n] of groups.sort((a, b) => b[0] - a[0])) { const k = Math.min(left, n); kept += k * size; left -= k; }
          const i = res.notes.findIndex(n => /^Poison: \d+ Poisons laid over their time/.test(n)); if (i >= 0) res.notes.splice(i, 1);
          if (count > cap) res.notes.push('Poison: ' + Math.round(count) + ' Poisons laid over their time' + (cloudN > 0 ? ' (' + Math.round(cloudN) + ' of them the small ones of the ' + (cloud.bomb ? 'smoke' : 'cloud') + '\'s ticks' + (bursts > 0 ? ', ' + Math.round(bursts) + ' from your Poison bursts' : '') + ')' : bursts > 0 ? ' (' + Math.round(bursts) + ' from your Poison bursts)' : '') + ', the enemy holds ' + cap + (cap < capGame ? ' (your setting under More fight settings)' : ' (game log, 11 Dec 2026)') + '; the strongest stay.');
          return { dps: kept * m * exposeK + (burstUsesUp(GD) ? 0 : burstDps), stacks: stackAvg > 0 ? kept / stackAvg : 0 };
        };



        const burstPct = sumMod('PoisonBurst76', 'Flat');
        let burstDps = 0;
        if (burstPct > 0) {
          const every = Math.max(1, ruleNum(GD, 'r76.UNIQUES.Every', 12));
          burstDps = (rolls / every) * (burstPct / 100) * stacks * stackAvg * dur / 2 * m;
          if (!burstUsesUp(GD)) poisonDps += burstDps;
          if (burstUsesUp(GD)) res.notes.push('Poison burst (patch 80): every ' + every + 'th poison bursts for ' + Math.round(burstPct) + '% of the poison still to come (~' + (rolls / every).toFixed(2) + ' bursts/s), about ' + shownN(GD, burstDps) + ' a second brought forward. It uses up those poisons, so it adds no damage on a lasting target (it helps kill before poisons run out).');
          else res.notes.push('Poison burst: every ' + every + 'th poison bursts for ' + Math.round(burstPct) + '% of the poison still to come (~' + (rolls / every).toFixed(2) + ' bursts/s) = +' + shownN(GD, burstDps) + ' DPS. Model from the item text, not checked against the game yet.');
        }






        const sparkHits = sparkAilK !== 1 && apiBuildAtLeast(GD, 117, '2026-12-16') ? sparkAilK : 1, sparkConvK = sparkHits !== 1 && res.convergence && res.convSheetK < 1 ? res.convSheetK : 1;
        const sparkStillK = sparkHits !== 1 && res.stillRateK > 1 ? res.stillRateK : 1;
        const panelStacks = Math.min(rate * tipDur * sparkHits * sparkConvK * sparkStillK, poisonCap(GD));
        ail.poison = { chance: pChance, eligible, duration: dur, tipDuration: tipDur, virulence: !!virulence, perStack, stacks, stacksRaw, cap, panelStacks, panelStackK: 1 / (sparkHits * sparkStillK), inc: pInc, more: pMore, dps: poisonDps, burstDps, burstPct, perHitTotal: perStack * virK * dur };
        if (virK !== 1 || layK !== 1) ail.poison.fightStack = perStack * virK * layK;
        if (poisonRateK !== 1) res.notes.push('Your Poisons tick ' + Math.round((poisonRateK - 1) * 100) + '% faster: ' + Math.round((poisonRateK - 1) * 100) + '% more Poison damage a second for the same time (game log, 6 Dec 2026).');
        if (virulence) res.notes.push('Virulence (Dragonling): ' + (dur < tipDur ? 'poisons deal their damage in ' + dur.toFixed(2) + ' s in combat instead of the tooltip\'s ' + tipDur.toFixed(2) + ' s (the same total, faster; game log, 6 Dec 2026); ' : 'poisons keep their full time (the game runs the rule without its price: log 16 Nov 2026 "Ascend76: on"); ') + (cap < 1e5 ? 'Rares and Guardians hold up to ' + cap + ' stacks.' : 'No stack cap (patch 102), so its 60-stack raise adds nothing.') + (dur < tipDur ? ' The skill panel DPS uses the tooltip duration, like the game.' : ''));
      }




      const ownIg = /(\d+(?:\.\d+)?)% chance to Ignite(?: \(stacks up to (\d+)\))?/i.exec(sk.Description || '');
      const igChanceRaw = pyreNoIgnite ? 0 : (hit.Fire ? A.IgniteChance + (ownIg ? +ownIg[1] : 0) : 0) + sumMod('IgniteChance', 'Flat');
      const igChance = clamp(igChanceRaw, 0, 100);
      if (hit.Fire && igChance > 0) {
        const iSpill = ailSpill(igChanceRaw, 'Ignite'), iInc = sumMod('IgniteDamage', 'Inc') + dotInc() + iSpill, iMore = sumMod('IgniteDamage', 'More');
        const dur = snap(A.IgniteSeconds * (1 + ailDur / 100));
        const dps1 = hit.Fire.avg * ailRepK * sparkAilK * ailCrit('Ignite') * A.IgniteFrac / A.IgniteSeconds * ailIncK(iInc - iSpill, 'Fire', iSpill) * iMore * Math.max(0, 1 + dotMultiOf('Ignite') / 100); // sparkAilK: a Spark's ignite is the body strike's (SparkAil28)






        let pillarRolls = 0;
        for (const m of mods) {
          if (m.stat !== 'Trigger' || !String(m.key || '').startsWith('support:') || !SUPPORT_TRIGGERS_85.has(lc(String(m.key).slice(8)))) continue;
          const t = trigParse(m);
          if (t.shape === 'DawnPillar' && t.when === 'Hit' && t.nth > 0 && condsOk(ctx, t.conds.filter(x => !GD.skills[lc(x)]))) pillarRolls += 1 / t.nth;
        }





        const chainRolls = res.unusedChains && res.unusedChains.k > 1 && apiBuildAtLeast(GD, 102, '2026-12-04T12') ? res.unusedChains.k : 1;
        const mu = hitsPerSec / sparkAilK * (1 + pillarRolls) * chainRolls * igChance / 100 * dur;
        if (pillarRolls > 0) res.notes.push('Dawn Pillars roll ignites too: ' + Math.round((1 + pillarRolls) * 100) + '% of the hit\'s ignite rolls, each at the hit\'s ignite size (the skill panel, 1 Dec 2026).');
        const uptime = 1 - Math.exp(-mu);



        let stacks = 1;
        for (const m of pickMods(mods, 'IgniteStacks', 'Flat')) { stacks += m.v; use(m, 'ignite stacks'); }
        stacks = Math.max(1, Math.round(stacks));



        if (ownIg && +ownIg[2] > 1) { stacks += +ownIg[2] - 1; res.notes.push(sk.Name + ': its own ignites stack up to ' + ownIg[2] + ', and other ignite stack lines add to that (skill text, patch 104; not checked in game).'); }




        const IGNITE_CAP = apiBuildAtLeast(GD, 102, '2026-12-04T09') ? 25 : 8;
        if (stacks > IGNITE_CAP) { res.notes.push('Ignites burning at once: ' + stacks + ' from your lines, the game keeps at most ' + IGNITE_CAP + (IGNITE_CAP === 25 ? ' (in-game tooltip, build 102, 4 Dec 2026).' : ' (game log "IgniteTop262" and the skill tooltip, 2 Dec 2026).')); stacks = IGNITE_CAP; }
        let burning = uptime;
        if (stacks > 1) { burning = 0; let p = Math.exp(-mu), cum = 0; for (let k = 0; k < stacks; k++) { cum += p; burning += 1 - cum; p *= mu / (k + 1); } }





        let igTop = 1, igTop1 = 1;
        if (apiBuildAtLeast(GD, 96, '2026-11-27') && mu > stacks && hit.Fire.max > 0) {
          const r = clamp((hit.Fire.min || 0) / hit.Fire.max, 0, 1);
          igTop = (r + (1 - r) * (1 - (stacks + 1) / (2 * (mu + 1)))) / ((1 + r) / 2);
          igTop1 = (r + (1 - r) * (1 - 1 / (mu + 1))) / ((1 + r) / 2); // the strongest one roll of the burn's life (KindleStrong36 below)
          if (igTop > 1.001) res.notes.push('Ignites kept (game build 96 on): the ' + stacks + ' strongest of ' + mu.toFixed(1) + ' ignites rolled in a burn\'s life = x' + igTop.toFixed(3) + ' the average ignite (game log "IgniteTop262"; the hit\'s roll range taken as even, crits left out).');
        }




        let igPanelTop = null;
        const mix = res.sparkAil && res.sparkAil.bodyMix;
        if (mix && apiBuildAtLeast(GD, 96, '2026-11-27') && mu > stacks && hit.Fire.max > 0) {
          const lo = hit.Fire.min || 0, hi = Math.max(hit.Fire.max, lo + 1e-9), B = mix.length, sMean = mix.reduce((a, b) => a + b, 0) / B;
          const above = x => mix.reduce((a, s) => a + clamp((s * hi - x) / (s * (hi - lo)), 0, 1), 0) / B; // share of rolls above x
          let sum = 0;
          for (let i = 1; i <= stacks; i++) {
            const q = i / (mu + 1); let a = 0, b = Math.max(...mix) * hi;
            for (let it = 0; it < 60; it++) { const x = (a + b) / 2; if (above(x) > q) a = x; else b = x; }
            sum += (a + b) / 2;
          }
          igPanelTop = igTop;
          igTop = sum / stacks / (sMean * (lo + hi) / 2);
          res.notes.push('Spark bodies: in a fight the Sparks fill bodies of 3 (' + mix.map(s => 'x' + s.toFixed(2)).join(', ') + ' a strike), so the strongest ignites come from the full bodies: the ' + stacks + ' kept = x' + igTop.toFixed(3) + ' the average ignite (the skill panel takes every body at the average, x' + igPanelTop.toFixed(3) + '; game log "SparkFill90", 20 Dec 2026).');
        }
        const kindle = is079(GD) ? feedsOnTop(mu, ruleNum(GD, 'r103.AILMENTS.KindleMax103', 20)) * p80(GD, 'r103.AILMENTS.KindlePct103', 25) / 100 : 0;




        const fireTaken = bSwitch(GD, 'r113.META.bFireTaken120', false) ?ruleNum(GD, 'r113.META.fFireTakenIgnite120', 0) : 0;



        const ig100 = apiBuildAtLeast(GD, 100, '2026-12-01T03') && (rule === 'add' || rule === 'kinds');




        const igRollTaken = ig100 && mitig.Fire ? takenOf('Fire', false, false, false, 'Sentence', apiBuildAtLeast(GD, 101, '2026-12-02')) : mitig.Fire ? mitig.Fire.taken : 1;





        const igDealtK = apiBuildAtLeast(GD, 99, '2026-11-30T15') && mitig.Fire ? mitig.Fire.k * igRollTaken * groundTaken : 1;
        if (igDealtK !== 1) res.notes.push('Ignite (game build 99): rolled from the hit as dealt, after the enemy resistance and the takes-more effects (x' + igDealtK.toFixed(2) + (ig100 ? '; from build 100 without your Sentence' : '') + '), and its ticks take the damage-over-time effects again' + (ig100 ? ', not the curses\' Fire lines (game log, 1 Dec 2026).' : ' (game log, 30 Nov 2026).'));
        const igTickTaken = ig100 ? takenOf(undefined, false, true) * dotShockF : dotTakenFor('Fire');
        igniteDps = dps1 * igDealtK * (burning * igTop + kindle) * igTickTaken * (dotShockF + fireTaken) / dotShockF;
        if (fireTaken > 0) res.notes.push('Ignite (patch 97): the ignited enemy takes ' + Math.round(fireTaken * 100) + '% more damage from Ignite ticks, added with shock (switch r113.META fFireTakenIgnite120).');
        if (kindle > 0) res.notes.push('Kindle (patch 79): ignites on a burning enemy feed the fire ' + p80(GD, 'r103.AILMENTS.KindlePct103', 25) + '% of their own burn, ' + (kindle / (p80(GD, 'r103.AILMENTS.KindlePct103', 25) / 100)).toFixed(1) + ' feedings on average = x' + ((burning * igTop + kindle) / Math.max(burning * igTop, 1e-9)).toFixed(2) + ' ignite (the game log shows the same rule).');





        const igPanelKindle = is079(GD) && apiBuildAtLeast(GD, 92, '2026-11-26') ? Math.min(ruleNum(GD, 'r103.AILMENTS.KindleMax103', 20) * igTop1, mu) * p80(GD, 'r103.AILMENTS.KindlePct103', 25) / 100 : 0;
        ail.ignite = { chance: igChance, dps1, uptime, duration: dur, dps: igniteDps, stacks, burning, top: igTop, dealtK: igDealtK, panelKindle: igPanelKindle, panelBurning: Math.min(stacks, mu), mu, rr: hit.Fire.max > 0 ? clamp((hit.Fire.min || 0) / hit.Fire.max, 0, 1) : 1 };
        if (igPanelTop != null) ail.ignite.panelTop = igPanelTop; // the panel keeps the averaged body strike (Spark bodies above)
        if (stacks > 1) res.notes.push('Ignites stack: up to ' + stacks + ' burn at once, ' + burning.toFixed(2) + ' on average (from how often you ignite in ' + (+dur.toFixed(2)) + ' s). The count matches the game\'s "N kept" and its tooltip\'s "up to N at once" (2 Dec 2026).');




        const bdR = (GD.dragon.rules || {}).Backdraft || {};
        const bdNew = bdR.BigCrit != null;
        const bdOn = bdNew ? Math.min(100, critChance + bdR.BigCrit) : 100, bdOff = bdNew ? critChance * (1 - (bdR.OtherCritLess ?? 25) / 100) : critChance;
        if (ascFlag('Asc71_Backdraft')) res.backdraftCrit = uptime * bdOn + (1 - uptime) * bdOff;
        if (ascFlag('Asc71_Backdraft') && bdNew && byType.Fire !== undefined && critFactor > 0) {
          const fOf = c => (1 - c / 100) * nonCritMult + c / 100 * effectiveMulti / 100;
          const blended = uptime * fOf(bdOn) + (1 - uptime) * fOf(bdOff);
          const delta = byType.Fire * (blended / critFactor - 1);
          byType.Fire += delta; hitDpsVs += delta; res.hitDps = hitDpsVs;
          res.backdraft = { uptime, critOn: bdOn, critOff: bdOff, blendedFactor: blended, normalFactor: critFactor };
          res.notes.push('Backdraft: your Fire hits on Ignited enemies have ' + Math.round(bdOn) + '% crit chance (+' + bdR.BigCrit + '%), ' + Math.round(bdOff) + '% on the rest (25% less); Ignited ' + Math.round(uptime * 100) + '% of the time, so Fire hit damage x' + (blended / critFactor).toFixed(2) + '. From the node text; not checked.');
        } else if (ascFlag('Asc71_Backdraft') && byType.Fire !== undefined && critFactor > 0) {
          const keep = bdR.MultiKeep || 0.8;
          const forcedMulti = 100 + (effectiveMulti - 100) * keep;
          const blended = uptime * (forcedMulti / 100) + (1 - uptime) * critFactor;
          const delta = byType.Fire * (blended / critFactor - 1);
          byType.Fire += delta; hitDpsVs += delta; res.hitDps = hitDpsVs;
          res.backdraft = { uptime, forcedMulti, blendedFactor: blended, normalFactor: critFactor };
          res.notes.push('Backdraft: Fire hits on Ignited enemies always crit at ' + Math.round(forcedMulti) + '% damage (80% of the crit bonus). Counted for the ' + Math.round(uptime * 100) + '% of the time the enemy is Ignited; Fire hit damage x' + (blended / critFactor).toFixed(2) + '.');
        }
      }






      let bleedChanceRaw = sumMod('BleedChance', 'Flat');







      let wheelMore = 1;
      {
        const reps = (res.hits.repeats || 0) + (res.hits.afterimages || 0);
        if (ascFlag('Asc71_WoundEcho') && reps > 0 && hit.Physical) {
          const add = (+((((GD.dragon || {}).rules || {}).WoundEcho || {}).Chance) || 30) * reps / (1 + reps);
          bleedChanceRaw += add;
          res.notes.push('Wound Echo: your repeats have +' + (+((((GD.dragon || {}).rules || {}).WoundEcho || {}).Chance) || 30) + '% chance to cause Bleeding; ' + reps + ' of the ' + (1 + reps) + ' hits a use are repeats, so +' + add.toFixed(1) + '% on average. Best guess from the node text; not checked in game.');
        }
        let wb = 0; if (lc(skillId) === 'wheeling_axe' && sk.bReturnFlight) for (const m of pickMods(mods, 'WheelBleedMore', 'Flat')) { wb += m.v; use(m, 'return pass bleed'); }
        if (wb > 0 && hit.Physical) {
          bleedChanceRaw = (Math.min(100, bleedChanceRaw) + 100) / 2; wheelMore = 1 + wb / 100;
          res.notes.push('Jarlsbane: Wheeling Axe\'s return pass always causes Bleeding, and that Bleeding deals ' + wb + '% more (the bleed held is taken as a return-pass one). Best guess from the line\'s text; not checked in game.');
        }
      }
      const bleedChance = clamp(bleedChanceRaw, 0, 100);
      if (bleedChance > 0 && hit.Physical) {




        const stackInc121 = is121(GD) ? pickMods(mods, 'BleedStacks', 'Flat').reduce((a, m) => a + m.v, 0) * ruleNum(GD, 'd14.W14META2.fBleedStackLine14', 10) : 0;
        const bSpill = ailSpill(bleedChanceRaw, 'Bleed'), bInc = sumMod('BleedDamage', 'Inc') + dotInc() + bSpill + stackInc121, bMore = sumMod('BleedDamage', 'More') * wheelMore;
        let baseDur = A.BleedSeconds > 0 ? +A.BleedSeconds : 4;
        for (const s of res.supports) { const d = s.ok && GD.supports[lc(s.id)] && /Bleeding[^.]*?for (\d+(?:\.\d+)?) s(?:econds)?\b/i.exec(GD.supports[lc(s.id)].Description || ''); if (d) { baseDur = +d[1]; break; } }
        const dur = snap(baseDur * (1 + ailDur / 100));





        const bleed124 = is121(GD) && bSwitch(GD, 'd19.FIX121.bBleedPoolMore121', false);
        const bIncK = bleed124 ? (() => { const si = (res.scaleInfo || {}).Physical, I = si && si.inc != null ? si.inc : 0; return Math.max(0, 1 + I / 100 + (bInc - stackInc121) / 100) / Math.max(0.01, 1 + I / 100) + stackInc121 / 100; })() : ailIncK(bInc - bSpill, 'Physical', bSpill);





        const bleedLayK = bleed124 && apiBuildAtLeast(GD, 124, '2026-12-22') && mitig.Physical && mitig.Physical.k > 0 ? mitig.Physical.k * 1.04 / (((res.scaleInfo || {}).Physical || {}).hitOnly > 0 ? res.scaleInfo.Physical.hitOnly : 1) : 1;
        if (Math.abs(bleedLayK - 1) > 0.005 && !o._barProbe) res.notes.push('Bleeds in a fight are laid from the Physical the hit dealt: x' + bleedLayK.toFixed(2) + ' (Physical Penetration, the hit-only more taken out, x1.04 measured; game program and log, 24 Dec 2026).');
        const coef = sparkAilK * (A.BleedFracPerSec || 0.5) * bIncK * bMore * Math.max(0, 1 + dotMultiOf('Bleed') / 100); // sparkAilK: a Spark's bleed is the body strike's
        const dps1 = hit.Physical.avg * ailRepK / ruthK * ailCrit('Bleed') * coef; // a bleed from the average hit (Ruthless taken out: it does not raise the bleed, its text, build 85)





        const bleedShare = bSwitch(GD, 'r113.META.bTrapAil113', false) && countFactor > 0 && countFactor < 1 && (shape === 'trap_support' || res.totem) ? countFactor : 1;
        const rollsPerSec = hitsPerSec / sparkAilK * perHitFactor / bleedShare / arrowShare * hitFactor * bleedChance / 100;
        const uptime = 1 - Math.exp(-rollsPerSec * dur);


        const P = hit.Physical, shares = rollShares || [1];
        const bPre = ailPreCrit(GD, 'Bleed'); // patch 90: no crit roll in the bleed's size
        const bKeep = bPre ? ailKeep('Bleed') : 0; // patch 93: a CritBleedKeep line gives a crit's bleed that share of its extra damage back (see ailKeep)
        let keepArgs = null, bleedKeepK = 1; // for the fight's replay of which Bleeds stay (bleedKeepHeld)
        const STACK115 = 25; let eTop = null; // Patch 115: the bleeds one enemy holds (patch notes: up to 25), and their expected sum (below)
        let kept = P.avg * ailCrit('Bleed');
        if (rollsPerSec > 0 && P.max > 0) {
          const lo = P.min > 0 ? P.min : P.avg, span = Math.max(0, (P.max || P.avg) - lo);
          const cc = bPre && !(bKeep > 0) ? 0 : critChance / 100, cm = bPre ? 1 + bKeep * Math.max(0, ailMulti / 100 - 1) : effectiveMulti / 100, nc = bPre ? 1 : nonCritMult;
          const under = v => span > 0 ? clamp((v - lo) / span, 0, 1) : (v >= lo ? 1 : 0); // P(plain hit <= v)
          const mu = rollsPerSec * dur / shares.length;
          const top = (P.max || P.avg) * Math.max(cm, nc, 1) * Math.max(...shares), n = 400, dx = top / n;


          const minK = (m, K) => { let on = 0, p = Math.exp(-m), cum = 0; for (let k = 0; k < K; k++) { cum += p; on += 1 - cum; p *= m / (k + 1); } return on; };
          let e = 0; eTop = 0;
          for (let i = 0; i < n; i++) {
            const x = (i + 0.5) * dx; let L = 0;
            for (const sh of shares) L += mu * (1 - ((1 - cc) * under(x / (sh * nc)) + cc * under(x / (sh * cm))));
            e += (1 - Math.exp(-L)) * dx;
            eTop += minK(L, STACK115) * dx;
          }
          kept = e / Math.max(uptime, 1e-9); // the strongest bleed while one is up
          keepArgs = { lo, span, cc, cm, nc };
        }
        let dpsKept = kept * coef;
        const strongAlone = dpsKept; let stackCap = 1; // the strongest bleed alone (before any stacking), and the bleeds one enemy holds





        let bStacks = 0; for (const m of pickMods(mods, 'BleedStacks', 'Flat')) { bStacks += m.v; use(m, 'bleed stacks'); }





        const bleedStack14 = apiBuildAtLeast(GD, 115, '2026-12-15T15') && bSwitch(GD, 'd14.W14META2.bBleedStack14', true);
        const onAtOf = (m, cap) => { let on = 0, p = Math.exp(-m), cum = 0; for (let k = 0; k < cap; k++) { cum += p; on += 1 - cum; p *= m / (k + 1); } return on; };
        let bleedEach = 1;
        if (bleedStack14) {
          bleedEach = ruleNum(GD, 'd14.W14META2.fBleedEach14', 0.35) * (stackInc121 ? 1 : 1 + bStacks * ruleNum(GD, 'd14.W14META2.fBleedStackLine14', 10) / 100); // 121: in bInc above
          stackCap = STACK115;






          const keepHalf = eTop != null && is121(GD) && swOn(GD, 'bBleedKeep121', () => true) && bPre && bKeep === 1 && !!(+swAny(GD, 'AilKeep124') & 1);
          const mu = rollsPerSec * dur, onAt = onAtOf(mu, stackCap), stackDps = (eTop != null ? (keepHalf ? (eTop * coef + dps1 * onAt) / 2 : eTop * coef) : dps1 * onAt) * bleedEach;
          res.notes.push('Bleeds stack (Patch 115): every bleed laid is its own stack at ' + Math.round(ruleNum(GD, 'd14.W14META2.fBleedEach14', 0.35) * 100) + '% of its hit\'s bleed' + (bStacks > 0 ? ', ' + Math.round(bStacks * ruleNum(GD, 'd14.W14META2.fBleedStackLine14', 10)) + (stackInc121 ? '% increased' : '% more') + ' from your Bleed stack lines' : '') + ': ' + onAt.toFixed(2) + ' of at most ' + stackCap + ' on the enemy on average, ' + shownN(GD, stackDps) + '/s (game launch log, 15 Dec 2026).');





          if (keepArgs && rollsPerSec > 0 && apiBuildAtLeast(GD, 124, '2026-12-22') && swOn(GD, 'bBleedKeep121', () => true) && stackDps > 0) {
            const mir = sk.Mirage && sk.Mirage.Hops > 1 && sk.Mirage.FinalScale > 1 && !rollShares ? Array.from({ length: sk.Mirage.Hops }, (_, k) => k === sk.Mirage.Hops - 1 ? sk.Mirage.FinalScale : 1) : null;
            const sh = mir || rollShares || [1], mean = sh.reduce((a, b) => a + b, 0) / sh.length;
            const heldSum = bleedKeepHeld(Math.max(0.01, rollsPerSec * dur / (mir ? mean : 1)), keepArgs.lo, keepArgs.span, keepArgs.cc, keepArgs.cm, keepArgs.nc, sh, stackCap);
            bleedKeepK = heldSum * coef * ailRepK * bleedEach / stackDps;
            if (Math.abs(bleedKeepK - 1) > 0.02 && !o._barProbe) res.notes.push('Bleeds held in a fight: a replay of the keep rule in the game' + (mir ? ', the bigger cuts of the last flight as their own Bleeds' : '') + (ailRepK !== 1 ? ', the repeat price undone' : '') + ': x' + bleedKeepK.toFixed(2) + ' on the Bleed (game log, 24 Dec 2026).');
          }
          dpsKept = stackDps / Math.max(uptime, 1e-9);
        } else if (bStacks > 0) {


          const capB = 1 + Math.min(Math.round(bStacks), apiBuildAtLeast(GD, 102, '2026-12-04T12') ? 24 : Infinity), mu = rollsPerSec * dur;
          let onAt = 0, p = Math.exp(-mu), cum = 0; for (let k = 0; k < capB; k++) { cum += p; onAt += 1 - cum; p *= mu / (k + 1); }




          const first = 1 - Math.exp(-mu), lone = apiBuildAtLeast(GD, 99, '2026-11-30');




          const stackDps = lone ? strongAlone * uptime + dps1 * 0.35 * Math.max(0, onAt - first) : dps1 * 0.35 * onAt;
          res.notes.push('Bleeds stack (+' + Math.round(bStacks) + '): ' + onAt.toFixed(2) + ' of ' + capB + ' on the enemy on average, ' + (lone ? 'the strongest in full, each other ' : 'each ') + '65% weaker: ' + shownN(GD, stackDps) + '/s against ' + shownN(GD, dpsKept * uptime) + '/s for the strongest bleed alone.');
          dpsKept = stackDps / Math.max(uptime, 1e-9); // so dpsKept x uptime below equals the stacked bleed
          if (lone) stackCap = capB;
        }




        let shareK = 1;
        if (cocSrcOpts && res.coc && res.coc.attack && !res.coc.selfRepeat && !o._barProbe && res.coc.source && lc(res.coc.source) !== lc(skillId)) {
          let sb = null;
          try { const sr = calcSkill(GD, ch, res.coc.source, Object.assign({}, cocSrcOpts, { _early: false, _barProbe: true })); sb = sr && !sr.error && !sr.unsupported && sr.ailments ? sr.ailments.bleed : null; } catch (e) { sb = null; }
          const own = dpsKept * uptime;
          if (sb && sb.strong > 0 && sb.uptime > 0 && own > 0) {
            const mu = rollsPerSec * dur, muA = sb.rollsPerLife || 0;
            let add = uptime * Math.max(0, strongAlone - sb.strong * sb.uptime);
            if (bleedStack14) {

              const sh = mu / Math.max(1e-9, mu + muA);
              add = bleedEach * (onAtOf(mu + muA, stackCap) * (sh * dps1 + (1 - sh) * sb.dps1) - onAtOf(muA, stackCap) * sb.dps1);
            } else if (stackCap > 1) {

              const extras = m => { let on = 0, p = Math.exp(-m), cum = 0; for (let k = 0; k < stackCap; k++) { cum += p; on += 1 - cum; p *= m / (k + 1); } return on - (1 - Math.exp(-m)); };
              const sh = mu / Math.max(1e-9, mu + muA);
              add += 0.35 * (extras(mu + muA) * (sh * dps1 + (1 - sh) * sb.dps1) - extras(muA) * sb.dps1);
            }
            shareK = clamp(add / own, 0, 1);
            if (shareK < 1) {
              dpsKept *= shareK;
              res.notes.push('Bleeding shared with ' + res.coc.sourceName + ': one enemy holds one set of bleeds for all your skills, and ' + res.coc.sourceName + ' already lays ' + muA.toFixed(1) + ' in a bleed life against the ' + mu.toFixed(1) + ' of this skill. Counted here: only what this skill adds to them, ' + Math.round(shareK * 100) + '% of its own bleed (game log, 9 Dec 2026).');
            }
          }
        }
        const wound = is079(GD) ? feedsOnTop(rollsPerSec * dur, p80(GD, 'r103.AILMENTS.WoundMax103', 6)) * p80(GD, 'r103.AILMENTS.WoundPct103', 6) / 100 * dps1 * shareK : 0;




        let tear = 0, tearCash = 0;
        if (is079(GD) && uptime > 0) {
          const tearPct = p80(GD, 'r103.AILMENTS.TearPct103', 50) / 100, tearCd = p80(GD, 'r103.AILMENTS.TearCd103', 1), TEAR_KEEP = is121(GD) ? 0 : apiBuildAtLeast(GD, 91, '2026-11-25') ? 0.2 : 0.4; // 121: "a Tear pays back all it cashes" (AilRole121), "TearDebt110 ... keeps 0%" (launch log 20 Dec 2026)
          const landing = hitsPerSec * perHitFactor / bleedShare / arrowShare * hitFactor; // hits a second that can roll a bleed
          const slam = ctx.tags.has('slam'), xRoll = landing * (slam ? 1 : clamp(critChance, 0, 100) / 100);



          const drawUses = !slam && finalDrawK > 1 && res.speed && res.speed.usesPerSec > 0 ? res.speed.usesPerSec : 0;
          const x = xRoll + drawUses * (1 - clamp(critChance, 0, 100) / 100);
          if (x > 0) {
            const perSecUp = drawUses > 0 && !(xRoll > 0) ? drawUses / Math.max(1, Math.ceil(tearCd * drawUses - 1e-9)) : x / (1 + x * tearCd), gap = 1 / perSecUp;



            const span = 2 * dur * (1 - 0.5 / Math.max(1, rollsPerSec * dur)); // twice the seconds of bleed a tear finds (see above)
            const tearCap = is088(GD) ? ruleNum(GD, 'r114.META.TearSecs114', 4) : Infinity;



            const tearFull = bleedStack14 && rollsPerSec * dur >= stackCap;
            const comingSec = tearFull ? Math.min(tearCap, dur) : span <= tearCap ? span / 2 : tearCap - tearCap * tearCap / (2 * span);
            const coming = (dpsKept + wound / uptime) * comingSec;
            tearCash = tearFull ? uptime * perSecUp * tearPct * coming : Math.min(uptime * perSecUp * tearPct * coming, (dpsKept * uptime + wound) / (1 - TEAR_KEEP));




            if (tearFull && is121(GD)) tearCash = Math.min(tearCash, 1.25 * (dpsKept * uptime + wound));
            tear = TEAR_KEEP * tearCash;
            res.notes.push('Tear: ' + (slam ? 'every Slam hit' : drawUses > 0 ? 'crits (' + Math.round(critChance) + '%, and The Final Draw\'s sure crit each use)' : 'crits (' + Math.round(critChance) + '%)') + ' on the bleeding enemy cash ' + Math.round(tearPct * 100) + '% of the bleed still coming, at most once every ' + tearCd + ' s: ' + (uptime * perSecUp).toFixed(2) + ' tears a second, each finding about ' + shownN(GD, coming) + ' still coming: ' + shownN(GD, tearCash) + ' cashed a second as Physical bursts (no Sentence of Rot on them). The game keeps ' + Math.round(TEAR_KEEP * 100) + '% of the cashed part and takes the rest back from later ticks (' + (TEAR_KEEP < 0.4 ? 'the game\'s launch log, builds 91 to 102' : 'game log, 19 Nov 2026') + '): +' + shownN(GD, tear) + '/s.');
          }
        }





        const tearPhys = swOn(GD, 'd16.BLEED118.bBleedLive118', () => apiBuildAtLeast(GD, 118, '2026-12-17')) ? 'Physical' : undefined;
        const tickTaken = dotTakenFor('Physical'), burstTaken = Math.min(tickTaken, takenOf(tearPhys, false) * dotShockF);

        bleedDps = (Math.max(0, dpsKept * uptime + wound + tear - tearCash) * tickTaken + tearCash * burstTaken) * woeWeaveK * bleedLayK * bleedKeepK; // bleedLayK: the fight's lay only, so the sheet fields above stay the hover's
        if (woeWeaveK > 1) res.notes.push('Bleeding: Woeweaver raises the bleed too, x' + woeWeaveK.toFixed(2) + ': the bleed is laid from the bigger hit (game log, 16 Nov 2026).');
        if (wound > 0) res.notes.push('Deep Wound (patch 79): bleeds on a bleeding enemy deepen it by ' + p80(GD, 'r103.AILMENTS.WoundPct103', 6) + '% of their own bleed, +' + shownN(GD, wound) + '/s on top of the strongest (the game log shows the same rule).');
        ail.bleed = { sheetK: ailPreCrit(GD, 'Bleed') && ailKeep('Bleed') !== ailKeepMemo._Bleed ? (1 + ailKeepMemo._Bleed * critChance / 100 * Math.max(0, ailMulti / 100 - 1)) / ailCrit('Bleed') : 1, chance: bleedChance, dps1, dpsKept, strong: strongAlone, cap: stackCap, stack14: bleedStack14 ? bleedEach : 0, tearCash, keptX: dpsKept / dps1, rollsPerLife: rollsPerSec * dur, pMin: P.min > 0 ? P.min : P.avg, pMax: P.max || P.avg, pAvg: P.avg, uptime, duration: dur, dps: bleedDps, more: bMore, inc: bInc, wound, tear };
        if (!bleedStack14) res.notes.push('Bleeding: ' + Math.round(bleedChance) + '% chance, ' + (rollsPerSec * dur).toFixed(1) + ' bleeds rolled in one ' + dur + ' s bleed life; the strongest holds: ' + Math.round(dpsKept) + '/s (x' + (dpsKept / dps1).toFixed(2) + ' a bleed from the average hit), up ' + Math.round(uptime * 100) + '% of the time. Counted on a standing enemy: bleeds deal 50% more while it moves.');
      }
    }







    let groundBurn = 0, holyTaken = 0;
    const avgHitOf = h => Object.values(h).reduce((s, x) => s + (x && x.avg > 0 ? x.avg : 0), 0);
    if (!o._sheetPass && !auditOff('groundBurn') && A.IgniteFrac > 0 && avgHitOf(hit) > 0) {
      let pct = (sk.Pyre117 || {}).IgnitePct || 0, secs = (sk.Pyre117 || {}).Duration || 3, from = sk.Name;
      for (const m of pickMods(mods, 'TrailEmbers117', 'Flat')) if (applies(ctx, m)) { use(m); if (m.v > pct) { pct = m.v; secs = 3; from = 'Trail of Embers'; } }
      if (pct > 0) {
        groundBurn = Math.min(1, usesPerSec * secs);
        const big = mitig.Fire || mitig[Object.keys(hit).filter(d => hit[d] && mitig[d]).sort((a, b) => hit[b].avg - hit[a].avg)[0]] || { k: 1, taken: 1 };
        const own = ail.ignite, base = avgHitOf(hit) * pct / 100;
        const one = base * ailCrit('Ignite') * A.IgniteFrac / A.IgniteSeconds * ailIncK(sumMod('IgniteDamage', 'Inc') + dotInc(), 'Fire', 0) * sumMod('IgniteDamage', 'More') * Math.max(0, 1 + dotMultiOf('Ignite') / 100);
        const ig = apiBuildAtLeast(GD, 100, '2026-12-01T03'), roll = big.k * takenOf('Fire', false, false, false, 'Sentence', true) * groundTaken; // big: the Fire cut, or the main type's where the hit has no Fire
        const fireTaken = bSwitch(GD, 'r113.META.bFireTaken120', false) ? ruleNum(GD, 'r113.META.fFireTakenIgnite120', 0) : 0;
        const tick = (ig ? takenOf(undefined, false, true) * dotShockF : dotTakenFor('Fire')) * (dotShockF + fireTaken) / dotShockF;
        const dps = one * roll * tick, open = own ? clamp(own.stacks - own.burning, 0, 1) : 1;
        const was = igniteDps, only = !own || own.stacks <= 1;
        igniteDps = Math.max(igniteDps + dps * open * groundBurn, only ? dps * groundBurn : 0);
        if (own) { own.dps = igniteDps; own.uptime = Math.max(own.uptime, groundBurn); }
        res.groundBurn = { pct, dps: igniteDps - was, one: dps, up: groundBurn };
        res.notes.push(from + ': the burning ground keeps the enemy Ignited for ' + pct + '% of the hit, ' + (igniteDps - was > 0.005 * Math.max(1, igniteDps) ? 'counted where your own hits\' Ignites leave room' : 'but your own hits\' Ignites already fill that place') + ' (game texts, not checked in a fight).');
      }
    }




    if (ctx.tags.has('holy') && !o._sheetPass && hitDpsVs > 0) {
      let shockedUp = 0;
      {
        const s = ail.shock; let miss = 1 - (s ? (s.up != null ? s.up : 1 - Math.exp(-s.rate * s.duration)) : 0);
        for (const b of res.barShock || []) if (b.on && b.size > 0) miss *= 1 - clamp(b.uptime, 0, 1);
        shockedUp = 1 - miss;
      }
      const burnUp = Math.max(groundBurn, ail.ignite ? ail.ignite.uptime : 0);
      for (const [st, up, word] of [['HolyVsShockedTaken119', shockedUp, 'Shocked'], ['HolyVsBurningTaken113', burnUp, 'Burning']]) {
        let v = 0; const ms = pickMods(mods, st, 'Inc').filter(m => applies(ctx, m));
        for (const m of ms) v += m.v;
        if (!(v > 0)) continue;
        if (!(up > 0)) { for (const m of ms) idle.add(m); continue; }
        for (const m of ms) use(m);
        const pool = (o.extraTakenPct || 0) + (golemTaken - 1) * 100 + groundPct + exposePct;
        let was = 0, now = 0;
        for (const d of Object.keys(byType)) { const x = byType[d], p = 100 + pool + (d === 'Physical' ? maimPct : 0) + holyTaken; was += x; byType[d] = x * (1 + v * up / p); now += byType[d]; }
        const k = was > 0 ? now / was : 1;
        hitDpsVs *= k; res.hitDps = hitDpsVs; holyTaken += v * up;
        (res.holyTaken = res.holyTaken || []).push({ stat: st, v, up, k });
        res.notes.push('Holy skill against a ' + word + ' enemy: it takes ' + v + '% increased damage from your hits, ' + word + ' ' + Math.round(up * 100) + '% of the time, added with hallowed ground and the like = x' + k.toFixed(3) + ' (the developer\'s rule files, build 120; not checked in game).');
      }
    }




    {
      const trig = [];
      for (const m of mods) {



        const supTrig = m.stat === 'Trigger' && String(m.key || '').startsWith('support:') && SUPPORT_TRIGGERS_85.has(lc(String(m.key).slice(8)));
        if (m.stat !== 'Trigger' || !(m.key === 'passives' || String(m.key || '').startsWith('item:') || supTrig)) continue;
        const t = trigParse(m);
        if (!['Hit', 'Crit', 'SkillUse'].includes(t.when) || !t.pct) continue;




        const named = t.conds.filter(x => GD.skills[lc(x)]);
        if (named.length) { if (!named.some(x => lc(x) === lc(skillId))) continue; t.conds = t.conds.filter(x => !GD.skills[lc(x)]); }
        if (!condsOk(ctx, t.conds)) continue;




        const byCarry = !t.conds.length;
        const mainEl = byCarry ? Object.keys(hit).filter(d => hit[d] && hit[d].avg > 0).sort((a, b) => hit[b].avg - hit[a].avg)[0] : null;
        if (t.shape !== 'StormWolf' && !t.types.every(d => ctx.tags.has(lc(d)) || (byCarry && mainEl === d))) continue; // Storm Wolf: its own "a quarter Lightning" check below
        let share = 1; // VsBurning: only while the enemy burns
        if (t.state.includes('VsBurning')) share = ail.ignite ? ail.ignite.uptime : 0;
        if (t.state.includes('VsBurningOrShocked')) { const ig = ail.ignite ? ail.ignite.uptime : 0, sh = ail.shock ? 1 - Math.exp(-ail.shock.rate * ail.shock.duration) : 0; share = 1 - (1 - ig) * (1 - sh); }
        if (!share) { idle.add(m); continue; }
        trig.push({ m, t, share });
      }


      const HEART_DIVES = {
        Asc71_DragonsBreath: { need: 'Fire', nth: 5, pct: 40, element: 'Fire' },
        Asc71_HoarfrostDive: { need: 'Cold', nth: 5, pct: 35, element: 'Cold' },
        Asc71_LightningRod: { need: 'Lightning', nth: 5, pct: 40, element: 'Lightning' },
        Asc71_PlagueWings: { need: 'Poison', nth: 5, pct: 35, element: 'Poison' },
        Asc71_DragonStrike: { need: 'Attack', nth: 6, pct: 50, element: 'Physical' },
        Asc71_DragonSigil: { need: 'Crit', nth: 4, pct: 32, element: 'Main' },
      };






      {
        const R2 = (GD.dragon || {}).rules || {};
        const AB = [
          ['Asc71_Aftershock', ctx.tags.has('slam'), { nth: 1, pct: quakeShare(GD, ascFlag) * 100, element: null, cooldown: 0, name: 'Aftershock' }],
          ['Asc71_BladeBurst', ctx.tags.has('melee'), { nth: (R2.BladeBurst || {}).Every ?? 5, pct: ((R2.BladeBurst || {}).Pct ?? 1) * 100, element: 'Physical', cooldown: 1 / ((R2.BladeBurst || {}).PerSec ?? 6), name: 'Blade Burst' }],
          ['Asc71_AnvilOfHeaven', ctx.tags.has('orbit'), { nth: (R2.AnvilOfHeaven || {}).Every ?? 6, pct: ((R2.AnvilOfHeaven || {}).Pct ?? 1.5) * 100, element: 'Physical', cooldown: 1 / ((R2.AnvilOfHeaven || {}).PerSec ?? 6), name: 'Anvil of Heaven' }],
        ];
        for (const [flag, fits, t0] of AB) if (fits && ascFlag(flag)) {
          const m = modsOf(mods, 'Dragonling').find(x => x.stat === 'Dragonling' && (x.tags || []).includes(flag));
          trig.push({ m: Object.assign({}, m, { src: 'Dragonling · ' + t0.name }), share: 1, t: { when: 'Hit', nth: t0.nth, pct: t0.pct, count: 1, element: t0.element, cooldown: t0.cooldown, perTarget: 0, state: [], conds: [], types: [] } });
        }
      }
      for (const m of mods) if (m.stat === 'Dragonling' && m.mode === 'Flag') for (const f of m.tags || []) {
        const dv0 = HEART_DIVES[f]; if (!dv0) continue; const dv = Object.assign({}, dv0);
        if (dv.need === 'Attack' ? !isAttack : dv.need !== 'Crit' && !(byType[dv.need] > 0)) continue;
        const main = Object.keys(byType).sort((a, b) => byType[b] - byType[a])[0];

        const rr = (((GD.dragon || {}).rules || {})[f.replace('Asc71_', '')]) || {};
        if (rr.Every > 0) dv.nth = rr.Every;
        let pct = rr.Pct > 0 ? rr.Pct * 100 : dv.pct;
        if (f === 'Asc71_DragonsBreath') pct *= 1 + ((rr.BurningMult || 1.3) - 1) * (ail.ignite ? ail.ignite.uptime : 0);




        if (f === 'Asc71_HoarfrostDive' && isBoss && res.freeze && !o._barProbe && is079(GD)) {
          const META = (GD.scaling && GD.scaling.Meta) || {};
          const barPct = META.FreezeMeterPct > 0 ? META.FreezeMeterPct : 12, grow = META.FreezeMeterGrowth > 0 ? META.FreezeMeterGrowth : 1.5; // build 90: 1 (each bar the same size), so > 0, not > 1
          const win = (META.FreezeMeterSeconds != null ? META.FreezeMeterSeconds : 1.5) + (META.BrittleSeconds != null ? META.BrittleSeconds : 4);
          const mult = rr.ColdMult > 1 ? rr.ColdMult : 1.5, at = rr.MeterAt > 0 && rr.MeterAt < 1 ? rr.MeterAt : 0.5;
          const helpers = freezeHelpers();
          let cold = res.freeze.coldPerSec, dmg = hitDpsVs + poisonDps + igniteDps + bleedDps;
          for (const h of helpers) if (h.on) { cold += h.coldPerSec; dmg += h.dps; }
          const life = o.enemyLife || guardianLifeAt(GD, guardianRL(GD, o, lvl));
          const fightSec = dmg > 0 ? life / dmg : 0;
          let covered = 0, end = 0, bars = 0;
          const span = (a, b) => { const s = Math.max(a, end); if (b > s) { covered += b - s; end = b; } };
          const pause = frozenPause(GD); // build 124: the bar takes nothing while the Guardian is Frozen (see frozenPause)
          if (cold > 0 && fightSec > 0) for (let t0 = 0, size = barPct / 100 * life, i = 0; t0 < fightSec && i < 60; i++, size *= grow) {
            const fill = size / cold, s0 = t0 + (i > 0 ? pause : 0);
            span(s0 + at * fill, Math.min(s0 + fill, fightSec));
            if (s0 + fill < fightSec) { bars++; span(s0 + fill, Math.min(s0 + fill + win, fightSec)); }
            t0 = s0 + fill;
          }
          const up = fightSec > 0 ? Math.min(1, covered / fightSec) : 0;
          pct *= 1 + (mult - 1) * up;
          Object.assign(res.freeze, { helpers, dive: { uptime: up, bars, fightSec, more: (mult - 1) * 100 } });
          res.notes.push('Hoarfrost Dive: ' + Math.round((mult - 1) * 100) + '% more while the Guardian is Frozen, Brittle or past ' + Math.round(at * 100) + '% of its freeze bar: ' + Math.round(up * 100) + '% of a fight of about ' + Math.round(fightSec) + ' s (' + bars + ' bar' + (bars === 1 ? '' : 's') + ' filled), so the dive counts at ' + +pct.toFixed(1) + '% of the hit. The freeze bar is from the game log (19 Nov 2026); the dive\'s bonus is from the node text and the game\'s rule file, not checked in game.');
        }



        const sigUnit124 = apiBuildAtLeast(GD, 124, '2026-12-22T00');
        if (!sigUnit124 && (f === 'Asc71_DragonsBreath' || f === 'Asc71_PlagueWings') && apiBuildAtLeast(GD, 112, '2026-12-12T03')) {
          pct *= 0.0143;
          res.notes.push('Dragon\'s Heart: in the game its dive lands about 70 times smaller than its text says (game log, 12 Dec 2026, build 112: a 31,417 Fire breath dealt 1,631), so it adds almost nothing. Counted as the game deals it.');
        }





        if (!sigUnit124 && f === 'Asc71_HoarfrostDive' && apiBuildAtLeast(GD, 114, '2026-12-14T03')) {
          pct *= 0.021;
          res.notes.push('Dragon\'s Heart, Hoarfrost Dive: in the game it lands about 48 times smaller than its text says (game log, 14 Dec 2026, build 114: a 1,729,457 Cold dive dealt 168,291 where the hit\'s own rate gives 8.1 million), so it adds almost nothing. Counted as the game deals it.');
        }
        trig.push({ m: Object.assign({}, m, { src: 'Dragonling · ' + (m.src || '').replace(/^Dragonling · /, '') }), share: 1, // nth below from dv (rule file or text)
          t: { when: dv.need === 'Crit' ? 'Crit' : 'Hit', nth: dv.nth, pct, count: 1, element: dv.element === 'Main' ? main : dv.element, cooldown: 0, perTarget: 0, state: [], conds: [], types: [], smokeTicks: dv.need !== 'Crit' } });
      }


      const rawBy = {};
      const rawQ = d => (mitig[d] ? mitig[d].k * mitig[d].taken * shockFOf(d) : 0); // the enemy's side of a dealt hit, per type
      for (const d of Object.keys(byType)) { const q = rawQ(d); rawBy[d] = q > 0 ? byType[d] / q : 0; }






      if (ail.crack && ail.crack.ofCold > 0 && rawBy.Cold > 0) rawBy.Cold *= 1 - Math.min(1, ail.crack.ofCold);




      if (woeWeaveK > 1) for (const d of Object.keys(rawBy)) rawBy[d] /= woeWeaveK;




      if (cloud && (cloud.hallow || cloud.bomb)) { const sd = cloud.seed || 0, out = (1 + sd + cloud.k) / (1 + sd); for (const d of Object.keys(rawBy)) rawBy[d] /= out; }
      const rawPerSec = Object.values(rawBy).reduce((a, v) => a + v, 0);
      const hitDpsNow = Object.values(byType).reduce((a, v) => a + v, 0);




      const avgHit = hitsPerSec > 0 ? rawPerSec / hitsPerSec : 0; // an average hit (part-hits counted as parts)




      const TRIG_CAP = 12;
      const trigEvents = ({ t, share }) => {
        let e = t.when === 'Hit' ? hitsPerSec * share / t.nth : t.when === 'Crit' ? hitsPerSec * share * critChance / 100 / t.nth : usesPerSec * share / t.nth;
        const g = Math.max(t.cooldown, t.perTarget); if (g > 0 && e > 1 / g) e = 1 / g;
        return e > 0 ? e : 0;
      };
      const capped0 = x => !/^Dragonling/.test(String(x.m.src || '')) && x.t.shape !== 'StormWolf';
      const trigWant = trig.filter(capped0).reduce((a, x) => a + trigEvents(x), 0);
      res.trigWant = trigWant;
      let trigOthers = 0; const trigWith = [];
      if (trigWant > 0 && !o._barProbe && Array.isArray(o.usedWith)) {
        const seen = new Set([lc(skillId)]);
        for (const id of o.usedWith) {
          const lid = lc(id); if (!id || seen.has(lid) || !GD.skills[lid]) continue; seen.add(lid);
          const r = barSheet(lid, id), w = r && !r.error && !r.unsupported ? r.trigWant || 0 : 0;
          if (w > 0) { trigOthers += w; trigWith.push(GD.skills[lid].Name || id); }
        }
      }
      const trigK = trigWant + trigOthers > TRIG_CAP ? TRIG_CAP / (trigWant + trigOthers) : 1;
      if (trigK < 1) res.notes.push('Trigger cap: your trigger lines would fire ' + trigWant.toFixed(1) + ' times a second' + (trigOthers > 0 ? ', and those of the other counted skills (' + trigWith.join(', ') + ') ' + trigOthers.toFixed(1) + ' more' : '') + '; the game lets a hero fire at most 6 every half second, so ' + (trigOthers > 0 ? 'the skills share ' + TRIG_CAP + ' a second and this one fires ' + (trigWant * trigK).toFixed(1) : 'they fire ' + TRIG_CAP + ' a second in all') + ' (developer\'s rule file; game logs, 29 Nov and 3 Dec 2026).' + (trigOthers > 0 ? '' : ' Other skills counted with this one share it too.'));
      let trigSheetAdd = 0; // the panel's share of trigger lines (Dawn Pillar), added to the sheet's hit DPS after the loop
      const trigSheetParts = []; // each line's share and element, for the panel's own-element pricing (TrigElem10, see the panel pool)
      let poisonSheetAdd = 0; // the Poison bursts' part of it (Venom Bloom): the panel's poison count follows it, as it does the wolves'
      const addSheet = (t, a) => { if (a > 0) { trigSheetAdd += a; trigSheetParts.push({ el: t.element || null, a }); if (t.element === 'Poison' && t.shape === 'Nova' && t.when === 'Hit') poisonSheetAdd += a; } };
      let wolfSheetAdd = 0; // the gear wolves' part of it (see the Storm Wolf block): the panel's poison count follows it
      for (const { m, t, share } of trig) {

        let events, size;
        if (t.when === 'Hit') { events = hitsPerSec * share / t.nth; size = avgHit * t.pct / 100 * t.count; }






        const smokeDive = t.when === 'Hit' && t.smokeTicks && cloud && cloud.bomb && cloud.k > 0;
        if (t.when === 'Hit') { /* set above */ }
        else if (t.when === 'Crit') { events = hitsPerSec * share * critChance / 100 / t.nth; size = avgHit / (critFactor || 1) * effectiveMulti / 100 * t.pct / 100 * t.count; if (t.shape === 'DawnPillar') size /= critSpellMore || 1; } // a crit pillar takes no Spell-only crit price (keystone hover, 8 Dec 2026; see "Dawn Pillar on crits" below)
        else { events = usesPerSec * share / t.nth; size = avgHit * t.pct / 100 * t.count; }
        if (smokeDive) size *= 1 + cloud.k;





        if (t.shape === 'DawnPillar' && t.when === 'Hit') size *= heroCut(GD) / (critFactor || 1);

        if (t.params && t.params.Spend === 'Fury' && res.furySpend && events > 0) {
          const more = +t.params.SpendMore || 0, got = Math.min(1, res.furySpend.income / events);
          size *= 1 + more / 100 * got; res.furySpend.share = got;
          res.notes.push(res.furySpend.src + ': each proc spends a Fury charge for ' + more + '% more (game log, 20 Dec 2026), so your Fury does not build: its own damage and speed are left out, and ' + Math.round(got * 100) + '% of the procs find a charge (' + res.furySpend.income.toFixed(2) + ' Fury a second from your war cry against ' + events.toFixed(2) + ' procs; the war cry\'s pace is our reading).');
        }






        if (String(m.key || '') === 'support:rimewake' && t.when === 'SkillUse') size /= critFactor || 1;
        let capped = '', pillarCritK = 1; // pillarCritK: the crit roll put into a pillar's size below (its ignite burns on the size before it)




        if (cannotCrit && hallowCrit > 0 && t.when === 'Hit') {
          const hc = Math.min(95, hallowCrit) / 100, rollK = (1 - hc) * nonCritMult + hc * effectiveMulti / 100;
          size *= t.shape === 'DawnPillar' ? rollK : rollK / (critFactor || 1); // the pillar's size is already taken before crits above
          if (t.shape === 'DawnPillar') pillarCritK = rollK;
          capped += ' (crits at hallowed ground\'s ' + +(hc * 100).toFixed(1) + '%, though the skill cannot)';
        }






        if (t.shape === 'StormWolf') {
          const q = t.params || {}, ltShare = rawPerSec > 0 ? (rawBy.Lightning || 0) / rawPerSec : 0;
          if (String(m.key || '') === 'support:stormhound_pact' && ltShare < 0.25) { res.notes.push((m.src || '').replace(/^Support · /, '') + ': only ' + Math.round(ltShare * 100) + '% of the hit is Lightning (it needs a quarter), so no Storm Wolves.'); idle.add(m); continue; }
          const spawn = Math.min(events, 1 / (t.cooldown > 0 ? t.cooldown : 1));





          if (!String(m.key || '').startsWith('support:') && apiBuildAtLeast(GD, 117) && hitsPerSec > 0)



            { const leaps = (q.Life > 0 ? q.Life : 4) / (q.Interval > 0 ? q.Interval : 0.8) + (apiBuildAtLeast(GD, 117, '2026-12-16') ? 1 : 0); const w = spawn * leaps / hitsPerSec * t.pct / 100 * t.count; addSheet(t, w); wolfSheetAdd += w; }
          const alive = Math.min(q.Max > 0 ? q.Max : 2, spawn * (q.Life > 0 ? q.Life : 4));
          events = alive / (q.Interval > 0 ? q.Interval : 0.8);
          capped = ' (' + alive.toFixed(2) + ' wolves up on average, each leaping every ' + (q.Interval > 0 ? q.Interval : 0.8) + ' s)';
        }
        const gap = t.shape === 'StormWolf' ? 0 : Math.max(t.cooldown, t.perTarget);
        if (gap > 0 && events > 1 / gap) { events = 1 / gap; capped = ' (at most once every ' + gap + ' s)'; }
        if (trigK < 1 && capped0({ m, t })) { events *= trigK; capped += ' (held by the 12-a-second trigger cap)'; }
        if (!(events > 0) || !(size > 0)) continue;




        if (t.shape === 'DawnPillar' && t.when === 'Hit' && hitsPerSec > 0) addSheet(t, events / hitsPerSec * t.pct / 100 * t.count);





        else if (t.shape === 'DawnPillar' && t.when === 'Crit' && hitsPerSec > 0) {
          let pe = hitsPerSec * share * critChance / 100 / t.nth; if (gap > 0 && pe > 1 / gap) pe = 1 / gap;
          addSheet(t, pe / hitsPerSec * t.pct / 100 * t.count * (effectiveMulti / (critSpellMore || 1) / 100) / (critFactor || 1));
        }




        else if (t.shape === 'Nova' && t.when === 'Hit' && !t.state.length && (/Long Night/i.test(String(m.src || '')) || apiBuildAtLeast(GD, 104, '2026-12-05T21')) && hitsPerSec > 0) {
          let pe = hitsPerSec * share / t.nth; if (gap > 0 && pe > 1 / gap) pe = 1 / gap;
          addSheet(t, pe / hitsPerSec * t.pct / 100 * t.count);
        }
        let dps;
        if (t.element && mitig[t.element]) {
          const d = t.element, mt = mitig[d];
          let k = mt.k;
          if (d === 'Physical') { const dr = Math.min(H.ArmourMaxReduction, 100 * armour / (armour + H.ArmourFactor * size)); k = (1 - dr / 100) * (1 - mt.effRes / 100); }
          dps = size * events * k * mt.taken * shockFOf(d);
          byType[d] = (byType[d] || 0) + dps; extraBy[d] = (extraBy[d] || 0) + dps;
        } else {

          dps = 0;
          const adds = {};





          for (const d of Object.keys(byType)) { const q = rawQ(d), add = rawPerSec > 0 && d in rawBy ? (q > 0 ? rawBy[d] * q : byType[d]) * (size * events) / rawPerSec : 0; adds[d] = add; dps += add; }
          for (const d of Object.keys(adds)) { byType[d] += adds[d]; extraBy[d] = (extraBy[d] || 0) + adds[d]; }
        }
        hitDpsVs += dps; res.hitDps = hitDpsVs;




        if (t.shape === 'DawnPillar' && t.when === 'Hit' && t.element === 'Fire' && !(rawBy.Fire > 0) && mitig.Fire && events > 0) {
          const pdur = snap(A.IgniteSeconds * (1 + ailDur / 100)), pmu = events * A.IgniteChance / 100 * pdur;
          const pDps = size / pillarCritK * A.IgniteFrac / A.IgniteSeconds * mitig.Fire.k * mitig.Fire.taken * (1 - Math.exp(-pmu));
          if (pDps > 0) {
            igniteDps += pDps;
            res.notes.push('Dawn Pillar ignites: your skill deals no Fire, but its pillars Ignite at the base ' + A.IgniteChance + '% (' + (events * A.IgniteChance / 100).toFixed(2) + ' a second, each burning ' + pdur.toFixed(1) + ' s on the whole pillar; burning ' + Math.round((1 - Math.exp(-pmu)) * 100) + '% of the time). Your supports\' ignite lines do not reach them (Guardian Post, 11 Dec 2026).');
          }
        }
        use(m, 'trigger');
        const name = (m.src || '').replace(/^(Passive|Support) · /, '');
        (res.triggers = res.triggers || []).push({ src: name, when: t.when, nth: t.nth, pct: t.pct, count: t.count, element: t.element, perSec: events, dps });

        if (t.element === 'Poison' && t.when === 'Hit' && events > 0 && avgHit > 0 && size > 0) {
          const r0 = size / avgHit / (smokeDive ? 1 + cloud.k : 1) / (t.count || 1);
          trigPoison.push({ events: events * (t.count || 1), ratio: r0 });
          if (smokeDive && hitsPerSec > 0) trigPoison.push({ events: events * cloud.ticks / (hitsPerSec * perHitFactor || 1), ratio: r0 * cloud.scale });
        }
        const nth = t.nth === 2 ? 'second' : t.nth === 3 ? 'third' : t.nth + 'th';
        const what = t.when === 'Hit' ? (t.nth > 1 ? 'every ' + nth + ' hit' : 'every hit') + (t.state.length ? ' on a ' + (t.state.includes('VsBurningOrShocked') ? 'Burning or Shocked' : 'Burning') + ' enemy (' + Math.round(share * 100) + '% of the time)' : '')
          : t.when === 'Crit' ? (t.nth > 1 ? 'every ' + nth + ' crit' : 'every crit') : (t.nth > 1 ? 'every ' + nth + ' use' : 'every use');


        res.notes.push(name + ': ' + what + ' adds ' + (t.count > 1 ? t.count + ' x ' : '') + +(+t.pct).toFixed(1) + '% of the hit' + (t.element ? ' as ' + t.element : '') + capped + ', ' + events.toFixed(2) + ' a second = +' + Math.round(hitDpsNow > 0 ? dps / hitDpsNow * 100 : 0) + '% hit damage on one enemy (splash to others not counted).' + (/^Rimewake/.test(name) ? ' The burst is the hit before crits and never crits (game log, 7 Dec 2026).' : /Pyre|Overclock|Ninth Storm|One Breath|Anvil of Heaven/.test(name) ? '' : ' From the ' + (String(m.key || '').startsWith('support:') ? 'support' : 'node') + ' text; not checked against the game yet.'));
      }
      if (trigSheetAdd > 0) { res.sheetHitDps *= 1 + trigSheetAdd; res.trigSheet = { add: trigSheetAdd, parts: trigSheetParts }; }





      if (wolfSheetAdd > 0 && ail.poison && ail.poison.panelStacks > 0) ail.poison.panelStacks = Math.min(ail.poison.panelStacks * (1 + wolfSheetAdd), Math.max(ail.poison.panelStacks, poisonCap(GD)));




      if (poisonRefill && trigPoison.length && ail.poison && !o._sheetPass) { const pr = poisonRefill(trigPoison); poisonDps = pr.dps; ail.poison.dps = pr.dps; ail.poison.stacks = pr.stacks; }
      if (poisonSheetAdd > 0 && ail.poison && ail.poison.panelStacks > 0) ail.poison.panelStacks = Math.min(ail.poison.panelStacks * (1 + poisonSheetAdd), Math.max(ail.poison.panelStacks, poisonCap(GD)));




      if (ascFlag('Asc71_Windburst')) {
        const wb = ((GD.dragon || {}).rules || {}).Windburst || {};
        const every = wb.Every > 0 ? wb.Every : 3, pct = wb.Pct > 0 ? wb.Pct : 2, nth = every + (every === 1 ? 'st' : every === 2 ? 'nd' : every === 3 ? 'rd' : 'th');
        const bow = !!(mainBase && (lc(mainBase.Class) === 'bow' || (mainBase.Tags || []).includes('Bow')));
        const ownBow = bow && isAttack && !isSummon(sk) && !(sk.Totem && sk.Totem.Interval > 0) && !host && !ctx.tags.has('movement');
        const moves = +o.windburstMoves > 0 ? +o.windburstMoves : 0;
        if (!ownBow) { if (isAttack && !ctx.tags.has('movement')) res.notes.push('Windburst: only Bow hits are stored; ' + (bow ? sk.Name + ' is not your own bow hit' : 'no bow in your main hand') + ', so it is not counted here.'); }
        else if (ctx.tags.has('chain')) res.notes.push('Windburst: ' + (+pct * 100) + '% of your last single Bow hit. ' + sk.Name + ' chains back into a lone enemy with small hits that land after the arrow, and the burst takes those (game log, 17 Nov 2026: a 33k leap replaced a 1.34M crit), so it is not counted.');
        else if (!(moves > 0)) res.notes.push('Windburst: every ' + nth + ' movement skill bursts for ' + (+pct * 100) + '% of your last Bow hit. Set "Movement skills a second" in Configure Enemy to count it.');
        else if (hitsPerSec > 0 && hitDpsNow > 0) {
          const stored = hitDpsNow / hitsPerSec, size = stored * pct, events = moves / every, mt = mitig.Physical;
          let dps = size * events;
          if (mt) { const dr = Math.min(H.ArmourMaxReduction, 100 * armour / (armour + H.ArmourFactor * size)); dps *= (1 - dr / 100) * (1 - mt.effRes / 100) * mt.taken * shockFOf('Physical'); }
          byType.Physical = (byType.Physical || 0) + dps; hitDpsVs += dps; res.hitDps = hitDpsVs; extraBy.Physical = (extraBy.Physical || 0) + dps;
          (res.triggers = res.triggers || []).push({ src: 'Dragonling · Windburst', when: 'Move', nth: every, pct: pct * 100, count: 1, element: 'Physical', perSec: events, dps });
          res.notes.push('Windburst: every ' + nth + ' movement skill (' + moves + ' a second) bursts for ' + (+pct * 100) + '% of your last Bow hit (' + shownN(GD, stored) + ' dealt, the average hit) as Physical, ' + events.toFixed(2) + ' a second = +' + Math.round(dps / hitDpsNow * 100) + '% hit damage on one enemy. The game stores the hit\'s number when it lands and keeps it even with the bow taken off (game log, 17 Nov 2026).');
        }
      }





      if (ascFlag('Asc71_RainOfBolts') && res.totem && hitsPerSec > 0 && hitDpsNow > 0) {
        const rb = ((GD.dragon || {}).rules || {}).RainOfBolts || {};
        const pct = rb.Pct > 0 ? rb.Pct : 0.25, cap = rb.PerSec > 0 ? rb.PerSec : 10;
        const events = Math.min(hitsPerSec, cap);

        const hitRaw = {}; let rawSum = 0;
        for (const d of Object.keys(byType)) {
          const v = Math.max(0, byType[d] - (extraBy[d] || 0)), q = mitig[d] ? mitig[d].k * mitig[d].taken * shockFOf(d) : 0;
          hitRaw[d] = q > 0 ? v / q : 0; rawSum += hitRaw[d];
        }
        const size = rawSum / hitsPerSec * pct; // one splash before defences
        let dps = 0; const adds = {};
        for (const d of Object.keys(hitRaw)) {
          if (!(hitRaw[d] > 0) || !mitig[d]) continue;
          const mt = mitig[d]; let k = mt.k;
          if (d === 'Physical') { const dr = Math.min(H.ArmourMaxReduction, 100 * armour / (armour + H.ArmourFactor * size)); k = (1 - dr / 100) * (1 - mt.effRes / 100); }
          adds[d] = hitRaw[d] / hitsPerSec * pct * events * k * mt.taken * shockFOf(d); dps += adds[d];
        }
        for (const d of Object.keys(adds)) { byType[d] = (byType[d] || 0) + adds[d]; extraBy[d] = (extraBy[d] || 0) + adds[d]; }
        hitDpsVs += dps; res.hitDps = hitDpsVs;
        const main = Object.keys(adds).sort((a, b) => adds[b] - adds[a])[0] || 'Physical';
        (res.triggers = res.triggers || []).push({ src: 'Dragonling · ' + dragonFlagName(GD, 'Asc71_RainOfBolts', 'Rain of Bolts'), when: 'Hit', nth: 1, pct: pct * 100, count: 1, element: main, perSec: events, dps, size });
        const types = Object.keys(adds).filter(d => adds[d] > 0);
        res.notes.push('Rain of Bolts: each ' + (sk.Totem && sk.Totem.Kind === 'Ballista' ? 'Ballista bolt' : 'totem hit') + ' also strikes its own target for ' + Math.round(pct * 100) + '% of the hit before the enemy\'s defences (' + shownN(GD, size) + ' a splash), as the hit\'s own ' + (types.length ? types.join(' and ') : 'Physical') + (hitsPerSec > cap ? ' (at most ' + cap + ' a second)' : '') + ', ' + events.toFixed(2) + ' a second = +' + Math.round(dps / hitDpsNow * 100) + '% hit damage on one enemy; enemies within 2 m take it too (not counted). Game log, 25 Nov and 2 Dec 2026.');
      }






      if (ascFlag('Asc71_Thunderclap') && byType.Lightning > 0 && hitsPerSec > 0 && hitDpsNow > 0 && !isSummon(sk)) {
        const tc = ((GD.dragon || {}).rules || {}).Thunderclap || {};
        const pct = tc.Pct > 0 ? tc.Pct : 0.3, cap = tc.PerSec > 0 ? tc.PerSec : 10;
        res.notes.push('Thunderclap: each Lightning hit also strikes the enemies around its target for ' + Math.round(pct * 100) + '% of the hit before their defences, as Lightning (at most ' + cap + ' a second). Not counted: it does not strike the target itself (game log, 29 Nov 2026).');
      }



      {
        const kindIn = lc(o.corpseKind || ''), noCorpse = kindIn === 'none';

        const kindSet = CORPSE_KIND[kindIn] ? kindIn : res.conduitCorpse ? 'husk' : 'normal';
        const kindName = { normal: 'a normal monster', magic: 'a magic monster', rare: 'a rare monster', husk: 'a Husk' };
        const rl = guardianRL(GD, o, lvl), supply = +o.corpsesPerSec > 0 ? +o.corpsesPerSec : 0;
        const fmt = n => shownN(GD, n); // corpse life and burst size, in the shown units (patch 102, dmgUnit)
        const vs = (size, d) => {
          const mt = mitig[d]; if (!mt) return size;
          let k = mt.k;
          if (d === 'Physical') { const dr = Math.min(H.ArmourMaxReduction, 100 * armour / (armour + H.ArmourFactor * size)); k = (1 - dr / 100) * (1 - mt.effRes / 100); }
          return size * k * mt.taken * shockFOf(d);
        };
        const where = c => 'Rupture Level ' + c.rl + (rl > c.rl ? ' (corpse life stops growing there)' : '') + (isBoss ? ', pack life left out against a Guardian' : c.pack > 1 ? ', pack life x' + +c.pack.toFixed(2) + ' counted' : '');
        if (sk.Delivery === 'CorpseBurst') {
          const s1 = ruleNum(GD, 'r85.TRUST.PyreBurstLife1', 10), s20 = ruleNum(GD, 'r85.TRUST.PyreBurstLife20', 20);
          const L = Math.max(1, Math.min(20, (res.gem || {}).total || 1)), share = s1 + (s20 - s1) * (L - 1) / 19;






          let grow = 1;
          if (bSwitch(GD, 'r112.CORPSE.bCorpseScale124', false)) {
            const si = (res.scaleInfo || {}).Fire || Object.values(res.scaleInfo || {}).sort((a, b) => (b.scaledAvg || 0) - (a.scaledAvg || 0))[0];
            if (si) grow = Math.max(0, 1 + (si.inc || 0) / 100) * (si.more || 1) / (heroCut(GD) || 1);
          }
          if (noCorpse) res.notes.push(sk.Name + ': every cast needs a corpse or one of your minions; the corpse is set to "none" in Configure Enemy, so the ' + +share.toFixed(1) + '% of the slain\'s life is left out.');
          else {
            const c = corpseLifeAt(GD, rl, kindSet, isBoss), size = c.life * share / 100 * grow, dps = vs(size, 'Fire') * usesPerSec;
            byType.Fire = (byType.Fire || 0) + dps; hitDpsVs += dps; res.hitDps = hitDpsVs;
            res.corpse = { kind: kindSet, life: c.life, rl: c.rl, pack: c.pack, share, grow, perCast: size, dps };
            (res.triggers = res.triggers || []).push({ src: sk.Name + ' · corpse life', when: 'Use', nth: 1, pct: share * grow, count: 1, element: 'Fire', perSec: usesPerSec, dps });
            res.notes.push(sk.Name + ': every cast also deals ' + +share.toFixed(1) + '% of the corpse\'s life as Fire' + (grow !== 1 ? ', x' + grow.toFixed(2) + ' from this skill\'s increased and more damage (no crit)' : '') + ': ' + kindName[kindSet] + ' at ' + where(c) + ' has ' + fmt(c.life) + ' life, so ' + fmt(size) + ' a cast before resistance = +' + Math.round(hitDpsNow > 0 ? dps / hitDpsNow * 100 : 0) + '% hit damage. Corpse life is from the game tables (game log 22 Nov 2026; from patch 112 corpse86.json, 13 Dec 2026). Assumes a corpse for every cast' + (grow !== 1 ? '; the damage lines are counted by the game\'s rule file (not checked in a fight yet)' : ' and that your damage lines and crits do not raise this part (not checked in a fight yet)') + '. Pick the corpse in Configure Enemy.');
          }
        }
        const kp = sumMod('KindlePct', 'Flat');







        const trigOnly = !!(res.coc && !res.coc.selfRepeat && !res.conduit);
        if (kp > 0 && trigOnly) res.notes.push('Kindled Remains' + (sumMod('Gravesown', 'Flat') > 0 ? ' and Gravesown' : '') + ': nothing counted. Casts made by Cast on Crit sow no Husks and burst no corpses (game log, 1 Dec 2026); only your own casts of this skill do, and those are not counted here.');
        else if (kp > 0) {
          const channel = !!(sk.Channel && sk.Channel.Tick), sown = sumMod('Gravesown', 'Flat') > 0;


          const chTick = usesPerSec > 0 ? 1 / usesPerSec : 0.7;
          const husks = sown ? (channel ? 1 / (Math.max(1, Math.ceil(0.8 / chTick - 1e-9)) * chTick) : 0.10 * hitsPerSec) : 0;



          const pyreTakes = isBoss && !(supply > 0) && !kindIn && (ch.hotbar || []).some(h => lc(h || '') === 'pyre_burst');
          const have = noCorpse || pyreTakes ? 0 : supply > 0 ? supply : husks, kind = supply > 0 ? kindSet : 'husk';
          if (pyreTakes && husks > 0) res.notes.push('Kindled Remains: nothing counted on a Guardian. Pyre Burst on your bar takes every Husk before Kindled Remains can burst it (game log, 13 Dec 2026).');




          const kTxt = /[(:]\s*([\d.]+)% below Rupture Level (\d+), ([\d.]+)% at \d+-(\d+), ([\d.]+)% from \d+/i.exec((GD.supports.kindled_remains || {}).Description || '');
          const grown = !!kTxt && /(?:grown|scaled) by the skill|uses (?:the skill's|its) increased and more/i.test(GD.supports.kindled_remains.Description); // data 96: "scaled by the skill's increased and more damage"; 109: "Uses the skill's increased and more damage"; 111: "Uses its increased and more damage"
          const bands = kTxt ? [[+kTxt[2], +kTxt[1]], [+kTxt[4] + 1, +kTxt[3]], [Infinity, +kTxt[5]]] : KINDLED_BANDS;
          let band = bands.find(b => rl < b[0])[1] * kp / KINDLED_BASE, grow = 1, corpseInc = 0;
          if (grown) {
            const dK = mitig[sk.DamageType] ? sk.DamageType : 'Physical';
            const si = (res.scaleInfo || {})[dK] || Object.values(res.scaleInfo || {}).sort((a, b) => (b.scaledAvg || 0) - (a.scaledAvg || 0))[0];
            for (const m of pickMods(mods, 'Damage', 'Inc')) if ((m.tags || []).some(t => lc(t) === 'corpse')) { corpseInc += m.v; use(m, 'corpse bursts'); }
            if (si) grow = Math.max(0, 1 + ((si.inc || 0) + corpseInc) / 100) * (si.more || 1) / (heroCut(GD) || 1);
            band *= grow;
          }
          if (!(have > 0)) { if (!pyreTakes) res.notes.push('Kindled Remains: bursts a fresh corpse next to you or the enemy for ' + +band.toFixed(1) + '% of its life (at this Rupture Level). No corpses are counted in this fight: set "Fresh corpses a second" in Configure Enemy, or link Gravesown for Husks.'); }
          else {
            const rate = Math.min(4, (kTxt ? 3 : 1) * (channel ? usesPerSec : hitsPerSec), have);
            const d = mitig[sk.DamageType] ? sk.DamageType : 'Physical';
            const c = corpseLifeAt(GD, rl, kind, isBoss), size = c.life * band / 100, dps = vs(size, d) * rate;
            byType[d] = (byType[d] || 0) + dps; hitDpsVs += dps; res.hitDps = hitDpsVs;
            res.kindled = { kind, life: c.life, rl: c.rl, pct: band, perSec: rate, perBurst: size, dps };
            (res.triggers = res.triggers || []).push({ src: 'Support · Kindled Remains', when: channel ? 'Use' : 'Hit', nth: 1, pct: band, count: 1, element: d, perSec: rate, dps });
            res.notes.push('Kindled Remains: ' + rate.toFixed(2) + ' corpse bursts a second (at most 4; ' + (supply > 0 ? supply + ' fresh corpses a second, your setting' : 'Gravesown\'s Husks, ' + husks.toFixed(2) + ' a second' + (channel ? ', one every ' + Math.max(1, Math.ceil(0.8 / chTick - 1e-9)) + ' channel ticks' : '')) + '), each ' + +band.toFixed(1) + '% of the life of ' + kindName[kind] + ' at ' + where(c) + ' (' + fmt(c.life) + ') as ' + d + ' = ' + fmt(size) + ' before resistance, +' + Math.round(hitDpsNow > 0 ? dps / hitDpsNow * 100 : 0) + '% hit damage. Corpse life is from the game tables (game log 22 Nov 2026; from patch 112 corpse86.json, 13 Dec 2026); ' + (grown ? 'the share in the support text is ' + +(band / grow).toFixed(1) + '% grown x' + grow.toFixed(2) + ' by the increased and more damage of this skill' + (corpseInc ? ' (' + corpseInc + '% increased Corpse damage included)' : '') + ', our reading of its text since patch 91 (not checked in a fight yet).' : 'the burst is taken as not raised by your damage lines (not checked in a fight yet).'));
          }
        }
      }
    }






    const overloadTotem = overload && isSpell && ctx.tags.has('totem') && res.strikePrice > 0;
    if (overloadTotem) res.notes.push((((GD.nodes || {}).elemental_overload || {}).Name || 'Elemental Overload') + ': its more elemental damage is your own buff; your Spell Totems\' casts do not take it (Guardian Post fights, 12 Dec 2026). Your critical strike multiplier is still fixed at 100%.');
    if (overload && !overloadTotem) {
      const u = ail.ignite && ascFlag('Asc71_Backdraft') ? ail.ignite.uptime : 0;
      const critsPerSec = hitsPerSec * (res.backdraftCrit != null && u > 0 && ((GD.dragon.rules || {}).Backdraft || {}).BigCrit != null ? res.backdraftCrit / 100 : (u + (1 - u) * critChance / 100));
      const ovMore = is0569(GD) ? (((GD.scaling || {}).Hero || {}).ElementalOverloadMore || 25) : 60; // 0.56.9 notes: 25% (was 60%); the data's Hero.ElementalOverloadMore says the same
      const up = 1 - Math.exp(-critsPerSec * 8), ovF = 1 + ovMore / 100 * up;
      for (const d of ['Fire', 'Cold', 'Lightning']) if (byType[d] !== undefined) { hitDpsVs += byType[d] * (ovF - 1); byType[d] *= ovF; } if (ail.crackIn) ail.crackIn *= ovF;
      res.hitDps = hitDpsVs;
      res.overload = { uptime: up, critsPerSec, factor: ovF };
      res.notes.push((((GD.nodes || {}).elemental_overload || {}).Name || 'Elemental Overload') + ': critical strikes grant ' + ovMore + '% more elemental damage for 8 s, counted up ' + Math.round(up * 100) + '% of the time (' + critsPerSec.toFixed(1) + ' crits a second); your critical strike multiplier is fixed at 100%.');
    }



    if (is085(GD)) {
      const ign = ail.ignite ? ail.ignite.burning : 0, chillOn = ail.chill ? ail.chill.size * ail.chill.uptime : 0;
      const dealt = Object.keys(hit).filter(d => hit[d] && hit[d].avg > 0);
      const woeMatch = activeCurses.filter(r => r.kind === 'Woe').reduce((b, r) => Math.max(b, ...dealt.map(d => (r.resDown[d] || 0) + (r.elem[d] || 0)), 0), 0);
      const onBar = id => (ch.hotbar || []).some(h => lc(h) === id);
      const COUNT = {
        Feed85_FuryCharges: [furyHeldN, 'Fury charges'], Feed85_MaimEffect: [maimPct, '% Maim'], Feed85_IgniteStacks: [ign, 'Ignites burning'],
        Feed85_MarkStacks: [markHeld, "Hunter's Marks"], Feed85_ChillEffect: [chillOn, '% chill'], Feed85_PoisonChance: [ail.poison ? ail.poison.chance : 0, '% poison chance'],
        Feed85_ExtraProjectiles: [Math.max(0, (res.hits.projectiles || 1) - 1), 'extra projectiles'], Feed85_CritChance: [critChance, '% crit chance'],
        Feed85_WoeEffectMatch: [woeMatch, '% Woe effect of its element'],
      };




      const lazy = { Feed85_BlockChance: () => [defenceTotal(GD, ch, mods, attr, 'Block'), '% block, estimated'], Feed85_MinionCount: () => [minionsHeld(GD, ch, o), 'minions (the summons on your bar)'] };
      let F = 0, Fnoig = 0, Fmark = 0, Fign = 0, Fchoir = 0, Fwoe = 0; const why = [];
      for (const st of Object.keys(COUNT).concat(Object.keys(lazy))) for (const m of pickMods(mods, st, 'Flat')) {
        if (splitTags(m.tags).conds.some(t => lc(t) === 'minion') || !applies(ctx, m)) continue;




        if (st === 'Feed85_WoeEffectMatch' && !apiBuildAtLeast(GD, 115, '2026-12-15T15')) {
          use(m, 'engine feeder: nothing in a fight (game test, 1 Dec 2026)');
          res.notes.push(String(m.src || 'Brand of the Woe').replace(/^Passive · /, '') + ': counted as nothing. In a game test (Guardian Post, 1 Dec 2026) kills took the same time with the notable taken and refunded, though the game log names the bonus.');
          continue;
        }


        if (st === 'Feed85_PoisonChance' && apiBuildAtLeast(GD, 117, '2026-12-16') && (m.tags || []).some(t => lc(t) === 'poison') && sk.DamageType !== 'Poison' && !(sk.Tags || []).includes('Poison')) { use(m, 'engine feeder: not for a skill that is not a Poison skill itself (game log, 16 Dec 2026)'); continue; }
        const [n, what] = COUNT[st] || lazy[st]();
        if (!(n > 0)) { use(m, 'engine feeder: none held'); continue; }






        if (st === 'Feed85_IgniteStacks' || st === 'Feed85_MarkStacks') Fnoig += m.v * n;
        if (st === 'Feed85_MarkStacks') Fmark += m.v * n;
        if (st === 'Feed85_WoeEffectMatch') Fwoe += m.v * n;
        if (st === 'Feed85_IgniteStacks') Fign += m.v * n;
        use(m, 'engine feeder'); F += m.v * n; why.push((m.src || st).replace(/^[^·]*·\s*/, '') + ' ' + m.v + '% x ' + +n.toFixed(1) + ' ' + what);
      }






      for (const m of pickMods(mods, 'Feed85_OrbitCount', 'Flat')) if (applies(ctx, m)) {
        const t = /at most (\d+)%/i.exec(((GD.nodes || {}).r113_persona_pala_choir || {}).Text || '');
        if (!onBar('orbiting_hammers')) { use(m, 'engine feeder: Orbiting Hammers not on your bar'); continue; }
        if (!t && apiBuildAtLeast(GD, 102, '2026-12-04T12')) {
          let ring = 0;


          try { const r = calcSkill(GD, ch, 'orbiting_hammers', { vsOnly: true, _early: true, _col: col, off: o.off, conduit: false, barShock: false, _noBrittle: true, enemyLevel: o.enemyLevel, enemyRarity: o.enemyRarity, hammerstorm: o.hammerstorm }).orbitRing; ring = typeof r === 'number' ? r : (r && r.count) || 0; } catch (e) { ring = 0; }
          if (!(ring > 0)) { use(m, 'engine feeder: no hammers worked out'); continue; }
          use(m, 'engine feeder'); F += m.v * ring; Fchoir += m.v * ring; why.push('Hammer Choir ' + m.v + '% x ' + ring + ' Orbiting Hammers');
          continue;
        }
        const cap = t ? +t[1] : 12;
        use(m, 'engine feeder'); F += cap; Fchoir += cap; why.push('Hammer Choir ' + cap + '% (Orbiting Hammers on your bar, counted at its cap)');
      }
      const ailF = { bleed: 0, poison: 0 };
      const ailOk = m => condsOk(ctx, splitTags(m.tags).conds.filter(c => !/^(bleed|ignite)$/i.test(c))); // the ailment named is its target, not a skill tag
      for (const m of pickMods(mods, 'Feed85Ail_FuryCharges', 'Flat')) if (ailOk(m)) { use(m, 'engine feeder, bleed'); ailF.bleed += m.v * furyHeldN; if (furyHeldN && bleedDps) why.push('Wrath of the Wound: bleeds ' + m.v + '% x ' + furyHeldN + ' Fury'); }
      for (const m of pickMods(mods, 'Feed85Ail_MarkStacks', 'Flat')) if (ailOk(m)) { use(m, 'engine feeder, poison'); ailF.poison += m.v * markHeld; if (markHeld && poisonDps) why.push('Venom Mark: poisons ' + m.v + '% x ' + markHeld + ' Marks'); }
      for (const m of pickMods(mods, 'Feed85Ail_RepeatIndex', 'Flat')) if (ailOk(m)) { const r = (res.hits.repeats || 0) / 2; use(m, 'engine feeder, bleed'); ailF.bleed += m.v * r; if (r && bleedDps) why.push('A Thousand Wounds: bleeds ' + m.v + '% x ' + r.toFixed(1) + ' repeats on average'); }
      const kOf = x => (1 + (engineU + x) / 100) / (1 + engineU / 100);



      if (is121(GD)) { let fs121 = 0; for (const m of pickMods(mods, 'Feed85Ail_FuryCharges', 'Flat')) if (ailOk(m)) fs121 += m.v * 5; /* the Fury cap, 5 (the line's own "5 at most") */ if (fs121 > 0) res.bleedSheetFeed = kOf(fs121); }



      if (F > 0 || ailF.bleed > 0 || ailF.poison > 0) {
        const kh = kOf(F);
        for (const d of Object.keys(byType)) byType[d] *= kh; if (ail.crackIn) ail.crackIn *= kh;
        hitDpsVs *= kh; res.hitDps = hitDpsVs;
        poisonDps *= kOf(F + ailF.poison); igniteDps *= kOf(F - Fnoig); bleedDps *= kOf(F + ailF.bleed);
        if (ail.poison) ail.poison.dps = poisonDps; if (ail.ignite) ail.ignite.dps = igniteDps; if (ail.bleed) ail.bleed.dps = bleedDps;
        res.feeders = { F, marks: Fmark, ignites: Fign, choir: Fchoir, ail: ailF, engineU, hitFactor: kh };




        if (Fwoe > 0 && is121(GD)) {
          const pF = sq121(GD, 'fCopyPBlow121', 0.5), fq = (1 + pF * Fwoe / 100) / (1 + Fwoe / 100);
          for (const d of Object.keys(hit)) if (hit[d]) { hit[d].min *= fq; hit[d].max *= fq; hit[d].avg *= fq; }
          res.hitAvg *= fq; res.hitAvgCrit *= fq; res.sheetHitDps *= fq;
          for (const d of Object.keys(byType)) byType[d] *= fq; if (ail.crackIn) ail.crackIn *= fq;
          hitDpsVs *= fq; res.hitDps = hitDpsVs; poisonDps *= fq; igniteDps *= fq; bleedDps *= fq;
          if (ail.poison) ail.poison.dps = poisonDps; if (ail.ignite) ail.ignite.dps = igniteDps; if (ail.bleed) ail.bleed.dps = bleedDps;
          res.feeders.copyPrice = fq;
          res.notes.push('Copies (patch 121): the Brand of the Woe feed counts as one more copy, so every hit deals x' + fq.toFixed(3) + ' (its +' + Fwoe.toFixed(1) + '% then gives x' + (kh * fq).toFixed(3) + ' in a fight; the character sheet shows the price but not the feed; game log and Copy stats, 20 Dec 2026).');
        }
        res.notes.push('Engine feeders (patch 85/86 tree lines): ' + why.join(', ') + ' = +' + F.toFixed(1) + '% added into your damage engine (' + engineU.toFixed(1) + '% before), x' + kh.toFixed(3) + ' on hits' + (Fnoig > 0 && igniteDps > 0 ? ', x' + kOf(F - Fnoig).toFixed(3) + ' on the Ignite (the per-Ignite and per-Mark lines give it nothing: game test, 3 Dec 2026)' : '') + (ailF.bleed ? ', x' + kOf(F + ailF.bleed).toFixed(3) + ' on bleeds' : '') + (ailF.poison ? ', x' + kOf(F + ailF.poison).toFixed(3) + ' on poisons' : '') + ' (developer stacking table and formulas.md: they add, then the engine multiplies once). From the line texts; not checked in game.');
      }
    }



    {
      const csPct = bSwitch(GD, 'r113.ATTACK3.bCalledShot127', false) ? ruleNum(GD, 'r113.ATTACK3.CalledShotMore127', 0) : 0;
      if (csPct > 0 && !(marks > 0) && markHeld > 0 && markAll > 0 && markHeld >= markAll && hitDpsVs > 0 && o.calledShot !== false) {



        const csShare = markArmy && bSwitch(GD, 'r113.META.bMinionMark234', false) ? (minionEngShare(GD) || 0.5) : 1, csEff = csPct * csShare;
        const k = 1 + csEff / 100;
        for (const d of Object.keys(byType)) byType[d] *= k; if (ail.crackIn) ail.crackIn *= k;
        hitDpsVs *= k; res.hitDps = hitDpsVs; res.calledShot = { pct: csEff, marks: markHeld };
        res.notes.push('Fully Marked enemy: it holds all ' + markHeld + ' of your Hunter\'s Marks and this skill has no Hunter\'s Mark support, so its hits deal ' + (+csEff.toFixed(2)) + '% more' + (csShare < 1 ? ' (' + csPct + '% x the minion share: your minions laid the Marks)' : '') + ' (game build 92; game log: "called 10 of 10 Marks ... +15%"). Hits only.');
      }
    }




    if (!is088(GD) && pickMods(mods, 'EntropyShare').some(m => applies(ctx, m))) res.notes.push('Chaos support: Entropy is switched off in the game for now (build 87 launch log: "Entropy114: off"), so the support changes nothing but the mana cost.');
    let critVsChilled = 0; // "% more from crits to Chilled enemies", for the sheet (VsChill121)
    let crit87 = null; // the crit chance after the Faltering line, the sure crit share and the hit's crit factor, for the Maimed line
    {
      const sentenced = activeCurses.some(r => r.kind === 'Sentence'), faltering = activeCurses.some(r => lc(r.id) === 'woe_of_faltering');
      const sumOf = st => { let s = 0; for (const m of pickMods(mods, st)) if (applies(ctx, m)) { s += m.v; use(m); } return s; };
      const sure = sumOf('SureCritVsSentenced113'), fal = sumOf('SpellCritVsFaltering113'), cvc = sumOf('CritVsChilled113');
      critVsChilled = cvc;
      const bal = sumOf('BallistaVsSentenced113'), igu = sumOf('IgniteVsUnique113'), bds = sumOf('BleedDotVsSentenced113');
      let c2 = critChance, m2 = effectiveMulti; const why87 = [];
      if (fal && isSpell && faltering && critChance > 0) { const add = fal * (1 + critInc / 100) * critMore; c2 = Math.min(95, c2 + add); why87.push('+' + fal + '% base crit against Woe of Faltering (' + critChance.toFixed(1) + '% -> ' + c2.toFixed(1) + '%)'); }

      crit87 = { base: c2, sure: sure && sentenced && hitsPerSec > 0 ? Math.min(1, 1 / hitsPerSec) : 0, f: c => (1 - c / 100) * nonCritMult + c / 100 * m2 / 100 };
      if (sure && sentenced && hitsPerSec > 0) { const s = Math.min(1, 1 / hitsPerSec), b4 = c2; c2 = c2 + (100 - c2) * s; why87.push('one sure crit a second on the Sentenced enemy (' + b4.toFixed(1) + '% -> ' + c2.toFixed(1) + '% of ' + hitsPerSec.toFixed(1) + ' hits a second)'); }
      const chillUp = ail.chill ? Math.min(1, ail.chill.uptime || 0) : 0;





      const cvcOff = cvc && isBoss && siegeTotem;
      if (cvcOff) res.notes.push('Frostbitten Grips: "Your Critical Strikes deal ' + cvc + '% more damage to Chilled enemies" is not counted for totem hits on a Guardian: taking the gloves off changed a Guardian Post fight only by their other lines (game log, 17 Dec 2026).');
      if (cvc && chillUp > 0 && !cvcOff) { m2 *= 1 + cvc / 100 * chillUp; why87.push('crits deal ' + cvc + '% more to the Chilled enemy (chilled ' + Math.round(chillUp * 100) + '% of the time)'); }


      if (c2 !== critChance && res.crit) { res.crit.vsEnemy = c2; res.crit.vsWhy = why87.filter(w => /crit/.test(w) && !/deal/.test(w)); }
      let k87 = ((1 - c2 / 100) * nonCritMult + c2 / 100 * m2 / 100) / (critFactor || 1);
      if (bal && sentenced && lc(skillId) === 'summon_ballista') { k87 *= 1 + bal / 100; why87.push('Ballistas deal ' + bal + '% more to the Sentenced enemy'); }
      if (k87 !== 1 && isFinite(k87)) {
        for (const d of Object.keys(byType)) byType[d] *= k87; if (ail.crackIn) ail.crackIn *= k87;
        hitDpsVs *= k87; res.hitDps = hitDpsVs;
        res.notes.push('Patch 87 unique lines: ' + why87.join('; ') + ' = x' + k87.toFixed(3) + ' on hits (from the lines\' texts, not checked in game).');
      }
      if (igu && igniteDps > 0) {
        const big = isBoss || rarity === 'unique', k = 1 + (big ? igu : -igu) / 100;
        igniteDps *= k; if (ail.ignite) ail.ignite.dps = igniteDps;
        res.notes.push('Ignite: ' + igu + '% ' + (big ? 'more against a Unique or Guardian' : 'less against this enemy (more only against Uniques and Guardians)') + ' (patch 87 unique line, from its text).');
      }
      if (bds && sentenced && bleedDps > 0) {
        const k = (1 + (dotMultiOf('Bleed') + bds) / 100) / (1 + dotMultiOf('Bleed') / 100);
        bleedDps *= k; if (ail.bleed) ail.bleed.dps = bleedDps;
        res.notes.push('Bleeding: +' + bds + '% Damage over Time Multiplier on the Sentenced enemy, x' + k.toFixed(3) + ' (patch 87 unique line, from its text).');
      }




      const sumOf88 = st => { let s = 0; for (const m of pickMods(mods, st)) if (applies(ctx, m)) { s += m.v; use(m); } return s; };
      const has88 = st => modsOf(mods, st).some(m => m.stat === st && (use(m), true));
      const why88 = []; let k88 = 1;
      const cvm = sumOf88('CritVsMaimed113');






      if (cvm && maimPct > 0 && critChance > 0 && crit87 && crit87.base < 95) {
        const cA = Math.min(95, crit87.base + cvm * (1 + critInc / 100) * critMore);
        const was = crit87.base + (100 - crit87.base) * crit87.sure, c3 = cA + (100 - cA) * crit87.sure;
        k88 *= crit87.f(c3) / (crit87.f(was) || 1);
        why88.push('+' + cvm + '% base crit against the Maimed enemy (' + was.toFixed(1) + '% -> ' + c3.toFixed(1) + '%)');
        if (res.crit) { res.crit.vsEnemy = c3; (res.crit.vsWhy = res.crit.vsWhy || []).push(why88[why88.length - 1]); }
      }
      const sparkMore = sumOf88('SparkThirdMore');
      if (sparkMore && /spark/.test(lc(skillId))) { k88 *= 1 + sparkMore / 100 / 3; why88.push('every third Spark strike ' + sparkMore + '% more'); }
      const orbitStill = sumOf88('OrbitStillMore');
      if (orbitStill && ctx.tags.has('orbit')) { k88 *= 1 + orbitStill / 100; why88.push('Orbit skill ' + orbitStill + '% more, counted standing still'); }
      const fuseEcho = sumOf88('FuseEcho');





      if (fuseEcho && lc(skillId) === 'fuse_arrow') { k88 *= 1 + fuseEcho / 100; why88.push('Fuse Arrow bursts again for ' + fuseEcho + '%'); res.sheetHitDps *= 1 + fuseEcho / 100; }
      if (k88 !== 1 && isFinite(k88)) {
        for (const d of Object.keys(byType)) byType[d] *= k88; if (ail.crackIn) ail.crackIn *= k88;
        hitDpsVs *= k88; res.hitDps = hitDpsVs;
        if (res.entropy) { res.entropy.dps *= k88; }
        res.notes.push('Patch 88 red lines: ' + why88.join('; ') + ' = x' + k88.toFixed(3) + ' on hits (from the lines\' texts, not checked in game).');
      }
      const igs = sumOf88('IgniteVsSentenced114');



      if (igs && sentenced && igniteDps > 0) { igniteDps *= 1 + igs / 100; if (ail.ignite) ail.ignite.dps = igniteDps; res.notes.push('Ignite: ' + igs + '% more against the Sentenced enemy (patch 88 red line, from its text).'); }
      const cc = clamp(critChance, 0, 100) / 100;
      for (const [st, key, name] of [['CritPoisonSure', 'poison', 'Poison'], ['CritIgniteSure', 'ignite', 'Ignite'], ['CritBleedSure', 'bleed', 'Bleeding']]) {
        if (!has88(st) || !ail[key] || !(ail[key].chance > 0) || !(cc > 0)) continue;
        const p = clamp(ail[key].chance, 0, 100) / 100, p2 = cc + (1 - cc) * p, k = p2 / p;
        if (!(k > 1)) continue;
        if (key === 'poison') { poisonDps *= k; ail.poison.dps = poisonDps; } else if (key === 'ignite') { igniteDps *= k; ail.ignite.dps = igniteDps; } else { bleedDps *= k; ail.bleed.dps = bleedDps; }
        res.notes.push(name + ': your crits always cause it (patch 88 red line): chance ' + Math.round(p * 100) + '% -> ' + Math.round(p2 * 100) + '%, its damage taken as growing with the chance (x' + k.toFixed(3) + '; from the line\'s text, not checked in game).');
      }




      {
        const sentRot = activeCurses.some(r => lc(r.id) === 'sentence_of_rot');
        const why90 = []; let k90 = 1;
        const noExp = sumOf88('PoisonNoExpire124'), toll = sumOf88('BellToll124');
        if (sentRot && ail.poison && poisonDps > 0) {
          const P = ail.poison, rolls = P.duration > 0 ? P.stacksRaw / P.duration : 0;
          if (toll && rolls > 0 && P.stacks > 0) {
            const r = toll / 100 * rolls / 9, held = Math.min(P.stacksRaw, (1 + r) * P.cap), k = held / P.stacks;
            poisonDps *= k;
            const tollDps = poisonDps * r / (1 + r);
            res.notes.push('Sentence of the Ninth Bell: every ninth poison tolls (' + (rolls / 9).toFixed(2) + ' a second, no cooldown), each dealing ' + (toll / 100) + ' s of your poisons at once and using that second up, so about ' + Math.round(tollDps).toLocaleString('en-US') + ' of your poison DPS comes in tolls. ' + (k > 1.0005 ? 'Poisons are spent before the ' + P.cap + '-stack cap cuts them short: x' + k.toFixed(2) + ' poison damage.' : 'Your poisons stay under the ' + P.cap + '-stack cap, so the tolls add nothing on a lasting enemy (they bring damage forward).') + ' Game log, 30 Nov 2026.');
          }
          P.dps = poisonDps;
        } else if ((noExp || toll) && ail.poison) res.notes.push('Sentence of the Ninth Bell: needs your Sentence of Rot on the enemy (tick it in the enemy setup).');
        const blade = sumOf88('BladeVolley124');
        const bar90 = new Set((ch.hotbar || []).map(lc));
        if (blade && lc(skillId) === 'iaido_thrust' && bar90.has('sheathe') && bar90.has('blade_vortex')) {
          let blades = ((GD.skills.blade_vortex || {}).Orbit || {}).Max || 8;
          for (const m of pickMods(mods, 'OrbitMax', 'Flat')) blades += m.v || 0;
          const w = res.extraHits ? res.extraHits.weight : 1, k = (w + blades * blade / 100) / w;
          k90 *= k; why90.push('Sheathe gathers ' + blades + ' ' + gameName(GD, 'skills', 'blade_vortex', 'Blade Vortex') + ' blades into the next Iaido Thrust, ' + blade + '% of its hit each (counted on every thrust and a full ring: an upper bound)');
        }
        const chorus = sumOf88('HammerChorus124');
        if (chorus && lc(skillId) === 'hammer_blow' && bar90.has('orbiting_hammers')) {
          const hr = barSheet('orbiting_hammers', (ch.hotbar || []).find(h => lc(h) === 'orbiting_hammers'));
          const n = hr && hr.orbitRing ? hr.orbitRing.count : 0;
          if (n > 0) { k90 *= 1 + n * chorus / 100; why90.push('Hammer Blow also strikes with your ' + n + ' orbiting hammers at ' + chorus + '% each'); }
        }
        if (k90 !== 1 && isFinite(k90)) {
          for (const d of Object.keys(byType)) byType[d] *= k90; if (ail.crackIn) ail.crackIn *= k90;
          hitDpsVs *= k90; res.hitDps = hitDpsVs;
          if (res.entropy) res.entropy.dps *= k90;
          res.notes.push('Patch 90 red lines: ' + why90.join('; ') + ' = x' + k90.toFixed(3) + ' on hits (from the lines\' texts, not checked in game).');
        }
        if (sumOf88('SpikeErupt124') && lc(skillId) === 'earthshatter') res.notes.push('The Avalanche Edict: ' + gameName(GD, 'skills', 'earthshatter', 'Earthshatter') + '\'s spikes come from kills, so the second eruption adds nothing against one enemy.');
        if (sumOf88('PierceMore124')) res.notes.push('The Twinfletch Idol: its more damage per enemy already pierced adds nothing against one enemy.');
      }



      {
        const whyB = []; let kB = 1;
        const ignN = ail.ignite ? ail.ignite.burning || 0 : 0;
        const kf = sumOf88('Feed85Crit_IgniteStacks');
        if (kf && ignN > 0 && !cannotCrit && critChance < 95) {
          const c3 = Math.min(95, critChance + kf * ignN);
          kB *= ((1 - c3 / 100) * nonCritMult + c3 / 100 * effectiveMulti / 100) / (critFactor || 1);
          whyB.push('Kindled Flesh: +' + kf + '% crit chance for each of ' + ignN.toFixed(2) + ' Ignites burning (' + critChance.toFixed(1) + '% -> ' + c3.toFixed(1) + '%)');
        }






        if (ascFlag('Asc71_AncestralEcho') && isSpell && ctx.tags.has('totem')) {
          const ae = (((GD.dragon || {}).rules || {}).AncestralEcho || {}).Share ?? 30;







          const castWorth = shape === 'totem_support' && repeats > 0 && !(o.hitsPerSecOverride > 0) ? repeatWeight * (1 + ruleNum(GD, 'r81.SKILLBUGS.fTotemEchoScale', TOTEM_ECHO) * totemEchoW(GD, repeats)) : 1;
          kB *= 1 + ae / 100 / Math.max(1, castWorth);
          whyB.push('Ancestral Echo: each totem cast is copied once at ' + ae + '% damage' + (castWorth > 1 ? ', beside a cast and echoes worth ' + castWorth.toFixed(2) + ' casts' : '') + ' (a separate copy: its weak Ignites are not among the strongest kept, so the Ignite gets nothing; game log "AncEcho113", Copy stats 2 Dec 2026)');
        }




        const R120 = (GD.dragon || {}).rules || {};
        if (ascFlag('D119_StormBlades') && sk.Channel && hitsPerSec > 0) {
          const sb = R120.StormBlades || {}, n = 1 / (sb.Every || 1), pct = sb.Pct || 0.6;
          kB *= 1 + n * pct / hitsPerSec;
          whyB.push('Storm Blades: one blade every ' + (sb.Every || 1) + ' s of channelling for ' + Math.round(pct * 100) + '% of a hit, counted as one strike a blade');
        }
        if (ascFlag('D119_OrbAnswer') && res.orb && res.orb.ownCasts > 0 && res.orb.casts == null && !res.conduit && !ctx.tags.has('totem') && !(o.hitsPerSecOverride > 0)) {
          const ob = res.orb, gap = (R120.RimeOrrery || {}).MinGap || 0.4, n = Math.min(ob.ownCasts, 1 / gap), base = 1 / ob.every + (ob.life > 0 ? ob.burstScale / ob.life : 0);
          if (base > 0) { kB *= 1 + n / base; whyB.push('Orb answer: each of your casts makes every standing Orb fire once more (' + n.toFixed(2) + ' a second an Orb, at most one every ' + gap + ' s)'); }
        }
        const wb = ascFlag('Asc71_WarBringer112') && isAttack && !isSummon(sk) && !(sk.Totem && sk.Totem.Interval > 0) && !ctx.tags.has('totem') && !dealsNoHits(sk)
          ? (ch.hotbar || []).map(id => GD.skills[lc(id)]).find(k => k && (k.Delivery === 'Cry' || (k.Tags || []).includes('Cry'))) : null;
        if (wb && usesPerSec > 0) {
          const node = Object.values(((GD.dragon || {}).classes || {})[lc(ch.classId)] || {}).find(n => (n.Mods || []).some(m => (m.Tags || []).includes('Asc71_WarBringer112'))) || {};
          const tx = node.Text || '', n = +(/next (\d+) attacks/i.exec(tx) || [0, 2])[1], more = +(/(\d+(?:\.\d+)?)% more damage/i.exec(tx) || [0, 25])[1];
          const cd = wb.Cooldown > 0 ? wb.Cooldown : 4, share = Math.min(1, n / (usesPerSec * cd));
          kB *= 1 + more / 100 * share;
          whyB.push('War Bringer: ' + wb.Name + ' every ' + cd + ' s empowers your next ' + n + ' attacks with ' + more + '% more (' + Math.round(share * 100) + '% of this skill\'s uses)');
        }
        if (kB !== 1 && isFinite(kB)) {
          for (const d of Object.keys(byType)) byType[d] *= kB; if (ail.crackIn) ail.crackIn *= kB;
          hitDpsVs *= kB; res.hitDps = hitDpsVs;
          if (res.entropy) res.entropy.dps *= kB;
          res.notes.push(whyB.join('; ') + ' = x' + kB.toFixed(3) + ' on hits (best guess from the texts, not checked in game).');
        }
        const sure = pickMods(mods, 'CritAilSure', 'Flat').filter(m => m.v > 0 && applies(ctx, m));
        if (sure.length && cc > 0) {
          sure.forEach(m => use(m, 'crits always lay the ailment'));
          const done = [];
          for (const [key, name] of [['poison', 'Poison'], ['ignite', 'Ignite']]) {
            if (!ail[key] || !(ail[key].chance > 0)) continue;
            const p = clamp(ail[key].chance, 0, 100) / 100, p2 = cc + (1 - cc) * p, k = p2 / p;
            if (!(k > 1)) continue;
            if (key === 'poison') { poisonDps *= k; ail.poison.dps = poisonDps; } else { igniteDps *= k; ail.ignite.dps = igniteDps; }
            done.push(name + ' ' + Math.round(p * 100) + '% -> ' + Math.round(p2 * 100) + '% (x' + k.toFixed(3) + ')');
          }
          const s = ail.shock;
          if (s && s.stacks === 1 && s.rate > 0 && s.chance < 100 && !(ail.barShockPct > 0) && !ail.chillShock) {
            const p = s.chance / 100, p2 = cc + (1 - cc) * p;
            const u0 = 1 - Math.exp(-s.rate * s.duration), u1 = 1 - Math.exp(-s.rate * p2 / p * s.duration);
            const add = u0 > 0 ? s.pct * (u1 / u0 - 1) / 100 : 0;
            if (add > 0) {
              const dot0 = dotShockF, k = addShock(add * 100, byType), kd = dotShockF / dot0;
              hitDpsVs *= k; res.hitDps = hitDpsVs; if (res.entropy) res.entropy.dps *= shockOther < 1 ? kd : k; // patch 97: Chaos implosions take shock at the ticks' share
              poisonDps *= kd; igniteDps *= kd; bleedDps *= kd;
              if (ail.poison) ail.poison.dps = poisonDps; if (ail.ignite) ail.ignite.dps = igniteDps; if (ail.bleed) ail.bleed.dps = bleedDps;
              done.push('Shock up ' + Math.round(u0 * 100) + '% -> ' + Math.round(u1 * 100) + '% of the time (x' + k.toFixed(3) + ' on hits)');
            }
          }
          if (done.length) res.notes.push('Wand Duelist: your Spell crits always lay the ailment of their element: ' + done.join(', ') + '. Best guess from the node text; not checked in game.');
        }
        if (ascFlag('Asc71_CullingDraw') && (rarity === 'rare' || rarity === 'unique') && !isBoss && cc > 0 && !o._barProbe) {
          const node = Object.values(((GD.dragon || {}).classes || {})[lc(ch.classId)] || {}).find(n => (n.Mods || []).some(m => (m.Tags || []).includes('Asc71_CullingDraw'))) || {};
          const cut = clamp(+(/under (\d+(?:\.\d+)?)% Life/i.exec(node.Text || '') || [0, 10])[1], 0, 50) / 100, k = 1 / (1 - cut);
          for (const d of Object.keys(byType)) byType[d] *= k; if (ail.crackIn) ail.crackIn *= k;
          hitDpsVs *= k; res.hitDps = hitDpsVs; if (res.entropy) res.entropy.dps *= k;
          poisonDps *= k; igniteDps *= k; bleedDps *= k;
          if (ail.poison) ail.poison.dps = poisonDps; if (ail.ignite) ail.ignite.dps = igniteDps; if (ail.bleed) ail.bleed.dps = bleedDps;
          res.notes.push('Culling Draw: your crits kill a Rare or Unique under ' + Math.round(cut * 100) + '% life, so this enemy dies ' + Math.round(cut * 100) + '% sooner, counted as x' + k.toFixed(3) + ' (not on a Guardian). Best guess from the node text; not checked in game.');
        }
      }
    }
    res.poisonDps = poisonDps; res.igniteDps = igniteDps; res.bleedDps = bleedDps;







    let panelAil = 1;
    if (res.entropy) {
      const shown = 1 - res.entropy.share + res.entropy.share * Math.max(0, 1 + res.entropy.multi / 100) * res.entropy.more * (res.entropy.panelTrig ?? 1);
      res.sheetHitDps *= shown;
      panelAil = res.entropy.share < 1 ? shown / (1 - res.entropy.share) : 0;



      if (apiBuildAtLeast(GD, 91, '2026-11-25T20')) panelAil = 1;
    }





    let judgeK = 1; // the panel's Inevitable Judgement factor (shown DPS only)
    if (ascFlag('Asc71_InevitableJudgement') && critFactor > 0 && apiBuildAtLeast(GD, 92, '2026-11-26T13')) {
      const ownGround = ((GD.skills[lc(skillId)] || {}).Ground || {}).HallowedTakenPct > 0;
      const ijBase = hallowedCritBonus ? 100 + (multi - 100) * ijBonus : multi, moonK = effectiveMulti / (ijBase || 1);
      const pMulti = (ownGround ? 100 + (multi - 100) * ijBonus : multi) * moonK;
      const pFactor = (1 - critChance / 100) * ijNonCrit + critChance / 100 * pMulti / 100;





      judgeK = pFactor / critFactor;
      res.judgeTip = { ownGround, factor: pFactor / critFactor };
    }




    {
      let k = 1; const T = res.trapSheet;






      if (res.trapSky) { k /= res.trapSky.perThrow * res.trapSky.price; res.trapSky.sheet = 'hand pace'; }
      else if (T && T.cycle > 0 && T.beat > 0 && bSwitch(GD, 'r91.METAPOSTS.bTrapSheet91', false)) {
        const arm = 0.5; // "arm 0.50 s" on every TrapTip96 / TrapSheet91 line; no switch gives it
        const perThrow = 1 + T.ambush / 100 + Math.max(0, (T.traps * T.cycle - arm) / T.beat - 0.5);


        const thr = T.throw || T.cycle, lifeS = Math.max(1, T.life || 16);
        const far = swOn(GD, 'bTrapFar2FS', () => apiBuildAtLeast(GD, 105, '2026-12-07')) && T.traps * thr < lifeS;
        const game = T.fight ? T.fight.shown : far ? trapFarRate(T.traps, thr, arm, T.beat, T.ambush / 100) : perThrow / T.cycle;
        const own = T.own || T.traps / T.beat * T.ambushK; // T.own: the fight's pace while throwing (Trap block)
        k *= game / own;
        res.trapSheet.strikesPerSec = game; res.trapSheet.perThrow = perThrow;
      }


      const g = sk.Ground, trapPop = !!(T && T.fight) && swOn(GD, 'bTrapPop121', () => false);
      if (!trapPop && (lc(skillId) === 'caustic_arrow' || (lc(skillId) === 'hallowed_slam' && apiBuildAtLeast(GD, 111, '2026-12-10'))) && g && g.Duration > 0 && g.Tick > 0 && g.TickScale > 0 && sk.Delivery !== 'Ground') {
        const cyc = T && T.cycle > 0 ? T.cycle : useTime;
        const blow = 1 + g.Duration / g.Tick * g.TickScale * Math.min(1, cyc);
        k *= blow; res.groundSheet = { hits: g.Duration / g.Tick * g.TickScale, perUse: Math.min(1, cyc), blow };
      }


      else if (g && g.Duration > 0 && g.Tick > 0 && g.TickScale > 0 && sk.Delivery === 'Bomb') {
        const blow = 1 + g.Duration / g.Tick * g.TickScale;
        k *= blow; res.groundSheet = { hits: g.Duration / g.Tick * g.TickScale, perUse: 1, blow };
      }



      if (bSwitch(GD, 'r113.META.bWoeSheet25', false) && res.supports.some(x => x.ok && lc(x.id) === 'woeweaver' && !(o.off && o.off.has(x.key)))) {
        const bar = new Set((ch.hotbar || []).map(h => lc(h || '')));
        const woes = Object.values(GD.curses || {}).filter(c => c.Kind === 'Woe' && bar.has(lc(c.Skill || c.Id || ''))).length;
        const wm = (GD.supports.woeweaver || {}).Mods || [], w1 = (wm.find(m => m.Stat === 'WoeWeave103') || {}).Value || 25, wl = (wm.find(m => m.Stat === 'WoeWeaveLess103') || {}).Value || 15;
        const more = woes === 1 ? w1 : woes === 2 ? w1 - wl : 0;
        if (more) { k *= 1 + more / 100; res.woeSheet = { woes, more }; }





        const ts = res.trigSheet;

        if (more && ts && ts.add > 0 && swOn(GD, 'bTrigWoe10', () => apiBuildAtLeast(GD, 114, '2026-12-14T03'))) {
          const W = 1 + more / 100; k *= (1 + ts.add / W) / (1 + ts.add);
          for (const p of ts.parts) p.a /= W; ts.add /= W; ts.woe = W;
        }
      }




      const dlv = lc(sk.Delivery || ''), slam111 = dlv === 'slam' && apiBuildAtLeast(GD, 111, '2026-12-10');
      if ((dlv === 'melee' || slam111 || (dlv === 'projectile' && apiBuildAtLeast(GD, 110, '2026-12-09'))) && apiBuildAtLeast(GD, 104, '2026-12-05T21') && hit.Physical && hitAvg > 0) {
        const ps = hit.Physical.avg / hitAvg;
        let ruth = 0, ruthK2 = 1; if (dlv === 'melee' || slam111) for (const m of modsOf(mods, 'RuthlessBlow')) if (m.stat === 'RuthlessBlow' && m.mode === 'Flat') { ruth += m.v; ruthK2 *= 1 + ps * m.v / 300; }
        const pk = ruthK2 * (1 + ps * (slam111 ? 0 : maimPct) / 100);
        if (pk > 1) { k *= pk; res.physSheet = { ruthless: ruth / 3, maim: maimPct, k: pk }; }
      }






      { const fSheet = res.feeders ? res.feeders.F - (res.feeders.marks || 0) - (res.feeders.ignites || 0) - (res.feeders.choir || 0) : 0; if (fSheet > 0) k *= 1 + fSheet / 100; }





      if (o._sheetPass && res.channelRamp > 0) { k *= 1 + res.channelRamp / 100; res.sheetRamp = res.channelRamp; }


      if (apiBuildAtLeast(GD, 124, '2026-12-22') && shape === 'totem_support' && isSpell && ascFlag('Asc71_AncestralEcho') && !(o.hitsPerSecOverride > 0)) {
        const ae = Math.max(0, (((GD.dragon || {}).rules || {}).AncestralEcho || {}).Share ?? 30) / 100;
        const price = bSwitch(GD, 'd18.DRAGON121.bEchoPrice121', true) && bSwitch(GD, 'd18.SQUISH121.bCopyAdd121', true) ? Math.min(1, ruleNum(GD, 'd18.SQUISH121.fCopyPRepeat121', 0.5)) : 1;
        const casts = 1 + (bSwitch(GD, 'r81.SKILLBUGS.bTotemEcho', true) ? clamp(ruleNum(GD, 'r81.SKILLBUGS.fTotemEchoScale', TOTEM_ECHO), 0, 1) * totemEchoW(GD, repeats) : 0);
        if (ae > 0 && casts > 0) { k *= (casts + ae * price) / casts; res.ancEchoSheet = { casts, echo: ae * price, k: (casts + ae * price) / casts }; }
      }
      if (k !== 1) {
        res.sheetHitDps *= k; res.sheetRateK = k;
        if (ail.poison && ail.poison.panelStacks > 0) ail.poison.panelStacks = Math.min(ail.poison.panelStacks * k, Math.max(ail.poison.panelStacks, poisonCap(GD)));






        if (apiBuildAtLeast(GD, 110, '2026-12-09')) {
          if (ail.bleed && ail.bleed.rollsPerLife > 0) ail.bleed.panelRolls = ail.bleed.rollsPerLife * k;
          const g = ail.ignite;
          if (g && g.mu > 0 && g.panelKindle != null) {
            const mu = g.mu * k, r = g.rr, top = n => (r + (1 - r) * (1 - (n + 1) / (2 * (mu + 1)))) / ((1 + r) / 2);
            g.panelTop = mu > g.stacks ? top(g.stacks) : 1;
            if (g.panelKindle > 0) g.panelKindle = Math.min(ruleNum(GD, 'r103.AILMENTS.KindleMax103', 20) * (mu > g.stacks ? top(1) : 1), mu) * p80(GD, 'r103.AILMENTS.KindlePct103', 25) / 100;
            g.panelBurning = Math.min(g.stacks, mu);
          }
        }
      }
    }




    const maimPanel = apiBuildAtLeast(GD, 102, '2026-12-04T12') ? 0 : maimPct;
    const panelHitDps = res.sheetHitDps * judgeK * (1 + (hit.Physical ? hit.Physical.avg / (hitAvg || 1) : 0) * maimPanel / 100);
    if (res.tollDread) panelAil /= res.tollDread.more; // Toll of Dread's Dread more is the enemy's (its Woes), like the sheet's hit: not on the panel





    const igPanelKeep = ailPreCrit(GD, 'Ignite') ? 1 + ailKeep('Ignite') * critChance / 100 * Math.max(0, multi / 100 - 1) : 1;
    const igPanelCrit = ail.ignite ? (apiBuildAtLeast(GD, 102, '2026-12-04T12') ? igPanelKeep : critFactor) / ailCrit('Ignite') : 1;

    const panelCrack = res.crackPanel > 0 && hit.Cold ? panelHitDps * (hit.Cold.avg / (hitAvg || 1)) * res.crackPanel : 0;




    const coldPen16 = apiBuildAtLeast(GD, 117, '2026-12-16T19'), chillMarkK = coldPen16 && res.skyMarkK > 1 ? res.skyMarkK : 1;
    const panelChill = chillTip && chillTip.minSize > 0 && hit.Cold && hit.Cold.avg > 0 && apiBuildAtLeast(GD, 110, '2026-12-09') ? panelHitDps / chillMarkK * chillTip.minSize * chillTip.per / 100 : 0;


    const quakePct = ascFlag('Asc71_Aftershock') && ctx.tags.has('slam') && apiBuildAtLeast(GD, 91, '2026-11-25T20') ? quakeShare(GD, ascFlag) : 0;
    const panelQuake = quakePct > 0 ? panelHitDps / Math.max(1, hitsPerUse || 1) * quakePct : 0;




    let panelPen = 0, panelPool = 1;
    let panelGenPool = 1, panelMarkPool = 1, panelKOf = null; // the pool without the typed Woe factor, and one type's factor (ColdTip119 / BarHallow121 below)
    if (apiBuildAtLeast(GD, 102, '2026-12-04T12')) {





      const noPhysPenSheet = apiBuildAtLeast(GD, 115, '2026-12-15T15') && !is121(GD);
      for (const d of Object.keys(hit)) if (hit[d] && hit[d].avg > 0 && pen[d] > 0 && !(noPhysPenSheet && d === 'Physical')) panelPen += hit[d].avg / (hitAvg || 1) * (d === 'Physical' ? Math.min(100, pen[d]) : pen[d]) / 100;
      const bRow = activeCurses.find(r => r.kind === 'Banner'), bC = bRow && GD.curses[bRow.id], mRow = activeCurses.find(r => r.kind === 'Mark');
      let bPct = 0;
      if (bC && bC.Dread && bRow.eff > 0) {
        const cap = bRow.dreadCap > 0 ? bRow.dreadCap : 0, v = Math.min(cap, Math.min(bannerStartValour(GD, ch, bC), cap) + 7);
        bPct = ((bC.TakenPct || 0) + v * (bC.Dread.EffectPct || 0)) * bRow.eff;
        res.panelBanner = { valour: v, pct: bPct };
      }
      panelPool = 1 + ((markPct || 0) + (mRow ? mRow.taken : 0) + bPct) / 100;
      panelGenPool = panelPool; panelMarkPool = panelPool;
      const wsRows = activeCurses.filter(r => r.kind === 'Woe' || r.kind === 'Sentence');
      let kOfW = null; // the per-type curse factor, when Woes or Sentences are on (kOf below); else every type's is 1
      if (wsRows.length) {





        const sheetDread = r => {
          const c = GD.curses[r.id] || {}, T = c.Tough && c.Tough.Holds ? c.Tough : null;


          if (r.aura && r.dreadCap > 0 && !(o.off && o.off.has('vow:woebringer_unsworn') && sw119(GD, 'bDreadLive119'))) return r.dreadCap;
          if (T && T.Cap > 0) return T.Cap;
          return r.dread || 0;
        };
        const atSheet = r => {
          const c = GD.curses[r.id] || {}, T = c.Tough && c.Tough.Holds ? c.Tough : null, per = (c.Dread || {}).EffectPct || 0;
          let mean = 0; if (T && T.Cap > 0) { for (let t = 1; t <= 30; t++) mean += Math.min(T.Cap, (T.DreadPerSec || 1) * t); mean /= 30; }
          if (dreadSheet) mean = sheetDread(r);
          const w = r.why || {}, was = curseEffK(GD, w.inc || 0, w.dreadPct || 0), now = curseEffK(GD, w.inc || 0, mean * per);
          return was > 0 ? now / was : 1;
        };





        const dreadSheet = apiBuildAtLeast(GD, 102, '2026-12-04T12'), SHEET_RES_FLOOR = dreadSheet && !sw119(GD, 'bWoeElemTruth119') ? -75 : RESIST_FLOOR;
        const ks = wsRows.map(atSheet); let sum = 0, tot = 0;





        let rotK = 1;
        wsRows.forEach((r, i) => { if (r.dot > 0) rotK *= 1 + r.dot * ks[i] / 100; });



        let genWoe = 0, genSen = 0;
        wsRows.forEach((r, i) => { const t = (r.taken || 0) * ks[i]; if (r.kind === 'Woe') genWoe += t; else genSen += t; });
        const genPool = panelPool * (1 + genWoe / 100) * (1 + genSen / 100);
        if (dreadSheet && rotK > 1) res.panelRot = Math.max(1, rotK / genPool);
        panelGenPool = genPool;

        const kOf = d => {
          const elemAdd = !!(curseOpts(GD) || {}).elemAdd;
          let woe = 0, sen = 0, cut = 0, el = 0;
          wsRows.forEach((r, i) => { const e = (r.elem[d] || 0) * ks[i], t = (r.taken || 0) * ks[i] + (elemAdd ? 0 : e); if (elemAdd) el += e; if (r.kind === 'Woe') woe += t; else sen += t; cut += (r.resDown[d] || 0) * ks[i]; });
          const pd = (pen[d] || 0) / 100;
          return (1 + woe / 100) * (1 + sen / 100) * (1 + el / 100) * (dreadSheet ? Math.min(2, 1 + pd + cut / 100) / (1 + pd) : 1 - Math.max(SHEET_RES_FLOOR, -cut) / 100);
        };
        kOfW = kOf; panelKOf = kOf;
        for (const d of Object.keys(hit)) {
          if (!(hit[d] && hit[d].avg > 0)) continue;


          const elemAdd = !!(curseOpts(GD) || {}).elemAdd;
          let woe = 0, sen = 0, cut = 0, el = 0;
          wsRows.forEach((r, i) => { const e = (r.elem[d] || 0) * ks[i], t = (r.taken || 0) * ks[i] + (elemAdd ? 0 : e); if (elemAdd) el += e; if (r.kind === 'Woe') woe += t; else sen += t; cut += (r.resDown[d] || 0) * ks[i]; });





          const pd = (pen[d] || 0) / 100;
          const k = (1 + woe / 100) * (1 + sen / 100) * (1 + el / 100) * (dreadSheet ? Math.min(2, 1 + pd + cut / 100) / (1 + pd) : 1 - Math.max(SHEET_RES_FLOOR, -cut) / 100);





          const w = hit[d].avg * (dreadSheet ? 1 + pd : 1);
          sum += w * k; tot += w;
        }
        if (tot > 0) panelPool *= sum / tot;




        if (tot > 0 && sum > 0 && apiBuildAtLeast(GD, 115, '2026-12-15T15')) {
          const kOf0 = d => { const elemAdd = !!(curseOpts(GD) || {}).elemAdd; let woe = 0, sen = 0, cut = 0, el = 0; wsRows.forEach((r, i) => { const e = (r.elem[d] || 0) * ks[i], t = (r.taken || 0) * ks[i] + (elemAdd ? 0 : e); if (elemAdd) el += e; if (r.kind === 'Woe') woe += t; else sen += t; cut += (r.resDown[d] || 0) * ks[i]; }); return (1 + woe / 100) * (1 + sen / 100) * (1 + el / 100) * Math.min(2, 1 + cut / 100); };
          let s0 = 0, t0 = 0; for (const d of Object.keys(hit)) if (hit[d] && hit[d].avg > 0) { s0 += hit[d].avg * kOf0(d); t0 += hit[d].avg; }
          if (t0 > 0) res.panelTickK = (s0 / t0) / (sum / tot);
        }
      }







      res.trigElemK = 1;
      const kOfP = d => kOfW ? kOfW(d) : 1;
      const tsh = res.trigSheet;

      if (tsh && tsh.parts.some(p => p.el && p.el !== 'Main') && swOn(GD, 'bTrigElem10', () => apiBuildAtLeast(GD, 114, '2026-12-14T03'))) {
        let fh = 0, th = 0;
        for (const d of Object.keys(hit)) if (hit[d] && hit[d].avg > 0) { const f = kOfP(d) * (1 + (pen[d] || 0) / 100); fh += hit[d].avg * f; th += hit[d].avg; }
        const F = th > 0 ? fh / th : 0;
        if (F > 0) {
          let adj = 0;
          for (const p of tsh.parts) if (p.el && p.el !== 'Main') adj += p.a * (kOfP(p.el) * (1 + (pen[p.el] || 0) / 100) / F - 1);
          res.trigElemK = Math.max(0, 1 + adj / (1 + tsh.add));
        }
      }
      if (panelPen > 0 || panelPool > 1) res.panelPool = { pen: panelPen, curses: panelPool };
    }




    const panelBleed = b => {
      if (!apiBuildAtLeast(GD, 103, '2026-12-05T12')) return b.dps1 * b.uptime;
      const u = b.rollsPerLife || 0, room = p80(GD, 'r103.AILMENTS.WoundPct103', 6) / 100 * p80(GD, 'r103.AILMENTS.WoundMax103', 6);


      if (b.stack14 > 0 && is121(GD)) {
        const feed = res.bleedSheetFeed || 1;
        let fury = 1;
        if (feed > 1 && o._sheetPass && !o._furyBleed121) { try { const q = calcSkill(GD, ch, skillId, Object.assign({}, o, { _furyBleed121: true })).ailments.bleed; if (q && q.dps1 > 0 && b.dps1 > 0) fury = q.dps1 / b.dps1; } catch (e) { fury = 1; } }
        const perUse = hitAvg > 0 && critFactor > 0 && hitsPerSec > 0 && perHitFactor > 0 ? res.sheetHitDps / (hitAvg * critFactor * hitsPerSec * perHitFactor) : 1;
        const K = b.panelRolls > 0 && u > 0 ? b.panelRolls / u : Math.max(1, perUse), n0 = Math.max(u, b.uptime);
        const S = b.dps1 * (b.sheetK || 1) * fury * b.stack14 * feed * (1 + (pen.Physical || 0) / 100); // sheetK: no fight-only crit keep on the sheet (AilKeep124)
        const wound = Math.min(room, Math.max(0, n0 - 1) * p80(GD, 'r103.AILMENTS.WoundPct103', 6) / 100) * feed;



        const held = Math.min(b.cap, K * Math.min(b.cap, n0));
        return S * (held + wound * Math.min(1, n0) * (held < b.cap ? K : 1));
      }
      if (b.stack14 > 0) {
        const v = b.panelRolls > 0 ? b.panelRolls : u, keptK = b.pAvg > 0 ? Math.max(1, (b.pMin + (b.pMax - b.pMin) * v / (v + 1)) / b.pAvg) : 1;
        const S = b.dps1 * keptK * b.stack14, n = Math.min(b.cap, Math.max(u, b.uptime));
        const wound = Math.min(S * room, Math.max(0, u - 1) * p80(GD, 'r103.AILMENTS.WoundPct103', 6) / 100 * S);
        return (S * n + wound * Math.min(1, u)) * heroCut(GD);
      }
      if (b.cap > 1) {
        const wound = Math.min(b.dps1 * room, Math.max(0, u - 1) * p80(GD, 'r103.AILMENTS.WoundPct103', 6) / 100 * b.dps1);
        return (b.dps1 * b.uptime * (1 + 0.35 * Math.min(b.cap - 1, Math.max(0, u - 1))) + wound * Math.min(1, u)) * heroCut(GD);
      }


      if (b.panelRolls > 0 && b.pAvg > 0) {
        const v = b.panelRolls, keptK = Math.max(1, (b.pMin + (b.pMax - b.pMin) * v / (v + 1)) / b.pAvg);
        return b.dps1 * keptK + Math.min(b.dps1 * keptK * room, Math.max(0, v - 1) * p80(GD, 'r103.AILMENTS.WoundPct103', 6) / 100 * b.dps1);
      }
      const kept = Math.max(b.dps1, b.dpsKept || 0), wound = Math.min(kept * room, Math.max(0, u - 1) * p80(GD, 'r103.AILMENTS.WoundPct103', 6) / 100 * b.dps1);
      return kept * b.uptime + wound * Math.min(1, u);
    };


    let panelShock = ownPanelShock();





    if (is121(GD) && bSwitch(GD, 'd19.FIX121.bBarShockPool121', true) && bSwitch(GD, 'd19.FIX121.bBarShock121', true) && !o._barProbe && !o.vsOnly && !o.armyProbe && !isSummon(sk)) {
      const pool = barShockPool121(GD, ch, skillId, o);
      if (pool && pool.list.length) {
        let wSum = 0, wAll = 0; for (const d of Object.keys(hit)) if (hit[d] && hit[d].avg > 0) { const w = hit[d].avg * (1 + (pen[d] || 0) / 100); wSum += w * shockW(d); wAll += w; }
        const share = wAll > 0 ? wSum / wAll : 0, ps = res.panelShock || {};
        const ownTop = ps.top || 0, ownHeld = ps.held || 0, ownPool = ownTop + shockExtraShare(GD) * (ownHeld - ownTop);
        const best = Math.max(ownTop, pool.top), add = Math.max(0, best + shockExtraShare(GD) * (pool.held + ownHeld - best) - ownPool);
        const barK = add / 100 * share;
        if (barK > 0) { panelShock = (1 + panelShock) * (1 + barK) - 1; res.panelBarShock = { held: pool.held, top: pool.top, add, share, take: barK, list: pool.list }; }
      }
    }






    const panelIgnPen = ail.ignite && pen.Fire > 0 && apiBuildAtLeast(GD, 107, '2026-12-08T00') ? panelAil * ail.ignite.dps1 * igPanelCrit * (ail.ignite.panelBurning * (ail.ignite.panelTop || ail.ignite.top || 1) + (ail.ignite.panelKindle || 0)) * pen.Fire / 100 : 0;



    let panelMoon = 0, panelHitCore = panelHitDps * (res.trigElemK || 1); // trigElemK: trigger lines at their own element (TrigElem10, panel pool)
    if (moonMore > 0 && critFactor > 0 && apiBuildAtLeast(GD, 102, '2026-12-04T12')) {
      const cfNoMoon = (1 - critChance / 100) * nonCritMult + critChance / 100 * effectiveMulti / (1 + moonMore / 100) / 100;
      panelHitCore = panelHitDps * cfNoMoon / critFactor; panelMoon = panelHitDps - panelHitCore; panelHitCore *= res.trigElemK || 1;
      res.sheetMoonK = cfNoMoon / critFactor; // sheetHitDps x this = the sheet's hits as Copy stats dps_hits and SheetPartsNG "hits" print them
    }





    let panelColdPen = 0;
    const sheet117 = coldPen16 && sk.Delivery !== 'Orb';
    const tickK = sk.Delivery !== 'Orb' && res.panelTickK > 0 ? res.panelTickK : 1; // PenAil14 (build 115), where panelTickK is set
    const chillK17 = panelChill > 0 ? chillTip.minSize * chillTip.per / 100 : 0, crackS17 = panelCrack > 0 ? hit.Cold.avg / (hitAvg || 1) * res.crackPanel : 0;
    const ascK17 = sheet117 ? (res.aoSheetK > 1 ? res.aoSheetK : 1) * (res.skyMarkK > 1 ? res.skyMarkK : 1) : 1, hits17 = panelHitCore / ascK17;
    if (sheet117 && hit.Cold && hit.Cold.avg > 0 && (panelChill > 0 || panelCrack > 0)) {
      panelColdPen = hits17 / (res.trigElemK || 1) * (chillK17 * panelPen + crackS17 * (1 + chillK17) * (pen.Cold || 0) / 100);
      if (panelColdPen > 0) res.panelColdPen = { chill: chillK17, crack: crackS17, pen: 1 + panelPen, coldPen: 1 + (pen.Cold || 0) / 100, add: panelColdPen };
    }




    const coldTip119 = sheet117 && !isSummon(sk) && sw119(GD, 'bColdTip119') && hit.Cold && hit.Cold.avg > 0 && (chillK17 > 0 || crackS17 > 0);
    let panelColdTip = 0, coldTipOut = 0;
    if (coldTip119) {
      const hC = hits17 / (res.trigElemK || 1), coldF = (panelKOf ? panelKOf('Cold') : 1) * (1 + (pen.Cold || 0) / 100) * panelMarkPool / (panelPool || 1);
      panelColdTip = hC * (chillK17 * (1 + panelPen) + crackS17 * coldF);
      coldTipOut = hits17 * ((1 + crackS17) * (1 + chillK17) - 1);
      panelColdPen = 0; delete res.panelColdPen;
      res.panelColdTip = { chill: chillK17, crack: crackS17, hitK: (1 + panelPen) * panelPool, coldK: coldF * panelPool };
    }




    let panelHallow = 0;
    if (is121(GD) && bSwitch(GD, 'd19.FIX121.bBarHallow121', true) && !isSummon(sk)) {
      let gPct = 0, gName = '';
      for (const id of (ch.hotbar || []).filter(Boolean).map(lc)) { const g = (GD.skills[id] || {}).Ground; if (g && g.HallowedTakenPct > gPct) { gPct = g.HallowedTakenPct; gName = GD.skills[id].Name; } }
      if (gPct > 0) {
        const home = String((GD.rules || {})['r98.META.sHallowHome74'] || 'Paladin').toLowerCase();
        const g = gPct / 100 * (lc(ch.classId || '') === home ? 1 : Math.max(0, Math.min(1, ruleNum(GD, 'r98.META.fHallowOff74', 0.5))));
        panelHallow = ((sheet117 ? hits17 : panelHitCore) * (1 + panelPen) + panelIgnPen) * g / Math.max(1, panelGenPool);
        if (panelHallow > 0) res.panelHallow = { ground: gName, taken: g * 100 };
      }
    }



    const crackChillK = panelCrack > 0 && panelChill > 0 ? chillTip.minSize * chillTip.per / 100 : 0;
    const panelCold = (coldPen16 ? res.sheetMoonK || 1 : 1) * (panelCrack * (1 + crackChillK) + panelChill);
    const panelAilSum = panelAil * (res.panelRot || 1) * ((ail.poison ? ail.poison.perStack * (ail.poison.panelStackK || 1) * ail.poison.panelStacks : 0) + (ail.ignite ? ail.ignite.dps1 * igPanelCrit * (ail.ignite.panelBurning * (ail.ignite.panelTop || ail.ignite.top || 1) + (ail.ignite.panelKindle || 0)) : 0) + (ail.bleed ? panelBleed(ail.bleed) : 0));




    const ign124 = tickK !== 1 && panelIgnPen > 0 && pen.Fire > 0.1 && !isSummon(sk) && apiBuildAtLeast(GD, 124, '2026-12-22') ? panelIgnPen / (pen.Fire / 100) * (1 - tickK) : 0;
    const multiNoMoon = effectiveMulti / (moonMore > 0 ? 1 + moonMore / 100 : 1), critShare121 = critChance / 100 * multiNoMoon / 100;
    const panelVsChill = critVsChilled > 0 && is121(GD) && ail.chill && hit.Cold && hit.Cold.avg > 0 && critFactor > 0 ? (hits17 * (1 + panelPen) + panelHitCore * (1 + panelPen) * panelShock) * (1 + chillK17) * (critShare121 / ((1 - critChance / 100) * nonCritMult + critShare121 || 1)) * critVsChilled / 100 : 0;
    const panelHitSide = panelVsChill + panelColdTip + panelHallow + ign124 + (sheet117 ? hits17 * (1 + panelPen) + panelHitCore * (1 + panelPen) * panelShock + panelIgnPen + panelColdPen : panelHitCore * (1 + panelPen) * (1 + panelShock) + panelIgnPen + panelColdPen);






    const siegeK17 = sheet117 && res.siegeSheetK > 1 ? res.siegeSheetK : 1;
    const panelTickSide = (sheet117 ? hits17 * (ascK17 * siegeK17 * (1 + crackS17) * (1 + chillK17) - 1) - coldTipOut : panelCold) + panelMoon * siegeK17 + panelQuake + panelAilSum;
    res.panelHitPart = panelPool * (panelHitCore * (1 + panelPen) * (1 + panelShock) + panelMoon);
    res.panelBleedPart = ail.bleed ? panelPool * panelAil * (res.panelRot || 1) * panelBleed(ail.bleed) : 0; // for the hover's Fortify (tipDps)
    res.panelDps = panelPool * (panelHitSide + tickK * panelTickSide);
    res.panelPoisonStacks = ail.poison ? ail.poison.panelStacks : 0; // the hover's "poison stacks kept up at your hit rate" (test-tooltips)




    let leechMore = 0; for (const m of pickMods(mods, 'LeechingMore', 'Flat')) if (applies(ctx, m)) { leechMore += m.v; use(m); }
    if (leechMore) {




      const leechUp = o.leechUptime != null ? Math.max(0, Math.min(1, o.leechUptime)) : LEECH_UPTIME;
      const lf = 1 + leechMore * leechUp / 100;
      res.leech = { more: leechMore, uptime: leechUp, factor: lf };


      for (const d of Object.keys(byType)) byType[d] *= lf; if (ail.crackIn) ail.crackIn *= lf;
      hitDpsVs *= lf; res.hitDps = hitDpsVs;
      res.notes.push('Life Leech: its hits deal ' + leechMore + '% more damage while you are leeching (below full life; not its Bleed, Poison or Ignite), counted for ' + Math.round(leechUp * 100) + '% of the fight' + (o.leechUptime != null ? ' (your setting)' : ' (the default: you only leech while below full life; change "Time spent leeching" in the enemy settings to sim higher or lower)') + ': x' + lf.toFixed(3) + '.');
    }
    let chillMore = 0; for (const m of pickMods(mods, 'ChilledLightningMore', 'Flat')) if (applies(ctx, m)) { chillMore += m.v; use(m); }





    if (chillMore && isBoss && siegeTotem) {
      res.notes.push('Stormfrost: its ' + chillMore + '% more Lightning damage against a Chilled enemy is not counted for totem hits on a Guardian: unlinking it changed a Guardian Post fight only by its Shock lines (game log, 17 Dec 2026).');
      chillMore = 0;
    }




    const coldShare = (() => { const v = (GD.rules || {})['r95.META.bColdShare69'], x = v && typeof v === 'object' ? v.value : v; return x == null ? null : String(x).toLowerCase(); })();
    const coldFloor = is0569(GD) && !(is072(GD) && (coldShare == null || coldShare === 'false'));
    let chillOk = byType.Cold > 0;
    if (chillOk && coldFloor) {
      const tot = Object.values(byType).reduce((x, y) => x + (+y || 0), 0);
      let ce = 0; for (const st of ['ChillEffect', 'FreezeDuration']) for (const m of pickMods(mods, st, 'Inc')) if (applies(ctx, m)) ce = Math.max(ce, m.v);
      const shat = (res.supports || []).some(x => x.ok && /shatter/i.test(x.id));
      chillOk = byType.Cold / Math.max(tot, 1e-9) >= 0.25 || ce >= 30 || shat;
    }
    if (chillMore && byType.Lightning > 0) {
      if (chillOk) {
        const add = byType.Lightning * chillMore / 100; byType.Lightning += add; hitDpsVs += add; res.hitDps = hitDpsVs;
        res.notes.push('Stormfrost: Lightning deals ' + chillMore + '% more against a Chilled or Frozen enemy; counted because this skill\'s own Cold chills it.');
      } else res.notes.push('Stormfrost: its ' + chillMore + '% more Lightning against a Chilled enemy is not counted, because the hit of this skill ' + (coldFloor ? 'is under 25% Cold (patch 0.56.9) or has none' : 'has no Cold') + ', so it does not chill.');
    }




    let lowMore = 0, cull = 0;
    for (const m of pickMods(mods, 'LowLifeMore', 'Flat')) if (applies(ctx, m)) { lowMore += m.v; use(m); }
    for (const m of pickMods(mods, 'CullingStrike', 'Flat')) if (applies(ctx, m)) { cull = Math.max(cull, m.v); use(m); }
    let execOn = true, execFinisher = false;
    if (o.execSim && (lowMore || cull)) {
      const ex = o.execSim[String(skillId).toLowerCase()] !== undefined ? o.execSim[String(skillId).toLowerCase()] : execDefaultOn(ch, skillId, o.mainSkill);
      execOn = !!ex; execFinisher = o.mainSkill != null && String(o.mainSkill).toLowerCase() !== String(skillId).toLowerCase();
    }
    if (lowMore || cull) {


      const tm = /below (half|(\d+)%)(?: of)?(?: their)? life/i.exec((GD.supports.executioner || {}).Description || '');
      const T = (tm ? (tm[2] ? +tm[2] : 50) : 35) / 100, C = Math.min(cull / 100, T);





      const exm = /Physical damage \([^)]*?:\s*(\d+(?:\.\d+)?)% more\)/i.exec((GD.supports.executioner || {}).Description || '');
      const exGem = (((GD.supports.executioner || {}).Mods || []).find(m => m.Stat === 'LowLifeMore') || {}).Value || 0;
      const exShare = exm && exGem > 0 ? Math.min(1, +exm[1] / exGem) : 1;
      const exAll = Object.keys(byType).reduce((a, d) => a + (byType[d] > 0 ? byType[d] : 0), 0);
      const exPhys = exAll > 0 ? Math.min(1, Math.max(0, byType.Physical || 0) / exAll) : 1;
      const lowEff = lowMore * (exPhys + (1 - exPhys) * exShare);
      const execF = execFinisher ? 1 + lowEff / 100 : 1 / ((1 - T) + (T - C) / (1 + lowEff / 100));



      const execPanelF = 1 / ((1 - T) + (T - C) / (1 + lowMore / 100));
      res.panelDps += panelPool * (1 + panelPen) * panelHitDps * (execPanelF - 1); res.sheetHitDps *= execPanelF;
      res.executioner = { more: lowMore, below: T * 100, cull: C * 100, factor: execF, finisher: execFinisher, on: execOn };
      const exWord = lowEff < lowMore - 1e-9 ? (+lowEff.toFixed(1)) + '% more on this skill\'s hit (' + lowMore + '% on its Physical, ' + (+(lowMore * exShare).toFixed(1)) + '% on the other types)' : lowMore + '% more';
      if (execOn) {



        const execDot = execFinisher ? 1 : 1 / (1 - C);
        for (const d of Object.keys(byType)) byType[d] *= execF; if (ail.crackIn) ail.crackIn *= execF;
        hitDpsVs *= execF; res.hitDps = hitDpsVs; poisonDps *= execDot; igniteDps *= execDot; bleedDps *= execDot;
        res.poisonDps = poisonDps; res.igniteDps = igniteDps; res.bleedDps = bleedDps;
        res.notes.push(execFinisher
          ? 'Executioner as a finisher: this skill is used on enemies below ' + Math.round(T * 100) + '% life, so all its hits deal ' + exWord + ' (x' + execF.toFixed(2) + '). The kills below ' + Math.round(C * 100) + '% are not counted as extra damage.'
          : 'Executioner: ' + exWord + ' below ' + Math.round(T * 100) + '% life and kills below ' + Math.round(C * 100) + '%: one enemy dies ' + Math.round((1 - 1 / execF) * 100) + '% sooner, counted as x' + execF.toFixed(2) + ' over the fight.');
      } else res.notes.push('Executioner is not counted in this skill damage (tick "Sim executioner in this slot" on the skill to count it). It would be x' + execF.toFixed(2) + (execFinisher ? ' as a finisher.' : ' over the fight.'));
    }




    const hasFrostbreak = !!res.freeze && res.supports.some(x => x.ok && lc(x.id) === 'frostbreak' && !(o.off && o.off.has(x.key)));
    if (res.freeze && !o._barProbe && is079(GD) && (hasFrostbreak || (isBoss && !o._noBrittle && res.freeze.coldPerSec > 0))) { // _noBrittle: nested sheets (Cast on Crit, Conduit) skip it, which would otherwise call each other for ever
      const META = (GD.scaling && GD.scaling.Meta) || {};
      const barPct = META.FreezeMeterPct > 0 ? META.FreezeMeterPct : 12, grow = META.FreezeMeterGrowth > 0 ? META.FreezeMeterGrowth : 1.5; // build 90: 1 (each bar the same size), so > 0, not > 1
      const win = (META.FreezeMeterSeconds != null ? META.FreezeMeterSeconds : 1.5) + (META.BrittleSeconds != null ? META.BrittleSeconds : 4);
      const more = hasFrostbreak ? ((((GD.supports.frostbreak || {}).Mods || []).find(m => m.Stat === 'FreezeBreak103') || {}).Value) || 50 : 0;
      const brittlePct = META.BrittlePct > 0 ? META.BrittlePct : 10;
      if (!isBoss) res.notes.push('Frostbreak: its ' + more + '% more only counts on a Brittle Guardian or boss (after its freeze bar fills). Set the enemy to Guardian to see it.');
      else {
        const helpers = freezeHelpers();
        const ownD = hitDpsVs + poisonDps + igniteDps + bleedDps;
        let cold = res.freeze.coldPerSec, dmg = ownD;
        for (const h of helpers) if (h.on) { cold += h.coldPerSec; dmg += h.dps; }
        const life = o.enemyLife || guardianLifeAt(GD, guardianRL(GD, o, lvl));
        const share = dmg > 0 ? cold / dmg : 0; // can pass 1: increased freeze duration counts the cold for more (20 Nov 2026)

        let bars = share > 0 ? Math.max(0, Math.floor((Math.abs(grow - 1) < 1e-9 ? share * 100 / barPct : Math.log(1 + share * 100 * (grow - 1) / barPct) / Math.log(grow)) + 1e-9)) : 0; // grow 1 (build 90): equal bars


        const decay = META.FreezeMeterDecaySeconds > 0 ? META.FreezeMeterDecaySeconds : 6;
        let coldHits = res.freeze.coldHitsPerSec || 0; for (const h of helpers) if (h.on) coldHits += h.coldHitsPerSec || 0;
        const decayed = bars > 0 && coldHits > 0 && 1 / coldHits > decay;
        if (decayed) { bars = 0; res.notes.push('Freeze bar: your cold hits land about every ' + (1 / coldHits).toFixed(1) + ' s, and the Guardian\'s bar empties after ' + decay + ' s without one, so it never fills (no Brittle).'); }
        const fightSec = dmg > 0 ? life / dmg : 0;

        const pause = frozenPause(GD);
        if (pause > 0 && bars > 0 && cold > 0 && fightSec > 0) { let n = 0; for (let t = 0, size = barPct / 100 * life; n < 60; n++, size *= grow) { t += size / cold + (n > 0 ? pause : 0); if (t > fightSec * (1 + 1e-9)) break; } bars = n; }





        let covered = 0;
        if (bars > 0 && cold > 0 && fightSec > 0) for (let t = 0, end = 0, size = barPct / 100 * life, i = 0; i < bars; i++, size *= grow) {
          t += size / cold + (i > 0 ? pause : 0);
          const a = Math.max(t, end), b = Math.min(t + win, fightSec);
          if (b > a) { covered += b - a; end = b; }
        }
        const uptime = fightSec > 0 ? Math.min(1, covered / fightSec) : 0;
        const bAdd = brittlePct / 100 * uptime, kB = 1 + bAdd / shockF; // adds to shock + chill (hits only)
        shockF += bAdd;
        const k = 1 + more / 100 * uptime;
        Object.assign(res.freeze, { frostbreak: hasFrostbreak, helpers, bars, uptime, fightSec, life, share, firstFillSec: cold > 0 ? barPct / 100 * life / cold : 0, more: (k - 1) * 100, brittleTaken: bAdd * 100 });






        const helpersOn = helpers.filter(h => h.on && h.dps > 0);
        if (helpersOn.length && life > 0 && dmg > 0) {
          const extra = Math.max(0, hitDpsVs - Math.min(ail.crackIn || 0, byType.Cold || 0)) * ((1 + more / 100) * (1 + brittlePct / 100 / (shockF - bAdd)) - 1); // the Crack takes neither (see kAll below)
          const wins = [];
          if (bars > 0 && cold > 0) for (let t = 0, size = barPct / 100 * life, i = 0; i < 60; i++, size *= grow) { t += size / cold + (i > 0 ? pause : 0); if (t >= fightSec) break; wins.push([t, t + win]); }
          let t = 0, left = life;
          for (const [a0, b0] of wins) {
            const a = Math.max(a0, t); if (b0 <= a) continue;
            if (dmg * (a - t) >= left) break;
            left -= dmg * (a - t); t = a;
            const r = dmg + extra;
            if (r * (b0 - t) >= left) { t += left / r; left = 0; break; }
            left -= r * (b0 - t); t = b0;
          }
          if (left > 0) t += left / dmg;
          res.fight = { dps: life / t, killSec: t, plainSec: fightSec, life, skills: [sk.Name].concat(helpersOn.map(h => h.name)), helperDps: helpersOn.reduce((s, h) => s + h.dps, 0) };
        }
        const kAll = k * kB;


        const crackIn = Math.min(ail.crackIn || 0, byType.Cold || 0), crackOut = crackIn * (kAll - 1);
        if (kAll !== 1) { for (const d of Object.keys(byType)) byType[d] *= kAll; hitDpsVs *= kAll; if (crackOut) { byType.Cold -= crackOut; hitDpsVs -= crackOut; } res.hitDps = hitDpsVs; }
        if (bAdd > 0) res.notes.push('Brittle: the Guardian is Brittle ' + Math.round(uptime * 100) + '% of the fight (' + bars + ' freeze bar' + (bars === 1 ? '' : 's') + ' in about ' + Math.round(fightSec) + ' s, ' + win + ' s from each fill), ' + (res.freeze.buildUp > 1 ? 'your increased freeze duration fills the bar x' + res.freeze.buildUp.toFixed(2) + ' faster, game log 20 Nov 2026; ' : '') + 'taking ' + brittlePct + '% more then, added to shock and chill (hits only: poison, ignite and bleed ticks do not take it) = +' + (bAdd * 100).toFixed(1) + '% on average. Developer stacking table + game tooltip 20 Nov 2026; not seen in a game sheet yet.');
        const who = helpers.filter(h => h.on).map(h => h.name);
        if (hasFrostbreak) res.notes.push(cold > 0
          ? 'Frostbreak: ' + Math.round(Math.min(1, share) * 100) + '% of the damage on the Guardian is cold that fills its freeze bar' + (who.length ? ' (this skill with ' + who.join(', ') + ', taken as kept up; untick them under Vows, Heralds & charges)' : '') +
            '. The first bar (' + barPct + '% of its ~' + Math.round(life).toLocaleString('en-US') + ' life) fills after about ' + Math.round(barPct / 100 * life / cold) + ' s, each next one is ' + grow + ' times bigger: ' +
            bars + ' bar' + (bars === 1 ? '' : 's') + ' in a fight of about ' + Math.round(fightSec) + ' s, Brittle for ' + win + ' s from each fill = ' + Math.round(uptime * 100) + '% of the fight -> hits ' + ((k - 1) * 100).toFixed(1) + '% more on average (' + more + '% while it is Brittle). Game log 19 Nov 2026.' +
            (bars ? '' : ' Under ' + barPct + '% cold, the bar never fills before the Guardian dies.')
          : 'Frostbreak: nothing on your bar deals cold hit damage, so the Guardian\'s freeze bar never fills and the ' + more + '% more never counts.');
      }
    }
    const noHero = modsOf(mods, 'Keystone').find(m => m.stat === 'Keystone' && m.mode === 'Flag' && (m.tags || []).includes('NoHeroDamage'));
    if (noHero && !res.totem && !res.conduit && !(shape === 'trap_support' && !totemAttack && sk.Delivery !== 'Brand')) {
      use(noHero, 'no damage yourself');
      for (const d of Object.keys(byType)) byType[d] = 0;
      hitDpsVs = 0; poisonDps = 0; igniteDps = 0; bleedDps = 0; if (res.entropy) res.entropy.dps = 0;
      res.hitDps = 0; res.poisonDps = 0; res.igniteDps = 0; res.bleedDps = 0;
      res.noHeroDamage = true;
      res.notes.push(noHero.src.replace(/^Passive · /, '') + ': you deal no damage with skills you use yourself, so this skill does 0 to the enemy (totems, minions and Conduit casts still deal theirs).');
    }

    res.entropyDps = res.entropy ? res.entropy.dps : 0;
    res.totalDps = hitDpsVs + poisonDps + igniteDps + bleedDps + res.entropyDps;




    res.mana = null;




    const bloodMagic = isBloodMagic(mods);
    if (bloodMagic) {
      const lifeMax = heroMaxLife(GD, ch, mods, attr);
      res.lifeReserve = Object.assign({ max: lifeMax }, heroReservation(GD, ch, mods, o, lifeMax, use, o._barProbe ? null : res.notes));
    }






    const linkedLife = modsOf(mods, 'BloodMagic').some(m => m.stat === 'BloodMagic');
    const skipMana = bloodMagic || linkedLife ? 'paid with life (Blood Magic)' : !sk.ManaCost ? 'no mana cost' : res.conduit ? 'cast by the channel' : res.totem || shape === 'totem_support' || shape === 'trap_support' ? 'paid when placed' : sk.Channel ? 'a channel' : res.orbitRing ? 'a toggle' : lc(sk.Id || '') === 'pyre_of_faith' ? 'a toggle (burns life)' : '';
    if (!skipMana) {
      const flat = st => pickMods(mods, st, 'Flat').reduce((a, m) => a + m.v, 0), inc = st => pickMods(mods, st, 'Inc').reduce((a, m) => a + m.v, 0);
      const max = heroMaxMana(H, ch, mods, attr);




      const regenInc = Math.max(0, 1 + inc('ManaRegen') / 100), regenPool = max * (H.ManaRegenPct || 1.8) / 100;
      const regen = ruleNum(GD, 'r82.SKILLSWEEP.bRegenFlat', 0) ? (regenPool + flat('ManaRegen')) * regenInc : regenPool * regenInc + flat('ManaRegen');
      const pips = (H.AttrPipAt || [100, 200, 300]).filter(t => (attr.Int || 0) >= t).length;
      const refund = pips ? ((H.ClarityRefundPct || [])[pips - 1] || 0) : 0;
      let mult = 1;



      for (const sp of res.supports) if (sp.ok && !sp.hostOnly && !sp.granted && !(o.off && o.off.has(sp.key))) { const sd = GD.supports[lc(sp.id)]; if (sd && sd.ManaMultiplier) mult *= temperCost(sd, sp.temper || 0); } // sp.temper: Support Tempering eases the cost multiplier (see TEMPER)
      let costInc = 0; for (const m of pickMods(mods, 'ManaCost', 'Inc')) if (applies(ctx, m)) costInc += m.v;




      const cut = (G.ManaCostAtGemLevel || [])[(res.gem ? res.gem.own : L) - 1] || 1;





      const econ = is073(GD) && (GD.rules || {})['r98.META.bEcon74'] !== false && String(((GD.rules || {})['r98.META.bEcon74'] || {}).value || '').toLowerCase() !== 'false';
      const offClassCost = econ && sk.HomeClasses && ch.classId && !sk.HomeClasses.some(c => lc(c) === lc(ch.classId)) ? ruleNum(GD, 'r98.META.fOffClassMana74', 1.5) : 1;
      const cost = sk.ManaCost * cut * mult * offClassCost * Math.max(0, 1 + costInc / 100) * (res.coc ? 0.5 : 1) * (1 - refund / 100);







      const perCast = ((res.gem && (res.gem.own || 0) + (res.gem.bonus || 0)) || L) >= 20 ? 3 : 2;
      const castRate = res.brand && res.brand.castsPerSec ? (res.brand.duration > 0 ? Math.min(res.brand.castsPerSec, Math.ceil((res.brand.cap || 1) / perCast) / res.brand.duration) : res.brand.castsPerSec) : res.speed.usesPerSec;
      const spend = cost * castRate;
      let onHit = 0; for (const m of pickMods(mods, 'ManaOnHit', 'Flat')) if (applies(ctx, m)) onHit += m.v;
      let leech = 0; for (const m of pickMods(mods, 'ManaLeech', 'Flat')) if (applies(ctx, m)) leech += m.v;
      const leechCap = econ ? ruleNum(GD, 'r98.META.fManaLeechRate98', 8) : (H.LeechRatePct || 20);
      const leechGain = Math.min(leech / 100 * hitDpsVs, max * leechCap / 100);
      const gain = regen + onHit * hitsPerSec + leechGain;
      const R = heroReservation(GD, ch, mods, o, max, use, o._barProbe ? null : res.notes);
      const { reserved, toggleHeld, woeHeld, minionHeld } = R;
      const pool = Math.max(0, max - reserved), deficit = spend - gain;
      const lasts = deficit > 0 ? pool / deficit : Infinity;
      res.mana = { max, reserved, toggleHeld, woeHeld, minionHeld, offClassCost, leechCap, pool, regen, cost, listed: refund < 100 ? cost / (1 - refund / 100) : cost, mult, costInc, cut, refund, spend, onHit: onHit * hitsPerSec, leech: leechGain, gain, sustained: deficit <= 0, lasts, ok: lasts >= 60 };
    } else res.mana = { skip: skipMana };



    { const fortUsed = [...res.used.keys()].some(m => m.key === 'fortify'); for (const m of mods) if (m.stat === 'FortifyDamage') { if (fortUsed) use(m, 'Fortified: more a stack'); else idle.add(m); } }

    res.notModelled = [];
    for (const m of mods) {
      if (res.used.has(m) || m.local || idle.has(m)) continue;


      if (m.stat === 'Trigger') {
        const t = trigParse(m);

        if ((m.tags || []).some(x => /^Minion=/i.test(x))) continue;

        if (t.when === 'Kill') continue;
        if (condsOk(ctx, t.conds) && t.types.every(d => ctx.tags.has(lc(d)))) res.notModelled.push(m);
        continue;
      }
      if (NON_DAMAGE.has(m.stat) || HANDLED.has(m.stat) || ONE_ENEMY.has(m.stat)) continue;
      if (/^Minion/.test(m.stat) && !ctx.tags.has('minion')) continue;
      if (/^Totem/.test(m.stat) && !res.totem && !ctx.tags.has('totem')) continue; // totem count and speed: counted on totems
      if (m.stat === 'IgniteStacks' && !ail.ignite) continue; // counted where the skill ignites
      const { conds } = splitTags(m.tags);
      if (!condsOk(ctx, conds)) continue;
      res.notModelled.push(m);
    }
    if (offBase && offBase.DamageMin && isAttack && !(weapon && weapon.dual) && !ctx.gear.has('bothhands')) res.notes.push('Off-hand weapon found: this sheet uses the main hand only.');





    const postRamp = !!ruleNum(GD, 'r113.META.bPostRamp247', 0), panelPass = !o._panelPass && !o.vsOnly;
    if (res.coc && panelPass) {
      const p = calcSkill(GD, ch, skillId, Object.assign({}, o, { coc: false, _col: col, _panelPass: true, barShock: false, convergence: postRamp ? o.convergence : false, _convPanel: postRamp, _noSparkPool: true }));
      if (p && isFinite(p.panelDps)) {
        res.cocPanel = { triggered: res.panelDps, hitAvg: res.hitAvg, sheetHitDps: res.sheetHitDps, cycle: p.speed ? Math.max(p.speed.useTime > 0 && isFinite(p.speed.useTime) ? p.speed.useTime : 0, p.speed.cooldown > 0 && isFinite(p.speed.cooldown) ? p.speed.cooldown : 0) : 0 }; res.panelDps = p.panelDps; if (p.panelPoisonStacks != null) res.panelPoisonStacks = p.panelPoisonStacks;




        for (const k of ['hit', 'hitAvg', 'hitAvgCrit', 'scaleInfo', 'convertedParts', 'convTrace', 'baseParts', 'sheetHitDps']) if (p[k] !== undefined) res[k] = p[k];
      }
    }




    else if (res.convergence && panelPass && o.convergence !== false && !postRamp) {
      const p = calcSkill(GD, ch, skillId, Object.assign({}, o, { _col: col, _panelPass: true, convergence: false }));
      if (p && isFinite(p.panelDps)) { res.panelDps = p.panelDps; if (p.panelPoisonStacks != null) res.panelPoisonStacks = p.panelPoisonStacks; }
    }


    else if (res.brand && res.brand.pool && panelPass) {
      const p = calcSkill(GD, ch, skillId, Object.assign({}, o, { _col: col, _panelPass: true, _noSparkPool: true, _convPanel: postRamp }));
      if (p && isFinite(p.panelDps)) { res.panelDps = p.panelDps; res.sheetHitDps = p.sheetHitDps; if (p.panelPoisonStacks != null) res.panelPoisonStacks = p.panelPoisonStacks; res.brand.panelSparks = p.brand ? p.brand.sparks : null; }
    }


    if (postRamp && panelPass && !res.coc && !(res.brand && res.brand.pool) && !res.convergence && res.brand && o.convergence !== false && !['rare', 'boss'].includes(o.enemyRarity || 'rare')) {
      const p = calcSkill(GD, ch, skillId, Object.assign({}, o, { _col: col, _panelPass: true, _convPanel: true, barShock: false }));
      if (p && (p.convergence || p.convSheetK > 1) && isFinite(p.panelDps)) { res.panelDps = p.panelDps; res.sheetHitDps = p.sheetHitDps; if (p.panelPoisonStacks != null) res.panelPoisonStacks = p.panelPoisonStacks; }
    }


    if (sk.Minion && sk.Minion.MonsterId && !isSummon(sk) && !o.armyProbe && !o._risen && res.baseParts) {
      const r2 = { skillId, notes: [], used: new Map(), gem: res.gem };
      minionSheet(GD, ch, sk, r2, mods, () => {}, attr, L, Object.assign({}, o, { minionSpec: res.baseParts, _risen: true }));
      res.risen = { dps: r2.totalDps, hit: r2.hitAvg, alive: r2.minion.alive, pace: r2.minion.pace, more: r2.minion.more, inc: r2.minion.inc };
      res.ownPanelDps = res.panelDps;



      const risenOwn = apiBuildAtLeast(GD, 91, '2026-11-25T20');
      res.panelDps = r2.totalDps + (risenOwn ? res.ownPanelDps : 0);
      res.notes = res.notes.filter(n => !/they are not counted here/.test(n));
      res.notes.push(sk.Name + ': the game\'s skill panel shows ' + (risenOwn ? 'your own hits (' + Math.round(res.ownPanelDps) + ' DPS) plus ' : '') + 'its risen minions' + (risenOwn ? '' : ' only') + ': ' + r2.minion.alive + ' standing, hit ' + Math.round(r2.hitAvg) + ', every ' + r2.minion.pace.toFixed(3) + ' s = ' + Math.round(r2.totalDps) + ' DPS' + (risenOwn ? '' : ' (the panel number). The lance\'s own hits (' + Math.round(res.ownPanelDps) + ' DPS) are not in it') + '. The minions are not added into the vs-enemy numbers.');
    }






    {
      const pat = [...res.used.keys()].find(m => m.key === 'dragon:Patience112' && m.stat === 'Damage' && m.mode === 'More');
      const f = pat ? 1 + pat.v / 100 : 1;
      if (f > 1 && res.hit) {
        for (const t of Object.keys(res.hit)) for (const k of ['min', 'max', 'avg']) if (isFinite(res.hit[t][k])) res.hit[t][k] /= f;
        if (isFinite(res.hitAvg)) res.hitAvg /= f;
        if (isFinite(res.hitAvgCrit)) res.hitAvgCrit /= f;
        for (const s of Object.values(res.scaleInfo || {})) if (s && isFinite(s.scaledAvg)) s.scaledAvg /= f;
      }
    }





    if (res.echoAuto && !o._noEchoAuto && !o._barProbe && res.hit) {
      const p = echoSheet || calcSkill(GD, ch, skillId, Object.assign({}, o, { _noEchoAuto: true, barShock: false }));
      if (p && p.hit && isFinite(p.panelDps)) {
        res.echoFight = { hitAvg: res.hitAvg, sheetHitDps: res.sheetHitDps, panelDps: res.panelDps };
        for (const k of ['hit', 'hitAvg', 'hitAvgCrit', 'scaleInfo', 'convertedParts', 'convTrace', 'baseParts', 'sheetHitDps', 'panelDps', 'panelPool', 'panelPoisonStacks'].concat(res.stillSheetOut ? ['panelHitPart', 'panelBleedPart'] : [])) if (p[k] !== undefined) res[k] = p[k];
      }
    }




    const fightStates = [];
    const ascTip14s = apiBuildAtLeast(GD, 115, '2026-12-15T15') && bSwitch(GD, 'd14.BURNTRUST.bAscTip14', true); // Patch 115: on the sheet (AscTip14, see Mark of the Siege)
    if (!ascTip14s && [...res.used.keys()].some(m => m.key === 'dragon:ArcaneOverflow')) fightStates.push(dragonFlagName(GD, 'Asc71_ArcaneOverflow'));
    if (res.statueRep) fightStates.push('the statue\'s repeated slams');
    if (res.windsLines) fightStates.push('Four Winds\' hanging paths (' + res.windsLines.lines + ' at ' + Math.round(res.windsLines.share * 100) + '% each)');
    if ([...res.used.keys()].some(m => m.key === 'channelramp')) fightStates.push('Channel ramp (on the sheet in the hits a second, not the hit)');
    if ([...res.used.keys()].some(m => m.key === 'dragon:Hurricane')) fightStates.push(dragonFlagName(GD, 'Asc71_Hurricane', 'Eye of the Hurricane'));
    if (!ascTip14s && [...res.used.keys()].some(m => m.key === 'dragon:SigilSurge')) fightStates.push(dragonFlagName(GD, 'Asc71_SigilSurge', 'Sigil Surge'));
    if (ascTip14s && res.surgeSheet && !o._sheetPass) fightStates.push(dragonFlagName(GD, 'Asc71_SigilSurge', 'Sigil Surge') + ' at its whole size (the sheet counts half, on the DPS line)');
    if (res.sentSelf && !o._sheetPass && mods.some(m => (m.tags || []).includes('WhileSentencing') && m.mode !== 'Flag' && res.used.has(m))) fightStates.push('lines that count while your Sentenced enemy lives');
    if ([...res.used.keys()].some(m => m.key === 'charge:fury' && /Gather Fury|Defiant Roar|kept up/.test(m.src || ''))) fightStates.push('Fury you build in a fight');
    if ([...res.used.keys()].some(m => m.stat === 'ElementCadence' && /counting/.test(String(res.used.get(m) || '')))) fightStates.push(((GD.nodes || {}).r113_persona_mage_cadence || {}).Name || 'Elemental Cadence');
    if ([...res.used.keys()].some(m => m.stat === 'ItemOath114')) fightStates.push('your item Oath');
    if ([...res.used.keys()].some(m => m.key === 'buff:crydamage')) fightStates.push('the war cry damage buff');




    if ([...res.used.keys()].some(m => m.stat === 'RuthlessBlow')) fightStates.push('Ruthless blows (every third blow, averaged)');
    if (res.sparkHost) fightStates.push('several Spark skills on one enemy (each strike x' + res.sparkHost.share.toFixed(2) + ')');
    if (res.oathkin && !res.oathkin.sheet) fightStates.push('the Oathkin\'s shots (' + res.oathkin.pace + '% more uses)');
    if (res.homeward && res.homeward.own && res.homeward.pierce) fightStates.push('the blades\' way back (' + Math.round(res.homeward.share * 100) + '% of the hit again)');
    if (res.totemSkyFight) fightStates.push('the Spell Totem\'s Skyfall second fall (the hover leaves it out; it falls in a fight)');
    if (res.totemFloor) fightStates.push('the ' + res.totemFloor.fight + ' s cast floor of the totems');
    if (res.totemAscFight) fightStates.push('Arrow Totem arrows: no ' + dragonFlagName(GD, 'Asc71_HuntersMark', "Hunter's Mark") + ' (the arrows neither lay nor take it)');
    if (!ascTip14s && [...res.used.keys()].some(m => m.key === 'dragon:HuntersMark')) fightStates.push(dragonFlagName(GD, 'Asc71_HuntersMark', "Hunter's Mark") + ' (more damage to the marked enemy)');
    if ([...res.used.keys()].some(m => m.key === 'dragon:Shaper112' && m.stat === 'Damage')) fightStates.push(dragonFlagName(GD, 'Asc71_Shaper112', 'Shaper of Flames') + ' (more damage to Ignited enemies)');





    if (!o.vsOnly && !o._sheetPass && !o._barProbe && !res.echoFight && res.hit && (fightStates.length || (res.homeward && !res.homeward.pierce))) {
      const p = calcSkill(GD, ch, skillId, Object.assign({}, o, { _sheetPass: true, _noEchoAuto: true, barShock: false, _noSparkPool: true }));
      if (p && p.hit && isFinite(p.panelDps)) {
        res.unwrittenFight = { hitAvg: res.hitAvg, sheetHitDps: res.sheetHitDps, panelDps: res.panelDps };


        for (const k of ['hit', 'hitAvg', 'hitAvgCrit', 'scaleInfo', 'convertedParts', 'convTrace', 'baseParts', 'sheetHitDps', 'panelDps', 'panelPool', 'panelPoisonStacks'].concat(['panelHitPart', 'panelBleedPart'])) if (p[k] !== undefined) res[k] = p[k];
      }
    }
    if (fightStates.length && !o._sheetPass) res.notes.push('Counted in the vs-enemy DPS only: ' + fightStates.join(', ') + '. The hit, its breakdown and the panel DPS are the character sheet\'s, which leaves them out (Copy stats, 29 Nov 2026).');




    if (!o.vsOnly && !o._barProbe && res.stormUp && res.hit) {
      const p = calcSkill(GD, ch, skillId, Object.assign({}, o, { hammerstorm: false, barShock: false }));
      if (p && p.hit && isFinite(p.panelDps)) {
        res.stormFight = { hitAvg: res.hitAvg, sheetHitDps: res.sheetHitDps, panelDps: res.panelDps };
        for (const k of ['hit', 'hitAvg', 'hitAvgCrit', 'scaleInfo', 'convertedParts', 'convTrace', 'baseParts', 'sheetHitDps', 'panelDps', 'panelPool', 'panelPoisonStacks', 'panelHitPart']) if (p[k] !== undefined) res[k] = p[k];
        res.notes.push('Hammerstorm is counted in the vs-enemy DPS only; the hit, its breakdown and the panel DPS are the character sheet\'s, which leaves it out (hover and Copy stats, 21 Dec 2026).');
      }
    }
    if (!o.vsOnly && !o.moving && !o._noStill && !o._barProbe && res.hit && (res.stillSheetOut || res.current || mods.some(m => (m.tags || []).includes('StandingStill') && m.mode !== 'Flag' && res.used.has(m)))) {
      const p = calcSkill(GD, ch, skillId, Object.assign({}, o, { _noStill: true, barShock: false }));
      if (p && p.hit && isFinite(p.panelDps)) {
        res.stillFight = { hitAvg: res.hitAvg, sheetHitDps: res.sheetHitDps, panelDps: res.panelDps };
        for (const k of ['hit', 'hitAvg', 'hitAvgCrit', 'scaleInfo', 'convertedParts', 'convTrace', 'baseParts', 'sheetHitDps', 'panelDps', 'panelPool', 'panelPoisonStacks'].concat(res.stillSheetOut ? ['panelHitPart', 'panelBleedPart'] : [])) if (p[k] !== undefined) res[k] = p[k];
        if (res.stillSheetOut || mods.some(m => (m.tags || []).includes('StandingStill') && m.mode !== 'Flag' && res.used.has(m))) res.notes.push('Standing still lines are counted in the vs-enemy DPS only (you fight standing); the hit, its breakdown and the panel DPS are the character sheet\'s, which leaves them out (Copy stats, 27 Nov 2026).');
      }
    }
    if (!o.vsOnly && !o._noFort && !o._barProbe && !(o.off && o.off.has('fortify')) && (res.sources || []).some(s => s.key === 'fortify') && res.hit) {



      const p = calcSkill(GD, ch, skillId, Object.assign({}, o, { _noFort: true, barShock: false, off: new Set([...(o.off || []), 'fortify']) }));
      if (p && p.hit && isFinite(p.panelDps)) {
        res.fortified = { hitAvg: res.hitAvg, sheetHitDps: res.sheetHitDps, panelDps: res.panelDps };

        const pf = apiBuildAtLeast(GD, 96, '2026-11-28') && p.hitDps > 0 ? calcSkill(GD, ch, skillId, Object.assign({}, o, { _noFort: true, barShock: false })) : null;
        let fortHit = pf && pf.hitDps > 0 ? pf.hitDps / p.hitDps : 1;



        if (pf && fortHit > 1 && apiBuildAtLeast(GD, 104, '2026-12-05T21')) {
          const TYPES = new Set(['Physical', 'Fire', 'Cold', 'Lightning', 'Poison']), st = new Set((GD.skills[skillId] || {}).Tags || []);
          const own = new Set(['item', 'passives', 'oaths', 'dragon']);
          let pool = 0, finc = 0;
          for (const m of p.used.keys()) {
            if (m.stat !== 'Damage' || m.mode !== 'Inc' || m.sbCopy || !own.has(String(m.key || '').replace(/:.*/, ''))) continue;
            const tg = m.tags || [], ty = tg.filter(t => TYPES.has(t));
            if (tg.every(t => TYPES.has(t) || st.has(t)) && (!ty.length || ty.some(t => st.has(t)))) pool += m.v;
          }
          for (const m of pf.used.keys()) if (m.stat === 'Damage' && m.mode === 'Inc' && m.key === 'fortify') finc += m.v;
          const fe = (pf.engine || []).find(e => /^Fortified x/.test(e.src || ''));
          const fm = fe ? fe.v : [...pf.used.keys()].filter(m => m.stat === 'Damage' && m.mode === 'More' && m.key === 'fortify').reduce((a, m) => a + m.v, 0);
          if (finc > 0) { fortHit = (1 + finc / (100 + pool)) * (1 + fm / 100); res.tipFortPool = pool; }
        } else if (pf && fortHit > 1) {
          const fe = (pf.engine || []).find(e => /^Fortified x/.test(e.src || ''));
          if (fe && fe.v > 0) { const e1 = (pf.engine || []).reduce((a, e) => a + e.v, 0); fortHit *= (1 + fe.v / 100) * (1 + (e1 - fe.v) / 100) / (1 + e1 / 100); }
        }
        for (const k of ['hit', 'hitAvg', 'hitAvgCrit', 'scaleInfo', 'convertedParts', 'convTrace', 'baseParts', 'sheetHitDps', 'panelDps', 'panelHitPart', 'panelBleedPart']) if (p[k] !== undefined) res[k] = p[k];






        if (fortHit > 1.0001 && isFinite(res.panelDps)) {
          res.tipFort = fortHit; // tipDps / tipHitDps are set after the Cast on Crit add below
        }
        res.notes.push('Fortified is counted in the vs-enemy DPS only (full stacks in a fight); the hit, its breakdown and the panel DPS are the character sheet\'s, out of combat (no stacks).');
      }
    }




    if (CALC_DEPTH === 1 && !o.vsOnly && !o._noTrigPanel && !o._barProbe && !o.armyProbe && apiBuildAtLeast(GD, 103, '2026-12-05T12') && res.crit && res.crit.chance > 0 && isFinite(res.panelDps)
      && sk.Delivery !== 'Aura' && !sk.Totem && shape !== 'totem_support' && sk.Delivery !== 'Ground' // the Ground TAG does not stop it: Cindertide (Spray, tags Channelling, Wave, Ground) reads "Triggered: Rime Orb +46,441,300 DPS" on the owner's Magetest hover, 16 Dec 2026, build 117 = Stormflock's +33,985,756 x 1.3665, the formula below at a hit gap of 0.100 s (its tick at the cap) and 57.5% crit
      && !res.supports.some(s => s.ok && lc(s.id) === 'cast_on_crit') && res.speed && res.speed.useTime > 0 && isFinite(res.speed.useTime)) {
      const isCocSup = x => lc(String(x).replace('@granted', '')) === 'cast_on_crit';
      const bar = new Set(((ch.hotbar || []).filter(Boolean).length ? ch.hotbar.filter(Boolean) : ch.sockets.map(s => s.skill).filter(Boolean)).map(lc));




      const cocAll = [...new Set(ch.sockets.filter(s => s.skill && (s.supports || []).some(isCocSup) && !(s.conduit && lc(s.conduit) !== lc(s.skill))).map(s => lc(s.skill)))].filter(id => GD.skills[id]);




      const barOnly118 = swOn(GD, 'bTrigBarSheet118', () => apiBuildAtLeast(GD, 118, '2026-12-17T00')) && swOn(GD, 'bOnBar', () => true);
      const all110 = apiBuildAtLeast(GD, 110, '2026-12-09') && !barOnly118, users = all110 ? cocAll : cocAll.filter(id => bar.has(id) || (barOnly118 && GD.skills[id].Delivery === 'Aura')), split = all110 ? cocAll.length : users.length;
      if (users.length && !users.includes(lc(skillId))) {
        const cs = GD.supports.cast_on_crit || {};
        const trigCd = ((cs.Mods || []).find(m => m.Stat === 'TrigCooldown') || {}).Value || 0.15;
        const clock = Math.max(...users.map(id => ((GD.skills[id].Tags || []).includes('Attack') ? Math.max(cocAtkGap(GD), trigCd) : Math.max(trigCd, 0.3))));



        const gap = sk.Delivery === 'Orb' && apiBuildAtLeast(GD, 117, '2026-12-16T19') ? 1 : Math.max(res.speed.useTime, res.speed.cooldown > 0 ? res.speed.cooldown : 0) / (1 + ((res.hits && res.hits.repeats) || 0)); // the cycle: Iaido Thrust's is its cooldown (Copy stats cycle_s 0.460856 = cooldown_s)
        const c = Math.min(100, res.crit.chance);
        const each = 1 / ((100 / c - 0.5) * gap + clock) / split;
        const rows = [];
        for (const id of users) {
          let t = null;




          try { t = calcSkill(GD, ch, id, Object.assign({}, o, { _noTrigPanel: true, barShock: false, coc: undefined, cocSource: undefined, supportsOverride: undefined })); } catch (e) { t = null; }
          if (!t || !isFinite(t.panelDps) || !(t.panelDps > 0)) continue;


          const cyc = GD.skills[id].Orbit ? 1 : GD.skills[id].Delivery === 'Brand' && +GD.skills[id].Cooldown > 0 ? +GD.skills[id].Cooldown : t.cocPanel && t.cocPanel.cycle > 0 ? t.cocPanel.cycle : Math.max(t.speed && t.speed.useTime > 0 && isFinite(t.speed.useTime) ? t.speed.useTime : 1, t.speed && t.speed.cooldown > 0 && isFinite(t.speed.cooldown) ? t.speed.cooldown : 0);
          rows.push({ id, name: GD.skills[id].Name || id, dps: each * t.panelDps * cyc }); // the triggered skill's Copy stats figure (its hover's Fortify is not added)
        }
        const add = rows.reduce((s, r) => s + r.dps, 0);
        if (add > 0) {
          res.trigPanel = { each, gap, clock, users: split, rows, add, own: res.panelDps };
          res.panelDps += add;
          res.notes.push('Panel DPS adds your Cast on Crit skills this skill\'s crits cast, as the game\'s panel does: ' + each.toFixed(2) + ' casts a second each (' + c.toFixed(1) + '% crit, a hit every ' + gap.toFixed(2) + ' s, clock ' + clock + ' s, shared by your ' + split + ' Cast on Crit skill' + (split > 1 ? 's' : '') + ') = ' + rows.map(r => r.name + ' +' + Math.round(r.dps)).join(', ') + '. The vs-enemy DPS counts those skills on their own cards instead.');
        }
      }
    }




    if (!o.vsOnly && !o._barProbe && apiBuildAtLeast(GD, 104, '2026-12-05T21') && ascFlag('Asc71_TempestEdge') && ctx.tags.has('melee') && res.hits && res.hits.hitsPerUse > 0 && isFinite(res.panelDps)) {
      const te = ((GD.dragon || {}).rules || {}).TempestEdge || {};
      const perSec = res.hits.hitsPerSec / res.hits.hitsPerUse * (1 + (res.hits.repeats || 0));
      const more = Math.min(te.Cap ?? 25, (te.PerHit ?? 3) * perSec);
      if (more > 0) res.tipTempest = 1 + more / 100;
    }
    { const tipK = (res.tipFort > 1 ? res.tipFort : 1) * (res.tipTempest || 1);
      if (tipK > 1 && isFinite(res.panelDps)) { res.tipHitDps = res.sheetHitDps * tipK; res.tipDps = res.panelDps + (res.panelHitPart || 0) * (tipK - 1);



        if (res.tipFort > 1 && res.panelBleedPart > 0 && apiBuildAtLeast(GD, 110, '2026-12-09')) res.tipDps += res.panelBleedPart * (res.tipFort - 1); } }



    const kindle = o._kindle === undefined && !o.armyProbe && res.supports.find(s => s.ok && !s.hostOnly && lc(s.id) === 'kindling_support' && !(o.off && o.off.has(s.key)));
    if (kindle && isFinite(res.totalDps) && res.totalDps > 0) {
      if ((o.enemyRarity || 'rare') !== 'boss') res.notes.push('Kindling: stacks come from kills; counted against Guardians only (its text: every 4% of a Guardian\'s life counts as a kill). Not counted against this enemy.');
      else {
        const rl = Math.min(KINDLE_RL_CAP, guardianRL(GD, o, o.enemyLevel || ch.level));
        const per = KINDLE_LIFE_PCT / 100 * guardianLifeAt(GD, rl);
        const hitsOnly = +GD.apiBuild >= 97;
        const takes = x => hitsOnly && isFinite(x.hitDps) ? x.hitDps : x.totalDps;
        const stacksFor = dps => Math.min(KINDLE_MAX, dps / per * KINDLE_SECONDS);
        let stacks = stacksFor(takes(res)), r = null;
        for (let i = 0; i < 8; i++) {
          r = calcSkill(GD, ch, skillId, Object.assign({}, o, { _kindle: stacks }));
          const next = stacksFor(takes(r));
          if (Math.abs(next - stacks) < 0.05) { stacks = next; break; }
          stacks = next;
        }
        if (r && isFinite(r.totalDps)) {
          for (const k of ['hit', 'hitAvg', 'hitAvgCrit', 'scaleInfo', 'convertedParts', 'convTrace', 'baseParts', 'sheetHitDps', 'panelDps', 'fortified', 'panelHitPart', 'tipFort', 'tipTempest', 'tipDps', 'tipHitDps']) if (res[k] !== undefined) r[k] = res[k];
          r.kindling = { stacks, rl, lifePerKill: per, dpsWithout: res.totalDps };
          r.notes.push('Kindling: ' + stacks.toFixed(1) + ' of ' + KINDLE_MAX + ' stacks on this Guardian (every ' + Math.round(per).toLocaleString('en-US') + (hitsOnly ? ' hit damage' : ' damage') + ', 4% of its life at Rupture ' + rl + ', counts as a kill' + (hitsOnly ? '; its ailments do not count, launch log of build 97' : '') + '; each stack lasts ' + KINDLE_SECONDS + ' s): +' + (kindleStack(GD).dmg * stacks).toFixed(1) + '% increased spell damage and +' + (kindleStack(GD).speed * stacks).toFixed(1) + '% increased cast speed in the fight. From the support\'s text, not yet checked in game.');
          return r;
        }
      }
    }
    return res;
  }






  const MINION_PACE = 0.72, MINION_NEAR = 60;





  const PET_GROW = { summon_skeletons: { to: 21, steps: [1, 1, 3, 7] }, summon_skeletal_mage: { to: 12, steps: [1, 10] }, summon_zombie: { to: 23, steps: [1, 3] } };



  const PET_GROW_102 = Object.assign({}, PET_GROW, { summon_skeletal_mage: { to: 24, steps: [1, 10] }, summon_zombie: { to: 23, steps: [1, 3, 20] } });


  const PET_GROW_118 = Object.assign({}, PET_GROW_102, { summon_skeletons: { to: 21, steps: [1, 1, 3, 7, 20] }, summon_skeletal_mage: { to: 24, steps: [1, 10, 20] } });
  const HUB_ML_MAX = 84; // the top monster level ("ML 84" at Rupture 200 in the log): see hubLevel in minionSheet






  const PET_GROW_BOOST_102 = { summon_zombie: [2, 2] };




  const PET_GROW_SERVED = new WeakMap();
  const petGrowServed = GD => {
    const R = GD && GD.rules; if (!R) return null;
    if (PET_GROW_SERVED.has(R)) return PET_GROW_SERVED.get(R);
    let out = null;
    const v = R['r126.PETGROW.Grow'], on = R['r126.PETGROW.bOn'];
    if (Array.isArray(v) && String(on == null ? true : on).toLowerCase() !== 'false') {
      out = {};
      for (const line of v) {
        const [id, c, b] = String(line).split('|'), counts = String(c || '').split(',').map(Number).filter(x => x > 0);
        if (id && counts.length) out[lc(id)] = { to: counts.length, counts, boost: String(b || '').split(',').filter(Boolean).map(Number) };
      }
    }
    PET_GROW_SERVED.set(R, out); return out;
  };
  const MINION_PULSE_STEP = 0.21; // minion pulses from red items: see res.pulses in minionSheet (log 14 Nov 2026)


  const MINION_BODY = { skeleton_wizard: { blow: 0.794, clip: 1.13 }, skeleton_warrior: { blow: 0.593, clip: 1.1875 }, zombie: { blow: 0.605, clip: 1.415 }, fire_golem: { blow: 0.414, clip: 1 },




    holy_elemental: { blow: 0.4083, clip: 1.3333 }, fairy_winter: { blow: 0.4229, clip: 1.2083 }, fire_spider: { blow: 0.2325, clip: 1.0333 },
    robo_steam_warden: { blow: 0.4, clip: 1 } };
  const MINION_ANIM_RATE = 1.45, MINION_SWING_REST = 0.15, MINION_CLIP_SHARE = 0.5, MINION_CLIP_REST = 0.05, MINION_SHEET_REST = 0.06;


  const MINION_CLIPS = {
    fire_golem: { melee: [[1, 0.4, 1], [1, 0.425, 1]], slam: [1.3333, 0.4333, 1] },
    skeleton_warrior: { melee: [[1.2917, 0.775, 1], [0.9167, 0.4125, 1]] },
    skeleton_wizard: { melee: [[2.3, 0.9775, 1]], shot: [[1.1333, 0.7933, 1]] },
    zombie: { melee: [[1.5, 0.675, 1], [1.3333, 0.5333, 1]] },
    holy_elemental: { melee: [[1.3333, 0.4333, 1], [1.3333, 0.4, 1], [1.3333, 0.4, 1], [1.3333, 0.4, 1], [1.7333, 0.39, 1], [1.3333, 0.4, 0.8]] },
    fairy_winter: { shot: [[1.2083, 0.4229, 1]] },
    fire_spider: { melee: [[1.0333, 0.2325, 1], [1.0333, 0.2325, 1]] },
    robo_steam_warden: { melee: [[1, 0.4, 1], [1, 0.4, 1]] } };




  const summonGrowth = (GD, sk, own, bonus) => {
    const G = GD.scaling.Gem;
    if ((sk.Tags || []).includes('Attack')) return (isG117(GD, sk) || curveAnchor(GD, sk) ? g117At(sk, 'Attack', own) / g117At(sk, 'Attack', 1) : ownLaw(GD, sk, 'Attack', own)) * Math.pow(G.BonusLevelAttackMore || 1, bonus || 0);
    return spellLevelGrowth(G.DamageGrowth || 1.19, own, bonus || 0, minionFade(GD), flatBonus(GD));
  };

  function minionLevelFactor(GD, sk, zoneLevel, heroLevel, gemLevel, bonus) {
    const mi = sk && sk.Minion;
    if (!mi || !mi.LevelDamage) return 1;
    const SC = GD.scaling || {}, ML = (SC.Monster || {}).Life || {}, K = ML.K || 0.4577, P = ML.P || 0.55;
    const share = (SC.Meta || {}).PetCatchupHeroShare != null ? SC.Meta.PetCatchupHeroShare : 0.5;
    const zone = Math.max(1, zoneLevel || 1), hero = Math.max(1, heroLevel || zone);
    const pet = Math.max(1, Math.round(zone + (hero - zone) * share));
    const lifeMult = Math.exp(K * (Math.pow(pet, P) - 1)); // the MonsterLife curve at the pet's level over level 1
    const lvl = Math.max(1, gemLevel || 1), b = Math.min(bonus || 0, lvl - 1);



    const gemG = GD.scaling.Gem || {}, gearStep = apiBuildAtLeast(GD, 102, '2026-12-04T12') ? Math.log(gemG.BonusLevelGrowth || 1.04) / Math.log(gemG.DamageGrowth || 1.19) : 1;



    const gemGrow = on121(GD, 'd18.SQUISH121.bMinionGrow121') && (GD.rules || {})['d18.SQUISH121.bMinionGrow121'] === true ? summonGrowth(GD, sk, lvl - b, b) : Math.pow(1 + (sk.SpellGrowth != null ? sk.SpellGrowth : 0.12), lvl - 1 - b + b * gearStep);
    const gap = Math.max(1, lifeMult / gemGrow);
    return 1 + mi.LevelDamage * (gap - 1);
  }
  let famEchoBusy = 0; // a Familiar's sheet asks for the main skill's sheet, whose bar probes ask for the Familiar again: one level only
  function minionSheet(GD, ch, sk, res, mods, use, attr, L, o) {
    const H = GD.scaling.Hero, G = GD.scaling.Gem, mi = sk.Minion;
    const tags = new Set([...(sk.Tags || []), sk.Delivery].map(lc));





    if (apiBuildAtLeast(GD, 91, '2026-11-25T20') && !(o && o.off && o.off.has('dirge'))
      && (ch.hotbar || []).filter(Boolean).some(id => ((GD.skills[lc(id)] || {}).Tags || []).includes('Channelling'))) tags.add('whilechannelling');


    const fit = m => { const { types, conds } = splitTags(m.tags); return conds.every(c => tags.has(lc(c))) ? types : null; };




    const grantedToMinions = new Set();
    for (const m of mods) if (m.stat === 'GrantSupport') {
      const sid = (m.tags || []).find(t => GD.supports[lc(t)]);
      if (sid && (m.tags || []).some(t => lc(t) === 'minion') && (m.tags || []).every(t => lc(t) === lc(sid) || tags.has(lc(t)))) grantedToMinions.add(lc(sid));
    }
    const fromSupport = m => { const k = String(m.key || ''); return k.startsWith('support:') && (forMinions(GD.supports[k.slice(8)]) || grantedToMinions.has(lc(k.slice(8))) || minionEngine(GD, GD.supports[k.slice(8)], sk)); };
    const fromEngine = m => { const k = String(m.key || ''); return k.startsWith('support:') && minionEngine(GD, GD.supports[k.slice(8)], sk); };


    const growth = res.gem ? spellLevelGrowth(G.DamageGrowth || 1.19, res.gem.own, res.gem.bonus, minionFade(GD), flatBonus(GD)) :Math.pow(G.DamageGrowth || 1.19, L - 1);
    const d0 =DT.includes(sk.DamageType) ? sk.DamageType : 'Physical';
    const parts = {}; DT.forEach(d => parts[d] = [0, 0]);
    parts[d0] = [sk.SpellMin * growth, sk.SpellMax * growth];





    if (o.minionSpec) for (const d of DT) parts[d] = o.minionSpec[d] ? [o.minionSpec[d][0], o.minionSpec[d][1]] : [0, 0];


    const engAdded = [];
    if (!o.minionSpec) for (const m of mods) if (fromEngine(m) && m.stat === 'AddedDamage' && m.mode === 'Flat') {





      const full = apiBuildAtLeast(GD, 111, '2026-12-10T12') && minionEngShare(GD) > 0 ? 1 / (m.engK || minionEngShare(GD)) : 1; // engK: the share the line was taken at (Mantle of the Host: whole)
      const st = splitTags(m.tags), g = (st.gemScaled ? growth : 1) * full;
      for (const d of st.types) { parts[d][0] += m.v * g; parts[d][1] += m.v2 * g; }
      engAdded.push(m.src.replace(/^Support · /, '') + ' ' + (m.v * g).toFixed(1) + '-' + (m.v2 * g).toFixed(1) + ' ' + st.types.join('/'));
      use(m, 'minion');
    }
    if (engAdded.length) res.notes.push('Added to each minion hit: ' + engAdded.join(', ') + ' (' + (apiBuildAtLeast(GD, 111, '2026-12-10T12') ? 'the support\'s numbers' : 'half the support\'s numbers') + ', grown with the gem like the minions\' own damage; in-game tooltips, 11 Dec 2026). Its poisons and DoT multiplier are counted under Minion poison; its penetration is not counted for minions.');



    const isRuthless = m => / \(every 3rd blow, averaged\)$/.test(m.src || '');
    let ruthPct = 0;
    for (const m of mods) if (fromSupport(m) && isRuthless(m)) { ruthPct += m.v; use(m, 'minion, in the DPS'); }




    const notElemental = m => !(m.tags || []).includes('Elemental');
    const minionPhys88 = is088(GD);
    const elemOnly = m => !m.local && notElemental(m) && (m.key === 'passives' || m.key === 'oaths' || /^item:/.test(String(m.key || '')) || /^charge:ns103_echo_/.test(String(m.key || ''))) && (() => { const st = splitTags(m.tags); return st.types.length > 0 && !st.conds.length && (minionPhys88 || st.types.every(t => t !== 'Physical')) ? st.types : null; })();
    const elemInc = is078(GD) && bSwitch(GD, 'r102.BUGSB.bMinionElem102', true), elemMore = is079(GD) && bSwitch(GD, 'r103.BUGS-D.bMinionMore103', true);
    const moreFor = d => {
      let k = 1;
      if (elemMore) for (const m of mods) if (m.stat === 'Damage' && m.mode === 'More') { const t = elemOnly(m); if (t && t.includes(d)) { k *= 1 + m.v / 100; use(m, 'minion (patch 79: element lines reach minions)'); } }
      for (const m of mods) {
        if (!(fromSupport(m) || m.key === 'engine') || m.mode !== 'More' || isRuthless(m)) continue;
        const t = fit(m); if (!t || (t.length && !t.includes(d))) continue;
        if (m.stat === 'Damage') { k *= 1 + m.v / 100; use(m, 'minion'); }
      }
      return k;
    };
    const scaled = {}; for (const d of DT) { const k = moreFor(d); scaled[d] = [parts[d][0] * k, parts[d][1] * k]; }
    const convFrom = []; // build 84+: { from, to, amt: [min, max] } converted minion damage, for the source's element lines (hit loop below)




    const treeExtra = m => is078(GD) && (m.key === 'passives' || m.key === 'dragon') && !!fit(m);




    const minionElem84 = is084(GD);
    if (minionElem84) {
      const typedK = {}, pre = {}, conv = {}, convBase = {}, ext = {};
      for (const d of DT) {
        let g = 1, ty = 1;
        for (const m of mods) {
          if (!(fromSupport(m) || m.key === 'engine') || m.mode !== 'More' || m.stat !== 'Damage' || isRuthless(m)) continue;
          const t = fit(m); if (!t) continue;
          if (!t.length) g *= 1 + m.v / 100; else if (t.includes(d)) ty *= 1 + m.v / 100;
        }
        const all = moreFor(d); typedK[d] = ty; const rest = g * ty > 0 ? all / (g * ty) : 1; // rest: the hero's element "more" lines (patch 79), kept with the typed ones
        typedK[d] = ty * rest;
        pre[d] = [parts[d][0] * g, parts[d][1] * g]; conv[d] = [0, 0]; convBase[d] = [0, 0]; ext[d] = [0, 0];
      }





      const gearMinionConvert = m => !String(m.key || '').startsWith('support:') && (m.tags || []).some(t => lc(t) === 'minion');




      const treeConvert = m => m.key === 'passives' && !m.local && !!fit(m);
      const convIs = m => (String(m.key || '').startsWith('support:') || gearMinionConvert(m) || treeConvert(m)) && m.stat === 'Convert' && m.mode === 'Flat';
      const convSum = mods.reduce((a, m) => { if (!convIs(m)) return a; const t = splitTags(m.tags).types, to = t[t.length - 1]; return to && pre[to] ? a + Math.max(0, m.v) : a; }, 0);
      const convScale = convSum > 100 ? 100 / convSum : 1, pre0 = {};
      for (const d of DT) pre0[d] = pre[d].slice();



      const poisonConv = apiBuildAtLeast(GD, 111, '2026-12-10T12') ? 0.5 : 0;
      for (const m of mods) if (convIs(m)) {
        const t = splitTags(m.tags).types, to = t[t.length - 1]; if (!to || !pre[to]) continue;
        for (const d of DT) { if (d === to || (d === 'Poison' && !poisonConv) || !(pre0[d][1] > 0)) continue; const cf = { from: d, to, amt: [0, 0] }; for (const i of [0, 1]) { const a = pre0[d][i] * m.v * convScale / 100 * (d === 'Poison' ? poisonConv : 1); pre[d][i] -= a; convBase[to][i] += a; conv[to][i] += a * typedK[d] * typedK[to]; cf.amt[i] = a * typedK[d] * typedK[to]; } convFrom.push(cf); }
        use(m, 'minion'); res.notes.push(m.src.replace(/^Support · /, '') + ': ' + m.v + '% of the minion damage is converted to ' + to + ' and keeps its Physical lines (skill tooltips in the game, build 84).');
      }
      const heraldExtra = m => /^vow:/.test(String(m.key || '')) && /herald/i.test(String(m.key));



      const extraFirst = apiBuildAtLeast(GD, 111, '2026-12-10T12');
      for (const m of mods) if ((fromSupport(m) || treeExtra(m) || heraldExtra(m)) && m.stat === 'DamageAsExtra' && m.mode === 'Flat') {
        const t = splitTags(m.tags).types; if (t.length < 2 || !pre[t[0]] || !ext[t[1]]) continue;
        const from = t[0], to = t[1]; let any = false;
        for (const i of [0, 1]) { const a = (extraFirst ? pre0[from][i] : pre[from][i] + convBase[from][i]) * m.v / 100; if (a > 0) any = true; ext[to][i] += a * typedK[to]; }
        if (any) use(m, 'minion');
      }
      for (const d of DT) scaled[d] = [pre[d][0] * typedK[d] + conv[d][0] + ext[d][0], pre[d][1] * typedK[d] + conv[d][1] + ext[d][1]];
    }
    else for (const m of mods) if ((fromSupport(m) || treeExtra(m)) && m.stat === 'DamageAsExtra' && m.mode === 'Flat') {
      const t = splitTags(m.tags).types; if (t.length < 2) continue;
      scaled[t[1]][0] += scaled[t[0]][0] * m.v / 100; scaled[t[1]][1] += scaled[t[0]][1] * m.v / 100; use(m, 'minion');
    }
    const minionNoElem = mods.filter(m => fromSupport(m) && isNoElem(m));
    if (minionNoElem.length) {
      const lost = ELEMENTS.filter(d => scaled[d][1] > 0);
      for (const d of ELEMENTS) scaled[d] = [0, 0];
      minionNoElem.forEach(m => use(m, 'minion, no elemental damage'));
      if (lost.length) res.notes.push('Brutality: these minions deal no elemental damage, so the ' + lost.join(', ') + ' from other supports is lost (the game shows those supports "idle").');
    }






    const spellbound = modsOf(mods, 'Dragonling').some(m => m.stat === 'Dragonling' && (m.tags || []).includes('Asc71_SpellboundDead'))
      ? (((GD.dragon || {}).rules || {}).SpellboundDead || {}).Share ?? 0.25 : 0;





    const spellboundLine = m => {
      if (String(m.key || '').startsWith('support:') || m.key === 'engine' || m.local) return null;
      const { types, conds } = splitTags(m.tags);
      if (!conds.length && !types.length) return types;
      if (!conds.some(c => lc(c) === 'spell') || !conds.every(c => lc(c) === 'spell' || tags.has(lc(c)))) return null;
      return types;
    };





    const kindInc = m => apiBuildAtLeast(GD, 103, '2026-12-05T12') && (m.tags || []).length && (m.tags || []).every(t => lc(t) === lc((mi && mi.MonsterId) || ''));
    const incFor = d => {
      let v = attr.Int / 10 * (H.IntMinionDamagePer10 || 0);
      if (spellbound) v += attr.Int / 10 * (H.IntSpellDamagePer10 || 0) * spellbound;
      for (const m of pickMods(mods, 'MinionDamage', 'Inc')) { const t = fit(m) || (kindInc(m) ? [] : null); if (t && (!t.length || t.includes(d))) { v += m.v; use(m, 'minion'); } }
      if (elemInc && !minionElem84) for (const m of pickMods(mods, 'Damage', 'Inc')) { const t = elemOnly(m); if (t && t.includes(d)) { v += m.v; use(m, 'minion (patch 78: element lines reach minions)'); } }
      if (spellbound) for (const m of pickMods(mods, 'Damage', 'Inc')) { const t = spellboundLine(m); if (t && (!t.length || t.includes(d))) { v += m.v * spellbound; use(m, 'minion, Spellbound Dead x' + spellbound); } }
      return v;
    };
    let minionMore = 1, minionPool = 0, minionCrown = 0;







    const is103 = apiBuildAtLeast(GD, 103, '2026-12-05T12');
    const kindFit = m => is103 && (m.tags || []).length && (m.tags || []).every(t => lc(t) === lc(mi.MonsterId || ''));
    for (const m of pickMods(mods, 'MinionDamage', 'More')) if (fit(m) || kindFit(m)) { if (is103 && m.stackPool === 'crown') minionCrown += m.v; else if (is103 && m.stackPool) minionPool += m.v; else minionMore *= 1 + m.v / 100; use(m, 'minion'); }






    for (const m of mods) if (m.stat === 'Damage' && m.mode === 'More' && m.key === 'passives' && (m.tags || []).includes('Minion')) { const t = fit(m); if (!t) continue; if (is103 && m.stackPool === 'crown') minionCrown += m.v; else if (is103 && m.stackPool) minionPool += m.v; else minionMore *= 1 + m.v / 100; use(m, 'minion'); }
    if (minionPool) minionMore *= Math.max(0, 1 + minionPool / 100); // MinionPool9 (above)
    if (minionCrown) minionMore *= Math.max(0, 1 + minionCrown / 100); // CrownSlot9: the crowns' own pool (crownPoolOf)






    if (lc(sk.Id) === 'summon_bone_golem' && modsOf(mods, 'Dragonling').some(m => m.stat === 'Dragonling' && (m.tags || []).includes('Asc71_Abomination'))) {
      const ab = (((GD.dragon || {}).rules || {}).Abomination) || {};
      const feeds = (ch.hotbar || []).some(id => ['summon_skeletons', 'summon_zombie'].includes(lc(id)));
      const n = feeds ? (ab.MaxFused ?? 12) : 0, k = ab.CrownMore > 0 ? 1 : 1 + (ab.DamagePer ?? 0.05) * n;
      if (k > 1) { minionMore *= k; res.notes.push('The Abomination: ' + n + ' Skeleton Warriors and Zombies fused into the golem, x' + k.toFixed(2) + ' damage (counted full while one of them is on your bar).'); }
    }




    if (['summon_bone_golem', 'summon_skeletons', 'summon_zombie'].includes(lc(sk.Id)) && modsOf(mods, 'Dragonling').some(m => m.stat === 'Dragonling' && (m.tags || []).includes('Asc71_Abomination'))) {
      const crown = +((((GD.dragon || {}).rules || {}).Abomination) || {}).CrownMore || 0, bar = id => (ch.hotbar || []).some(h => lc(h) === id);
      if (crown > 1 && (lc(sk.Id) === 'summon_bone_golem' ? bar('summon_skeletons') || bar('summon_zombie') : bar('summon_bone_golem'))) { minionMore *= crown; res.notes.push('The Abomination: your Skeleton Warriors and Zombies fight from inside the Grave Golem, and all of them deal ' + Math.round((crown - 1) * 100) + '% more damage (patch 121 notes; not checked in a fight).'); }
    }


    for (const [st, sid] of [['HolyElementalMore', 'summon_holy_elemental'], ['SkeletalMageMore', 'summon_skeletal_mage']]) {






      let pool = 0;
      for (const m of pickMods(mods, st, 'Flat')) if (lc(sk.Id) === sid) { pool += m.v; use(m, 'minion more'); }
      if (pool) minionMore *= Math.max(0, 1 + pool / 100);
    }




    { const cb = classSkillMore(GD, ch, sk);
      if (cb) {
        const extra = lc(sk.Id) === 'summon_holy_elemental' ? 20 : 0;
        minionMore *= (1 + cb / 100) * (1 + extra / 100);
        res.notes.push((classFold10(GD) ? kitClassOf(lc(sk.Id || '')) + ' skill bonus (Patch 112, every class): ' : ch.classId + ' signature skill (patch 100): ') + cb + '% more damage' + (extra ? ', and Holy Elemental\'s own ' + extra + '% more on top' : '') + '.');
      } }



    let patientK = 1;
    {
      const ph = modsOf(mods, 'Dragonling').some(m => (m.tags || []).includes('Asc71_PatientHost')) ? (+((((GD.dragon || {}).rules || {}).PatientHost || {}).More) || 8) : 0;
      if (ph > 0) { patientK = 1 + ph / 100; res.notes.push('Patient Host: minions that have lived 10 s deal ' + ph + '% more (a lasting fight: counted in the vs-enemy DPS; the game\'s tooltip leaves it out, hovers 11 Dec 2026). From the node text; not checked in a fight.'); }
      const perTotem = pickMods(mods, 'Feed85_TotemCount', 'Flat').filter(m => splitTags(m.tags).conds.some(c => lc(c) === 'minion'));
      if (perTotem.length) {
        const n = totemsHeld(GD, ch, o), v = perTotem.reduce((s, m) => s + m.v, 0);
        perTotem.forEach(m => use(m, n > 0 ? 'minion, per Totem' : 'minion, per Totem: none on your bar'));
        if (n > 0) { minionMore *= 1 + v * n / 100; res.notes.push('Covenant of Stone and Bone: your minions deal ' + v + '% more for each of your ' + n + ' Totems (x' + (1 + v * n / 100).toFixed(3) + '; the Totems your bar puts up). Best guess from the line\'s text; not checked in game.'); }
      }
    }




    const drillOwn = m => { const d = (mods.find(x => x.src === m.src && x.stat === 'Damage' && x.mode === 'More') || {}).v || 0; return d ? Math.abs(+(+d).toFixed(1)) + '% ' + (d < 0 ? 'less' : 'more') + ' damage' : ''; };
    const DRILL_NOTE = {
      Bonequake: (v, own) => 'Bonequake: ' + (own ? 'its ' + own + ' is counted, as on the game\'s sheet (game log, 17 Dec 2026); ' : '') + 'the slam on every third blow (' + v + '% of the blow on the enemies around the target) and the leap\'s landing blow are not counted: the game\'s sheet leaves them out, and whether the slam hits the target itself is not known.',
      Quakeheart: (v, own) => 'Quakeheart: ' + (own ? 'its ' + own + ' is counted, as on the game\'s sheet (game log, 17 Dec 2026); ' : '') + 'the 4 bursts every 5 seconds (' + v + '% of the blow each, 1.65 m apart) are not counted: the game\'s sheet leaves them out, and how many reach one enemy is not known.',
      PlagueCatapult: v => 'Plague Catapult: the landing burst (' + v + '% of the blow, once per zombie thrown) is not counted: it is no steady damage, and the game\'s sheet is the same with and without it (game log, 17 Dec 2026).',
      Tinderfoot: v => 'Tinderfoot: the mites are still counted as spitting; their runs and burning ground (' + v + '% of a spit every 3 seconds) are not modelled yet (not checked in game).',
      Rimeriders: v => 'Rimeriders: the sprites are still counted as breathing; the burst on your projectile (' + v + '% of a breath every 2 seconds) is not modelled yet (not checked in game).',
      Boltwheel: (v, own) => 'Boltwheel: the wheel hits other enemies only (' + v + '% of the bolt), so against one enemy ' + (own ? 'only its ' + own + ' counts.' : 'it adds nothing.'),
      Sunpath: v => 'Sunpath: the pillars land on other enemies only (' + v + '% of the blow), so it adds nothing against one enemy.',
      BrassPhalanx: () => 'Brass Phalanx: the arcs strike every enemy within 3 metres; against one enemy the damage is unchanged.',
    };
    for (const m of mods) if (DRILL_NOTE[m.stat] && m.mode === 'Flat' && fromSupport(m)) { res.notes.push(DRILL_NOTE[m.stat](m.v, drillOwn(m))); use(m, 'minion, see the note'); }
    for (const m of mods) if (m.stat === 'MinionQuarry103' && m.mode === 'Flat' && fromSupport(m)) { minionMore *= 1 + m.v / 100; use(m, 'minion, vs your quarry'); res.notes.push('Quarry Command: your minions deal ' + m.v + '% more to your quarry, counted as this enemy (you must hit it yourself every 6 s; other enemies take 30% less).'); }




    const harmonyByBody = apiBuildAtLeast(GD, 111, '2026-12-10T12');
    const legion = pickMods(mods, 'MinionOneKind', 'Flat');
    const oneKind = legion.length > 0;
    if (oneKind) { minionMore *= 0.7; legion.forEach(m => use(m, 'minion, one kind: 30% less, twice as many')); }



    const legionPick = oneKind && o.legionKind && !o._risen ? lc(o.legionKind) : '';
    const dismissed = !!legionPick && legionPick !== lc(sk.Id);


    const kinds = oneKind ? 1 : Math.max(1, Math.min(4, o.minionKinds || new Set(ch.hotbar.map(id => { const k = GD.skills[lc(id)]; return isSummon(k) && k.Minion && k.Minion.MonsterId ? (harmonyByBody ? lc(k.Minion.MonsterId) : lc(id)) : ''; }).filter(Boolean)).size));




    let kindPct = 0;
    for (const m of pickMods(mods, 'MinionKindMore', 'Flat')) { kindPct += m.v; use(m, 'minion, ' + kinds + ' kinds'); }
    const kind = 1 + kindPct / 100 * kinds;


    const golem = oneKind && !mi.GolemAuras ? null : golemBlessing(GD, ch, sk, o, mods, attr);
    if (golem && golem.more > 0) minionMore *= 1 + golem.more / 100;
    const aff = mi.Affinity && mi.AffinityDamage ? 1 + Math.min(mi.AffinityCap || 50, (attr[mi.Affinity] || 0) * mi.AffinityDamage) / 100 : 1;



    const marchOn = o.minionNear === false && modsOf(mods, 'Dragonling').some(m => (m.tags || []).includes('Asc71_MarchSentenced')) &&
      Object.entries(o.curses || {}).some(([id, cfg]) => cfg && cfg.on && (GD.curses[id] || {}).Kind === 'Sentence');
    if (marchOn) res.notes.push('March on the Sentenced: your minions keep the ' + MINION_NEAR + '% more of fighting at your side near the enemy you Sentenced (best guess from the node text, not checked in game).');
    const near = o.minionNear === false && !marchOn ? 1 : 1 + MINION_NEAR / 100;





    const hubLevel = Math.min(ch.level, HUB_ML_MAX);
    const zoneLevel = o.enemyLevel || hubLevel;
    const minionGem = res.gem ? res.gem.own + res.gem.bonus : L;
    const gemBonus = res.gem ? res.gem.bonus : 0;
    const lvlK = minionLevelFactor(GD, sk, zoneLevel, ch.level, minionGem, gemBonus);




    let specInc = 0;
    for (const m of mods) if (m.stat === 'Damage' && m.mode === 'Inc' && !m.local && (fromSupport(m) || splitTags(m.tags).conds.some(c => lc(c) === 'minion'))) {
      const t = fit(m); if (t && !t.length) { specInc += m.v; use(m, 'minion, the summon skill increased'); }
    }




    if (bSwitch(GD, 'r113.META.bHolyMinion251', false) && (sk.Tags || []).includes('Holy')) {
      for (const m of pickMods(mods, 'Damage', 'Inc')) {
        if (!(m.key === 'passives' || m.key === 'oaths' || m.key === 'dragon' || /^item:/.test(String(m.key || '')))) continue;
        if ((m.tags || []).length !== 1 || lc(m.tags[0]) !== 'holy') continue;
        specInc += m.v; use(m, 'minion (Holy lines reach Holy minions, game data 92)');
      }
    }
    { const k2 = late2K(GD, sk.Id, minionGem); if (k2 !== 1) res.notes.push(sk.Name + ': x' + k2.toFixed(3) + ' late gem-level damage (patch 83, at gem level ' + minionGem + ').'); }




    const youngAt = earlyOwn(GD) && res.gem ? res.gem.own : minionGem;
    const youngK = sk.EffectivenessEarly != null ? sk.EffectivenessEarly + (1 - sk.EffectivenessEarly) * clamp((youngAt - (sk.EffectivenessEarlyHold || 1)) / Math.max(1, (sk.EffectivenessEarlyFull || (sk.EffectivenessEarlyHold || 1) + 1) - (sk.EffectivenessEarlyHold || 1)), 0, 1) : 1;
    if (youngK !== 1) res.notes.push(sk.Name + ': x' + youngK.toFixed(3) + ' young gem damage at gem level ' + youngAt + (youngAt !== minionGem ? ' (its own level: the edge leaves gear levels out from build 114)' : '') + ' (x' + sk.EffectivenessEarly + ' up to gem ' + sk.EffectivenessEarlyHold + ', none from gem ' + sk.EffectivenessEarlyFull + '); checked against the game log, 18 Nov 2026.');




    let minionLateK = 1;
    {
      const from = ruleNum(GD, 'r98.META.MinionLateFrom98', 0), per = ruleNum(GD, 'r98.META.MinionLatePer98', 0), rl = guardianRL(GD, o, o.enemyLevel || ch.level);
      if (bSwitch(GD, 'r98.META.bMinionLate98', false) && per > 0 && rl > from && lc(ch.classId) === 'necromancer') {
        minionLateK = 1 + per * (rl - from);
        res.notes.push(sk.Name + ': Necromancer minions deal ' + Math.round((minionLateK - 1) * 100) + '% more at Rupture ' + rl + ' (' + (per * 100) + '% a level past ' + from + '; game log, our reading, not checked in game).');
      }
    }
    const base = (mi.DamageMult || 1) * aff * near * minionMore * kind * lvlK * (1 + specInc / 100) * heroDamage(GD) * late2K(GD, sk.Id, minionGem) * youngK * minionLateK; // heroDamage: Patch 82/83 x0.8 (at ruleNum)

    const elemSpecFor = d => {
      let v = 0;
      if (minionElem84 && elemInc) for (const m of pickMods(mods, 'Damage', 'Inc')) {
        const t = elemOnly(m) || (m.key === 'dragon' && !m.local && notElemental(m) ? (() => { const st = splitTags(m.tags); return st.types.length > 0 && !st.conds.length && (minionPhys88 || st.types.every(x => x !== 'Physical')) ? st.types : null; })() : null);
        if (t && t.includes(d)) { v += m.v; use(m, 'minion (element lines, with the summon skill increased)'); }
      }
      return v;
    };




    const incPool29 = apiBuildAtLeast(GD, 111, '2026-12-10T12');





    const cut118 = apiBuildAtLeast(GD, 118, '2026-12-17T12'), noCut = cut118 ? 1 : 1 / (heroCut(GD) || 1);
    const minionIncK = (inc, pool) => incPool29 ? (1 + (pool + inc) / 100) / (1 + pool / 100) * noCut : 1 + inc / 100;
    const hit = {}; let avg = 0; const sheetAvg = {};
    for (const d of DT) {
      if (!(scaled[d][1] > 0)) continue;
      const elemSpec = elemSpecFor(d);
      const k = base * minionIncK(incFor(d), specInc + elemSpec) * (1 + specInc / 100 + elemSpec / 100) / (1 + specInc / 100);
      hit[d] = { min: scaled[d][0] * k, max: scaled[d][1] * k, spec: specInc + elemSpec };
      sheetAvg[d] = (scaled[d][0] + scaled[d][1]) / 2 * (1 + specInc / 100 + elemSpec / 100) / (1 + specInc / 100);




      for (const cf of convFrom) if (cf.to === d) { const es = elemSpecFor(cf.from); if (es) { const k2 = base * (incPool29 ? noCut : 1 + incFor(d) / 100) * (es / 100) / (1 + specInc / 100); hit[d].min += cf.amt[0] * k2; hit[d].max += cf.amt[1] * k2; sheetAvg[d] += (cf.amt[0] + cf.amt[1]) / 2 * (es / 100) / (1 + specInc / 100); } } hit[d].avg = (hit[d].min + hit[d].max) / 2; avg += hit[d].avg;
    }




    let minionPoolK = 0; // 1 + S: the summon hit's own increased pool without the Minion Damage lines (flat-weighted), read by the minion poison
    if (incPool29 && avg > 0) {
      const A = Object.values(sheetAvg).reduce((a, v) => a + v, 0);
      let F = 0, P = 0, M = 0;
      for (const d of Object.keys(hit)) { const f = (scaled[d][0] + scaled[d][1]) / 2; F += f; P += f * (1 + hit[d].spec / 100); M += f * incFor(d); }
      if (A > 0 && F > 0 && P > 0) {
        minionPoolK = P / F;
        const total = base * noCut * A * (1 + M / F / 100 / (P / F));
        for (const d of Object.keys(hit)) { const f = hit[d].avg > 0 ? total * sheetAvg[d] / A / hit[d].avg : 1; hit[d].min *= f; hit[d].max *= f; hit[d].avg *= f; }
        avg = total;
      }
    }



    let mCritInc = 0, mCritMulti = 0, mCritBase = 0;
    for (const m of mods) if (!m.local && (m.stat === 'CritChance' && m.mode === 'Inc' || m.stat === 'CritMulti' && m.mode === 'Flat') && (splitTags(m.tags).conds.some(c => lc(c) === 'minion') || fromSupport(m)) && fit(m)) {
      if (m.stat === 'CritChance') mCritInc += m.v; else mCritMulti += m.v;
      use(m, 'minion crit');
    }
    for (const m of mods) if (fromSupport(m) && m.stat === 'CritChance' && m.mode === 'Flat') { mCritBase += m.v; use(m, 'minion crit'); }




    const mStaff = (() => {
      const it = ch.items.find(i => i.slot === 'MainHand'), b = it && GD.bases[lc(it.base)];



      if (!(is084(GD) && b && (lc(b.Class) === 'staff' || lc(b.Class) === 'wand') && b.Crit > 0)) return 0;
      let ci = 0;
      for (const m of mods) if (m.local && m.key === 'item:' + it.slot && m.stat === 'CritChance' && m.mode === 'Inc') ci += m.v;
      return b.Crit * (1 + ci / 100);
    })();





    const mNever = mods.some(m => m.stat === 'MinionNeverCrit29' && m.v > 0);
    let multi = (H.CritMultiBase || 150) + mCritMulti;
    if (bSwitch(GD, 'mo29.META.bCrit29', false)) {
      let W = 0, Wc = 0;
      for (const d of Object.keys(hit)) { const s = (hit[d].spec || 0) / 100; W += hit[d].avg; Wc += hit[d].avg * Math.max(0, 1 + s + 2.5 * mCritMulti / 100) / Math.max(0.01, 1 + s); }
      multi = Math.max(100, ruleNum(GD, 'mo29.META.fCritBase29', 175) * (W > 0 ? Wc / W : 1));
    }
    let chance = mNever ? 0 : Math.min(100, ((mStaff || H.SpellCritBase || 6) + mCritBase) * (1 + mCritInc / 100)), critFactor = 1 + chance / 100 * (multi / 100 - 1);
    if (mNever) res.notes.push('Your minions cannot crit (Plain Verdict, patch 98).');
    if (mCritInc || mCritMulti || mCritBase) res.notes.push('Minion crit: ' + chance.toFixed(1) + '% chance, x' + (multi / 100).toFixed(2) + ' (your minion crit lines on the base ' + +(mStaff || H.SpellCritBase || 6).toFixed(2) + '%' + (mStaff ? ' of your staff or wand' : '') + ' and x' + ((H.CritMultiBase || 150) / 100).toFixed(1) + '). Checked against an in-game Summon Skeletons tooltip, 18 Nov 2026.');

    const dataCount = lv => (mi.Cap || mi.Count || 1) + (mi.CountEvery ? Math.floor((lv - 1) / mi.CountEvery) : 0) + (mi.PerLevels || []).filter(l => lv >= l).length;
    let alive = dataCount(L);


    const oneOnly = !!mi.GolemAuras;






    const servedGrow = !oneOnly ? (petGrowServed(GD) || {})[lc(sk.Id)] : null;
    const grow = servedGrow || (!oneOnly && apiBuildAtLeast(GD, 94, '2026-11-27') ? (apiBuildAtLeast(GD, 118, '2026-12-17T00') ? PET_GROW_118 : apiBuildAtLeast(GD, 102, '2026-12-04T12') ? PET_GROW_102 : PET_GROW)[lc(sk.Id)] : null);
    let growK = 1;
    if (grow && L <= grow.to) {
      const n = grow.counts ? grow.counts[L - 1] : grow.steps.filter(l => L >= l).length;
      const boost = grow.counts ? grow.boost : apiBuildAtLeast(GD, 102, '2026-12-04T12') ? PET_GROW_BOOST_102[lc(sk.Id)] : null;
      growK = boost ? boost[L - 1] || 1 : Math.max(1, dataCount(grow.to) / n);
      alive = n;
      if (growK !== 1) { for (const d of Object.keys(hit)) { hit[d].min *= growK; hit[d].max *= growK; hit[d].avg *= growK; } avg *= growK; }
      res.notes.push(sk.Name + ' at gem level ' + L + ': ' + n + ' raised by the gem (patch 94)' + (growK !== 1 ? ', each dealing x' + growK.toFixed(2) + (grow.counts ? ' (the game\'s own table: fewer minions hit harder at low gem levels)' : ' (' + dataCount(grow.to) + ' / ' + n + ', fewer minions hit harder until gem level ' + grow.to + ')') : '') + '. Game log, build 94, 27 Nov 2026.');
    }




    let soloK = 1;
    if (oneOnly) {
      alive = 1;
      let extra = 0;





      if (apiBuildAtLeast(GD, 103, '2026-12-05T12')) for (const m of pickMods(mods, 'MinionCap', 'Flat')) if (!fit(m) && (m.tags || []).length && (m.tags || []).every(t => lc(t) === lc(mi.MonsterId || ''))) { alive += m.v; use(m, 'golem cap (patch 103)'); }




      const golemCount105 = apiBuildAtLeast(GD, 105, '2026-12-07');
      for (const m of pickMods(mods, 'MinionCap', 'Flat')) if (fit(m)) { if (golemCount105) { alive += m.v; use(m, 'golem cap (patch 105)'); } else { extra += m.v; use(m, 'minion, 30% more for the one golem'); } }




      for (const m of pickMods(mods, 'GolemRoom', 'Flat')) { extra += m.v; use(m, 'golem strength point'); }
      soloK = 1 + (mi.RoomPower > 0 ? mi.RoomPower : 0.30) * Math.max(0, extra);
      if (soloK !== 1) { for (const d of Object.keys(hit)) { hit[d].min *= soloK; hit[d].max *= soloK; hit[d].avg *= soloK; } avg *= soloK; }
    }




    else for (const m of pickMods(mods, 'MinionCap', 'Flat')) if (fit(m) || ((m.tags || []).length && (m.tags || []).every(t => lc(t) === lc(mi.MonsterId || '')))) { alive += m.v; use(m, 'minion'); }



    const aliveBefore = alive;
    if (oneKind) alive = dismissed ? 0 : Math.max(alive * 2, alive + 2);






    const army = o.armyProbe || dismissed ? null : oneKind ? { total: alive, parts: [{ name: sk.Name, n: alive }] } : armyCount(GD, ch, sk, alive, o);
    let armyK = 1;
    const AR = armyRule(GD);
    if (army) {
      if (army.total > AR.total && !oneOnly) alive = Math.max(1, Math.round(alive * AR.total / army.total));
      const standing = Math.min(AR.total, army.total);
      armyK = armyBodies(GD, standing) / standing;




      const overF = ruleNum(GD, 'r113.META.fOverArmy113', 0);
      if (overF > 0 && army.total > AR.total && !oneOnly) {
        const overK = 1 + overF * (army.total - AR.total) / standing;
        armyK *= overK;
        res.notes.push('Your summons\' maximum is ' + (army.total - AR.total) + ' past the army of ' + AR.total + ': each point past it adds a quarter of a body (x' + overK.toFixed(3) + ', game switch OverArmy113; spread over the army is our reading, not checked in game).');
      }
    }



    if (is121(GD) && alive > 1) {
      const p = sq121(GD, 'fArmyP121', 0.58), k = (1 + (alive - 1) * p) / alive; armyK *= k;
      res.notes.push('Minions of one kind add less (patch 121): your ' + alive + ' deal the damage of ' + (1 + (alive - 1) * p).toFixed(1) + ', each blow x' + k.toFixed(3) + ' (game log, 20 Dec 2026).');
    }
    let strikes = 1;




    const ranged = (sk.Tags || []).includes('Projectile');
    let shotRepeats = false;
    for (const m of mods) if (fromSupport(m) && m.stat === 'MinionStrikes' && m.mode === 'Flat') { if (ranged) shotRepeats = true; strikes += m.v; use(m, 'minion'); }
    let spInc = 0, spMore = 1;
    for (const m of pickMods(mods, 'MinionSpeed', 'Inc')) if (fit(m)) { spInc += m.v; use(m, 'minion'); }





    const casterMinions = is0563(GD) && ranged;
    for (const m of mods) if ((m.stat === 'MinionSpeed' || (m.stat === 'AttackSpeed' && fromSupport(m)) || (casterMinions && m.stat === 'CastSpeed' && String(m.key || '').startsWith('support:'))) && m.mode === 'More' && fit(m)) { spMore *= 1 + m.v / 100; use(m, 'minion'); }
    if (golem && golem.speed > 0) spMore *= 1 + golem.speed / 100;



    if (apiBuildAtLeast(GD, 103, '2026-12-05T12')) spMore *= 1.15;

    const spd = Math.max(0.05, (1 + spInc / 100) * spMore);




    const body = MINION_BODY[lc(mi.MonsterId || '')] || null;
    const cadenceAt = s => (mi.AttackEvery || 1) * MINION_PACE / s;



    const swingRest = apiBuildAtLeast(GD, 118, '2026-12-17T00') ? MINION_SWING_REST : apiBuildAtLeast(GD, 103, '2026-12-05T12') ? 0 : MINION_SWING_REST;
    const clipAt = s => body.clip * MINION_CLIP_SHARE / s + MINION_CLIP_REST, blowAt = s => body.blow / (MINION_ANIM_RATE * s) + swingRest;






    const sheetRest = apiBuildAtLeast(GD, 103, '2026-12-05T12') ? 0 : MINION_SHEET_REST;



    const pace124 = apiBuildAtLeast(GD, 124, '2026-12-22');
    const clips124 = pace124 ? MINION_CLIPS[lc(mi.MonsterId || '')] || {} : null;
    const swing124 = s => {
      const cad = Math.max((mi.AttackEvery || 1) * MINION_PACE, 0.1) / Math.max(s, 0.1), rows = (ranged ? clips124.shot : clips124.melee) || [];
      if (!rows.length) return cad;
      let sum = 0;
      for (const [len, blow, rate] of rows) { const r = Math.max(rate * MINION_ANIM_RATE * s, 0.05); sum += Math.max(blow / r + MINION_SWING_REST, 0.8 * len / r, cad); }
      return sum / rows.length;
    };
    const spike124 = (p, s) => {
      const row = clips124.slam;
      if (!row || ranged || !(p > 0) || !mi.GolemAuras || !Object.keys(mi.GolemAuras).length) return p;
      const every = 0.5 * p + 5, r = Math.max(row[2] * MINION_ANIM_RATE * s * 1.25, 0.05);
      const busy = Math.max(Math.max(row[1] / r, 0.1) + 0.15, 0.75 * row[0] / r) + 0.1, blows = Math.max(every - busy, 0) / p + 0.7;
      return blows > 0.01 ? every / blows : p;
    };
    const paceAt = s => pace124 ? spike124(swing124(s), s) : body ? Math.max(cadenceAt(s), clipAt(s), blowAt(s)) + sheetRest : cadenceAt(s);
    const pace = paceAt(spd);


    const heldBy = pace124 ? (pace > cadenceAt(spd) + 1e-9 ? 'swing' : 'cadence') : !body || cadenceAt(spd) >= Math.max(clipAt(spd), blowAt(spd)) - 1e-9 ? 'cadence' : clipAt(spd) >= blowAt(spd) ? 'clip' : 'blow';
    const swingBound = heldBy !== 'cadence';





    if (mi.ShareBeyond > 0 && mi.SharePerBody > 0 && alive > mi.ShareBeyond && !apiBuildAtLeast(GD, 121, '2026-12-20T00')) {
      const sk2 = Math.max(0, 1 - mi.SharePerBody * (alive - mi.ShareBeyond));
      for (const d of Object.keys(hit)) { hit[d].min *= sk2; hit[d].max *= sk2; hit[d].avg *= sk2; }
      avg *= sk2;
      res.notes.push('Shared Light: ' + alive + ' elementals stand, so each blow deals ' + Math.round((1 - sk2) * 100) + '% less (4% per elemental past ' + mi.ShareBeyond + ').');
    }




    let famEcho = null;
    if ((sk.Tags || []).includes('Companion') && !famEchoBusy && swOn(GD, 'bFamiliarEcho124', () => false)) {
      const pin = o.mainSkill || (ch.mainSkill && (ch.sockets || []).some(s => lc(s.skill || '') === lc(ch.mainSkill)) ? ch.mainSkill : '');
      const mk = pin && lc(pin) !== lc(sk.Id) ? GD.skills[lc(pin)] : null;
      if (mk && !isSummon(mk)) {
        let mr = null; famEchoBusy++;
        try { mr = calcSkill(GD, ch, pin, { off: o.off, curses: o.curses, enemyLevel: o.enemyLevel, enemyRarity: o.enemyRarity, ruptureLevel: o.ruptureLevel, barShock: false, _noTrigPanel: true }); } catch (e) { mr = null; } finally { famEchoBusy--; }
        const share = 0.05, mShare = Math.min(1, Math.max(0, minionEngShare(GD)));
        if (mr && !mr.error && !mr.unsupported && mr.hitAvg > 0 && avg > 0) {
          const to = mr.hitAvg * share * mShare, k = to / avg;
          for (const d of Object.keys(hit)) { hit[d].min *= k; hit[d].max *= k; hit[d].avg *= k; }
          avg = to; armyK = 1; res.notes = res.notes.filter(n => !/^Minions of one kind add less/.test(n));
          if (mr.crit && mr.crit.chance >= 0) { chance = mr.crit.chance; multi = mr.crit.multi || multi; critFactor = mr.crit.factor > 0 ? mr.crit.factor : 1 + chance / 100 * (multi / 100 - 1); }
          famEcho = { main: mk.Name, share, mShare };
          res.notes.push(sk.Name + ': each pulse hits for ' + (share * 100) + '% of ' + mk.Name + '\'s sheet hit (your main skill), at the minion share of ' + Math.round(mShare * 100) + '%, with ' + mk.Name + '\'s crit (' + chance.toFixed(1) + '%, x' + (multi / 100).toFixed(2) + '). Game log, build 124, 23 Dec 2026; not checked against a hover yet.');
        }
      }
    }
    const hitsPerSec = alive * strikes / pace;
    const physShare = avg > 0 && hit.Physical ? hit.Physical.avg / avg : 0;
    const ruthK = 1 + ruthPct / 100 * physShare;



    let minionMaim = 0;
    if (is084(GD)) for (const m of mods) if (fromSupport(m) && m.stat === 'MaimOnHit' && m.mode === 'Flat') { minionMaim += m.v; use(m, 'minion, in the DPS'); }
    const maimK = 1 + minionMaim / 100 * physShare;
    if (minionMaim) res.notes.push('Maim: the enemy takes ' + minionMaim + '% more Physical damage from these minions, counted in the DPS as the panel in the game does (tooltip, build 84).');
    const dps = avg * critFactor * hitsPerSec * ruthK * armyK * maimK;





    const sheetK = shotRepeats && strikes > 1 && !apiBuildAtLeast(GD, 102, '2026-12-04T12') ? 1 / strikes : 1;





    const gcOn = o.graveCall === true || (o.graveCall == null && (ch.hotbar || []).some(h => lc(h) === 'grave_call'));
    let gcK = 1, gcMore = 1, gcPace = 1;
    if (gcOn) {
      const gm = (GD.skills.grave_call || {}).Minion || {};
      gcMore = 1 + (gm.RallyBuff != null ? gm.RallyBuff : 30) / 100;
      const pace2 = paceAt(spd * 1.2);
      gcPace = pace / pace2; gcK = gcMore * gcPace;





      const gk = GD.skills.grave_call || {}, gkt = new Set((gk.Tags || []).map(lc));
      let gRec = 0, gCs = 0;
      for (const m of pickMods(mods, 'CooldownRecovery', 'Inc')) if ((m.tags || []).every(t => gkt.has(lc(t)))) gRec += m.v;
      for (const m of pickMods(mods, 'CastSpeed', 'Inc')) if ((m.tags || []).every(t => gkt.has(lc(t)))) gCs += m.v;
      const gcCd = (+gk.Cooldown || 0) / Math.max(0.1, 1 + gRec / 100) / Math.max(0.1, 1 + gCs / 100);
      const gcUp = gcCd > 0 ? Math.min(1, (gm.RallySeconds || 4) / gcCd) : 1;
      if (gcUp < 1) gcK = 1 + gcUp * (gcK - 1);
      res.graveCallUptime = gcUp;
      res.notes.push('Grave Call (on your bar, ' + (gcUp < 1 ? 'up ' + Math.round(gcUp * 100) + '% of the time: ' + (gm.RallySeconds || 4) + ' s of every ' + gcCd.toFixed(2) + ' s cooldown' : 'counted as kept up') + '): minions deal ' + Math.round((gcMore - 1) * 100) + '% more damage and have 20% more attack speed (every ' + pace2.toFixed(3) + ' s), x' + gcK.toFixed(3) + ' on the vs-enemy DPS (lasts ' + (gm.RallySeconds || 4) + ' s after each cast; the game\'s panel shows it only during those seconds, the panel number here is without it; game log, 26 Nov 2026). Untick "Grave Call active" to leave it out.');
    }
    res.graveCall = { on: gcOn, onBar: (ch.hotbar || []).some(h => lc(h) === 'grave_call'), more: gcMore, k: gcK };
    res.attr = attr;
    res.base = { kind: 'minion', min: sk.SpellMin, max: sk.SpellMax, growth };
    res.hit = hit; res.hitAvg = avg; res.hitAvgCrit = avg * critFactor;
    res.crit = { base: chance, inc: 0, chance, multi, factor: critFactor };
    res.speed = { inc: spInc, more: spMore, animRate: 1, rateMult: (1 + spInc / 100) * spMore, usesPerSec: hitsPerSec, useTime: pace, cooldown: sk.Cooldown || 0, stat: 'MinionSpeed', hitFactor: 1 };
    res.hits = { repeats: 0, projectiles: 0, projOnTarget: 1, projWeight: 1, perHitFactor: 1, strikes, hitsPerUse: 1, hitsPerSec, fullHitsPerSec: hitsPerSec };
    res.ailments = {}; res.notModelled = []; res.poisonDps = 0; res.igniteDps = 0; res.bleedDps = 0;





    const rarity = o.enemyRarity || 'rare', isBoss = rarity === 'boss';
    let curseInc = 0; for (const m of pickMods(mods, 'CurseEffect', 'Inc')) { curseInc += m.v; use(m, 'minion, curses'); }

    const woeMinK = woePerMinionK(GD, mods, army ? army.total : alive, use, res, true);
    const curseRows = [];
    for (const [id, cfg] of Object.entries(cursesWithBanner(GD, ch, mods, o, res))) { // the ticked curses, plus a War Banner a line plants
      const c = GD.curses[id]; if (!c || !cfg || !cfg.on) continue;
      const tough = (rarity === 'rare' || isBoss) && c.Tough && c.Tough.Holds ? (c.Tough.Cap || 0) : 0;





      const dreadCap = (isBoss ? Math.max(c.Dread ? c.Dread.BossCap || c.Dread.Cap || 0 : 0, tough, auraBossDread(GD, ch, c, o, isBoss)) : c.Dread ? c.Dread.Cap : 0) + (c.Dread ? bannerValourMax(GD, ch, c, mods) : 0) + (c.Kind === 'Mark' ? pickMods(mods, 'MarkMax', 'Flat').reduce((a, m) => a + m.v, 0) : 0);

      const aura = c.Dread && woeAuraOn(GD, ch, c, o);
      const dread = +cfg.dread > 0 ? +cfg.dread : aura ? Math.max(dreadCap, tough) : tough;
      const stack = stackRow(c, dread, dreadCap, mods, isBoss, bannerGuardianValour(GD, ch, c));
      const dreadPct = !stack && c.Dread && dread ? Math.min(dread, dreadCap) * c.Dread.EffectPct : 0;
      const unr = unravelStacks(c, cfg);
      const woeSups = c.Skill && lc(c.Skill) === lc(sk.Id) && o.supportsOverride ? o.supportsOverride : ((ch.sockets || []).find(s => c.Skill && lc(s.skill) === lc(c.Skill)) || {}).supports || [];
      let curseMore = 0;
      for (const sid of woeSups) for (const m of ((GD.supports[lc(sid)] || {}).Mods || [])) if (m.Stat === 'CurseMore' && m.Mode === 'Flat') curseMore += m.Value;
      const isMark = stack && c.Kind === 'Mark', woeK = c.Kind === 'Woe', effPool = isMark ? 1 + stack.inc / 100 : curseEffK(GD, curseIncFor(GD, c, curseInc, mods), dreadPct);
      const effParts = isMark ? [] : [1 + curseMore / 100, woeK ? woeMinK : 1, woeK ? swornResonance(GD, ch, c, o) : 1], effBoss = !isMark && isBoss ? curseBossK(GD, c) : 1; // Resonance: see swornResonance
      const eff = unr ? 1 : curseBoost(GD, effPool, effParts) * effBoss; // the parts add from Patch 121 (curseBoost)
      const echoDot = woeSups.some(sid => lc(String(sid).replace('@granted', '')) === 'spell_echo') ? SPELL_ECHO_CURSE : 1;
      const why = unr ? { unravel: unr, per: Object.values(c.ElementTakenPct || {})[0] || 0 } : stack && c.Kind === 'Mark' ? { per: c.TakenPct || 0, inc: stack.inc } : { inc: curseIncFor(GD, c, curseInc, mods), dreadPct, more: curseMore, minK: c.Kind === 'Woe' ? woeMinK : 1, boss: isBoss ? curseBossK(GD, c) : 1, reson: c.Kind === 'Woe' ? swornResonance(GD, ch, c, o) : 1, adds: is121(GD) }; // for the page's line under the curse, as on the hero's sheet
      const row = { id, kind: c.Kind || '', name: c.Name, taken: (stack ? stack.base : c.TakenPct || 0) * eff, elem: {}, eff, why, dread: unr ? unr : stack ? stack.n : dreadPct ? dreadPct / c.Dread.EffectPct : 0, dreadCap, aura: !!aura, more: curseMore, resDown: {},




        dot: (c.DotTakenPct || 0) * (is121(GD) && !unr ? curseBoost(GD, effPool, effParts.concat(echoDot, c.Kind === 'Sentence' ? woeMinK : 1)) * effBoss : eff * echoDot * (c.Kind === 'Sentence' ? woeMinK : 1)) }; // the Hollow Crown too: see the hero's curse rows (WoeMoreNG)
      for (const [d, v] of Object.entries(c.ElementTakenPct || {})) row.elem[d] = v * eff * (unr || 1);
      for (const [d, v] of Object.entries(c.ResistDown || {})) row.resDown[d] = v * eff; // read by the hover number only (panelCut below)
      curseRows.push(row);
    }
    let woeExtra = 0; for (const m of pickMods(mods, 'CurseLimit', 'Flat')) { woeExtra += m.v; use(m, 'minion, curses'); }
    const LIMIT = { Sentence: 1, Woe: 2 + woeExtra };
    const hitTot = avg || 1;
    const worth = r => Object.keys(hit).reduce((a, d) => a + hit[d].avg / hitTot * (r.taken + (r.elem[d] || 0)), 0);
    const kindOf = r => (GD.curses[r.id] || {}).Kind || '';
    const activeCurses = [];
    for (const kind of new Set(curseRows.map(kindOf))) {
      const rows = curseRows.filter(r => kindOf(r) === kind).sort((a, b) => worth(b) - worth(a));
      activeCurses.push(...(LIMIT[kind] ? rows.slice(0, LIMIT[kind]) : rows));
    }




    const gExtra = golem && golem.taken > 0 ? [golem.taken] : [];





    if ((ch.hotbar || []).some(id => lc(id) === 'soul_rend') && GD.skills.soul_rend && o.rent !== false) {
      const rm = pickMods(mods, 'RentMore', 'Flat'), rent = rm.length ? Math.max(...rm.map(m => +m.v || 0)) : 10;
      rm.forEach(m => use(m, 'minion, Rent'));
      if (rent > 0) { gExtra.push(rent); res.notes.push('Soul Rend (on your bar): the Rent enemy takes ' + rent + '% more damage from your minions' + (rm.length ? ' (Gravetithe, instead of 10%)' : '') + ', counted as kept up. Best guess from the gem and item texts; not checked in game.'); }
    }
    const aMark = armyMarkPct(GD, ch, mods);
    if (aMark > 0) { gExtra.push({ k: 'mark', v: aMark }); res.notes.push('Hunter\'s Marks from your minions: the enemy takes ' + +aMark.toFixed(1) + '% more damage at ' + armyMarkPct.cap + ' Marks (the Marks kind' + (bSwitch(GD, 'r113.META.bMinionMark234', false) ? '; a minion-laid Mark counts half since game data 92, not checked in game).' : '; Guardian debuff in the game, 23 Nov 2026).')); }




    let itemMarks = 0;
    if (!(aMark > 0) && apiBuildAtLeast(GD, 111, '2026-12-10T12')) {
      const t = markText(GD), on = pickMods(mods, 'MarkOnHit', 'Flat').filter(m => !/^Support · /.test(m.src || ''));
      if (t && on.length) {
        const cap = +t[2] + pickMods(mods, 'MarkMax', 'Flat').reduce((a, m) => a + (m.v || 0), 0);



        const mEff = pickMods(mods, 'MarkEffect', 'Inc');
        itemMarks = cap * +t[1] * (1 + mEff.reduce((a, m) => a + (m.v || 0), 0) / 100); on.forEach(m => use(m, 'minion, Marks')); mEff.forEach(m => use(m, 'minion, Marks'));
        gExtra.push({ k: 'mark', v: itemMarks });
        res.notes.push('Hunter\'s Marks from ' + on[0].src + ': your minions\' blows lay them too, so the enemy takes ' + +itemMarks.toFixed(1) + '% more damage at ' + cap + ' Marks (owner\'s in-game check and hovers, 11 Dec 2026).');
      }
    }
    let curseK = 1;
    if ((activeCurses.length || gExtra.length) && avg > 0) {

      const one = takenRule(GD, isBoss);
      curseK = Object.keys(hit).reduce((a, d) => a + hit[d].avg / hitTot * curseTakenK(activeCurses, d, false, one, gExtra, curseOpts(GD)), 0);
      res.notes.push('Curses on minion blows: ' + activeCurses.map(r => r.name).join(' + ') + ' make the enemy take x' + curseK.toFixed(3) + ' on these hits. Counted in the vs-enemy DPS (the game\'s panel number takes only the Sentence; neither has the enemy\'s resistances). Checked only in direction against a Guardian fight on 11 Nov 2026.');
    }
    res.enemy = { level: o.enemyLevel || ch.level, rarity, curses: curseRows, activeCurses: activeCurses.map(r => r.id), curseEffInc: curseInc };






    const gChill = isBoss ? 0 : (golem && golem.chill) || 0;
    const gAil = golem && is088(GD) ? (golem.shock || 0) + ruleNum(GD, 'r103.AILMENTS.ChillTakenPer103', 0.5) * gChill : 0;
    if (gAil > 0) { curseK *= 1 + gAil / 100; res.notes.push('Your ' + golem.name + ' ' + (golem.shock ? 'shocks' : 'chills') + ' enemies near it' + (isBoss && golem.chill ? ' (the Ice Golem\'s chill does not land on a Guardian: Guardian Post, 11 Dec 2026)' : '') + ': minion hits deal ' + gAil.toFixed(1) + '% more (counted as if it always stands by the enemy; patch 88 gem text, not checked in game).'); }
    res.minionCurseK = curseK;


    const sentRows = activeCurses.filter(r => kindOf(r) === 'Sentence');

    const sentK = sentRows.reduce((a, r) => a * (1 + ((GD.curses[r.id] || {}).TakenPct || 0) * curseEffK(GD, r.why.inc || 0, 0) * (1 + (r.why.more || 0) / 100) / 100), 1);




    const hubK = lvlK > 0 ? minionLevelFactor(GD, sk, o.tipZoneLevel || hubLevel, ch.level, minionGem, gemBonus) / lvlK : 1; // o.tipZoneLevel: test-tooltips.js, a hover read in a Rupture (its monster level)
    res.sheetHitDps = dps * sheetK;





    const panel111 = apiBuildAtLeast(GD, 111, '2026-12-10T12');
    let panelCurseK = sentK, panelDotK = 1, panelMarks = 0;
    if (panel111) {
      const one = takenRule(GD, isBoss), t = markText(GD);
      panelMarks = itemMarks; // already in gExtra (the item Marks block above)
      const gx = gExtra;






      const panelCut = d => 1 + activeCurses.reduce((a, r) => a + ((r.resDown || {})[d] || 0), 0) / 100;
      panelCurseK = avg > 0 ? Object.keys(hit).reduce((a, d) => a + hit[d].avg / hitTot * curseTakenK(activeCurses, d, false, one, gx, curseOpts(GD)) * panelCut(d), 0) : 1;

      panelDotK = curseTakenK(activeCurses.filter(r => r.kind !== 'Banner'), 'Poison', true, one, [], curseOpts(GD));
    }





    const tipStrikeK = panel111 && !cut118 && strikes > 1 && sheetK === 1 ? 0.865 : 1;



    let rallyAvgK = gcK !== 1 && swOn(GD, 'bRallyAvg124', () => false) ? gcK : 1;
    if (rallyAvgK !== 1 && apiBuildAtLeast(GD, 124, '2026-12-22')) {
      const gk = GD.skills.grave_call || {}, gm = gk.Minion || {};
      let dInc = 0, dMore = 1;
      for (const m of pickMods(mods, 'SkillDuration', 'Inc')) if (!(m.tags || []).length) dInc += m.v;
      for (const m of pickMods(mods, 'SkillDuration', 'More')) if (!(m.tags || []).length) dMore *= Math.max(0, 1 + m.v / 100);
      const durK = Math.min(10, Math.max(0.25, (1 + dInc / 100) * dMore));
      const u = Math.min(1, Math.max(0, (gm.RallySeconds || 4) * durK / Math.max(+gk.Cooldown || 0, +gk.CastTime || 0, 0.25)));
      const spK = 1 + 0.2 * u;
      rallyAvgK = (u * 1.2 * gcMore + 1 - u) / spK * pace / paceAt(spd * spK);
      res.graveCallSheet = { share: u, k: rallyAvgK };
    }
    res.panelDps = dps * sheetK * panelCurseK * (famEcho ? 1 : hubK) * tipStrikeK * rallyAvgK;
    res.minionPanel = { strikes: sheetK < 1 ? 1 : strikes, sentK, hubK, curseK: panelCurseK, dotK: panelDotK, marks: panelMarks, sentence: sentRows.map(r => r.name), poison: 0, stacks: 0 };





    let musterK = 1;
    const muster = lc(mi.MonsterId) === 'skeleton_warrior' ? pickMods(mods, 'SlamMuster', 'Flat') : [];
    if (muster.length && !auditOff('extra117')) {
      const hand = o.barHand ? new Set([...o.barHand].map(lc)) : null;
      const slam = (ch.hotbar || []).map(lc).find(id => { const g = GD.skills[id]; return g && (g.Tags || []).includes('Slam') && !g.Minion && (!hand || hand.has(id)); });
      if (slam) {
        const v = muster.reduce((s, m) => s + m.v, 0) / 100;
        for (const m of muster) use(m, 'minion, your Slams');
        musterK = 1 + (v - 1) * Math.min(1, pace / 3);
        res.notes.push('The Deadmarch Gauntlets: your ' + GD.skills[slam].Name + ' calls each Skeleton Warrior to slam for ' + Math.round(v * 100) + '% of a blow every 3 s, in place of one blow = x' + musterK.toFixed(3) + ' on their hits against the enemy (item text, not checked in game).');
      } else res.notes.push('The Deadmarch Gauntlets: the Skeleton Warriors\' slam needs a Slam of your own on the bar' + (hand ? ', ticked as kept up' : '') + ', so it is not counted.');
    }
    res.hitDps = res.totalDps = dps * gcK * patientK * curseK * musterK;




    res.entropy = null; res.entropyDps = 0;
    if (is088(GD) && bSwitch(GD, 'r114.CHAOS.bEntropy', true)) {
      const shareMods = pickMods(mods, 'EntropyShare', 'Flat').filter(m => (m.tags || []).includes('Minion'));
      const share = clamp(shareMods.reduce((a, m) => (use(m, 'Entropy share, minions'), a + m.v), 0), 0, 100) / 100;
      if (share > 0 && dps > 0) {
        let multi = 0; for (const m of pickMods(mods, 'EntropyMulti', 'Flat')) if (!splitTags(m.tags).conds.length) { multi += m.v; use(m, 'Entropy multiplier'); }
        let more = 1; for (const m of pickMods(mods, 'EntropyMore')) if (!splitTags(m.tags).conds.length) { more *= 1 + m.v / 100; use(m, 'Entropy more'); }
        const rl = guardianRL(GD, o, o.enemyLevel || ch.level);
        const chaosRes = Math.max(0, (+((GD.scaling || {}).Monster || {}).ChaosResPerRL || 0) * Math.max(0, rl || 0) - pickMods(mods, 'ChaosPen', 'Flat').reduce((a, m) => a + m.v, 0));
        const taken = curseTakenK(activeCurses, 'Chaos', false, takenRule(GD, isBoss), gExtra, curseOpts(GD));
        const eDps = dps * gcK * patientK * musterK * share * Math.max(0, 1 + multi / 100) * more * taken * (1 - Math.min(90, chaosRes) / 100);
        res.hitDps *= 1 - share; res.totalDps = res.hitDps + eDps; res.entropyDps = eDps;
        res.entropy = { share, multi, more, chaosRes, taken, dps: eDps };
        res.notes.push('Entropy (patch 88): ' + Math.round(share * 100) + '% of each minion blow is laid as your Entropy and implodes as Chaos damage: x' + Math.max(0, 1 + multi / 100).toFixed(2) + ' Entropy multiplier' + (more !== 1 ? ', x' + more.toFixed(2) + ' more' : '') + (taken !== 1 ? ', enemy takes x' + taken.toFixed(2) : '') + ', ' + +chaosRes.toFixed(2) + '% chaos resistance = ' + Math.round(eDps).toLocaleString('en-US') + ' DPS (early implosions from fallen minions and burst corpses not counted; from the 88 texts, not checked in game).');
      }
    }






    res.pulses = [];
    for (const m of mods) {
      if (m.stat !== 'Trigger' || !String(m.key || '').startsWith('item:')) continue;
      if (!(m.tags || []).includes('Pulse') || !(m.tags || []).some(t => lc(t) === 'minion=' + lc(sk.Id))) continue;
      const t = trigParse(m); if (!t.pct) continue;
      const every = Math.ceil((t.cooldown || 1) / MINION_PULSE_STEP - 1e-9) * MINION_PULSE_STEP;
      const size = avg * critFactor * t.pct / 100 * armyK * gcMore * patientK; // gcMore: Grave Call's 30% (pulses keep their own clock)
      const el = t.element && DT.includes(t.element) ? t.element : null;
      const one = takenRule(GD, isBoss);
      const cK = el ? curseTakenK(activeCurses, el, false, one, gExtra, curseOpts(GD)) : curseK;
      const pDps = alive * size / every * cK;
      res.pulses.push({ src: m.src, pct: t.pct, element: el, every, size, dps: pDps });
      res.hitDps += pDps; res.totalDps += pDps;
      use(m, 'minion pulse');
      res.notes.push(m.src + ': each of the ' + alive + ' ' + sk.Name.replace(/^(Summon|Raise) /, '') + ' minions pulses about every ' + every.toFixed(2) + ' s for ' + t.pct + '% of its own hit' + (el ? ' as ' + el : '') + ' (' + shownN(GD, size) + ' each), +' + shownN(GD, pDps) + ' DPS on one enemy. Counted in the vs-enemy DPS only: the game\'s panel leaves it out. The timing is from the game log (14 Nov 2026), the size from the item\'s text; the damage itself is not measured yet.');
    }

    res.minion = { specAvg: DT.reduce((a, d) => a + (scaled[d][0] + scaled[d][1]) / 2, 0) * (1 + specInc / 100), specInc, soloK, monster: mi.MonsterId, alive, strikes, pace, cadence: cadenceAt(spd), swingBound, heldBy, attackTime: body ? pace - sheetRest : pace, sheetRest: body ? sheetRest : 0, every: mi.AttackEvery, dmgMult: mi.DamageMult || 1, affinity: aff, affinityAttr: mi.Affinity, near, inc: incFor(d0), more: minionMore / (golem && golem.more > 0 ? 1 + golem.more / 100 : 1) * moreFor(d0), kind, kinds, golem, ruthless: ruthK, level: lvlK, growth, oneKind, chosen: !!legionPick && !dismissed, dismissed };
    res.notes.push('Minions: ' + alive + ' ' + (alive === 1 ? 'stands' : 'stand') + ' at once' + (strikes > 1 ? ', each blow striking ' + strikes + ' times' : '') + ', each attacking every ' + pace.toFixed(3) + ' s (' + mi.AttackEvery + ' s x 0.72' + (spInc || spMore !== 1 ? ' / minion speed x' + ((1 + spInc / 100) * spMore).toFixed(2) : '') + (!body ? '' : ' = ' + cadenceAt(spd).toFixed(3) + ' s' + (heldBy === 'swing' ? '; the attack itself takes longer, ' + pace.toFixed(3) + ' s: for each attack clip the longer of the blow\'s time + ' + MINION_SWING_REST + ' s and 0.8 of the clip, played at ' + MINION_ANIM_RATE + ' x the minion speed, averaged over the clips' + (pace > swing124(spd) + 1e-9 ? ', and a golem\'s Spikes special takes the place of some blows (' + swing124(spd).toFixed(3) + ' s without it)' : '') + ' (the game program, build 124)' : heldBy === 'clip' ? '; the attack itself takes longer, ' + clipAt(spd).toFixed(3) + ' s: half of its ' + (+body.clip.toFixed(2)) + ' s animation / the minion speed + ' + MINION_CLIP_REST + ' s' : heldBy === 'blow' ? '; the attack itself takes longer, ' + blowAt(spd).toFixed(3) + ' s: the blow lands ' + body.blow + ' s into the animation, which plays at ' + MINION_ANIM_RATE + ' x the minion speed' + (swingRest ? ', + ' + swingRest + ' s' : '') : '') + (sheetRest ? '; + ' + sheetRest + ' s the game\'s minion sheet adds to every attack; game log 18-26 Nov 2026' : '; game log 18 Nov to 11 Dec 2026')) + '). The Tooltip DPS is the game\'s own skill panel number: every minion attacking nonstop, before the enemy\'s resistances, with the Sentence on your bar and this skill\'s own poison on one enemy (in-game tooltip, 3 Dec 2026). In fights they also walk and pick targets (the log\'s MinionPace counts their real blows).');
    if (dismissed) res.notes.push('Legion of One: you set ' + ((GD.skills[legionPick] || {}).Name || legionPick) + ' as the one kind of minion that stands, so ' + sk.Name + ' is dismissed and counted as 0. Change it under Legion of One in the Damage settings.');
    else if (oneKind) res.notes.push('Legion of One: only one kind of minion stands, counted here as ' + sk.Name + ' alone' + (legionPick ? ' (the kind you set)' : '') + ': ' + alive + ' at once (' + aliveBefore + ' doubled, at least +2), dealing 30% less. Your other summons are dismissed when you raise these' + (mi.GolemAuras ? '' : ', the Grave Golem and its blessing with them') + ' (game log, 12 Nov 2026).');
    if (near > 1) res.notes.push('Counted at your side: minions deal ' + MINION_NEAR + '% more within 7 m of you (fading to none at 12 m), as the game\'s panel counts it.');
    if (mi.LevelDamage) res.notes.push(sk.Name + ' also grows with the level of the zone it fights in (the Monster level box): x' + lvlK.toFixed(3) + ' at level ' + zoneLevel + ' with the gem at level ' + minionGem + (zoneLevel !== ch.level ? ' (the Tooltip DPS is read at your own level, ' + ch.level + ', as the game shows it in the hub)' : '') + '. It makes up for the gap between the monsters there (taken halfway to your own level) and the gem, so a higher gem level gets less of it. Set the Monster level box to the Rupture you run: the game shows this number for where you stand (in the hub, your own level). The game\'s own rule (developer\'s formulas file), checked against the game log in the hub and Ruptures 31 to 69 (11 Nov 2026).');
    if (specInc) res.notes.push('Increased damage of the summon skill itself: ' + Math.round(specInc) + '% (its supports and lines that name Minion skills). It multiplies the increased Minion Damage (game log, 11 Nov 2026).');
    if (soloK !== 1) res.notes.push('One golem: each +1 to maximum minions it cannot use gives it 30% more damage, x' + soloK.toFixed(1) + ' here (game log, 11 Nov 2026).');
    if (kind !== 1) res.notes.push('Harmony: ' + kinds + ' kind' + (kinds > 1 ? 's' : '') + ' of minion on your bar, ' + Math.round((kind - 1) * 100) + '% more damage.');
    if (shotRepeats) res.notes.push('Multistrike on ' + sk.Name + ': each blow strikes ' + strikes + ' times at Multistrike\'s ' + (is070(GD) ? 56 : 52) + '% less (the mage throws a bolt for each repeat; game log, 2 Dec 2026). The game\'s panel shows one of them, so the Tooltip DPS counts one strike and the DPS against the enemy all ' + strikes + ' (in-game tooltip, 3 Dec 2026).');
    if (golem && (golem.more > 0 || golem.speed > 0)) res.notes.push('Your ' + golem.name + ' blesses minions near it, itself included (counted, as the game\'s panel does): ' + golem.text + '.');
    else if (golem && is088(GD)) res.notes.push('Your ' + golem.name + '\'s blessing: ' + golem.text + '.');
    if (army && (army.parts.length > 1 || army.total > AR.full)) {
      const standing = Math.min(AR.total, army.total);
      res.notes.push('Your army: ' + army.parts.map(p => p.n + ' ' + p.name).join(', ') + ' (' + army.total + ' in all' + (army.total > AR.total ? ', at most ' + AR.total + ' stand: past that your oldest go, counted here as each kind losing its share' : '') + ').' + (armyK < 1 ? ' Past ' + AR.full + ' each minion adds ' + (AR.past === 0.5 ? 'half' : AR.past + ' of') + ' a minion of damage, so every blow deals x' + armyK.toFixed(3) + ' (' + armyBodies(GD, standing).toFixed(1) + ' minions of damage from ' + standing + ').' : ''));
    }
    res.minion.army = army ? { total: army.total, k: armyK } : null;




    {
      const A = ailRules(GD) || {};
      let pChance = 0, dotMulti = 0, pRing = 0, pInc = 0, pMore = 1;
      let minionAilDur = (attr && attr.Int || 0) / 10 * (H.IntAilmentDurPer10 || 0); // the hero's ailment duration (see minionPoisonSec)
      for (const m of pickMods(mods, 'AilmentDuration', 'Inc')) if (!m.local && splitTags(m.tags).conds.every(c => tags.has(lc(c)))) minionAilDur += m.v;




      const engShare74 = ruleNum(GD, 'r74.MINIONENG.Share', 0.5); // the r74 engine share the switch names (read even where the engine supports rule is off)

      const mantle = modsOf(mods, 'MinionEngineShare').filter(m => m.stat === 'MinionEngineShare' && m.mode === 'Flat').reduce((s, m) => (use(m, 'minion poison'), s + m.v / 100), 0);
      const physShare = bSwitch(GD, 'r113.META.bMinionPoisonPhys113', false) ? Math.min(1, engShare74 + mantle) : 1;
      const elig = ((hit.Poison ? hit.Poison.avg : 0) + (hit.Physical ? hit.Physical.avg * physShare : 0)) * critFactor;





      const minionPoisonSec = (A.PoisonSeconds || 2) * Math.max(0.1, 1 + engShare74 * minionAilDur / 100);
      if (A.bEnabled && A.bMinionAilments && hit.Poison && elig > 0) {
        pChance = A.PoisonChance || 0;


        const fitsSkill = m => splitTags(m.tags).conds.every(c => tags.has(lc(c)));





        const incAil119 = apiBuildAtLeast(GD, 119, '2026-12-18T00');
        const hostDotK = sw119(GD, 'bHostDot119') ? Math.min(1, 0.5 + modsOf(mods, 'MinionEngineShare').filter(m => m.stat === 'MinionEngineShare' && m.mode === 'Flat').reduce((s, m) => s + m.v / 100, 0)) : 1;
        for (const m of mods) {
          const own = String(m.key || '').startsWith('support:');
          if (!own && (m.local || m.key === 'engine' || !fitsSkill(m))) continue;
          if (m.stat === 'PoisonChance' && m.mode === 'Flat') { pChance += m.v; use(m, 'minion poison chance'); }
          else if (m.stat === 'DotMulti' && m.mode === 'Flat') {
            const t = splitTags(m.tags).types;
            if (own || !t.length || t.includes('Poison')) { dotMulti += own ? m.v : m.v * hostDotK; use(m, 'minion poison'); }
          } else if (!own && (m.stat === 'DotDamage' || m.stat === 'PoisonDamage') && (m.mode === 'Inc' || m.mode === 'More') && !auditOff('minionpoisoninc')) {
            const t = splitTags(m.tags);
            if (t.types.length && !t.types.includes('Poison')) continue;
            if (m.mode === 'Inc') { if (!incAil119) continue; pInc += m.v; }
            else if (m.stat === 'PoisonDamage' && t.conds.some(c => lc(c) === 'minion')) pMore *= 1 + m.v / 100;
            else continue;
            use(m, 'minion poison');
          }
        }
        if (minionPoolK > 0) pInc /= minionPoolK;


        pChance = apiBuildAtLeast(GD, 102, '2026-12-04T12') ? Math.max(0, pChance) : clamp(pChance, 0, 100);




        if (golem && golem.parts && golem.parts.EnemyPoisonChance > 0) pRing = golem.parts.EnemyPoisonChance;
      }


      const entKeep = res.entropy && res.entropy.share > 0 ? 1 - res.entropy.share : 1;
      const row = { name: sk.Name, lay: hitsPerSec * gcPace * (pChance + pRing) / 100, stack: elig * entKeep * gcMore * patientK * (A.PoisonFracPerSec || 0) * Math.max(0, 1 + dotMulti / 100) * Math.max(0, 1 + pInc / 100) * pMore * armyK };
      res.minion.poisonRow = row;






      if (row.lay > 0 && row.stack > 0 && !o.armyProbe && res.minionPanel) {
        const pStacks = Math.min(poisonCap(GD), row.lay / gcPace * pChance / (pChance + pRing) * sheetK * minionPoisonSec); // the hover: unrallied, without the Venom Golem's blessing
        const pPanel = pStacks * row.stack / entKeep / gcMore / patientK / critFactor * res.minionPanel.hubK * rallyAvgK;
        res.minionPanel.poison = pPanel; res.minionPanel.stacks = pStacks;
        res.panelDps += pPanel * (res.minionPanel.dotK || 1);
      }
      const rows = [row].concat(army && !oneKind ? army.parts.map(p => p.poison).filter(p => p && p.lay > 0) : []).filter(p => p.lay > 0 && p.stack > 0);
      if (row.lay > 0 && row.stack > 0 && !o.armyProbe) {
        const dur = minionPoisonSec, cap = userPoisonCap(GD, o);
        const R = rows.reduce((a, p) => a + p.lay, 0);
        let left = cap, plain = 0, mine = 0, myStacks = 0;
        for (const p of rows.slice().sort((a, b) => b.stack - a.stack)) {
          const n = Math.min(left, p.lay * dur); left -= n; plain += n * p.stack;
          if (p === row) { mine = n * p.stack; myStacks = n; }
        }
        const stacks = cap - left;
        const remain = R * dur > cap ? dur - cap / R / 2 : dur / 2;
        const one = takenRule(GD, isBoss);
        const taken = A.bPoisonTakesDamageTaken ? curseTakenK(activeCurses, 'Poison', true, one, gExtra, curseOpts(GD)) : 1; // true: dot lines (Sentence of Rot) count on the ticks, as dotTakenFor does for the hero
        const poisonDps = mine * taken;
        let burstPct = 0; for (const m of pickMods(mods, 'PoisonBurst76', 'Flat')) { burstPct += m.v; use(m, 'minion poison burst'); }
        const every = Math.max(1, ruleNum(GD, 'r76.UNIQUES.Every', 12));
        const burstAll = burstPct > 0 ? R / every * burstPct / 100 * plain * remain * taken : 0;
        const burstDps = burstAll * row.lay / R;

        res.poisonDps = poisonDps + (burstUsesUp(GD) ? 0 : burstDps);
        res.totalDps += res.poisonDps;
        res.ailments.poison = { chance: pChance + pRing, eligible: elig, duration: dur, tipDuration: dur, virulence: false, perStack: row.stack, stacks: myStacks, stacksRaw: row.lay * dur, cap, panelStacks: myStacks, inc: pInc, more: pMore, dps: res.poisonDps, burstDps, burstPct, perHitTotal: row.stack * dur, army: { rate: R, stacks, plain: plain * taken, hold: plain * remain, burst: burstAll, kinds: rows.length } };
        res.notes.push('Minion poison: ' + Math.round(pChance + pRing) + '% of blows poison' + (pRing ? ' with the Venom Golem\'s +' + Math.round(pRing) + '% (Guardian Post fights, 11 Dec 2026; the game\'s tooltip leaves it out)' : '') + ' (' + row.lay.toFixed(1) + ' a second), each stack ' + Math.round(row.stack).toLocaleString('en-US') + ' a second for ' + dur + ' s' + (pInc || pMore !== 1 ? ' (' + (pInc ? Math.round(pInc) + '% increased' : '') + (pInc && pMore !== 1 ? ', ' : '') + (pMore !== 1 ? 'x' + pMore.toFixed(2) + ' more' : '') + ')' : '') + '. ' + (rows.length > 1 ? 'Your whole army lays ' + R.toFixed(0) + ' a second on one enemy' : 'That is ' + R.toFixed(0) + ' a second on one enemy') + (R * dur > cap ? ', more than its ' + cap + ' stacks can hold: the strongest stay, ' + myStacks.toFixed(1) + ' of them from ' + sk.Name : ', ' + myStacks.toFixed(1) + ' stacks from ' + sk.Name) + ' = ' + Math.round(poisonDps).toLocaleString('en-US') + ' DPS. Fitted to one Training Post test (game log, 14 Nov 2026).' + (res.minionPanel && res.minionPanel.poison > 0 ? ' The game\'s panel counts ' + Math.round(res.minionPanel.poison).toLocaleString('en-US') + ' of poison: ' + res.minionPanel.stacks.toFixed(1) + ' stacks at the panel\'s hit rate, without crit or curses (in-game tooltip, 3 Dec 2026).' : ''));
        if (burstPct > 0) res.notes.push('Poison burst: every ' + every + 'th poison the army lays (' + (R / every).toFixed(1) + ' bursts a second) hits for ' + Math.round(burstPct) + '% of the ' + shownN(GD, plain * remain) + ' the stacks still hold = ' + shownN(GD, burstAll) + ' DPS for the whole army, ' + shownN(GD, burstDps) + (burstUsesUp(GD) ? ' of it brought forward for ' + sk.Name + '\'s share of the poisons laid. Patch 80: the burst uses up those poisons, so it adds no damage on a lasting target.' : ' of it counted here (' + sk.Name + '\'s share of the poisons laid). The Training Post log gave about the same (14 Nov 2026).'));
      }
    }


    {
      const A = ailRules(GD) || {};
      const fireAvg = hit.Fire ? hit.Fire.avg : 0;
      let iChance = 0, iDot = 0, iMore = 1;
      if (A.bEnabled && A.bMinionAilments && fireAvg > 0 && A.IgniteFrac && A.IgniteSeconds) {
        iChance = A.IgniteChance || 0;
        const fitsSkill = m => splitTags(m.tags).conds.every(c => tags.has(lc(c)));
        for (const m of mods) {
          const own = String(m.key || '').startsWith('support:');
          if (!own && (m.local || m.key === 'engine' || !fitsSkill(m))) continue;
          if (m.stat === 'IgniteChance' && m.mode === 'Flat') { iChance += m.v; use(m, 'minion ignite chance'); }
          else if (m.stat === 'DotMulti' && m.mode === 'Flat') { const t = splitTags(m.tags).types; if (own || !t.length || t.includes('Fire') || t.includes('Ignite')) iDot += own ? m.v : m.v * (sw119(GD, 'bHostDot119') ? Math.min(1, 0.5 + modsOf(mods, 'MinionEngineShare').filter(x => x.stat === 'MinionEngineShare' && x.mode === 'Flat').reduce((s, x) => s + x.v / 100, 0)) : 1); } // Patch 119 host share, as for poison above
          else if (own && m.stat === 'IgniteDamage' && m.mode === 'More') { iMore *= 1 + m.v / 100; use(m, 'minion ignite'); }
        }
        iChance = clamp(iChance, 0, 100);
      }
      const irow = { name: sk.Name, lay: hitsPerSec * iChance / 100, burn: fireAvg * critFactor * A.IgniteFrac / A.IgniteSeconds * Math.max(0, 1 + iDot / 100) * iMore * armyK };
      res.minion.igniteRow = irow;

      if (irow.lay > 0 && irow.burn > 0 && !o.armyProbe && res.minionPanel) {
        const burning = Math.min(1, irow.lay * sheetK * A.IgniteSeconds);
        res.minionPanel.ignite = burning * irow.burn * res.minionPanel.hubK * rallyAvgK; res.minionPanel.igniteBurning = burning;
        res.panelDps += res.minionPanel.ignite;
      }
      if (irow.lay > 0 && irow.burn > 0 && !o.armyProbe && !dismissed) {
        const rows = [irow].concat(army && !oneKind ? army.parts.map(p => p.ignite).filter(p => p && p.lay > 0 && p.burn > 0) : []);
        const dur = A.IgniteSeconds, R = rows.reduce((a, p) => a + p.lay, 0), mu = R * dur;
        const top = rows.reduce((a, p) => p.burn > a.burn ? p : a, rows[0]);
        const meanBurn = rows.reduce((a, p) => a + p.lay * p.burn, 0) / R;
        const kPct = is079(GD) ? p80(GD, 'r103.AILMENTS.KindlePct103', 25) : 0;
        const feeds = kPct > 0 ? feedsOnTop(mu, ruleNum(GD, 'r103.AILMENTS.KindleMax103', 20)) : 0;
        const burningAll = (1 - Math.exp(-mu)) * top.burn, kindleAll = feeds * kPct / 100 * meanBurn;
        const one = takenRule(GD, isBoss);
        const fireTaken = bSwitch(GD, 'r113.META.bFireTaken120', false) ? ruleNum(GD, 'r113.META.fFireTakenIgnite120', 0) : 0;
        const tickK = curseTakenK(activeCurses, null, true, one, gExtra, curseOpts(GD)) * (1 + fireTaken);
        const mine = (top === irow ? burningAll : 0) + kindleAll * irow.lay / R;
        res.igniteDps = mine * tickK;
        res.totalDps += res.igniteDps;
        res.ailments.ignite = { panelBurning: res.minionPanel && res.minionPanel.igniteBurning || 0, panelKindle: 0, chance: iChance, perIgnite: irow.burn, lay: irow.lay, duration: dur, burning: top === irow, feeds, kindlePct: kPct, army: { rate: R, burning: burningAll * tickK, kindle: kindleAll * tickK, kinds: rows.length }, dps: res.igniteDps };
        res.notes.push('Minion ignite: ' + Math.round(iChance) + '% of blows ignite (' + irow.lay.toFixed(1) + ' a second), each burning ' + shownN(GD, irow.burn) + ' a second for ' + dur + ' s. ' + (rows.length > 1 ? 'Your army lays ' + R.toFixed(1) + ' a second on one enemy: the strongest (' + top.name + ') burns, ' : 'The strongest burns, ') + feeds.toFixed(1) + ' more feed it as Kindle (' + kPct + '% of their burn each); ticks x' + tickK.toFixed(2) + ' (your curses\' general and DoT lines, and Ignited enemies take ' + Math.round(fireTaken * 100) + '% more from Ignite). ' + sk.Name + '\'s part: ' + shownN(GD, res.igniteDps) + ' DPS. The game counts minion ignite (launch log "SumDot30", 11 Dec 2026); the size follows your own ignite\'s rules, not checked on a minion in game.');
      }
    }
    if (ruthK > 1) res.notes.push('Ruthless: every third blow deals ' + Math.round(ruthPct * 3) + '% more physical damage, averaged into the DPS (x' + ruthK.toFixed(3) + '); the hit above leaves it out, as the game\'s panel does.');





    if (res.entropy && res.entropy.share > 0 && res.panelDps > 0) {
      const e = res.entropy, shown = 1 - e.share + e.share * Math.max(0, 1 + e.multi / 100) * e.more;
      res.panelDps *= shown; e.panelShown = shown;
    }
    return res;
  }





  const probeOpts = o => { const ho = Object.assign({}, o, { _barProbe: true, _panelPass: true, _risen: true, barShock: false });
    for (const k of ['supportsOverride', 'gemLevel', 'projOnTarget', 'totemCount', 'hitsPerSecOverride', 'castsPerSecOverride', 'conduit', 'coc', 'cocSource', '_col', '_kindle']) delete ho[k]; return ho; };
  function minionsHeld(GD, ch, o) {
    if (o._barProbe || o.armyProbe) return 0;
    const sid = (ch.hotbar || []).find(id => { const k = GD.skills[lc(id)]; return k && isSummon(k) && k.Minion && k.Minion.MonsterId && k.SpellMin; });
    if (!sid) return 0;
    const r = calcSkill(GD, ch, sid, probeOpts(o));
    return r && r.minion ? (r.minion.army && r.minion.army.total > 0 ? r.minion.army.total : r.minion.alive) || 0 : 0;
  }
  function totemsHeld(GD, ch, o) {
    if (o._barProbe || o.armyProbe) return 0;
    let n = 0;
    for (const id of new Set((ch.hotbar || []).filter(Boolean))) {
      const k = GD.skills[lc(id)]; if (!k) continue;
      const so = (ch.sockets || []).find(s => lc(s.skill) === lc(id));
      if (!((k.Totem && k.Totem.Interval > 0) || (so && (so.supports || []).some(x => ['totem_support', 'arrow_totem'].includes(lc(String(x).replace('@granted', ''))))))) continue;
      const r = calcSkill(GD, ch, id, probeOpts(o));
      if (r && r.totem && r.totem.count > 0) n += r.totem.count;
    }
    return n;
  }






  function woePerMinionK(GD, mods, minions, use, res) {
    const lines = pickMods(mods, 'WoeEffectPerMinion', 'Flat');
    if (!lines.length) return 1;
    const per = lines.reduce((s, m) => s + (+m.v || 0), 0);
    const tx = (lines.find(m => m.text) || {}).text || ((GD.nodes || {}).r113_persona_necr_hollowcrown || {}).Text || '';
    const cm = /at most (\d+(?:\.\d+)?)%|(\d+(?:\.\d+)?)% at most/i.exec(tx), cap = cm ? +(cm[1] || cm[2]) : tx ? Infinity : 20;
    const pct = Math.min(cap, per * Math.max(0, minions));
    lines.forEach(m => use(m, pct > 0 ? 'Woes stronger per minion' : 'Woes stronger per minion: no minions on your bar'));
    if (pct > 0) res.notes.push('Your Woes are ' + +pct.toFixed(1) + '% stronger: ' + per + '% for each of your ' + minions + ' minions' + (per * minions > cap ? ', at most ' + cap + '%' : '') + ' (the summons on your bar, counted as standing). Best guess from the line\'s text; not checked in game.');
    return 1 + pct / 100;
  }
  function armyBodies(GD, n) { const a = armyRule(GD); return Math.min(n, a.full) + a.past * Math.max(0, n - a.full); }



  function armyCount(GD, ch, sk, alive, o) {
    const parts = [{ name: sk.Name, n: alive }];
    const seen = new Set([sk]);
    for (const id of ch.hotbar || []) {
      const k = GD.skills[lc(id)];
      if (!k || seen.has(k) || !k.Minion || !k.Minion.MonsterId) continue;




      if (!isSummon(k)) {
        seen.add(k);
        const lv = (ch.gemLevels || {})[lc(id)] || (ch.gemLevels || {})[id] || 1;
        parts.push({ name: k.Name + ' (risen)', n: (k.Minion.Cap || k.Minion.Count || 1) + (k.Minion.PerLevels || []).filter(l => lv >= l).length });
        continue;
      }
      seen.add(k);




      const po = Object.assign({}, o, { armyProbe: true, barShock: false });
      delete po.supportsOverride; delete po.gemLevel; delete po.castsPerSecOverride; delete po.hitsPerSecOverride;
      const r = calcSkill(GD, ch, id, po);
      const n = r.minion ? r.minion.alive : (k.Minion.GolemAuras ? 1 : (k.Minion.Cap || k.Minion.Count || 1));
      parts.push({ name: k.Name, n, poison: r.minion ? r.minion.poisonRow : null, ignite: r.minion ? r.minion.igniteRow : null }); // its poisons and ignites, for the army's shared stacks / burn
    }
    return { total: parts.reduce((a, p) => a + p.n, 0), parts };
  }






  function hallowedSources(GD, ch, mods, consecrated, still) {
    const out = [];
    const home = String((GD.rules || {})['r98.META.sHallowHome74'] || 'Paladin').toLowerCase();
    const off = lc(ch.classId || '') === home ? 1 : ruleNum(GD, 'r98.META.fHallowOff74', 0.5);
    const ids = new Set([...(ch.hotbar || []), ...(ch.sockets || []).map(s => s.skill)].filter(Boolean).map(lc));
    if (consecrated && GD.skills.consecrated_ground) ids.add('consecrated_ground');
    for (const id of ids) {
      const g = (GD.skills[id] || {}).Ground;
      if (g && g.HallowedTakenPct > 0) out.push({ name: GD.skills[id].Name, taken: g.HallowedTakenPct * off, crit: (g.HallowedCrit || 0) * off, half: off !== 1 });
    }
    const rules = (GD.dragon || {}).rules || {};
    const flags = new Set(); for (const m of mods || []) if (m.stat === 'Dragonling') (m.tags || []).forEach(t => flags.add(t));
    for (const [k, r] of Object.entries(rules)) if (r && r.TakenPct > 0 && flags.has('Asc71_' + k)) {
      out.push({ name: k.replace(/([a-z])([A-Z])/g, '$1 $2'), taken: r.TakenPct, crit: r.Crit || 0, half: false });
    }






    const pyreH = (mods || []).find(m => m.stat === 'Keystone' && (m.tags || []).includes('PyreHallows'));
    if (pyreH && ids.has('pyre_of_faith')) {
      const tk = /take (\d+(?:\.\d+)?)% more damage/i.exec(pyreH.text || ''), cr = /\+(\d+(?:\.\d+)?)% chance to be critically/i.exec(pyreH.text || '');
      out.push({ name: "The Pilgrim's Pyre (Pyre of Faith)", taken: tk ? +tk[1] : 10, crit: cr ? +cr[1] : 5, half: false });
    }
    if (still !== false && is086(GD) && (mods || []).some(m => m.stat === 'HallowStill')) {
      const t = (((GD.nodes || {}).r113_persona_pala_stride || {}).Text || '');
      const tk = /take (\d+(?:\.\d+)?)% more damage/i.exec(t), cr = /\+(\d+(?:\.\d+)?)% (?:chance to critically|critical strike chance)/i.exec(t);
      out.push({ name: 'Hallowed Stand', taken: tk ? +tk[1] : 10, crit: cr ? +cr[1] : 10, half: false });
    }
    return out;
  }





  function golemBlessing(GD, ch, sk, o, mods, attr) {
    if (o.golemAura === false || (o.off && o.off.has('golemaura'))) return null; // 'golemaura': a kept tooltip read while the game's sheet had no blessing ("aura 1.000")
    const isG = id => { const k = GD.skills[lc(id)]; return k && k.Minion && k.Minion.GolemAuras; };
    const p88 = is088(GD);
    const gid = p88 && isG(sk.Id) && ch.hotbar.some(id => lc(id) === lc(sk.Id)) ? sk.Id : ch.hotbar.find(isG);
    if (!gid) return null;
    const g = GD.skills[lc(gid)];
    const sups = lc(gid) === lc(sk.Id) && o.supportsOverride ? o.supportsOverride : ((ch.sockets.find(s => lc(s.skill) === lc(gid)) || {}).supports || []);
    let el = null;
    if (!p88) for (const id of sups) {
      const sp = GD.supports[lc(id)]; if (!sp || el) continue;
      for (const m of sp.Mods || []) {
        const types = splitTags(m.Tags || []).types;


        const to = m.Stat === 'Convert' ? (types[1] || types[0]) : m.Stat === 'DamageAsExtra' ? types[1] : m.Stat === 'AddedDamage' ? types[0] : null;
        if (to && to !== 'Physical') { el = to; break; }
      }
    }

    const brutal = !p88 && sups.some(id => ((GD.supports[lc(id)] || {}).Mods || []).some(m => isNoElem({ stat: m.Stat, mode: m.Mode, tags: m.Tags })));
    if (brutal && ELEMENTS.includes(el)) el = null;
    const a =(g.Minion.GolemAuras || {})[el || 'Default'];
    const DMG = ['MinionDamage', 'MinionSpeed', 'EnemyTaken'];
    if (!a || (!p88 && !DMG.includes(a.Stat))) return null;
    const name = p88 ? lc(g.Name || 'golem') : el === 'Fire' ? 'flame golem' : el === 'Lightning' ? 'storm golem' : el === 'Poison' ? 'venom golem' : 'golem';


    const gh = modsOf(mods || NO_MODS, 'GolemAuraStack76').filter(m => m.stat === 'GolemAuraStack76').reduce((x, m) => x + (m.v || 0), 0);



    const gBase = is085(GD) ? ruleNum(GD, 'r108.CURSE.GolemBlessBase', 0.5) : is084(GD) ? 0.7 : 1;
    let grow = 1;
    if (gBase < 1) {
      let incs = attr ? Math.min(50, (attr.Int || 0) / 10 * (GD.scaling.Hero.IntMinionDamagePer10 || 0)) : 0;
      for (const st of ['MinionDamage', 'MinionLife']) for (const m of pickMods(mods || NO_MODS, st, 'Inc')) if (!String(m.key || '').startsWith('support:')) incs += m.v || 0;
      grow = gBase + (1 - gBase) * clamp(incs / 100, 0, 1);
    }




    let golems = 1;
    if (gh && is086(GD) && bSwitch(GD, 'r80.TRUST.bAllGolems', true)) {
      for (const m of modsOf(mods || NO_MODS, 'MinionCap')) if (m.stat === 'MinionCap' && (m.tags || []).some(t => lc(t) === 'fire_golem')) golems += m.v || 0;
      golems = Math.max(1, Math.round(golems));
    }


    const k1 = grow * (1 + gh / 100);
    const parts = {};
    for (const [s, n] of p88 ? [['Stat', 'Value'], ['Stat2', 'Value2'], ['Stat3', 'Value3']] : [['Stat', 'Value']]) {
      if (!a[s]) continue;
      parts[a[s]] = (a[n] || 0) * k1 * (['EnemyShock', 'EnemyChill'].includes(a[s]) ? 1 : golems);
    }






    const lent = [];
    if (p88 && bSwitch(GD, 'r80.TRUST.bAllGolems', true) && !pickMods(mods || NO_MODS, 'MinionOneKind', 'Flat').length) {
      for (const id of new Set((ch.hotbar || []).filter(Boolean).map(lc))) {
        if (id === lc(gid) || !isG(id)) continue;
        const a2 = (GD.skills[id].Minion.GolemAuras || {}).Default; if (!a2) continue;
        for (const [st, n] of [['Stat', 'Value'], ['Stat2', 'Value2'], ['Stat3', 'Value3']]) {
          if (!a2[st]) continue;
          const x = (a2[n] || 0) * k1;
          parts[a2[st]] = ['EnemyShock', 'EnemyChill'].includes(a2[st]) ? Math.max(parts[a2[st]] || 0, x) : (parts[a2[st]] || 0) + x;
        }
        lent.push(GD.skills[id].Name);
      }
    }
    const stat = DMG.find(s => parts[s] > 0) || a.Stat;
    const v = parts[stat] || 0;
    const f = x => +x.toFixed(2);
    const SAY = { MinionDamage: x => 'minions near it deal ' + f(x) + '% more damage', MinionSpeed: x => 'minions near it are ' + f(x) + '% faster', EnemyTaken: x => 'enemies near it take ' + f(x) + '% more damage', EnemyShock: x => 'hits shock enemies near it for ' + f(x) + '% more damage taken', EnemyChill: x => 'enemies near it are chilled ' + f(x) + '%', LifeRegenPct: x => 'you regenerate ' + f(x) + '% of your life a second near it (not simmed)', GolemRedirect: x => 'it takes ' + f(x) + '% of the damage of hits you take near it (not simmed)', ArmourPct: x => 'you have ' + f(x) + '% more armour near it (against hits only; armour engines read your sheet armour without it)', EnemyDealtLess: x => 'enemies near it deal ' + f(x) + '% less damage (not simmed)', EnemyDeathBurst: x => 'enemies dying near it burst for ' + f(x) + '% of their life as Fire (not simmed)', EnemyPoisonChance: x => f(x) + '% poison chance (not simmed)' };
    const text = Object.entries(parts).map(([s, x]) => (SAY[s] || (y => s + ' ' + f(y)))(x)).join(', ');
    return { element: el, stat, v, parts, more: parts.MinionDamage || 0, speed: parts.MinionSpeed || 0, taken: parts.EnemyTaken || 0, shock: parts.EnemyShock || 0, chill: parts.EnemyChill || 0, id: gid, grow, golems, lent, name: name + (lent.length ? ' + ' + lent.join(', ') : '') + (golems > 1 ? ' x' + golems + ' golems' : '') + (gh ? ' (Golemheart +' + gh + '%)' : '') + (grow < 1 ? ' (blessing at ' + Math.round(grow * 100) + '% strength: under 100% increased minion damage and life)' : ''), text };
  }

  function earlyDamage(cls, level) {
    if (!cls.EarlyDamagePct) return 1;
    const full = cls.EarlyDamageFullToLevel || 0, end = cls.EarlyDamageEndLevel || 0;
    if (level <= full) return 1 + cls.EarlyDamagePct / 100;
    if (level >= end) return 1;
    return 1 + cls.EarlyDamagePct / 100 * (end - level) / Math.max(1, end - full);
  }




  function heroMaxLife(GD, ch, mods, attr) {
    const H = GD.scaling.Hero || {};
    let flat = 0, inc = 0, more = 1;
    for (const m of mods) {
      if (splitTags(m.tags).conds.length) continue;
      if (m.stat === 'Life') { if (m.mode === 'Flat') flat += m.v; else if (m.mode === 'Inc') inc += m.v; else if (m.mode === 'More') more *= 1 + m.v / 100; }
      else if (m.stat === 'DexLife' && m.mode === 'Flat') flat += m.v * (attr.Dex || 0) / 10;
    }



    const base = (H.LifeBase || 130) + (H.LifePerLevel || 11.5) * Math.max(0, (ch.level || 1) - 1) + (H.LifePerStr || 0.5) * (attr.Str || 0) + flat;
    return base * Math.max(0, 1 + inc / 100) * more;
  }






  const QUALITY_CAP = 999;
  const armourQuality = (it, b) => b && !b.DamageMin ? Math.max(0, Math.min(QUALITY_CAP, +it.quality || 0)) : 0;
  const gradeMult = g => g > 0 ? 0.85 + 0.40 * Math.pow(Math.min(100, g) / 100, 1.5) : 1;



  const itemGrade = (GD, it) => it && it.unique && it.unique !== 'None' && apiBuildAtLeast(GD, 102, '2026-12-04T12') ? 0 : (it ? it.grade : 0);





  function gemPlayLevel(GD, sk, ch, attr, own) {
    const G = GD.scaling.Gem || {}, CL = G.CharLevelForGemLevel || [];
    if (!sk || sk.Kind !== 'Gem' || !CL.length || !(own > 1)) return null;
    const homes = sk.HomeClasses; if (!homes) return null; // game data without gem_homes.json: no rule
    const offClass = !homes.some(c => lc(c) === lc(ch.classId));



    const util117 = (sk.Tags || []).some(t => ['Movement', 'Aura', 'Cry', 'Banner'].includes(t)) || dealsNoHits(sk);
    const held117 = !offClass && isG117(GD, sk) && !util117;
    if (!offClass && !held117 && apiBuildAtLeast(GD, 95, '2026-11-27T23')) return { level: own, offClass };



    if (offClass && apiBuildAtLeast(GD, 95, '2026-11-27T23')) {
      const tags = sk.Tags || [], cls = GD.classes[lc(ch.classId)] || {};
      const grown = ['Str', 'Dex', 'Int'].find(a => (cls[a + 'PerLevel'] || 0) >= 2);
      const util = tags.some(t => ['Movement', 'Aura', 'Cry', 'Banner'].includes(t)) || dealsNoHits(sk);
      const share = util ? 0.35 : grown && sk.Attribute === grown ? 0.5 : 0.75;
      const curve = (G.ReqBase || 0) + (G.ReqPerCharLevel || 0) * ((ch.level || 1) - (G.ReqLevelOffset || 0));
      const weights = sk.Requires && Object.keys(sk.Requires).length ? sk.Requires : { [sk.Attribute || 'Int']: 100 };
      for (const [at, w] of Object.entries(weights)) {
        const need = Math.round(share * curve * w / 100);
        if (need >= (G.ReqMinimum || 0) && need > (attr[at] || 0)) return { level: 1, offClass, waits: true, share, attr: at, need, have: attr[at] || 0 };
      }
      return { level: own, offClass, share };
    }
    const move = (sk.Tags || []).includes('Movement');
    const floor = offClass ? (move ? (G.OffClassMoveReqFloor || 0) : (G.OffClassReqFloor || 0)) : 0;
    const weights = sk.Requires && Object.keys(sk.Requires).length ? sk.Requires : { [sk.Attribute || 'Int']: 100 };
    const need = (L, w) => { const v = ((G.ReqBase || 0) + (G.ReqPerCharLevel || 0) * ((CL[Math.min(L, CL.length) - 1] || 1) - (G.ReqLevelOffset || 0)) + floor) * w / 100; return v < (G.ReqMinimum || 0) ? 0 : v; };
    let level = 1, short = null;
    for (let L = 2; L <= own; L++) {
      const miss = Object.entries(weights).find(([a, w]) => need(L, w) > (attr[a] || 0));
      if (miss) { short = { attr: miss[0], need: Math.round(need(L, miss[1])), have: attr[miss[0]] || 0 }; break; }
      level = L;
    }
    return short ? Object.assign({ level, offClass }, held117 ? { held: true } : {}, short) : { level: own, offClass };
  }



  const evasionBase = level => level > 0 ? 12 + 3 * level : 0;
  const noEvasion = mods => modsOf(mods, 'Keystone').some(m => m.stat === 'Keystone' && m.mode === 'Flag' && (m.tags || []).includes('NoEvasion'));
  function defenceTotal(GD, ch, mods, attr, stat) {
    const H = GD.scaling.Hero || {};
    const plain = m => !splitTags(m.tags).conds.length;




    if (stat === 'Evasion' && noEvasion(mods)) return 0;


    if (stat === 'EnergyShield' && modsOf(mods, 'Keystone').some(m => m.stat === 'Keystone' && m.mode === 'Flag' && (m.tags || []).includes('NoEnergyShield113'))) return 0;
    if (stat === 'Life') return heroMaxLife(GD, ch, mods, attr);
    if (stat === 'Block') {
      let b = 0;
      for (const it of ch.items || []) { const base = GD.bases[lc(it.base)]; if (base && base.Block) b += base.Block; }
      b += modsOf(mods, 'Block').filter(m => m.stat === 'Block' && m.mode === 'Flat' && plain(m)).reduce((x, m) => x + m.v, 0);



      const pips = (H.AttrPipAt || []).filter(t => (attr.Str || 0) >= t).length;
      if (pips) b += (H.BulwarkBlock || [])[pips - 1] || 0;




      const maxAdj = modsOf(mods, 'MaxBlock113').filter(m => m.mode === 'Flat' && plain(m)).reduce((x, m) => x + m.v, 0);




      return clamp(b, 0, (H.BlockMax || 75) + maxAdj);
    }
    let attrInc = { Armour: (H.StrArmourPctPer10 || 0) * (attr.Str || 0), Evasion: (H.DexEvasionPctPer10 || 0) * (attr.Dex || 0), EnergyShield: (H.IntEsPctPer10 || 0) * (attr.Int || 0) }[stat] / 10 || 0;



    if (stat === 'Evasion') { const less = modsOf(mods, 'DexEvasionGrantLess').reduce((x, m) => x + (m.v || 0), 0); if (less > 0) attrInc *= Math.max(0, 1 - less / 100); }




    if (stat === 'Armour' || stat === 'EnergyShield') { const less = modsOf(mods, stat === 'Armour' ? 'StrArmourGrantLess' : 'IntEsGrantLess').reduce((x, m) => x + (m.v || 0), 0); if (less > 0) attrInc *= Math.max(0, 1 - less / 100); }
    let flat = mods.filter(m => !m.local && m.stat === stat && m.mode === 'Flat' && plain(m)).reduce((x, m) => x + m.v, 0);



    if (stat === 'EnergyShield') flat += (H.EsPerInt79 || 0) * (attr.Int || 0);




    if (stat === 'Evasion') flat += (H.EvasionPerDex79 || 0) * (attr.Dex || 0) + evasionBase(ch.level);
    for (const it of ch.items || []) {
      const b = GD.bases[lc(it.base)]; if (!b || !b[stat]) continue;
      const key = 'item:' + it.slot, loc = mods.filter(m => m.local && m.key === key);
      const lf = loc.filter(m => m.stat === stat && m.mode === 'Flat').reduce((x, m) => x + m.v, 0);
      const li = loc.filter(m => m.mode === 'Inc' && (m.stat === stat || m.stat === 'Defences')).reduce((x, m) => x + m.v, 0);




      const ward = stat === 'Armour' && it.slot === 'Chest' && apiBuildAtLeast(GD, 110, '2026-12-09T17') ? modsOf(mods, 'ChestArmourMore113').reduce((x, m) => x + (m.mode === 'Flat' ? m.v || 0 : 0), 0) : 0;
      flat += (b[stat] * gradeMult(itemGrade(GD, it)) + lf) * (1 + (li + armourQuality(it, b)) / 100) * (1 + ward / 100);
    }




    const gi = mods.filter(m => !m.local && m.mode === 'Inc' && (m.stat === stat || m.stat === 'Defences') && plain(m)).reduce((x, m) => x + m.v, 0) + attrInc;
    const more = mods.filter(m => !m.local && m.mode === 'More' && m.stat === stat && plain(m)).reduce((x, m) => x * (1 + m.v / 100), 1);




    const evaAsEs = stat === 'EnergyShield' ? mods.filter(m => m.stat === 'EvasionAsEnergyShield113' && m.mode === 'Flat').reduce((x, m) => x + m.v, 0) : 0;
    const fromEva = evaAsEs ? evaAsEs / 100 * defenceTotal(GD, ch, mods, attr, 'Evasion') : 0;



    const manaAsEs = stat === 'EnergyShield' ? mods.filter(m => m.stat === 'ManaAsEnergyShield' && m.mode === 'Flat').reduce((x, m) => x + m.v, 0) : 0;
    const fromMana = manaAsEs ? manaAsEs / 100 * heroMaxMana(H, ch, mods, attr) : 0;
    return Math.max(0, flat * (1 + gi / 100) * more + fromEva + fromMana);
  }



  function weaponStats(GD, item, base, mods, use, extraBase, level) {
    const dmg = {}; DT.forEach(d => dmg[d] = [0, 0]);



    if (!base || !base.DamageMin) {
      const xb0 = extraBase || 0, lv = Math.max(1, +level || 45);
      dmg.Physical = [1.8 + 0.229 * lv + xb0, 6.4 + 0.451 * lv + xb0];
      return { name: 'Unarmed', dmg, aps: +((GD.scaling || {}).Hero || {}).UnarmedAps || 1.6, crit: GD.scaling.Hero.CritBase };
    }
    const key = 'item:' + item.slot;
    let physInc = 0, asInc = 0, critInc = 0;
    const added = {}; DT.forEach(d => added[d] = [0, 0]);



    const meleeBase = (base.Tags || []).includes('Melee');
    for (const m of mods) {
      if (!m.local || m.key !== key) continue;
      if (!meleeBase && (m.tags || []).includes('Melee113')) continue;
      const { types } = splitTags(m.tags);
      if (m.stat === 'Damage' && m.mode === 'Inc' && (!types.length || types.includes('Physical'))) { physInc += m.v; use(m, 'local'); }
      else if (m.stat === 'AddedDamage' && types.length) { added[types[0]][0] += m.v; added[types[0]][1] += m.v2; use(m, 'local'); }
      else if (m.stat === 'AttackSpeed' && m.mode === 'Inc') { asInc += m.v; use(m, 'local'); }
      else if (m.stat === 'CritChance' && m.mode === 'Inc') { critInc += m.v; use(m, 'local'); }
    }


    physInc += item.quality || 0;
    const xb = extraBase || 0;


    const gm = gradeMult(itemGrade(GD, item));
    dmg.Physical = [(base.DamageMin * gm + added.Physical[0]) * (1 + physInc / 100) + xb, (base.DamageMax * gm + added.Physical[1]) * (1 + physInc / 100) + xb];
    for (const d of DT) if (d !== 'Physical') dmg[d] = added[d];
    return { name: base.Name, dmg, aps: (base.AttacksPerSecond || 1) * (1 + asInc / 100), crit: (base.Crit || GD.scaling.Hero.CritBase) * (1 + critInc / 100), physInc, isStaff: lc(base.Class) === 'staff' };
  }

  function clone(p) { const o = {}; for (const k in p) o[k] = p[k].slice(); return o; }



  function listSkills(GD, ch, all) {
    const seen = new Set(); const out = [];
    const push = (id, where) => { if (!id || id === 'move' || seen.has(id) || !GD.skills[lc(id)]) return; seen.add(id); out.push({ id, where, name: GD.skills[lc(id)].Name }); };
    ch.hotbar.forEach(id => push(id, 'Hotbar'));
    ch.sockets.forEach(s => push(s.skill, 'Socketed'));
    const w = ch.items.find(i => i.slot === 'MainHand'); const wb = w && GD.bases[lc(w.base)];
    ch.gems.forEach(id => push(id, 'Owned gem'));
    if (all) for (const s of Object.values(GD.skills)) if (s.Kind !== 'Basic' && (s.SpellMin || (s.Tags || []).includes('Attack')) && !isSummon(s)) push(lc(s.Id), 'Other skills (not owned: gem level from your character level)');
    return out;
  }


  function statWeights(GD, ch, skillId, o, baseRes) {
    const base = baseRes.totalDps; if (!(base > 0)) return [];


    if (baseRes.minion) {
      const sk = GD.skills[lc(skillId)] || {};
      const oneOnly = !!(sk.Minion && sk.Minion.GolemAuras) && !apiBuildAtLeast(GD, 105, '2026-12-07'); // patch 105: an each-kind +1 adds a golem (minionSheet)
      const tests = [
        ['+1 to level of this gem', { Stat: 'SkillLevel', Mode: 'Flat', Tags: [], Value: 1 }],
        ['+20% increased Minion Damage', { Stat: 'MinionDamage', Mode: 'Inc', Tags: [], Value: 20 }],
        ['10% more Minion Damage', { Stat: 'MinionDamage', Mode: 'More', Tags: [], Value: 10 }],
        ['+10% increased Minion Speed', { Stat: 'MinionSpeed', Mode: 'Inc', Tags: [], Value: 10 }],
        ['10% more Minion Speed', { Stat: 'MinionSpeed', Mode: 'More', Tags: [], Value: 10 }],
        ...(oneOnly ? [] : [['+1 Minion Cap', { Stat: 'MinionCap', Mode: 'Flat', Tags: [], Value: 1 }]]),
        ['+50 Intelligence', { Stat: 'Int', Mode: 'Flat', Tags: [], Value: 50 }],
      ];
      return tests.map(([label, mod]) => {
        const r = calcSkill(GD, ch, skillId, Object.assign({}, o, { extra: (o.extra || []).concat([Object.assign({ src: 'What-if' }, mod)]) }));
        return { label, dps: r.totalDps, gain: r.totalDps / base - 1 };
      }).sort((a, b) => b.gain - a.gain);
    }
    const main = Object.keys(baseRes.hit).sort((a, b) => baseRes.hit[b].avg - baseRes.hit[a].avg)[0];
    const sp = baseRes.speed.stat;
    const tests = [
      ['+1 to level of this gem', { Stat: 'SkillLevel', Mode: 'Flat', Tags: [], Value: 1 }],
      ['+20% increased Damage', { Stat: 'Damage', Mode: 'Inc', Tags: [], Value: 20 }],
      ['+20% increased ' + main + ' Damage', { Stat: 'Damage', Mode: 'Inc', Tags: [main], Value: 20 }],
      ['10% more Damage', { Stat: 'Damage', Mode: 'More', Tags: [], Value: 10 }],
      ['+10% increased ' + (sp === 'CastSpeed' ? 'Cast' : 'Attack') + ' Speed', { Stat: sp, Mode: 'Inc', Tags: [], Value: 10 }],
      ['+30% increased Critical Strike Chance', { Stat: 'CritChance', Mode: 'Inc', Tags: [], Value: 30 }],
      ['+30% to Critical Strike Multiplier', { Stat: 'CritMulti', Mode: 'Flat', Tags: [], Value: 30 }],
      ['10% ' + main + ' Penetration', { Stat: 'Penetration', Mode: 'Flat', Tags: [main], Value: 10 }],
    ];
    if (baseRes.ailments.poison || baseRes.hit.Poison) {
      tests.push(['+20% increased Poison Damage (ailment)', { Stat: 'PoisonDamage', Mode: 'Inc', Tags: [], Value: 20 }]);
      tests.push(['+10% Damage over Time Multiplier', { Stat: 'DotMulti', Mode: 'Flat', Tags: [], Value: 10 }]);
      tests.push(['+10% chance to Poison', { Stat: 'PoisonChance', Mode: 'Flat', Tags: [], Value: 10 }]);
    }
    tests.push(['+50 Intelligence', { Stat: 'Int', Mode: 'Flat', Tags: [], Value: 50 }]);
    return tests.map(([label, mod]) => {
      const r = calcSkill(GD, ch, skillId, Object.assign({}, o, { extra: (o.extra || []).concat([Object.assign({ src: 'What-if' }, mod)]) }));
      return { label, dps: r.totalDps, gain: r.totalDps / base - 1 };
    }).sort((a, b) => b.gain - a.gain);
  }







  const FALLBACK_TEXT = {
    'RepeatOwnDamage.More': ['{n}% more Damage with each repeat', '{n}% less Damage with each repeat'],
    'HeraldEffect.Inc': ['{n}% increased effect of the extra Damage your Heralds grant', '{n}% reduced effect of the extra Damage your Heralds grant'],
    'ManaRegen.Flat': ['+{n} Mana Regeneration per second', '-{n} Mana Regeneration per second'],
  };
  const TRIGGER_WHEN = { Hit: 'On hit', SkillUse: 'When used', Block: 'When you Block', Roll: 'When you roll', Kill: 'On kill', Crit: 'On critical strike', Pulse: 'Every pulse', Cast: 'On cast' };
  const TRIGGER_SHAPE = { Nova: 'a nova', Eruption: 'the ground erupts', SkySwords: 'blades fall from the sky', DawnPillar: 'a pillar of light falls', Whirl: 'a whirl' };
  const ORDINAL = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
  const camelWords = s => String(s).replace(/\d+$/, '').replace(/([a-z])([A-Z])/g, '$1 $2').replace(/([A-Z])([A-Z][a-z])/g, '$1 $2');
  function triggerText(m, fmt) {
    const kv = {}, plain = [];
    for (const t of m.tags) { const i = String(t).indexOf('='); if (i > 0) kv[t.slice(0, i)] = t.slice(i + 1); else plain.push(t); }
    const [when, shape, ...kinds] = plain;
    const kindWords = kinds.filter(k => k !== 'VsBoss').map(k => /_/.test(k) ? k.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') : camelWords(k));
    let head = kv.Nth && +kv.Nth > 1 ? 'Every ' + ORDINAL(+kv.Nth) + ' ' + (when === 'SkillUse' ? 'use' : when === 'Block' ? 'Block' : 'hit') : TRIGGER_WHEN[when] || camelWords(when || 'Trigger');
    if (kindWords.length) head += ' (' + kindWords.join(', ') + ')';
    if (kinds.includes('VsBoss')) head += ' against a Guardian';
    const what = (m.v > 0 && m.v < 100 ? fmt(m.v) + '% chance: ' : '') + (kv.Count && +kv.Count > 1 ? kv.Count + '× ' : '') + (TRIGGER_SHAPE[shape] || camelWords(shape || 'an effect').toLowerCase());
    const dmg = kv.Pct ? ' for ' + kv.Pct + '% of the hit' + (kv.Element ? ' as ' + kv.Element + ' Damage' : '') : '';
    const extra = [kv.Radius ? fmt(+kv.Radius / 100) + ' metre radius' : '', m.v2 ? 'at most once every ' + fmt(m.v2) + ' s' : ''].filter(Boolean);
    return head + ': ' + what + dmg + (extra.length ? ' (' + extra.join(', ') + ')' : '');
  }




  const hasStatText = (GD, m) => { const sm = (m.Stat || m.stat) + '.' + (m.Mode || m.mode); return (m.Stat || m.stat) === 'Trigger' ? false : !!GD.statText[sm] || Object.keys(GD.statText).some(k => k.startsWith(sm + '+') && GD.statText[k]); };
  function fallbackText(m, fmt) {
    if (m.stat === 'Trigger') return triggerText(m, fmt);
    const kinds = m.tags.filter(t => !/[_=]/.test(String(t))).map(camelWords), tagNote = kinds.length ? ' (' + kinds.join(', ') + ')' : '';
    const own = FALLBACK_TEXT[m.stat + '.' + m.mode];
    if (own) return own[m.v < 0 ? 1 : 0].replace('{n}', fmt(Math.abs(m.v))) + tagNote;
    const name = camelWords(m.stat), num = fmt(Math.abs(m.v)) + (m.v2 ? '-' + fmt(m.v2) : '');
    if (m.mode === 'Inc') return num + '% ' + (m.v < 0 ? 'reduced ' : 'increased ') + name + tagNote;
    if (m.mode === 'More') return num + '% ' + (m.v < 0 ? 'less ' : 'more ') + name + tagNote;
    if (m.mode === 'Flat') return (m.v < 0 ? '-' : '+') + num + ' ' + name + tagNote;
    return name + tagNote;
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




  const WHILE_TEXT = { HoldingShield: 'while holding a Shield', DualWielding: 'while Dual Wielding', WieldingStaff: 'while wielding a Staff', TwoHanded: 'while wielding a Two Handed weapon' };


  const signWords = t => t.replace(/(^|\s)-(\d[\d.]*%) increased\b/g, '$1$2 reduced').replace(/(^|\s)-(\d[\d.]*%) more\b/g, '$1$2 less').replace(/\+-/g, '-');


  const oneWord = t => t.replace(/\b([A-Z][a-z]+) \1\b/g, '$1');






  const critLineK = (GD, m) => (m.stat || m.Stat) === 'CritMulti' && (m.mode || m.Mode) === 'Flat' && GD.statText && GD.statText['CritDmg29.Inc'] && bSwitch(GD, 'mo29.META.bCrit29', false) ? 2.5 : 1;
  function modText(GD, m) {
    if (critLineK(GD, m) !== 1) {
      const k = m.keepNums ? 1 : critLineK(GD, m);
      m = Object.assign({}, m, { stat: 'CritDmg29', mode: 'Inc', v: (m.v || 0) * k, v2: (m.v2 || 0) * k });
    }
    const tags = m.tags || [], w = tags.find(t => WHILE_TEXT[t]);
    if (w && tags.length > 1 && !GD.statText[m.stat + '.' + m.mode + '+' + tags.join('+')]) {
      const t = oneWord(modTextOne(GD, Object.assign({}, m, { tags: tags.filter(x => x !== w) })));
      return t.includes(WHILE_TEXT[w]) ? t : t + ' ' + WHILE_TEXT[w];
    }
    return oneWord(signWords(modTextOne(GD, m)));
  }
  function modTextOne(GD, m) {
    const { types, conds, gemScaled } = splitTags(m.tags);




    const sm = m.stat + '.' + m.mode, plus = GD.statText[sm + '+'];
    const typed = types.length && plus && (plus.includes('{tags}') || !conds.length) ? sm + '+' : null;
    const keys = [sm + (m.tags.length ? '+' + m.tags.join('+') : ''), typed, sm + (conds[0] ? '+' + conds[0] : ''), sm + (gemScaled ? '+GemScaled' : ''), sm + '+', sm].filter(Boolean);
    let t = null, tk = ''; for (const k of keys) if (GD.statText[k]) { t = GD.statText[k]; tk = k; break; }


    if (t && m.v < 0 && GD.statTextNeg && GD.statTextNeg[tk]) t = GD.statTextNeg[tk];
    const fmt = x => (Math.round(x * 100) / 100).toString();
    if (!t) return fallbackText(m, fmt);



    const ut = types.filter((x, i, a) => a.indexOf(x) === i);
    const isEle = ut.length === 3 && ['Fire', 'Cold', 'Lightning'].every(x => ut.includes(x));
    const typeWords = isEle ? 'Elemental' : ut.length > 1 ? ut.slice(0, -1).join(', ') + ' and ' + ut[ut.length - 1] : ut.join('');



    const cw = conds.map(c => c === 'Brand' ? 'Spark' : c);
    const tagWords = [typeWords, ...cw].filter(Boolean).join(' ');
    return t.replace('{v}', fmt(m.v)).replace('{v2}', fmt(m.v2)).replace('{abs}', fmt(Math.abs(m.v))).replace('{tags}', tagWords || '').replace('{skills}', (cw.join(' ') === 'Spark' ? 'Spark Skills' : cw.join(' ') || (typeWords ? typeWords + ' Skills' : 'Skills')))
      .replace('{tag0}', m.tags[0] || '').replace('{tag1}', m.tags[1] || '').replace(/\{n\}\|plural\(one=([^,]+),other=([^)]+)\)/, (_, a, b) => Math.abs(m.v) === 1 ? a : b).replace(/\s+/g, ' ').trim()


      + (conds.length && !/\{tags\}|\{skills\}/.test(t) && !t.includes(conds[0]) && !('+' + tk.split('+').slice(1).join('+') + '+').includes('+' + conds[0] + '+') ? ' (' + cw.join(', ') + ')' : '');
  }






  const chainPays = (GD, sk, mods) => bSwitch(GD, 'r88.BUGS.bChainTag88', false) && !isSummon(sk) && !(sk.Tags || []).some(t => lc(t) === 'chain') && modsOf(mods, 'Damage').some(m => m.v > 0 && (m.tags || []).some(t => lc(t) === 'chain'));
  const NO_SINGLE_TARGET = new Set(['chain', 'pierce', 'fork', 'tether', 'increased_area', 'siphon', 'tithe',
    'bloodlust_support', 'bloodbound', 'war_banner_support', 'cast_on_crit', 'cast_when_hit', 'shatter', 'contagion_flame',
    'woebringer', 'pass_sentence', 'swift_step', 'bone_guard', 'ravening_host', 'minion_damage', 'minion_life',
    'minion_speed', 'channel_conduit', 'channel_mastery', 'woe_bearer', 'cast_on_minion_death',

    'funeral_pyre', 'volatile_dead',


    'arc_conduit', 'wildfire',


    'melee_splash', 'ruinous_herald', 'spreading_pyre']);

  const MANA_ONLY = new Set(['siphon', 'tithe']);




  const KIND_TAGS = new Set(Object.values(MINION_KIND).concat('golem'));
  const forMinions = sp => !!sp && (sp.RequiresAnyTag || []).some(t => t === 'Minion' || KIND_TAGS.has(lc(t)));







  const MINION_ENGINE = new Set(['added_poison', 'honed_edge', 'deathblow', 'rend', 'deep_wounds', 'living_storm', 'contagion_flame',
    'shatter', 'vicious_projectiles', 'hunters_mark_support', 'bloodlust_support', 'gather_fury']);




  function bulwarkOn(GD) { return (GD.rules || {})['d8.BULWARK.bBulwarkD8'] != null ? bSwitch(GD, 'd8.BULWARK.bBulwarkD8', true) : apiBuildAtLeast(GD, 108, '2026-12-09T01'); }

  function trigMarkHalf(GD) {

    return swOn(GD, 'bTrigMarkD8', () => apiBuildAtLeast(GD, 108, '2026-12-09T01'));
  }
  function markText(GD) { return /([\d.]+)% more damage(?: taken)?(?: (?:for each|per) Mark)?, up to (\d+)/i.exec((GD.supports.hunters_mark_support || {}).Description || ''); }
  const armyMarkPct = (GD, ch, mods, use) => {
    if (!(minionEngShare(GD) > 0)) return 0;
    const bar = new Set((ch.hotbar || []).filter(Boolean).map(lc));
    const on = (ch.sockets || []).some(x => x && bar.has(lc(x.skill)) && minionSummon(GD.skills[lc(x.skill)]) && (x.supports || []).some(y => lc(String(y).replace('@granted', '')) === 'hunters_mark_support'));
    if (!on) return 0;
    const t = markText(GD);



    const share = bSwitch(GD, 'r113.META.bMinionMark234', false) ? minionEngShare(GD) : 1;
    if (!t) return 0;





    let cap = +t[2], eff = 0;
    for (const m of mods || []) {
      if (m.stat === 'MarkMax' && m.mode === 'Flat') { cap += m.v; if (use) use(m); }
      else if (m.stat === 'MarkEffect' && m.mode === 'Inc') { eff += m.v; if (use) use(m); }
    }
    armyMarkPct.cap = cap;
    return +t[1] * cap * share * (1 + eff / 100);
  };
  const MINION_ENGINE_COUNTED = new Set(['added_poison', 'honed_edge', 'deathblow', 'vicious_projectiles']);
  const minionEngShare = GD => {
    const on = (GD.rules || {})['r74.MINIONENG.bOn'], onV = on && typeof on === 'object' ? on.value : on;
    if (onV != null && String(onV).toLowerCase() === 'false') return 0;
    return on == null && !is073(GD) ? 0 : ruleNum(GD, 'r74.MINIONENG.Share', 0.5);
  };
  const minionSummon = sk => !!sk && isSummon(sk) && (sk.Tags || []).includes('Minion');


  const furyForMinions = (sp, sk, mods) => !!sp && lc(sp.Id) === 'gather_fury' && minionSummon(sk) && modsOf(mods, 'Dragonling').some(m => m.stat === 'Dragonling' && (m.tags || []).includes('Asc71_SpellboundDead'));
  const minionEngine = (GD, sp, sk) => !!sp && MINION_ENGINE.has(lc(sp.Id)) && minionSummon(sk) && minionEngShare(GD) > 0;



  const meleeOnlyMiss = (sp, sk) => !!sp && lc(sp.Id) === 'melee_physical' && !!sk && isSummon(sk) && (sk.Tags || []).includes('Projectile');




  const acceptsSup = (sp, sk) => !!sp && !!sk && Array.isArray(sk.AcceptsSupports) && sk.AcceptsSupports.some(x => lc(x) === lc(sp.Id));
  const brandTrapMiss = (sp, sk) => !!sp && lc(sp.Id) === 'trap_support' && !!sk && sk.Delivery === 'Brand' && !acceptsSup(sp, sk);




  const NO_HIT_SKILL_MISS = new Set(['inspiration', 'hunters_mark_support', 'honed_edge', 'gather_fury']);
  const cryFuryMiss = (sp, sk) => !!sp && lc(sp.Id) === 'gather_fury' && !!sk && (sk.Tags || []).includes('Cry');



  const dealsNoHits = sk => !!sk && (sk.Tags || []).some(t => t === 'Curse' || t === 'Vow' || t === 'Woe' || t === 'Sentence');
  const noHitMiss = (sp, sk) => !!sp && (NO_HIT_SKILL_MISS.has(lc(sp.Id)) && (dealsNoHits(sk) || (sk && (sk.Tags || []).includes('Banner'))) || cryFuryMiss(sp, sk) || vowHitMiss(sp, sk) || bannerMiss(sp, sk));




  const BANNER_FITS = new Set(['cast_on_crit', 'cast_when_hit', 'bloodbound', 'increased_area', 'faster_casting', 'affliction_support', 'haemorrhage']);
  const bannerMiss = (sp, sk) => !!sp && !!sk && (sk.Tags || []).includes('Banner') && !(sp.RequiresAnyTag || []).includes('Banner') && !BANNER_FITS.has(lc(sp.Id));




  const vowHitMiss = (sp, sk) => !!sp && !!sk && (sk.Tags || []).includes('Vow') && !(sk.Tags || []).includes('Herald') &&
    !(sp.RequiresAnyTag || []).includes('Vow') && lc(sp.Id) !== 'cast_when_hit';




  const ownRing = sk => sk.Delivery === 'Orb' || sk.Delivery === 'Orbit';
  const meleeWave = sk => sk.Delivery === 'Melee' && (sk.Tags || []).includes('Projectile');
  const flownOrb = sk => !!(sk.Mirage && sk.Mirage.Hops > 0) && (sk.Tags || []).includes('Spell');
  const TOTEM_SPELL_KINDS = ['Projectile', 'Chain', 'Nova', 'Skyfall'];



  function shapeMissWhy(sp, sk, GD) {
    if (!sp || !sk) return '';
    const id = lc(sp.Id);
    if (['orbit', 'totem_support', 'rain_support', 'trap_support', 'skyfall'].includes(id)) {
      if (ownRing(sk)) return sk.Name + ' keeps its own ring';
      if (flownOrb(sk)) return 'you fly ' + sk.Name + ' yourself';
    }
    if (['orbit', 'rain_support', 'trap_support', 'skyfall'].includes(id) && meleeWave(sk)) return sk.Name + '\'s wave cannot take a shape';
    if (id === 'totem_support') {
      if (sk.Delivery === 'Brand') return 'a Spark cannot become a totem';
      const bombFits = !!GD && swOn(GD, 'bTotemBomb123', () => false) && ((sk.Tags || []).includes('Bomb') || sk.Delivery === 'Bomb');
      if (!bombFits && !TOTEM_SPELL_KINDS.some(t => (sk.Tags || []).includes(t) || sk.Delivery === t)) return 'only Projectile, Chain, Nova and Skyfall spells can become a totem';
    }
    if (id === 'focused_volley' && sk.Delivery === 'Rain') return 'it does not work on rain'; // Ballista and Arrow Totem bolts are allowed since the 17 Nov 2026 gem text
    return '';
  }




  const ancRep = GD => !!(GD && GD.rules && GD.rules['n28g.TRUST.bAncRep28'] === true);
  const statueMiss = (sp, sk, GD) => !!sp && !!sk && !!sk.Totem && sk.Totem.Kind === 'Ancestral' && ['multistrike', 'afterimage'].includes(lc(sp.Id)) && (!ancRep(GD) || (lc(sp.Id) === 'multistrike' && msFamiliar(GD)));



  const msFamiliar = GD => !!(GD && GD.rules && GD.rules['p97a.TRUSTFIX.bMsFamiliar28'] === true);
  const familiarMiss = (sp, sk, GD) => !!sp && lc(sp.Id) === 'multistrike' && !!sk && isSummon(sk) && (sk.Tags || []).includes('Companion') && msFamiliar(GD);
  function noFitWhy(sp, sk, GD) {
    if (acceptsSup(sp, sk)) return '';
    if (statueMiss(sp, sk, GD)) return lc(sp.Id) === 'afterimage' ? sk.Name + ' is slammed by its statue, not by your swing: an Afterimage has nothing to repeat' : sk.Name + ' is slammed by its statue on its own timer: ' + sp.Name + ' would change nothing';
    if (familiarMiss(sp, sk, GD)) return sk.Name + ' pulse, they never swing';
    if (meleeOnlyMiss(sp, sk)) return 'shooting minions cannot use it';
    if (brandTrapMiss(sp, sk)) return 'a Spark cannot be thrown as a trap';
    if (noHitMiss(sp, sk)) return sk.Name + ' deals no hits';
    return shapeMissWhy(sp, sk, GD);
  }
  const noFit = (sp, sk, GD) => !!noFitWhy(sp, sk, GD);





  const raiserSup = (sp, sk) => !!sp && !!sk && !!sk.Minion && !(sk.Tags || []).includes('Minion') && (sp.RequiresAnyTag || []).length > 0 && (sp.RequiresAnyTag || []).every(t => t === 'Minion');

  const castsForMinions = (sp, sk) => !!sp && lc(sp.Id) === 'faster_casting' && !!sk && isSummon(sk) && (sk.Tags || []).includes('Projectile');
  const minionCounts = (sp, sk) => castsForMinions(sp, sk) || (!!sp && MINION_ENGINE_COUNTED.has(lc(sp.Id)) && minionSummon(sk)) || forMinions(sp) &&(sp.Mods || []).some(m => (m.Stat === 'Damage' && m.Mode === 'More') || m.Stat === 'DamageAsExtra' || m.Stat === 'MinionStrikes' || m.Stat === 'RuthlessBlow' || m.Stat === 'CritChance' || m.Stat === 'CritMulti' || ((m.Stat === 'MinionSpeed' || m.Stat === 'AttackSpeed') && m.Mode === 'More') || (m.Stat === 'MinionSpeed' && m.Mode === 'Inc'));
  const SHAPES = ['orbit', 'skyfall', 'rain_support', 'trap_support', 'totem_support', 'arrow_totem'];


  function shapesClash(a, b) {
    a = lc(a); b = lc(b);
    if (a === b || !SHAPES.includes(a) || !SHAPES.includes(b) || a === 'skyfall' || b === 'skyfall') return false;
    return !((a === 'trap_support' && TRAP_HOSTS.includes(b)) || (b === 'trap_support' && TRAP_HOSTS.includes(a)));
  }


  function ownedSupports(ch) {
    const s = new Set((ch.supportGems || []).map(lc));
    for (const so of ch.sockets) for (const id of so.supports) s.add(lc(id));
    return s;
  }
  const LEECH_UPTIME = 0.4;






  function execDefaultOn(ch, skillId, mainSkill) {
    const lc = x => String(x || '').toLowerCase();
    const has = id => ((ch.sockets || []).find(s => lc(s.skill) === lc(id)) || { supports: [] }).supports.some(x => lc(x) === 'executioner');
    const bar = (ch.hotbar || []).filter(id => id && id !== 'move');
    if (bar.some(has)) return has(skillId);
    return !(mainSkill != null && lc(mainSkill) === lc(skillId));
  }
  function socketsFor(GD, ch, skillId, gemLevel) {
    let lv = gemLevel || ch.gemLevels[skillId] || 1;


    try {
      const c = calcSkill(GD, ch, skillId, gemLevel ? { gemLevel, _gemOnly: true } : { _gemOnly: true });
      if (c && c.gem && c.gem.total > lv) lv = c.gem.total;
    } catch (e) { /* keep the gem's own level */ }
    const byLevel = (GD.scaling.Gem.SocketsAtLevel || [1, 2, 5, 12, 15, 20]).filter(l => lv >= l).length;






    if (gemLevel && gemLevel !== ch.gemLevels[skillId]) return byLevel;
    const sock = (ch.sockets || []).find(s => lc(s.skill) === lc(skillId));
    return Math.max(byLevel, sock ? sock.supports.length : 0);
  }

  function arrangeShapes(set) {
    const shapes = set.filter(id => SHAPES.includes(id));
    let real = shapes.filter(id => id !== 'skyfall');

    if (real.includes('trap_support') && real.some(id => TRAP_HOSTS.includes(id))) real = real.filter(id => id !== 'trap_support');
    if (real.length > 1) return null;
    const first = real[0] || (shapes.includes('skyfall') ? 'skyfall' : null);
    return first ? [first, ...set.filter(id => id !== first)] : set;
  }




  function socketTags(sk) {
    const tags = new Set([...(sk.Tags || []), sk.Delivery].filter(Boolean).map(lc));
    if (sk.Mirage && sk.Mirage.Hops > 0) tags.add('movement');
    for (const t of kindTags(sk)) tags.add(t);
    return tags;
  }





  const mirageMove = sk => !!sk && !!sk.Mirage && sk.Mirage.Hops > 0 && !(sk.Tags || []).includes('Movement');
  const exTagsFor = (sp, sk, GD) => {
    const ex = (sp.ExcludeTags || []).filter(t => !(mirageMove(sk) && lc(t) === 'movement') && !(lc(sp.Id) === 'spell_echo' && lc(t) === 'channelling')).filter(t => !(sk && sk.Totem && sk.Totem.Interval > 0 && (sk.Tags || []).includes('Attack') && lc(t) === 'totem' && ['trap_support', 'skyfall'].includes(lc(sp.Id))) && !(GD && lc(t) === 'minion' && minionEngine(GD, sp, sk)));
    return ex.some(t => lc(t) === 'cry') && !ex.some(t => lc(t) === 'banner') && !BANNER_FITS.has(lc(sp.Id)) ? ex.concat('Banner') : ex;
  };


  const retiredSup = sp => /^Retired\b/i.test(sp.Description || '');




  const OWN_KINDS = ['Herald', 'Woe', 'Sentence', 'Banner', 'Cry', 'Vow'];


  const ownKindSup = (sp, sk) => !!sp && !!sk && ((sp.RequiresAnyTag || []).some(t => OWN_KINDS.includes(t) && (sk.Tags || []).includes(t)) ||
    lc(sp.Id) === 'spell_echo' && (sk.Tags || []).some(t => t === 'Curse' || t === 'Cry'));




  const inertCache = new WeakMap();
  let soloCache = { key: null };
  function supportChoices(GD, ch, skillId, o) {
    const sk = GD.skills[lc(skillId)]; if (!sk) return [];
    const mods0 = collectMods(GD, ch, o || {}).mods;
    const host = conduitHost(GD, ch, skillId, mods0, (o || {}).conduit);
    const base = host ? GD.skills[lc(host.skill)] || sk : sk;
    const tags = socketTags(base);
    const fits = sp => acceptsSup(sp, base) || raiserSup(sp, base) || ((!(sp.RequiresAnyTag || []).length || minionEngine(GD, sp, base) || sp.RequiresAnyTag.some(t => tags.has(lc(t)))) && !exTagsFor(sp, base, GD).some(t => tags.has(lc(t))) && !noFit(sp, base, GD));
    const list = Object.values(GD.supports).filter(sp => !retiredSup(sp) && fits(sp)).map(sp => ({ id: lc(sp.Id), name: sp.Name, desc: sp.Description || '', own: ownKindSup(sp, base), packOnly: raiserSup(sp, base) ? true : ownKindSup(sp, base) ? false : isSummon(sk) ? !(minionCounts(sp, sk) || furyForMinions(sp, sk, mods0)) : NO_SINGLE_TARGET.has(lc(sp.Id)) && !['cast_on_crit', 'channel_conduit'].includes(lc(sp.Id)) && !(lc(sp.Id) === 'chain' && chainPays(GD, base, mods0)), shape: SHAPES.includes(lc(sp.Id)), notInGame: !!sp.NotInGame }))
      .sort((a, b) => (b.own - a.own) || a.name.localeCompare(b.name));



    if (o && o.inert) {
      const cur = o.supportsOverride ? o.supportsOverride.map(lc) : ((ch.sockets || []).find(s => lc(s.skill) === lc(skillId)) || { supports: [] }).supports.map(lc);
      const base = Object.assign({}, o); delete base.inert;

      const ck = [lc(skillId), cur.join(','), o.gemLevel || '', o.conduit ? JSON.stringify(o.conduit) : '', [...(o.off || [])].join(',')].join('|');
      const cache = inertCache.get(ch) || (inertCache.set(ch, new Map()), inertCache.get(ch));
      if (cache.has(ck)) { const m = cache.get(ck); for (const c of list) c.inert = !c.packOnly && m.has(c.id); return list; }
      const run = (sup, on) => { try { const r = calcSkill(GD, on || ch, skillId, Object.assign({}, base, { supportsOverride: sup })); return [r.totalDps, r.panelDps, r.mana && !r.mana.skip ? r.mana.spend : 0]; } catch (e) { return null; } };
      const same = (a, b) => !!a && !!b && a.every((v, i) => Math.abs(v - b[i]) <= 1e-9 * Math.max(1, Math.abs(v)));





      const chE = Object.assign({}, ch, { sockets: (ch.sockets || []).map(s => lc(s.skill) === lc(skillId) ? Object.assign({}, s, { supports: [] }) : s) });
      const sk0 = ck.replace('|' + cur.join(',') + '|', '||') + '|' + JSON.stringify(chE);
      if (soloCache.key !== sk0) soloCache = { key: sk0, ch: chE, r0: run([], chE), m: new Map() };
      const solo = soloCache, alone = id => { if (!solo.m.has(id)) solo.m.set(id, run([id], solo.ch)); return solo.m.get(id); };
      let r1;
      for (const c of list) {
        if (c.packOnly || c.own || cur.includes(c.id)) continue;
        c.inert = same(solo.r0, alone(c.id)) && (!cur.length || same(r1 || (r1 = run(cur)), run(cur.concat(c.id))));
      }
      cache.set(ck, new Set(list.filter(c => c.inert).map(c => c.id)));
    }
    return list;
  }




  function supportSearch(GD, ch, skillId, o, opt) {
    opt = opt || {};
    const sk = GD.skills[lc(skillId)];
    const mods0 = collectMods(GD, ch, o).mods;
    const host = conduitHost(GD, ch, skillId, mods0, o.conduit);
    const tagSets = [socketTags(sk)];
    if (host) tagSets.push(socketTags(GD.skills[lc(host.skill)]));


    const fitsTags = (s, tags) => acceptsSup(s, host ? GD.skills[lc(host.skill)] : sk) || (!(s.RequiresAnyTag || []).length || minionEngine(GD, s, host ? GD.skills[lc(host.skill)] : sk) || s.RequiresAnyTag.some(t => tags.has(lc(t)))) && !exTagsFor(s, host ? GD.skills[lc(host.skill)] : sk, GD).some(t => tags.has(lc(t))) && !noFit(s, host ? GD.skills[lc(host.skill)] : sk, GD);
    const owned = ownedSupports(ch);

    const fits = Object.values(GD.supports).filter(s => !retiredSup(s) && (host ? fitsTags(s, tagSets[1]) : fitsTags(s, tagSets[0])));

    const blocked = new Set((opt.blocked || []).map(lc));
    let pinned = (opt.pinned || []).map(lc).filter(id => !blocked.has(id) && fits.some(s => lc(s.Id) === id));
    const pinnedShapes = pinned.filter(id => SHAPES.includes(id) && id !== 'skyfall');
    if (pinnedShapes.length > 1) pinned = pinned.filter(id => !pinnedShapes.some((p, i) => i < pinnedShapes.indexOf(id) && shapesClash(p, id)));

    const pool = fits.filter(s => !s.NotInGame).filter(s => !isSummon(sk) || minionCounts(s, sk) || furyForMinions(s, sk, mods0)).map(s => lc(s.Id)).filter(id => !pinned.includes(id) && !blocked.has(id) && (isSummon(sk) || !NO_SINGLE_TARGET.has(id) || (id === 'chain' && chainPays(GD, host ? GD.skills[lc(host.skill)] || sk : sk, mods0)) || (opt.manaOk && MANA_ONLY.has(id))) && (opt.pool === 'all' || owned.has(id)));

    const sockets = opt.sockets || (host ? socketsFor(GD, ch, host.skill) : socketsFor(GD, ch, skillId, o.gemLevel));
    if (pinned.length > sockets) pinned = pinned.slice(0, sockets);
    const k = Math.min(Math.max(0, sockets - pinned.length), pool.length);
    const base = Object.assign({}, o); delete base.supportsOverride;
    base.off = new Set([...(o.off || [])].filter(x => !String(x).startsWith('support:')));
    base._col = collectMods(GD, ch, base);
    base._searchMemo = { col: base._col, map: new Map() }; // the Cast on Crit source and bar probe sheets, once per search (calcSkill)





    const fast = opt.target !== 'panel';
    const score = sup => { const r = calcSkill(GD, ch, skillId, Object.assign({}, base, { supportsOverride: sup }, fast ? { vsOnly: true } : null)); return { r, v: opt.target === 'panel' ? r.panelDps : r.totalDps }; };
    const combos = (() => { let t = 1; for (let i = 0; i < k; i++) t = t * (pool.length - i) / (i + 1); return Math.round(t); })();
    const keep = opt.keep || 15; const results = [];
    let tried = 0;

    const seen = new Map();
    const evalSet = picks => {
      const key = picks.slice().sort().join('|');
      if (seen.has(key)) return seen.get(key);
      let v = -1;
      const sup = arrangeShapes([...pinned, ...picks]);
      tried++;
      if (sup) {
        const sc = score(sup), r = sc.r;
        if (opt.manaOk && r.mana && !r.mana.skip && !r.mana.ok) { job.manaDropped = (job.manaDropped || 0) + 1; }
        else {
          v = sc.v;



          if (picks.length === k && (results.length < keep || v > results[results.length - 1].v)) {
            results.push({ sup, v, total: r.totalDps, panel: r.panelDps, manaPerSec: r.mana && !r.mana.skip ? r.mana.spend : null, manaGain: r.mana && !r.mana.skip ? r.mana.gain : null, mana: sup.reduce((p, id) => p * ((GD.supports[id] || {}).ManaMultiplier || 1), 1), notOwned: sup.filter(id => !owned.has(id)) });
            results.sort((a, b) => b.v - a.v); if (results.length > keep) results.pop();
          }
        }
      }
      seen.set(key, v);
      return v;
    };





    const EXACT_MAX = 5000;
    const exact = combos <= EXACT_MAX;
    function* everySetup() {
      if (k === 0) { evalSet([]); return; } // only the pinned setup
      const idx = Array.from({ length: k }, (_, i) => i);
      for (;;) {
        evalSet(idx.map(i => pool[i])); yield;
        let i = k - 1; while (i >= 0 && idx[i] === pool.length - k + i) i--;
        if (i < 0) return;
        idx[i]++; for (let j = i + 1; j < k; j++) idx[j] = idx[j - 1] + 1;
      }
    }
    function* climb() {
      let cur = [];
      for (let s = 0; s < k; s++) {
        let best = null, bv = -Infinity;
        for (const p of pool) if (!cur.includes(p)) { const v = evalSet([...cur, p]); yield; if (v > bv) { bv = v; best = p; } }
        cur.push(best);
      }
      let v = evalSet(cur);
      const better = nv => nv > v * 1.000001 && nv > 0;
      for (let moved = true, pass = 0; moved; pass++) {
        moved = false;


        if (pass > 0) guess = Math.max(guess, tried + passSize);
        for (let i = 0; i < k && !moved; i++) for (const p of pool) {
          if (cur.includes(p)) continue;
          const n = cur.slice(); n[i] = p; const nv = evalSet(n); yield;
          if (better(nv)) { cur = n; v = nv; moved = true; break; }
        }
        if (moved) continue;
        const out = pool.filter(p => !cur.includes(p));
        swap2: for (let i = 0; i < k; i++) for (let j = i + 1; j < k; j++) for (let a = 0; a < out.length; a++) for (let b = a + 1; b < out.length; b++) {
          const n = cur.slice(); n[i] = out[a]; n[j] = out[b]; const nv = evalSet(n); yield;
          if (better(nv)) { cur = n; v = nv; moved = true; break swap2; }
        }
      }
    }

    const passSize = k * (pool.length - k) + k * (k - 1) / 2 * (pool.length - k) * (pool.length - k - 1) / 2;
    let guess = exact ? combos : k * pool.length + passSize;
    const gen = exact ? everySetup() : climb();
    let more = k > 0 || pinned.length > 0;
    let finish = null; // the kept setups still waiting for their panel DPS (fast searches), one a step
    const job = {
      pool, sockets: k + pinned.length, pinned, combos, exact, owned, results, done: !more,
      get tried() { return tried; },
      get total() { return job.done ? tried : Math.max(Math.round(guess), Math.ceil(tried * 1.1)); },
      step(n) {
        while (n-- > 0 && more) {
          if (!finish) { if (!gen.next().done) continue; finish = fast ? results.slice() : []; }
          const x = finish.pop();
          if (x) x.panel = calcSkill(GD, ch, skillId, Object.assign({}, base, { supportsOverride: x.sup })).panelDps;
          if (!finish.length) more = false;
        }
        job.done = !more; return job;
      },
    };
    return job;
  }






  function oneKindLost(results) {
    const idx = []; results.forEach((r, i) => { if (r && r.minion && r.minion.oneKind) idx.push(i); });
    let keep = idx.find(i => results[i].minion.chosen);
    if (keep === undefined) { keep = idx[0]; for (const i of idx) if ((results[i].totalDps || 0) > (results[keep].totalDps || 0)) keep = i; }
    return results.map((r, i) => idx.includes(i) && i !== keep && (idx.length > 1 || !!r.minion.dismissed));
  }

  const counted = stat => HANDLED.has(stat) || NON_DAMAGE.has(stat);



  const ENTROPY_DAMAGE = new Set(['EntropyShare', 'EntropyMore', 'EntropyMulti', 'EntropyMarkedMulti', 'EntropySlamMore', 'EntropyCritMore', 'ChaosPen']);


  function freePoints(GD, ch) {
    if (ch.bonusPoints == null) return null;
    const per = (GD.scaling.Hero || {}).PassivePointsPerLevel || 1;
    return Math.max(0, Math.round((ch.level - 1) * per + ch.bonusPoints - (ch.passives || []).filter(id => !/^(start_|om103_)/.test(id)).length));
  }



  function gemLevelGrowth(GD, kind, own, bonus, sk) {
    const G = GD.scaling.Gem;
    if (sk && kind !== 'summon') return gemLevelGrowth(GD, kind, own, bonus) * curveOwn(GD, sk, kind === 'attack' ? 'Attack' : 'Spell', own);
    if (kind === 'attack' && flatBonus(GD) && G.BonusLevelAttackMore > 0) return (1 + (G.AttackEffectivenessPerLevel || 0) * (own - 1)) * Math.pow(G.BonusLevelAttackMore, bonus); // game data 102, see flatBonus
    if (kind === 'attack') { const [fullB, fadedB] = bonusSplit(bonus); return (1 + (G.AttackEffectivenessPerLevel || 0) * (own - 1)) * (G.BonusLevelAttackMore > 0 ? Math.pow(G.BonusLevelAttackMore, fullB) : 1 + (G.AttackEffectivenessPerLevel || 0) * fullB) * Math.pow(attackFade(GD, G), fadedB); }

    return spellLevelGrowth(G.DamageGrowth || 1.19, own, bonus, kind === 'summon' ? minionFade(GD) : spellFade(GD), flatBonus(GD));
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
  function dragonClass(GD, ch) {
    const C = (GD.dragon && GD.dragon.classes) || {}, l = lc(ch && ch.dragonLineage);
    return l && C[l] && Object.keys(C[l]).length ? l : lc(ch && ch.classId);
  }
  const lineageCost = (GD, ch) => dragonClass(GD, ch) !== lc(ch && ch.classId) ? ruleNum(GD, 'r116.DRAGON.LineagePoints', 3) : 0;
  function dragonIds(GD, ch) {
    const cls = dragonClass(GD, ch), T = (GD.dragon.classes || {})[cls] || {}, moved = ((GD.dragon.moved || {})[cls]) || {};
    const out = [];
    for (const id of ch.dragonNodes || []) { const k = T[id] ? id : moved[id]; if (k && T[k] && !out.includes(k)) out.push(k); }
    return out;
  }





  const freeCrowns = (GD, ch) => (ch && ch.items || []).some(it => { const u = it && it.unique && GD.uniques[lc(it.unique)]; return !!u && (u.Mods || []).some(x => ((x && x.Mod) || x || {}).Stat === 'FreeCrownsNG'); });

  const freeApex = (GD, ch) => !!((GD.dragon || {}).tree || {}).d119 && apiBuildAtLeast(GD, 120, '2026-12-18T18') && freeCrowns(GD, ch);
  const api = { placedPrice, flatPlaced: GD => on121(GD, 'd18.SQUISH121.bPlacedPrice121'), freeApex, inlayDrop, aspectOf, kindTags, freeCrowns, isG117, curveAnchor, auditOff: set => { AUDIT_OFF = set && set.size ? set : null; }, curseBossK, socketedRunes, runeSeats, gearRuneRoom, runeHoldOk,dragonIds, dragonClass, lineageCost, aspectId, rareBoostOf, flatBonus, fadeSteps: GD => ({ spell: [].concat(spellFade(GD)), minion: [].concat(minionFade(GD)), attack: attackFade(GD, GD.scaling.Gem) }), bannerValourMax, bannerGuardianValour, woeAuraOn, hallowedSources, RARE_COUNT_STATS, oneKindLost, noFitWhy, defenceTotal, evasionBase, gradeMult, armourQuality, gemPlayLevel, slotNeeds, attrsFrom,minionLevelFactor, MINION_NEAR, MINION_PACE, dealsNoHits, heroMaxLife, heroMaxMana, heroReservation, isBloodMagic, gemLevelGrowth, rampEff, spellEff, lifeBaseK, addedEffOf, classBonusOf, late2K: (GD, id, lvl) => late2K(GD, id, lvl), vowShare, vowLevelShare, wordPower2H, uniqueLineScale, uniqueLineValue, uniqueLineShown, affixLineShown, localDefText, heldRoll, cocSource, cocAttacks, freePoints, wardAt, guardianVariantResist, guardianLifeAt: (GD, rl, kind) => guardianLifeAt(GD, rl, kind) * dmgUnit(GD), dmgUnit, deepZoneAt: (rl, GD) => GD && guardianTables(GD) ? deepZoneNew(rl) : deepZoneAt(rl), guardianIsGate, GUARDIAN_LORDS, counted, damageStat: stat => (HANDLED.has(stat) || ENTROPY_DAMAGE.has(stat)) && !['Str', 'Dex', 'Int', 'Attributes'].includes(stat), extractCharacter, characterFromCode, swornOaths, conduitHost, conduitInterval, collectMods, calcSkill, skillSimmable, listSkills, weaponStats: (GD, item, base, mods) => weaponStats(GD, item, base, mods, () => {}), statWeights, modText, critLineK, hasStatText, trigCounted, skillDesc, splitTags, DT, supportSearch, supportChoices, ownedSupports, socketsFor, execDefaultOn, LEECH_UPTIME, arrangeShapes, shapesClash, NO_SINGLE_TARGET,

    minionEngineShare: (GD, id) => MINION_ENGINE.has(lc(id)) ? minionEngShare(GD) : 0 };
  root.BOSim = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

;





(function (root) {
  'use strict';
  const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
  const lineOf = m => (m && m.Line) || m;

  function sig(l) {
    if (l.Rule) { const a = l.Args || {}; return 'R:' + l.Rule + '|' + Object.keys(a).filter(k => k !== 'v' && k !== 'look').sort().map(k => k + '=' + a[k]).join(',') + '|' + arr(l.Tags).join(','); }
    return [l.Stat, arr(l.Types).join(','), arr(l.Tags).join(','), l.Of || '', arr(l.When).join(','), arr(l.From).join(','), l.To || '', l.Per || '', l.PerStack || '', l.Read || '', l.N != null ? l.N : ''].join('|');
  }
  const numRe = v => new RegExp('(^|[^\\d.])' + String(v).replace('.', '\\.') + '(?![\\d.])');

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

  function plain(l, v, v2) {
    const types = arr(l.Types).map(cap).join(', '), tags = arr(l.Tags).map(cap).join(' '), who = tags ? ' with ' + tags + ' Skills' : '';
    const when = arr(l.When).length ? ' (' + arr(l.When).map(w => w.replace(/[_=]/g, ' ')).join(', ') + ')' : '';
    if (l.Rule) { const a = l.Args || {}; return cap(l.Rule) + (v != null ? ' ' + fmt(v) : '') + ': ' + Object.keys(a).filter(k => k !== 'look').map(k => k + ' ' + a[k]).join(', '); }
    switch (l.Stat) {
      case 'added': return 'Adds ' + fmt(v) + ' to ' + fmt(v2 != null ? v2 : v) + ' ' + (types || 'Physical') + ' Damage' + (tags ? ' to ' + tags + ' Skills' : '') + when;
      case 'weapon_added': return 'Adds ' + fmt(v) + ' to ' + fmt(v2 != null ? v2 : v) + ' ' + (types || 'Physical') + ' Damage (this weapon)';
      case 'weapon_damage_inc': return fmt(v) + '% increased Damage of this weapon';
      case 'item_defences_inc': return fmt(v) + '% increased Defences of this item';
      case 'damage_inc': return fmt(v) + '% increased ' + (types ? types + ' ' : '') + 'Damage' + who + when;
      case 'damage_more': return fmt(v) + '% more ' + (types ? types + ' ' : '') + 'Damage' + who + when;
      case 'max_resist': return '+' + fmt(v) + '% to maximum ' + types + ' Resistance';
      case 'resist': return '+' + fmt(v) + '% to ' + types + ' Resistance' + when;
      case 'gem_level': return '+' + fmt(v) + ' to Level of all ' + tags + ' Skill Gems';
      case 'crit_multi': return '+' + fmt(v) + '% to Critical Strike Multiplier' + who + when;
      case 'crit_chance_inc': return fmt(v) + '% increased Critical Strike Chance' + who + when;
      case 'gain_as_extra': return (tags ? tags + 's gain ' : 'Gain ') + fmt(v) + '% of Base ' + arr(l.From).map(cap).join(', ') + ' Damage as extra ' + cap(l.To) + ' Damage';
      case 'engine': return (tags ? tags + ' Skills' : 'Your Skills') + ' gain extra ' + (types ? types + ' ' : '') + 'Damage from ' + cap(l.Read) + ' (' + fmt(v) + ')';
    }
    return cap(l.Stat) + (v != null ? ' ' + fmt(v) : '') + (l.Of ? ' (' + cap(l.Of) + ')' : '') + (types ? ' [' + types + ']' : '') + who + when;
  }


  function text(GD, m, v, v2) {
    const l = lineOf(m);
    if (!l) return { text: '', ours: false };
    if (v == null && m.Text) return { text: m.Text, ours: false };
    const own = l.Rule ? (l.Args || {}).v : l.V;
    if (v == null) v = own; if (v2 == null) v2 = l.V2;
    const first = Array.isArray(v) ? v[0] : v, T = GD.lineTexts || {};
    const p = (first < 0 && T[sig(l) + '-']) || T[sig(l)];

    if (p && (v != null || !p.includes('{v}')) && (v2 == null || p.includes('{v2}'))) return { text: p.replace('{v}', fmt(v)).replace('{v2}', fmt(v2)), ours: false };

    const ts = arr(l.Types);
    if (!l.Rule && ts.length === 1) for (const o of ['fire', 'cold', 'lightning', 'poison', 'physical']) {
      const q = o !== ts[0] && T[sig(Object.assign({}, l, { Types: [o] }))];
      if (q && q.includes(cap(o)) && (v2 == null || q.includes('{v2}'))) return { text: q.split(cap(o)).join(cap(ts[0])).replace('{v}', fmt(v)).replace('{v2}', fmt(v2)), ours: false };
    }
    return { text: plain(l, v, v2), ours: true };
  }

  const api = { sig, learn, text, plain };
  root.BOLines125 = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

;














(function (root) {
  'use strict';
  const TYPES = ['physical', 'fire', 'cold', 'lightning', 'poison', 'chaos']; // Copy stats order (its "min a/b/c/d/e" and "res" rows), chaos (Entropy) last
  const lc = s => String(s == null ? '' : s).toLowerCase();
  const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
  const zero = () => TYPES.map(() => 0);
  const sum = a => a.reduce((s, v) => s + v, 0);
  const lineOf = m => (m && m.Line) || m;

  const stepRow = (rows, x) => { let v = 0; for (const r of rows || []) if (x >= r[0]) v = r[1]; return v; };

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
    if (!mb) w.add('fists');
    if (mb) { w.add(cls(mb)); for (const t of tags(mb)) w.add(t); if (mb.bTwoHanded) w.add('two_handed'); if (cls(mb) === 'onehandsword') w.add('sword'); else w.delete('sword'); }


    if (ob) { w.add(cls(ob)); if (tags(ob).includes('weapon')) w.add('two_weapons'); }
    if (mb && !ob && !mb.bTwoHanded) w.add('free_hand');
    return w;
  }




  function collectLines(GD, ch) {
    const out = [], push = (l, src, roll) => { l = lineOf(l); if (l && (l.Stat || l.Rule)) out.push({ l, src, roll }); };
    const cls = lc(ch.classId);

    for (const l of ch.extra || []) push(l, l.src || 'What-if');

    for (const b of ch.blessings || []) for (const l of blessingLines(GD, b.id, b.level, b.stacks)) push(l, l.src);


    for (const l of (GD.hands || {}).TwoWeapons || []) push(l, 'Two weapons');
    for (const c of (GD.defenceLayers.ClassLines || [])) if (lc(c.Class) === cls) for (const l of c.Lines || []) push(l, 'Class: ' + c.Name);



    for (const g of (GD.defenceLayers || {}).OathScars || []) if (+ch.rupture > g.Gate) for (const l of g.Lines || []) push(l, 'Gate ' + g.Gate);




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
    const reds = new Set();
    for (const it of ch.items || []) {
      const b = GD.bases[it.base], name = it.name || (b && b.Name) || it.base;





      const red = it.unique && GD.uniques[it.unique];
      if (b && !red) for (const l of b.Implicits || []) push(l, name);
      if (red && red.Steel === 'weapon') { const n = stepRow((GD.redRules || {}).SteelAttackGemLevels, it.itemLevel || red.Level || 1); if (n > 0) push({ Stat: 'gem_level', V: n, Tags: ['attack'] }, name); }
      for (const a of it.affixes || []) { const A = GD.affixes[a.id]; if (A && A.Line) push(Object.assign({}, A.Line, { V: a.v, V2: a.v2 }), name); }
      if (it.unique && GD.uniques[it.unique]) {

        if (reds.has(it.unique) && (GD.redRules || {}).OneCopyCounts) continue;
        reds.add(it.unique);



        const RR = GD.redRules || {}, share = it.itemLevel ? Math.max(RR.GrowFloor || 0, stepRow(RR.Grow, it.itemLevel) || 0) : 1;
        (GD.uniques[it.unique].Mods || []).forEach((m, i) => {
          const roll = it.rolls && it.rolls[i] != null ? +it.rolls[i] : null, l = lineOf(m);
          if (m.Grow && share !== 1 && l && l.V != null) push(Object.assign({}, l, { V: Array.isArray(l.V) ? l.V.map(v => v * share) : l.V * share }), name, roll != null ? roll * share : null);
          else push(m, name, roll);
        });
      }
      const isWeapon = b && arr(b.Tags).includes('Weapon');
      for (const r of it.runes || []) { const R = GD.runes[r]; if (R) for (const l of (isWeapon ? R.Weapon : R.Armour) || []) push(l, name + ' (' + R.Name + ')'); }



      const w = oathwordOf(GD, it); if (w) for (const l of w.Mods || []) push(l, w.Name);
    }
    return effects(GD, ch, layMarks(GD, ch, out));
  }
  function oathwordOf(GD, it) {
    const b = it && GD.bases[it.base], runes = arr(it && it.runes).map(lc); if (!b || !runes.length || it.unique) return null;
    const tags = [b.Class, b.Slot].concat(arr(b.Tags)).map(lc);
    return arr(GD.runewords).find(w => arr(w.Runes).map(lc).join(',') === runes.join(',') && arr(w.Bases).some(t => tags.includes(lc(t)))) || null;
  }









  const FORM_FITS = { trap_support: { delivery: ['projectile', 'chain', 'nova', 'skyfall'], tags: [], ids: ['summon_ballista'] },
    totem_support: { delivery: ['projectile', 'chain', 'nova', 'skyfall', 'bomb', 'slam'], tags: ['wave'], ids: [] } };


  const ALSO_FITS = { penetration: ['spell'] };
  const supportSockets = (GD, level) => arr(GD.supportSockets).filter(l => (level || 1) >= l).length;
  function supportFits(GD, skillId, supId) {
    const S = GD.skills[lc(skillId)], P = GD.supports[lc(supId)]; if (!S || !P) return false;
    const tags = arr(S.Tags).map(lc), need0 = arr(P.RequiresAnyTag).map(lc), need = need0.length ? need0.concat(ALSO_FITS[lc(supId)] || []) : need0, no = arr(P.ExcludeTags).map(lc);
    const F = FORM_FITS[lc(supId)];
    if (arr(S.AcceptsSupports).map(lc).includes(lc(supId)) || (F && F.ids.includes(lc(skillId)))) return true;
    if (F && !F.delivery.includes(lc(S.Delivery)) && !F.tags.some(t => tags.includes(t))) return false;
    return (!need.length || need.some(t => tags.includes(t))) && !no.some(t => tags.includes(t));
  }




  function supportNeed(GD, supId) {
    const P = GD.supports[lc(supId)], G = (GD.scaling || {}).Gem || {}; if (!P || !P.Attribute) return null;
    const need = Math.floor((G.ReqBase || 0) + (G.ReqPerCharLevel || 0) * ((P.Level || 1) - (G.ReqLevelOffset || 0)) + 0.5);
    return need < (G.ReqMinimum || 0) ? null : { attr: lc(P.Attribute), need };
  }

  const ruleTags = l => String((l.Args || {}).tags || '').split(',').map(t => lc(t.trim())).filter(Boolean);
  const gemIds = ch => [...new Set((ch.bar || []).map(lc).concat((ch.skills || []).map(g => g.id)))];



  function tagsOf(GD, id, supports) {
    const S = GD.skills[id] || {}, tags = new Set(arr(S.Tags).map(lc)); if (S.Delivery) tags.add(lc(S.Delivery));
    if (S.Minion && S.Minion.MonsterId) { tags.add(lc(S.Minion.MonsterId)); if (/golem/.test(id)) tags.add('golem'); if (id === 'summon_skeletal_mage') tags.add('skeletal_mage'); }
    if (tags.has('brand')) tags.add('spark');
    for (const sid of supports || []) { if (sid === 'totem_support') tags.add('totem'); if (sid === 'trap_support') tags.add('trap');


      if (sid === 'skyfall') tags.add('skyfall'); }
    return tags;
  }



  const MINION_TAGS = new Set(['minion', 'golem', 'zombie', 'skeleton_warrior', 'skeletal_mage', 'holy_elemental']);
  const forMinions = l => l.foe || arr(l.Tags).some(t => MINION_TAGS.has(lc(t)));



  const golemBodies = (GD, id) => /A line that adds Golems adds one more/.test((GD.skills[id] || {}).Description || '');

  function armyOf(GD, ch, lines) {
    const w = wield(GD, ch), when = atRest(); let n = 0;
    for (const id of new Set((ch.bar || []).map(lc))) {
      const o = arr((GD.minions || {}).Owners).find(x => lc(x.Id) === id && x.Group === 'Army' && x.BodyAt); if (!o) continue;
      const g = (ch.skills || []).find(x => x.id === id) || { level: 1 }, ctx = { tags: tagsOf(GD, id, g.supports), wield: w, when };
      let level = g.level || 1, more = 0;
      const add = (l, roll) => { if (scaled(l) || !reaches(l, ctx)) return; if (l.Stat === 'gem_level') level += num(l, roll); if (l.Stat === 'extra_minions' && (!l.Of || ctx.tags.has(lc(l.Of)))) more += num(l, roll); };
      for (const e of lines) add(e.l, e.roll);
      for (const sid of g.supports || []) for (const l of (GD.supports[sid] || {}).Mods || []) add(lineOf(l) || {});
      n += (o.BodyAt.filter(l => level >= l).length || 1) + (+o.GrowInstead && !golemBodies(GD, id) ? 0 : Math.floor(Math.max(0, more) + 1e-9));
    }
    return n;
  }







  const mostOf = (GD, id) => { const s = arr(GD.ailmentStates).find(x => lc(x.Id) === id); return (s && +s.Most) || 10; };
  function layMarks(GD, ch, out) {
    const rules = out.filter(({ l }) => l.Rule === 'lay_on_hit');
    const ids = gemIds(ch), lays = re => rules.some(({ l }) => re.test((l.Args || {}).of) && ids.some(id => { const t = tagsOf(GD, id, ((ch.skills || []).find(g => g.id === id) || {}).supports); return ruleTags(l).every(x => t.has(x)); }))
      || (ch.skills || []).some(g => (g.supports || []).some(sid => ((GD.supports[sid] || {}).Mods || []).some(l => l.Rule === 'lay_on_hit' && re.test((l.Args || {}).of))));
    if (!out.some(({ l }) => l.mark) && lays(/mark/i)) for (const l of curseLines(GD, 'hunters_mark', 1)) out.push({ l, src: l.src });
    if (!out.some(({ l }) => l.fx === 'unravel') && lays(/unravel/i)) {
      const S = GD.skills[lc(ch.main) || ids[0]] || {}, t = lc(S.DamageType), u = (GD.curses || {})['unravel_' + t]; if (u) for (const l of curseLines(GD, u.Id, 1)) out.push({ l, src: l.src });
    }
    return out;
  }







  const FX = { vow: ['vows'], woe: ['woe', 'curses'], sentence: ['sentence', 'curses'], mark: ['hunters_mark'], unravel: ['unravel'] };
  function effectSum(GD, ch, lines, fx) {
    const ctx = { tags: new Set(), wield: wield(GD, ch), when: atRest() }; let v = 0;
    for (const { l, roll } of lines) {
      if (l.Stat !== 'effect_inc' || !(FX[fx] || []).includes(lc(l.Of)) || l.PerStack != null || !reaches(l, ctx)) continue;
      v += num(l, roll) * (l.Per == null ? 1 : lc(l.Per) === 'minion' ? armyOf(GD, ch, lines) / (+l.N || 1) : 0);
    }
    return v;
  }
  function effects(GD, ch, out) {
    const k = {}; let any = false; for (const { l } of out) if (l.fx) any = true; if (!any) return out;
    for (const e of out) { const fx = e.l.fx; if (!fx || fx === 'woe' || fx === 'sentence' || typeof e.l.V !== 'number' || e.l.Stat === 'effect_inc' || e.l.Stat === 'engine') continue; if (k[fx] == null) k[fx] = Math.max(0, 1 + effectSum(GD, ch, out, fx) / 100); if (k[fx] !== 1) e.l = Object.assign({}, e.l, { V: e.l.V * k[fx] }); }
    return out;
  }
  const supportMet = (GD, supId, attributes) => { const n = supportNeed(GD, supId); return !n || Math.round((attributes || {})[n.attr] || 0) >= n.need; };








  const atRest = opts => { const d = +(opts && opts.distance) || 0; return new Set(['you_still'].concat((opts && opts.when) || [], d > 7 ? ['enemy_far'] : d > 0 && d <= 3 ? ['enemy_near'] : [])); };
  function reaches(l, ctx) {
    for (const t of arr(l.Tags)) if (!ctx.tags.has(lc(t))) return false;
    for (const w of arr(l.When)) {
      const m = /^you_wield=(.+)$/.exec(w);
      if (m ? !ctx.wield.has(m[1]) : !ctx.when.has(w)) return false;
    }
    return true;
  }

  const scaled = l => l.Per != null || l.PerStack != null;


  function attributes(GD, ch, lines, ctx) {
    const c = GD.classes[lc(ch.classId)] || {}, lv = Math.max(1, ch.level || 1), out = {};
    for (const [k, name] of [['Str', 'strength'], ['Dex', 'dexterity'], ['Int', 'intelligence']]) {

      let v = Math.floor((c[k] || 0) + (c[k + 'PerLevel'] || 0) * (lv - 1)), inc = 0;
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
    const life = Math.round((lifeBase + tot('life')) * (1 + (tot('life_inc') + at.str / 10 * (H.StrLifePer10 || 0)) / 100));
    const late = Math.max(0, lv - (H.ManaLateFromLevel || 1e9));
    const manaBase = (H.ManaBase || 0) + (lv - 1 - late) * (H.ManaPerLevel || 0) + late * (H.ManaPerLevelLate || 0);
    const mana = Math.round((manaBase + tot('mana')) * (1 + (tot('mana_inc') + at.int / 10 * (H.IntManaPer10 || 0)) / 100));
    let worn = { Armour: 0, Evasion: 0, EnergyShield: 0, Block: 0 };


    for (const it of ch.items || []) {
      const b = GD.bases[it.base]; if (!b) continue;
      const u = it.unique && GD.uniques[it.unique], RR = GD.redRules || {}; let inc = 0;
      for (const a of it.affixes || []) { const l = (GD.affixes[a.id] || {}).Line; if (l && l.Stat === 'item_defences_inc') inc += +a.v || 0; }
      if (u && u.Steel === 'defences') inc += stepRow(+b.Evasion && (+b.EnergyShield || +b.Armour) ? RR.SteelDefencesMixed : +b.Armour ? RR.SteelDefencesArmour : RR.SteelDefencesInc, it.itemLevel || u.Level || 1) || 0;
      for (const k of Object.keys(worn)) worn[k] += (+b[k] || 0) * (k === 'Block' ? 1 : 1 + inc / 100);
    }
    const armour = Math.round(((H.ArmourPerLevel || 0) * lv + worn.Armour + tot('armour')) * (1 + (tot('armour_inc') + at.str / 10 * (H.StrArmourPer10 || 0)) / 100));
    const evasion = Math.round((worn.Evasion + tot('evasion')) * (1 + (tot('evasion_inc') + at.dex / 10 * (H.DexEvasionPer10 || 0)) / 100));
    const es = Math.round((worn.EnergyShield + tot('energy_shield')) * (1 + (tot('energy_shield_inc') + at.int / 10 * (H.IntShieldPer10 || 0)) / 100));
    const block = Math.min(H.BlockMax || 75, worn.Block + tot('block'));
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
    const it = itemIn(ch, slot), b = it && GD.bases[it.base], min = zero(), max = zero(), notes = [];
    if (!b || b.DamageMin == null) {
      const row = (GD.hands.BareHands || []).filter(r => (ch.level || 1) >= r[0]).pop() || [1, 0, 0];
      min[0] = row[1]; max[0] = row[2];
      return { min, max, time: 1 / (GD.hands.BareHandsAttacksPerSecond || 1), spellPower: 0, bare: true, notes, kind: 'Fist', row: null };
    }
    min[0] = b.DamageMin; max[0] = b.DamageMax;
    let inc = 0;


    for (const a of it.affixes || []) {
      const A = GD.affixes[a.id], l = A && A.Line; if (!l) continue;
      if (l.Stat === 'weapon_added') { const t = TYPES.indexOf(lc(arr(l.Types)[0] || 'physical')); if (t >= 0) { min[t] += +a.v || 0; max[t] += +(a.v2 != null ? a.v2 : a.v) || 0; } }
      if (l.Stat === 'weapon_damage_inc') inc += +a.v || 0;
    }
    const u = it.unique && GD.uniques[it.unique];
    if (u && u.Steel === 'weapon') { inc += stepRow((GD.redRules || {}).SteelWeaponDamageInc, it.itemLevel || u.Level || 1); notes.push('Red weapon: its Steel row is read by item level (not yet checked in game).'); }
    if (it.quality) inc += it.quality * ((GD.hands || {}).QualityPerPoint || 0);
    for (let t = 0; t < TYPES.length; t++) { min[t] *= 1 + inc / 100; max[t] *= 1 + inc / 100; }


    return { min, max, time: 1 / (b.AttacksPerSecond || 1), spellPower: (+b.SpellPower || 0) * (1 + inc / 100), bare: false, notes, kind: b.Class, row: GD.weapons[lc(b.Weapon)] || null };
  }




  function enemyOf(GD, opts) {
    const ML = GD.monsterLevels || {}, rank = Math.max(0, (ML.Ranks || []).indexOf(opts.rank || 'guardian'));
    const rows = opts.rivenTier ? ML.Riven : ML.Rupture, L = opts.rivenTier || opts.ruptureLevel || 1;
    const row = (rows || []).find(r => r.L === L) || (rows || [])[0] || {};




    const base = (row.Resist || [])[rank] || 0, R = ML.Rules || {}, set = opts.enemyResist || {};
    const resistBy = TYPES.map(t => set[t] != null && isFinite(+set[t]) ? +set[t]
      : Math.min(R.ResistMost != null ? R.ResistMost : 75, base + (lc(opts.guardianStrong) === t ? R.OwnType || 0 : 0) + (lc(opts.guardianWeak) === t ? R.Opposite || 0 : 0)));
    return { name: 'Guardian of ' + (opts.rivenTier ? 'Riven Tier ' : 'Rupture Level ') + L, resist: base, resistBy, life: (row.Life || [])[rank] || 0 };
  }











  function blessingLines(GD, id, level, stacks) {
    const b = (GD.blessings || {})[lc(id)]; if (!b) return [];
    const out = [], n = +stacks || 0, lv = Math.max(1, +level || 1);
    for (const l of b.Mods || []) {
      const st = l.PerStack || l.Per != null; if (st && (!(n > 0) || (l.Per != null && lc(l.Per) !== lc(id)))) continue;
      out.push(Object.assign({}, l, { V: Math.round(((l.V || 0) + (l.PerLevel || 0) * (lv - 1)) * (st ? n : 1) * 100) / 100, PerLevel: undefined, PerStack: undefined, Per: undefined, src: b.Name }, /^vow_/.test(lc(id)) ? { fx: 'vow' } : {}));
    }
    return out;
  }


  function vowHold(GD, ch, maxMana, lines) {
    let pct = 0; for (const b of ch.blessings || []) pct += ((GD.blessings || {})[lc(b.id)] || {}).ReservePct || 0;
    let less = 0; for (const e of lines || collectLines(GD, ch)) if (e.l.Stat === 'reservation' && !scaled(e.l) && !(e.l.When || []).length) less += num(e.l, e.roll);
    return Math.max(0, maxMana * pct / 100 * (1 - Math.min(100, less) / 100));
  }
  function curseLines(GD, id, level) {
    const c = (GD.curses || {})[lc(id)]; if (!c) return [];
    const kind = lc(c.Kind), mark = kind === 'mark', most = mark || kind === 'unravel' ? mostOf(GD, mark ? 'hunters_mark' : 'unravel') : 0;


    return (c.Mods || []).filter(l => most || (l.Per == null && !l.PerStack)).map(l => Object.assign({}, l, { V: mark && l.Stat === 'enemy_takes_more' ? 0 : Math.round(((l.V || 0) + (l.PerLevel || 0) * (Math.max(1, +level || 1) - 1)) * (most || 1) * 100) / 100, PerLevel: undefined, Per: undefined, PerStack: undefined, src: c.Name, foe: true }, FX[kind] ? { fx: kind } : {}, mark ? { mark: most } : {}));
  }



  const COUNTED = new Set(['damage_inc', 'damage_more', 'crit_chance_inc', 'crit_chance_base', 'crit_multi', 'speed', 'added', 'gain_as_extra', 'change_type', 'skill_becomes',
    'penetration', 'enemy_resist_lowered', 'enemy_takes_more', 'area_inc', 'gem_level', 'skill_cost', 'extra_projectiles', 'repeats', 'ailment_chance', 'ailment_damage_inc', 'ailment_multi',
    'cooldown_recovery', 'copy_share', 'ailment_faster', 'extra_ignite', 'entropy_share', 'extra_minions', 'extra_bodies']);

  const NOT_DAMAGE = new Set(['attribute', 'attribute_inc', 'life', 'life_inc', 'mana', 'mana_inc', 'mana_regen_inc', 'energy_shield', 'energy_shield_inc', 'es_recharge_inc', 'es_recharge_sooner', 'armour', 'armour_inc', 'evasion', 'evasion_inc',
    'block', 'max_block', 'resist', 'max_resist', 'life_regen', 'move_speed', 'damage_taken', 'enemy_deals_less', 'taken_as', 'taken_over_time', 'recoup', 'recover_on', 'leech', 'mana_before_life', 'armour_vs_elements',
    'item_rarity', 'gold_find', 'flask_charges', 'item_defences_inc', 'weapon_added', 'weapon_damage_inc', 'pool_from', 'reservation', 'hero_max_resist']);
  const NOT_DAMAGE_RULES = new Set(['pet_gathers', 'free_from', 'shared_pain', 'overleech', 'channel_move', 'pull', 'give_up', 'leave_corpse', 'strike_at_once', 'hallow', 'grants_support', 'counts_as']);





  const noAilments = l => !!l && l.Rule === 'give_up' && lc((l.Args || {}).what) === 'ailments';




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



  const ENGINE_READS = new Set(['strength', 'dexterity', 'intelligence', 'life', 'mana', 'energy_shield', 'armour', 'evasion', 'block', 'attack_speed', 'cast_speed']);









  const TRIGGER_EVENTS = new Set(['crit', 'use']);
  const triggerRule = P => arr(P && P.Mods).find(l => l && l.Rule === 'cast_on' && lc((l.Args || {}).skill) === 'linked' && TRIGGER_EVENTS.has(lc((l.Args || {}).event)) && +(l.Args || {}).energy > 0);


  const otherUse = (GD, sid) => +((/Any other use charges it by (\d+(?:\.\d+)?)%/.exec((GD.supports[sid] || {}).Text || (GD.supports[sid] || {}).Description || '') || [])[1] || 0);
  const triggerIn = (GD, gem) => { for (const sid of (gem && gem.supports) || []) { const l = triggerRule(GD.supports[sid]); if (l) return { support: sid, event: lc(l.Args.event), energy: +l.Args.energy }; } return null; };
  const placedBy = gem => ((gem && gem.supports) || []).some(s => s === 'totem_support' || s === 'trap_support');
  const lasting = (GD, id) => arr((GD.minions || {}).Owners).some(o => !o.LinkedSkill && lc(o.Id) === id) || arr((GD.skills[id] || {}).Tags).some(t => ['minion', 'totem'].includes(lc(t)));
  const linkOf = gem => gem.link && gem.link !== 'none' && gem.link !== gem.id ? gem.link : '';

  const ownTrigger = (GD, gem) => gem && gem.link !== undefined && !linkOf(gem) ? triggerIn(GD, gem) : null;

  function triggerOf(GD, ch, id, opts) {
    const gems = ch.skills || [], me = gems.find(s => s.id === id);
    if (!dealsDamage(GD, id) || lasting(GD, id) || placedBy(me)) return null;
    const by = gems.find(s => s.id !== id && linkOf(s) === id && triggerIn(GD, s)), ownT = ownTrigger(GD, me);
    const fired = g => gems.some(s => s.id !== g.id && linkOf(s) === g.id && triggerIn(GD, s)) || !!ownTrigger(GD, g);
    const canFire = (g, any) => dealsDamage(GD, g.id) && !lasting(GD, g.id) && !placedBy(g) && (any || !fired(g));
    if (opts.triggerSource) {
      const g = gems.find(s => s.id === lc(opts.triggerSource)), t = by && by === g ? triggerIn(GD, by) : ownT || { support: 'cast_on_crit', event: 'crit', energy: +((triggerRule(GD.supports.cast_on_crit) || {}).Args || {}).energy || 0 };
      return g && g.id !== id && canFire(g, true) && t.energy > 0 ? Object.assign({ source: g.id, mode: 'chosen', turns: [id] }, t) : null;
    }
    if (by) return canFire(by, false) ? Object.assign({ source: by.id, mode: 'link', turns: [id] }, triggerIn(GD, by)) : null;
    if (!ownT) return null;


    const bar = new Set((ch.bar || []).map(lc)), can = gems.filter(g => g.id !== id && bar.has(g.id) && canFire(g, false));
    const main = can.length < 2 ? can[0] : can.map(g => ({ g, dps: calcSkill(GD, ch, g.id, Object.assign({}, opts, { hand: true, hitsPerSec: 0, projOnTarget: 0, totemCount: 0 })).dps })).sort((a, b) => b.dps - a.dps)[0].g;
    if (!main) return null;
    const turns = gems.filter(g => bar.has(g.id) && (ownTrigger(GD, g) || {}).support === ownT.support && dealsDamage(GD, g.id) && !lasting(GD, g.id) && !placedBy(g) && !gems.some(s => linkOf(s) === g.id && triggerIn(GD, s))).map(g => g.id);
    return Object.assign({ source: main.id, mode: 'self', turns: turns.includes(id) ? turns : [id] }, ownT);
  }
  function firedPace(GD, ch, id, T, opts) {
    const hand = x => calcSkill(GD, ch, x, Object.assign({}, opts, { hand: true })), p = hand(T.source);
    const uses = p.cycleS > 0 && isFinite(p.cycleS) ? 1 / p.cycleS : 0, events = uses * (T.event === 'crit' ? p.critChance / 100 + (1 - p.critChance / 100) * otherUse(GD, T.support) / T.energy : 1), charge = T.energy / 100 * p.charge.base;
    let turns = 0;
    for (const x of T.turns) { const c = hand(x).charge, need = c.need / Math.max(1e-9, 1 + c.faster / 100); if (need > 0 && charge > 0) turns += need / Math.min(need, charge); }
    return { source: T.source, sourceName: (GD.skills[T.source] || {}).Name || T.source, support: T.support, mode: T.mode, event: T.event, energy: T.energy, crit: p.critChance, uses, events, pace: turns > 0 ? events / turns : 0 };
  }


  function manaOf(GD, S, level, W) {
    const perS = ((GD.gemGrowth || {}).ManaASecondByLevel || [])[level - 1], own = (S.ManaByLevel || [])[level - 1] != null ? S.ManaByLevel[level - 1] : +S.ManaCost || 0;
    return S.WeaponPct != null && own > 0 && perS && W.row && W.row.AttacksPerSecond ? perS / W.row.AttacksPerSecond * (S.WeaponTimePct != null ? S.WeaponTimePct : 100) / 100 : own;
  }
  function calcSkill(GD, ch, skillId, opts) {
    opts = opts || {};
    const id = lc(skillId), S = GD.skills[id];
    if (!S) return null;
    if (!opts.hand && !opts.fired) {
      const T = triggerOf(GD, ch, id, opts), f = T && firedPace(GD, ch, id, T, opts);
      if (f) return calcSkill(GD, ch, id, Object.assign({}, opts, { fired: f }));
    }
    const gem = (ch.skills || []).find(s => s.id === id) || { id, level: 1, supports: [] };
    const hero = opts.hero || heroSheet(GD, ch, opts), W = weaponOf(GD, ch), notes = W.notes.slice(), notCounted = [];



    const supIds = (gem.supports || []).slice();
    { const own = tagsOf(GD, id, supIds); for (const { l } of hero.lines) if (l.Rule === 'grants_support' && ruleTags(l).every(t => own.has(t))) { const P = Object.values(GD.supports || {}).find(p => lc(p.Name) === lc((l.Args || {}).support)); if (P && !supIds.includes(lc(P.Id))) supIds.push(lc(P.Id)); } }
    const tags = tagsOf(GD, id, supIds);
    const ctx = { tags, wield: wield(GD, ch), when: atRest(opts) };
    const isAttack = S.WeaponPct != null, isMinion = tags.has('minion');


    let level = gem.level || 1;
    for (const { l, roll } of hero.lines) if (l.Stat === 'gem_level' && reaches(l, ctx)) level += num(l, roll);

    level = Math.max(1, Math.min(40, Math.round(level)));


    const lines = hero.lines.slice(), add = (l, src, own, sup) => { l = lineOf(l); if (l && (l.Stat || l.Rule)) lines.push({ l, src, own: !!own, sup: !!sup }); };
    for (const l of S.Lines || []) add(l, S.Name, true);
    for (const r of S.AtLevel || []) if (level >= r.Level) for (const l of r.Lines || []) add(l, S.Name + ' (gem level ' + r.Level + ')', true);
    let manaMult = 1;
    for (const sid of supIds) {
      const P = GD.supports[sid]; if (!P) { notes.push('Support not in the game data: ' + sid); continue; }
      for (const l0 of (P.Mods || []).concat(P.Lines || [])) {
        let l = lineOf(l0);
        if (l.Rule === 'cast_on' && l === triggerRule({ Mods: [l] })) continue; // counted at the Skill it fires (triggerOf)


        const steps = P.LinesAtGemLevel && l.Stat && P.LinesAtGemLevel[l.Stat];
        if (steps) { const row = steps.find(r => level <= r[0]) || steps[steps.length - 1]; l = Object.assign({}, l, { V: row[1] }); }
        add(l, P.Name, false, true);
      }
      manaMult *= +P.ManaMultiplier || 1;
    }







    const noAil = !isMinion && lines.some(({ l }) => noAilments(l));
    for (const { l } of hero.lines) { if (l.mark) ctx.when.add('enemy_marked'); if (l.fx === 'woe') ctx.when.add('enemy_woe'); if (l.fx === 'sentence') ctx.when.add('enemy_sentenced'); }



    const critLays = new Set();
    if (!noAil && !isMinion) for (const { l } of lines) if (l.Rule === 'crit_ailment' && reaches(l, ctx) && ruleTags(l).every(t => ctx.tags.has(t))) for (const a of Object.values(GD.ailments || {})) if (lc((l.Args || {}).lay).split(' ').some(w => w === lc(a.Id)) || /of their type/i.test((l.Args || {}).lay)) critLays.add(a.Id);
    {
      const can = id => critLays.has(id) || !noAil && lines.some(({ l, roll }) => l.Stat === 'ailment_chance' && lc(l.Of) === id && reaches(l, ctx) && !scaled(l) && num(l, roll) > 0);
      for (const [id, w] of [['bleed', 'enemy_bleeding'], ['poison', 'enemy_poisoned'], ['ignite', 'enemy_burning'], ['chill', 'enemy_chilled']]) if (can(id)) ctx.when.add(w);
      for (const a of Object.values(GD.ailments || {})) for (const l0 of a.Mods || []) { const l = lineOf(l0); if (l && l.Stat && a.Id !== 'shock') add(a.Id === 'chill' ? Object.assign({}, l, { ail: 'chill' }) : l, a.Name); }



      const ex = arr(GD.ailmentStates).find(s => lc(s.Id) === 'exposed');
      const exTags = l => String((l.Args || {}).tags || '').split(',').map(t => lc(t.trim())).filter(Boolean);
      const exBy = ex && ex.V > 0 && lines.find(({ l }) => l.Rule === 'lay_on_hit' && lc((l.Args || {}).of) === 'exposed' && exTags(l).every(t => ctx.tags.has(t)));
      if (exBy) add({ Stat: 'enemy_takes_more', V: ex.V, Tags: exTags(exBy.l) }, ex.Name);
    }




    const mainId = lc(opts.main || ch.main) || id, focus = { v: 0, v2: 0, src: '' };






    let mainT = null; const mainTags = () => mainT || (mainT = mainId === id ? tags : tagsOf(GD, mainId, ((ch.skills || []).find(g => g.id === mainId) || {}).supports)), onBar = t => gemIds(ch).concat(id).some(b => tagsOf(GD, b).has(t));
    const words = x => lc(x).replace(/^(an?|the) /, '').replace(/ (hit|hits|skill|skills)$/, '').replace(/ballistas/, 'totem').split(/ and | /).map(t => t.replace(/s$/, '')).filter(Boolean);
    const eventShare = (ev, n, s) => {
      ev = lc(ev);
      if (/block|enemy hits|when hit/.test(ev)) return 0;
      if (/warcry/.test(ev)) return onBar('cry') ? 1 - Math.exp(-0.25 / n * s) : 0;
      if (/movement|^move$|roll/.test(ev)) return mainTags().has('movement') ? 1 - Math.exp(-0.1 / n * s) : 0;
      if (/tenth of your mana/.test(ev)) return manaShare() >= 0.1 ? 1 : 0;
      if (/of one element/.test(ev)) return 0.45;
      return /^an? /.test(ev) && words(ev).every(t => mainTags().has(t)) ? 1 : 0;
    };
    const manaShare = () => { const m = mainId === id ? S : GD.skills[mainId] || {}, g = (ch.skills || []).find(x => x.id === mainId) || gem; return hero.mana > 0 ? manaOf(GD, m, mainId === id ? level : g.level || 1, W) / hero.mana : 0; };
    const comboLine = l => {
      const A = l.Args || {}, of = words(A.b), el = /of another/i.test(A.b), who = el ? ['spell'] : of;
      if (!(A.v > 0) || !who.length || (isMinion ? who[0] !== 'minion' : !who.some(t => tags.has(t)) || (!/ and /i.test(A.b) && !who.every(t => tags.has(t))))) return null;
      const share = eventShare(A.a, Math.max(1, +A.n || 1), +A.s || 0); if (!(share > 0)) return null;
      return Object.assign({ Stat: 'damage_more', V: Math.round(A.v * share * 1e4) / 1e4, combo: true }, el ? { Types: ['lightning', 'cold', 'fire'] } : {});
    };
    const handless = arr((GD.minions || {}).Owners).some(o => (lc(o.Id) === id && o.BodyAt) || (o.LinkedSkill && supIds.includes(lc(o.Id)))); let handsOff = false, again = 0;
    const fit = []; let faster = 0;



    const canChain = tags.has('chain') || +S.Chains > 0 || lines.some(({ l, roll }) => l.Stat === 'chains' && reaches(l, ctx) && num(l, roll) > 0); let jumpHits = 0;



    let armyN = null; const marks = (hero.lines.find(({ l }) => l.mark) || { l: {} }).l.mark || 0;
    const perCount = l => { const p = lc(l.Per); return p === 'minion_kind' ? new Set((ch.bar || []).map(lc).filter(b => arr((GD.skills[b] || {}).Tags).map(lc).includes('minion'))).size : p === 'mark' ? marks : p === 'minion' ? (armyN == null ? (armyN = armyOf(GD, ch, hero.lines)) : armyN) : 0; };



    const AS = { 'spell damage': 'spell', 'minion damage': 'minion', 'attack damage': 'attack', attacks: 'attack', spells: 'spell', 'totems and ballistas': 'totem', totems: 'totem' };
    const as = isMinion ? [] : hero.lines.filter(({ l }) => l.Rule === 'counts_as' && reaches(l, ctx)).map(e => ({ src: e.src, a: AS[lc(e.l.Args.a)], b: AS[lc(e.l.Args.b)], v: +e.l.Args.v || 0 })).filter(x => x.a && x.b && tags.has(x.b));
    const all = as.length ? lines.concat(...as.map(x => hero.lines.filter(({ l }) => (l.Stat === 'damage_inc' || l.Stat === 'ailment_damage_inc') && arr(l.Tags).map(lc).includes(x.a) && !tags.has(x.a)).map(e => ({ l: Object.assign({}, e.l, { V: num(e.l, e.roll) * x.v / 100, Tags: arr(e.l.Tags).filter(t => lc(t) !== x.a).concat(x.b) }), src: e.src + ' (' + x.src + ')' })))) : lines;
    let neverCrit = 0; const hitMore = [];
    for (let e of all) {
      let l = e.l;
      if (l.Per !== undefined && l.Per !== null && l.Stat && l.PerLevel == null && (COUNTED.has(l.Stat) || l.Stat === 'effect_inc')) { const c = perCount(l); if (c > 0) { l = Object.assign({}, l, { V: (+l.V || 0) * c / (+l.N || 1), Per: undefined }); e = { l, src: e.src, own: e.own, sup: e.sup }; } }
      if (l.Rule === 'focus') { const A = l.Args || {}; focus.v += +A.v || 0; focus.v2 += +A.v2 || 0; focus.src = focus.src || e.src; fit.push(e); continue; }

      if (l.Stat === 'energy_gain' && !scaled(l) && reaches(l, ctx)) { faster += num(l, e.roll); if (opts.fired) fit.push(e); continue; }
      if (l.Stat && NOT_DAMAGE.has(l.Stat)) continue;
      if (noAilments(l)) { if (noAil) fit.push(e); continue; }
      if (l.Rule && NOT_DAMAGE_RULES.has(l.Rule)) continue;
      if (!reaches(l, ctx)) continue;




      if (isMinion && !forMinions(l) && !e.own && !e.sup && l.Stat !== 'extra_minions' && l.Rule !== 'combo' && !MINION_TAGS.has(ruleTags(l)[0])) continue;



      if (l.Rule === 'never_crit') { if (!isMinion && ruleTags(l).every(t => tags.has(t))) { fit.push(e); neverCrit++; hitMore.push(+(l.Args || {}).v || 0); } continue; }


      if (l.Rule === 'hands_off') { if (!isMinion && !handless) { fit.push(e); hitMore.push(-100); handsOff = true; } continue; }


      if (l.Rule === 'aftershock') { if (ruleTags(l).every(t => t.split(' ').every(x => tags.has(x)))) { fit.push(e); again += (+(l.Args || {}).v || 0) / 100; } continue; }

      if (l.Rule === 'combo') { const c = comboLine(l); if (c) fit.push({ l: c, src: e.src }); else notCounted.push({ src: e.src, line: l }); continue; }
      if (l.Stat === 'engine' && ENGINE_READS.has(lc(l.Read)) && l.N > 0) { fit.push(e); continue; }
      if (l.Rule === 'unused_jumps') { if (canChain && (e.own || ruleTags(l).some(t => tags.has(t)))) { fit.push(e); jumpHits += +(l.Args || {}).max || 1; } continue; } // the parts step below
      if ((lc(l.Of) === 'shock' || lc(l.Of) === 'chill') && l.Stat === 'effect_inc' && !scaled(l) && l.PerLevel == null) { fit.push(e); continue; } // the Shock step below, chillK
      if (l.Stat === 'effect_inc' && !scaled(l) && Object.values(FX).some(k => k.includes(lc(l.Of)))) { if (hero.lines.some(({ l: x }) => x.fx && FX[x.fx].includes(lc(l.Of)))) fit.push(e); continue; } // in the lines already (effects)
      if (l.Rule === 'lay_on_hit' && lc((l.Args || {}).of) === 'shock' && String(l.Args.tags || '').split(',').map(t => lc(t.trim())).filter(Boolean).every(t => tags.has(t))) { fit.push(e); continue; }
      if (!l.Stat || !COUNTED.has(l.Stat) || scaled(l) || l.PerLevel != null) { notCounted.push({ src: e.src, line: l }); continue; }
      fit.push(e);
    }


    { const k = fit.reduce((v, { l, roll }) => l.Stat === 'effect_inc' && lc(l.Of) === 'chill' ? v + num(l, roll) : v, 0); if (k) fit.forEach((e, i) => { if (e.l.ail === 'chill') fit[i] = Object.assign({}, e, { l: Object.assign({}, e.l, { V: e.l.V * Math.max(0, 1 + k / 100) }) }); }); }
    const tot = (stat, test) => { let v = 0; for (const { l, roll } of fit) if (l.Stat === stat && (!test || test(l))) v += num(l, roll); return v; };
    const typed = (l, t) => { const ts = arr(l.Types).map(lc); return !ts.length || ts.includes(TYPES[t]); };




    const curve = ((GD.gemGrowth || {}).Curves || {})[S.Curve] || [], growth = curve[Math.min(level, curve.length) - 1] || 1;
    let min = zero(), max = zero();
    const own = Math.max(0, TYPES.indexOf(lc(S.DamageType || 'physical')));
    if (isAttack) for (let t = 0; t < TYPES.length; t++) { min[t] = W.min[t] * S.WeaponPct / 100 * growth; max[t] = W.max[t] * S.WeaponPct / 100 * growth; }
    else if (S.BaseMin != null) { const sp = (W.spellPower || 100) / 100; min[own] = S.BaseMin * sp * growth; max[own] = S.BaseMax * sp * growth; }
    const avg = () => (sum(min) + sum(max)) / 2, steps = {};
    steps.base = avg();
    const baseMin = min.slice(), baseMax = max.slice();






    const addK = (S.AddedPct != null ? S.AddedPct : 100) / 100 * (isAttack && (S.AddedByWeaponTime || S.WeaponTimePct > 0) ? W.time / (((GD.gemGrowth || {}).Fit || {}).StandardUseTime || 0.6) : 1);
    for (const { l } of fit) if (l.Stat === 'added') {
      const t = TYPES.indexOf(lc(arr(l.Types)[0] || 'physical')); if (t < 0) continue;
      const lo = Array.isArray(l.V) ? l.V[0] : +l.V || 0, hi = l.V2 != null ? +l.V2 : Array.isArray(l.V) ? l.V[1] : lo;
      min[t] += lo * addK; max[t] += hi * addK;
    }
    for (const { l, roll } of fit) if (l.Stat === 'gain_as_extra') {
      const to = TYPES.indexOf(lc(l.To)), from = arr(l.From).map(lc); if (to < 0) continue;
      for (let t = 0; t < TYPES.length; t++) if (!from.length || from.includes(TYPES[t])) { min[to] += baseMin[t] * num(l, roll) / 100; max[to] += baseMax[t] * num(l, roll) / 100; }
    }







    {
      const own = isAttack ? 'attack' : 'spell', heroSpeed = () => { let v = 0; const c2 = { tags: new Set([own]), wield: ctx.wield, when: ctx.when }; for (const { l, roll } of hero.lines) if (l.Stat === 'speed' && !scaled(l) && l.PerLevel == null && reaches(l, c2)) v += num(l, roll); return v; };
      const A = hero.attributes, spd = heroSpeed();
      const read = { strength: A.str, dexterity: A.dex, intelligence: A.int, life: hero.life, mana: hero.mana, energy_shield: hero.es, armour: hero.armour, evasion: hero.evasion, block: hero.block, attack_speed: isAttack ? spd : 0, cast_speed: isAttack ? 0 : spd };
      for (const { l } of fit) if (l.Stat === 'engine') {
        const pct = Math.max(0, +read[lc(l.Read)] || 0) / l.N, to = TYPES.indexOf(lc(arr(l.Types)[0]));
        for (let t = 0; t < TYPES.length; t++) { const k = to < 0 ? t : to; min[k] += baseMin[t] * pct / 100; max[k] += baseMax[t] * pct / 100; }
      }
    }
    steps.added = avg();
    const addedMin = min.slice(), addedMax = max.slice();



    {
      const T5 = () => [0, 1, 2, 3, 4].map(() => [0, 0, 0, 0, 0]), A = T5(), B = T5(), C = T5(), ci = name => CORE.indexOf(TYPES.indexOf(lc(name)));
      const put = (M, from, to, pct, fwdOnly) => { const t = ci(to); if (t < 0 || t > 4) return; for (let f = 0; f < 5; f++) if (f !== t && (!from.length || from.includes(TYPES[CORE[f]])) && (!fwdOnly || t > f)) M[f][t] += pct; };
      if (S.OwnChange) put(A, [lc(S.OwnChange.From)], S.OwnChange.To, +S.OwnChange.Pct || 0);
      for (const e of fit) {
        if (e.l.Stat === 'skill_becomes') put(e.own ? A : B, [], e.l.To, e.l.V != null ? num(e.l, e.roll) : 100);
        if (e.l.Stat === 'change_type') put(C, arr(e.l.From).map(lc), e.l.To, num(e.l, e.roll), true);
      }
      for (const v of [min, max]) { const d = changeTypes(CORE.map(t => v[t]), A, B, C); CORE.forEach((t, i) => { v[t] = d[i]; }); }
    }
    steps.change = avg();
    const changedMin = min.slice(), changedMax = max.slice();





    const H = GD.scaling.Hero || {}, attr = { Str: 'str', Dex: 'dex', Int: 'int' }[S.Attribute];

    const attrInc = attr ? hero.attributes[attr] / 10 * (H.AttrDamagePer10 || 0) : 0;


    const mid = TYPES.map((_, t) => (min[t] + max[t]) / 2);
    const incOf = t => attrInc + tot('damage_inc', l => typed(l, t)), incSums = TYPES.map((_, t) => incOf(t));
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
    const hitMin = min.slice(), hitMax = max.slice(), avgHit = avg();



    const R = GD.ailmentRules || {};
    const critChance = neverCrit ? 0 : Math.min(R.ChanceTop || 100, ((H.CritBase != null ? H.CritBase : 8) + tot('crit_chance_base')) * (1 + tot('crit_chance_inc') / 100));
    const critMulti = (H.CritMultiBase || 150) + tot('crit_multi'), critK = 1 + critChance / 100 * (critMulti / 100 - 1);
    steps.crit = avgHit * critK;





    const E = enemyOf(GD, opts);
    let afterEnemy = 0;
    let enemyK = TYPES.map((_, t) => (100 - (E.resistBy[t] - tot('penetration', l => typed(l, t)) - tot('enemy_resist_lowered', l => typed(l, t)))) / 100 * (100 + tot('enemy_takes_more', l => typed(l, t))) / 100);
    const entShare = Math.max(0, Math.min(100, tot('entropy_share'))) / 100;
    for (let t = 0; t < TYPES.length; t++) afterEnemy += (hitMin[t] + hitMax[t]) / 2 * critK * enemyK[t] * (1 - entShare);
    steps.enemy = afterEnemy;



    const useBase = isAttack ? W.time * (S.WeaponTimePct != null ? S.WeaponTimePct : 100) / 100 : +S.UseTime || 0;
    const speed = 1 + tot('speed') / 100, useS = useBase > 0 ? useBase / speed : 0;



    const recovery = Math.max(0, 1 + (tot('cooldown_recovery') + (isMinion ? 0 : hero.attributes.dex / 10 * (H.DexRechargePer10 || 0))) / 100), cdS = cooldownAt(S, level);
    const cdEff = !cdS || isMinion ? 0 : CORE_COOLDOWN.has(id) ? (recovery > 0 ? cdS / recovery : Infinity) : cdS;
    const cycle = opts.fired ? (opts.fired.pace > 0 ? 1 / opts.fired.pace : Infinity) : Math.max(useS, cdEff);
    const usesK = cycle > 0 && isFinite(cycle) ? 1 / cycle : 0;

    const charge = { base: useBase, need: Math.max(useBase, CORE_COOLDOWN.has(id) || CORE_INTERVAL.has(id) ? cdS : 0), faster };






    const parts = arr(S.Parts), share = p => (p.Share != null ? +p.Share : 100) / 100, firsts = parts.filter(p => p.Copy === 'First');
    let hitsOnOne = firsts.length ? sum(firsts.map(p => (+p.OnOne || 0) * share(p))) : (S.HitsOnOne != null ? S.HitsOnOne : 1);
    const price0 = (GD.gemGrowth || {}).CopyPrice != null ? GD.gemGrowth.CopyPrice : 0.35;
    const priceOf = kind => Math.max(0, price0 + tot('copy_share', l => !l.Of || lc(l.Of) === 'all' || lc(l.Of) === kind) / 100), price = priceOf('arrow');
    const extraShots = Math.max(0, Math.floor(tot('extra_projectiles') + 1e-9)), repeats = Math.max(0, tot('repeats'));


    const arrowsOf = n => parts.length ? sum(parts.filter(p => p.Copy === 'Arrow').map(p => n * (+p.PerShot || 0) * share(p))) : (tags.has('projectile') ? n : 0);
    const shotsAdd = arrowsOf(extraShots) > 0, onTarget = shotsAdd && opts.projOnTarget > 0 ? Math.min(extraShots, Math.max(0, Math.floor(opts.projOnTarget) - 1)) : extraShots;
    hitsOnOne += again;
    let arrowHits = arrowsOf(onTarget) + jumpHits;
    const hitsFree = usesK * (hitsOnOne + arrowHits * price) * (1 + repeats * price);


    if (opts.hitsPerSec > 0 && hitsFree > 0) { const f = opts.hitsPerSec / hitsFree; hitsOnOne *= f; arrowHits *= f; notes.push('Hits per second set by hand: ' + opts.hitsPerSec + '.'); }
    const hitsK = usesK * (hitsOnOne + arrowHits * price) * (1 + repeats * price);








    let shock = null;
    {
      const sh = Object.values(GD.ailments || {}).find(a => a.Id === 'shock'), sl = sh && (sh.Mods || []).map(lineOf).find(l => l && l.Stat === 'enemy_takes_more'),
        sure = hitMax[TYPES.indexOf('lightning')] > 0 ? fit.reduce((v, { l }) => l.Rule === 'lay_on_hit' && lc((l.Args || {}).of) === 'shock' ? v + (l.Args.chance != null ? +l.Args.chance : 100) : v, 0) : 0;
      const c0 = noAil ? 0 : Math.min(100, tot('ailment_chance', l => lc(l.Of) === 'shock') + sure) / 100, critLay = critLays.has('shock') && hitMax[TYPES.indexOf('lightning')] > 0 ? critChance / 100 : 0, c = 1 - (1 - c0) * (1 - critLay), size = sl ? sl.V * Math.max(0, 1 + tot('effect_inc', l => lc(l.Of) === 'shock') / 100) : 0, n = usesK * (hitsOnOne + arrowHits) * (1 + repeats) * (sh ? sh.Seconds : 0);
      if (sl && c > 0 && n > 0) {
        const stands = 1 - Math.pow(1 - c, Math.floor(n)) * (1 - (n - Math.floor(n)) * c), tm = tot('enemy_takes_more', l => !arr(l.Types).length);
        const f = (100 + tm + size * stands) / (100 + tm);
        for (let t = 0; t < TYPES.length; t++) enemyK[t] *= f; afterEnemy *= f; steps.enemy = afterEnemy;
        shock = { chance: c * 100, size, stands, seconds: sh.Seconds, rate: n / sh.Seconds * c };
      }
    }






    let ruleHits = 0;
    for (const n of notCounted) {
      const l = n.line, A = l.Args || {}, ev = lc(A.event); if ((l.Rule !== 'burst_on' && l.Rule !== 'dragonling_attack') || !(A.v > 0)) continue;
      if (A.tags && !String(A.tags).split(/,\s*/).every(t => tags.has(lc(t)))) continue;
      const k = ev === 'nth hit' ? 1 / Math.max(1, +A.n || 1) : ev === 'crit' ? critChance / 100 : 0;
      ruleHits += hitsK * k * A.v / 100;
    }
    steps.uses = afterEnemy * usesK * hitsOnOne;
    steps.copies = afterEnemy * (hitsK + ruleHits);















    let ail = 0; const ailRows = [], part0 = parts.length ? share(parts[0]) : 1, lays = hitsK;
    const ailInc = (t, of) => incOf(t) + tot('ailment_damage_inc', l => of.includes(lc(l.Of)));
    for (const a of Object.values(GD.ailments || {})) {
      if (!a.PctOfHit || noAil) continue;
      const t = TYPES.indexOf(lc(a.Type)), chance = 1 - (1 - Math.min(R.ChanceTop || 100, tot('ailment_chance', l => lc(l.Of) === a.Id)) / 100) * (1 - (critLays.has(a.Id) ? critChance / 100 : 0));
      const part = mid[t] * part0; if (!(chance > 0) || !(part > 0)) continue;
      const k = (1 + ailInc(t, [a.Id, 'all_dot']) / 100) * ailMoreK[t] * (1 + tot('ailment_multi', l => !l.Of || [a.Id, 'all_dot'].includes(lc(l.Of))) / 100) * enemyK[t];
      const one = part * a.PctOfHit / 100 * k, laid = lays * chance;
      const secs = Math.max(0.5, Math.min(7.5, a.Seconds / Math.max(0.01, 1 + tot('ailment_faster', l => !l.Of || lc(l.Of) === a.Id) / 100)));
      let dps;
      if (a.Id === 'ignite') {


        const n = lays * secs, lit = 1 - Math.pow(1 - chance, Math.floor(n)) * (1 - (n - Math.floor(n)) * chance), top = Math.min(R.IgnitesTop || 3, 1 + Math.max(0, tot('extra_ignite')));
        dps = one / secs * (lit + Math.min(top - 1, Math.max(0, n * chance - lit)) * (R.IgniteAboveFirstPct || 35) / 100);
      }
      else dps = one * laid;

      const inLen = laid * secs; ail += dps; ailRows.push({ id: a.Id, chance: chance * 100, one, dps, seconds: secs, rate: laid, inc: ailInc(t, [a.Id, 'all_dot']), stands: 1 - Math.pow(1 - chance, Math.floor(lays * secs)) * (1 - (lays * secs - Math.floor(lays * secs)) * chance), held: inLen });
    }
    if (entShare > 0) {
      let one = 0; for (let t = 0; t < 5; t++) one += mid[t] * part0 * (1 + ailInc(t, ['entropy']) / 100) * moreK[t];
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
        const p = usesK * (ev === 'crit' ? critChance / 100 : 1) * (ev === 'ignite' ? chanceOf('ignite') : ev === 'nth poison' ? chanceOf('poison') : 1) / Math.max(1, +A.n || 1);
        if (!(p > 0)) continue;
        const T = 1 / p, D = row.seconds, cover = D < T ? D / (2 * T) : 1 - T / (2 * D);
        gain[of] = Math.max(gain[of] || 0, (A.v - 100) / 100 * cover);
      }
      for (const r of ailRows) if (gain[r.id] > 0) { ail += r.dps * gain[r.id]; r.dps *= 1 + gain[r.id]; r.payOut = gain[r.id]; }
    }
    if (ailRows.length) notes.push('Ailment damage follows the published rules but is not yet checked against the game.');
    steps.ailments = steps.copies + ail;




    const owners = arr((GD.minions || {}).Owners), sups = (gem.supports || []).map(sid => owners.find(o => lc(o.Id) === sid && o.LinkedSkill)).filter(Boolean),
      sup = sups.find(o => lc(o.Id) === 'totem_support') || sups[0]; // "With a Trap on the same Skill the Totem counts" (Spell Totem's card, supports.json, build 125.2)
    const owner = sup || owners.find(o => lc(o.Id) === id && o.BodyAt);
    let bodies = 1, bodyK = 1, totems = null;
    if (owner) {
      const extraOf = own => Math.max(0, tot(isMinion && !sup ? 'extra_minions' : 'extra_bodies', l => (own ? !!l.Of && lc(l.Of) !== 'minion' : true) && (!l.Of || tags.has(lc(l.Of)) || (sup && lc(owner.Id).startsWith(lc(l.Of))))));
      const whole = +owner.GrowInstead && golemBodies(GD, id) ? extraOf(true) : 0, extra = extraOf(false) - whole;
      const grow = +owner.GrowInstead || 0, at = arr(owner.BodyAt).filter(l => level >= l).length || 1;
      bodies = at + (grow ? Math.floor(whole + 1e-9) : Math.floor(extra + 1e-9));


      if (owner.Group === 'Placed' && (sup ? lc(sup.Id) === 'totem_support' : tags.has('totem'))) {
        totems = { most: bodies, count: opts.totemCount > 0 ? Math.max(1, Math.floor(opts.totemCount)) : bodies };
        bodies = totems.count;
      }



      bodyK = (owner.BodyShare != null ? owner.BodyShare / 100 : 1) * (1 + grow / 100 * extra) * (owner.Group === 'Army' ? bodies : 1 + (bodies - 1) * Math.max(0, (owner.Copy != null ? owner.Copy / 100 : price0) + tot('copy_share', l => !l.Of || lc(l.Of) === 'all') / 100));
    }
    const army = !!owner && owner.Group === 'Army';
    steps.summons = steps.ailments * (army ? bodyK : 1); steps.placed = steps.summons * (owner && !army ? bodyK : 1);
    if (isMinion) notes.push('Minion damage follows the game\'s own rules but is not yet checked against the game.');
    else if (owner) notes.push('Placed skills follow the game\'s own rules but are not yet checked against the game.');




    const mana = manaOf(GD, S, level, W) * manaMult * (1 - tot('skill_cost') / 100);

    return { skill: id, name: S.Name, gem: level, supports: (gem.supports || []).slice(), target: E.name, steps, growth, addedShare: addK, dps: steps.placed, avgHit, dpsHits: steps.copies,
      min: hitMin, max: hitMax, critChance, critMulti, useS, cycleS: cycle, speedMult: speed, areaMult: Math.sqrt(1 + tot('area_inc') / 100), manaCost: mana,
      pen: TYPES.map((_, t) => tot('penetration', l => typed(l, t))), ailments: ailRows, shock, bodies, totems, hitsOnOne,

      parts: { addedMin, addedMax, changedMin, changedMax, inc: incSums, more: moreK, focus: focus.src ? (mainId === id ? focus.v : -Math.min(100, focus.v2)) : 0, enemyK, lowered: TYPES.map((_, t) => tot('enemy_resist_lowered', l => typed(l, t))), entropyShare: entShare, entropyPays: (R.EntropyPaysPct || 155) / 100,
        critBase: neverCrit ? 0 : (H.CritBase != null ? H.CritBase : 8) + tot('crit_chance_base'), critInc: tot('crit_chance_inc'), ailmentMulti: tot('ailment_multi', l => !l.Of || lc(l.Of) === 'all_dot'), ailmentFaster: tot('ailment_faster', l => !l.Of),
        extraShots: shotsAdd ? extraShots : 0, onTarget: shotsAdd ? onTarget : 0, hitsPerSec: hitsK, hitsFree, repeats, cooldown: cdEff, bodyK: steps.ailments > 0 ? steps.placed / steps.ailments : 1 },
      copyPrice: price, charge, fired: opts.fired || null, notCounted, notes, counted: fit };
  }


  function listSkills(GD, ch) {
    const ids = [], seen = new Set(), push = id => { id = lc(id); if (id && id !== 'move' && GD.skills[id] && !seen.has(id)) { seen.add(id); ids.push(id); } };
    for (const id of ch.bar || []) push(id);
    for (const s of ch.skills || []) push(s.id);
    return ids;
  }

  const dealsDamage = (GD, id) => { const S = GD.skills[lc(id)]; return !!S && (S.WeaponPct != null || S.BaseMin != null); };


  function sheet(GD, ch, opts) {
    const hero = heroSheet(GD, ch, opts), ids = listSkills(GD, ch).filter(id => dealsDamage(GD, id)), run = pin => ids.map(id => calcSkill(GD, ch, id, Object.assign({}, opts, { hero }, pin ? { main: pin } : {})));
    const pin = lc((opts || {}).main || ch.main);
    let skills = run(pin), main = skills.find(s => s.skill === pin) || skills.filter(s => !s.fired).sort((a, b) => b.dps - a.dps)[0] || skills[0] || null;

    if (main && main.skill !== pin && hero.lines.some(({ l }) => l.Rule === 'focus' || l.Rule === 'combo')) { const id = main.skill; skills = run(id); main = skills.find(s => s.skill === id); }





    const bar = new Set((ch.bar || []).map(lc)), owners = new Set(arr((GD.minions || {}).Owners).filter(o => !o.LinkedSkill).map(o => lc(o.Id)));
    const total = main ? main.dps + skills.filter(s => s !== main && (s.fired || (bar.has(s.skill) && owners.has(s.skill)))).reduce((a, s) => a + s.dps, 0) : 0;
    return { hero, skills, main, total };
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

  const api = { TYPES, COUNTED, NOT_DAMAGE, noAilments, hitOnYou, curseLines, blessingLines, vowHold, enemyOf, characterFromBuild, collectLines, heroSheet, weaponOf, enemyOf, calcSkill, triggerOf, lasting, listSkills, dealsDamage, sheet, parseCopy, targetOpts, reaches, supportSockets, supportFits, supportNeed, supportMet, oathwordOf };
  root.BOSim125 = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

;









(function (root) {
  'use strict';
  const S5 = root.BOSim125 || (typeof require !== 'undefined' ? require('./sim125.js') : null);
  const OLD0 = root.BOSim || {};

  const OLD = !(root.location && /[?&]oldcalls\b/.test(root.location.search)) ? OLD0 : (() => { const o = {}, n = root.BO_OLD_CALLS = {}; for (const k of Object.keys(OLD0)) o[k] = typeof OLD0[k] !== 'function' ? OLD0[k] : function () { n[k] = (n[k] || 0) + 1; return OLD0[k].apply(OLD0, arguments); }; return o; })();
  const L5 = () => root.BOLines125 || null;
  const lc = s => String(s == null ? '' : s).toLowerCase();
  const arr = x => x == null ? [] : Array.isArray(x) ? x : [x];
  const none = v => !v || v === 'None' ? '' : lc(v);

  const DT = ['Physical', 'Fire', 'Cold', 'Lightning', 'Poison'];
  const TN = DT.concat(['Entropy']);



  function toChar(GD, ch, o) {
    if (!ch) return null;
    o = o || {};


    if (OLD0.socketedRunes) ch = OLD0.socketedRunes(GD, ch);
    const off = o.off instanceof Set ? o.off : new Set(), lv = ch.gemLevels || {};
    const skills = (ch.sockets || []).filter(s => s && s.skill).map(s => ({ id: lc(s.skill), level: lv[s.skill] || lv[lc(s.skill)] || 1, supports: (s.supports || []).map(x => lc(x).replace('@granted', '')), link: s.conduit === undefined ? undefined : none(s.conduit) }));
    for (const h of ch.hotbar || []) if (h && h !== 'move' && !skills.some(s => s.id === lc(h))) skills.push({ id: lc(h), level: lv[h] || 1, supports: [] });
    const c = { extra: [], blessings: blessingsUp(GD, ch, o), classId: ch.classId, level: ch.level || 1, rupture: +ch.rupture || 0, title: ch.name || '', passives: (ch.passives || []).filter(id => !off.has('node:' + id)), oaths: ch.oaths || {},
      dragon: { aspect: ch.dragonAspect || '', nodes: ch.dragonNodes || [], cls: OLD0.dragonClass ? OLD0.dragonClass(GD, ch) : lc(ch.classId) }, bar: (ch.hotbar || []).filter(h => h && h !== 'move').map(lc), skills,
      items: (ch.items || []).filter(i => i && GD.bases[lc(i.base)] && !off.has('item:' + i.slot)).map(i => ({ slot: i.slot, base: lc(i.base), rarity: i.rarity || 'Normal',
        unique: i.rarity === 'Unique' ? none(i.unique) : '', name: i.name || '', runes: (i.runes || []).map(lc), affixes: (i.affixes || []).filter(a => a && GD.affixes[lc(a.id)]).map(a => ({ id: lc(a.id), v: a.v, v2: a.v2 })),
        rolls: redRolls(GD, i), itemLevel: i.level || i.itemLevel || undefined, quality: i.quality || 0 })) };
    c.extra = extraLines(GD, o.extra).concat(enemyLines(GD, ch, o, c), potionLines(GD, o));
    return c;
  }



  const woesOf = (GD, c) => 1 + S5.collectLines(GD, c).reduce((n, { l, roll }) => n + (l.Stat === 'extra_curse' && lc(l.Of) === 'woe' ? (roll != null ? +roll : +l.V || 0) : 0), 0);
  const woeLimit = (GD, ch) => woesOf(GD, toChar(GD, ch, {}));

  function woesHeld(GD, ch, list, c) {
    const woes = list.filter(x => x.Kind === 'Woe'); if (woes.length < 2) return list;
    const bar = arr(ch && ch.hotbar).map(lc), at = x => { const i = bar.indexOf(lc(x.Skill || x.Id)); return i < 0 ? 1e3 : i; };
    const keep = new Set(woes.map((x, i) => [x, at(x), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).slice(-(c ? woesOf(GD, c) : woeLimit(GD, ch))).map(x => x[0]));
    return list.filter(x => x.Kind !== 'Woe' || keep.has(x));
  }


  const cursesTicked = (GD, o) => Object.entries((o && o.curses) || {}).filter(([id, c]) => c && c.on && (GD.curses || {})[lc(id)]).map(([id]) => GD.curses[lc(id)]);
  const cursesOn = (GD, ch, o, c) => woesHeld(GD, ch, cursesTicked(GD, o), c);
  function enemyLines(GD, ch, o, c0) {
    const out = [], lv = (ch && ch.gemLevels) || {};
    for (const c of cursesOn(GD, ch, o, c0)) out.push(...S5.curseLines(GD, c.Id, lv[c.Skill] || lv[c.Id] || 1));
    if (+o.extraTakenPct) out.push({ Stat: 'enemy_takes_more', V: +o.extraTakenPct, src: 'Configure Enemy', foe: true });
    return out;
  }


  function blessingsUp(GD, ch, o) {
    const off = o.off instanceof Set ? o.off : new Set(), lv = ch.gemLevels || {}, out = [];

    const sworn = Array.isArray(ch.swornVows) && ch.swornVows.length ? new Set(ch.swornVows.map(lc)) : null;
    for (const h of ch.hotbar || []) { const b = (GD.blessings || {})[lc(h)]; if (b && b.Kind === 'Vow' && !off.has('vow:' + b.Id) && (!sworn || sworn.has(lc(b.Id)))) out.push({ id: b.Id, level: lv[h] || lv[lc(h)] || 1 }); }
    for (const k of ['fury', 'insight', 'resolve']) { const n = +((o.charges || {})[k]) || 0; if (n > 0 && !off.has('charge:' + k)) out.push({ id: k, stacks: n }); }
    return out;
  }

  function sourceRows(GD, ch, o) {
    const all = Object.assign({}, o, { off: new Set() }), out = [];
    for (const b of blessingsUp(GD, ch || {}, all)) { const B = (GD.blessings || {})[b.id] || (GD.blessings || {})[lc(b.id)]; if (B && B.Kind === 'Vow') out.push({ key: 'vow:' + B.Id, label: B.Name || B.Id, group: 'Vows & Heralds' }); }
    for (const p of (o || {}).potions || []) if (p && p.key) out.push({ key: p.key, label: p.label || p.name || p.src || p.key, group: 'Potions' });
    return out;
  }

  function potionLines(GD, o) {
    const off = o.off instanceof Set ? o.off : new Set(), out = [];
    for (const p of o.potions || []) { if (!p || off.has(p.key)) continue; for (const l of extraLines(GD, p.mods || p.Mods || [])) out.push(Object.assign({}, l, { src: p.name || p.src || 'Potion' })); }
    return out;
  }

  function laidMark(GD, hero, o) {
    const e = hero.lines.find(({ l }) => l.mark && l.Stat === 'enemy_takes_more');
    return e && !cursesTicked(GD, o).some(c => c.Kind === 'Mark') ? { pct: e.l.V } : null;
  }


  function curseRows(GD, ch, o, hero) {
    return cursesOn(GD, ch, o).map(c => {
      const row = { id: c.Id, name: c.Name, kind: c.Kind, eff: 1, taken: 0, elem: {}, dot: 0, resDown: {}, dread: 0 };
      const base = S5.curseLines(GD, c.Id, ((ch && ch.gemLevels) || {})[c.Skill] || 1), on = hero ? hero.lines.map(e => e.l).filter(l => l.foe && l.src === c.Name) : [];
      if (on.length === base.length && base.length && base[0].V) row.eff = on[0].V / base[0].V;
      for (const l of on.length ? on : base) {
        const types = arr(l.Types).map(cap);
        if (l.Stat === 'enemy_takes_more') { if (types.length) for (const t of types) row.elem[t] = l.V; else row.taken = l.V; }
        else if (l.Stat === 'enemy_resist_lowered') for (const t of types.length ? types : DT) row.resDown[t] = l.V;
        else if (l.Stat === 'ailment_multi') row.dot = l.V;
      }
      return row;
    });
  }



  function extraLines(GD, extra) {
    const out = [];
    for (const m of extra || []) {
      if (!m) continue;
      const mode = m.Mode || m.mode, base = typeof mode === 'string' && mode[0] === '~' && GD.lineByKey ? GD.lineByKey[mode.slice(1)] : null;
      const v = m.Value != null ? m.Value : m.v, v2 = m.Value2 != null ? m.Value2 : m.v2;
      if (base) out.push(Object.assign({}, base, v != null && !Array.isArray(base.V) || v ? { V: v } : {}, v2 ? { V2: v2 } : {}, { src: m.src || 'What-if' }));
      else if (m.V != null || m.Rule) out.push(m);
    }
    return out;
  }


  function redRolls(GD, i) {
    if (i.rarity !== 'Unique') return undefined;
    if (Array.isArray(i.rolls)) return i.rolls;
    const out = []; for (const a of i.affixes || []) { const m = /^unique:(\d+)$/.exec(a && a.id || ''); if (m && a.v != null) out[+m[1]] = +a.v; }
    return out;
  }

  function toOpts(ch, o) {
    o = o || {};
    const out = {};
    if (ch && ch.nm && ch.nm.copy) Object.assign(out, S5.targetOpts(S5.parseCopy(ch.nm.copy).target));
    const rl = +o.ruptureLevel || +(ch && ch.nm && ch.nm.rl) || +(ch && ch.enemyRL) || 0;
    if (rl > 0) { out.ruptureLevel = rl; delete out.rivenTier; }
    const rank = o.rank || ({ normal: 'white', white: 'white', magic: 'magic', rare: 'rare', boss: 'guardian', guardian: 'guardian', pinnacle: 'pinnacle' })[lc(o.enemyRarity)];
    if (rank) out.rank = rank;

    const set = {}; for (const [k, v] of Object.entries(o.enemyRes || {})) if (v !== '' && v != null && isFinite(+v)) set[lc(k)] = +v;
    if (Object.keys(set).length) out.enemyResist = set;
    if (o.guardianStrong) out.guardianStrong = lc(o.guardianStrong);
    if (o.guardianWeak) out.guardianWeak = lc(o.guardianWeak);

    const kinds = new Set(lastGD ? cursesTicked(lastGD, o).map(c => c.Kind) : []), when = new Set(o.when || []);
    if (kinds.has('Woe')) when.add('enemy_woe'); if (kinds.has('Sentence')) when.add('enemy_sentenced'); if (kinds.has('Mark')) when.add('enemy_marked');
    if (when.size) out.when = [...when];


    const pin = o.mainSkill || (ch && ch.mainSkill && (ch.sockets || []).some(s => s && lc(s.skill) === lc(ch.mainSkill)) ? ch.mainSkill : '');
    if (pin) out.main = lc(pin);
    if (+o.totemCount > 0) out.totemCount = +o.totemCount;
    if (+o.projOnTarget > 0) out.projOnTarget = +o.projOnTarget;
    if (+o.hitsPerSecOverride > 0) out.hitsPerSec = +o.hitsPerSecOverride;
    if (+o.enemyDistance > 0) out.distance = +o.enemyDistance;
    return out;
  }




  function weaponMiss(GD, ch, sk, W) {
    const kinds = arr(sk.WeaponKinds).map(lc); if (!kinds.length || sk.WeaponPct == null) return '';
    const it = (ch.items || []).find(i => i && i.slot === 'MainHand'), b = it && GD.bases[lc(it.base)], off = (ch.items || []).find(i => i && i.slot === 'OffHand'), ob = off && GD.bases[lc(off.base)];
    const kind = b ? lc((GD.weapons[lc(b.Weapon)] || {}).Kind) : 'fist';
    if (!kind || kinds.includes(kind) || (kind === 'onehandmace' && kinds.includes('maceshield') && ob && ob.Class === 'Shield')) return '';
    return b ? sk.Name + ' cannot be used with ' + (b.TypeName ? 'a ' + lc(b.TypeName) : 'this weapon') : sk.Name + ' needs a weapon';
  }


  function calcSkill(GD, ch, skillId, o) {
    o = o || {};
    const id = lc(skillId), sk = GD.skills[id];
    if (!sk) return { error: 'Unknown skill ' + skillId };
    if (!S5.dealsDamage(GD, id)) return { unsupported: true, skillId: id, skill: sk, notes: [sk.Name + ' deals no damage of its own.'], reason: 'no damage of its own' };
    const c = toChar(GD, ch, o);
    let g = c.skills.find(s => s.id === id); if (!g) { g = { id, level: 1, supports: [] }; c.skills.push(g); }
    if (o.gemLevel) g.level = +o.gemLevel;
    const sup = o.supportsOverride || o.supports; if (Array.isArray(sup)) g.supports = sup.map(x => lc(x).replace('@granted', ''));
    const own = g.level, opts = toOpts(ch, o); if (opts.main) c.main = opts.main;
    if (o.coc === false) opts.hand = true; else if (o.cocSource) opts.triggerSource = lc(o.cocSource);
    const hero = S5.heroSheet(GD, c, opts), r = S5.calcSkill(GD, c, id, Object.assign({}, opts, { hero })), W = S5.weaponOf(GD, c), E = S5.enemyOf(GD, opts);
    const isAttack = sk.WeaponPct != null, critK = 1 + r.critChance / 100 * (r.critMulti / 100 - 1);
    const hit = {}, hitDpsByType = {}, mitig = { armourReduction: 0 }, resist = {}, pen = {}, baseParts = {}, convertedParts = {}, scaleInfo = {};
    const usesPerSec = r.cycleS > 0 ? 1 / r.cycleS : 0, hitsPerUse = usesPerSec > 0 ? r.parts.hitsPerSec / usesPerSec : 1;
    TN.forEach((T, t) => {
      const mn = r.min[t] || 0, mx = r.max[t] || 0; if (t < 5) { resist[T] = E.resistBy[t]; pen[T] = r.pen[t] || 0; }
      if (!(mn + mx > 0)) return;
      hit[T] = { min: mn, max: mx, avg: (mn + mx) / 2 };
    });


    const P = r.parts, after = r.steps.enemy, before = r.steps.crit || 0, bodyK = P.bodyK, met = {};
    TN.forEach((T, t) => {
      if (t < 5) { resist[T] -= P.lowered[t]; const eff = resist[T] - pen[T]; mitig[T] = { effRes: eff, k: P.enemyK[t], taken: eff < 100 ? P.enemyK[t] / ((100 - eff) / 100) : 1 }; }
      if (P.addedMax[t] > 0) baseParts[T] = [P.addedMin[t], P.addedMax[t]];
      if (hit[T]) { convertedParts[T] = [P.changedMin[t], P.changedMax[t]]; scaleInfo[T] = { inc: P.inc[t], more: P.more[t] }; met[T] = hit[T].avg * P.enemyK[t]; }
    });
    const metAll = Object.values(met).reduce((a, x) => a + x, 0), hitDps = r.dpsHits * bodyK;
    for (const T of Object.keys(hit)) hitDpsByType[T] = metAll > 0 ? hitDps * met[T] / metAll : 0;

    const row = idn => r.ailments.find(a => a.id === idn), ail = idn => (row(idn) || {}).dps * bodyK || 0, ailments = {};
    for (const idn of ['poison', 'ignite', 'bleed']) {
      const a = row(idn); if (!a) continue;
      ailments[idn] = { chance: a.chance, dps: a.dps * bodyK, inc: a.inc, duration: a.seconds, tipDuration: a.seconds, uptime: a.stands, stacks: a.held, stacksRaw: a.held, cap: 'no limit', perStack: a.one / a.seconds, perHitTotal: a.one, dps1: a.one / a.seconds, rollsPerLife: a.held };
    }
    const ent = row('entropy'), entropy = ent ? { dps: ent.dps * bodyK, raw: ent.dps * bodyK / P.entropyPays, share: P.entropyShare, multi: (P.entropyPays - 1) * 100, more: 1, taken: 1 } : null;
    const miss = weaponMiss(GD, ch, sk, W);
    const pool = hero.mana, held = Math.min(hero.mana, S5.vowHold(GD, c, hero.mana)), cost = r.manaCost || 0, spend = cost * usesPerSec, regen = pool * (((GD.scaling || {}).Hero || {}).ManaRegenPct || 0) / 100;
    const mods = r.counted.map(e => countedMod(GD, e, P.focus)), notModelled = r.notCounted.map(e => ({ src: e.src, text: lineText(GD, e.line), line: e.line }));
    return {
      era: 125, skillId: id, skill: sk, weaponMiss: miss || undefined, notes: r.notes.concat(miss ? [miss + ': in the game it will not work.'] : []), used: new Map(mods.map(m => [m, true])), /* line -> why, as sim.js: the Item Simulator reads the pairs */ sources: sourceRows(GD, ch, o), supports: r.supports.slice(), mods, channelRamp: 0,
      attr: { Str: hero.attributes.str, Dex: hero.attributes.dex, Int: hero.attributes.int },
      gem: { own, bonus: r.gem - own, total: r.gem }, links: null,
      coc: r.fired ? { source: r.fired.source, sourceName: r.fired.sourceName, mode: r.fired.mode, event: r.fired.event, attack: isAttack, rate: r.fired.pace, pVolley: r.fired.event === 'crit' ? r.fired.crit / 100 : 1 } : undefined,
      base: { kind: isAttack ? 'attack' : 'spell', weapon: { name: W.bare ? 'Bare hands' : ((GD.bases[(c.items.find(i => i.slot === 'MainHand') || {}).base] || {}).Name || ''), dmg: {}, aps: W.time > 0 ? 1 / W.time : 0, crit: r.critChance, physInc: 0, isStaff: false, spellPower: W.spellPower },
        effectiveness: isAttack ? sk.WeaponPct / 100 * r.growth : null, levelFactor: r.growth },
      baseParts, convertedParts, convTrace: [], scaleInfo,

      kindTrace: [].concat(...S5.TYPES.map((f, i) => P.addedMax[i] > P.changedMax[i] + 1e-9 ? S5.TYPES.filter((t, j) => P.changedMax[j] > P.addedMax[j] + 1e-9).map(t => ({ from: cap(f), to: cap(t), pct: 1, extra: false })) : [])),
      crit: { base: P.critBase, chance: r.critChance, raw: P.critBase * (1 + P.critInc / 100), multi: r.critMulti, factor: critK, inc: P.critInc, crit29: null, sheetMulti: null },
      speed: { inc: (r.speedMult - 1) * 100, more: 1, animRate: 1, rateMult: r.speedMult, usesPerSec, useTime: r.useS, cooldown: P.cooldown, stat: isAttack ? 'AttackSpeed' : 'CastSpeed', hitFactor: 1 },
      hits: { repeats: P.repeats, projectiles: P.extraShots ? P.extraShots + 1 : 0, projOnTarget: P.onTarget + 1, auto: P.hitsFree, projWeight: 1, perHitFactor: 1, orbit: false, strikes: 1, hitsPerUse, hitsPerSec: usesPerSec * hitsPerUse, fullHitsPerSec: usesPerSec * hitsPerUse },
      totem: r.totems ? { count: r.totems.count, most: r.totems.most, every: r.cycleS } : undefined, // "Totems are as fast as you" (the gem's card)
      hit, hitAvg: r.avgHit, hitAvgCrit: before, sheetHitDps: r.dpsHits, marks: laidMark(GD, hero, o), hallowed: { sources: [], best: null, taken: 1, crit: 0, critBefore: r.critChance },
      enemy: { level: opts.ruptureLevel || opts.rivenTier || 1, rarity: o.enemyRarity || 'boss', name: E.name, resist, pen, armour: 0, guardian: null, curses: curseRows(GD, ch, o, hero), activeCurses: curseRows(GD, ch, o, hero), curseEffInc: 0, life: E.life },
      mitig, entropy, hitDpsByType, hitDps, shockHalf: 0, ailments: Object.assign({ dotMulti: P.ailmentMulti, durationInc: P.ailmentFaster ? (1 / Math.max(0.01, 1 + P.ailmentFaster / 100) - 1) * 100 : 0, rows: r.ailments }, ailments,

        r.shock ? { shock: { chance: r.shock.chance, size: r.shock.size, raw: r.shock.size, avg: r.shock.stands, stacks: 1, rate: r.shock.rate, duration: r.shock.seconds, pct: r.shock.size * r.shock.stands } } : {}), barShock: [], barShockNone: [], freeze: null,
      poisonDps: ail('poison'), igniteDps: ail('ignite'), bleedDps: ail('bleed'), entropyDps: ail('entropy'),
      panelHitPart: r.dpsHits, panelBleedPart: 0, panelDps: r.dps, totalDps: r.dps, afterEnemyHit: after,
      mana: { max: pool, reserved: held, pool: pool - held, regen, cost, listed: cost, mult: 1, costInc: 0, cut: 1, refund: 0, spend, onHit: 0, leech: 0, gain: regen, sustained: regen >= spend, lasts: spend > regen ? pool / (spend - regen) : Infinity, ok: true, skip: !(cost > 0) },
      notModelled, steps: r.steps, hero, r125: r,
    };
  }

  const num = (l, roll) => Array.isArray(l.V) ? (roll != null ? roll : (l.V[0] + l.V[1]) / 2) : +l.V || 0;
  function lineText(GD, l) { const T = L5(); try { if (T) { const t = T.text(GD, l); return (t && t.text) || (typeof t === 'string' ? t : '') || (T.plain ? T.plain(l) : ''); } } catch (e) { /* plain below */ } return l.Stat || l.Rule || ''; }



  const OLD_NAME = { life: ['Life', 'Flat'], life_inc: ['Life', 'Inc'], mana: ['Mana', 'Flat'], mana_inc: ['Mana', 'Inc'], energy_shield: ['EnergyShield', 'Flat'], energy_shield_inc: ['EnergyShield', 'Inc'],
    armour: ['Armour', 'Flat'], armour_inc: ['Armour', 'Inc'], evasion: ['Evasion', 'Flat'], evasion_inc: ['Evasion', 'Inc'], block: ['Block', 'Flat'], resist: ['Resist', 'Flat'], max_resist: ['MaxResist', 'Flat'],
    damage_inc: ['Damage', 'Inc'], damage_more: ['Damage', 'More'], crit_chance_inc: ['CritChance', 'Inc'], crit_multi: ['CritMulti', 'Flat'], penetration: ['Penetration', 'Flat'], gem_level: ['SkillLevel', 'Flat'],
    area_inc: ['Area', 'Inc'], move_speed: ['MoveSpeed', 'Inc'], life_regen: ['LifeRegenPct', 'Flat'], added: ['AddedDamage', 'Flat'], item_rarity: ['ItemRarity', 'Inc'], mana_regen_inc: ['ManaRegen', 'Inc'] };
  const cap = t => { t = String(t); return t === 'chaos' ? 'Entropy' : t.charAt(0).toUpperCase() + t.slice(1); };
  function oldName(l) {
    const types = arr(l.Types).map(lc), el = ['fire', 'cold', 'lightning'].every(t => types.includes(t)) && types.length === 3;
    const tags = (el ? ['Elemental'] : types.map(cap)).concat(arr(l.Tags).map(cap));
    if (l.Stat === 'attribute') { const a = { strength: 'Str', dexterity: 'Dex', intelligence: 'Int', all_attributes: 'Attributes' }[l.Of]; return a ? { stat: a, mode: 'Flat', tags } : null; }
    if (l.Stat === 'speed') return { stat: arr(l.Tags).map(lc).includes('spell') ? 'CastSpeed' : 'AttackSpeed', mode: 'Inc', tags: tags.filter(t => t !== 'Spell' && t !== 'Attack') };
    const n = OLD_NAME[l.Stat]; return n && !arr(l.When).length && l.Per == null && l.PerStack == null ? { stat: n[0], mode: n[1], tags } : null;
  }




  let modSeq = 0;
  function lineMods(GD, e) {
    const l = e.l || e.line || e, plain = !arr(l.When).length && l.Per == null && l.PerStack == null && !arr(l.Tags).length;
    const row = (stat, mode, tags, v, key) => ({ stat, mode, tags, v, v2: 0, local: false, src: e.src || '', key: key || e.key || '', text: lineText(GD, l), line: l });
    if (plain && (l.Stat === 'resist' || l.Stat === 'max_resist')) {
      const types = arr(l.Types).map(lc), el = ['fire', 'cold', 'lightning'].every(t => types.includes(t)), stat = l.Stat === 'resist' ? 'Resist' : 'MaxResist', v = num(l, e.roll);
      const out = el ? [row(stat, 'Flat', ['Elemental'], v)] : [];
      for (const t of types) if (!(el && ['fire', 'cold', 'lightning'].includes(t)) && t !== 'physical') out.push(row(stat, 'Flat', [cap(t)], v));
      if (!types.length) out.push(row(stat, 'Flat', ['Elemental'], v), row(stat, 'Flat', ['Poison'], v));
      return out;
    }
    if (plain && l.Stat === 'damage_taken') return [row('DamageTaken', 'Inc', arr(l.Types).map(cap), -num(l, e.roll), 'taken#' + (++modSeq))];
    if (plain && l.Stat === 'taken_as' && arr(l.From).map(lc).join() === 'physical' && lc(l.To) === 'elemental') return [row('PhysTakenAsElemental', 'Flat', [], num(l, e.roll))];
    if (plain && l.Stat === 'mana_before_life') return [row('ManaBeforeLife', 'Flat', [], num(l, e.roll))];
    if (plain && l.Stat === 'armour_vs_elements') return [row('ArmourVsElementalPct113', 'Flat', [], num(l, e.roll))];
    return [lineMod(GD, e)];
  }
  function lineMod(GD, e) {
    const l = e.l || e.line || e, on = oldName(l);
    if (on) return { stat: on.stat, mode: on.mode, tags: on.tags, v: num(l, e.roll), v2: l.V2 != null ? +l.V2 : 0, local: false, src: e.src || '', key: e.key || '', text: lineText(GD, l), line: l };
    return { stat: l.Stat || l.Rule || '', mode: '', tags: arr(l.Tags).concat(arr(l.Types)), v: num(l, e.roll), v2: l.V2 != null ? +l.V2 : 0, local: false, src: e.src || '', key: e.key || '', text: lineText(GD, l), line: l };
  }

  const AIL_NAME = { ailment_chance: 'Chance', ailment_damage_inc: 'Damage' };
  function countedMod(GD, e, focus) {
    const l = e.l, of = lc(l.Of), m = lineMod(GD, arr(l.When).length ? Object.assign({}, e, { l: Object.assign({}, l, { When: undefined }) }) : e);
    const as = (stat, mode, v) => Object.assign(m, { stat, mode }, v != null ? { v } : {});
    m.text = lineText(GD, l); m.line = l;
    if (l.Rule === 'focus') { const A = l.Args || {}; as('Damage', 'More', focus > 0 ? +A.v || 0 : -(+A.v2 || 0)); }
    else if (AIL_NAME[l.Stat] && /^(poison|ignite|bleed|shock)$/.test(of)) as(cap(of) + AIL_NAME[l.Stat], l.Stat === 'ailment_chance' ? 'Flat' : 'Inc');
    else if (l.Stat === 'ailment_multi' && (!of || of === 'all_dot')) as('DotMulti', 'Flat');
    else if (l.Stat === 'ailment_faster' && !of) as('AilmentDuration', 'Inc');
    else if (l.Stat === 'effect_inc' && of === 'shock') as('ShockEffect', 'Inc');
    else if (l.Stat === 'entropy_share') as('EntropyShare', 'Flat');
    else if (l.Stat === 'cooldown_recovery') as('Cooldown', 'Inc');
    else if (l.Stat === 'gain_as_extra') as('DamageAsExtra', 'Flat');
    else if (l.Stat === 'change_type') as('Convert', 'Flat');
    return m;
  }
  function collectMods(GD, ch, o) {
    const c = toChar(GD, ch, o), lines = c ? S5.collectLines(GD, c) : [];
    return { mods: [].concat(...lines.map(e => lineMods(GD, e))), notes: [], sources: ch ? sourceRows(GD, ch, o) : [], fury: null };
  }













  function dragonShape(GD) {
    const D = GD && GD.dragon; if (!D || !(GD.era >= 125) || D.raw) return;
    const raw = D.classes || {}, classes = {}, classAspects = {}, aspects = {};


    let crownCost = 3, version = 125; const crownSlots = {};
    for (const [c, d] of Object.entries(raw)) {
      const into = classes[c] = {}; classAspects[c] = {}; version = d.TreeVersion || version;
      for (const k of ['War', 'Ward']) if (d.CrownSlots && d.CrownSlots[k] != null) crownSlots[k + 'Crown'] = +d.CrownSlots[k];
      for (const n of arr(d.Nodes)) { into[n.Id] = Object.assign({}, n, { Cost: n.Cost || (n.Kind === 'Core' ? 0 : 1) }); if (n.Kind === 'WarCrown' && n.Cost) crownCost = n.Cost; }
      for (const [aid, a] of Object.entries(d.Aspects || {})) { classAspects[c][aid] = { Mods: a.Mods || [], Text: a.Text || '' }; if (!aspects[aid]) aspects[aid] = { Name: aid, Mods: a.Mods || [], Text: a.Text || '', Color: '' }; }
    }
    GD.dragon = { raw, classes, classAspects, aspects, moved: {}, rules: {}, classAspect: {}, ascend: { enabled: false, classes: [] },
      tree: { asc2: true, d119: true, d121: true, version, crownKinds: ['WarCrown', 'WardCrown'], freeKinds: [], heartCrowns: 1, crownCost, crownSlots, milestones: [], hatch: 0, maxCrowns: 2,
        ruptures: [10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 120, 140, 160, 180, 200], rivenRuptures: [25, 50, 75, 100] } };
  }
  function prepare(GD) {

    for (const k of Object.values(GD.skills || {})) for (const [o, n, f] of [['Effectiveness', 'WeaponPct', 0.01], ['SpellMin', 'BaseMin', 1], ['SpellMax', 'BaseMax', 1], ['CastTime', 'UseTime', 1]])
      if (k[n] != null && k[o] == null) Object.defineProperty(k, o, { value: k[n] * f, enumerable: false, configurable: true, writable: true });
    if (GD && GD.era >= 125) lastGD = GD;
    dragonShape(GD);
    if (!GD || !(GD.era >= 125) || GD.lineByKey) return GD;
    const T = L5(), byKey = GD.lineByKey = {}, keyOf = new Map();
    const one = l => {
      if (!l || typeof l !== 'object' || !(l.Stat || l.Rule) || l.Mode) return l;
      const sig = T ? T.sig(l) : JSON.stringify(l); let k = keyOf.get(sig);
      if (k == null) { k = keyOf.size.toString(36); keyOf.set(sig, k); byKey[k] = l; }
      const v = l.Rule ? (l.Args || {}).v : l.V;
      l.Mode = '~' + k; if (!l.Stat) l.Stat = l.Rule; if (!l.Tags) l.Tags = [];
      l.Value = Array.isArray(v) ? v[0] : +v || 0; l.Value2 = l.V2 != null ? +l.V2 : Array.isArray(v) ? v[1] : 0;
      return l;
    };
    const list = a => { for (const l of arr(a)) one(l && l.Line ? l.Line : l); };
    const held = a => { for (const m of arr(a)) if (m && typeof m === 'object') { const l = one(m.Line || m); if (!m.Mod) Object.defineProperty(m, 'Mod', { value: l, enumerable: false }); } };
    for (const n of Object.values(GD.nodes || {})) list(n.Mods);
    for (const o of Object.values(GD.oaths || {})) list(o.Mods);
    for (const b of Object.values(GD.bases || {})) list(b.Implicits);
    for (const r of Object.values(GD.runes || {})) { list(r.Weapon); list(r.Armour); }
    for (const p of Object.values(GD.supports || {})) { list(p.Mods); list(p.Lines); }
    for (const k of Object.values(GD.skills || {})) { list(k.Lines); for (const r of arr(k.AtLevel)) list(r.Lines); }
    for (const a of Object.values(GD.affixes || {})) if (a.Line) { one(a.Line); if (!a.Mod) Object.defineProperty(a, 'Mod', { value: a.Line, enumerable: false }); }
    for (const u of Object.values(GD.uniques || {})) held(u.Mods);
    for (const w of arr(GD.runewords)) held(w.Mods);
    for (const c of Object.values((GD.dragon || {}).raw || {})) { for (const a of Object.values(c.Aspects || {})) list(a.Mods); for (const n of arr(c.Nodes)) list(n.Mods); }

    const P = GD.potions;
    if (P && !P.Liquid) { P.Liquid = {}; for (const t of arr(P.Types)) { const c = t.Liquid; if (c) P.Liquid[t.Id] = 'rgb(' + [c.R, c.G, c.B].map(v => Math.round(v * 255)).join(', ') + ')'; if (!t.Mods) t.Mods = arr(t.Lines); } }
    if (!GD.statText) GD.statText = {}; if (!GD.statTextNeg) GD.statTextNeg = {};
    return GD;
  }

  function modText(GD, m) {
    if (!m) return '';
    if (m.text) return String(m.text).replace(/\{(0|v)\}/g, m.v).replace(/\{1\}/g, m.v2);
    const l = m.line || (GD && GD.lineByKey && typeof m.mode === 'string' && m.mode[0] === '~' ? GD.lineByKey[m.mode.slice(1)] : null);
    if (!l) return m.stat || '';
    const T = L5(); if (!T) return l.Stat || '';
    const own = l.Rule ? (l.Args || {}).v : l.V, v = m.v != null && (m.v !== 0 || own == null || typeof own === 'number') ? m.v : undefined;
    try { return T.text(GD, l, v, m.v2 || l.V2 != null ? m.v2 : undefined).text; } catch (e) { return l.Stat || ''; }
  }


  const socketsFor = (GD, ch, skill, lvl) => S5.supportSockets(GD, lvl || ((ch && ch.gemLevels) || {})[skill] || 1);
  function supportChoices(GD, ch, skill) {
    return Object.values(GD.supports).filter(P => P && P.Name && S5.supportFits(GD, skill, P.Id)).sort((a, b) => a.Name.localeCompare(b.Name))
      .map(P => ({ id: lc(P.Id), name: P.Name, desc: P.Text || P.Description || '' }));
  }
  const dealsNoHits = sk => !sk || !S5.dealsDamage({ skills: { [lc(sk.Id)]: sk } }, sk.Id);
  const skillSimmable = (GD, id) => S5.dealsDamage(GD, typeof id === 'string' ? id : (id && id.Id));

  function listSkills(GD, ch, all) {
    const seen = new Set(), out = [], push = (id, where) => { if (!id || id === 'move' || seen.has(lc(id)) || !GD.skills[lc(id)]) return; seen.add(lc(id)); out.push({ id, where, name: GD.skills[lc(id)].Name }); };
    (ch.hotbar || []).forEach(id => push(id, 'Hotbar')); (ch.sockets || []).forEach(s => push(s.skill, 'Socketed')); (ch.gems || []).forEach(id => push(id, 'Owned gem'));
    return out;
  }




  function supportSearch(GD, ch, skillId, o, opt) {
    o = o || {}; opt = opt || {};
    const lvl = o.gemLevel || (ch.gemLevels || {})[skillId] || 1, slots = socketsFor(GD, ch, skillId, lvl);
    const blocked = new Set((opt.blocked || []).map(lc)), owned = OLD0.ownedSupports ? OLD0.ownedSupports(ch) : new Set();
    const fits = supportChoices(GD, ch, skillId).map(c => c.id);


    const attrs = heroOf(GD, ch, o).attributes, met = id => S5.supportMet(GD, id, attrs);
    const pinned = (opt.pinned || []).map(lc).filter(id => fits.includes(id)).slice(0, slots);
    const pool = fits.filter(id => !blocked.has(id) && !pinned.includes(id) && met(id) && (opt.pool !== 'owned' || owned.has(id)));
    const k = Math.max(0, Math.min(slots - pinned.length, pool.length)), keep = opt.keep || 15, results = [], seen = new Map();
    let tried = 0;
    const evalSet = picks => {
      const key = picks.slice().sort().join('|'); if (seen.has(key)) return seen.get(key);
      const sup = pinned.concat(picks), r = calcSkill(GD, ch, skillId, Object.assign({}, o, { supportsOverride: sup })); tried++;
      let v = -1;
      if (opt.manaOk && r.mana && !r.mana.skip && !r.mana.sustained) job.manaDropped = (job.manaDropped || 0) + 1;
      else {
        v = opt.target === 'panel' ? r.panelDps : r.totalDps;
        if (picks.length === k && (results.length < keep || v > results[results.length - 1].v)) {
          results.push({ sup, v, total: r.totalDps, panel: r.panelDps, manaPerSec: r.mana && !r.mana.skip ? r.mana.spend : null, manaGain: r.mana && !r.mana.skip ? r.mana.gain : null,
            mana: sup.reduce((p, id) => p * ((GD.supports[id] || {}).ManaMultiplier || 1), 1), notOwned: sup.filter(id => !owned.has(id)) });
          results.sort((a, b) => b.v - a.v); if (results.length > keep) results.pop();
        }
      }
      seen.set(key, v); return v;
    };
    function* climb() {
      let cur = [];
      while (cur.length < k) { let best = null, bv = -Infinity; for (const p of pool) if (!cur.includes(p)) { const v = evalSet(cur.concat(p)); yield; if (v > bv) { bv = v; best = p; } } if (best == null) break; cur = cur.concat(best); }
      let cv = evalSet(cur), better = true;
      while (better) { better = false; for (let i = 0; i < cur.length; i++) for (const p of pool) if (!cur.includes(p)) { const n = cur.slice(); n[i] = p; const nv = evalSet(n); yield; if (nv > cv * (1 + 1e-9)) { cur = n; cv = nv; better = true; } } }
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
    const base = baseRes && baseRes.totalDps; if (!(base > 0)) return [];
    const main = Object.keys(baseRes.hit).sort((a, b) => baseRes.hit[b].avg - baseRes.hit[a].avg)[0] || 'Physical', t = lc(main) === 'entropy' ? 'chaos' : lc(main);
    const cast = baseRes.speed.stat === 'CastSpeed';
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
      const r = calcSkill(GD, ch, skillId, Object.assign({}, o, { extra: (o.extra || []).concat([Object.assign({ src: 'What-if' }, line)]) }));
      return { label, dps: r.totalDps, gain: r.totalDps / base - 1 };
    }).sort((a, b) => b.gain - a.gain);
  }

  function weaponStats(GD, item, base, mods, use, extraBase, level) {
    const it = item ? Object.assign({}, item, { slot: 'MainHand' }) : null;
    const c = toChar(GD, { classId: '', level: level || 1, items: it ? [it] : [] }), W = S5.weaponOf(GD, c), dmg = {};
    DT.forEach((T, t) => { dmg[T] = [W.min[t] || 0, W.max[t] || 0]; });
    return { name: base ? base.Name : 'Bare hands', dmg, aps: W.time > 0 ? 1 / W.time : 0, crit: ((GD.scaling || {}).Hero || {}).CritBase || 0, physInc: 0, isStaff: lc(base && base.Class) === 'staff', spellPower: W.spellPower };
  }

  const affixLineShown = (GD, it, a) => ({ k: 1, sh: 1, vowN: 0, v: a.v, v2: a.v2, tier: t => t, held: a.held || null, grow: 0, grewOnly: false });


  const heroOf = (GD, ch, o) => S5.heroSheet(GD, toChar(GD, ch, o), toOpts(ch, o));

  function cocAttacks(GD, ch, skillId) {
    if (skillId && S5.lasting(GD, lc(skillId))) return [];
    const c = toChar(GD, ch, {});
    return c.skills.filter(s => s.id !== lc(skillId) && GD.skills[s.id] && S5.dealsDamage(GD, s.id) && !S5.lasting(GD, s.id) && !s.supports.some(x => x === 'totem_support' || x === 'trap_support'))
      .map(s => ({ id: s.id, name: GD.skills[s.id].Name, spell: !arr(GD.skills[s.id].Tags).includes('Attack') }));
  }
  let lastGD = null; // heroMaxMana is called with the Hero scaling row in place of the game data (sim.js heroMaxMana)
  const heroMaxLife = (GD, ch) => heroOf(GD, ch).life;
  const heroMaxMana = (H, ch) => lastGD ? heroOf(lastGD, ch).mana : 0;
  function attrsFrom(GD, ch, o) { const a = heroOf(GD, ch, o).attributes; return { Str: a.str, Dex: a.dex, Int: a.int }; }

  const api = Object.assign(Object.create(OLD), { era: 125, DT, prepare, toChar, toOpts, calcSkill, collectMods, modText, lineText, socketsFor, supportChoices, dealsNoHits, skillSimmable, listSkills, supportSearch,
    heroOf, heroMaxLife, heroMaxMana, attrsFrom, hitOnYou: S5.hitOnYou, kindTags: () => [], noFitWhy: () => '', conduitHost: () => null, sim125: S5,


    statWeights, weaponStats, affixLineShown, woeLimit, cocAttacks,




    isG117: (GD, sk) => !!(sk && sk.Curve), curveAnchor: () => 0, rampEff: (GD, sk, base) => base, spellEff: () => 1, lifeBaseK: () => ({ gemK: 1, lifeK: 1 }),
    gemLevelGrowth: (GD, kind, own, bonus, sk) => { const c = sk && ((GD.gemGrowth || {}).Curves || {})[sk.Curve] || []; return c[Math.min((+own || 1) + (+bonus || 0), c.length) - 1] || 1; },
    classBonusOf: () => [], placedPrice: () => 1, flatPlaced: () => false, minionEngineShare: () => 0,

    skillDesc: (sk, lvl) => OLD0.skillDesc(sk, lvl),
    addedEffOf: (GD, id) => { const k = GD.skills[lc(id)]; return k && k.AddedPct != null ? k.AddedPct / 100 : 1; },

    counted: stat => S5.COUNTED.has(stat) || S5.NOT_DAMAGE.has(stat) || stat === 'attribute', damageStat: stat => S5.COUNTED.has(stat), ruleCounted: m => S5.noAilments(m) || (!!m && m.Rule === 'unused_jumps'), trigCounted: () => false, uniqueLineScale: () => 1, uniqueLineShown: (uid, i, um) => um, uniqueLineValue: (uid, i, x) => x, critLineK: () => 1,



    splitTags: OLD0.splitTags, runeSeats: OLD0.runeSeats, gearRuneRoom: OLD0.gearRuneRoom, socketedRunes: OLD0.socketedRunes, runeHoldOk: OLD0.runeHoldOk,
    swornOaths: OLD0.swornOaths, freePoints: OLD0.freePoints, oneKindLost: OLD0.oneKindLost,
    dragonClass: OLD0.dragonClass, dragonIds: OLD0.dragonIds, aspectId: OLD0.aspectId, aspectOf: OLD0.aspectOf,


    lineageCost: (GD, ch) => OLD0.dragonClass(GD, ch) !== lc(ch && ch.classId) ? 3 : 0,

    freeCrowns: (GD, ch) => ((ch && ch.items) || []).some(it => { const u = it && it.unique && GD.uniques[lc(it.unique)]; return !!u && arr(u.Mods).some(x => ((x && x.Line) || x || {}).Rule === 'free_crown'); }),
    freeApex: () => false,



    gradeMult: () => 1, armourQuality: () => 0, inlayDrop: () => new Map(), flatBonus: () => 0, slotNeeds: () => null,

    fadeSteps: GD => OLD0.fadeSteps(GD),
    isBloodMagic: () => false, hallowedSources: () => [], woeAuraOn: () => false, hasStatText: () => true,
    defenceTotal: (GD, ch, mods, attr, stat) => { const h = heroOf(GD, ch); return ({ Armour: h.armour, Evasion: h.evasion, EnergyShield: h.es, Block: h.block })[stat] || 0; } });
  root.BOSim125Page = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

;










































(function (root) {
  'use strict';

  const lc = s => String(s == null ? '' : s).toLowerCase();
















  const DMG_KINDS = [['physical', 'Physical'], ['fire', 'Fire'], ['cold', 'Cold'], ['lightning', 'Lightning'], ['holy', 'Holy'], ['poison', 'Poison'], ['bleed', 'Bleed'], ['ignite', 'Ignite'],
    ['dot', 'Damage over time'], ['entropy', 'Entropy'], ['crit', 'Crit'], ['trap', 'Trap'], ['totem', 'Totem'], ['minion', 'Minion']];
  const KIND_EL = { Physical: 'physical', Fire: 'fire', Cold: 'cold', Lightning: 'lightning', Poison: 'poison', Holy: 'holy', VsShocked: 'lightning', VsFrozen: 'cold', VsBurning: 'fire' };
  const KIND_NONE = new Set(['Resist', 'MaxResist', 'PhysTakenAsElemental', 'DamageTaken', 'NeverCrit', 'MinionNeverCrit29']);
  const KIND_AIL_EL = { bleed: 'physical', ignite: 'fire', poison: 'poison' };





  const KIND_NONE125 = new Set(['resist', 'max_resist', 'damage_taken', 'taken_as', 'taken_over_time', 'recoup', 'armour_vs_elements', 'enemy_deals_less', 'reservation', 'never_crit', 'give_up']);
  const KIND_WHEN125 = { enemy_bleeding: ['bleed', 'dot'], enemy_poisoned: ['poison', 'dot'], enemy_burning: ['ignite', 'dot', 'fire'], enemy_shocked: ['lightning'], enemy_chilled: ['cold'], enemy_brittle: ['cold'] };
  const KIND_DOTS = ['dot', 'bleed', 'ignite', 'poison'];
  const MINION125 = /minion|skelet|zombie|golem|holy[_ ]elemental|risen|husk/;
  const list125 = x => (Array.isArray(x) ? x : x == null ? [] : [x]).map(lc);
  function kindGroups125(m) {
    const stat = lc(m.Rule || m.Stat), out = [], A = m.Args || {}; if (KIND_NONE125.has(stat)) return out;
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
  function kindGroups(m) {
    if (m && (m.Rule || /^[a-z]/.test(String(m.Stat || '')))) return kindGroups125(m);
    const stat = String((m && m.Stat) || ''), tags = (m && m.Tags) || [], out = [];
    if (!stat || KIND_NONE.has(stat)) return out;
    const has = t => tags.includes(t);
    const ail = /Bleed/.test(stat) || has('Bleed') ? 'bleed' : /Ignite/.test(stat) ? 'ignite' : /Poison/.test(stat) ? 'poison' : null;
    const el = new Set();
    for (const t of tags) {
      if (t === 'Elemental') { el.add('fire'); el.add('cold'); el.add('lightning'); continue; }
      const e = KIND_EL[t] || (/^Element=/.test(t) ? KIND_EL[t.slice(8)] : null); if (e) el.add(e);
    }
    if (/Shock/.test(stat) || has('Shock')) el.add('lightning');
    if (/Chill|Freeze|Shatter/.test(stat)) el.add('cold');
    if (/AddedHoly/.test(stat)) el.add('holy');
    if (ail) { out.push([ail, 'dot']); el.delete(KIND_AIL_EL[ail]); }
    else if (stat === 'DotMulti' || stat === 'AilmentDuration' || stat === 'DotDamage') out.push(['dot', 'bleed', 'ignite', 'poison']);
    if (el.size) out.push(ail ? [...el] : el.has('poison') ? [...el, 'dot'] : [...el]);
    if (/^Entropy|^Chaos/.test(stat) || tags.some(t => /^Entropy/.test(t) || t === 'Chaos')) out.push(['entropy']);
    if (/Crit/.test(stat) || has('Crit')) out.push(['crit']);
    if (/Trap/.test(stat) || has('Trap')) out.push(['trap']);
    if (/Totem|Ballista/.test(stat) || has('Totem')) out.push(['totem']);
    if (/Minion|Golem|HolyElemental|Skeletal/.test(stat) || has('Minion') || tags.some(t => /^(skeleton_|summon_|zombie$|fire_golem$|holy_elemental$)/.test(t))) out.push(['minion']);
    return out;
  }

  function kindFilter(on) {
    if (!on || !DMG_KINDS.some(([k]) => on[k])) return null;
    const ok = m => kindGroups(m).every(g => g.some(k => on[k]));
    ok.never = m => givesUpAilments(m) && KIND_DOTS.some(k => on[k]);
    return ok;
  }





  function kindsWith(on, trace) {
    if (!on || !DMG_KINDS.some(([k]) => on[k]) || !trace || !trace.length) return on;
    const out = Object.assign({}, on), kd = t => KIND_EL[t] || null;
    for (let more = true; more;) {
      more = false;
      for (const t of trace) { const f = kd(t.from), to = kd(t.to); if (!t.extra && t.pct > 0 && f && to && f !== to && out[to] && !out[f]) { out[f] = true; more = true; } }
    }
    return out;
  }
  const SINGLE = ['Helm', 'Chest', 'Gloves', 'Boots', 'Amulet', 'Ring1', 'Ring2', 'Belt', 'DwarvenRune'];


  const realSlot = key => key === 'DwarvenRune2' ? 'DwarvenRune' : /^Idol\d+$/.test(key) ? 'Idol' : key;
  const nthOf = key => key === 'DwarvenRune2' ? 1 : /^Idol\d+$/.test(key) ? +key.slice(4) : 0;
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

  const ATTRS = ['Str', 'Dex', 'Int'];









  function itemNeeds125(GD, it, classId) {
    const b = GD.bases[lc(it.base)], G = (GD.scaling || {}).Gem || {}, c = GD.classes && GD.classes[lc(classId)];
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
  function itemNeeds(GD, it, classId) {
    const b = it && GD.bases[lc(it.base)]; if (!b || !(b.ReqStr || b.ReqDex || b.ReqInt)) return null;
    if ((GD.era || 0) >= 125) return itemNeeds125(GD, it, classId);
    let cut = 0;
    for (const a of it.affixes || []) {
      let stat;
      if (!a.id.startsWith('unique:')) stat = ((GD.affixes[lc(a.id)] || {}).Mod || {}).Stat;
      else { const u = GD.uniques[lc(it.unique)], m = u && u.Mods[+a.id.slice(7)]; stat = m && m.Mod && m.Mod.Stat; }
      if (stat === 'ReqReduce') cut += +a.v || 0;
    }
    const k = Math.max(0, 1 - cut / 100), n = {};
    for (const a of ATTRS) n[a] = Math.round((b['Req' + a] || 0) * k);
    return n;
  }

  function attrShort(GD, it, attr, classId) {
    const n = itemNeeds(GD, it, classId); if (n) for (const a of ATTRS) if (n[a] > ((attr || {})[a] || 0)) return { attr: a, need: n[a], have: (attr || {})[a] || 0 };
    return null;
  }


  function attrsWithout(GD, ch, mods, key) {
    const cls = GD.classes[lc(ch.classId)] || {}, attr = {};
    for (const a of ATTRS) {
      let flat = (cls[a] || 0) + (cls[a + 'PerLevel'] || 0) * Math.max(0, (ch.level || 1) - 1), inc = 0;
      for (const m of mods || []) if ((m.stat === a || m.stat === 'Attributes') && m.key !== key) { if (m.mode === 'Flat') flat += m.v; else if (m.mode === 'Inc') inc += m.v; }
      attr[a] = Math.round(flat * (1 + inc / 100));
    }
    return attr;
  }



  const sourceKey = it => 'item:' + it.slot;
  function wearShort(GD, ch, mods, it) { return itemNeeds(GD, it, ch.classId) ? attrShort(GD, it, attrsWithout(GD, ch, mods, sourceKey(it)), ch.classId) : null; }




  function evalSet(S, GD, ctx, items, chk) {
    const rs = [];
    const d = ctx.goals.map((g, i) => {
      if (ctx.one ? i > 0 : !g.on) { rs.push(null); return 0; }
      const r = S.calcSkill(GD, Object.assign({}, ctx.ch, { items }), g.id, g.opt);
      rs.push(r);
      return r && !r.error && !r.unsupported && isFinite(r.totalDps) && r.totalDps > 0 ? r.totalDps : 0;
    });
    const rr = ctx.one ? rs[0] : rs.find(r => r);
    return { d, lost: ctx.one ? null : S.oneKindLost ? S.oneKindLost(rs) : [], short: !!(ctx.req && rr && rr.mods && (chk || []).some(i => wearShort(GD, ctx.ch, rr.mods, items[i]))) };
  }
  const LIMIT = 3;      // prefixes and suffixes on a rare
  const VOW_MAX = 11;   // Vows on one red item (planner.js VOW_MAX: 11 from 23 Nov 2026, was 6)
  const VOW_EMPTY = 3;  // Vows tried when no limit is set (owner, 23 Nov 2026: "empty box be 3")
  const MIN_GAIN = 1e-6;
  const PASSES = 4;
  const LISTED = 20;    // affixes that go on to the later steps of the greedy fill

  function* optimize(GD, S, ch, skill, simOpt, cfg) {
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
    const wordOfRunes = it => !it || it.rarity === 'Unique' || !(it.runes || []).length ? null : (GD.runewords || []).find(w => w.Runes.length === it.runes.length && w.Runes.every((r, i) => lc(r) === lc(it.runes[i]))) || null;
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
    let goals = (multi ? skill : [{ id: skill, w: 1 }]).filter(x => x && x.id && x.w > 0).map(x => ({ id: x.id, w: +x.w, withMain: !!x.withMain, opt: Object.assign({}, x.opt || simOpt, { vsOnly: true }) }));

    const mainSkill = (goals[0] || {}).id;
    const dpsOf = (gl, items) => {
      calcs++;
      const r = gl.r = S.calcSkill(GD, Object.assign({}, ch, { items }), gl.id, gl.opt);
      return r && !r.error && !r.unsupported && isFinite(r.totalDps) && r.totalDps > 0 ? r.totalDps : 0;
    };
    for (const gl of goals) gl.base = dpsOf(gl, ch.items || []);
    const dropped = goals.filter(gl => !(gl.base > 0) && gl.id !== mainSkill).map(gl => gl.id);
    goals = goals.filter(gl => gl.base > 0 || gl.id === mainSkill);




    const mixOf = (d, lost) => {
      const m = goals.findIndex(g => !g.withMain && g.base > 0);
      let ws = 0, v = 0, na = 0, nb = 0;
      goals.forEach((g, i) => {
        if (!(g.base > 0)) return;
        const x = lost[i] ? 0 : d[i];
        if (i === m || (g.withMain && m >= 0)) { na += g.base; nb += x; return; }
        ws += g.w; v += g.w * x / g.base;
      });
      if (m >= 0) { ws += goals[m].w; v += goals[m].w * nb / na; }
      return ws ? v / ws : 0;
    };








    const checkReq = !cfg.ignoreAttr;
    const mods0 = (goals[0] && goals[0].r && goals[0].r.mods) || null, attr0 = goals[0] && goals[0].r && goals[0].r.attr;
    const missed0 = new Set(checkReq && mods0 ? (ch.items || []).filter(it => wearShort(GD, ch, mods0, it)) : []);




    const others0 = cfg.onlySlot || cfg.onlyItem ? new Set(ch.items || []) : null;
    const reqOk = (items, r) => !checkReq || !r || !r.mods || items.every(it => missed0.has(it) || (others0 && others0.has(it)) || !wearShort(GD, ch, r.mods, it));

    let pre; // a set's DPS value a pool worker gave (see want below), handed to the next dpsV call
    const dpsV = items => {
      if (pre !== undefined) { const d = pre; pre = undefined; return d; }
      if (!multi || goals.length === 1) { const d = dpsOf(goals[0], items); return d > 0 && reqOk(items, goals[0].r) ? d : 0; }

      const d = goals.map(gl => gl.base > 0 ? dpsOf(gl, items) : 0), lost = S.oneKindLost ? S.oneKindLost(goals.map(gl => gl.base > 0 ? gl.r : null)) : [];
      if (!reqOk(items, (goals.find(gl => gl.base > 0) || {}).r)) return 0;
      return mixOf(d, lost);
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
      return ok ? mixOf(a.d, a.lost || []) : 0;
    };
    function* want(sets) {
      if (!poolOn) return;
      const need = [], keys = [], seen = new Set();
      for (const its of sets) { const k = setKey(its); if (valueOf.has(k) || preGot.has(k) || seen.has(k)) continue; seen.add(k); need.push({ items: its, chk: checkReq ? its.map((it, i) => missed0.has(it) || (others0 && others0.has(it)) ? -1 : i).filter(i => i >= 0) : null }); keys.push(k); }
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


    const kindOk = kindFilter(cfg.dmgKinds), kindLine = af => !kindOk || !af.Mod || kindOk(af.Mod);




    const COUNT_STATS = new Set(['Chains', 'TotemCount', 'OrbitCount', 'MinionCap', 'WaveCount', 'Projectiles', 'Afterimages', 'TrapCount', 'BrandCount']);
    const idolCountLine = a => !!(a && a.Mod && a.Mod.Mode === 'Flat' && COUNT_STATS.has(a.Mod.Stat) && (a.BaseTags || []).some(t => /^Idol/.test(t)));
    const tierFor = af => af.Tiers.findIndex(t => t.ILvl <= ilvl); // tiers run best first; -1: too low an item level for any
    const runeSlots = base => {
      const R = GD.runeSockets || {}, tags = base.Tags || [], keys = Object.keys(R).filter(k => tags.includes(k) || base.Slot === k);
      return keys.length ? Math.max(...keys.map(k => R[k])) : 0;
    };


    const SOCKET_FROM_ILVL = 30;













    const RARE_MAX_SOCKETS = 4;
    const rareCap = cfg.rareSockets === '' || cfg.rareSockets == null || !isFinite(+cfg.rareSockets) ? RARE_MAX_SOCKETS : Math.max(0, Math.min(RARE_MAX_SOCKETS, Math.round(+cfg.rareSockets)));
    const rareSockets = base => ilvl >= SOCKET_FROM_ILVL ? Math.min(rareCap, runeSlots(base)) : 0;
    const rollUnique = (it, roll) => {
      const u = GD.uniques[lc(it.unique)], pt = (lo, hi) => lo == null ? 0 : Math.round((lo + (hi - lo) * roll) * 100) / 100;

      const fk = i => forged && Array.isArray(u.Forged) ? +u.Forged[i] || 1 : 1;
      const fx = (x, f) => f === 1 || !x ? x : Number.isInteger(x) ? Math.round(x * f) : Math.round(x * f * 100) / 100;
      it.roll = roll;
      it.affixes = u.Mods.map((m, i) => m.Mod && !m.Gone ? { id: 'unique:' + i, tier: 0, v: fx(pt(m.Min, m.Max), fk(i)), v2: fx(pt(m.Min2, m.Max2), fk(i)) } : null).filter(Boolean);
      if (u.Mods.some((m, i) => m.Mod && m.Max != null && fk(i) > 1)) it.forged = 1;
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
      for (const b of markTwins(own)) if (fitsSlot(b, slot) && okBase(b) && lvOk(b.Level)) { const k = sig(b); if (!m.has(k)) m.set(k, []); m.get(k).push(b); }
      return [...m.values()].map(g => g.sort((a, b) => (b.Level || 0) - (a.Level || 0)));
    };




    function* fillAffixes(items, slot, it, vow, L) {
      L = L || { type: LIMIT, total: lineMax };
      const base = baseOf(it), pool = [], cap = vow ? vowMax : L.total;








      const vowStack = !!(GD.rules && GD.rules['d16.ITEMRULES118.bVowStack118'] === true);
      const held = new Set(vow && !vowStack ? ((GD.uniques[lc(it.unique || '')] || {}).Mods || []).filter(m => m.Mod && !(+m.Max <= 0 && +m.Min <= 0)).map(m => m.Mod.Stat + '|' + (m.Mod.Tags || []).slice().sort().join(',')) : []);
      const lines = (vow && typeof cfg.vowLines === 'function' ? cfg.vowLines(realSlot(slot), base, it) : affixesFor(base))
        .filter(af => !held.has(af.Mod ? af.Mod.Stat + '|' + (af.Mod.Tags || []).slice().sort().join(',') : ''))
        .filter(af => (!vow && cfg.idolCount) || !idolCountLine(af)) // a Vow never takes one (game rule, planner.js vowAffixes)
        .filter(kindLine);

      const entry = (af, ti, top) => {
        const t = af.Tiers[ti], a = { id: af.Id, tier: ti, v: rollAt(t.Min, t.Max, lineRoll), v2: t.Max2 != null ? rollAt(t.Min2, t.Max2, lineRoll) : 0 };
        if (top) TOP.add(a);
        return { af, g: af.Group, type: af.Type, top, a };
      };
      for (const af of lines) {
        const ti = tierFor(af); if (ti < 0) continue;
        if (topMax > 0) pool.push(entry(af, ti, true));
        if (topMax < cap && af.Tiers[ti + 1]) pool.push(entry(af, ti + 1, false));
      }
      const cur = { ...it, affixes: it.affixes.slice() };
      let v = V(put(items, slot, cur));
      const used = () => new Set(cur.affixes.map(a => (GD.affixes[lc(a.id)] || {}).Group));
      const count = t => cur.affixes.filter(a => !a.oath && !a.scar && (GD.affixes[lc(a.id)] || {}).Type === t).length; // a rare's Oathsworn / Scarred line sits on top of its 3 + 3
      const tops = list => list.filter(a => TOP.has(a)).length;
      const outsideRiven = put(items, slot, null).reduce((n, i) => n + rivenOn(i.affixes), 0); // Riven lines on every other item
      const rivenOk = (c, list) => !isRiven(c.a.id) || outsideRiven + rivenOn(list) < rivenMax;
      const topOk = (c, list) => !c.top || tops(list) < topMax;
      const room = c => (vow ? cur.affixes.filter(a => !a.id.startsWith('unique:')).length < vowMax : count(c.type) < L.type && cur.affixes.length < L.total) && rivenOk(c, cur.affixes) && topOk(c, cur.affixes);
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
          if (!listed && x > v * (1 + MIN_GAIN)) gains.set(c, x);
          if (x > bv * (1 + MIN_GAIN)) { bv = x; best = c; }
          if (due()) yield prog();
        }
        if (!listed) { if (wearable) listed = [...gains.keys()].sort((p, q) => gains.get(q) - gains.get(p)).slice(0, LISTED); else gains.clear(); }
        if (!best) break;
        cur.affixes.push(best.a); v = bv;
        if (vow) v = yield* vowOrder(items, slot, cur, v, true);
      }

      if (!rush && listed) for (let i = cur.affixes.length - 1; i >= 0; i--) {
        const a = cur.affixes[i]; if (a.id.startsWith('unique:') || a.oath || a.scar) continue;
        const rest = cur.affixes.filter((_, j) => j !== i), u = new Set(rest.map(x => (GD.affixes[lc(x.id)] || {}).Group));
        let bestA = null;
        yield* want(listed.filter(c => !(u.has(c.g) || c.a === a || !rivenOk(c, rest) || !topOk(c, rest)) && (vow || c.type === (GD.affixes[lc(a.id)] || {}).Type)).map(c => put(items, slot, { ...cur, affixes: rest.concat([c.a]) })));
        for (const c of listed) {
          if (u.has(c.g) || c.a === a || !rivenOk(c, rest) || !topOk(c, rest)) continue;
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

    const runeList = Object.values(GD.runes).filter(r => r.Kind === 'rune' && lvOk(r.Level) && (r.Tier || 1) <= runeTierMax);
    function* fillRunes(items, slot, it, v, sockets) {
      const n = sockets != null ? sockets : rareSockets(baseOf(it));
      let cur = { ...it, runes: [] };
      for (let i = 0; i < n; i++) {
        let best = null, bv = v;
        yield* want(runeList.map(r => put(items, slot, { ...cur, runes: cur.runes.concat([r.Id]) })));
        for (const r of runeList) {
          const x = V(put(items, slot, { ...cur, runes: cur.runes.concat([r.Id]) }));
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

    const uniqueIds = items => new Set(items.filter(i => i.rarity === 'Unique').map(i => lc(i.unique)));

    function* bestFor(slot, items, filter, K) {
      const keepIt = at(items, slot), others = put(items, slot, null), taken = uniqueIds(others);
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
      let best = { item: keepIt, v: keepIt && okBase(baseOf(keepIt)) && !coreBan(keepIt) ? V(items) : 0 };
      const offer = (it, v, kind) => { if (collect && it && v > 0) collect.push({ item: it, v, kind }); if (v > best.v * (1 + MIN_GAIN)) best = { item: it, v }; };

      if (!cfg.onlySlot && keepIt && worn0.has(keepIt) && !refilled.has(slot) && gearRefill(keepIt) && okBase(baseOf(keepIt)) && !coreBan(keepIt) && !late()) {
        refilled.add(slot);
        curPhase = phaseName(slot) + ': your item';
        const it = yield* refillItem(items, slot, keepIt);
        offer(it, V(put(items, slot, it)), keepIt.rarity === 'Unique' ? 'unique' : 'rare');
      }

      const trial = it => {
        let its = put(items, slot, it);
        if (slot === 'MainHand' && !offOk(baseOf(it), baseOf(at(its, 'OffHand')))) its = put(its, 'OffHand', null);
        return its;
      };



      const qOf = (b, rarity) => !(b.Armour || b.Evasion || b.EnergyShield || b.DamageMin) ? 0 : Math.min(newQuality, (b.Tags || []).includes('Ashen') ? 10 : 999);
      const mk = (b, over) => {
        const it = { slot: realSlot(slot), base: b.Id, rarity: 'Rare', unique: 'None', name: '', level: ilvl, quality: 0, ...(newGrade ? { grade: newGrade } : {}), affixes: [], runes: [], ...over };
        it.quality = qOf(b, it.rarity);
        if (it.rarity === 'Unique') delete it.grade;
        return it;
      };
      const bases = baseList(slot).filter(okBase);


      const uniq = Object.values(GD.uniques).filter(u => {
        const b = GD.bases[lc(u.BaseId)];
        return b && fitsSlot(b, slot) && okBase(b) && lvOk(u.Level || b.Level) && !taken.has(lc(u.Id)) && uniqueOk(u) && !ctBan(b) && !blkU(u.Id);
      });
      curPhase = phaseName(slot) + ': uniques';
      const scored = [];
      if (poolOn) { // every red on its own base and on the first Marked base of each group
        const uOn = (u, b) => { const it = mk(b, { rarity: 'Unique', unique: u.Id, name: u.Name }); rollUnique(it, uRoll); return trial(it); };
        yield* want(uniq.flatMap(u => { const own = GD.bases[lc(u.BaseId)]; return [uOn(u, own)].concat(markOk ? markGroups(own, slot, okBase).map(g => uOn(u, g[0])) : []); }));
      }
      for (const u of uniq) {
        if (late()) break;










        const own = GD.bases[lc(u.BaseId)];
        const tryOn = b => {
          const it = mk(b, { rarity: 'Unique', unique: u.Id, name: u.Name });
          rollUnique(it, uRoll);
          const v = V(trial(it)); scored.push({ it, v });
          offer(it, v, 'unique');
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
          return (yield* fillAffixes(items, slot, s.it, true)).item;
        })()));
        for (const item of filled) if (item) offer(item, V(trial(item)), 'unique');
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
        const filled = yield* together(rs.slice(0, K).map(s => (function* () {
          if (late()) return null;
          const f = yield* fillAffixes(items, slot, s.it, false);
          let item = f.item, v = f.v;
          if (useRunes && rareSockets(baseOf(item)) && !late()) { const r = yield* fillRunes(trial(item).filter(i => i.slot !== slot), slot, item, v); item = r.item; v = r.v; }
          if (useOath && !late()) { const o = yield* fillOath(trial(item).filter(i => i.slot !== slot), slot, item, v); item = o.item; }
          return item;
        })()));
        for (const item of filled) if (item) offer(item, V(trial(item)), 'rare');
      }






      if (collect && useVows) {
        const rest = new Map();
        for (const s of scored) { const k = lc(s.it.unique); if (s.v > 0 && !vowed.has(k) && !(rest.has(k) && rest.get(k).v >= s.v)) rest.set(k, s); }
        const list = [...rest.values()].sort((a, b) => b.v - a.v);
        curPhase = phaseName(slot) + ': Inlays on the other uniques';
        for (let i = 0; i < list.length && !late(); i += K) {
          const filled = yield* together(list.slice(i, i + K).map(s => (function* () {
            if (late()) return null;
            return (yield* fillAffixes(items, slot, s.it, true)).item;
          })()));
          for (const item of filled) if (item) offer(item, V(trial(item)), 'unique');
        }
      }
      return { item: best.item, v: best.v, kept: best.item === keepIt };
    }
    const phaseName = slot => ({ MainHand: 'Weapon', OffHand: 'Off hand', Ring1: 'Ring 1', Ring2: 'Ring 2', DwarvenRune: 'Dwarven rune', DwarvenRune2: 'Dwarven rune 2' }[slot] || slot);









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


        const rm = checkReq && goals[0].r && goals[0].r.mods;
        row.short = rm ? its.filter(it => others0.has(it) && !missed0.has(it)).map(it => { const x = wearShort(GD, ch, rm, it); return x && Object.assign({ item: it }, x); }).filter(Boolean) : [];
      }
      return { onlySlot: 'Weapons', rows, worn: main0, wornOff: off0, base: base0, dps0: goals[0].base, empty: V(pairOf(null, null)), calcs, pooled, ms: Date.now() - t0, timedOut: late(), ilvl, vowMax, gearLevel, reqChecked: checkReq, scored, defWeight: defW, multi: multi && goals.length > 1, skills: goals.map(g => g.id), dropped, topKept: 0, ...slotInfo };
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
      for (const row of rows) { row.gain = row.v / base0 - 1; row.dpsAdd = addDps(trialOf(row.item)); row.dps = dpsOf(goals[0], trialOf(row.item)); row.dropsOff = slot === 'MainHand' && !!at(items, 'OffHand') && !at(trialOf(row.item), 'OffHand');
        const rm = checkReq && goals[0].r && goals[0].r.mods;
        row.short = rm ? trialOf(row.item).filter(it => others0.has(it) && !missed0.has(it)).map(it => { const s = wearShort(GD, ch, rm, it); return s && Object.assign({ item: it }, s); }).filter(Boolean) : [];
      }
      return { onlySlot: slot, rows, worn, base: base0, dps0: goals[0].base, empty: V(put(items, slot, null)), calcs, pooled, ms: Date.now() - t0, timedOut: late(), ilvl, vowMax, gearLevel, reqChecked: checkReq, scored, defWeight: defW, multi: multi && goals.length > 1, skills: goals.map(g => g.id), dropped, topKept: r.kept, ...slotInfo };
    }





    if (cfg.onlyItem) {
      const key = cfg.onlyItem.key, it0 = at(items, key);
      if (!it0) return { error: 'There is no item in that slot.' };
      curPhase = 'Choosing lines'; curP = 0; yield prog();
      const isU = it0.rarity === 'Unique';
      if (!canRefill(it0)) return { error: isU ? 'Set how many Inlays to try (1 to ' + VOW_MAX + ').' : 'A normal item has no lines to choose. Set the rarity to Magic or Rare first.' };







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
      const rm = checkReq && goals[0].r && goals[0].r.mods;
      const short = rm ? withIt.filter(i => i !== item && !missed0.has(i)).map(i => { const s = wearShort(GD, ch, rm, i); return s && Object.assign({ item: i }, s); }).filter(Boolean) : [];
      return { onlyItem: key, item, v, v0: base0, gain: v / base0 - 1, better: v > base0 * (1 + MIN_GAIN), dps0: goals[0].base, dps: dpsOf(goals[0], withIt), short, calcs, pooled, ms: Date.now() - t0, timedOut: late(), ilvl, vowMax, scored, defWeight: defW, multi: multi && goals.length > 1 };
    }
    const SLOTS = SINGLE.concat(items.filter(i => i.slot === 'DwarvenRune').length > 1 ? ['DwarvenRune2'] : []);
    const total = 1 + SLOTS.length + (idolN ? 1 : 0);
    let done = 0;
    const apply = (slot, r, tag) => { if (r.item !== at(items, slot)) items = put(items, slot, r.item); };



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
        if (late()) break;
        curPhase = 'Pass ' + (pass + 1) + ' · ' + phaseName(slot); curP = (pass * total + done) / (PASSES * total); yield prog();
        const r = yield* bestFor(slot, items, null, K);
        apply(slot, r); done++;
      }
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
    if (poolOn && !cfg.onlyIdols) yield* want(['MainHand', 'OffHand', ...SLOTS].flatMap(slot => {
      const it = at(items, slot), was = at(ch.items || [], slot);
      return !it && !was ? [] : (it ? [put(items, slot, null)] : []).concat(JSON.stringify(it) !== JSON.stringify(was) ? [put(items, slot, was)] : []);
    }));
    for (const slot of cfg.onlyIdols ? [] : ['MainHand', 'OffHand', ...SLOTS]) {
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


    const modsEnd = (goals[0].r || {}).mods;
    if (checkReq && mods0 && modsEnd) for (const o of out) if (o.changed && o.item && !missed0.has(o.item)) {
      const sh = attrShort(GD, o.item, attrsWithout(GD, ch, mods0, sourceKey(o.item)), ch.classId);
      if (sh) o.needs = Object.assign(sh, { withSet: attrsWithout(GD, ch, modsEnd, sourceKey(o.item))[sh.attr] });
    }
    return { base: base0, value, gain: value / base0 - 1, items, slots: out, calcs, pooled, ms: Date.now() - t0, timedOut: late(), ilvl, vowMax, gearLevel, reqChecked: checkReq, attrs: { before: attr0 || null, after: (goals[0].r || {}).attr || null }, idolN, idolCells, idolLayout, skills, dropped, multi: multi && goals.length > 1,
      scored, defWeight: defW, maxRes: wantRes, resTarget, def: scored ? { before: def0, after: cfg.defence(items) } : null };
  }

  const api = { optimize, itemNeeds, attrShort, attrsWithout, wearShort, evalSet, DMG_KINDS, kindGroups, kindFilter, kindsWith };
  root.BOGearOpt = api;
  if (typeof module !== 'undefined') module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);

;





























(function (root) {
  'use strict';
  const isNode = typeof process !== 'undefined' && !!(process.versions && process.versions.node) && typeof window === 'undefined' && typeof importScripts === 'undefined';


  function evalTree(S, GD, ctx, passives, oaths, dragon) {
    const rs = [];
    const d = ctx.goals.map(g => {
      const r = S.calcSkill(GD, Object.assign({}, ctx.ch, { passives, oaths }, dragon ? Object.assign({ dragonNodes: dragon.nodes, dragonAspect: dragon.aspect }, dragon.lineage != null ? { dragonLineage: dragon.lineage } : null) : null), g.id, g.opt);
      rs.push(r);
      let v = r && r.totalDps > 0 ? r.totalDps : 0;
      const c = r && r.conduit;
      if (c && ctx.conduitMargin > 0 && c.ticks === 1 && c.tick < c.interval * (1 + ctx.conduitMargin)) v *= 0.5;
      return v;
    });
    return { d, lost: S.oneKindLost ? S.oneKindLost(rs) : [] };
  }


  function serve() {
    let S, GD, GEAR, post, ctxs = new Map(), store = new Map();
    const gear = () => GEAR || (GEAR = isNode ? require('./gearopt.js') : root.BOGearOpt);
    const on = m => {
      if (m.init) {
        if (isNode) { S = require(m.init.sim); GD = JSON.parse(require('fs').readFileSync(m.init.gd, 'utf8')); }

        else { GD = m.init.GD; S = GD && GD.era >= 125 && root.BOSim125Page ? root.BOSim125Page : root.BOSim; if (S.prepare) S.prepare(GD); }
        post({ ready: true, stamp: root.BO_SIM_STAMP || '' }); return;
      }
      if (m.ctx) { ctxs.set(m.ctx.id, m.ctx.v); if (ctxs.size > 4) ctxs.delete(ctxs.keys().next().value); return; }
      if (m.jobs) {
        const ctx = ctxs.get(m.cid), out = [];
        if (ctx) { ctxs.delete(m.cid); ctxs.set(m.cid, ctx); } // the one in use stays: the tree's node values make new ones while a search runs
        if (m.wipe) store.clear();
        const items = p => p.map(e => { if (typeof e === 'number') return store.get(e); store.set(e[0], e[1]); return e[1]; });
        for (const p of m.jobs) { let a = null; try { a = ctx.kind === 'gear' ? gear().evalSet(S, GD, ctx, items(p.items), p.chk) : Array.isArray(p) ? evalTree(S, GD, ctx, p, m.oaths, m.dragon) : evalTree(S, GD, ctx, p.passives, p.oaths, m.dragon); } catch (e) { a = null; } out.push(a); }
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

    const pack = (w, j, msg) => {
      if (w.known.size > 20000) { w.known.clear(); msg.wipe = true; }
      return { chk: j.chk, items: j.items.map(it => { let id = itemIds.get(it); if (!id) itemIds.set(it, id = nextItem++); if (w.known.has(id)) return id; w.known.add(id); return [id, it]; }) };
    };
    const fail = () => { dead = true; for (const c of calls.values()) c(null); calls.clear(); };
    const mk = () => {
      const w = { sent: new Set(), known: new Set(), ready: null, post: null, end: null };
      let ok; w.ready = new Promise(r => { ok = r; });
      const onMsg = m => { if (m && m.ready) { if (o.stamp && m.stamp !== o.stamp) { ok(false); return fail(); } return ok(true); } const c = m && calls.get(m.id); if (c) { calls.delete(m.id); c(m.out); } };
      if (isNode) {
        const { Worker } = require('worker_threads');
        const t = new Worker(__filename, { workerData: { boSimPool: true } });
        t.on('message', onMsg); t.on('error', () => { ok(false); fail(); });
        w.post = x => t.postMessage(x); w.end = () => t.terminate();
        w.post({ init: { sim: o.sim || require('path').join(__dirname, 'sim.js'), gd: o.gd } });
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
        if (!w.sent.has(cid)) { try { w.post({ ctx: { id: cid, v: req.ctx } }); } catch (e) { fail(); return; } w.sent.add(cid); }
        while (at < n && !dead) {
          const from = at, to = at = Math.min(n, at + share), id = nextId++;
          const out = await new Promise(res => { calls.set(id, res); try { const msg = { id, cid, oaths: req.oaths, dragon: req.dragon }; msg.jobs = req.need.slice(from, to).map(j => j.items ? pack(w, j, msg) : j.oaths ? { passives: j.passives, oaths: j.oaths } : j.passives); w.post(msg); } catch (e) { calls.delete(id); fail(); res(null); } });
          if (!out) return;
          for (let i = 0; i < out.length; i++) got[from + i] = out[i];
        }
      };
      await Promise.all(workers.slice(0, Math.max(1, use)).map(one));
      stats.batches++; stats.jobs += n; stats.ms += Date.now() - t0;
      return dead ? null : got;
    }
    const close = () => { dead = true; clearTimeout(idleTimer); clearTimeout(freeTimer); letGo(); for (const w of workers) { try { w.end(); } catch (e) { /* gone */ } } if (url) { try { URL.revokeObjectURL(url); } catch (e) { /* fine */ } } };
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
