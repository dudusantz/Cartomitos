'use client';

import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { CalendarDays, Check, ChevronDown, ChevronRight, Search, Star, Trophy, X } from 'lucide-react';
import { buscarResumoMeuTime } from '@/app/actions';
import { FAVORITE_TEAM_KEY, lerTimeFavorito, type TimeFavorito } from '@/lib/favorite-team';
import { teamPath } from '@/lib/routes';

type TimeDisponivel = TimeFavorito & { slug?: string | null };
type Resumo = Awaited<ReturnType<typeof buscarResumoMeuTime>>;

const desempacotar = (valor: any) => Array.isArray(valor) ? valor[0] : valor;

function SeletorMeuTime({
  aberto,
  onClose,
  onConfirmar,
  selecionado,
  setSelecionado,
  times,
}: {
  aberto: boolean;
  onClose: () => void;
  onConfirmar: () => void;
  selecionado: number | null;
  setSelecionado: (id: number) => void;
  times: TimeDisponivel[];
}) {
  const [busca, setBusca] = useState('');
  const buscaAdiada = useDeferredValue(busca);
  const timesFiltrados = useMemo(() => {
    const termo = buscaAdiada.trim().toLocaleLowerCase('pt-BR');
    return termo ? times.filter((time) => time.nome.toLocaleLowerCase('pt-BR').includes(termo)) : times;
  }, [buscaAdiada, times]);

  useEffect(() => {
    if (!aberto) return;
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const fecharComEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', fecharComEscape);
    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener('keydown', fecharComEscape);
    };
  }, [aberto, onClose]);

  if (!aberto) return null;

  const timeSelecionado = times.find((time) => time.id === selecionado);
  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/80 p-0 backdrop-blur-sm sm:items-center sm:p-5" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="seletor-time-titulo" className="flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-t-2xl border border-white/10 bg-[#10120f] shadow-[0_24px_90px_rgba(0,0,0,.55)] sm:max-h-[82dvh] sm:rounded-2xl">
        <header className="flex items-start justify-between gap-4 border-b border-white/[0.07] px-5 py-4 sm:px-6 sm:py-5">
          <div>
            <span className="text-[9px] font-black uppercase tracking-[0.16em] text-yellow-400">Meu Time</span>
            <h2 id="seletor-time-titulo" className="mt-1 text-xl font-black tracking-[-0.03em] text-white sm:text-2xl">Qual clube é o seu?</h2>
            <p className="mt-1 text-xs text-slate-500">Escolha pelo nome ou pelo escudo.</p>
          </div>
          <button type="button" onClick={onClose} aria-label="Fechar seleção de clube" className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/10 text-slate-400 transition-colors hover:border-white/20 hover:bg-white/[0.05] hover:text-white"><X size={17} /></button>
        </header>

        <div className="border-b border-white/[0.07] px-5 py-3 sm:px-6">
          <label className="relative block">
            <span className="sr-only">Buscar clube</span>
            <Search size={15} className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-600" />
            <input autoFocus value={busca} onChange={(event) => setBusca(event.target.value)} placeholder="Buscar clube" className="min-h-11 w-full rounded-xl border border-white/10 bg-[#080a08] pl-10 pr-4 text-xs font-bold text-white outline-none placeholder:text-slate-600 focus:border-yellow-400/70" />
          </label>
        </div>

        <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-5">
          {timesFiltrados.length > 0 ? (
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 md:grid-cols-4">
              {timesFiltrados.map((time) => {
                const ativo = time.id === selecionado;
                return (
                  <button key={time.id} type="button" aria-pressed={ativo} onClick={() => setSelecionado(time.id)} className={`group relative flex min-h-32 flex-col items-center justify-center gap-3 rounded-xl border px-3 py-4 text-center transition-colors active:scale-[0.98] ${ativo ? 'border-yellow-400 bg-yellow-400/[0.09]' : 'border-white/[0.07] bg-[#0b0d0b] hover:border-white/20 hover:bg-white/[0.035]'}`}>
                    <img src={time.escudo || '/shield-placeholder.png'} alt={`Escudo do ${time.nome}`} className="h-12 w-12 object-contain transition-transform group-hover:scale-105 sm:h-14 sm:w-14" />
                    <span className={`line-clamp-2 text-[11px] font-black leading-tight ${ativo ? 'text-yellow-300' : 'text-slate-200'}`}>{time.nome}</span>
                    {ativo ? <span className="absolute right-2.5 top-2.5 grid h-5 w-5 place-items-center rounded-full bg-yellow-400 text-[#10120f]"><Check size={12} strokeWidth={3} /></span> : null}
                  </button>
                );
              })}
            </div>
          ) : <p className="py-14 text-center text-sm text-slate-500">Nenhum clube encontrado.</p>}
        </div>

        <footer className="flex items-center justify-between gap-4 border-t border-white/[0.07] bg-[#0c0e0c] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <span className="block text-[9px] font-bold uppercase tracking-[0.12em] text-slate-600">Selecionado</span>
            <strong className="block truncate text-xs text-white">{timeSelecionado?.nome || 'Escolha um clube'}</strong>
          </div>
          <button type="button" onClick={onConfirmar} disabled={!timeSelecionado} className="min-h-11 shrink-0 rounded-xl bg-yellow-400 px-5 text-xs font-black text-[#11130f] transition-colors hover:bg-yellow-300 active:translate-y-px disabled:cursor-not-allowed disabled:opacity-35">Confirmar meu time</button>
        </footer>
      </section>
    </div>
  );
}

