// All simulation constants live here so they can be tuned without touching model logic.

export const CHLORINE_DEMAND = {
  base: {
    low: 0.2,
    medium: 0.4,
    high: 0.7,
  },
  turbidity: {
    above5: 0.1,
    above10: 0.2,
    above20: 0.15,
  },
  pH: {
    above8: 0.1,
    above8_5: 0.15,
  },
};

// FRC decay multipliers per stage factor
export const DECAY = {
  tank: {
    byTime: {
      short: 0.97,   // 0-2h
      medium: 0.90,  // 2-8h
      long: 0.78,    // 8-24h
    },
    byCondition: {
      clean: 1.0,
      variable: 0.93,
      dirty: 0.82,
    },
    byCover: {
      covered: 1.0,
      partial: 0.96,
      open: 0.90,
    },
  },
  distribution: {
    byLength: {
      short: 0.98,
      medium: 0.93,
      long: 0.82,
    },
    byPipe: {
      good: 1.0,
      minorLeaks: 0.94,
      frequentBreaks: 0.82,
    },
    bySupply: {
      continuous: 1.0,
      dailyIntermittent: 0.88,
      irregularIntermittent: 0.74,
    },
    byPressure: {
      positive: 1.0,
      low: 0.95,
      negativeEvents: 0.84,
    },
  },
  // Extra decay from collection journey
  collection: {
    // Exponential decay rate per minute of journey (k in e^-kt)
    decayRatePerMin: 0.004,
    byContainer: {
      narrowNeck: 1.0,
      coveredBucket: 0.97,
      openBucket: 0.88,
      mixed: 0.93,
    },
    byCleanliness: {
      clean: 1.0,
      variable: 0.95,
      dirty: 0.85,
    },
  },
  household: {
    // Exponential decay rate per hour of storage (k in e^-kt)
    // At k=0.022: 6h → 0.88, 12h → 0.77, 24h → 0.59, 48h → 0.35
    decayRatePerHour: 0.022,
    byContainer: {
      narrowNeck: 0.98,
      coveredBucket: 0.94,
      openBucket: 0.78,
      mixed: 0.88,
    },
    byCleanliness: {
      clean: 1.0,
      variable: 0.93,
      dirty: 0.80,
    },
    byCupDipping: 0.88,      // additional multiplier when cup dipping is prevalent (>50%)
  },
  temperature: {
    // Temperature scaling — multiplier on decay rate
    perDegreeAbove25: 0.012,
  },
};

// Position multipliers: tapstand FRC relative to the mid-network distribution FRC
// near = better than mid-network (closer to tank), far = worse (end of line)
export const TAPSTAND_POSITION_FACTOR = {
  near: 1.15,
  middle: 1.00,
  far: 0.80,
};

// Microbial risk scoring
export const MICROBIAL_RISK = {
  rawScore: {
    low: 1,
    medium: 2,
    high: 3,
  },
  modifiers: {
    frcBelow02: +1,
    frcAbove02: -1,
    intermittentSupply: +1,
    poorPipes: +1,
    negativePressure: +1,
    dirtyContainer: +1,
    openContainer: +1,
    cupDipping: +1,
    longStorage: +1,       // storage > 12h
    alternativeSource: +1,
    continuousSupply: -1,
    safeContainer: -1,
    shortStorage: -1,      // storage < 4h
  },
  thresholds: {
    lower: 2,
    higher: 4,
  },
};

// Taste/odour thresholds (mg/L FRC)
export const TASTE_ODOUR = {
  low: 0.2,
  possible: 1.0,
  high: 1.5,
};

// Contact time adjustment
export const CONTACT_TIME = {
  minimumEffective: 15,      // minutes
  penaltyBelow15: 0.25,      // FRC reduction if contact time insufficient
};

// Household variability — deterministic spread across 200 households
// Each attribute cycles/distributes across the population in fixed proportions
export const HOUSEHOLD_POPULATION = {
  count: 200,
  tapstandDistribution: {
    near: 0.25,
    middle: 0.45,
    far: 0.30,
  },
  storageDurationSpread: {
    minMultiplier: 0.4,   // shortest household stores this fraction of the input value
    maxMultiplier: 2.0,   // longest household stores this multiple (capped at 48h)
  },
};
