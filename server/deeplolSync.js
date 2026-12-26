import { db, getMeta, setMeta } from './db.js';

const DEEPLOL_API = 'https://b2c-api-cdn.deeplol.gg';
const KASSADIN_ID = 38;
const ALLOWED_TIERS = new Set(['CHALLENGER', 'GRANDMASTER', 'MASTER']);
const MATCH_SYNC_TOP_PLAYERS = 25;

let isSyncing = false;

async function fetchJson(url) {
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'KassadinHub-BR/1.0 (https://www.deeplol.gg)',
      Accept: 'application/json',
    },
  });
  if (!res.ok) {
    throw new Error(`DeepLOL HTTP ${res.status} for ${url}`);
  }
  return res.json();
}

export function getSyncState() {
  return {
    isSyncing,
    lastSyncAt: getMeta('last_sync_at', null),
    currentPatch: getMeta('current_patch', null),
    availablePatches: getMeta('available_patches', []),
    lastLog: db.prepare('SELECT * FROM sync_logs ORDER BY id DESC LIMIT 1').get() || null,
  };
}

export async function syncDeepLolData({ force = false } = {}) {
  if (isSyncing) {
    return { skipped: true, reason: 'Sincronização já está em andamento.' };
  }

  const lastSync = getMeta('last_sync_at', null);
  if (!force && lastSync) {
    const ageMs = Date.now() - new Date(lastSync).getTime();
    if (ageMs < 5 * 60 * 1000) {
      return { skipped: true, reason: 'Dados atualizados recentemente (< 5 min).' };
    }
  }

  isSyncing = true;
  const startedAt = new Date().toISOString();
  const logInsert = db.prepare(`
    INSERT INTO sync_logs (started_at, status, message) VALUES (?, 'running', 'Iniciando coleta DeepLOL BR GM+')
  `).run(startedAt);
  const logId = Number(logInsert.lastInsertRowid);

  try {
    // 1. Check active patches
    const versionData = await fetchJson(`${DEEPLOL_API}/champion/version?cnt=3`);
    const currentPatch = versionData.recent_version || versionData.game_version_list?.[0] || 'unknown';
    const availablePatches = versionData.game_version_list || [currentPatch];
    setMeta('current_patch', currentPatch);
    setMeta('available_patches', availablePatches);

    // 2. Fetch BR1 + Global (All) Kassadin mastery rank & filter STRICTLY Grandmaster + Challenger
    const [brRes, allRes] = await Promise.all([
      fetchJson(`${DEEPLOL_API}/champion/mastery_rank?platform_id=BR1&lane=All&champion_id=${KASSADIN_ID}&cnt=100`),
      fetchJson(`${DEEPLOL_API}/champion/mastery_rank?platform_id=All&lane=All&champion_id=${KASSADIN_ID}&cnt=100`),
    ]);

    const mergedMap = new Map();
    for (const p of [...(brRes.data_list || []), ...(allRes.data_list || [])]) {
      if (!p?.puu_id) continue;
      if (!ALLOWED_TIERS.has(String(p.tier || '').toUpperCase())) continue;
      const existing = mergedMap.get(p.puu_id);
      if (!existing || Number(p.lp || 0) > Number(existing.lp || 0)) {
        mergedMap.set(p.puu_id, p);
      }
    }

    // Sort by LP (PDL) descending as requested
    const gmPlayers = [...mergedMap.values()].sort((a, b) => Number(b.lp || 0) - Number(a.lp || 0));

    const now = new Date().toISOString();
    const activePuuIds = gmPlayers.map(p => p.puu_id).filter(Boolean);

    // Keep players table strictly synced to current GM+ BR players
    if (activePuuIds.length > 0) {
      const placeholders = activePuuIds.map(() => '?').join(',');
      db.prepare(`DELETE FROM players WHERE puu_id NOT IN (${placeholders})`).run(...activePuuIds);
    } else {
      db.prepare('DELETE FROM players').run();
    }

    const upsertPlayer = db.prepare(`
      INSERT INTO players (
        puu_id, riot_id_name, riot_id_tag_line, tier, lp, rank,
        games, win_rate, play_rate, kda, gd, ds,
        rune, sub_rune, item, item2, item3, boots, lane, platform_id, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(puu_id) DO UPDATE SET
        riot_id_name = excluded.riot_id_name,
        riot_id_tag_line = excluded.riot_id_tag_line,
        tier = excluded.tier,
        lp = excluded.lp,
        rank = excluded.rank,
        games = excluded.games,
        win_rate = excluded.win_rate,
        play_rate = excluded.play_rate,
        kda = excluded.kda,
        gd = excluded.gd,
        ds = excluded.ds,
        rune = excluded.rune,
        sub_rune = excluded.sub_rune,
        item = excluded.item,
        item2 = excluded.item2,
        item3 = excluded.item3,
        boots = excluded.boots,
        lane = excluded.lane,
        platform_id = excluded.platform_id,
        updated_at = excluded.updated_at
    `);

    for (const p of gmPlayers) {
      upsertPlayer.run(
        p.puu_id,
        p.riot_id_name || p.summoner_name || 'Desconhecido',
        p.riot_id_tag_line || p.platform_id || 'BR1',
        String(p.tier).toUpperCase(),
        Number(p.lp || 0),
        Number(p.rank || 0),
        Number(p.games || 0),
        Number(p.win_rate || 0),
        Number(p.play_rate || 0),
        Number(p.kda || 0),
        Number(p.gd || 0),
        Number(p.ds || 0),
        p.rune || null,
        p.sub_rune || null,
        p.item || null,
        p.item2 || null,
        p.item3 || null,
        p.boots || null,
        p.lane || 'Middle',
        p.platform_id || 'BR1',
        now
      );
    }

    // 3. Fetch master_build for each GM+ player
    const upsertBuild = db.prepare(`
      INSERT INTO player_builds (
        puu_id, patch, rune_main_id, core_item_id, games, win_cnt, win_rate,
        rune_json, spell_json, start_item_json, boots_json,
        skill_master_json, skill_build_json, item_build_2_json, item_build_3_json,
        item_build_4_json, item_build_5_json, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      ON CONFLICT(puu_id, patch, rune_main_id, core_item_id) DO UPDATE SET
        games = excluded.games,
        win_cnt = excluded.win_cnt,
        win_rate = excluded.win_rate,
        rune_json = excluded.rune_json,
        spell_json = excluded.spell_json,
        start_item_json = excluded.start_item_json,
        boots_json = excluded.boots_json,
        skill_master_json = excluded.skill_master_json,
        skill_build_json = excluded.skill_build_json,
        item_build_2_json = excluded.item_build_2_json,
        item_build_3_json = excluded.item_build_3_json,
        item_build_4_json = excluded.item_build_4_json,
        item_build_5_json = excluded.item_build_5_json,
        updated_at = excluded.updated_at
    `);

    const checkMatchExists = db.prepare('SELECT match_id FROM matches WHERE match_id = ?');
    const insertMatch = db.prepare(`
      INSERT OR IGNORE INTO matches (
        match_id, platform_id, game_version, creation_timestamp, game_duration, is_remake,
        kassadin_puu_id, kassadin_tier, kassadin_side, kassadin_position, is_win,
        enemy_mid_champion_id, enemy_team_json, ally_team_json,
        spells_json, runes_json, final_items_json, item_seq_json, skill_seq_json, stats_json, raw_updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    let newMatchesFetched = 0;

    for (let idx = 0; idx < gmPlayers.length; idx++) {
      const p = gmPlayers[idx];
      const regionId = p.platform_id || 'BR1';
      // 3a. master_build (for top 40 players by LP to keep sync fast)
      if (idx < 40) {
        try {
          const mbRes = await fetchJson(
            `${DEEPLOL_API}/champion/master_build?puu_id=${encodeURIComponent(p.puu_id)}&platform_id=${encodeURIComponent(regionId)}`
          );
          const champEntry = (mbRes.data || []).find(c => Number(c.champion_id) === KASSADIN_ID);
          const summary = champEntry?.data_list?.[0];
          if (summary?.build_detail?.length) {
            for (const bd of summary.build_detail) {
              upsertBuild.run(
                p.puu_id,
                currentPatch,
                Number(bd.rune_main || 0),
                Number(bd.core_item || 0),
                Number(bd.games || 0),
                Number(bd.win_cnt || 0),
                Number(bd.win_rate || 0),
                JSON.stringify(bd.rune || {}),
                JSON.stringify(bd.spell || []),
                JSON.stringify(bd.start_item || []),
                JSON.stringify(bd.boots || []),
                JSON.stringify(bd.skill_master_seq || []),
                JSON.stringify(bd.skill_build || []),
                JSON.stringify(bd.item_build_2 || []),
                JSON.stringify(bd.item_build_3 || []),
                JSON.stringify(bd.item_build_4 || []),
                JSON.stringify(bd.item_build_5 || []),
                now
              );
            }
          }
        } catch (err) {
          console.warn(`[sync] master_build failed for ${p.riot_id_name}:`, err.message);
        }
      }

      // 3b. Ranked Solo/Duo Kassadin matches (top players by LP first, incremental)
      if (idx >= MATCH_SYNC_TOP_PLAYERS) continue;
      try {
        const mListRes = await fetchJson(
          `${DEEPLOL_API}/match/matches?puu_id=${encodeURIComponent(p.puu_id)}&platform_id=${encodeURIComponent(regionId)}&offset=0&count=25&queue_type=420&champion_id=${KASSADIN_ID}&only_list=1&last_updated_at=1`
        );
        const matchList = mListRes.match_id_list || [];
        for (const item of matchList) {
          const matchId = item.match_id;
          if (!matchId || checkMatchExists.get(matchId)) continue;

          try {
            const mc = await fetchJson(
              `${DEEPLOL_API}/match/match-cached?match_id=${encodeURIComponent(matchId)}&platform_id=${encodeURIComponent(regionId)}`
            );
            const basic = mc.match_basic_dict;
            const parts = mc.participants_list || [];
            if (!basic || basic.queue_id !== 420 || basic.is_remake) continue;

            const kassPart = parts.find(pt => pt.puu_id === p.puu_id && Number(pt.champion_id) === KASSADIN_ID);
            if (!kassPart) continue;

            // Strict elo check: verify match participant tier or player's current GM+ tier
            const partTier = String(kassPart.tier || p.tier || '').toUpperCase();
            if (!ALLOWED_TIERS.has(partTier)) continue;

            const enemyTeam = parts
              .filter(pt => pt.side !== kassPart.side)
              .map(pt => ({
                champion_id: Number(pt.champion_id),
                position: pt.position || pt.stats_position || '',
                tier: pt.tier || '',
                is_win: Boolean(pt.is_win),
              }));

            const allyTeam = parts
              .filter(pt => pt.side === kassPart.side)
              .map(pt => ({
                champion_id: Number(pt.champion_id),
                position: pt.position || pt.stats_position || '',
                tier: pt.tier || '',
              }));

            const enemyMid = enemyTeam.find(
              e => String(e.position).toLowerCase() === 'middle'
            );

            insertMatch.run(
              matchId,
              regionId,
              String(basic.game_version || currentPatch),
              Number(basic.creation_timestamp || item.match_creation_time || 0),
              Number(basic.game_duration || 0),
              basic.is_remake ? 1 : 0,
              p.puu_id,
              partTier,
              kassPart.side || 'BLUE',
              kassPart.position || kassPart.stats_position || 'Middle',
              kassPart.is_win ? 1 : 0,
              enemyMid ? enemyMid.champion_id : null,
              JSON.stringify(enemyTeam),
              JSON.stringify(allyTeam),
              JSON.stringify(kassPart.spell_id_dict || {}),
              JSON.stringify(kassPart.rune_detail_dict || {}),
              JSON.stringify(kassPart.final_item_dict || {}),
              JSON.stringify(kassPart.item_seq_list || []),
              JSON.stringify(kassPart.skill_seq_list || []),
              JSON.stringify({
                final: kassPart.final_stat_dict || {},
                lane: kassPart.lane_stat_dict || {},
                damage: kassPart.total_damage_dealt_to_champion || 0,
                gold: kassPart.total_gold || 0,
                ai_score: kassPart.ai_score || 0,
                mvp: Boolean(kassPart.mvp),
                ace: Boolean(kassPart.ace),
              }),
              now
            );
            newMatchesFetched++;
          } catch (err) {
            console.warn(`[sync] match-cached failed for ${matchId}:`, err.message);
          }
        }
      } catch (err) {
        console.warn(`[sync] matches failed for ${p.riot_id_name}:`, err.message);
      }
    }

    // 4. Fetch DeepLOL Kassadin patch balance history
    try {
      const historyRes = await fetchJson(
        `${DEEPLOL_API}/champion/history?champion_id=${KASSADIN_ID}&language=en`
      );
      setMeta('kassadin_patch_history', historyRes);
    } catch (err) {
      console.warn('[sync] champion/history failed:', err.message);
    }

    // 5. Update patch_snapshots from stored GM+ matches
    updatePatchSnapshots(gmPlayers.length);

    const finishedAt = new Date().toISOString();
    setMeta('last_sync_at', finishedAt);

    db.prepare(`
      UPDATE sync_logs
      SET finished_at = ?, status = 'success', patch = ?, gm_players_count = ?, new_matches_fetched = ?, message = ?
      WHERE id = ?
    `).run(
      finishedAt,
      currentPatch,
      gmPlayers.length,
      newMatchesFetched,
      `Coleta concluída: ${gmPlayers.length} jogadores GM+ BR, ${newMatchesFetched} novas partidas.`,
      logId
    );

    return {
      skipped: false,
      patch: currentPatch,
      gmPlayersCount: gmPlayers.length,
      newMatchesFetched,
      finishedAt,
    };
  } catch (err) {
    const finishedAt = new Date().toISOString();
    db.prepare(`
      UPDATE sync_logs SET finished_at = ?, status = 'error', message = ? WHERE id = ?
    `).run(finishedAt, err.message, logId);
    throw err;
  } finally {
    isSyncing = false;
  }
}

function updatePatchSnapshots(gmPlayersCount) {
  const patches = db.prepare(`
    SELECT game_version as patch, COUNT(*) as total, SUM(is_win) as wins
    FROM matches
    GROUP BY game_version
    ORDER BY game_version DESC
  `).all();

  const upsertSnap = db.prepare(`
    INSERT INTO patch_snapshots (patch, total_players, total_matches, wins, win_rate, top_core_json, top_rune_json, top_spell_json, captured_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(patch) DO UPDATE SET
      total_players = excluded.total_players,
      total_matches = excluded.total_matches,
      wins = excluded.wins,
      win_rate = excluded.win_rate,
      top_core_json = excluded.top_core_json,
      top_rune_json = excluded.top_rune_json,
      top_spell_json = excluded.top_spell_json,
      captured_at = excluded.captured_at
  `);

  const now = new Date().toISOString();
  for (const row of patches) {
    const patchMatches = db.prepare('SELECT runes_json, spells_json, final_items_json FROM matches WHERE game_version = ?').all(row.patch);
    const runeCounts = {};
    const spellCounts = {};
    for (const m of patchMatches) {
      try {
        const r = JSON.parse(m.runes_json);
        const key = r.primary_rune_list?.[0] || r.keystone_id || 'unknown';
        if (key !== 'unknown') runeCounts[key] = (runeCounts[key] || 0) + 1;
      } catch {}
      try {
        const s = JSON.parse(m.spells_json);
        const key = [s.spell_1, s.spell_2].filter(Boolean).sort((a, b) => a - b).join('+');
        if (key) spellCounts[key] = (spellCounts[key] || 0) + 1;
      } catch {}
    }
    upsertSnap.run(
      row.patch,
      gmPlayersCount,
      row.total,
      row.wins || 0,
      row.total > 0 ? Number(((row.wins || 0) / row.total).toFixed(4)) : 0,
      JSON.stringify([]),
      JSON.stringify(runeCounts),
      JSON.stringify(spellCounts),
      now
    );
  }
}
