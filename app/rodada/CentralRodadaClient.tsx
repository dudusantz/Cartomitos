'use client';

import { useCallback, useEffect, useMemo, useState, useTransition } from 'react';
import Link from 'next/link';
import { Clock3, Radio, RefreshCw, Trophy, Users } from 'lucide-react';
import { buscarCentralDaRodada } from '@/app/actions';
import ModalConfrontoAoVivo from '@/app/components/public/ModalConfrontoAoVivo';
import TeamLink from '@/app/components/public/TeamLink';
import { slugify } from '@/lib/routes';
import { ordenarCampeonatosComCopasPrimeiro } from '@/lib/round-center';

type DadosCentral = Awaited<ReturnType<typeof buscarCentralDaRodada>>;

function campeonatoPath(campeonato: any) {
  return `/campeonatos/${slugify(campeonato.nome)}-${campeonato.id}`;
}

function formatarPontos(valor: unknown, usarDecimais = true) {
  const numero = Number(valor) || 0;
  return usarDecimais ? numero.toFixed(2) : String(Math.floor(numero));
}

export default function CentralRodadaClient({ dadosIniciais }: { dadosIniciais: DadosCentral }) {
  const [dados, setDados] = useState(dadosIniciais);
  const [jogoSelecionado, setJogoSelecionado] = useState<any>(null);
  const [atualizando, iniciarAtualizacao] = useTransition();

  const atualizar = useCallback(() => {
    iniciarAtualizacao(async () => {
      const novosDados = await buscarCentralDaRodada();
      setDados(novosDados);
    });
  }, []);

  useEffect(() => {
    const intervalo = window.setInterval(atualizar, 60_000);
    return () => window.clearInterval(intervalo);
  }, [atualizar]);

  const campeonatos = useMemo(() => {
    const grupos = new Map<number, { campeonato: any; jogos: any[] }>();
    for (const jogo of dados.jogos || []) {
      const campeonato = Array.isArray(jogo.campeonato) ? jogo.campeonato[0] : jogo.campeonato;
      if (!campeonato?.id) continue;
      const grupo = grupos.get(campeonato.id) || { campeonato, jogos: [] };
      grupo.jogos.push(jogo);
      grupos.set(campeonato.id, grupo);
    }
    return ordenarCampeonatosComCopasPrimeiro(Array.from(grupos.values()));
  }, [dados.jogos]);

  const totalTimes = useMemo(() => {
    const ids = new Set<number>();
    for (const jogo of dados.jogos || []) {
      if (jogo.casa?.id) ids.add(jogo.casa.id);
      if (jogo.visitante?.id) ids.add(jogo.visitante.id);
    }
    return ids.size;
  }, [dados.jogos]);

  if (!dados.success) {
    return (
      <div className="mx-auto grid min-h-[70dvh] max-w-3xl place-items-center px-4 py-16 text-center">
        <div className="w-full rounded-2xl border border-red-400/15 bg-red-400/[0.035] px-6 py-12">
          <RefreshCw className="mx-auto h-7 w-7 text-red-300" aria-hidden="true" />
          <h1 className="mt-4 text-2xl font-black text-white">A Central da Rodada não carregou</h1>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-slate-400">{dados.msg}</p>
          <button onClick={atualizar} disabled={atualizando} className="mt-6 inline-flex items-center gap-2 rounded-xl bg-yellow-400 px-5 py-3 text-xs font-black text-[#12130f] hover:bg-yellow-300 disabled:opacity-50">
            <RefreshCw size={15} className={atualizando ? 'animate-spin' : ''} /> Tentar novamente
          </button>
        </div>
      </div>
    );
  }

  const temJogos = (dados.jogos || []).length > 0;
  const atualizadoEm = dados.atualizadoEm
    ? new Intl.DateTimeFormat('pt-BR', { hour: '2-digit', minute: '2-digit' }).format(new Date(dados.atualizadoEm))
    : null;

  return (
    <div className="mx-auto min-h-[80dvh] max-w-7xl px-4 py-7 md:px-10 md:py-10">
      <header className="border-b border-white/[0.08] pb-7">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.18em] text-yellow-400">Central da Rodada</p>
            <h1 className="mt-2 text-4xl font-black tracking-[-0.05em] text-white md:text-5xl">Rodada {dados.rodada}</h1>
            <p className="mt-2 max-w-xl text-sm leading-relaxed text-slate-400">Todos os confrontos da rodada atual, reunidos em um só lugar.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-emerald-300">
              <Radio size={14} className="animate-pulse" aria-hidden="true" />
              {dados.parciaisDisponiveis ? 'Parciais disponíveis' : 'Aguardando parciais'}
            </div>
            <button onClick={atualizar} disabled={atualizando} className="inline-flex min-w-28 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.035] px-4 py-2.5 text-[11px] font-bold text-white hover:border-yellow-400/30 hover:bg-yellow-400/[0.06] disabled:opacity-50">
              <RefreshCw size={14} className={atualizando ? 'animate-spin' : ''} aria-hidden="true" /> Atualizar
            </button>
          </div>
        </div>

        <dl className="mt-7 grid grid-cols-3 divide-x divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-[#111310] px-2 py-4 sm:max-w-xl">
          <div className="px-3 sm:px-5"><dt className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">Jogos</dt><dd className="mt-1 font-mono text-xl font-bold text-white">{dados.jogos.length}</dd></div>
          <div className="px-3 sm:px-5"><dt className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">Campeonatos</dt><dd className="mt-1 font-mono text-xl font-bold text-white">{campeonatos.length}</dd></div>
          <div className="px-3 sm:px-5"><dt className="text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">Times</dt><dd className="mt-1 font-mono text-xl font-bold text-white">{totalTimes}</dd></div>
        </dl>
      </header>

      {!temJogos ? (
        <section className="mt-8 rounded-2xl border border-dashed border-white/10 bg-white/[0.02] px-6 py-20 text-center">
          <Clock3 className="mx-auto h-8 w-8 text-slate-600" aria-hidden="true" />
          <h2 className="mt-4 text-xl font-black text-white">Nenhum confronto vinculado à rodada {dados.rodada}</h2>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-relaxed text-slate-500">Quando os campeonatos tiverem jogos configurados para esta rodada do Cartola, eles aparecerão aqui.</p>
        </section>
      ) : (
        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
          <div className="space-y-9">
            {campeonatos.map(({ campeonato, jogos }) => (
              <section key={campeonato.id} aria-labelledby={`campeonato-${campeonato.id}`}>
                <div className="mb-3 flex items-end justify-between gap-4">
                  <div>
                    <h2 id={`campeonato-${campeonato.id}`} className="text-lg font-black tracking-[-0.025em] text-white">{campeonato.nome}</h2>
                    <p className="mt-0.5 text-[11px] text-slate-500">{jogos.length} {jogos.length === 1 ? 'confronto' : 'confrontos'} nesta rodada</p>
                  </div>
                  <Link href={campeonatoPath(campeonato)} className="shrink-0 text-[10px] font-bold uppercase tracking-[0.1em] text-yellow-400 hover:text-yellow-300">Ver campeonato</Link>
                </div>

                <div className="grid gap-3 xl:grid-cols-2">
                  {jogos.map((jogo) => {
                    const usarDecimais = campeonato.usar_decimais === true;
                    return (
                      <article key={jogo.id} className="group rounded-2xl border border-white/[0.08] bg-[#111310] p-4 transition-colors hover:border-yellow-400/20">
                        <div className="mb-4 flex items-center justify-between text-[9px] font-bold uppercase tracking-[0.12em] text-slate-500">
                          <span>Rodada {jogo.rodada} da competição</span>
                          <span className={jogo.is_parcial ? 'text-emerald-300' : jogo.status === 'finalizado' ? 'text-yellow-400' : ''}>{jogo.is_parcial ? 'Parcial' : jogo.status === 'finalizado' ? 'Final' : 'Agendado'}</span>
                        </div>

                        <div className="grid grid-cols-[minmax(0,1fr)_5.5rem_minmax(0,1fr)] items-center gap-2">
                          <TeamLink team={jogo.casa} className="min-w-0 text-left">
                            <span className="flex min-w-0 items-center gap-2.5">
                              <img src={jogo.casa?.escudo || '/shield-placeholder.png'} alt="" className="h-9 w-9 shrink-0 object-contain" />
                              <span className="line-clamp-2 text-[11px] font-bold leading-tight text-white" title={jogo.casa?.nome}>{jogo.casa?.nome}</span>
                            </span>
                          </TeamLink>

                          <div className="flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-[#090a09] px-2 py-2 font-mono text-lg font-bold tabular-nums text-white">
                            <span>{formatarPontos(jogo.placar_casa, usarDecimais)}</span><span className="text-[10px] text-yellow-400">x</span><span>{formatarPontos(jogo.placar_visitante, usarDecimais)}</span>
                          </div>

                          <TeamLink team={jogo.visitante} className="min-w-0 text-right">
                            <span className="flex min-w-0 flex-row-reverse items-center gap-2.5">
                              <img src={jogo.visitante?.escudo || '/shield-placeholder.png'} alt="" className="h-9 w-9 shrink-0 object-contain" />
                              <span className="line-clamp-2 text-[11px] font-bold leading-tight text-white" title={jogo.visitante?.nome}>{jogo.visitante?.nome}</span>
                            </span>
                          </TeamLink>
                        </div>

                        <button onClick={() => setJogoSelecionado(jogo)} className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg border border-white/[0.07] bg-white/[0.025] px-3 py-2 text-[10px] font-bold uppercase tracking-[0.1em] text-slate-400 hover:border-yellow-400/20 hover:text-yellow-300">
                          <Users size={13} aria-hidden="true" /> Ver escalações
                        </button>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))}
          </div>

          <aside className="rounded-2xl border border-white/[0.08] bg-[#111310] lg:sticky lg:top-24">
            <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-4">
              <Trophy size={17} className="text-yellow-400" aria-hidden="true" />
              <div><h2 className="text-sm font-black text-white">Maiores pontuações</h2><p className="mt-0.5 text-[10px] text-slate-500">Times da rodada atual</p></div>
            </div>
            <div className="p-2">
              {(dados.maioresPontuacoes || []).map((time: any) => (
                <TeamLink key={time.id} team={time} className="flex items-center gap-3 px-3 py-3">
                  <img src={time.escudo || '/shield-placeholder.png'} alt="" className="h-9 w-9 shrink-0 object-contain" />
                  <span className="min-w-0 flex-1"><strong className="block truncate text-xs text-white">{time.nome}</strong><span className="mt-0.5 block text-[9px] text-slate-500">{time.campeonatos} {time.campeonatos === 1 ? 'campeonato' : 'campeonatos'}</span></span>
                  <span className="font-mono text-sm font-bold tabular-nums text-yellow-400">{Number(time.pontos).toFixed(2)}</span>
                </TeamLink>
              ))}
              {(dados.maioresPontuacoes || []).length === 0 ? <p className="px-3 py-8 text-center text-xs text-slate-500">As pontuações aparecem quando as parciais começarem.</p> : null}
            </div>
            {atualizadoEm ? <p className="flex items-center gap-2 border-t border-white/[0.08] px-5 py-3 text-[9px] text-slate-600"><Clock3 size={12} aria-hidden="true" /> Atualizado às {atualizadoEm}</p> : null}
          </aside>
        </div>
      )}

      {jogoSelecionado ? <ModalConfrontoAoVivo jogo={jogoSelecionado} onClose={() => setJogoSelecionado(null)} /> : null}
    </div>
  );
}
