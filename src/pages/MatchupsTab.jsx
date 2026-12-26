import React, { useEffect, useState } from 'react';
import { AlertTriangle, Search, Shield, Swords } from 'lucide-react';
import { BuildCard } from '../components/BuildCard.jsx';
import { ChampionIcon, ItemIcon, RuneIcon, SourceBadge, SpellIcon, TierBadge } from '../components/GameAssets.jsx';

export function MatchupsTab({ dd, initialChampionId }) {
  const [matchups, setMatchups] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(initialChampionId || null);
  const [detail, setDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  useEffect(() => {
    fetch('/api/matchups')
      .then(r => r.json())
      .then(data => {
        const list = data.matchups || [];
        setMatchups(list);
        if (!selectedId && list.length > 0) {
          setSelectedId(list[0].championId);
        }
      });
  }, []);

  useEffect(() => {
    if (initialChampionId) setSelectedId(initialChampionId);
  }, [initialChampionId]);

  useEffect(() => {
    if (!selectedId) return;
    setLoadingDetail(true);
    fetch(`/api/matchups/${selectedId}`)
      .then(r => r.json())
      .then(data => setDetail(data))
      .finally(() => setLoadingDetail(false));
  }, [selectedId]);

  const filtered = matchups.filter(m =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Sidebar Champion Picker (Courtesy-style quick lookup) */}
      <div className="lg:col-span-4 void-card rounded-2xl p-4 space-y-4 h-fit lg:sticky lg:top-20">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Swords className="w-4 h-4 text-violet-400" />
            Matchups do Mid
          </h2>
          <span className="text-xs text-slate-400">{filtered.length} campeões</span>
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar campeão adversário..."
            className="w-full bg-slate-950/80 border border-violet-500/25 rounded-xl pl-9 pr-3 py-2 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-violet-400"
          />
        </div>

        <div className="max-h-[540px] overflow-y-auto space-y-1.5 pr-1">
          {filtered.map(m => {
            const active = m.championId === selectedId;
            return (
              <button
                key={m.championId}
                onClick={() => setSelectedId(m.championId)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-left transition cursor-pointer ${
                  active
                    ? 'bg-violet-600/25 border-violet-400/60'
                    : 'bg-slate-950/50 border-violet-500/10 hover:border-violet-500/35'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <ChampionIcon championId={m.championId} dd={dd} size="sm" />
                  <div>
                    <p className="text-sm font-semibold text-white">{m.name}</p>
                    <p className="text-[11px] text-slate-400">
                      {m.games > 0 ? `${m.games}j no GM+ BR` : 'Sem amostra GM+ BR'}
                    </p>
                  </div>
                </div>
                {m.games > 0 ? (
                  <span className={`text-xs font-bold ${m.winRate >= 0.5 ? 'text-emerald-300' : 'text-rose-300'}`}>
                    {(m.winRate * 100).toFixed(0)}%
                  </span>
                ) : (
                  <span className="text-[10px] text-slate-500 px-2 py-0.5 rounded bg-slate-900">0j</span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Matchup Detail Panel */}
      <div className="lg:col-span-8 space-y-5">
        {loadingDetail || !detail ? (
          <div className="void-card rounded-2xl p-8 text-center text-slate-400">
            Carregando dados da matchup...
          </div>
        ) : (
          <>
            <div className="void-card rounded-2xl p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <ChampionIcon championId={detail.champion.id} dd={dd} size="lg" />
                  <div>
                    <h2 className="text-2xl font-extrabold text-white">
                      Kassadin vs {detail.champion.name}
                    </h2>
                    <p className="text-xs text-violet-300">{detail.strategy?.difficulty}</p>
                  </div>
                </div>

                {detail.hasSpecificData ? (
                  <div className="flex items-center gap-3 bg-slate-950/70 px-4 py-2.5 rounded-xl border border-violet-500/25">
                    <div className="text-right">
                      <p className="text-xs text-slate-400">Win Rate Específico</p>
                      <p className={`text-xl font-extrabold ${detail.winRate >= 0.5 ? 'text-emerald-300' : 'text-rose-300'}`}>
                        {(detail.winRate * 100).toFixed(1)}%
                      </p>
                    </div>
                    <div className="h-8 w-px bg-violet-500/20" />
                    <div>
                      <p className="text-xs text-slate-400">Partidas</p>
                      <p className="text-lg font-bold text-white">
                        {detail.wins}V - {detail.losses}D
                      </p>
                    </div>
                  </div>
                ) : (
                  <span className="px-3 py-1.5 rounded-xl bg-amber-500/15 border border-amber-400/35 text-amber-200 text-xs font-semibold">
                    Amostra Insuficiente (0 partidas GM+ BR)
                  </span>
                )}
              </div>

              <SourceBadge patch={detail.patch} games={detail.games} />

              {detail.sampleWarning && (
                <div className="flex items-start gap-2.5 bg-amber-500/10 border border-amber-400/30 rounded-xl p-3.5 text-xs text-amber-200">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-amber-300" />
                  <span>{detail.sampleWarning}</span>
                </div>
              )}

              {/* Strategy */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-950/60 border border-violet-500/15 rounded-xl p-4 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-violet-300 flex items-center gap-1.5">
                    <Shield className="w-3.5 h-3.5" />
                    Plano na Fase de Rotas
                  </p>
                  <p className="text-sm text-slate-200 leading-relaxed">{detail.strategy?.lanePlan}</p>
                </div>
                <div className="bg-slate-950/60 border border-violet-500/15 rounded-xl p-4 space-y-1.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-violet-300">
                    Condição de Vitória
                  </p>
                  <p className="text-sm text-slate-200 leading-relaxed">{detail.strategy?.winCondition}</p>
                </div>
              </div>
            </div>

            {detail.hasSpecificData ? (
              <div className="space-y-5">
                <div className="void-card rounded-2xl p-5 space-y-4">
                  <h3 className="text-base font-bold text-white">
                    Itens, Runas e Feitiços desta Matchup (GM+ BR)
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-950/60 rounded-xl p-4 border border-violet-500/15 space-y-2.5">
                      <p className="text-xs font-semibold uppercase text-violet-300/80">Runas mais usadas</p>
                      {detail.topRunePage?.runes?.primary_rune_list ? (
                        <div className="flex flex-wrap items-center gap-2">
                          {detail.topRunePage.runes.primary_rune_list.map((rId, i) => (
                            <RuneIcon key={i} runeId={rId} dd={dd} isKeystone={i === 0} />
                          ))}
                          <span className="text-slate-600">+</span>
                          {(detail.topRunePage.runes.sub_rune_list || []).map((rId, i) => (
                            <RuneIcon key={i} runeId={rId} dd={dd} />
                          ))}
                          {detail.topRunePage.runes.stat_shards?.length > 0 && (
                            <>
                              <span className="text-slate-600">|</span>
                              <div className="flex items-center gap-1">
                                {detail.topRunePage.runes.stat_shards.map((sId, i) => (
                                  <RuneIcon key={i} runeId={sId} dd={dd} size="sm" />
                                ))}
                              </div>
                            </>
                          )}
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">Runas não registradas</span>
                      )}
                    </div>

                    <div className="bg-slate-950/60 rounded-xl p-4 border border-violet-500/15 space-y-2.5">
                      <p className="text-xs font-semibold uppercase text-violet-300/80">Feitiços</p>
                      {detail.topSpells?.spell ? (
                        <div className="flex items-center gap-3">
                          {detail.topSpells.spell.map((spId, i) => (
                            <SpellIcon key={i} spellId={spId} dd={dd} />
                          ))}
                          <span className="text-xs text-slate-300">
                            {(detail.topSpells.winRate * 100).toFixed(0)}% WR ({detail.topSpells.games}j)
                          </span>
                        </div>
                      ) : (
                        <span className="text-xs text-slate-500">Sem dados</span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase text-violet-300/80">Itens mais utilizados</p>
                    <div className="flex flex-wrap gap-2.5">
                      {detail.topItems?.map((it, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-2 bg-slate-950/70 border border-violet-500/20 rounded-xl px-2.5 py-1.5"
                        >
                          <ItemIcon itemId={it.itemId} dd={dd} size="sm" />
                          <div className="text-[11px]">
                            <p className="text-white font-semibold">{it.games}j</p>
                            <p className="text-emerald-300">{(it.winRate * 100).toFixed(0)}%</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {detail.players?.length > 0 && (
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-xs text-slate-400">Jogadores GM+ nesta matchup:</span>
                      {detail.players.map((p, idx) => (
                        <div key={idx} className="inline-flex items-center gap-1.5 bg-violet-950/40 border border-violet-500/25 px-2.5 py-1 rounded-lg text-xs">
                          <span className="text-white font-medium">{p.name}</span>
                          <TierBadge tier={p.tier} />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              detail.generalReferenceBuild && (
                <BuildCard
                  build={detail.generalReferenceBuild}
                  dd={dd}
                  title="Referência Geral GM+ BR (NÃO específica desta matchup)"
                />
              )
            )}
          </>
        )}
      </div>
    </div>
  );
}
