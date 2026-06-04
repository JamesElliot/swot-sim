import type {
  MicrobialRisk,
  TasteOdour,
  ContaminationLevel,
  PipeCondition,
  SupplyMode,
  PressureCondition,
  CleanlinessLevel,
  ContainerType,
} from '../types';
import { MICROBIAL_RISK, TASTE_ODOUR } from '../data/modelConfig';

export function getMicrobialRisk(
  rawContamination: ContaminationLevel,
  frc: number | null,
  opts: {
    pipeCondition?: PipeCondition;
    supplyMode?: SupplyMode;
    pressure?: PressureCondition;
    containerCleanliness?: CleanlinessLevel;
    containerType?: ContainerType;
    cupDippingPct?: number;
    storageDurationHours?: number;
    usesAlternativeSource?: boolean;
  } = {}
): MicrobialRisk {
  let score = MICROBIAL_RISK.rawScore[rawContamination];

  if (frc !== null) {
    if (frc < 0.2) score += MICROBIAL_RISK.modifiers.frcBelow02;
    else score += MICROBIAL_RISK.modifiers.frcAbove02;
  }

  if (opts.supplyMode === 'dailyIntermittent' || opts.supplyMode === 'irregularIntermittent')
    score += MICROBIAL_RISK.modifiers.intermittentSupply;
  if (opts.supplyMode === 'continuous')
    score += MICROBIAL_RISK.modifiers.continuousSupply;

  if (opts.pipeCondition === 'frequentBreaks')
    score += MICROBIAL_RISK.modifiers.poorPipes;

  if (opts.pressure === 'negativeEvents')
    score += MICROBIAL_RISK.modifiers.negativePressure;

  if (opts.containerCleanliness === 'dirty')
    score += MICROBIAL_RISK.modifiers.dirtyContainer;

  if (opts.containerType === 'openBucket')
    score += MICROBIAL_RISK.modifiers.openContainer;
  else if (opts.containerType === 'narrowNeck')
    score += MICROBIAL_RISK.modifiers.safeContainer;

  if ((opts.cupDippingPct ?? 0) > 50)
    score += MICROBIAL_RISK.modifiers.cupDipping;

  if ((opts.storageDurationHours ?? 0) > 12)
    score += MICROBIAL_RISK.modifiers.longStorage;
  else if ((opts.storageDurationHours ?? 0) < 4)
    score += MICROBIAL_RISK.modifiers.shortStorage;

  if (opts.usesAlternativeSource)
    score += MICROBIAL_RISK.modifiers.alternativeSource;

  if (score <= MICROBIAL_RISK.thresholds.lower) return 'lower';
  if (score >= MICROBIAL_RISK.thresholds.higher) return 'higher';
  return 'moderate';
}

export function getTasteOdour(frc: number | null, userThreshold: number): TasteOdour {
  if (frc === null || frc < TASTE_ODOUR.low) return 'none';
  if (frc < TASTE_ODOUR.possible) return 'low';
  if (frc < Math.min(TASTE_ODOUR.high, userThreshold)) return 'possible';
  return 'high';
}
