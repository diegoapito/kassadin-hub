import React from 'react';
import { BarChart3, History, TrendingDown, TrendingUp } from 'lucide-react';
import { ChampionIcon, TierBadge } from '../components/GameAssets.jsx';

export function ReportTab({ report, dd }) {
  if (!report) {
    return (
      <div className="void-card rounded-2xl p-8 text-center text-slate-400">
        Carregando relatório...
      </div>
    );
  }

  const { overview, bestMatchups, worstMatchups, topPerformingPlayers, patchSnapshots, syncLogs } = report;

  return (
    <div className="space-y-6">
      <div className="void-card rounded-2xl p-6 space-y-4">
        <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-violet-400" />
          Relatório Geral — Kassadin GM+ BR
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-slate-950/70 border border-violet-500/20 rounded-xl p-4">
            <p className="text-xs text-slate-400">Taxa de Vitória GM+</p>
            <p className="text-2xl font-extrabold text-violet-300 mt-1">
              {(overview.summary.overallWinRate * 100).toFixed(1)}%
            </p>
          </div>
          <div className="bg-slate-950/70 border border-violet-500/20 rounded-xl p-4">
            <p className="text-xs text-slate-400">Partidas Analisadas</p>
            <p className="text-2xl font-extrabold text-white mt-1">
              {overview.meta.totalMatchesAnalyzed}
            </p>
          </div>
          <div className="bg-slate-950/70 border border-violet-500/20 rounded-xl p-4">
            <p className="text-xs text-slate-400">Jogadores GM+ BR</p>
            <p className="text-2xl font-extrabold text-white mt-1">
              {overview.meta.gmPlayersCount}
            </p>
          </div>
          <div className="bg-slate-950/70 border border-violet-500/20 rounded-xl p-4">
            <p className="text-xs text-slate-400">Patch Ativo</p>
            <p className="text-2xl font-extrabold text-indigo-300 mt-1">
              {overview.meta.patch}
            </p>
          </div>
        </div>
      </div>

      {/* Best & Worst Matchups */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="void-card rounded-2xl p-5 space-y-3">
          <h3 className="text-base font-bold text-emerald-300 flex items-center gap-2">
            <TrendingUp className="w-4 h-4" />
            Melhores Matchups (GM+ BR)
          </h3>
          {bestMatchups?.length ? (
            <div className="space-y-2">
              {bestMatchups.map(m => (
                <div key={m.championId} className="flex items-center justify-between bg-slate-950/60 border border-emerald-500/20 rounded-xl px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <ChampionIcon championId={m.championId} dd={dd} size="sm" />
                    <span className="text-sm font-semibold text-white">{m.name}</span>
                  </div>
                  <div className="text-xs text-right">
                    <span className="font-bold text-emerald-300">{(m.winRate * 100).toFixed(1)}%</span>
                    <span className="text-slate-400 ml-2">({m.games}j)</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Sem partidas registradas ainda.</p>
          )}
        </div>

        <div className="void-card rounded-2xl p-5 space-y-3">
          <h3 className="text-base font-bold text-rose-300 flex items-center gap-2">
            <TrendingDown className="w-4 h-4" />
            Piores Matchups (GM+ BR)
          </h3>
          {worstMatchups?.length ? (
            <div className="space-y-2">
              {worstMatchups.map(m => (
                <div key={m.championId} className="flex items-center justify-between bg-slate-950/60 border border-rose-500/20 rounded-xl px-3.5 py-2.5">
                  <div className="flex items-center gap-2.5">
                    <ChampionIcon championId={m.championId} dd={dd} size="sm" />
                    <span className="text-sm font-semibold text-white">{m.name}</span>
                  </div>
                  <div className="text-xs text-right">
                    <span className="font-bold text-rose-300">{(m.winRate * 100).toFixed(1)}%</span>
                    <span className="text-slate-400 ml-2">({m.games}j)</span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Sem partidas registradas ainda.</p>
          )}
        </div>
      </div>

      {/* Patch Snapshots & Top Players */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="void-card rounded-2xl p-5 space-y-3">
          <h3 className="text-base font-bold text-white flex items-center gap-2">
            <History className="w-4 h-4 text-violet-400" />
            Histórico entre Patches (Dados Coletados)
          </h3>
          {patchSnapshots?.length ? (
            <div className="space-y-2">
              {patchSnapshots.map(s => (
                <div key={s.patch} className="flex items-center justify-between bg-slate-950/60 border border-violet-500/15 rounded-xl px-3.5 py-2.5 text-xs">
                  <span className="font-bold text-violet-200">Patch {s.patch}</span>
                  <span className="text-slate-300">{s.total_matches} partidas</span>
                  <span className="font-bold text-emerald-300">{(s.win_rate * 100).toFixed(1)}% WR</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-400">Nenhum snapshot de patch armazenado ainda.</p>
          )}
        </div>

        <div className="void-card rounded-2xl p-5 space-y-3">
          <h3 className="text-base font-bold text-white">Jogadores com Melhor Desempenho</h3>
          <div className="space-y-2">
            {topPerformingPlayers?.map(p => (
              <div key={p.puu_id} className="flex items-center justify-between bg-slate-950/60 border border-violet-500/15 rounded-xl px-3.5 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-white">{p.riot_id_name}#{p.riot_id_tag_line}</span>
                  <TierBadge tier={p.tier} lp={p.lp} />
                </div>
                <span className="font-bold text-emerald-300">{(p.win_rate * 100).toFixed(1)}% ({p.games}j)</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Sync Logs */}
      <div className="void-card rounded-2xl p-5 space-y-3">
        <h3 className="text-sm font-bold text-violet-200">Histórico de Atualizações Automáticas</h3>
        <div className="space-y-1.5 text-xs">
          {syncLogs?.map(log => (
            <div key={log.id} className="flex flex-wrap items-center justify-between gap-2 bg-slate-950/50 rounded-lg px-3 py-2 border border-violet-500/10">
              <span className={log.status === 'success' ? 'text-emerald-300 font-semibold' : 'text-amber-300'}>
                [{log.status.toUpperCase()}] {log.message}
              </span>
              <span className="text-slate-400">
                {new Date(log.started_at).toLocaleString('pt-BR')}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
