import type { Metadata } from 'next';
import { buscarCentralDaRodada } from '@/app/actions';
import CentralRodadaClient from './CentralRodadaClient';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Central da Rodada',
  description: 'Confrontos, parciais e maiores pontuações da rodada atual do Cartola.',
};

export default async function CentralDaRodadaPage() {
  const dados = await buscarCentralDaRodada();
  return <CentralRodadaClient dadosIniciais={dados} />;
}
