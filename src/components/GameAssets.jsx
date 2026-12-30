import React from 'react';

export function TierBadge({ tier, lp }) {
  const upper = String(tier).toUpperCase();
  const isChallenger = upper === 'CHALLENGER';
  const isGrandmaster = upper === 'GRANDMASTER';
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-bold tracking-wide border ${
        isChallenger
          ? 'bg-amber-500/15 text-amber-300 border-amber-400/40'
          : isGrandmaster
            ? 'bg-rose-500/15 text-rose-300 border-rose-400/40'
            : 'bg-purple-500/15 text-purple-300 border-purple-400/40'
      }`}
    >
      <span>{isChallenger ? 'CHALLENGER' : isGrandmaster ? 'GRANDMASTER' : 'MASTER'}</span>
      {typeof lp === 'number' && <span className="opacity-85">{lp} LP</span>}
    </span>
  );
}

export function SourceBadge({ patch, games, source = 'DeepLOL (Master+)', elo = 'CH / GM / M', region = 'Global + BR1' }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-violet-200/80">
      <span className="px-2 py-0.5 rounded bg-violet-950/70 border border-violet-500/30 font-medium">
        Fonte: {source}
      </span>
      <span className="px-2 py-0.5 rounded bg-slate-900/80 border border-slate-700/60">
        Elo: {elo}
      </span>
      <span className="px-2 py-0.5 rounded bg-slate-900/80 border border-slate-700/60">
        Região: {region}
      </span>
      {patch && (
        <span className="px-2 py-0.5 rounded bg-indigo-950/70 border border-indigo-500/30">
          Patch {patch}
        </span>
      )}
      {typeof games === 'number' && (
        <span className="px-2 py-0.5 rounded bg-slate-900/80 border border-slate-700/60">
          Amostra: {games} {games === 1 ? 'partida' : 'partidas'}
        </span>
      )}
    </div>
  );
}

export function ItemIcon({ itemId, dd, size = 'md', showName = false }) {
  const item = dd?.itemsById?.[Number(itemId)];
  const dim = size === 'sm' ? 'w-7 h-7' : size === 'lg' ? 'w-11 h-11' : 'w-9 h-9';
  if (!item) {
    return (
      <div
        title={`Item #${itemId}`}
        className={`${dim} rounded-lg bg-slate-900 border border-violet-500/20 flex items-center justify-center text-[10px] text-slate-500`}
      >
        {itemId}
      </div>
    );
  }
  return (
    <div className="inline-flex items-center gap-2 group relative" title={`${item.name}${item.gold ? ` (${item.gold}g)` : ''}`}>
      <img
        src={item.icon}
        alt={item.name}
        className={`${dim} rounded-lg border border-violet-400/30 bg-slate-950 object-cover shadow-sm group-hover:border-violet-300 transition`}
        loading="lazy"
      />
      {showName && <span className="text-xs text-slate-200 font-medium">{item.name}</span>}
    </div>
  );
}

export function SpellIcon({ spellId, dd, size = 'md' }) {
  const spell = dd?.spellsById?.[Number(spellId)];
  const dim = size === 'sm' ? 'w-7 h-7' : 'w-9 h-9';
  if (!spell) return null;
  return (
    <img
      src={spell.icon}
      alt={spell.name}
      title={spell.name}
      className={`${dim} rounded-lg border border-violet-400/30 bg-slate-950 object-cover`}
      loading="lazy"
    />
  );
}

export function RuneIcon({ runeId, dd, size = 'md', isKeystone = false }) {
  const rune = dd?.runesById?.[Number(runeId)];
  const dim = isKeystone ? 'w-10 h-10' : size === 'sm' ? 'w-6 h-6' : 'w-8 h-8';
  if (!rune) return null;
  return (
    <img
      src={rune.icon}
      alt={rune.name}
      title={rune.name}
      className={`${dim} rounded-full border ${
        isKeystone ? 'border-amber-400/60 bg-violet-950/60 p-0.5' : 'border-violet-500/30 bg-slate-950/80 p-0.5'
      } object-contain`}
      loading="lazy"
    />
  );
}

export function ChampionIcon({ championId, dd, size = 'md' }) {
  const champ = dd?.championsById?.[Number(championId)];
  const dim = size === 'sm' ? 'w-8 h-8' : size === 'lg' ? 'w-14 h-14' : 'w-10 h-10';
  if (!champ) return null;
  return (
    <img
      src={champ.icon}
      alt={champ.name}
      title={champ.name}
      className={`${dim} rounded-xl border border-violet-400/35 object-cover bg-slate-950`}
      loading="lazy"
    />
  );
}