function LinhaPartida({ partida, timeId, resultado = false }: { partida: any; timeId: number; resultado?: boolean }) {
  const casa = desempacotar(partida.casa);
  const visitante = desempacotar(partida.visitante);
  const campeonato = desempacotar(partida.campeonato);
  const adversario = partida.time_casa === timeId ? visitante : casa;
  const pontosTime = partida.time_casa === timeId ? partida.placar_casa : partida.placar_visitante;
  const pontosAdversario = partida.time_casa === timeId ? partida.placar_visitante : partida.placar_casa;
  const situacao = resultado
    ? Number(pontosTime) > Number(pontosAdversario) ? 'Vitória' : Number(pontosTime) < Number(pontosAdversario) ? 'Derrota' : 'Empate'
    : partida.time_casa === timeId ? 'Em casa' : 'Fora de casa';

  if (resultado) {
    const corResultado = situacao === 'Vitória'
      ? 'border-emerald-400/25 bg-emerald-400/[0.035] text-emerald-400'
      : situacao === 'Derrota'
        ? 'border-red-400/20 bg-red-400/[0.025] text-red-400'
        : 'border-yellow-400/20 bg-yellow-400/[0.025] text-yellow-300';

    return (
      <div className={`grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-xl border px-3 py-3 transition-colors hover:bg-white/[0.035] sm:px-4 ${corResultado}`}>
        <img src={adversario?.escudo || '/shield-placeholder.png'} alt="" className="h-10 w-10 shrink-0 object-contain" />
        <div className="min-w-0">
          <p className="truncate text-xs font-black text-white">{adversario?.nome || 'Adversário a definir'}</p>
          <p className="mt-1 truncate text-[9px] font-semibold text-slate-500">{campeonato?.nome || 'Campeonato'}</p>
          <p className="mt-0.5 text-[9px] font-bold uppercase tracking-[0.08em] text-slate-600">{partida.rodada_cartola ? `Rodada ${partida.rodada_cartola} do Cartola` : `Rodada ${partida.rodada}`}</p>
        </div>
        <div className="min-w-[92px] border-l border-current/20 pl-3 text-right">
          <div className="flex items-baseline justify-end gap-1.5 font-mono font-black tabular-nums">
            <strong className="text-xl text-white">{Math.trunc(Number(pontosTime) || 0)}</strong>
            <span className="text-[10px] text-slate-600">×</span>
            <strong className="text-base text-slate-400">{Math.trunc(Number(pontosAdversario) || 0)}</strong>
          </div>
          <span className="mt-1 block text-[9px] font-black uppercase tracking-[0.1em]">{situacao}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-w-0 items-center gap-3 py-3">
      <img src={adversario?.escudo || '/shield-placeholder.png'} alt="" className="h-9 w-9 shrink-0 object-contain" />
      <div className="min-w-0 flex-1">
        <p className="truncate text-xs font-bold text-white">{adversario?.nome || 'Adversário a definir'}</p>
        <p className="mt-0.5 truncate text-[9px] font-semibold text-slate-500">{campeonato?.nome || 'Campeonato'} · {partida.rodada_cartola ? `R${partida.rodada_cartola} do Cartola` : `Rodada ${partida.rodada}`}</p>
      </div>
      <span className="shrink-0 text-[9px] font-bold uppercase tracking-[0.08em] text-yellow-400">{situacao}</span>
    </div>
  );
}

export default function MeuTimeHome({ timesDisponiveis }: { timesDisponiveis: TimeDisponivel[] }) {
  const [favorito, setFavorito] = useState<TimeFavorito | null | undefined>(undefined);
  const [selecionado, setSelecionado] = useState<number | null>(null);
  const [seletorAberto, setSeletorAberto] = useState(false);
  const [resumo, setResumo] = useState<Resumo | null>(null);
  const [carregando, setCarregando] = useState(false);

  useEffect(() => {
    setFavorito(lerTimeFavorito(window.localStorage.getItem(FAVORITE_TEAM_KEY)));
  }, []);

  useEffect(() => {
    if (!favorito) {
      setResumo(null);
      return;
    }

    let ativo = true;
    setCarregando(true);
    buscarResumoMeuTime(favorito.id)
      .then((dados) => {
        if (ativo) setResumo(dados);
      })
      .catch(() => {
        if (ativo) setResumo({ success: false, time: null, proximos: [], resultados: [], msg: 'Não foi possível carregar a agenda do clube.' });
      })
      .finally(() => {
        if (ativo) setCarregando(false);
      });
    return () => { ativo = false; };
  }, [favorito]);

  function salvarFavorito() {
    const time = timesDisponiveis.find((item) => item.id === selecionado);
    if (!time) return;
    const preferencia = { id: time.id, nome: time.nome, escudo: time.escudo };
    window.localStorage.setItem(FAVORITE_TEAM_KEY, JSON.stringify(preferencia));
    setFavorito(preferencia);
    setSeletorAberto(false);
  }

  function abrirSeletor() {
    setSelecionado(favorito?.id || null);
    setSeletorAberto(true);
  }

  if (favorito === undefined) {
    return <section aria-label="Meu Time" className="mb-8 h-40 animate-pulse rounded-2xl border border-white/[0.06] bg-white/[0.025]" />;
  }

  if (!favorito) {
    return (
      <>
        <section className="mb-8 grid gap-5 rounded-2xl border border-yellow-400/15 bg-[#12140f] p-5 md:grid-cols-[minmax(0,1fr)_auto] md:items-end md:p-6" aria-labelledby="meu-time-titulo">
          <div>
            <span className="flex items-center gap-2 text-[10px] font-black uppercase tracking-[0.14em] text-yellow-400"><Star size={13} /> Meu Time</span>
            <h2 id="meu-time-titulo" className="mt-2 text-xl font-black tracking-[-0.025em] text-white">Acompanhe seu clube logo na entrada</h2>
            <p className="mt-1 max-w-xl text-sm leading-relaxed text-slate-500">Escolha um time para ver os próximos confrontos e os resultados recentes nesta página.</p>
          </div>
          <button type="button" onClick={abrirSeletor} className="flex min-h-12 min-w-60 items-center justify-between gap-4 rounded-xl border border-white/10 bg-[#090a09] px-4 text-left text-xs font-black text-white transition-colors hover:border-yellow-400/50 hover:bg-[#0d0f0d] active:translate-y-px">Escolher meu clube <ChevronDown size={16} className="text-yellow-400" /></button>
        </section>
        <SeletorMeuTime aberto={seletorAberto} onClose={() => setSeletorAberto(false)} onConfirmar={salvarFavorito} selecionado={selecionado} setSelecionado={setSelecionado} times={timesDisponiveis} />
      </>
    );
  }

  const time = resumo?.success ? resumo.time : favorito;
  return (
    <section className="mb-8 overflow-hidden rounded-2xl border border-yellow-400/15 bg-[#111310]" aria-labelledby="meu-time-titulo">
      <header className="flex flex-wrap items-center justify-between gap-4 border-b border-white/[0.07] bg-[#15170f] px-5 py-4 sm:px-6">
        <Link href={teamPath(time as TimeDisponivel)} className="flex min-w-0 items-center gap-3 rounded-lg outline-none hover:text-yellow-400 focus-visible:ring-2 focus-visible:ring-yellow-400">
          <img src={time?.escudo || '/shield-placeholder.png'} alt="" className="h-11 w-11 shrink-0 object-contain" />
          <div className="min-w-0"><span className="text-[9px] font-black uppercase tracking-[0.14em] text-yellow-400">Meu Time</span><h2 id="meu-time-titulo" className="truncate text-lg font-black text-white">{time?.nome}</h2></div>
          <ChevronRight size={16} className="shrink-0 text-slate-600" />
        </Link>
        <button type="button" onClick={abrirSeletor} className="flex items-center gap-2 rounded-lg px-3 py-2 text-[10px] font-bold text-slate-500 hover:bg-white/[0.04] hover:text-white">Trocar clube <ChevronDown size={13} /></button>
      </header>

      {carregando ? (
        <div className="grid gap-px bg-white/[0.06] md:grid-cols-2"><div className="h-48 animate-pulse bg-[#111310]" /><div className="h-48 animate-pulse bg-[#111310]" /></div>
      ) : resumo?.success ? (
        <div className="grid gap-px bg-white/[0.07] md:grid-cols-2">
          <div className="bg-[#111310] px-5 py-4 sm:px-6"><h3 className="flex items-center gap-2 text-xs font-black text-white"><CalendarDays size={15} className="text-yellow-400" /> Próximos jogos</h3><div className="mt-2 divide-y divide-white/[0.06]">{resumo.proximos.length > 0 ? resumo.proximos.map((partida: any) => <LinhaPartida key={partida.id} partida={partida} timeId={favorito.id} />) : <p className="py-8 text-center text-xs text-slate-600">Nenhum jogo futuro cadastrado.</p>}</div></div>
          <div className="bg-[#111310] px-5 py-4 sm:px-6"><div className="flex items-end justify-between gap-3"><div><h3 className="flex items-center gap-2 text-xs font-black text-white"><Trophy size={15} className="text-yellow-400" /> Resultados recentes</h3><p className="mt-1 text-[9px] font-semibold text-slate-600">Últimos jogos encerrados</p></div><span className="text-[9px] font-bold uppercase tracking-[0.1em] text-slate-600">Placar final</span></div><div className="mt-3 space-y-2">{resumo.resultados.length > 0 ? resumo.resultados.map((partida: any) => <LinhaPartida key={partida.id} partida={partida} timeId={favorito.id} resultado />) : <p className="py-8 text-center text-xs text-slate-600">Nenhum resultado disponível.</p>}</div></div>
        </div>
      ) : <p className="px-6 py-10 text-center text-sm text-red-300">{resumo?.msg || 'Não foi possível carregar o clube favorito.'}</p>}
      <SeletorMeuTime aberto={seletorAberto} onClose={() => setSeletorAberto(false)} onConfirmar={salvarFavorito} selecionado={selecionado} setSelecionado={setSelecionado} times={timesDisponiveis} />
    </section>
  );
}
