import React, { useState } from 'react';
import { ChevronDown, ChevronRight, ChevronUp, ShieldAlert, Sparkles } from 'lucide-react';
import { ItemIcon, RuneIcon, SourceBadge, SpellIcon, TierBadge } from './GameAssets.jsx';

const SKILL_LETTERS = { 1: 'Q', 2: 'W', 3: 'E', 4: 'R' };

export function BuildCard({ build, dd, title }) {
  const [showAllPlayers, setShowAllPlayers] = useState(false);
  if (!build) return null;

  const wrPct = (build.winRate * 100).toFixed(1);
  const topStart = build.startItems?.[0];
  const topBoots = build.boots?.[0];
  const topSpell = build.spells?.[0];
  const topSkill = build.skillOrder?.[0];
  const mainCore = build.core5?.[0] || build.core4?.[0] || build.core3?.[0] || build.core2?.[0];

  const mainRunes = build.runes?.rune_main || [];
  const subRunes = build.runes?.rune_sub || [];
  const statShards = build.runes?.rune_stat || [];

  return (
    <div className="void-card void-card-hover rounded-2xl p-5 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-violet-500/20 pb-4">
        <div className="space-y-1.5">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-violet-400" />
              {title || (dd?.itemsById?.[build.coreItemId]?.name ? `Core: ${dd.itemsById[build.coreItemId].name}` : 'Configuração GM+ BR')}
            </h3>
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-bold ${
              build.winRate >= 0.55
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
                : build.winRate >= 0.5
                  ? 'bg-violet-500/20 text-violet-200 border border-violet-400/30'
                  : 'bg-rose-500/20 text-rose-300 border border-rose-400/30'
            }`}>
              {wrPct}% Vitória
            </span>
          </div>
          <SourceBadge patch={build.patch} games={build.games} />
        </div>

        <div className="flex items-center gap-3">
          {topSpell?.spell && (
            <div className="flex items-center gap-1.5 bg-slate-950/70 px-2.5 py-1.5 rounded-xl border border-violet-500/20">
              {topSpell.spell.map((spId, idx) => (
                <SpellIcon key={idx} spellId={spId} dd={dd} size="sm" />
              ))}
            </div>
          )}
          {topSkill?.skill && (
            <div className="flex items-center gap-1 bg-slate-950/70 px-3 py-1.5 rounded-xl border border-violet-500/20 text-xs font-bold">
              {topSkill.skill.map((s, idx) => (
                <React.Fragment key={idx}>
                  <span className={s === 3 ? 'text-violet-300' : 'text-slate-200'}>
                    {SKILL_LETTERS[s] || s}
                  </span>
                  {idx < topSkill.skill.length - 1 && <ChevronRight className="w-3 h-3 text-slate-500" />}
                </React.Fragment>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Items Progression */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-slate-950/60 rounded-xl p-3.5 border border-violet-500/15 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-300/80">
            Iniciais & Botas
          </p>
          <div className="flex flex-wrap items-center gap-3">
            {topStart?.items?.length ? (
              <div className="flex items-center gap-1.5">
                {topStart.items.map((id, i) => (
                  <ItemIcon key={i} itemId={id} dd={dd} />
                ))}
              </div>
            ) : (
              <span className="text-xs text-slate-500">Sem dados iniciais</span>
            )}
            {topBoots?.boots && (
              <>
                <span className="text-slate-600">|</span>
                <ItemIcon itemId={topBoots.boots} dd={dd} />
              </>
            )}
          </div>
          {build.boots?.length > 1 && (
            <div className="flex items-center gap-2 pt-1 text-[11px] text-slate-400">
              <span>Outras botas:</span>
              {build.boots.slice(1).map((b, i) => (
                <ItemIcon key={i} itemId={b.boots} dd={dd} size="sm" />
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-2 bg-slate-950/60 rounded-xl p-3.5 border border-violet-500/15 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-300/80">
            Ordem de Compra (Core Principal)
          </p>
          {mainCore?.items?.length ? (
            <div className="flex flex-wrap items-center gap-2">
              {mainCore.items.map((id, idx) => (
                <React.Fragment key={idx}>
                  <ItemIcon itemId={id} dd={dd} size="lg" />
                  {idx < mainCore.items.length - 1 && (
                    <ChevronRight className="w-4 h-4 text-violet-400/70" />
                  )}
                </React.Fragment>
              ))}
              {mainCore.dpm && (
                <span className="ml-auto text-xs text-violet-200/80 bg-violet-950/50 px-2.5 py-1 rounded-lg border border-violet-500/20">
                  {mainCore.dpm} DPM médio
                </span>
              )}
            </div>
          ) : (
            <span className="text-xs text-slate-500">Ordem de core indisponível</span>
          )}
        </div>
      </div>

      {/* Runes & Situational */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-950/60 rounded-xl p-3.5 border border-violet-500/15 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-300/80">
            Página de Runas Completa
          </p>
          {mainRunes.length > 0 ? (
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                {mainRunes.slice(1).map((rId, i) => (
                  <RuneIcon key={i} runeId={rId} dd={dd} isKeystone={i === 0} />
                ))}
              </div>
              <span className="text-slate-600">+</span>
              <div className="flex items-center gap-1.5">
                {subRunes.slice(1).map((rId, i) => (
                  <RuneIcon key={i} runeId={rId} dd={dd} />
                ))}
              </div>
              <span className="text-slate-600">|</span>
              <div className="flex items-center gap-1">
                {statShards.map((sId, i) => (
                  <RuneIcon key={i} runeId={sId} dd={dd} size="sm" />
                ))}
              </div>
            </div>
          ) : (
            <span className="text-xs text-slate-500">Runas indisponíveis</span>
          )}
        </div>

        <div className="bg-slate-950/60 rounded-xl p-3.5 border border-violet-500/15 space-y-2.5">
          <p className="text-xs font-semibold uppercase tracking-wider text-violet-300/80 flex items-center gap-1.5">
            <ShieldAlert className="w-3.5 h-3.5 text-violet-400" />
            Itens Situacionais Observados
          </p>
          {build.situationalItems?.length ? (
            <div className="flex flex-wrap items-center gap-2.5">
              {build.situationalItems.map((s, i) => (
                <div key={i} className="flex items-center gap-1.5 bg-slate-900/80 px-2 py-1 rounded-lg border border-violet-500/15">
                  <ItemIcon itemId={s.itemId} dd={dd} size="sm" />
                  <span className="text-[11px] text-slate-300">{(s.win_rate * 100).toFixed(0)}%</span>
                </div>
              ))}
            </div>
          ) : (
            <span className="text-xs text-slate-500">Sem itens situacionais registrados</span>
          )}
        </div>
      </div>

      {/* Contributing Master+ Players (compact by default) */}
      {build.players?.length > 0 && (
        <div className="pt-1 space-y-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs text-slate-400 font-medium">
              Jogadores Master+ ({build.players.length}):
            </span>
            {(showAllPlayers ? build.players : build.players.slice(0, 3)).map((p, idx) => (
              <div key={idx} className="inline-flex items-center gap-1.5 bg-violet-950/40 border border-violet-500/25 px-2.5 py-1 rounded-lg text-xs">
                <span className="font-semibold text-violet-100">{p.name}</span>
                {p.platform_id && (
                  <span className="px-1.5 py-0.5 rounded bg-slate-900 text-[10px] text-slate-300 border border-slate-700">
                    {p.platform_id}
                  </span>
                )}
                <TierBadge tier={p.tier} />
                <span className="text-slate-400">({p.games}j)</span>
              </div>
            ))}
            {build.players.length > 3 && (
              <button
                onClick={() => setShowAllPlayers(v => !v)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-slate-900/80 hover:bg-violet-950/60 border border-violet-500/30 text-xs font-semibold text-violet-300 transition cursor-pointer"
              >
                {showAllPlayers ? (
                  <>
                    Ocultar <ChevronUp className="w-3.5 h-3.5" />
                  </>
                ) : (
                  <>
                    +{build.players.length - 3} jogadores <ChevronDown className="w-3.5 h-3.5" />
                  </>
                )}
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
