import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const CACHE_FILE = path.resolve(__dirname, '..', 'data', 'ddragon_cache.json');
const DDRAGON_BASE = 'https://ddragon.leagueoflegends.com';

let memoryCache = null;

export async function getDDragonData(forceRefresh = false) {
  if (memoryCache && !forceRefresh) return memoryCache;

  if (!forceRefresh && fs.existsSync(CACHE_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
      const ageMs = Date.now() - (parsed.fetchedAt || 0);
      if (ageMs < 24 * 60 * 60 * 1000 && parsed.version) {
        memoryCache = parsed;
        return memoryCache;
      }
    } catch {
      // ignore corrupted cache
    }
  }

  const versions = await fetch(`${DDRAGON_BASE}/api/versions.json`).then(r => r.json());
  const version = versions[0];

  const [champRes, itemRes, spellRes, runeRes] = await Promise.all([
    fetch(`${DDRAGON_BASE}/cdn/${version}/data/pt_BR/champion.json`).then(r => r.json()),
    fetch(`${DDRAGON_BASE}/cdn/${version}/data/pt_BR/item.json`).then(r => r.json()),
    fetch(`${DDRAGON_BASE}/cdn/${version}/data/pt_BR/summoner.json`).then(r => r.json()),
    fetch(`${DDRAGON_BASE}/cdn/${version}/data/pt_BR/runesReforged.json`).then(r => r.json()),
  ]);

  const championsById = {};
  for (const champ of Object.values(champRes.data || {})) {
    const idNum = Number(champ.key);
    championsById[idNum] = {
      id: idNum,
      key: champ.id,
      name: champ.name,
      title: champ.title,
      tags: champ.tags || [],
      info: champ.info || {},
      partype: champ.partype || '',
      icon: `${DDRAGON_BASE}/cdn/${version}/img/champion/${champ.image.full}`,
      splash: `${DDRAGON_BASE}/cdn/img/champion/splash/${champ.id}_0.jpg`,
    };
  }

  const itemsById = {};
  for (const [idStr, item] of Object.entries(itemRes.data || {})) {
    const idNum = Number(idStr);
    itemsById[idNum] = {
      id: idNum,
      name: item.name,
      plaintext: item.plaintext || '',
      gold: item.gold?.total || 0,
      tags: item.tags || [],
      icon: `${DDRAGON_BASE}/cdn/${version}/img/item/${item.image.full}`,
    };
  }

  const spellsById = {};
  for (const spell of Object.values(spellRes.data || {})) {
    const idNum = Number(spell.key);
    spellsById[idNum] = {
      id: idNum,
      key: spell.id,
      name: spell.name,
      description: spell.description,
      icon: `${DDRAGON_BASE}/cdn/${version}/img/spell/${spell.image.full}`,
    };
  }

  const runesById = {};
  for (const tree of runeRes || []) {
    runesById[tree.id] = {
      id: tree.id,
      key: tree.key,
      name: tree.name,
      icon: `${DDRAGON_BASE}/cdn/img/${tree.icon}`,
      isTree: true,
    };
    for (const slot of tree.slots || []) {
      for (const r of slot.runes || []) {
        runesById[r.id] = {
          id: r.id,
          key: r.key,
          name: r.name,
          shortDesc: r.shortDesc,
          icon: `${DDRAGON_BASE}/cdn/img/${r.icon}`,
          treeId: tree.id,
          isTree: false,
        };
      }
    }
  }

  // Stat shards (static Riot IDs)
  const statShards = {
    5008: { id: 5008, name: 'Força Adaptativa (+9)', short: '+9 Adaptativo', icon: `${DDRAGON_BASE}/cdn/img/perk-images/StatMods/StatModsAdaptiveForceIcon.png` },
    5005: { id: 5005, name: 'Velocidade de Ataque (+10%)', short: '+10% Vel. Ataque', icon: `${DDRAGON_BASE}/cdn/img/perk-images/StatMods/StatModsAttackSpeedIcon.png` },
    5007: { id: 5007, name: 'Aceleração de Habilidade (+8)', short: '+8 AH', icon: `${DDRAGON_BASE}/cdn/img/perk-images/StatMods/StatModsCDRScalingIcon.png` },
    5010: { id: 5010, name: 'Velocidade de Movimento (+2%)', short: '+2% MS', icon: `${DDRAGON_BASE}/cdn/img/perk-images/StatMods/StatModsMovementSpeedIcon.png` },
    5001: { id: 5001, name: 'Vida Escalável (+10-180)', short: '+10-180 Vida', icon: `${DDRAGON_BASE}/cdn/img/perk-images/StatMods/StatModsHealthScalingIcon.png` },
    5011: { id: 5011, name: 'Vida Base (+65)', short: '+65 Vida', icon: `${DDRAGON_BASE}/cdn/img/perk-images/StatMods/StatModsHealthPlusIcon.png` },
    5013: { id: 5013, name: 'Tenacidade e Resistência (+10%)', short: '+10% Tenacidade', icon: `${DDRAGON_BASE}/cdn/img/perk-images/StatMods/StatModsTenacityIcon.png` },
  };
  Object.assign(runesById, statShards);

  memoryCache = {
    version,
    fetchedAt: Date.now(),
    championsById,
    itemsById,
    spellsById,
    runesById,
  };

  fs.mkdirSync(path.dirname(CACHE_FILE), { recursive: true });
  fs.writeFileSync(CACHE_FILE, JSON.stringify(memoryCache));
  return memoryCache;
}
