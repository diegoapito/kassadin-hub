import { db, getMeta } from './db.js';
import { getDDragonData } from './ddragon.js';
import {
  ANEC_BUILD_SETUPS,
  ANEC_FUNDAMENTALS,
  ANEC_GUIDE_META,
  ANEC_MATCHUP_GUIDES,
  ANEC_Q_INTERRUPTS,
} from './challengerGuide.js';

export function getChallengerGuide() {
  return {
    meta: ANEC_GUIDE_META,
    builds: ANEC_BUILD_SETUPS,
    qInterrupts: ANEC_Q_INTERRUPTS,
    fundamentals: ANEC_FUNDAMENTALS,
  };
}

const MID_CHAMPION_KEYS = new Set([
  'Ahri', 'Akali', 'Akshan', 'Anivia', 'Annie', 'AurelionSol', 'Aurora', 'Azir',
  'Cassiopeia', 'Corki', 'Diana', 'Ekko', 'Fizz', 'Galio', 'Hwei', 'Irelia',
  'Jayce', 'Kassadin', 'Katarina', 'Leblanc', 'Lissandra', 'Lux', 'Malzahar',
  'Mel', 'Naafiri', 'Neeko', 'Orianna', 'Pantheon', 'Qiyana', 'Ryze', 'Smolder',
  'Swain', 'Sylas', 'Syndra', 'Taliyah', 'Talon', 'Tristana', 'TwistedFate',
  'Veigar', 'Velkoz', 'Vex', 'Viktor', 'Vladimir', 'Xerath', 'Yasuo', 'Yone',
  'Zed', 'Ziggs', 'Zoe'
]);

function safeParse(str, fallback) {
  try {
    return JSON.parse(str);
  } catch {
    return fallback;
  }
}

export async function getOverview() {
  const dd = await getDDragonData();
  const currentPatch = getMeta('current_patch', dd.version);
  const lastSyncAt = getMeta('last_sync_at', null);

  const players = db.prepare('SELECT * FROM players ORDER BY lp DESC').all();
  const matchStats = db.prepare(`
    SELECT COUNT(*) as totalMatches, SUM(is_win) as wins
    FROM matches
  `).get();

  const totalPlayerGames = players.reduce((acc, p) => acc + p.games, 0);
  const weightedWins = players.reduce((acc, p) => acc + p.games * p.win_rate, 0);
  const overallWinRate = totalPlayerGames > 0 ? weightedWins / totalPlayerGames : 0;

  const builds = await getAggregatedBuilds({ sortBy: 'games' });
  const topBuild = builds[0] || null;

  const matchups = await getMatchupsList();
  const playedMatchups = matchups.filter(m => m.games > 0);

  return {
    meta: {
      source: 'DeepLOL (BR1 + Global)',
      sourceUrl: 'https://www.deeplol.gg/champions/kassadin/mastery/all?region=all',
      elo: 'Challenger, Grandmaster & Master (Master+)',
      region: 'Global (prioridade PDL · inclui BR1)',
      patch: currentPatch,
      lastSyncAt,
      gmPlayersCount: players.length,
      totalMatchesAnalyzed: matchStats?.totalMatches || 0,
      totalPlayerGames,
    },
    summary: {
      overallWinRate: Number(overallWinRate.toFixed(4)),
      matchWinRate: matchStats?.totalMatches > 0 ? Number((matchStats.wins / matchStats.totalMatches).toFixed(4)) : null,
      challengerCount: players.filter(p => p.tier === 'CHALLENGER').length,
      grandmasterCount: players.filter(p => p.tier === 'GRANDMASTER').length,
      masterCount: players.filter(p => p.tier === 'MASTER').length,
      sampleWarning: players.length === 0
        ? 'Nenhum jogador Master+ de Kassadin encontrado no momento.'
        : null,
    },
    topBuild,
    topPlayers: players.slice(0, 5),
    topMatchups: playedMatchups.slice(0, 6),
    ddragonVersion: dd.version,
  };
}

