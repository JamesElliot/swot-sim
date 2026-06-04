import type {
  SimulationInputs,
  HouseholdOutcome,
  TapstandPosition,
  ContainerType,
  CleanlinessLevel,
} from '../types';
import { DECAY, HOUSEHOLD_POPULATION } from '../data/modelConfig';
import { getMicrobialRisk } from './riskRules';

// Deterministic pseudo-random — same seed always gives same value
function df(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

export function generateHouseholds(
  inputs: SimulationInputs,
  tapstandFRC: { near: number; middle: number; far: number },
  _collectFRC: number,
  _chlorineDemand: number
): HouseholdOutcome[] {
  const { household, collection, rawWater } = inputs;
  const count = HOUSEHOLD_POPULATION.count;
  const dist = HOUSEHOLD_POPULATION.tapstandDistribution;

  const nearCount = Math.round(count * dist.near);
  const midCount = Math.round(count * dist.middle);

  const households: HouseholdOutcome[] = [];

  for (let i = 0; i < count; i++) {
    const r = Array.from({ length: 8 }, (_, j) => df(i * 11 + j + 1));

    // Tapstand position (fixed proportions across population)
    const tapPos: TapstandPosition =
      i < nearCount ? 'near' :
      i < nearCount + midCount ? 'middle' : 'far';

    const tapFRC = tapstandFRC[tapPos];

    // Storage duration: spread around the input value
    const { minMultiplier, maxMultiplier } = HOUSEHOLD_POPULATION.storageDurationSpread;
    const storageDuration = Math.min(
      48,
      Math.max(0, household.storageDurationHours * (minMultiplier + r[0] * (maxMultiplier - minMultiplier)))
    );

    // Household storage container (driven by safeStoragePct)
    const safeProp = household.safeStoragePct / 100;
    let storageContainer: ContainerType;
    if (r[1] < safeProp * 0.65) storageContainer = 'narrowNeck';
    else if (r[1] < safeProp) storageContainer = 'coveredBucket';
    else if (r[1] < safeProp + (1 - safeProp) * 0.55) storageContainer = 'mixed';
    else storageContainer = 'openBucket';

    // Collection container cleanliness
    const cleanBase =
      collection.containerCleanliness === 'clean' ? 0.70 :
      collection.containerCleanliness === 'variable' ? 0.40 : 0.10;
    const containerCleanliness: CleanlinessLevel =
      r[2] < cleanBase ? 'clean' :
      r[2] < cleanBase + 0.50 ? 'variable' : 'dirty';

    // Alternative source use
    const usesAlternativeSource = r[3] < collection.alternativeSourceUsePct / 100;

    // Cup dipping
    const cupDipping = r[4] < household.cupDippingPct / 100;

    // ── Journey from tapstand to home ──────────────────────────────────────
    // Small variance per household in journey conditions
    const journeyVariance = 0.88 + r[5] * 0.24;  // 0.88–1.12
    const journeyDecay = Math.exp(-collection.journeyTimeMin * DECAY.collection.decayRatePerMin);
    const journeyFRC = Math.max(
      0,
      tapFRC
      * journeyDecay
      * journeyVariance
      * DECAY.collection.byContainer[collection.containerType]
      * DECAY.collection.byCleanliness[collection.containerCleanliness]
    );

    // ── Alternative source: skip chlorinated system ────────────────────────
    if (usesAlternativeSource) {
      households.push({
        id: i,
        tapstandPosition: tapPos,
        storageDurationHours: storageDuration,
        containerType: storageContainer,
        containerCleanliness,
        usesAlternativeSource: true,
        cupDipping,
        frcAtConsumptionMgL: 0,
        protected: false,
        microbialRisk: 'higher',
      });
      continue;
    }

    // ── Household storage decay ────────────────────────────────────────────
    const cupFactor = cupDipping ? DECAY.household.byCupDipping : 1.0;
    const storageDecay = Math.exp(-storageDuration * DECAY.household.decayRatePerHour);

    const hhFRC = Math.max(
      0,
      journeyFRC
      * storageDecay
      * DECAY.household.byContainer[storageContainer]
      * DECAY.household.byCleanliness[containerCleanliness]
      * cupFactor
    );

    households.push({
      id: i,
      tapstandPosition: tapPos,
      storageDurationHours: storageDuration,
      containerType: storageContainer,
      containerCleanliness,
      usesAlternativeSource: false,
      cupDipping,
      frcAtConsumptionMgL: hhFRC,
      protected: hhFRC >= 0.2,
      microbialRisk: getMicrobialRisk(rawWater.contamination, hhFRC, {
        storageDurationHours: storageDuration,
        containerType: storageContainer,
        containerCleanliness,
        cupDippingPct: cupDipping ? 100 : 0,
      }),
    });
  }

  return households;
}
