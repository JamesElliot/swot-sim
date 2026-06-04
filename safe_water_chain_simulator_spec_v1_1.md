# Safe Water Chain Simulator  
## Product Specification and Development Plan  
### Prototype specification for LLM-assisted development

**Version:** 1.1  
**Primary audience:** NGO WASH staff, WASH engineers, water quality officers, and programme managers  
**Primary purpose:** Training and capacity building  
**Prototype scope:** Linear safe-water-chain simulator with live water quality changes  

---

## 1. Summary

The Safe Water Chain Simulator is a lightweight web app for training NGO WASH staff on chlorination and water quality risk management in humanitarian water supply systems.

The first prototype should be simple and visual. It should show a linear water chain from raw water source to household consumption. Users adjust system and behavioural parameters. The app immediately updates water quality at each stage.

The simulator should help users understand that:

- water quality changes at each stage of the safe water chain;
- free residual chlorine (FRC) at the tapstand is not the same as FRC at household consumption;
- raw water chemistry, microbial contamination, chlorination, distribution, collection, and storage all affect final water safety;
- different households using the same system can have different outcomes;
- SWOT is useful because it helps translate monitoring data into context-specific chlorination targets.

This is not a game. It is a practical training simulator.

---

## 2. Design principle

The prototype should feel like an interactive technical diagram, not a management game.

The central interface should be a left-to-right visualisation:

```text
Raw Water Source → Treatment → Storage Tank → Distribution → Tapstand → Collection → Household Storage → Consumption
```

Each stage displays four headline water quality indicators:

1. **Raw water chemistry / chlorine demand**
2. **Microbiological quality**
3. **Free residual chlorine**
4. **Taste and odour acceptability**

When the user changes a parameter, the values and risk colours update immediately along the chain.

---

## 3. Training objectives

The app should help NGO staff understand:

1. why chlorination needs to be managed across the full water chain;
2. why household stored water may be unsafe even if tapstand water is chlorinated;
3. how raw water quality affects chlorine demand;
4. how pH, turbidity, temperature, and time affect chlorine persistence;
5. how intermittent supply and pipe damage increase recontamination risk;
6. how collection and storage behaviours influence household water safety;
7. why taste and odour can constrain chlorination targets;
8. why SWOT uses paired tapstand–household monitoring to estimate context-specific FRC targets.

---

## 4. Evidence basis

The prototype should be evidence-informed but deliberately simplified.

Key evidence and guidance sources to reflect in the app:

- WHO guidance that chlorination should maintain residual disinfectant through the distribution system, commonly using **≥0.2 mg/L FRC** as a minimum residual target at delivery/consumption where chlorine is used.  
  Source: WHO, *Guidelines for Drinking-water Quality*, chlorine residual discussion: https://www.ncbi.nlm.nih.gov/books/NBK579467/

- Sphere humanitarian standards use FRC as a core operational water quality indicator, with target ranges depending on context and risk.  
  Source: Sphere Handbook, WASH standard on water quality: https://handbook.spherestandards.org/

- Aquaya/GiveWell in-line chlorination monitoring guidance identifies required indicators including FRC at waterpoints, FRC in household stored water, E. coli at waterpoints and households, waterpoint functionality, chlorinator functionality, and household water treatment/storage variables.

- The IWW Burkina Faso monitoring plan defines SWOT as a data-driven method for using paired tapstand–household monitoring to estimate tapstand FRC targets likely to achieve **≥0.2 mg/L FRC at point of consumption**.

- Household water recontamination is affected by storage duration, container type, container cleanliness, and water handling practices.  
  Example source: Wright et al. 2004, *Household drinking water in developing countries: a systematic review of microbiological contamination between source and point-of-use*: https://doi.org/10.1111/j.1365-3156.2004.01318.x

- Intermittent supply and low/negative pressure can increase contamination risk in piped systems.  
  Example source: Kumpel and Nelson 2016, *Intermittent water supply: prevalence, practice, and microbial water quality*: https://doi.org/10.1021/acs.est.5b03973