export async function getAggregatedBuilds({ patch = null, playerPuuId = null, sortBy = 'games' } = {}) {
  const dd = await getDDragonData();
  const currentPatch = patch || getMeta('current_patch', dd.version);

  let query = `
    SELECT pb.*, p.riot_id_name, p.riot_id_tag_line, p.tier, p.lp, p.platform_id
    FROM player_builds pb
    JOIN players p ON p.puu_id = pb.puu_id
    WHERE 1=1
  `;
  const params = [];
  if (playerPuuId) {
    query += ' AND pb.puu_id = ?';
    params.push(playerPuuId);
  }
  if (patch && patch !== 'all') {
    query += ' AND pb.patch = ?';
    params.push(patch);
  }

  const rows = db.prepare(query).all(...params);
  const groups = new Map();

  for (const row of rows) {
    const key = playerPuuId
      ? `${row.puu_id}:${row.rune_main_id}:${row.core_item_id}:${row.patch}`
      : `${row.rune_main_id}:${row.core_item_id}:${row.patch}`;

    if (!groups.has(key)) {
      groups.set(key, {
        id: key,
        patch: row.patch,
        runeMainId: row.rune_main_id,
        coreItemId: row.core_item_id,
        games: 0,
        winCnt: 0,
        players: [],
        runesList: [],
        spellsMap: new Map(),
        startsMap: new Map(),
        bootsMap: new Map(),
        skillsMap: new Map(),
        core2Map: new Map(),
        core3Map: new Map(),
        core4Map: new Map(),
        core5Map: new Map(),
      });
    }

    const g = groups.get(key);
    g.games += row.games;
    g.winCnt += row.win_cnt;
    g.players.push({
      puu_id: row.puu_id,
      name: `${row.riot_id_name}#${row.riot_id_tag_line}`,
      tier: row.tier,
      lp: row.lp,
      platform_id: row.platform_id || 'BR1',
      games: row.games,
      win_rate: row.win_rate,
    });

    const rune = safeParse(row.rune_json, {});
    if (rune.rune_main) {
      g.runesList.push({ ...rune, weight: row.games });
    }

    for (const s of safeParse(row.spell_json, [])) {
      const k = (s.spell || []).join('+');
      if (!k) continue;
      const prev = g.spellsMap.get(k) || { spell: s.spell, games: 0, wins: 0 };
      prev.games += s.games || 0;
      prev.wins += (s.games || 0) * (s.win_rate || 0);
      g.spellsMap.set(k, prev);
    }

    for (const st of safeParse(row.start_item_json, [])) {
      const k = (st.start_item || []).join('+');
      if (!k) continue;
      const prev = g.startsMap.get(k) || { items: st.start_item, games: 0, wins: 0 };
      prev.games += st.games || 0;
      prev.wins += (st.games || 0) * (st.win_rate || 0);
      g.startsMap.set(k, prev);
    }

    for (const bt of safeParse(row.boots_json, [])) {
      const k = String(bt.boots);
      if (!bt.boots) continue;
      const prev = g.bootsMap.get(k) || { boots: bt.boots, games: 0, wins: 0 };
      prev.games += bt.games || 0;
      prev.wins += (bt.games || 0) * (bt.win_rate || 0);
      g.bootsMap.set(k, prev);
    }

    for (const sk of safeParse(row.skill_master_json, [])) {
      const k = (sk.skill || []).join('>');
      if (!k) continue;
      const prev = g.skillsMap.get(k) || { skill: sk.skill, games: 0, wins: 0 };
      prev.games += sk.games || 0;
      prev.wins += (sk.games || 0) * (sk.win_rate || 0);
      g.skillsMap.set(k, prev);
    }

    for (const [mapRef, rawStr] of [
      [g.core2Map, row.item_build_2_json],
      [g.core3Map, row.item_build_3_json],
      [g.core4Map, row.item_build_4_json],
      [g.core5Map, row.item_build_5_json],
    ]) {
      for (const ib of safeParse(rawStr, [])) {
        const k = (ib.items || []).join('>');
        if (!k) continue;
        const prev = mapRef.get(k) || { items: ib.items, games: 0, wins: 0, dpmSum: 0 };
        prev.games += ib.games || 0;
        prev.wins += (ib.games || 0) * (ib.win_rate || 0);
        prev.dpmSum += (ib.dpm || 0) * (ib.games || 0);
        mapRef.set(k, prev);
      }
    }
  }

  const pickSorted = (mapObj, limit = 4) =>
    [...mapObj.values()]
      .map(v => ({
        ...v,
        win_rate: v.games > 0 ? Number((v.wins / v.games).toFixed(4)) : 0,
        dpm: v.dpmSum && v.games > 0 ? Math.round(v.dpmSum / v.games) : undefined,
      }))
      .sort((a, b) => b.games - a.games || b.win_rate - a.win_rate)
      .slice(0, limit);

  const result = [...groups.values()].map(g => {
    const topRune = g.runesList.sort((a, b) => b.weight - a.weight)[0] || null;
    const core3 = pickSorted(g.core3Map, 3);
    const core4 = pickSorted(g.core4Map, 4);
    const core5 = pickSorted(g.core5Map, 4);

    // Derive situational items (items appearing in 4th/5th slot outside the top 3-item core)
    const primaryCoreSet = new Set(core3[0]?.items || []);
    const situationalCounts = new Map();
    for (const entry of [...g.core4Map.values(), ...g.core5Map.values()]) {
      for (const itemId of entry.items || []) {
        if (!primaryCoreSet.has(itemId)) {
          const prev = situationalCounts.get(itemId) || { itemId, games: 0, wins: 0 };
          prev.games += entry.games;
          prev.wins += entry.wins;
          situationalCounts.set(itemId, prev);
        }
      }
    }
    const situationalItems = [...situationalCounts.values()]
      .map(s => ({
        itemId: s.itemId,
        games: s.games,
        win_rate: s.games > 0 ? Number((s.wins / s.games).toFixed(4)) : 0,
      }))
      .sort((a, b) => b.games - a.games)
      .slice(0, 6);

    return {
      id: g.id,
      patch: g.patch || currentPatch,
      source: 'DeepLOL BR (GM+)',
      elo: 'Grandmaster & Challenger',
      region: 'BR1',
      runeMainId: g.runeMainId,
      coreItemId: g.coreItemId,
      games: g.games,
      winCnt: g.winCnt,
      winRate: g.games > 0 ? Number((g.winCnt / g.games).toFixed(4)) : 0,
      players: g.players.sort((a, b) => b.lp - a.lp),
      runes: topRune,
      spells: pickSorted(g.spellsMap, 2),
      startItems: pickSorted(g.startsMap, 3),
      boots: pickSorted(g.bootsMap, 3),
      skillOrder: pickSorted(g.skillsMap, 2),
      core2: pickSorted(g.core2Map, 2),
      core3,
      core4,
      core5,
      situationalItems,
    };
  });

  if (sortBy === 'win_rate') {
    result.sort((a, b) => b.winRate - a.winRate || b.games - a.games);
  } else if (sortBy === 'patch') {
    result.sort((a, b) => String(b.patch).localeCompare(String(a.patch)) || b.games - a.games);
  } else {
    result.sort((a, b) => b.games - a.games || b.winRate - a.winRate);
  }

  return result;
}

