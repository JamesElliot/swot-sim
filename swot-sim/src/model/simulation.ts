import type { SimulationInputs, StageOutput, SimulationResult } from '../types';
import {
  CHLORINE_DEMAND,
  DECAY,
  TAPSTAND_POSITION_FACTOR,
  CONTACT_TIME,
} from '../data/modelConfig';
import { getMicrobialRisk, getTasteOdour } from './riskRules';
import { generateHouseholds } from './householdSimulator';

function temperatureDecayMultiplier(tempC: number, baseDecay: number): number {
  // Higher temperature accelerates decay — each degree above 25°C reduces residual by a small fraction
  const extra = Math.max(0, tempC - 25) * DECAY.temperature.perDegreeAbove25;
  return Math.max(0, baseDecay - extra);
}

function clamp(val: number, min: number, max: number) {
  return Math.max(min, Math.min(max, val));
}

function calcChlorineDemand(inputs: SimulationInputs): number {
  const { rawWater } = inputs;
  let demand = CHLORINE_DEMAND.base[rawWater.chlorineDemand];

  if (rawWater.turbidityNTU > 20) demand += CHLORINE_DEMAND.turbidity.above20;
  else if (rawWater.turbidityNTU > 10) demand += CHLORINE_DEMAND.turbidity.above10;
  else if (rawWater.turbidityNTU > 5) demand += CHLORINE_DEMAND.turbidity.above5;

  if (rawWater.pH > 8.5) demand += CHLORINE_DEMAND.pH.above8_5;
  else if (rawWater.pH > 8.0) demand += CHLORINE_DEMAND.pH.above8;

  return demand;
}

