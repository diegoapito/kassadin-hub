import React, { useEffect, useState } from 'react';
import { Layers } from 'lucide-react';
import { BuildCard } from '../components/BuildCard.jsx';

export function BuildsTab({ dd, players = [], availablePatches = [], syncVersion = 0 }) {
  const [builds, setBuilds] = useState([]);
  const [sortBy, setSortBy] = useState('games');
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [selectedPatch, setSelectedPatch] = useState('all');
  const [loading, setLoading] = useState(true);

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
      <div className="void-card rounded-2xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
            <Layers className="w-5 h-5 text-violet-400" />
            Builds GM+ BR
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Configurações reais extraídas exclusivamente de jogadores Grão-Mestre e Desafiante no Brasil.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedPlayer}
            onChange={e => setSelectedPlayer(e.target.value)}
            className="bg-slate-950 border border-violet-500/30 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-violet-400"
          >
            <option value="">Todos os Jogadores GM+ (Agregado)</option>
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
          Carregando builds GM+...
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
