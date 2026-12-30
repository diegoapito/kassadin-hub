import express from 'express';
import cors from 'cors';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { getDDragonData } from './ddragon.js';
import { getSyncState, syncDeepLolData } from './deeplolSync.js';
import {
  getOverview,
  getAggregatedBuilds,
  getMatchupsList,
  getMatchupDetail,
  analyzeDraft,
  getPlayersList,
  getReport,
  getChallengerGuide,
} from './analytics.js';

const app = express();
const PORT = Number(process.env.PORT || 3001);

app.use(cors());
app.use(express.json());

app.get('/api/health', (req, res) => {
  res.json({ ok: true, sync: getSyncState() });
});

app.get('/api/ddragon', async (req, res) => {
  try {
    const dd = await getDDragonData();
    res.json(dd);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/guide', (req, res) => {
  res.json(getChallengerGuide());
});

app.get('/api/overview', async (req, res) => {
  try {
    const data = await getOverview();
    res.json({ ...data, sync: getSyncState() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/builds', async (req, res) => {
  try {
    const { patch, player, sortBy } = req.query;
    const builds = await getAggregatedBuilds({
      patch: patch || null,
      playerPuuId: player || null,
      sortBy: sortBy || 'games',
    });
    res.json({ builds, sync: getSyncState() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/matchups', async (req, res) => {
  try {
    const matchups = await getMatchupsList();
    res.json({ matchups, sync: getSyncState() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/matchups/:championId', async (req, res) => {
  try {
    const detail = await getMatchupDetail(req.params.championId);
    if (!detail) return res.status(404).json({ error: 'Campeão não encontrado.' });
    res.json({ ...detail, sync: getSyncState() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/draft-analyze', async (req, res) => {
  try {
    const { enemyChampionIds } = req.body || {};
    const result = await analyzeDraft(enemyChampionIds);
    res.json({ ...result, sync: getSyncState() });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

app.get('/api/players', async (req, res) => {
  try {
    const players = await getPlayersList();
    res.json({ players, sync: getSyncState() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/report', async (req, res) => {
  try {
    const report = await getReport();
    res.json({ ...report, sync: getSyncState() });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/sync', async (req, res) => {
  try {
    const force = Boolean(req.body?.force);
    const result = await syncDeepLolData({ force });
    res.json({ ...result, sync: getSyncState() });
  } catch (err) {
    res.status(500).json({ error: err.message, sync: getSyncState() });
  }
});

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, '..', 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('/{*splat}', (req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.listen(PORT, async () => {
  console.log(`[Kassadin Hub] API rodando em http://localhost:${PORT}`);
  // Ensure DDragon cache is warm and trigger initial DeepLOL sync if needed
  try {
    await getDDragonData();
    const state = getSyncState();
    if (!state.lastSyncAt) {
      console.log('[Kassadin Hub] Executando sincronização inicial com DeepLOL BR GM+...');
      const res = await syncDeepLolData({ force: true });
      console.log('[Kassadin Hub] Sincronização inicial concluída:', res);
    }
  } catch (err) {
    console.error('[Kassadin Hub] Erro na inicialização:', err.message);
  }

  // Automatic periodic sync every 30 minutes
  setInterval(async () => {
    try {
      await syncDeepLolData({ force: false });
    } catch (err) {
      console.warn('[Kassadin Hub] Erro no sync automático:', err.message);
    }
  }, 30 * 60 * 1000);
});
