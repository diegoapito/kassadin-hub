import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Users } from 'lucide-react';
import { ChampionIcon, ItemIcon, RuneIcon, SpellIcon, TierBadge } from '../components/GameAssets.jsx';

export function PlayersTab({ players = [], dd }) {
  const [expandedPuuId, setExpandedPuuId] = useState(players[0]?.puu_id || null);

  return (
    <div className="space-y-5">
      <div className="void-card rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Users className="w-5 h-5 text-violet-400" />
            Jogadores Master+ de Kassadin (por PDL)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Jogadores em Desafiante, Grão-Mestre e Mestre (BR1 + Global), ordenados pelos maiores PDLs.
          </p>
        </div>
        <span className="text-xs font-semibold px-3 py-1.5 rounded-xl bg-violet-950/70 border border-violet-500/30 text-violet-200">
          {players.length} jogadores ativos (Master+)
        </span>
      </div>

      <div className="space-y-4">
        {players.map(p => {
          const isOpen = expandedPuuId === p.puu_id;
          return (
            <div key={p.puu_id} className="void-card rounded-2xl overflow-hidden">
              <button
                onClick={() => setExpandedPuuId(isOpen ? null : p.puu_id)}
                className="w-full p-5 flex flex-col md:flex-row md:items-center justify-between gap-4 text-left hover:bg-violet-950/20 transition cursor-pointer"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="text-lg font-bold text-white">{p.displayName}</span>
                    <span className="px-2 py-0.5 rounded bg-slate-900 text-[11px] font-semibold text-violet-200 border border-violet-500/30">
                      {p.platform_id || 'BR1'}
                    </span>
                    <TierBadge tier={p.tier} lp={p.lp} />
                  </div>
                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300">
                    <span><strong>{p.games}</strong> partidas</span>
                    <span className={p.win_rate >= 0.5 ? 'text-emerald-300 font-semibold' : 'text-rose-300 font-semibold'}>
                      {(p.win_rate * 100).toFixed(1)}% WR
                    </span>
                    <span>KDA <strong>{p.kda.toFixed(2)}</strong></span>
                    <span>Pick Rate <strong>{(p.play_rate * 100).toFixed(1)}%</strong></span>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-1.5">
                    {p.rune && <RuneIcon runeId={p.rune} dd={dd} isKeystone />}
                    {p.item && <ItemIcon itemId={p.item} dd={dd} size="sm" />}
                    {p.item2 && <ItemIcon itemId={p.item2} dd={dd} size="sm" />}
                    {p.item3 && <ItemIcon itemId={p.item3} dd={dd} size="sm" />}
                    {p.boots && <ItemIcon itemId={p.boots} dd={dd} size="sm" />}
                  </div>
                  {isOpen ? <ChevronUp className="w-5 h-5 text-violet-300" /> : <ChevronDown className="w-5 h-5 text-slate-400" />}
                </div>
              </button>

              {isOpen && (
                <div className="border-t border-violet-500/20 p-5 bg-slate-950/50 space-y-5">
                  {/* Individual Builds */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-violet-200">Builds Individuais ({p.builds?.length || 0})</h3>
                    {p.builds?.length ? (
                      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                        {p.builds.map((b, idx) => (
                          <div key={idx} className="bg-slate-900/75 border border-violet-500/20 rounded-xl p-4 space-y-3">
                            <div className="flex items-center justify-between text-xs">
                              <span className="font-bold text-white">
                                {dd?.itemsById?.[b.coreItemId]?.name || 'Build'} · Patch {b.patch}
                              </span>
                              <span className="text-emerald-300 font-semibold">
                                {(b.winRate * 100).toFixed(1)}% ({b.games}j)
                              </span>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {b.runes?.rune_main?.slice(1).map((rId, i) => (
                                <RuneIcon key={i} runeId={rId} dd={dd} isKeystone={i === 0} size="sm" />
                              ))}
                              <span className="text-slate-600">|</span>
                              {b.spells?.[0]?.spell?.map((spId, i) => (
                                <SpellIcon key={i} spellId={spId} dd={dd} size="sm" />
                              ))}
                            </div>
                            {b.core3?.[0]?.items && (
                              <div className="flex flex-wrap items-center gap-1.5">
                                {b.core3[0].items.map((it, i) => (
                                  <ItemIcon key={i} itemId={it} dd={dd} size="sm" />
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">Nenhuma build detalhada disponível.</p>
                    )}
                  </div>

                  {/* Recent SoloQ Matches */}
                  <div className="space-y-3">
                    <h3 className="text-sm font-bold text-violet-200">Partidas Recentes no Mid (Solo/Duo)</h3>
                    {p.recentMatches?.length ? (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                        {p.recentMatches.map(m => (
                          <div
                            key={m.match_id}
                            className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 border text-xs ${
                              m.isWin
                                ? 'bg-emerald-950/25 border-emerald-500/25'
                                : 'bg-rose-950/25 border-rose-500/25'
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              {m.enemy_mid_champion_id && (
                                <ChampionIcon championId={m.enemy_mid_champion_id} dd={dd} size="sm" />
                              )}
                              <div>
                                <p className="font-semibold text-white">
                                  {m.isWin ? 'Vitória' : 'Derrota'} · vs {dd?.championsById?.[m.enemy_mid_champion_id]?.name || 'Mid'}
                                </p>
                                <p className="text-[11px] text-slate-400">
                                  Patch {m.game_version} · {m.stats?.final?.kills ?? 0}/{m.stats?.final?.deaths ?? 0}/{m.stats?.final?.assists ?? 0}
                                </p>
                              </div>
                            </div>
                            <div className="flex items-center gap-1">
                              {['item_0', 'item_1', 'item_2', 'item_3', 'item_4', 'item_5'].map(slot => {
                                const id = m.finalItems?.[slot] || m.finalItems?.[slot.replace('_', '')];
                                return id ? <ItemIcon key={slot} itemId={id} dd={dd} size="sm" /> : null;
                              })}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-xs text-slate-400">Sem partidas Solo/Duo em cache ainda.</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