The app must include an **Assumptions and limitations** panel explaining that the calculations are illustrative and not valid for operational dosing decisions.

---

## 5. Prototype scope

### In scope for Version 0.1

The first prototype should include:

- linear safe-water-chain visualisation;
- user-adjustable input parameters;
- stage-by-stage water quality outputs;
- household variability display;
- simple SWOT target demonstration;
- assumptions/evidence panel;
- all logic client-side;
- no login, backend, database, or uploaded datasets.

### Out of scope for Version 0.1

Do not include:

- weekly cycles;
- random events;
- scoring;
- role-play;
- donor visit scenarios;
- operational budget management;
- hydraulic modelling;
- real-time sensor integration;
- model calibration from real project data;
- actual operational chlorine dose recommendations.

---

## 6. User interface

## 6.1 Main layout

The page should contain four main zones.

### A. Header

Includes:

- app name: **Safe Water Chain Simulator**
- subtitle: **Explore how water quality changes from source to household consumption**
- scenario selector
- reset button
- assumptions button

### B. Control panel

Position: left side or collapsible side drawer.

Grouped sliders/toggles:

1. raw water quality;
2. chlorination;
3. storage and distribution;
4. tapstand and collection;
5. household storage;
6. acceptability.

### C. Linear water chain visualisation

Position: centre.

Each stage is represented as a card/node connected by arrows.

Each card shows:

- stage name;
- icon;
- FRC value;
- E. coli / microbial risk category;
- chemistry/chlorine demand indicator;
- taste and odour indicator;
- overall risk colour.

### D. Results panel

Position: right side or below diagram.

Shows:

- percentage of households with FRC ≥0.2 mg/L;
- percentage with FRC <0.1 mg/L;
- median household FRC;
- household microbial risk distribution;
- predicted taste/odour concern;
- plain-language interpretation.

---

## 7. Water chain stages

The app should include the following stages.

---

## 7.1 Raw Water Source

Examples:

- borehole;
- spring;
- surface water;
- mixed/unknown source.

Inputs:

- raw microbial contamination: low / medium / high;
- turbidity: 0–50 NTU;
- pH: 6.0–9.0;
- temperature: 10–35°C;
- organic load/chlorine demand: low / medium / high.

Outputs:

- baseline microbial risk;
- estimated chlorine demand;
- warning if turbidity is high;
- warning if pH reduces chlorination effectiveness.

Visual indicators:

- turbidity badge;
- pH badge;
- source risk colour.

---

## 7.2 Treatment / Chlorination

Inputs:

- chlorine dose: 0–3 mg/L;
- contact time: 0–60 minutes;
- chlorinator reliability: 0–100%;
- chlorine stock status: full / low / stockout.

Outputs:

- estimated FRC after initial demand;
- microbial inactivation category;
- taste/odour risk if FRC is high;
- warning if contact time is low.

Prototype logic:

```text
Initial FRC = Chlorine dose - chlorine demand adjustment
```

Then cap at minimum 0.

---

## 7.3 Storage Tank

Inputs:

- tank residence time: 0–24 hours;
- tank condition: clean / variable / dirty;
- tank cover: covered / partially covered / open;
- cleaning frequency: monthly / quarterly / rarely.

Outputs:

- FRC after tank storage;
- contamination risk added by tank condition;
- taste/odour risk carried forward.

Prototype logic:

```text
Tank FRC = Treatment FRC × tank decay factor
```

Decay factor affected by:

- time;
- temperature;
- tank cleanliness;
- pH.

---

## 7.4 Distribution Network

Inputs:

- network length: short / medium / long;
- pipe condition: good / minor leaks / frequent breaks;
- supply mode: continuous / daily intermittent / irregular intermittent;
- pressure condition: positive / low pressure / negative-pressure events.

Outputs:

- FRC at near, middle, and far tapstands;
- microbial ingress risk;
- distribution reliability warning.

Prototype logic:

```text
Tapstand FRC = Tank FRC × network decay factor
```

Network risk increases when:

- supply is intermittent;
- pipe condition is poor;
- pressure is low or negative;
- FRC is low.

---