export async function getMatchupsList() {
  const dd = await getDDragonData();
  const rows = db.prepare(`
    SELECT enemy_mid_champion_id as champId, COUNT(*) as games, SUM(is_win) as wins
    FROM matches
    WHERE enemy_mid_champion_id IS NOT NULL
    GROUP BY enemy_mid_champion_id
  `).all();

  const statsByChamp = new Map(rows.map(r => [Number(r.champId), r]));
  const midChamps = Object.values(dd.championsById).filter(
    c =>
      c.id !== 38 &&
      (MID_CHAMPION_KEYS.has(c.key) ||
        Object.prototype.hasOwnProperty.call(ANEC_MATCHUP_GUIDES, c.key) ||
        statsByChamp.has(c.id))
  );

  return midChamps
    .map(c => {
      const st = statsByChamp.get(c.id);
      const games = st ? st.games : 0;
      const wins = st ? st.wins : 0;
      const guide = ANEC_MATCHUP_GUIDES[c.key] || null;
      return {
        championId: c.id,
        key: c.key,
        name: c.name,
        title: c.title,
        icon: c.icon,
        tags: c.tags,
        games,
        wins,
        losses: games - wins,
        winRate: games > 0 ? Number((wins / games).toFixed(4)) : null,
        hasSpecificData: games > 0,
        hasVideoGuide: Boolean(guide),
        videoTier: guide?.tier || null,
        videoTierGroup: guide?.tierGroup || null,
      };
    })
    .sort((a, b) => b.games - a.games || Number(b.hasVideoGuide) - Number(a.hasVideoGuide) || a.name.localeCompare(b.name));
}

