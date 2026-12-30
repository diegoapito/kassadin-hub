import React, { useEffect, useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, Crown, Layers } from 'lucide-react';
import { BuildCard } from '../components/BuildCard.jsx';
import { ItemIcon, RuneIcon, SpellIcon } from '../components/GameAssets.jsx';

export function BuildsTab({ dd, players = [], availablePatches = [], syncVersion = 0 }) {
  const [builds, setBuilds] = useState([]);
  const [guide, setGuide] = useState(null);
  const [showGuide, setShowGuide] = useState(true);
  const [sortBy, setSortBy] = useState('games');
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [selectedPatch, setSelectedPatch] = useState('all');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/guide')
      .then(r => r.json())
      .then(setGuide)
      .catch(() => {});
  }, []);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ sortBy });
    if (selectedPlayer) params.set('player', selectedPlayer);
    if (selectedPatch && selectedPatch !== 'all') params.set('patch', selectedPatch);

    fetch(`/api/builds?${params.toString()}`)
      .then(r => r.json())
      .then(data => setBuilds(data.builds || []))
      .finally(() => setLoading(false));
  }, [sortBy, selectedPlayer, selectedPatch, syncVersion]);

  return (
    <div className="space-y-6">
      {/* Anec Challenger Guide Setups */}
      {guide?.builds?.length > 0 && (
        <div className="void-card rounded-2xl p-5 space-y-4 border-amber-400/30">
          <button
            onClick={() => setShowGuide(v => !v)}
            className="w-full flex items-center justify-between text-left cursor-pointer"
          >
            <div className="flex items-center gap-2.5">
              <Crown className="w-5 h-5 text-amber-300" />
              <div>
                <h3 className="text-base font-bold text-white">
                  Guia Desafiante — {guide.meta?.author} (Kouyx)
                </h3>
                <p className="text-xs text-slate-400">
                  Setups recomendados no vídeo guia (Playstyle Agressivo vs Escala/Galio)
                </p>
              </div>
            </div>
            {showGuide ? <ChevronUp className="w-4 h-4 text-violet-300" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </button>

          {showGuide && (
            <div className="space-y-4 pt-2 border-t border-violet-500/20">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {guide.builds.map(b => (
                  <div key={b.id} className="bg-slate-950/75 border border-violet-500/25 rounded-xl p-4 space-y-3">
                    <div>
                      <h4 className="text-sm font-bold text-violet-200">{b.name}</h4>
                      <p className="text-xs text-slate-300 mt-1 leading-relaxed">{b.whenToUse}</p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2.5">
                      <div className="flex items-center gap-1">
                        {b.runePrimary.map((rId, i) => (
                          <RuneIcon key={i} runeId={rId} dd={dd} isKeystone={i === 0} size="sm" />
                        ))}
                      </div>
                      <span className="text-slate-600">+</span>
                      <div className="flex items-center gap-1">
                        {b.runeSecondary.map((rId, i) => (
                          <RuneIcon key={i} runeId={rId} dd={dd} size="sm" />
                        ))}
                      </div>
                      <span className="text-slate-600">|</span>
                      <div className="flex items-center gap-1">
                        {b.statShards.map((sId, i) => (
                          <RuneIcon key={i} runeId={sId} dd={dd} size="sm" />
                        ))}
                      </div>
                      <span className="text-slate-600">|</span>
                      <div className="flex items-center gap-1">
                        {b.spells.map((spId, i) => (
                          <SpellIcon key={i} spellId={spId} dd={dd} size="sm" />
                        ))}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <span className="text-[11px] text-slate-400">Início:</span>
                      {b.startItems.map((it, i) => (
                        <ItemIcon key={i} itemId={it} dd={dd} size="sm" />
                      ))}
                      <span className="text-slate-600 mx-1">→</span>
                      <span className="text-[11px] text-slate-400">Core:</span>
                      {b.coreItems.map((it, i) => (
                        <React.Fragment key={i}>
                          <ItemIcon itemId={it} dd={dd} size="md" />
                          {i < b.coreItems.length - 1 && <ChevronRight className="w-3.5 h-3.5 text-violet-400" />}
                        </React.Fragment>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {guide.fundamentals && (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-slate-950/60 border border-violet-500/20 rounded-xl p-4 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-200">Combos Principais</h4>
                    <div className="space-y-1.5">
                      {guide.fundamentals.combos.map((c, i) => (
                        <p key={i} className="text-xs text-slate-200">
                          <strong className="text-violet-300">{c.name}:</strong> {c.desc}
                        </p>
                      ))}
                    </div>
                  </div>
                  <div className="bg-slate-950/60 border border-violet-500/20 rounded-xl p-4 space-y-2">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-amber-200">Regras Situacionais (Void Staff & Zhonya)</h4>
                    <div className="space-y-1.5">
                      {guide.fundamentals.itemRules.map((r, i) => (
                        <p key={i} className="text-xs text-slate-200">
                          <strong className="text-violet-300">{r.title}:</strong> {r.desc}
                        </p>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <div className="void-card rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-violet-400" />
            Builds Master+ (DeepLOL)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configurações reais extraídas de jogadores Desafiante, Grão-Mestre e Mestre no DeepLOL.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedPlayer}
            onChange={e => setSelectedPlayer(e.target.value)}
            className="bg-slate-950 border border-violet-500/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-400"
          >
            <option value="">Todos os Jogadores (Agregado)</option>
            {players.map(p => (
              <option key={p.puu_id} value={p.puu_id}>
                {p.riot_id_name}#{p.riot_id_tag_line} ({p.tier})
              </option>
            ))}
          </select>

          <select
            value={selectedPatch}
            onChange={e => setSelectedPatch(e.target.value)}
            className="bg-slate-950 border border-violet-500/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-400"
          >
            <option value="all">Todos os Patches</option>
            {availablePatches.map(pt => (
              <option key={pt} value={pt}>Patch {pt}</option>
            ))}
          </select>

          <select
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            className="bg-slate-950 border border-violet-500/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-400"
          >
            <option value="games">Ordenar por Frequência / Partidas</option>
            <option value="win_rate">Ordenar por Taxa de Vitória</option>
            <option value="patch">Ordenar por Patch</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="void-card rounded-2xl p-8 text-center text-slate-400">
          Carregando builds Master+...
        </div>
      ) : builds.length === 0 ? (
        <div className="void-card rounded-2xl p-8 text-center text-slate-400">
          Nenhuma build encontrada para os filtros selecionados.
        </div>
      ) : (
        <div className="space-y-5">
          {builds.map(b => (
            <BuildCard key={b.id} build={b} dd={dd} />
          ))}
        </div>
      )}
    </div>
  );
}
