import type { SimulationInputs, SwotResult } from '../types';
import { runSimulation } from './simulation';
import { getTasteOdour } from './riskRules';
import { DECAY, HOUSEHOLD_POPULATION } from '../data/modelConfig';

const PROTECTION_TARGET = 0.80;
const SWEEP_MIN = 0.2;
const SWEEP_MAX = 1.5;
const SWEEP_STEP = 0.05;

export function computeSwotTarget(inputs: SimulationInputs): SwotResult {
  const current = runSimulation(inputs);
  const currentTapFRC = current.tapstandFRC[inputs.tapstand.position];
  const currentPct = current.summary.pctProtected / 100;

  let suggestedMin = SWEEP_MAX;
  let suggestedMax = SWEEP_MAX;
  let expectedPct = currentPct;
  let found = false;

  for (let target = SWEEP_MIN; target <= SWEEP_MAX + 0.001; target += SWEEP_STEP) {
    const pct = simulateAtTapstandFRC(inputs, target);
    if (pct >= PROTECTION_TARGET && !found) {
      suggestedMin = parseFloat(target.toFixed(2));
      suggestedMax = parseFloat(Math.min(SWEEP_MAX, target + 0.2).toFixed(2));
      expectedPct = pct;
      found = true;
    }
  }

  return {
    currentTapstandFRC: currentTapFRC,
    currentPctProtected: Math.round(currentPct * 100),
    suggestedTargetMin: suggestedMin,
    suggestedTargetMax: suggestedMax,
    expectedPctProtected: Math.round(expectedPct * 100),
    tasteOdourConcern: getTasteOdour(suggestedMin, inputs.acceptability.tasteThresholdMgL),
    achievable: found,
  };
}

function df(seed: number): number {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
}

function simulateAtTapstandFRC(inputs: SimulationInputs, targetMiddleTapFRC: number): number {
  const { household, collection } = inputs;
  const count = HOUSEHOLD_POPULATION.count;
  const dist = HOUSEHOLD_POPULATION.tapstandDistribution;
  const nearCount = Math.round(count * dist.near);
  const midCount = Math.round(count * dist.middle);

  // Scale position FRC values around the target middle FRC
  const tapFRCByPos = {
    near: Math.min(targetMiddleTapFRC / 0.85, 3.0),
    middle: targetMiddleTapFRC,
    far: targetMiddleTapFRC * 0.82,
  };

  let protectedCount = 0;
  let eligibleCount = 0;

  for (let i = 0; i < count; i++) {
    const r = Array.from({ length: 8 }, (_, j) => df(i * 11 + j + 1));

    const tapPos = i < nearCount ? 'near' : i < nearCount + midCount ? 'middle' : 'far';
    const tapFRC = tapFRCByPos[tapPos as keyof typeof tapFRCByPos];

    const { minMultiplier, maxMultiplier } = HOUSEHOLD_POPULATION.storageDurationSpread;
    const storageDuration = Math.min(48, household.storageDurationHours * (minMultiplier + r[0] * (maxMultiplier - minMultiplier)));

    const safeProp = household.safeStoragePct / 100;
    let storageContainer: keyof typeof DECAY.household.byContainer;
    if (r[1] < safeProp * 0.65) storageContainer = 'narrowNeck';
    else if (r[1] < safeProp) storageContainer = 'coveredBucket';
    else if (r[1] < safeProp + (1 - safeProp) * 0.55) storageContainer = 'mixed';
    else storageContainer = 'openBucket';

    const cleanBase =
      collection.containerCleanliness === 'clean' ? 0.70 :
      collection.containerCleanliness === 'variable' ? 0.40 : 0.10;
    const containerCleanliness =
      r[2] < cleanBase ? 'clean' :
      r[2] < cleanBase + 0.50 ? 'variable' : 'dirty';

    if (r[3] < collection.alternativeSourceUsePct / 100) continue;
    eligibleCount++;

    const cupDipping = r[4] < household.cupDippingPct / 100;
    const journeyVariance = 0.88 + r[5] * 0.24;
    const journeyDecay = Math.exp(-collection.journeyTimeMin * DECAY.collection.decayRatePerMin);
    const journeyFRC = Math.max(
      0,
      tapFRC * journeyDecay * journeyVariance
      * DECAY.collection.byContainer[collection.containerType]
      * DECAY.collection.byCleanliness[collection.containerCleanliness]
    );

    const cupFactor = cupDipping ? DECAY.household.byCupDipping : 1.0;
    const storageDecay = Math.exp(-storageDuration * DECAY.household.decayRatePerHour);
    const hhFRC = Math.max(
      0,
      journeyFRC * storageDecay
      * DECAY.household.byContainer[storageContainer]
      * DECAY.household.byCleanliness[containerCleanliness as keyof typeof DECAY.household.byCleanliness]
      * cupFactor
    );

    if (hhFRC >= 0.2) protectedCount++;
  }

  return eligibleCount > 0 ? protectedCount / eligibleCount : 0;
}
