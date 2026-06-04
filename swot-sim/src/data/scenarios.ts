import type { Scenario } from '../types';

export const DEFAULT_INPUTS: Scenario['inputs'] = {
  rawWater: {
    contamination: 'medium',
    turbidityNTU: 5,
    pH: 7.5,
    temperatureC: 25,
    chlorineDemand: 'medium',
  },
  treatment: {
    chlorineDoseMgL: 1.2,
    contactTimeMin: 30,
    chlorinatorReliabilityPct: 95,
  },
  storageTank: {
    residenceTimeHours: 4,
    condition: 'variable',
    cover: 'covered',
  },
  distribution: {
    networkLength: 'medium',
    pipeCondition: 'minorLeaks',
    supplyMode: 'dailyIntermittent',
    pressure: 'low',
  },
  tapstand: {
    position: 'middle',
  },
  collection: {
    containerType: 'mixed',
    containerCleanliness: 'variable',
    journeyTimeMin: 15,
    alternativeSourceUsePct: 0,
  },
  household: {
    storageDurationHours: 12,
    safeStoragePct: 50,
    cupDippingPct: 40,
  },
  acceptability: {
    tasteThresholdMgL: 1.5,
  },
};

export const SCENARIOS: Scenario[] = [
  {
    id: 'default',
    name: 'Default',
    description: 'A typical humanitarian piped water system with moderate conditions.',
    teachingPoint: '',
    inputs: DEFAULT_INPUTS,
  },
  {
    id: 'stable_borehole',
    name: 'Stable borehole system',
    description: 'Low turbidity, reliable supply, good pipe condition, mostly safe storage.',
    teachingPoint: 'Basic chlorination can perform well when the system and household conditions are favourable.',
    inputs: {
      rawWater: {
        contamination: 'low',
        turbidityNTU: 2,
        pH: 7.2,
        temperatureC: 22,
        chlorineDemand: 'low',
      },
      treatment: {
        chlorineDoseMgL: 0.8,
        contactTimeMin: 30,
        chlorinatorReliabilityPct: 95,
      },
      storageTank: {
        residenceTimeHours: 2,
        condition: 'clean',
        cover: 'covered',
      },
      distribution: {
        networkLength: 'short',
        pipeCondition: 'good',
        supplyMode: 'continuous',
        pressure: 'positive',
      },
      tapstand: {
        position: 'middle',
      },
      collection: {
        containerType: 'narrowNeck',
        containerCleanliness: 'clean',
        journeyTimeMin: 5,
        alternativeSourceUsePct: 0,
      },
      household: {
        storageDurationHours: 6,
        safeStoragePct: 80,
        cupDippingPct: 10,
      },
      acceptability: {
        tasteThresholdMgL: 1.5,
      },
    },
  },
  {
    id: 'high_chlorine_demand',
    name: 'High chlorine demand',
    description: 'Higher turbidity, higher temperature, higher chlorine demand from raw water.',
    teachingPoint: 'The same chlorine dose may produce lower residual when raw water quality changes.',
    inputs: {
      rawWater: {
        contamination: 'medium',
        turbidityNTU: 18,
        pH: 7.8,
        temperatureC: 32,
        chlorineDemand: 'high',
      },
      treatment: {
        chlorineDoseMgL: 1.0,
        contactTimeMin: 30,
        chlorinatorReliabilityPct: 90,
      },
      storageTank: {
        residenceTimeHours: 4,
        condition: 'variable',
        cover: 'covered',
      },
      distribution: {
        networkLength: 'medium',
        pipeCondition: 'minorLeaks',
        supplyMode: 'dailyIntermittent',
        pressure: 'low',
      },
      tapstand: {
        position: 'far',
      },
      collection: {
        containerType: 'mixed',
        containerCleanliness: 'variable',
        journeyTimeMin: 15,
        alternativeSourceUsePct: 10,
      },
      household: {
        storageDurationHours: 12,
        safeStoragePct: 50,
        cupDippingPct: 40,
      },
      acceptability: {
        tasteThresholdMgL: 1.5,
      },
    },
  },
  {
    id: 'intermittent_supply',
    name: 'Intermittent supply and damaged pipes',
    description: 'Daily intermittent supply, low pressure, pipe leaks.',
    teachingPoint: 'Distribution conditions can increase contamination risk even when treatment is functioning.',
    inputs: {
      rawWater: {
        contamination: 'medium',
        turbidityNTU: 5,
        pH: 7.5,
        temperatureC: 25,
        chlorineDemand: 'medium',
      },
      treatment: {
        chlorineDoseMgL: 1.2,
        contactTimeMin: 30,
        chlorinatorReliabilityPct: 90,
      },
      storageTank: {
        residenceTimeHours: 6,
        condition: 'variable',
        cover: 'covered',
      },
      distribution: {
        networkLength: 'long',
        pipeCondition: 'frequentBreaks',
        supplyMode: 'irregularIntermittent',
        pressure: 'negativeEvents',
      },
      tapstand: {
        position: 'far',
      },
      collection: {
        containerType: 'mixed',
        containerCleanliness: 'variable',
        journeyTimeMin: 20,
        alternativeSourceUsePct: 25,
      },
      household: {
        storageDurationHours: 12,
        safeStoragePct: 50,
        cupDippingPct: 40,
      },
      acceptability: {
        tasteThresholdMgL: 1.5,
      },
    },
  },
  {
    id: 'poor_household_storage',
    name: 'Poor household storage',
    description: 'Adequate tapstand FRC, but long household storage, wide-mouth containers, and cup dipping.',
    teachingPoint: 'Household storage can drive loss of residual and recontamination.',
    inputs: {
      rawWater: {
        contamination: 'medium',
        turbidityNTU: 4,
        pH: 7.3,
        temperatureC: 25,
        chlorineDemand: 'medium',
      },
      treatment: {
        chlorineDoseMgL: 1.5,
        contactTimeMin: 30,
        chlorinatorReliabilityPct: 95,
      },
      storageTank: {
        residenceTimeHours: 3,
        condition: 'clean',
        cover: 'covered',
      },
      distribution: {
        networkLength: 'medium',
        pipeCondition: 'good',
        supplyMode: 'continuous',
        pressure: 'positive',
      },
      tapstand: {
        position: 'middle',
      },
      collection: {
        containerType: 'openBucket',
        containerCleanliness: 'variable',
        journeyTimeMin: 20,
        alternativeSourceUsePct: 5,
      },
      household: {
        storageDurationHours: 36,
        safeStoragePct: 10,
        cupDippingPct: 80,
      },
      acceptability: {
        tasteThresholdMgL: 1.5,
      },
    },
  },
  {
    id: 'taste_odour',
    name: 'Taste and odour constraint',
    description: 'Higher dose improves residual but the taste threshold is low.',
    teachingPoint: 'Chlorination targets must balance protection and acceptability.',
    inputs: {
      rawWater: {
        contamination: 'medium',
        turbidityNTU: 5,
        pH: 7.5,
        temperatureC: 25,
        chlorineDemand: 'medium',
      },
      treatment: {
        chlorineDoseMgL: 2.5,
        contactTimeMin: 30,
        chlorinatorReliabilityPct: 95,
      },
      storageTank: {
        residenceTimeHours: 4,
        condition: 'variable',
        cover: 'covered',
      },
      distribution: {
        networkLength: 'medium',
        pipeCondition: 'minorLeaks',
        supplyMode: 'dailyIntermittent',
        pressure: 'low',
      },
      tapstand: {
        position: 'far',
      },
      collection: {
        containerType: 'mixed',
        containerCleanliness: 'variable',
        journeyTimeMin: 15,
        alternativeSourceUsePct: 0,
      },
      household: {
        storageDurationHours: 12,
        safeStoragePct: 50,
        cupDippingPct: 40,
      },
      acceptability: {
        tasteThresholdMgL: 0.8,
      },
    },
  },
];