export function runSimulation(inputs: SimulationInputs): SimulationResult {
  const { rawWater, treatment, storageTank, distribution, collection, household, acceptability, tapstand } = inputs;
  const stages: StageOutput[] = [];

  // ── Stage 1: Raw Water Source ────────────────────────────────────────────
  const chlorineDemand = calcChlorineDemand(inputs);
  const rawWarnings: string[] = [];
  if (rawWater.turbidityNTU > 10) rawWarnings.push('High turbidity increases chlorine demand and reduces treatment effectiveness.');
  if (rawWater.pH > 8.0) rawWarnings.push('pH above 8.0 reduces chlorination effectiveness — more chlorine needed for equivalent disinfection.');
  if (rawWater.pH < 6.5) rawWarnings.push('Low pH may indicate acidity that can affect water taste and infrastructure.');

  stages.push({
    stageId: 'raw',
    stageName: 'Raw Water Source',
    frcMgL: null,
    microbialRisk: getMicrobialRisk(rawWater.contamination, null),
    chemistryRisk: rawWater.chlorineDemand === 'high' ? 'high' : rawWater.chlorineDemand === 'medium' ? 'moderate' : 'low',
    tasteOdour: 'none',
    interpretation: `Estimated chlorine demand: ${chlorineDemand.toFixed(2)} mg/L. Raw microbial risk is ${rawWater.contamination}.`,
    warnings: rawWarnings,
  });

  // ── Stage 2: Treatment / Chlorination ───────────────────────────────────
  const reliabilityFactor = treatment.chlorinatorReliabilityPct / 100;
  let treatmentFRC = (treatment.chlorineDoseMgL * reliabilityFactor) - chlorineDemand;
  if (treatment.contactTimeMin < CONTACT_TIME.minimumEffective) {
    treatmentFRC -= CONTACT_TIME.penaltyBelow15;
  }
  treatmentFRC = Math.max(0, treatmentFRC);

  const treatWarnings: string[] = [];
  if (treatment.contactTimeMin < CONTACT_TIME.minimumEffective)
    treatWarnings.push('Contact time below 15 minutes reduces disinfection effectiveness.');
  if (treatment.chlorinatorReliabilityPct < 80)
    treatWarnings.push('Low chlorinator reliability means inconsistent dosing.');
  if (treatmentFRC < 0.2)
    treatWarnings.push('Initial FRC is below 0.2 mg/L after demand — residual will be insufficient downstream.');

  stages.push({
    stageId: 'treatment',
    stageName: 'Treatment / Chlorination',
    frcMgL: treatmentFRC,
    microbialRisk: getMicrobialRisk(rawWater.contamination, treatmentFRC),
    chemistryRisk: chlorineDemand > 0.6 ? 'high' : chlorineDemand > 0.35 ? 'moderate' : 'low',
    tasteOdour: getTasteOdour(treatmentFRC, acceptability.tasteThresholdMgL),
    interpretation: `After chlorine demand of ${chlorineDemand.toFixed(2)} mg/L, initial FRC is ${treatmentFRC.toFixed(2)} mg/L.`,
    warnings: treatWarnings,
  });

  // ── Stage 3: Storage Tank ────────────────────────────────────────────────
  const tankTimeDecay =
    storageTank.residenceTimeHours <= 2 ? DECAY.tank.byTime.short :
    storageTank.residenceTimeHours <= 8 ? DECAY.tank.byTime.medium :
    DECAY.tank.byTime.long;

  const tankDecay =
    temperatureDecayMultiplier(rawWater.temperatureC, tankTimeDecay)
    * DECAY.tank.byCondition[storageTank.condition]
    * DECAY.tank.byCover[storageTank.cover];

  const tankFRC = Math.max(0, treatmentFRC * tankDecay);

  const tankWarnings: string[] = [];
  if (storageTank.condition === 'dirty') tankWarnings.push('Dirty tank adds contamination risk and accelerates chlorine loss.');
  if (storageTank.cover === 'open') tankWarnings.push('Open tank allows direct contamination and UV/photolytic chlorine loss.');

  stages.push({
    stageId: 'tank',
    stageName: 'Storage Tank',
    frcMgL: tankFRC,
    microbialRisk: getMicrobialRisk(rawWater.contamination, tankFRC, { supplyMode: distribution.supplyMode }),
    chemistryRisk: storageTank.condition === 'dirty' ? 'high' : storageTank.condition === 'variable' ? 'moderate' : 'low',
    tasteOdour: getTasteOdour(tankFRC, acceptability.tasteThresholdMgL),
    interpretation: `After ${storageTank.residenceTimeHours}h in a ${storageTank.condition} tank, FRC is ${tankFRC.toFixed(2)} mg/L.`,
    warnings: tankWarnings,
  });

  // ── Stage 4: Distribution Network ───────────────────────────────────────
  const distDecay =
    temperatureDecayMultiplier(rawWater.temperatureC, DECAY.distribution.byLength[distribution.networkLength])
    * DECAY.distribution.byPipe[distribution.pipeCondition]
    * DECAY.distribution.bySupply[distribution.supplyMode]
    * DECAY.distribution.byPressure[distribution.pressure];

  const distFRC = Math.max(0, tankFRC * distDecay);

  const tapstandFRC = {
    near: clamp(distFRC * TAPSTAND_POSITION_FACTOR.near, 0, 10),
    middle: clamp(distFRC * TAPSTAND_POSITION_FACTOR.middle, 0, 10),
    far: clamp(distFRC * TAPSTAND_POSITION_FACTOR.far, 0, 10),
  };

  const distWarnings: string[] = [];
  if (distribution.supplyMode !== 'continuous') distWarnings.push('Intermittent supply increases recontamination risk when pipes are empty or under low pressure.');
  if (distribution.pressure === 'negativeEvents') distWarnings.push('Negative pressure events allow ingress of external contaminants into the pipe network.');
  if (distribution.pipeCondition === 'frequentBreaks') distWarnings.push('Frequent pipe breaks create pathways for soil and surface water contamination.');

  stages.push({
    stageId: 'distribution',
    stageName: 'Distribution Network',
    frcMgL: distFRC,
    microbialRisk: getMicrobialRisk(rawWater.contamination, distFRC, {
      pipeCondition: distribution.pipeCondition,
      supplyMode: distribution.supplyMode,
      pressure: distribution.pressure,
    }),
    chemistryRisk: distribution.pipeCondition === 'frequentBreaks' ? 'high' : distribution.pipeCondition === 'minorLeaks' ? 'moderate' : 'low',
    tasteOdour: getTasteOdour(distFRC, acceptability.tasteThresholdMgL),
    interpretation: `Network reduces FRC to ${distFRC.toFixed(2)} mg/L at mid-network. Near tapstand: ${tapstandFRC.near.toFixed(2)}, far: ${tapstandFRC.far.toFixed(2)} mg/L.`,
    warnings: distWarnings,
  });

  // ── Stage 5: Tapstand ────────────────────────────────────────────────────
  const selectedTapFRC = tapstandFRC[tapstand.position];

  stages.push({
    stageId: 'tapstand',
    stageName: 'Tapstand',
    frcMgL: selectedTapFRC,
    microbialRisk: getMicrobialRisk(rawWater.contamination, selectedTapFRC, {
      pipeCondition: distribution.pipeCondition,
      supplyMode: distribution.supplyMode,
    }),
    chemistryRisk: 'low',
    tasteOdour: getTasteOdour(selectedTapFRC, acceptability.tasteThresholdMgL),
    interpretation: `At the ${tapstand.position} tapstand, FRC is ${selectedTapFRC.toFixed(2)} mg/L.`,
    warnings: selectedTapFRC < 0.2 ? ['FRC below WHO minimum residual guideline of 0.2 mg/L at point of delivery.'] : [],
  });

  // ── Stage 6: Collection ──────────────────────────────────────────────────
  const journeyDecay = Math.exp(-collection.journeyTimeMin * DECAY.collection.decayRatePerMin);
  const collectFRC = Math.max(
    0,
    selectedTapFRC
    * journeyDecay
    * DECAY.collection.byContainer[collection.containerType]
    * DECAY.collection.byCleanliness[collection.containerCleanliness]
  );

  const altSourceFraction = collection.alternativeSourceUsePct / 100;

  stages.push({
    stageId: 'collection',
    stageName: 'Collection',
    frcMgL: collectFRC,
    microbialRisk: getMicrobialRisk(rawWater.contamination, collectFRC, {
      containerCleanliness: collection.containerCleanliness,
      containerType: collection.containerType,
      usesAlternativeSource: altSourceFraction > 0.2,
    }),
    chemistryRisk: 'low',
    tasteOdour: getTasteOdour(collectFRC, acceptability.tasteThresholdMgL),
    interpretation: `After a ${collection.journeyTimeMin}-minute journey in a ${collection.containerType} container, FRC is ${collectFRC.toFixed(2)} mg/L.${altSourceFraction > 0 ? ` ${collection.alternativeSourceUsePct}% of households use an alternative (potentially unsafe) source.` : ''}`,
    warnings: [
      ...(collection.containerCleanliness === 'dirty' ? ['Dirty containers introduce contamination at the point of collection.'] : []),
      ...(altSourceFraction > 0.3 ? [`${collection.alternativeSourceUsePct}% of households bypass the chlorinated system entirely.`] : []),
    ],
  });

  // ── Stage 7: Household Storage ───────────────────────────────────────────
  const cupDippingFactor = household.cupDippingPct > 50 ? DECAY.household.byCupDipping : 1.0;

  // Safe storage proportion: blend between narrow-neck and open-bucket container factors
  const safeStorageFraction = household.safeStoragePct / 100;
  const containerDecay = safeStorageFraction * DECAY.household.byContainer.narrowNeck
    + (1 - safeStorageFraction) * DECAY.household.byContainer.openBucket;

  const storageDecay = Math.exp(-household.storageDurationHours * DECAY.household.decayRatePerHour);
  const householdFRC = Math.max(
    0,
    collectFRC
    * storageDecay
    * containerDecay
    * cupDippingFactor
  );

  const hhWarnings: string[] = [];
  if (household.storageDurationHours > 12)
    hhWarnings.push('Long storage duration (>12h) leads to significant residual loss.');
  if (household.cupDippingPct > 50)
    hhWarnings.push('Cup dipping into stored water introduces contamination with each withdrawal.');

  stages.push({
    stageId: 'household',
    stageName: 'Household Storage',
    frcMgL: householdFRC,
    microbialRisk: getMicrobialRisk(rawWater.contamination, householdFRC, {
      storageDurationHours: household.storageDurationHours,
      cupDippingPct: household.cupDippingPct,
    }),
    chemistryRisk: 'low',
    tasteOdour: getTasteOdour(householdFRC, acceptability.tasteThresholdMgL),
    interpretation: `After ${household.storageDurationHours}h of storage, median household FRC is estimated at ${householdFRC.toFixed(2)} mg/L.`,
    warnings: hhWarnings,
  });

  // ── Stage 8: Consumption ─────────────────────────────────────────────────
  const households = generateHouseholds(inputs, tapstandFRC, collectFRC, chlorineDemand);
  const protectedCount = households.filter(h => h.protected).length;
  const veryLowCount = households.filter(h => h.frcAtConsumptionMgL < 0.1).length;
  const sortedFRC = [...households.map(h => h.frcAtConsumptionMgL)].sort((a, b) => a - b);
  const medianFRC = sortedFRC[Math.floor(sortedFRC.length / 2)];
  const pctProtected = Math.round((protectedCount / households.length) * 100);
  const pctVeryLow = Math.round((veryLowCount / households.length) * 100);

  const consumptionInterpretation = buildConsumptionInterpretation(
    selectedTapFRC, pctProtected, household, collection, inputs
  );

  stages.push({
    stageId: 'consumption',
    stageName: 'Consumption',
    frcMgL: medianFRC,
    microbialRisk: getMicrobialRisk(rawWater.contamination, medianFRC, {
      storageDurationHours: household.storageDurationHours,
      cupDippingPct: household.cupDippingPct,
      usesAlternativeSource: altSourceFraction > 0.2,
    }),
    chemistryRisk: 'low',
    tasteOdour: getTasteOdour(medianFRC, acceptability.tasteThresholdMgL),
    interpretation: consumptionInterpretation,
    warnings: pctProtected < 50 ? ['Fewer than 50% of households have adequate FRC at point of consumption.'] : [],
  });

  return {
    stages,
    households,
    tapstandFRC,
    summary: {
      pctProtected,
      pctVeryLow,
      medianFRC,
      tasteOdourConcern: getTasteOdour(medianFRC, acceptability.tasteThresholdMgL),
      interpretation: consumptionInterpretation,
    },
  };
}