function buildTacticalStrategy(champ) {
  const tags = champ.tags || [];
  const isAD = (champ.info?.attack || 0) >= (champ.info?.magic || 0) && !tags.includes('Mage');
  const isAssassin = tags.includes('Assassin');
  const isMage = tags.includes('Mage');
  const isMarksman = tags.includes('Marksman');

  if (isAD && (isAssassin || tags.includes('Fighter'))) {
    return {
      difficulty: 'Difícil / Pressão Física',
      lanePlan: `Contra ${champ.name}, sua passiva de redução de dano mágico não ajuda nas trocas físicas. Jogue recuado antes do nível 6, farme com Q/E e priorize Armadura (Guardiã/Coração Congelado ou Zhonya) se necessário.`,
      winCondition: 'Evitar mortes solo antes do Bastão das Eras/Seraph. No nível 11+, você supera em mobilidade e burst nas laterais.',
    };
  }
  if (isMarksman) {
    return {
      difficulty: 'Difícil no Early / Favorável no Mid-Late',
      lanePlan: `${champ.name} vai punir seu farm nos níveis 1-5 com ataques básicos. Use Segundo Vento + Escudo de Doran ou Anel/Lacre com Teleporte para sustentar até o nível 6.`,
      winCondition: 'Após o nível 6 e 1º item, qualquer erro de posicionamento sem Flash resulta em all-in letal com R+E+Q+W.',
    };
  }
  if (isMage && !isAssassin) {
    return {
      difficulty: 'Favorável / Escala Livre',
      lanePlan: `Sua passiva reduz o dano mágico de ${champ.name} e o escudo do Q absorve poke. Gerencie a wave perto da sua torre até o nível 6 e puna cooldowns importantes.`,
      winCondition: 'Domine a rota lateral no mid game e use o Teleporte para flanquear lutas com stacks do R carregados.',
    };
  }
  return {
    difficulty: 'Moderada / Skill Matchup',
    lanePlan: `Contra ${champ.name}, respeite os picos de nível 2-3 e use o E para controlar a wave e dar disengage em trocas longas.`,
    winCondition: 'Garanta XP e ouro limpos até o nível 11 e busque abates nos carregadores inimigos nas teamfights.',
  };
}

