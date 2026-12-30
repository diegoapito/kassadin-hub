import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ChevronRight, Crown, ExternalLink, Search, Shield, Swords, User } from 'lucide-react';
import { BuildCard } from '../components/BuildCard.jsx';
import { ChampionIcon, ItemIcon, RuneIcon, SourceBadge, SpellIcon, TierBadge } from '../components/GameAssets.jsx';

const TIER_PRIORITY = [
  'Permaban',
  'Muito Difícil',
  'Difícil',
  'Skill',
  'Chata',
  'Moderada',
  'Favorável',
  'Fácil',
  'Muito Fácil',
];

function getTierOrder(tierStr = '') {
  const idx = TIER_PRIORITY.findIndex(t => tierStr.toLowerCase().includes(t.toLowerCase()));
  return idx === -1 ? 99 : idx;
}

export function MatchupsTab({ dd, initialChampionId, syncVersion = 0 }) {
  const [matchups, setMatchups] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedId, setSelectedId] = useState(initialChampionId || null);
  const [detail, setDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [matchupView, setMatchupView] = useState('summary'); // 'summary' | 'player'
  const [selectedMatchIdx, setSelectedMatchIdx] = useState(0);
  const [listFilter, setListFilter] = useState('all'); // 'all' | 'video'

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
  }, [syncVersion]);

  useEffect(() => {
    if (initialChampionId) setSelectedId(initialChampionId);
  }, [initialChampionId]);

  useEffect(() => {
    if (!selectedId) return;
    setLoadingDetail(true);
    setMatchupView('summary');
    setSelectedMatchIdx(0);
    fetch(`/api/matchups/${selectedId}`)
      .then(r => r.json())
      .then(data => setDetail(data))
      .finally(() => setLoadingDetail(false));
  }, [selectedId, syncVersion]);

  const videoCount = useMemo(() => matchups.filter(m => m.hasVideoGuide).length, [matchups]);

  const filtered = useMemo(() => {
    const base = matchups.filter(m => {
      const matchesSearch = m.name.toLowerCase().includes(search.toLowerCase());
      if (!matchesSearch) return false;
      if (listFilter === 'video') return m.hasVideoGuide;
      return true;
    });

    if (listFilter === 'video') {
      return [...base].sort(
        (a, b) => getTierOrder(a.videoTier || '') - getTierOrder(b.videoTier || '') || a.name.localeCompare(b.name)
      );
    }
    return base;
  }, [matchups, search, listFilter]);

  const handleSwitchFilter = (nextFilter) => {
    setListFilter(nextFilter);
    if (nextFilter === 'video') {
      const firstVideo = matchups
        .filter(m => m.hasVideoGuide)
        .sort((a, b) => getTierOrder(a.videoTier || '') - getTierOrder(b.videoTier || '') || a.name.localeCompare(b.name))[0];
      if (firstVideo) setSelectedId(firstVideo.championId);
    } else if (matchups[0]) {
      setSelectedId(matchups[0].championId);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Sidebar Champion Picker */}
      <div className="lg:col-span-4 void-card rounded-2xl p-4 space-y-4 h-fit lg:sticky lg:top-20">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-white flex items-center gap-2">
            <Swords className="w-4 h-4 text-violet-400" />
            {listFilter === 'video' ? 'Guia do Vídeo (Anec)' : 'Matchups do Mid'}
          </h2>
          <span className="text-xs text-slate-400">{filtered.length} campeões</span>
        </div>

        <div className="grid grid-cols-2 gap-1.5 bg-slate-950/80 p-1 rounded-xl border border-violet-500/20">
          <button
            onClick={() => handleSwitchFilter('all')}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              listFilter === 'all' ? 'bg-violet-600 text-white' : 'text-slate-300 hover:text-white'
            }`}
          >
            Todos ({matchups.length})
          </button>
          <button
            onClick={() => handleSwitchFilter('video')}
            className={`inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
              listFilter === 'video'
                ? 'bg-amber-500/25 border border-amber-400/50 text-amber-200'
                : 'text-slate-300 hover:text-white'
            }`}
          >
            <Crown className="w-3 h-3 text-amber-300" />
            Guia Vídeo ({videoCount})
          </button>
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
          {listFilter === 'video' ? (
            [...new Set(filtered.map(m => m.videoTierGroup).filter(Boolean))]
              .sort((a, b) => a.localeCompare(b))
              .map(groupName => (
                <div key={groupName} className="space-y-1.5 pb-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300/90 px-1 pt-1.5 sticky top-0 bg-[#0f0b1d]/95 py-1">
                    {groupName}
                  </p>
                  {filtered
                    .filter(m => m.videoTierGroup === groupName)
                    .map(m => {
                      const active = m.championId === selectedId;
                      return (
                        <button
                          key={m.championId}
                          onClick={() => setSelectedId(m.championId)}
                          className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-left transition cursor-pointer ${
                            active
                              ? 'bg-amber-500/15 border-amber-400/60'
                              : 'bg-slate-950/50 border-violet-500/10 hover:border-violet-500/35'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <ChampionIcon championId={m.championId} dd={dd} size="sm" />
                            <div className="min-w-0">
                              <p className="text-sm font-semibold text-white truncate">{m.name}</p>
                              <p className="text-[11px] text-amber-200/80 truncate">{m.videoTier}</p>
                            </div>
                          </div>
                          {m.games > 0 && (
                            <span className={`text-xs font-bold shrink-0 ${m.winRate >= 0.5 ? 'text-emerald-300' : 'text-rose-300'}`}>
                              {(m.winRate * 100).toFixed(0)}%
                            </span>
                          )}
                        </button>
                      );
                    })}
                </div>
              ))
          ) : (
            filtered.map(m => {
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
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ChampionIcon championId={m.championId} dd={dd} size="sm" />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold text-white truncate">{m.name}</p>
                        {m.hasVideoGuide && (
                          <Crown className="w-3 h-3 text-amber-300 shrink-0" title="Explicação do vídeo disponível" />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">
                        {m.games > 0 ? `${m.games}j no Master+` : 'Sem amostra Master+'}
                      </p>
                    </div>
                  </div>
                  {m.games > 0 ? (
                    <span className={`text-xs font-bold shrink-0 ${m.winRate >= 0.5 ? 'text-emerald-300' : 'text-rose-300'}`}>
                      {(m.winRate * 100).toFixed(0)}%
                    </span>
                  ) : (
                    <span className="text-[10px] text-slate-500 px-2 py-0.5 rounded bg-slate-900 shrink-0">0j</span>
                  )}
                </button>
              );
            })
          )}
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
                    <p className="text-xs text-violet-300">
                      {detail.challengerGuide?.tier || detail.strategy?.difficulty}
                    </p>
                  </div>
                </div>

                {detail.hasSpecificData ? (
                  <div className="flex items-center gap-3 bg-slate-950/70 px-4 py-2.5 rounded-xl border border-violet-500/25">
                    <div className="text-right">
                      <p className="text-xs text-slate-400">Win Rate Master+</p>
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
                    Sem partidas Master+ registradas (0j)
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

              {/* Dedicated Video Guide Section */}
              {detail.challengerGuide ? (
                <div className="bg-amber-950/20 border border-amber-400/35 rounded-xl p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Crown className="w-4 h-4 text-amber-300" />
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-200">
                        Explicação do Vídeo — {detail.guideMeta?.author || 'Anec'} (Kouyx)
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/20 border border-amber-400/40 text-amber-200">
                        {detail.challengerGuide.tier}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-slate-950/80 border border-violet-500/25 text-emerald-300">
                        {detail.challengerGuide.setup}
                      </span>
                      {detail.guideMeta?.videoUrl && (
                        <a
                          href={detail.guideMeta.videoUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-900 text-violet-200 hover:text-white border border-violet-500/30"
                        >
                          Vídeo <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                    <div className="bg-slate-950/75 border border-violet-500/20 rounded-xl p-3.5 space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200/90 flex items-center gap-1.5">
                        <Shield className="w-3.5 h-3.5" />
                        Como Jogar a Lane
                      </p>
                      <p className="text-xs text-slate-200 leading-relaxed">{detail.challengerGuide.lanePlan}</p>
                    </div>
                    <div className="bg-slate-950/75 border border-violet-500/20 rounded-xl p-3.5 space-y-1">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200/90">
                        Janela de Troca & Condição de Vitória
                      </p>
                      <p className="text-xs text-slate-200 leading-relaxed">{detail.challengerGuide.winCondition}</p>
                    </div>
                  </div>

                  {/* Video Build, Runes, Spells & Items */}
                  {detail.challengerGuide.build && (
                    <div className="bg-slate-950/80 border border-amber-400/25 rounded-xl p-3.5 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="text-[11px] font-bold uppercase tracking-wider text-amber-200">
                          Build, Runas & Feitiços Recomendados no Vídeo
                        </p>
                        <span className="text-[11px] text-violet-200 font-semibold">
                          Skills: {detail.challengerGuide.build.skillStart}
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-1">
                          {detail.challengerGuide.build.runePrimary.map((rId, i) => (
                            <RuneIcon key={i} runeId={rId} dd={dd} isKeystone={i === 0} size="sm" />
                          ))}
                        </div>
                        <span className="text-slate-600">+</span>
                        <div className="flex items-center gap-1">
                          {detail.challengerGuide.build.runeSecondary.map((rId, i) => (
                            <RuneIcon key={i} runeId={rId} dd={dd} size="sm" />
                          ))}
                        </div>
                        <span className="text-slate-600">|</span>
                        <div className="flex items-center gap-1">
                          {detail.challengerGuide.build.spells.map((spId, i) => (
                            <SpellIcon key={i} spellId={spId} dd={dd} size="sm" />
                          ))}
                        </div>
                        <span className="text-slate-600">|</span>
                        <div className="flex items-center gap-1.5">
                          {detail.challengerGuide.build.startItems.map((it, i) => (
                            <ItemIcon key={i} itemId={it} dd={dd} size="sm" />
                          ))}
                          <ChevronRight className="w-3 h-3 text-slate-500" />
                          <ItemIcon itemId={detail.challengerGuide.build.boots} dd={dd} size="sm" />
                          <ChevronRight className="w-3 h-3 text-slate-500" />
                          {detail.challengerGuide.build.coreItems.map((it, i) => (
                            <React.Fragment key={i}>
                              <ItemIcon itemId={it} dd={dd} size="sm" />
                              {i < detail.challengerGuide.build.coreItems.length - 1 && (
                                <ChevronRight className="w-3 h-3 text-amber-400/70" />
                              )}
                            </React.Fragment>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              ) : (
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
              )}
            </div>

            {listFilter !== 'video' && (detail.hasSpecificData ? (
              <div className="space-y-5">
                <div className="void-card rounded-2xl p-5 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-violet-500/20 pb-3">
                    <h3 className="text-base font-bold text-white">
                      Builds, Runas e Feitiços desta Matchup (Master+)
                    </h3>
                    <div className="inline-flex items-center gap-1 bg-slate-950/80 p-1 rounded-xl border border-violet-500/25">
                      <button
                        onClick={() => setMatchupView('summary')}
                        className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          matchupView === 'summary'
                            ? 'bg-violet-600 text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        Resumo Geral
                      </button>
                      <button
                        onClick={() => setMatchupView('player')}
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer ${
                          matchupView === 'player'
                            ? 'bg-violet-600 text-white'
                            : 'text-slate-300 hover:text-white'
                        }`}
                      >
                        <User className="w-3.5 h-3.5" />
                        Por Jogador ({detail.recentMatches?.length || 0})
                      </button>
                    </div>
                  </div>

                  {matchupView === 'summary' ? (
                    <>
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
                    </>
                  ) : (
                    <div className="space-y-4">
                      <div className="space-y-2">
                        <p className="text-xs font-semibold uppercase text-violet-300/80">
                          Escolha a partida de um jogador contra {detail.champion.name}:
                        </p>
                        <div className="flex flex-wrap gap-2 max-h-40 overflow-y-auto pr-1">
                          {detail.recentMatches?.map((rm, idx) => {
                            const active = idx === selectedMatchIdx;
                            return (
                              <button
                                key={rm.matchId}
                                onClick={() => setSelectedMatchIdx(idx)}
                                className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs transition cursor-pointer ${
                                  active
                                    ? 'bg-violet-600/30 border-violet-400 text-white'
                                    : 'bg-slate-950/70 border-violet-500/20 text-slate-300 hover:border-violet-400/50'
                                }`}
                              >
                                <span className={`w-2 h-2 rounded-full ${rm.isWin ? 'bg-emerald-400' : 'bg-rose-400'}`} />
                                <span className="font-semibold">{rm.playerName}</span>
                                <span className="px-1.5 py-0.5 rounded bg-slate-900 text-[10px] text-violet-200">
                                  {rm.platformId}
                                </span>
                                <span className="text-slate-400">
                                  {rm.stats?.final?.kills ?? 0}/{rm.stats?.final?.deaths ?? 0}/{rm.stats?.final?.assists ?? 0}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      {detail.recentMatches?.[selectedMatchIdx] && (() => {
                        const rm = detail.recentMatches[selectedMatchIdx];
                        const spellIds = [rm.spells?.spell_1, rm.spells?.spell_2].filter(Boolean);
                        const finalIds = ['item_0', 'item_1', 'item_2', 'item_3', 'item_4', 'item_5']
                          .map(slot => rm.finalItems?.[slot] || rm.finalItems?.[slot.replace('_', '')])
                          .filter(id => Number(id) > 0);

                        return (
                          <div className="bg-slate-950/70 border border-violet-500/25 rounded-2xl p-4 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-violet-500/15 pb-3">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className="text-sm font-bold text-white">{rm.playerName}</span>
                                <TierBadge tier={rm.tier} lp={rm.lp} />
                                <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                                  rm.isWin ? 'bg-emerald-500/20 text-emerald-300' : 'bg-rose-500/20 text-rose-300'
                                }`}>
                                  {rm.isWin ? 'Vitória' : 'Derrota'}
                                </span>
                              </div>
                              <div className="text-xs text-slate-300">
                                Patch {rm.patch} · KDA <strong>{rm.stats?.final?.kills ?? 0}/{rm.stats?.final?.deaths ?? 0}/{rm.stats?.final?.assists ?? 0}</strong> · {rm.stats?.final?.cs ?? 0} CS
                              </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="space-y-2">
                                <p className="text-xs font-semibold uppercase text-violet-300/80">Runas usadas na partida</p>
                                <div className="flex flex-wrap items-center gap-2">
                                  {rm.runes?.primary_rune_list?.map((rId, i) => (
                                    <RuneIcon key={i} runeId={rId} dd={dd} isKeystone={i === 0} />
                                  ))}
                                  <span className="text-slate-600">+</span>
                                  {rm.runes?.sub_rune_list?.map((rId, i) => (
                                    <RuneIcon key={i} runeId={rId} dd={dd} />
                                  ))}
                                  {rm.runes?.stat_shards?.length > 0 && (
                                    <>
                                      <span className="text-slate-600">|</span>
                                      {rm.runes.stat_shards.map((sId, i) => (
                                        <RuneIcon key={i} runeId={sId} dd={dd} size="sm" />
                                      ))}
                                    </>
                                  )}
                                </div>
                              </div>

                              <div className="space-y-2">
                                <p className="text-xs font-semibold uppercase text-violet-300/80">Feitiços & Itens Finais</p>
                                <div className="flex flex-wrap items-center gap-2">
                                  {spellIds.map((spId, i) => (
                                    <SpellIcon key={i} spellId={spId} dd={dd} size="sm" />
                                  ))}
                                  <span className="text-slate-600">|</span>
                                  {finalIds.map((itId, i) => (
                                    <ItemIcon key={i} itemId={itId} dd={dd} size="md" />
                                  ))}
                                </div>
                              </div>
                            </div>

                            {rm.itemSeq?.length > 0 && (
                              <div className="space-y-2">
                                <p className="text-xs font-semibold uppercase text-violet-300/80">
                                  Ordem de Compra na Partida
                                </p>
                                <div className="flex flex-wrap items-center gap-1.5">
                                  {rm.itemSeq.slice(0, 14).map((ev, i) => (
                                    <React.Fragment key={i}>
                                      <div className="flex flex-col items-center">
                                        <ItemIcon itemId={ev.itemId} dd={dd} size="sm" />
                                        <span className="text-[10px] text-slate-400">{ev.minute}m</span>
                                      </div>
                                      {i < Math.min(rm.itemSeq.length, 14) - 1 && (
                                        <ChevronRight className="w-3 h-3 text-slate-600" />
                                      )}
                                    </React.Fragment>
                                  ))}
                                </div>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  )}
                </div>
              </div>
            ) : (
              detail.generalReferenceBuild && (
                <BuildCard
                  build={detail.generalReferenceBuild}
                  dd={dd}
                  title="Referência Geral Master+ (NÃO específica desta matchup)"
                />
              )
            ))}
          </>
        )}
      </div>
    </div>
  );
}