## 7.5 Tapstand

Inputs:

- tapstand location: near / middle / far;
- tapstand functionality: functional / intermittent / frequently dry;
- queuing time: 0–120 minutes;
- observed cleanliness: clean / muddy / wastewater nearby.

Outputs:

- FRC at selected tapstand;
- microbial risk at point of collection;
- practical service reliability indicator.

Display should also show all three representative tapstand values:

| Tapstand | Example |
|---|---|
| Near | Close to tank |
| Middle | Mid-network |
| Far | End of line |

---

## 7.6 Collection

Inputs:

- collection container: narrow-neck jerrycan / covered bucket / open bucket / mixed;
- container cleanliness: clean / variable / dirty;
- collection journey time: 0–60 minutes;
- proportion using alternative unsafe source: 0–100%.

Outputs:

- FRC at start of household storage;
- contamination risk from collection;
- proportion bypassing chlorinated system.

---

## 7.7 Household Storage

Inputs:

- storage duration: 0–48 hours;
- storage container type: covered narrow-neck / covered wide-mouth / uncovered;
- cleaning frequency: daily / weekly / rarely;
- water withdrawal method: tap/spigot / pouring / cup dipping;
- household water availability: sufficient / rationed / frequent shortages.

Outputs:

- household stored-water FRC distribution;
- microbial risk at point of consumption;
- proportion of households with FRC ≥0.2 mg/L;
- proportion of households with no detectable residual.

Prototype logic:

```text
Household FRC = Tapstand FRC × household decay factor
```

Decay factor affected by:

- storage duration;
- temperature;
- container type;
- cleanliness;
- handling method.

---

## 7.8 Consumption

Final outputs:

- median household FRC;
- household FRC range;
- percentage protected;
- microbial risk category;
- taste and odour concern category;
- interpretation.

Example interpretation:

> Tapstand FRC is adequate, but only 48% of households retain at least 0.2 mg/L at consumption. Long storage times and unsafe containers are the main drivers of residual loss.

---

## 8. User-adjustable parameters

The prototype should expose the following controls.

| Group | Parameter | Control type | Default |
|---|---|---:|---:|
| Raw water | Turbidity | Slider 0–50 NTU | 5 |
| Raw water | pH | Slider 6–9 | 7.5 |
| Raw water | Temperature | Slider 10–35°C | 25 |
| Raw water | Microbial contamination | Select | Medium |
| Raw water | Chlorine demand | Select | Medium |
| Treatment | Chlorine dose | Slider 0–3 mg/L | 1.0 |
| Treatment | Contact time | Slider 0–60 min | 30 |
| Treatment | Chlorinator reliability | Slider 0–100% | 95 |
| Storage | Tank residence time | Slider 0–24 h | 4 |
| Storage | Tank condition | Select | Variable |
| Distribution | Network length | Select | Medium |
| Distribution | Pipe condition | Select | Minor leaks |
| Distribution | Supply mode | Select | Daily intermittent |
| Distribution | Pressure | Select | Low pressure |
| Tapstand | Tapstand position | Select | Far |
| Collection | Container type | Select | Mixed |
| Collection | Container cleanliness | Select | Variable |
| Collection | Journey time | Slider 0–60 min | 15 |
| Household | Storage duration | Slider 0–48 h | 12 |
| Household | Safe storage proportion | Slider 0–100% | 50 |
| Household | Cup dipping proportion | Slider 0–100% | 40 |
| Acceptability | Taste threshold | Slider 0.5–2.5 mg/L | 1.5 |

---

## 9. Core calculations

The prototype should use transparent rule-based calculations.

This is a teaching model, not a predictive model.

## 9.1 Chlorine demand

Example formula:

```text
chlorineDemand =
  baseDemand
  + turbidityAdjustment
  + pHAdjustment
  + organicLoadAdjustment
```

Example adjustments:

| Condition | Adjustment |
|---|---:|
| Low chlorine demand | 0.2 mg/L |
| Medium chlorine demand | 0.4 mg/L |
| High chlorine demand | 0.7 mg/L |
| Turbidity >5 NTU | +0.1 mg/L |
| Turbidity >10 NTU | +0.2 mg/L |
| pH >8.0 | +0.1 mg/L |

