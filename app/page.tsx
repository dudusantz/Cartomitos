import Link from 'next/link'
import { buscarMaioresPontuadores, buscarLigaOficial, listarTodosTimes } from '@/app/actions'
import MeuTimeHome from '@/app/components/public/MeuTimeHome'
import AtualizadorRanking from '@/app/components/public/AtualizadorRanking'
import { calcularEsperaRanking } from '@/lib/ranking-refresh'

// ADDED THIS LINE TO FIX THE VERCEL BUILD ERROR
export const dynamic = 'force-dynamic';

// Atualiza a cada 60 segundos
export const revalidate = 60

export default async function Home() {
  const [recordes, ligaOficial, timesDisponiveis] = await Promise.all([
    buscarMaioresPontuadores(),
    buscarLigaOficial(),
    listarTodosTimes(),
  ])
  const tabelaOficial = ligaOficial.ranking.slice(0, 5)

  return (
    <div className="max-w-7xl mx-auto px-4 py-7 md:px-10 md:py-10 animate-fadeIn min-h-screen">
        <header className="mb-6 border-b border-white/[0.07] pb-6 md:mb-8 md:flex md:items-end md:justify-between md:gap-8">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl font-black tracking-[-0.035em] text-white md:text-3xl">Visão geral da temporada</h1>
              <span className="hidden rounded-md border border-yellow-500/20 bg-yellow-500/[0.06] px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-yellow-500 sm:inline-flex">
                Em andamento
              </span>
            </div>
            <p className="mt-2 text-sm leading-relaxed text-gray-500">Ranking geral e maiores pontuações dos campeonatos.</p>
          </div>
          <Link
            href="/campeonatos"
            className="mt-4 inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-yellow-500 transition-colors hover:text-yellow-300 md:mt-0"
          >
            Ver campeonatos <span aria-hidden="true">→</span>
          </Link>
        </header>

        <MeuTimeHome timesDisponiveis={timesDisponiveis || []} />
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 relative z-0">

          {/* === ESQUERDA: RANKING GERAL === */}
          <div className="lg:col-span-2 space-y-8 min-w-0">
            <section className="bg-[#121212] border border-white/5 rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl relative group">
              
              <div className="bg-[#151515] p-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-white/5">
                <h2 className="text-sm font-black flex items-center gap-3 text-white uppercase tracking-widest">
                  <span className="text-lg text-yellow-500">🏆</span> Ranking da Temporada
                </h2>
                <AtualizadorRanking key={ligaOficial.atualizadoEm} atualizadoEm={ligaOficial.atualizadoEm} rodadaEmAndamento={ligaOficial.rodadaEmAndamento} rodadaParcial={ligaOficial.rodadaParcial} esperaInicial={calcularEsperaRanking(ligaOficial.atualizadoEm)} />
              </div>
              
              <div className="w-full">
                  <table className="w-full text-left border-collapse table-fixed sm:table-auto">
                    <thead className="bg-[#0a0a0a] text-gray-500 text-[10px] uppercase font-bold tracking-widest">
                      <tr>
                        <th className="p-5 w-[18%] text-center"><span className="hidden sm:inline">Posição</span><span className="sm:hidden">Pos.</span></th>
                        <th className="p-5 w-[52%]">Clube</th>
                        <th className="p-5 text-right"><span className="hidden sm:inline">Pontuação</span><span className="sm:hidden">Pts</span></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.03]">
                      {tabelaOficial.length === 0 ? (
                        <tr>
                            <td colSpan={3} className="p-8 text-center text-gray-500 text-xs uppercase">
                                Nenhum time classificado ainda.
                            </td>
                        </tr>
                      ) : (
                        tabelaOficial.map((time: any) => {
                            const isLeader = time.pos === 1;
                            
                            return (
                                <tr key={time.pos} className={`group transition-all duration-300 ${isLeader ? 'bg-gradient-to-r from-yellow-500/10 to-transparent' : 'hover:bg-white/[0.02]'}`}>
                                  
                                  <td className={`p-5 text-center relative ${isLeader ? 'border-l-2 border-yellow-500' : 'border-l-2 border-transparent'}`}>
                                    <div className="flex flex-col items-center justify-center">
                                        <span className={`font-black text-lg sm:text-2xl leading-none ${isLeader ? 'text-yellow-500 drop-shadow-md sm:scale-110' : time.pos <= 3 ? 'text-white' : 'text-gray-600'}`}>
                                            {time.pos}º
                                        </span>
                                    </div>
                                  </td>
                                  
                                  <td className="p-5">
                                    <div className="flex items-center gap-3 sm:gap-5 min-w-0">
                                        <div className={`relative transition-all duration-500 shrink-0 ${isLeader ? 'scale-110 drop-shadow-[0_0_10px_rgba(234,179,8,0.4)]' : 'grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100'}`}>
                                            <img src={time.escudo} alt={time.time} className="w-9 h-9 sm:w-12 sm:h-12 object-contain" />
                                        </div>
                                        
                                        <div className="flex flex-col gap-0.5 min-w-0">
                                            <div className={`font-bold text-xs sm:text-sm truncate ${isLeader ? 'text-white' : 'text-gray-300'}`}>{time.time}</div>
                                            <div className={`hidden sm:block text-[10px] uppercase tracking-wider font-bold transition-colors truncate ${isLeader ? 'text-yellow-500/70' : 'text-gray-600 group-hover:text-gray-400'}`}>
                                                {time.cartoleiro}
                                            </div>
                                        </div>
                                    </div>
                                  </td>
                                  
                                  <td className="p-5 text-right">
                                     <div className="flex flex-col items-end">
                                         <span className={`font-mono font-black text-xs sm:text-lg ${isLeader ? 'text-yellow-400 drop-shadow-sm' : 'text-white'}`}>
                                            {Number(time.pontos).toFixed(2)}
                                         </span>
                                         <span className="text-[9px] text-gray-600 font-bold uppercase tracking-widest">Pts</span>
                                     </div>
                                  </td>
                                </tr>
                            )
                          })
                      )}
                    </tbody>
                  </table>
              </div>

              <div className="p-4 border-t border-white/5 bg-[#0a0a0a] text-center">
                <Link href="/ranking" className="inline-flex items-center gap-2 text-[10px] font-bold uppercase tracking-widest text-gray-500 hover:text-white transition duration-300 group">
                  Ver Classificação Completa <span className="text-yellow-500 transition-transform group-hover:translate-x-1">→</span>
                </Link>
              </div>
            </section>
          </div>

          {/* === DIREITA: RECORDES === */}
          <div className="space-y-8 min-w-0" id="recordes">
            <Link href="/recordes" className="block group">
                <div className="bg-[#121212] border border-white/5 rounded-2xl md:rounded-3xl overflow-hidden shadow-2xl relative transition-all duration-300 hover:-translate-y-1 hover:border-yellow-500/30">
                
                    {/* Header */}
                    <div className="p-6 border-b border-white/5 flex justify-between items-center bg-[#151515]">
                        <h3 className="font-black text-yellow-500 flex items-center gap-2 uppercase tracking-widest text-xs group-hover:text-yellow-400 transition-colors">
                            ⚡ Recordes
                            <svg className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-all -ml-2 group-hover:ml-0 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                        </h3>
                        <span className="text-[9px] font-bold text-yellow-500/60 uppercase tracking-widest border border-yellow-500/20 px-2 py-1 rounded-md group-hover:bg-yellow-500/10 transition-colors">
                            Ver Todos
                        </span>
                    </div>
                    
                    {/* Lista */}
                    <div className="divide-y divide-white/[0.03]">
                        {recordes.length === 0 ? (
                            <div className="p-10 text-center text-gray-600 text-[10px] font-bold uppercase border-dashed">Aguardando jogos.</div>
                        ) : (
                            recordes.map((recorde, index) => (
                            <div key={index} className="flex items-center p-5 hover:bg-white/[0.04] transition-colors">
                                <div className={`font-black text-xl w-8 text-center ${index === 0 ? 'text-yellow-500' : 'text-gray-700'}`}>
                                {index + 1}
                                </div>
                                <img src={recorde.escudo} alt={recorde.time} className="w-10 h-10 object-contain mx-4 opacity-70 group-hover:opacity-100 transition-opacity shrink-0" />
                                <div className="flex-1 min-w-0">
                                    <div className="font-bold text-gray-200 text-xs truncate">{recorde.time}</div>
                                    <div className="text-[9px] text-gray-600 font-bold uppercase tracking-wide truncate">
                                        {recorde.ligaPontosCorridos || 'Sem liga de pontos corridos'}{recorde.rodadaCartola ? ` • R${recorde.rodadaCartola} do Cartola` : ''}
                                    </div>
                                </div>
                                <div className="text-right pl-3 shrink-0">
                                    <div className="font-mono font-black text-yellow-500 text-sm">{Number(recorde.pontos).toFixed(2)}</div>
                                </div>
                            </div>
                            ))
                        )}
                    </div>
                </div>
            </Link>

             <div className="bg-yellow-500/[0.03] border border-yellow-500/10 p-5 rounded-2xl flex gap-4 items-start opacity-70 hover:opacity-100 transition-opacity cursor-help">
                <span className="text-xl">💡</span>
                <div>
                    <h4 className="text-yellow-500 font-black text-xs uppercase tracking-widest mb-1">Atualização</h4>
                    <p className="text-gray-500 text-xs leading-relaxed font-medium">
                      Recordes são atualizados automaticamente ao fim de cada rodada oficial.
                    </p>
                </div>
             </div>
          </div>

        </div>
    </div>
  )
}