export async function getMatchupDetail(championId) {
  const dd = await getDDragonData();
  const champ = dd.championsById[Number(championId)];
  if (!champ) return null;

  const currentPatch = getMeta('current_patch', dd.version);
  const matches = db.prepare(`
    SELECT m.*, p.riot_id_name, p.riot_id_tag_line, p.lp, p.platform_id as player_platform_id
    FROM matches m
    LEFT JOIN players p ON p.puu_id = m.kassadin_puu_id
    WHERE m.enemy_mid_champion_id = ?
    ORDER BY m.creation_timestamp DESC
  `).all(Number(championId));

  const strategy = buildTacticalStrategy(champ);
  const challengerGuide = ANEC_MATCHUP_GUIDES[champ.key] || null;

  if (matches.length === 0) {
    const generalBuilds = await getAggregatedBuilds({ sortBy: 'games' });
    return {
      champion: champ,
      hasSpecificData: false,
      source: 'DeepLOL BR (GM+)',
      elo: 'Grandmaster & Challenger',
      region: 'BR1',
      patch: currentPatch,
      games: 0,
      wins: 0,
      losses: 0,
      winRate: null,
      sampleWarning: `Amostra insuficiente no GM+ BR: nenhuma partida Solo/Duo registrada contra ${champ.name} entre os jogadores GM+ atuais. Exibindo a build geral GM+ BR apenas como referência.`,
      generalReferenceBuild: generalBuilds[0] || null,
      strategy,
      challengerGuide,
      guideMeta: ANEC_GUIDE_META,
    };
  }

  let wins = 0;
  const itemCounts = new Map();
  const runeCounts = new Map();
  const spellCounts = new Map();
  const playerMap = new Map();

  for (const m of matches) {
    if (m.is_win) wins++;
    const finalItems = safeParse(m.final_items_json, {});
    for (const slot of ['item_0', 'item_1', 'item_2', 'item_3', 'item_4', 'item_5']) {
      const id = Number(finalItems[slot] || finalItems[slot.replace('_', '')] || 0);
      if (id > 0) {
        const prev = itemCounts.get(id) || { itemId: id, games: 0, wins: 0 };
        prev.games++;
        if (m.is_win) prev.wins++;
        itemCounts.set(id, prev);
      }
    }

    const rawRunes = safeParse(m.runes_json, {});
    const primaryList = rawRunes.primary_rune_list || [rawRunes.perk_0, rawRunes.perk_1, rawRunes.perk_2, rawRunes.perk_3].filter(Boolean);
    const subList = rawRunes.sub_rune_list || [rawRunes.perk_4, rawRunes.perk_5].filter(Boolean);
    const statShards = rawRunes.stat_shards || [rawRunes.stat_perk_0, rawRunes.stat_perk_1, rawRunes.stat_perk_2].filter(Boolean);
    if (primaryList.length) {
      const normalizedRunes = {
        primary_rune_list: primaryList,
        sub_rune_list: subList,
        stat_shards: statShards,
      };
      const primaryKey = JSON.stringify({ primaryList, subList });
      const prev = runeCounts.get(primaryKey) || { runes: normalizedRunes, games: 0, wins: 0 };
      prev.games++;
      if (m.is_win) prev.wins++;
      runeCounts.set(primaryKey, prev);
    }

    const spells = safeParse(m.spells_json, {});
    const spArr = [spells.spell_1, spells.spell_2].filter(Boolean).sort((a, b) => a - b);
    if (spArr.length === 2) {
      const sk = spArr.join('+');
      const prev = spellCounts.get(sk) || { spell: spArr, games: 0, wins: 0 };
      prev.games++;
      if (m.is_win) prev.wins++;
      spellCounts.set(sk, prev);
    }

    const pKey = m.kassadin_puu_id;
    const pName = m.riot_id_name ? `${m.riot_id_name}#${m.riot_id_tag_line}` : pKey.slice(0, 10);
    const prevP = playerMap.get(pKey) || { puu_id: pKey, name: pName, tier: m.kassadin_tier, games: 0, wins: 0 };
    prevP.games++;
    if (m.is_win) prevP.wins++;
    playerMap.set(pKey, prevP);
  }

  const topItems = [...itemCounts.values()]
    .map(i => ({ ...i, winRate: Number((i.wins / i.games).toFixed(4)) }))
    .sort((a, b) => b.games - a.games || b.winRate - a.winRate);

  const topRunes = [...runeCounts.values()]
    .map(r => ({ ...r, winRate: Number((r.wins / r.games).toFixed(4)) }))
    .sort((a, b) => b.games - a.games);

  const topSpells = [...spellCounts.values()]
    .map(s => ({ ...s, winRate: Number((s.wins / s.games).toFixed(4)) }))
    .sort((a, b) => b.games - a.games);

  return {
    champion: champ,
    hasSpecificData: true,
    source: 'DeepLOL BR (GM+)',
    elo: 'Grandmaster & Challenger',
    region: 'BR1',
    patch: currentPatch,
    games: matches.length,
    wins,
    losses: matches.length - wins,
    winRate: Number((wins / matches.length).toFixed(4)),
    sampleWarning: matches.length < 5
      ? `Amostra específica pequena (${matches.length} partida${matches.length > 1 ? 's' : ''} no GM+ BR). Interprete com cautela.`
      : null,
    topItems: topItems.slice(0, 10),
    topRunePage: topRunes[0] || null,
    topSpells: topSpells[0] || null,
    players: [...playerMap.values()],
    recentMatches: matches.slice(0, 25).map(m => {
      const rawRunes = safeParse(m.runes_json, {});
      const primaryList = rawRunes.primary_rune_list || [rawRunes.perk_0, rawRunes.perk_1, rawRunes.perk_2, rawRunes.perk_3].filter(Boolean);
      const subList = rawRunes.sub_rune_list || [rawRunes.perk_4, rawRunes.perk_5].filter(Boolean);
      const statShards = rawRunes.stat_shards || [rawRunes.stat_perk_0, rawRunes.stat_perk_1, rawRunes.stat_perk_2].filter(Boolean);
      const itemSeq = safeParse(m.item_seq_json, [])
        .filter(ev => ev.type === 'ITEM_PURCHASED' && ev.item_id && ![3340, 3363, 3364, 2003, 2031, 2055, 2139].includes(Number(ev.item_id)))
        .map(ev => ({ minute: ev.minute, itemId: Number(ev.item_id) }));

      return {
        matchId: m.match_id,
        patch: m.game_version,
        isWin: Boolean(m.is_win),
        tier: m.kassadin_tier,
        lp: m.lp ?? null,
        platformId: m.player_platform_id || m.platform_id || 'BR1',
        playerName: m.riot_id_name ? `${m.riot_id_name}#${m.riot_id_tag_line}` : 'Master+',
        stats: safeParse(m.stats_json, {}),
        finalItems: safeParse(m.final_items_json, {}),
        spells: safeParse(m.spells_json, {}),
        runes: {
          primary_rune_list: primaryList,
          sub_rune_list: subList,
          stat_shards: statShards,
        },
        itemSeq,
        creationTimestamp: m.creation_timestamp,
      };
    }),
    strategy,
    challengerGuide,
    guideMeta: ANEC_GUIDE_META,
  };
}