---

## 9.2 Stage FRC decay

Each stage applies a decay multiplier.

Example:

```text
stageFRC = previousFRC × decayFactor
```

Example decay factors:

| Factor | Better condition | Worse condition |
|---|---:|---:|
| Short storage | 0.95 | — |
| Long storage | — | 0.60 |
| Cool temperature | 0.95 | — |
| Hot temperature | — | 0.75 |
| Clean container | 0.90 | — |
| Dirty container | — | 0.55 |
| Continuous supply | 0.95 | — |
| Intermittent supply | — | 0.75 |

Values should be configured in a single `modelConfig.ts` or `modelConfig.json` file so they can be revised later.

---

## 9.3 Microbial risk

Use rule-based categories.

### Raw water microbial score

| Raw contamination | Score |
|---|---:|
| Low | 1 |
| Medium | 2 |
| High | 3 |

### Risk modifiers

Increase risk when:

- FRC <0.2 mg/L;
- pipe condition is poor;
- supply is intermittent;
- pressure is low/negative;
- container is dirty;
- container is uncovered;
- cup dipping is common;
- storage duration is long;
- household uses alternative source.

Decrease risk when:

- FRC ≥0.2 mg/L;
- container is safe;
- storage duration is short;
- supply is continuous.

Final categories:

| Score | Category |
|---|---|
| 0–1 | Lower risk |
| 2–3 | Moderate risk |
| 4+ | Higher risk |

---

## 9.4 Taste and odour

Taste and odour concern should depend on FRC at point of collection and household level.

Example:

| FRC | Taste/odour category |
|---:|---|
| <0.2 mg/L | None, but may be unsafe |
| 0.2–1.0 mg/L | Low concern |
| 1.0–1.5 mg/L | Possible concern |
| >1.5 mg/L | Higher concern |

The user should be able to adjust the taste threshold to represent different contexts.

---

## 10. Household variability

Even in the simple prototype, the app should simulate household variation.

Generate 100–200 virtual households.

Each household varies by:

- tapstand distance;
- storage duration;
- container type;
- container cleanliness;
- handling behaviour;
- whether an alternative source is used.

Display:

- dot plot of household FRC values;
- percentage above and below 0.2 mg/L;
- selected household examples.

The household variability display should reinforce this message:

> Households using the same chlorinated system can still experience different water quality outcomes.

---

## 11. SWOT demonstration

The app should include a simple **“Show SWOT target”** mode.

When clicked, the app should:

1. simulate a range of tapstand FRC targets from 0.2 to 1.5 mg/L;
2. estimate the percentage of households retaining ≥0.2 mg/L at consumption;
3. identify the lowest tapstand FRC range that achieves a selected protection target, e.g. 80%;
4. flag whether the target may create taste/odour concerns.

Example output:

```text
Current tapstand FRC: 0.4 mg/L
Current household protection: 42%

Suggested tapstand target range: 0.7–0.9 mg/L
Expected household protection: 82%
Taste/odour concern: moderate
```

Important disclaimer:

> This is an illustrative training calculation. Real SWOT targets require field monitoring data and model calibration.

---

## 12. Scenario presets

Include five preset scenarios.

## 12.1 Stable borehole system

- low turbidity;
- reliable supply;
- good pipe condition;
- mostly safe storage.

Teaching point:

> Basic chlorination can perform well when the system and household conditions are favourable.

## 12.2 High chlorine demand

- higher turbidity;
- higher temperature;
- higher chlorine demand.

Teaching point:

> The same chlorine dose may produce lower residual when raw water quality changes.

## 12.3 Intermittent supply and damaged pipes

- daily intermittent supply;
- low pressure;
- pipe leaks.

Teaching point:

> Distribution conditions can increase contamination risk even when treatment is functioning.

## 12.4 Poor household storage

- adequate tapstand FRC;
- long household storage;
- wide-mouth containers;
- cup dipping.

Teaching point:

