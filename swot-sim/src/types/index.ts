export type ContaminationLevel = 'low' | 'medium' | 'high';
export type TankCondition = 'clean' | 'variable' | 'dirty';
export type TankCover = 'covered' | 'partial' | 'open';
export type NetworkLength = 'short' | 'medium' | 'long';
export type PipeCondition = 'good' | 'minorLeaks' | 'frequentBreaks';
export type SupplyMode = 'continuous' | 'dailyIntermittent' | 'irregularIntermittent';
export type PressureCondition = 'positive' | 'low' | 'negativeEvents';
export type ContainerType = 'narrowNeck' | 'coveredBucket' | 'openBucket' | 'mixed';
export type CleanlinessLevel = 'clean' | 'variable' | 'dirty';
export type WaterAvailability = 'sufficient' | 'rationed' | 'frequentShortages';
export type TapstandPosition = 'near' | 'middle' | 'far';

export type MicrobialRisk = 'lower' | 'moderate' | 'higher';
export type ChemistryRisk = 'low' | 'moderate' | 'high';
export type TasteOdour = 'none' | 'low' | 'possible' | 'high';

export type SimulationInputs = {
  rawWater: {
    contamination: ContaminationLevel;
    turbidityNTU: number;
    pH: number;
    temperatureC: number;
    chlorineDemand: ContaminationLevel;
  };
  treatment: {
    chlorineDoseMgL: number;
    contactTimeMin: number;
    chlorinatorReliabilityPct: number;
  };
  storageTank: {
    residenceTimeHours: number;
    condition: TankCondition;
    cover: TankCover;
  };
  distribution: {
    networkLength: NetworkLength;
    pipeCondition: PipeCondition;
    supplyMode: SupplyMode;
    pressure: PressureCondition;
  };
  tapstand: {
    position: TapstandPosition;
  };
  collection: {
    containerType: ContainerType;
    containerCleanliness: CleanlinessLevel;
    journeyTimeMin: number;
    alternativeSourceUsePct: number;
  };
  household: {
    storageDurationHours: number;
    safeStoragePct: number;
    cupDippingPct: number;
  };
  acceptability: {
    tasteThresholdMgL: number;
  };
};

export type StageOutput = {
  stageId: string;
  stageName: string;
  frcMgL: number | null;
  microbialRisk: MicrobialRisk;
  chemistryRisk: ChemistryRisk;
  tasteOdour: TasteOdour;
  interpretation: string;
  warnings: string[];
};

export type HouseholdOutcome = {
  id: number;
  tapstandPosition: TapstandPosition;
  storageDurationHours: number;
  containerType: ContainerType;
  containerCleanliness: CleanlinessLevel;
  usesAlternativeSource: boolean;
  cupDipping: boolean;
  frcAtConsumptionMgL: number;
  protected: boolean;
  microbialRisk: MicrobialRisk;
};

export type SimulationResult = {
  stages: StageOutput[];
  households: HouseholdOutcome[];
  tapstandFRC: { near: number; middle: number; far: number };
  summary: {
    pctProtected: number;
    pctVeryLow: number;
    medianFRC: number;
    tasteOdourConcern: TasteOdour;
    interpretation: string;
  };
};

export type SwotResult = {
  currentTapstandFRC: number;
  currentPctProtected: number;
  suggestedTargetMin: number;
  suggestedTargetMax: number;
  expectedPctProtected: number;
  tasteOdourConcern: TasteOdour;
  achievable: boolean;
};

export type Scenario = {
  id: string;
  name: string;
  description: string;
  teachingPoint: string;
  inputs: SimulationInputs;
};
