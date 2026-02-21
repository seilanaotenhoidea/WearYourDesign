export type MechanicsType =
  | 'split_knowledge'
  | 'resource_strategy'
  | 'timed_sync'
  | 'asymmetry'
  | 'creative_build';

export type MissionDefinition = {
  missionId: string;
  dayIndex: number;
  missionIndex: number;
  title: string;
  description: string;
  mechanicsType: MechanicsType;
  completionCondition: string;
  failureCondition: string;
  timeoutBehavior: string;
  retryPath: string;
  safeFallback: string;
  reward: string;
};

const dayThemes = ['Discovery', 'Alignment', 'Conflict', 'Revelation', 'Convergence'];
const mechanics: MechanicsType[] = ['split_knowledge', 'resource_strategy', 'timed_sync', 'asymmetry', 'creative_build'];

export const missionCatalog: MissionDefinition[] = Array.from({ length: 35 }, (_, i) => {
  const dayIndex = Math.floor(i / 7) + 1;
  const missionIndex = (i % 7) + 1;
  const mechanicsType = mechanics[i % mechanics.length];
  const id = `D${dayIndex}M${missionIndex}`;
  return {
    missionId: id,
    dayIndex,
    missionIndex,
    title: `${dayThemes[dayIndex - 1]} · Mission ${missionIndex}`,
    description:
      mechanicsType === 'split_knowledge'
        ? 'Cada jogador recebe metade dos símbolos estelares; só em voz/coordenação o padrão fecha.'
        : mechanicsType === 'resource_strategy'
          ? 'Distribuam energia, estabilidade e exploração para sustentar a travessia.'
          : mechanicsType === 'timed_sync'
            ? 'Ação simultânea em janelas curtas para manter o elo dimensional ativo.'
            : mechanicsType === 'asymmetry'
              ? 'Um jogador atua sem visão completa; o outro orienta com confiança.'
              : 'Codifiquem juntos arquitetura, fonte energética e ética do mundo compartilhado.',
    mechanicsType,
    completionCondition: 'Ambos marcam prontidão e cumprem a condição de coordenação da missão.',
    failureCondition: 'Timer expira com baixa estabilidade (<20) ou sem prontidão dupla.',
    timeoutBehavior: 'Aplicar penalidade leve de estabilidade e reiniciar etapa atual sem bloquear progressão.',
    retryPath: 'Retry automático com janela de 15s ou skip manual apenas no Dev Mode.',
    safeFallback: 'Após 3 falhas, missão entra em modo assistido com custo de recurso reduzido.',
    reward: 'Aumenta harmonia e destrava fragmento visual para o alinhamento do mundo.'
  };
});

export function getMission(dayIndex: number, missionIndex: number) {
  return missionCatalog.find((m) => m.dayIndex === dayIndex && m.missionIndex === missionIndex) ?? missionCatalog[0];
}