export async function analyzeDraft(enemyChampionIds = []) {
  const dd = await getDDragonData();
  const enemies = enemyChampionIds
    .map(id => dd.championsById[Number(id)])
    .filter(Boolean);

  if (enemies.length !== 5) {
    throw new Error('Selecione exatamente 5 campeões adversários para a Leitura do Draft.');
  }

  let apCount = 0;
  let adCount = 0;
  let tankCount = 0;
  let squishyCount = 0;
  let ccScore = 0;
  let engageScore = 0;
  const threats = [];

  for (const c of enemies) {
    const tags = c.tags || [];
    const atk = c.info?.attack || 0;
    const mag = c.info?.magic || 0;
    const def = c.info?.defense || 0;

    if (mag > atk || tags.includes('Mage')) apCount++;
    else adCount++;

    if (tags.includes('Tank') || def >= 7) tankCount++;
    if ((tags.includes('Marksman') || tags.includes('Mage') || tags.includes('Assassin')) && def <= 4) {
      squishyCount++;
    }

    if (tags.includes('Tank') || tags.includes('Support')) {
      ccScore += 2;
      engageScore += 2;
    } else if (tags.includes('Fighter') || tags.includes('Mage')) {
      ccScore += 1;
    }

    if ((atk >= 7 && tags.includes('Assassin')) || (tags.includes('Tank') && def >= 7) || (tags.includes('Marksman') && atk >= 8)) {
      threats.push({
        championId: c.id,
        name: c.name,
        icon: c.icon,
        reason: tags.includes('Assassin')
          ? 'Pressão física explosiva antes do nível 11'
          : tags.includes('Tank')
            ? 'Controle de grupo pesado e frontline difícil de explodir'
            : 'Dano contínuo alto se não for neutralizado no flank',
      });
    }
  }

  const realBuilds = await getAggregatedBuilds({ sortBy: 'games' });
  const primaryRealBuild = realBuilds[0] || null;
  // Pick a second real build if AD-heavy and another real build has Frozen Heart / defensive core
  const defensiveRealBuild = realBuilds.find(b =>
    b.core3?.some(c => c.items?.includes(3110)) || b.situationalItems?.some(s => s.itemId === 3110)
  );
  const chosenBuild = (adCount >= 4 && defensiveRealBuild) ? defensiveRealBuild : primaryRealBuild;

  const situationalRecommendations = [];
  if (adCount >= 3) {
    situationalRecommendations.push({ itemId: 3157, reason: 'Ampulheta de Zhonya: essencial contra composição com 3+ fontes de dano físico/burst.' });
    situationalRecommendations.push({ itemId: 3110, reason: 'Coração Congelado: reduz velocidade de ataque inimiga e fornece mana extra para o R.' });
  }
  if (apCount >= 3) {
    situationalRecommendations.push({ itemId: 3102, reason: 'Véu da Banshee: bloqueia iniciação mágica/pickoff antes de você entrar com o R.' });
  }
  if (tankCount >= 2) {
    situationalRecommendations.push({ itemId: 3135, reason: 'Cajado do Vazio: mais barato que Rabadon e essencial contra frontline/Botas de Mercúrio.' });
  } else {
    situationalRecommendations.push({ itemId: 3089, reason: 'Capuz da Morte de Rabadon: maximiza o burst para apagar alvos frágeis em 1 rotação.' });
  }
  if (situationalRecommendations.length < 3) {
    situationalRecommendations.push({ itemId: 3157, reason: 'Ampulheta de Zhonya: compra tempo para o cooldown do R ou permite iniciar em alvos frágeis agrupados.' });
  }

  const enemyIdSet = new Set(enemies.map(e => e.id));
  const qInterruptAlerts = ANEC_Q_INTERRUPTS.filter(
    q => q.championId && enemyIdSet.has(q.championId)
  );

  const scalingVerdict = squishyCount >= 3
    ? 'Excelente para Kassadin: muitos alvos frágeis para explodir no nível 11-16.'
    : tankCount >= 2
      ? 'Escala moderada: exige paciência e penetração mágica para não ficar preso na frontline.'
      : 'Escala equilibrada: seu pico no nível 16 ainda domina lutas estendidas.';

  return {
    source: 'DeepLOL BR (GM+) + Data Dragon',
    elo: 'Grandmaster & Challenger',
    region: 'BR1',
    patch: getMeta('current_patch', dd.version),
    enemies,
    analysis: {
      magicSources: apCount,
      physicalSources: adCount,
      tanksCount: tankCount,
      squishiesCount: squishyCount,
      ccLevel: ccScore >= 6 ? 'Alto' : ccScore >= 3 ? 'Médio' : 'Baixo',
      engageLevel: engageScore >= 5 ? 'Alto' : engageScore >= 2 ? 'Médio' : 'Baixo',
      threats: threats.slice(0, 4),
      qInterruptAlerts,
      scalingVerdict,
    },
    recommendation: {
      realBuildReference: chosenBuild,
      situationalItems: situationalRecommendations.slice(0, 4),
      strategy: {
        early: adCount >= 3
          ? 'Respeite trocas físicas precoces, priorize farm seguro e segure a wave perto da torre.'
          : 'Aproveite sua passiva contra dano mágico para farmar tranquilo e punir cooldowns após o nível 6.',
        mid: 'Empurre a rota lateral (side lane) com visão e rotacione primeiro para escaramuças no rio com stacks do R.',
        late: 'No nível 16, jogue fora de visão antes do objetivo nascer e entre somente após os CCs principais inimigos serem gastos.',
        teamfight: ccScore >= 6
          ? 'Não inicie de frente! Espere o engage inimigo, use Flash/R no flank para eliminar o carry e ative Zhonya para resetar o R.'
          : squishyCount >= 3
            ? 'Com 3+ alvos frágeis e pouco CC, se estiver de Zhonya e com follow-up do time, você pode iniciar com R+Flash em alvos agrupados e clicar Zhonya.'
            : 'Com pouco CC inimigo, pressione agressivamente com R + E + W e persiga os alvos restantes.',
      },
    },
  };
}

