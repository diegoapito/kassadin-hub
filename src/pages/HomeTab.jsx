import React, { useEffect, useState } from 'react';
import { Activity, AlertTriangle, Crown, Flame, ShieldCheck, Swords, Trophy, Zap } from 'lucide-react';
import { BuildCard } from '../components/BuildCard.jsx';
import { ChampionIcon, SourceBadge, TierBadge } from '../components/GameAssets.jsx';

export function HomeTab({ overview, dd, onSelectMatchup, onNavigate }) {
  const [guide, setGuide] = useState(null);

  useEffect(() => {
    fetch('/api/guide')
      .then(r => r.json())
      .then(setGuide)
      .catch(() => {});
  }, []);

  if (!overview) {
    return (
      <div className="void-card rounded-2xl p-8 text-center text-slate-400">
        Carregando painel do Vazio...
      </div>
    );
  }

  const { meta, summary, topBuild, topPlayers, topMatchups } = overview;
  const kassSplash = dd?.championsById?.[38]?.splash;

  return (
    <div className="space-y-6">
      {/* Hero Banner */}
      <div className="void-card rounded-3xl overflow-hidden relative">
        {kassSplash && (
          <div
            className="absolute inset-0 opacity-25 bg-cover bg-center"
            style={{ backgroundImage: `url(${kassSplash})` }}
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-r from-[#08060f] via-[#0d0919]/90 to-transparent" />
        <div className="relative p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-violet-500/20 border border-violet-400/35 text-violet-200 text-xs font-semibold">
              <Crown className="w-3.5 h-3.5 text-amber-300" />
              Mestre, Grão-Mestre & Desafiante — Prioridade por PDL
            </div>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-white">
              Kassadin Hub <span className="text-violet-400">Master+</span>
            </h1>
            <p className="text-sm md:text-base text-slate-300 leading-relaxed">
              Central competitiva inspirada no Courtesy, alimentada diretamente pelos dados reais do DeepLOL.
              Sem builds genéricas, sem Mestre/Diamante e sem estatísticas inventadas.
            </p>
            <SourceBadge
              patch={meta.patch}
              games={meta.totalMatchesAnalyzed}
              source="DeepLOL BR"
              elo="GM+ (Challenger & Grandmaster)"
              region="BR1"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 shrink-0">
            <div className="bg-slate-950/80 border border-violet-500/25 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400">Win Rate GM+ BR</p>
              <p className="text-2xl font-extrabold text-violet-300 mt-1">
                {(summary.overallWinRate * 100).toFixed(1)}%
              </p>
            </div>
            <div className="bg-slate-950/80 border border-violet-500/25 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400">Jogadores Master+</p>
              <p className="text-2xl font-extrabold text-white mt-1">{meta.gmPlayersCount}</p>
              <p className="text-[11px] text-amber-300/90">
                {summary.challengerCount} CH · {summary.grandmasterCount} GM · {summary.masterCount || 0} M
              </p>
            </div>
            <div className="bg-slate-950/80 border border-violet-500/25 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400">Partidas SoloQ</p>
              <p className="text-2xl font-extrabold text-white mt-1">{meta.totalMatchesAnalyzed}</p>
            </div>
            <div className="bg-slate-950/80 border border-violet-500/25 rounded-2xl p-4 text-center">
              <p className="text-xs text-slate-400">Patch Atual</p>
              <p className="text-2xl font-extrabold text-indigo-300 mt-1">{meta.patch}</p>
            </div>
          </div>
        </div>
      </div>

      {summary.sampleWarning && (
        <div className="flex items-start gap-3 bg-amber-500/10 border border-amber-400/30 rounded-2xl p-4 text-xs text-amber-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
          <span>{summary.sampleWarning}</span>
        </div>
      )}

      {/* Top Build */}
      {topBuild && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-violet-400" />
              Build Principal GM+ BR
            </h2>
            <button
              onClick={() => onNavigate('builds')}
              className="text-xs font-semibold text-violet-300 hover:text-violet-200 underline underline-offset-4 cursor-pointer"
            >
              Ver todas as builds GM+
            </button>
          </div>
          <BuildCard build={topBuild} dd={dd} />
        </div>
      )}

      {/* 3 Pillars & Q Interrupts from Challenger Guide */}
      {guide?.fundamentals && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="void-card rounded-2xl p-5 space-y-3.5">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-300" />
              Os 3 Pilares & Sobrevivência (Guia Anec)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {guide.fundamentals.pillars.map((p, i) => (
                <div key={i} className="bg-slate-950/65 border border-violet-500/20 rounded-xl p-3 space-y-1">
                  <p className="text-xs font-bold text-violet-200">{p.title}</p>
                  <p className="text-[11px] text-slate-300 leading-relaxed">{p.desc}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="void-card rounded-2xl p-5 space-y-3.5">
            <h2 className="text-base font-bold text-white flex items-center gap-2">
              <Zap className="w-5 h-5 text-violet-400" />
              Canalizações que o Q Interrompe
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {guide.qInterrupts?.map((q, i) => (
                <div
                  key={i}
                  className="flex items-center gap-2.5 bg-slate-950/65 border border-violet-500/20 rounded-xl px-3 py-2"
                  title={q.note}
                >
                  {q.championId ? (
                    <ChampionIcon championId={q.championId} dd={dd} size="sm" />
                  ) : (
                    <div className="w-8 h-8 rounded-xl bg-violet-950/80 border border-violet-400/30 flex items-center justify-center text-[10px] font-bold text-violet-200">
                      TP
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{q.championName}</p>
                    <p className="text-[11px] text-amber-200/90 truncate">{q.skill}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Two columns: Top Players & Quick Matchups */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="void-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Trophy className="w-5 h-5 text-amber-400" />
              Melhores Jogadores GM+ BR
            </h2>
            <button
              onClick={() => onNavigate('players')}
              className="text-xs font-semibold text-violet-300 hover:text-violet-200 cursor-pointer"
            >
              Ver todos →
            </button>
          </div>
          <div className="space-y-2.5">
            {topPlayers?.map(p => (
              <div
                key={p.puu_id}
                className="flex items-center justify-between bg-slate-950/60 border border-violet-500/15 rounded-xl px-3.5 py-2.5"
              >
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-semibold text-sm text-white">
                      {p.riot_id_name}#{p.riot_id_tag_line}
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 text-[10px] font-semibold text-violet-200 border border-violet-500/30">
                      {p.platform_id || 'BR1'}
                    </span>
                    <TierBadge tier={p.tier} lp={p.lp} />
                  </div>
                  <p className="text-xs text-slate-400">
                    {p.games} partidas · KDA {p.kda.toFixed(2)}
                  </p>
                </div>
                <span className="text-sm font-bold text-emerald-300">
                  {(p.win_rate * 100).toFixed(1)}%
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="void-card rounded-2xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white flex items-center gap-2">
              <Swords className="w-5 h-5 text-violet-400" />
              Matchups Registradas no GM+ BR
            </h2>
            <button
              onClick={() => onNavigate('matchups')}
              className="text-xs font-semibold text-violet-300 hover:text-violet-200 cursor-pointer"
            >
              Guia completo →
            </button>
          </div>
          {topMatchups?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {topMatchups.map(m => (
                <button
                  key={m.championId}
                  onClick={() => onSelectMatchup(m.championId)}
                  className="flex items-center justify-between bg-slate-950/60 hover:bg-violet-950/40 border border-violet-500/20 rounded-xl p-2.5 text-left transition cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <ChampionIcon championId={m.championId} dd={dd} size="sm" />
                    <div>
                      <p className="text-sm font-semibold text-white">{m.name}</p>
                      <p className="text-[11px] text-slate-400">{m.games} partidas</p>
                    </div>
                  </div>
                  <span className={`text-xs font-bold ${m.winRate >= 0.5 ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {(m.winRate * 100).toFixed(0)}%
                  </span>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-xs text-slate-400 flex items-center gap-2 py-4">
              <Activity className="w-4 h-4 text-violet-400" />
              Sincronize as partidas para visualizar matchups registradas.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