> Household storage can drive loss of residual and recontamination.

## 12.5 Taste and odour constraint

- higher dose improves residual;
- user threshold is low;
- taste complaints likely at higher FRC.

Teaching point:

> Chlorination targets must balance protection and acceptability.

---

## 13. Evidence and assumptions panel

The prototype should include a collapsible panel.

Sections:

1. FRC targets;
2. chlorine decay;
3. raw water chemistry;
4. intermittent supply;
5. household storage;
6. taste and odour;
7. SWOT.

Each section should contain:

- short explanation;
- link to relevant evidence/guidance;
- statement of how the app simplifies the concept.

Example:

```text
Household storage

Stored drinking water can become contaminated between collection and consumption, especially when containers are uncovered, wide-mouthed, dirty, or accessed by dipping cups. In this simulator, these factors increase microbial risk and accelerate apparent loss of residual protection.

This is simplified for training and does not replace field monitoring.
```

---

## 14. Development architecture

## 14.1 Recommended stack

Use:

- React;
- TypeScript;
- Vite;
- Tailwind CSS;
- Recharts;
- Zustand or React context.

No backend required.

## 14.2 Suggested folder structure

```text
src/
  components/
    AppHeader.tsx
    ControlPanel.tsx
    WaterChain.tsx
    WaterStageCard.tsx
    ResultsPanel.tsx
    HouseholdDotPlot.tsx
    SWOTTargetPanel.tsx
    EvidencePanel.tsx
  data/
    scenarios.ts
    evidence.ts
    modelConfig.ts
  model/
    simulation.ts
    householdSimulator.ts
    swotTarget.ts
    riskRules.ts
  types/
    index.ts
  App.tsx
  main.tsx
```

---

## 15. Data structures

## 15.1 Scenario type

```ts
export type Scenario = {
  id: string;
  name: string;
  description: string;
  inputs: SimulationInputs;
};
```

## 15.2 Simulation inputs

```ts
export type SimulationInputs = {
  rawWater: {
    contamination: "low" | "medium" | "high";
    turbidityNTU: number;
    pH: number;
    temperatureC: number;
    chlorineDemand: "low" | "medium" | "high";
  };
  treatment: {
    chlorineDoseMgL: number;
    contactTimeMin: number;
    chlorinatorReliabilityPct: number;
  };
  storageTank: {
    residenceTimeHours: number;
    condition: "clean" | "variable" | "dirty";
    cover: "covered" | "partial" | "open";
  };
  distribution: {
    networkLength: "short" | "medium" | "long";
    pipeCondition: "good" | "minorLeaks" | "frequentBreaks";
    supplyMode: "continuous" | "dailyIntermittent" | "irregularIntermittent";
    pressure: "positive" | "low" | "negativeEvents";
  };
  collection: {
    containerType: "narrowNeck" | "coveredBucket" | "openBucket" | "mixed";
    containerCleanliness: "clean" | "variable" | "dirty";
    journeyTimeMin: number;
    alternativeSourceUsePct: number;
  };
  household: {
    storageDurationHours: number;
    safeStoragePct: number;
    cupDippingPct: number;
    waterAvailability: "sufficient" | "rationed" | "frequentShortages";
  };
  acceptability: {
    tasteThresholdMgL: number;
  };
};
```

## 15.3 Stage output

```ts
export type StageOutput = {
  stageId: string;
  stageName: string;
  frcMgL: number | null;
  microbialRisk: "lower" | "moderate" | "higher";
  chemistryRisk: "low" | "moderate" | "high";
  tasteOdour: "none" | "low" | "possible" | "high";
  interpretation: string;
};
```

## 15.4 Household outcome

```ts
export type HouseholdOutcome = {
  id: number;
  tapstandPosition: "near" | "middle" | "far";
  storageDurationHours: number;
  containerType: string;
  handlingMethod: string;
  usesAlternativeSource: boolean;
  frcAtConsumptionMgL: number;
  protected: boolean;
  microbialRisk: "lower" | "moderate" | "higher";
};
```

---

## 16. LLM build prompt

