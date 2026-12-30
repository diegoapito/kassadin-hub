import React, { useEffect, useState } from 'react';
import { BarChart3, Brain, Home, Layers, RefreshCw, Swords, Users } from 'lucide-react';
import { HomeTab } from './pages/HomeTab.jsx';
import { MatchupsTab } from './pages/MatchupsTab.jsx';
import { BuildsTab } from './pages/BuildsTab.jsx';
import { DraftTab } from './pages/DraftTab.jsx';
import { PlayersTab } from './pages/PlayersTab.jsx';
import { ReportTab } from './pages/ReportTab.jsx';

const TABS = [
  { id: 'home', label: 'Início', icon: Home },
  { id: 'matchups', label: 'Matchups', icon: Swords },
  { id: 'builds', label: 'Builds GM+', icon: Layers },
  { id: 'draft', label: 'Leitura do Draft', icon: Brain },
  { id: 'players', label: 'Jogadores', icon: Users },
  { id: 'report', label: 'Relatório', icon: BarChart3 },
];

export default function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [dd, setDd] = useState(null);
  const [overview, setOverview] = useState(null);
  const [players, setPlayers] = useState([]);
  const [report, setReport] = useState(null);
  const [selectedMatchupId, setSelectedMatchupId] = useState(null);
  const [syncing, setSyncing] = useState(false);
  const [syncVersion, setSyncVersion] = useState(0);
  const [syncNotice, setSyncNotice] = useState(null);

  const loadAll = async () => {
    const [ddRes, ovRes, plRes, repRes] = await Promise.all([
      fetch('/api/ddragon').then(r => r.json()),
      fetch('/api/overview').then(r => r.json()),
      fetch('/api/players').then(r => r.json()),
      fetch('/api/report').then(r => r.json()),
    ]);
    setDd(ddRes);
    setOverview(ovRes);
    setPlayers(plRes.players || []);
    setReport(repRes);
    setSyncVersion(v => v + 1);
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleForceSync = async () => {
    setSyncing(true);
    setSyncNotice(null);
    try {
      const res = await fetch('/api/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ force: true }),
      });
      const data = await res.json();
      await loadAll();
      setSyncVersion(v => v + 1);
      if (res.ok && !data.skipped) {
        setSyncNotice(
          `Atualizado (Patch ${data.patch}): ${data.gmPlayersCount} jogadores Master+, ${data.newMatchesFetched} novas partidas coletadas.`
        );
      } else if (data.reason) {
        setSyncNotice(data.reason);
      }
    } catch (err) {
      setSyncNotice(`Erro ao atualizar: ${err.message}`);
    } finally {
      setSyncing(false);
    }
  };

  const handleOpenMatchup = (champId) => {
    setSelectedMatchupId(champId);
    setActiveTab('matchups');
  };

  const lastSyncStr = overview?.sync?.lastSyncAt
    ? new Date(overview.sync.lastSyncAt).toLocaleString('pt-BR')
    : 'Aguardando...';

  return (
    <div className="min-h-screen flex flex-col">
      {/* Top Navbar */}
      <header className="sticky top-0 z-40 backdrop-blur-xl bg-[#08060f]/85 border-b border-violet-500/25">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => setActiveTab('home')}
              className="flex items-center gap-3 text-left cursor-pointer"
            >
              {dd?.championsById?.[38]?.icon && (
                <img
                  src={dd.championsById[38].icon}
                  alt="Kassadin"
                  className="w-9 h-9 rounded-xl border border-violet-400/50 shadow-md shadow-violet-900/40"
                />
              )}
              <div>
                <span className="font-display font-bold text-lg text-white tracking-tight">
                  KASSADIN <span className="text-violet-400">HUB</span>
                </span>
                <p className="text-[11px] text-slate-400">DeepLOL · Master+ por PDL</p>
              </div>
            </button>

            <button
              onClick={handleForceSync}
              disabled={syncing}
              className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-violet-600/25 border border-violet-400/40 text-xs font-semibold text-violet-200 cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Atualizando...' : 'Atualizar'}
            </button>
          </div>

          <nav className="flex items-center gap-1 overflow-x-auto pb-1 lg:pb-0">
            {TABS.map(tab => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
                    active
                      ? 'bg-violet-600 text-white shadow-md shadow-violet-900/50'
                      : 'text-slate-300 hover:text-white hover:bg-violet-950/50'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </nav>

          <div className="hidden lg:flex items-center gap-3">
            <div className="text-right text-[11px] text-slate-400">
              <p>Última atualização</p>
              <p className="text-violet-200 font-medium">{lastSyncStr}</p>
            </div>
            <button
              onClick={handleForceSync}
              disabled={syncing}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-violet-600/25 hover:bg-violet-600/40 border border-violet-400/40 text-xs font-semibold text-violet-100 transition cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
              {syncing ? 'Sincronizando...' : 'Atualizar'}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 py-6">
        {syncNotice && (
          <div className="mb-4 flex items-center justify-between gap-3 bg-violet-950/70 border border-violet-400/40 rounded-xl px-4 py-2.5 text-xs text-violet-100">
            <span>{syncNotice}</span>
            <button
              onClick={() => setSyncNotice(null)}
              className="text-violet-300 hover:text-white font-semibold cursor-pointer"
            >
              Fechar
            </button>
          </div>
        )}
        {activeTab === 'home' && (
          <HomeTab
            overview={overview}
            dd={dd}
            onSelectMatchup={handleOpenMatchup}
            onNavigate={setActiveTab}
          />
        )}
        {activeTab === 'matchups' && (
          <MatchupsTab dd={dd} initialChampionId={selectedMatchupId} syncVersion={syncVersion} />
        )}
        {activeTab === 'builds' && (
          <BuildsTab
            dd={dd}
            players={players}
            availablePatches={overview?.sync?.availablePatches || []}
            syncVersion={syncVersion}
          />
        )}
        {activeTab === 'draft' && <DraftTab dd={dd} />}
        {activeTab === 'players' && <PlayersTab players={players} dd={dd} />}
        {activeTab === 'report' && <ReportTab report={report} dd={dd} />}
      </main>

      <footer className="border-t border-violet-500/20 py-4 text-center text-xs text-slate-500">
        Kassadin Hub · Fonte: DeepLOL (BR1 · Exclusivo Grão-Mestre e Desafiante) · Imagens oficiais Riot Data Dragon
      </footer>
    </div>
  );
}
