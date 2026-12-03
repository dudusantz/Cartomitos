'use client';

import { useCallback, useEffect, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import { RefreshCw } from 'lucide-react';
import { atualizarLigaOficial } from '@/app/actions';

const INTERVALO_ATUALIZACAO = 180_000;

export default function AtualizadorRanking({ rodadaEmAndamento, esperaInicial }: { rodadaEmAndamento: boolean; esperaInicial: number }) {
  const router = useRouter();
  const [atualizando, iniciarAtualizacao] = useTransition();
  const [espera, setEspera] = useState(esperaInicial);
  const [erro, setErro] = useState(false);
  const atualizarAutomaticamente = useCallback(() => router.refresh(), [router]);

  useEffect(() => {
    if (espera <= 0) return;
    const temporizador = window.setTimeout(() => setEspera((valor) => Math.max(0, valor - 1)), 1000);
    return () => window.clearTimeout(temporizador);
  }, [espera]);

  useEffect(() => {
    if (!rodadaEmAndamento) return;

    const intervalo = window.setInterval(atualizarAutomaticamente, INTERVALO_ATUALIZACAO);
    const atualizarAoVoltar = () => {
      if (document.visibilityState === 'visible') atualizarAutomaticamente();
    };
    document.addEventListener('visibilitychange', atualizarAoVoltar);

    return () => {
      window.clearInterval(intervalo);
      document.removeEventListener('visibilitychange', atualizarAoVoltar);
    };
  }, [atualizarAutomaticamente, rodadaEmAndamento]);

  function atualizarAgora() {
    setErro(false);
    iniciarAtualizacao(async () => {
      try {
        const resposta = await atualizarLigaOficial();
        setEspera(resposta.tentarNovamenteEm);
        router.refresh();
      } catch {
        setErro(true);
      }
    });
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <span className={`flex items-center gap-2 text-[9px] font-bold uppercase tracking-[0.1em] ${rodadaEmAndamento ? 'text-emerald-400' : 'text-slate-600'}`}>
        <span className={`h-1.5 w-1.5 rounded-full ${rodadaEmAndamento ? 'bg-emerald-400' : 'bg-slate-700'}`} />
        {rodadaEmAndamento ? 'Atualiza a cada 3 min' : 'Rodada encerrada'}
      </span>
      <button type="button" onClick={atualizarAgora} disabled={atualizando || espera > 0} className="inline-flex min-h-9 min-w-[104px] items-center justify-center gap-2 rounded-lg border border-white/10 px-3 text-[9px] font-black uppercase tracking-[0.1em] text-slate-400 transition-colors hover:border-yellow-400/30 hover:text-yellow-300 active:translate-y-px disabled:cursor-wait disabled:opacity-50">
        <RefreshCw size={12} className={atualizando ? 'animate-spin' : ''} />
        {atualizando ? 'Atualizando' : espera > 0 ? `Disponível em ${espera}s` : 'Atualizar'}
      </button>
      {erro && <span role="status" className="text-xs text-red-300">Atualização indisponível.</span>}
    </div>
  );
}