Use the following prompt to generate the first prototype.

```text
Build a React + TypeScript + Vite web app called Safe Water Chain Simulator.

The app is a training simulator for NGO WASH staff. It should show a linear water chain from raw water source to household consumption:

Raw Water Source → Treatment → Storage Tank → Distribution → Tapstand → Collection → Household Storage → Consumption

The user should be able to adjust parameters using sliders and dropdowns. When parameters change, the app should immediately recalculate and display water quality at each stage.

For each stage, show:
- free residual chlorine, if applicable;
- microbial risk category;
- chemistry/chlorine demand risk;
- taste and odour category;
- short interpretation.

Include controls for:
- turbidity;
- pH;
- temperature;
- raw microbial contamination;
- chlorine demand;
- chlorine dose;
- contact time;
- tank residence time;
- tank condition;
- network length;
- pipe condition;
- supply mode;
- pressure;
- collection container type;
- container cleanliness;
- journey time;
- storage duration;
- safe storage proportion;
- cup dipping proportion;
- alternative source use;
- taste threshold.

Generate 200 virtual households with varied storage duration, tapstand distance, container type, container cleanliness, and handling behaviour. Show a dot plot of household FRC at consumption and the percentage of households with FRC ≥0.2 mg/L.

Include a simple “Show SWOT target” panel. It should simulate tapstand FRC targets from 0.2 to 1.5 mg/L and estimate the lowest target range that achieves at least 80% of households with FRC ≥0.2 mg/L at consumption. Clearly label this as illustrative only.

Use simple, transparent rule-based calculations stored in separate model files. Do not use a backend. Do not include gameplay, weekly cycles, scoring, random events, user accounts, or database features.

Use Tailwind for styling and Recharts for the household dot plot. Make the interface clean, professional, and suitable for humanitarian WASH training.
```

---

## 17. Development plan

## Phase 1: Prototype build

Goal:

Build a working single-page simulator.

Tasks:

1. Set up React + TypeScript + Vite.
2. Create data structures.
3. Build control panel.
4. Build linear water chain component.
5. Implement simplified simulation model.
6. Generate household outcomes.
7. Build household dot plot.
8. Add results summary.
9. Add SWOT target panel.
10. Add assumptions/evidence panel.

Deliverable:

- working browser-based prototype.

---

## Phase 2: Technical review

Goal:

Review whether model behaviour is plausible enough for training.

Tasks:

1. Review default scenario outputs.
2. Adjust decay factors.
3. Adjust microbial risk rules.
4. Adjust taste/odour thresholds.
5. Check all explanations for technical clarity.
6. Confirm all outputs are clearly labelled as illustrative.

Deliverable:

- revised prototype model configuration.

---

## Phase 3: Training usability test

Goal:

Test with 3–5 WASH staff.

Tasks:

1. Ask users to explore each preset scenario.
2. Observe whether they understand the core messages.
3. Identify confusing controls or outputs.
4. Review whether the visualisation supports explanation.
5. Revise UI and language.

Deliverable:

- improved training prototype.

---

## Phase 4: Extended prototype

Possible additions after Version 0.1:

- facilitator guide;
- downloadable scenario summary;
- multilingual interface;
- scenario comparison mode;
- custom target protection threshold;
- uncertainty bands;
- optional upload of real paired tapstand-household data;
- field-calibrated examples from SWOT deployments.

---

## 18. Acceptance criteria

The first prototype is acceptable if it can:

1. show the full water chain visually;
2. update stage-by-stage water quality when inputs change;
3. show how household FRC differs from tapstand FRC;
4. show different outcomes across households;
5. demonstrate why a higher tapstand FRC target may be needed;
6. show taste and odour trade-offs;
7. explain that results are illustrative;
8. run fully in the browser without backend services.

---

## 19. Core message

The simulator should repeatedly reinforce:

> Water quality is not fixed at the treatment point. It changes as water moves through the system, is collected, stored, handled, and consumed.

The training outcome is that users understand why SWOT focuses on household-level protection and why operational monitoring should be interpreted across the full safe water chain.