function buildConsumptionInterpretation(
  tapstandFRC: number,
  pctProtected: number,
  household: SimulationInputs['household'],
  collection: SimulationInputs['collection'],
  inputs: SimulationInputs
): string {
  const parts: string[] = [];

  parts.push(`Tapstand FRC is ${tapstandFRC.toFixed(2)} mg/L, but only ${pctProtected}% of households retain ≥0.2 mg/L at consumption.`);

  const drivers: string[] = [];
  if (household.storageDurationHours > 8) drivers.push('long storage times');
  if (household.cupDippingPct > 30) drivers.push('cup dipping during withdrawal');
  if (household.safeStoragePct < 50) drivers.push('unsafe storage containers');
  if (collection.containerCleanliness === 'dirty') drivers.push('dirty collection containers');
  if (collection.alternativeSourceUsePct > 20) drivers.push(`${collection.alternativeSourceUsePct}% using alternative sources`);
  if (inputs.distribution.supplyMode !== 'continuous') drivers.push('intermittent supply');

  if (drivers.length > 0) {
    parts.push(`Main drivers of residual loss: ${drivers.join(', ')}.`);
  }

  if (pctProtected >= 80) {
    parts.push('Most households have adequate protection at point of consumption.');
  } else if (pctProtected >= 50) {
    parts.push('Protection is partial — a higher tapstand FRC target or improved household practices may be needed.');
  } else {
    parts.push('Household-level protection is low. A significantly higher tapstand FRC target and improved storage practices are needed.');
  }

  return parts.join(' ');
}