export async function getPlayersList() {
  const players = db.prepare('SELECT * FROM players ORDER BY lp DESC').all();
  const builds = await getAggregatedBuilds({ sortBy: 'games' });

  return players.map(p => {
    const playerBuilds = db.prepare(`
      SELECT * FROM player_builds WHERE puu_id = ? ORDER BY games DESC
    `).all(p.puu_id).map(b => ({
      patch: b.patch,
      runeMainId: b.rune_main_id,
      coreItemId: b.core_item_id,
      games: b.games,
      winCnt: b.win_cnt,
      winRate: b.win_rate,
      runes: safeParse(b.rune_json, {}),
      spells: safeParse(b.spell_json, []),
      startItems: safeParse(b.start_item_json, []),
      boots: safeParse(b.boots_json, []),
      skillOrder: safeParse(b.skill_master_json, []),
      core3: safeParse(b.item_build_3_json, []),
      core4: safeParse(b.item_build_4_json, []),
    }));

    const recentMatches = db.prepare(`
      SELECT match_id, game_version, is_win, enemy_mid_champion_id, stats_json, final_items_json, creation_timestamp
      FROM matches WHERE kassadin_puu_id = ? ORDER BY creation_timestamp DESC LIMIT 10
    `).all(p.puu_id).map(m => ({
      ...m,
      isWin: Boolean(m.is_win),
      stats: safeParse(m.stats_json, {}),
      finalItems: safeParse(m.final_items_json, {}),
    }));

    return {
      ...p,
      displayName: `${p.riot_id_name}#${p.riot_id_tag_line}`,
      builds: playerBuilds,
      recentMatches,
      globalTopBuildFallback: builds[0] || null,
    };
  });
}

export async function getReport() {
  const dd = await getDDragonData();
  const overview = await getOverview();
  const matchups = (await getMatchupsList()).filter(m => m.games > 0);
  const bestMatchups = [...matchups].sort((a, b) => b.winRate - a.winRate || b.games - a.games).slice(0, 5);
  const worstMatchups = [...matchups].sort((a, b) => a.winRate - b.winRate || b.games - a.games).slice(0, 5);
  const players = db.prepare('SELECT * FROM players ORDER BY win_rate DESC, lp DESC').all();
  const patchSnapshots = db.prepare('SELECT * FROM patch_snapshots ORDER BY patch DESC').all();
  const patchHistory = getMeta('kassadin_patch_history', null);
  const syncLogs = db.prepare('SELECT * FROM sync_logs ORDER BY id DESC LIMIT 10').all();

  return {
    overview,
    bestMatchups,
    worstMatchups,
    topPerformingPlayers: players,
    patchSnapshots,
    patchHistory,
    syncLogs,
    ddragonVersion: dd.version,
  };
}
