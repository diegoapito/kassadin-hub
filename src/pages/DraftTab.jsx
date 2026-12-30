import React, { useMemo, useState } from 'react';
import { Brain, Plus, Search, ShieldAlert, Sparkles, X } from 'lucide-react';
import { BuildCard } from '../components/BuildCard.jsx';
import { ChampionIcon, ItemIcon, SourceBadge } from '../components/GameAssets.jsx';

export function DraftTab({ dd }) {
  const [slots, setSlots] = useState([null, null, null, null, null]);
  const [activeSlot, setActiveSlot] = useState(null);
  const [search, setSearch] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const allChampions = useMemo(() => {
    if (!dd?.championsById) return [];
    return Object.values(dd.championsById)
      .filter(c => c.id !== 38)
      .sort((a, b) => a.name.localeCompare(b.name));
  }, [dd]);

  const filteredChampions = useMemo(() => {
    const selectedSet = new Set(slots.filter(Boolean));
    return allChampions.filter(
      c => !selectedSet.has(c.id) && c.name.toLowerCase().includes(search.toLowerCase())
    );
  }, [allChampions, slots, search]);

  const handleSelectChamp = (champId) => {
    if (activeSlot === null) return;
    const next = [...slots];
    next[activeSlot] = champId;
    setSlots(next);
    setActiveSlot(null);
    setSearch('');
  };

  const handleAnalyze = async () => {
    const chosen = slots.filter(Boolean);
    if (chosen.length !== 5) {
      setError('Selecione os 5 campeões inimigos antes de analisar.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      const res = await fetch('/api/draft-analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ enemyChampionIds: chosen }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Erro ao analisar draft');
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="void-card rounded-2xl p-6 space-y-5">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-extrabold text-white flex items-center gap-2">
              <Brain className="w-5 h-5 text-violet-400" />
              Leitura do Draft com IA
            </h2>
            <p className="text-xs text-slate-400 mt-1">
              Selecione os 5 campeões adversários. A análise usa atributos reais dos campeões e recomenda apenas builds reais do DeepLOL GM+ BR.
            </p>
          </div>
          <button
            onClick={handleAnalyze}
            disabled={loading || slots.filter(Boolean).length !== 5}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-violet-600 hover:bg-violet-500 disabled:opacity-45 text-white text-sm font-bold transition cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
            {loading ? 'Analisando Draft...' : 'Analisar Composição Inimiga'}
          </button>
        </div>

        {/* 5 Enemy Slots */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
          {slots.map((champId, idx) => {
            const champ = champId ? dd?.championsById?.[champId] : null;
            return (
              <div
                key={idx}
                onClick={() => setActiveSlot(idx)}
                className={`relative rounded-2xl p-3 border transition cursor-pointer flex flex-col items-center justify-center min-h-[112px] ${
                  activeSlot === idx
                    ? 'bg-violet-600/20 border-violet-400'
                    : champ
                      ? 'bg-slate-950/75 border-violet-500/35 hover:border-violet-400'
                      : 'bg-slate-950/40 border-dashed border-violet-500/30 hover:border-violet-400/60'
                }`}
              >
                {champ ? (
                  <>
                    <button
                      onClick={e => {
                        e.stopPropagation();
                        const next = [...slots];
                        next[idx] = null;
                        setSlots(next);
                      }}
                      className="absolute top-2 right-2 p-1 rounded-full bg-slate-900/90 text-slate-400 hover:text-white"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                    <ChampionIcon championId={champ.id} dd={dd} size="lg" />
                    <p className="text-xs font-bold text-white mt-2">{champ.name}</p>
                  </>
                ) : (
                  <>
                    <Plus className="w-6 h-6 text-violet-400/70" />
                    <p className="text-xs text-slate-400 mt-1.5">Inimigo {idx + 1}</p>
                  </>
                )}
              </div>
            );
          })}
        </div>

        {error && (
          <p className="text-xs text-rose-300 bg-rose-500/10 border border-rose-500/30 rounded-xl px-3.5 py-2.5">
            {error}
          </p>
        )}

        {/* Champion Picker Modal/Drawer */}
        {activeSlot !== null && (
          <div className="bg-slate-950/95 border border-violet-500/40 rounded-2xl p-4 space-y-3">
            <div className="flex items-center justify-between gap-3">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  autoFocus
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={`Escolher Inimigo ${activeSlot + 1}...`}
                  className="w-full bg-slate-900 border border-violet-500/30 rounded-xl pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-violet-400"
                />
              </div>
              <button
                onClick={() => setActiveSlot(null)}
                className="px-3 py-2 rounded-xl bg-slate-900 text-xs text-slate-300 hover:text-white cursor-pointer"
              >
                Fechar
              </button>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 md:grid-cols-8 gap-2 max-h-60 overflow-y-auto pr-1">
              {filteredChampions.map(c => (
                <button
                  key={c.id}
                  onClick={() => handleSelectChamp(c.id)}
                  className="flex flex-col items-center p-2 rounded-xl bg-slate-900/70 hover:bg-violet-600/25 border border-transparent hover:border-violet-400/50 transition cursor-pointer"
                >
                  <ChampionIcon championId={c.id} dd={dd} size="sm" />
                  <span className="text-[11px] text-slate-200 mt-1 truncate w-full text-center">
                    {c.name}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Analysis Output */}
      {result && (
        <div className="space-y-6">
          <div className="void-card rounded-2xl p-6 space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h3 className="text-lg font-bold text-white">Diagnóstico da Composição Inimiga</h3>
              <SourceBadge patch={result.patch} source={result.source} />
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
              <div className="bg-slate-950/70 border border-violet-500/20 rounded-xl p-3 text-center">
                <p className="text-[11px] text-slate-400">Dano Mágico</p>
                <p className="text-xl font-extrabold text-violet-300">{result.analysis.magicSources}</p>
              </div>
              <div className="bg-slate-950/70 border border-violet-500/20 rounded-xl p-3 text-center">
                <p className="text-[11px] text-slate-400">Dano Físico</p>
                <p className="text-xl font-extrabold text-amber-300">{result.analysis.physicalSources}</p>
              </div>
              <div className="bg-slate-950/70 border border-violet-500/20 rounded-xl p-3 text-center">
                <p className="text-[11px] text-slate-400">Alvos Frágeis</p>
                <p className="text-xl font-extrabold text-emerald-300">{result.analysis.squishiesCount}</p>
              </div>
              <div className="bg-slate-950/70 border border-violet-500/20 rounded-xl p-3 text-center">
                <p className="text-[11px] text-slate-400">Tanques</p>
                <p className="text-xl font-extrabold text-white">{result.analysis.tanksCount}</p>
              </div>
              <div className="bg-slate-950/70 border border-violet-500/20 rounded-xl p-3 text-center">
                <p className="text-[11px] text-slate-400">Controle (CC)</p>
                <p className="text-lg font-extrabold text-rose-300">{result.analysis.ccLevel}</p>
              </div>
              <div className="bg-slate-950/70 border border-violet-500/20 rounded-xl p-3 text-center">
                <p className="text-[11px] text-slate-400">Engage</p>
                <p className="text-lg font-extrabold text-indigo-300">{result.analysis.engageLevel}</p>
              </div>
            </div>

            <div className="bg-violet-950/35 border border-violet-500/25 rounded-xl p-4 text-sm text-violet-100">
              <strong className="text-violet-300">Escala para o Late Game:</strong> {result.analysis.scalingVerdict}
            </div>

            {result.analysis.qInterruptAlerts?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-300 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" />
                  Guarde o Q para Cancelar Canalizações
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.analysis.qInterruptAlerts.map((q, i) => (
                    <div key={i} className="flex items-center gap-3 bg-amber-950/25 border border-amber-400/30 rounded-xl p-3">
                      <ChampionIcon championId={q.championId} dd={dd} size="sm" />
                      <div>
                        <p className="text-sm font-bold text-white">{q.championName} — {q.skill}</p>
                        <p className="text-xs text-amber-100/90">{q.note}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {result.analysis.threats?.length > 0 && (
              <div className="space-y-2">
                <p className="text-xs font-bold uppercase tracking-wider text-rose-300 flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4" />
                  Principais Ameaças ao Kassadin
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {result.analysis.threats.map((t, i) => (
                    <div key={i} className="flex items-center gap-3 bg-slate-950/65 border border-rose-500/20 rounded-xl p-3">
                      <ChampionIcon championId={t.championId} dd={dd} size="sm" />
                      <div>
                        <p className="text-sm font-bold text-white">{t.name}</p>
                        <p className="text-xs text-slate-300">{t.reason}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Situational & Strategy */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="void-card rounded-2xl p-5 space-y-3">
              <h3 className="text-base font-bold text-white">Itens Situacionais Recomendados</h3>
              <div className="space-y-2.5">
                {result.recommendation.situationalItems.map((s, i) => (
                  <div key={i} className="flex items-start gap-3 bg-slate-950/60 border border-violet-500/15 rounded-xl p-3">
                    <ItemIcon itemId={s.itemId} dd={dd} size="md" />
                    <p className="text-xs text-slate-200 leading-relaxed">{s.reason}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="void-card rounded-2xl p-5 space-y-3">
              <h3 className="text-base font-bold text-white">Plano de Jogo & Teamfights</h3>
              <div className="space-y-2.5 text-xs text-slate-200 leading-relaxed">
                <div className="bg-slate-950/60 rounded-xl p-3 border border-violet-500/15">
                  <strong className="text-violet-300">Early Game:</strong> {result.recommendation.strategy.early}
                </div>
                <div className="bg-slate-950/60 rounded-xl p-3 border border-violet-500/15">
                  <strong className="text-violet-300">Mid Game:</strong> {result.recommendation.strategy.mid}
                </div>
                <div className="bg-slate-950/60 rounded-xl p-3 border border-violet-500/15">
                  <strong className="text-violet-300">Late Game:</strong> {result.recommendation.strategy.late}
                </div>
                <div className="bg-violet-950/40 rounded-xl p-3 border border-violet-500/30">
                  <strong className="text-amber-300">Teamfights:</strong> {result.recommendation.strategy.teamfight}
                </div>
              </div>
            </div>
          </div>

          {result.recommendation.realBuildReference && (
            <BuildCard
              build={result.recommendation.realBuildReference}
              dd={dd}
              title="Build Real do DeepLOL GM+ BR Recomendada para este Draft"
            />
          )}
        </div>
      )}
    </div>
  );
}
