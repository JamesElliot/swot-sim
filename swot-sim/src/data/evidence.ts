export type EvidenceSection = {
  id: string;
  title: string;
  explanation: string;
  simplification: string;
  links: { label: string; url: string }[];
};

export const EVIDENCE_SECTIONS: EvidenceSection[] = [
  {
    id: 'frc_targets',
    title: 'FRC targets',
    explanation:
      'WHO guidelines recommend maintaining a free residual chlorine of at least 0.2 mg/L at the point of delivery to ensure ongoing protection against recontamination. Sphere humanitarian standards use FRC as a core water quality indicator, with target ranges depending on context and risk.',
    simplification:
      'This simulator uses 0.2 mg/L as the protection threshold throughout. Real operational targets depend on local context, raw water quality, and system conditions.',
    links: [
      { label: 'WHO GDWQ — Chlorine residual', url: 'https://www.ncbi.nlm.nih.gov/books/NBK579467/' },
      { label: 'Sphere Handbook — WASH standards', url: 'https://handbook.spherestandards.org/' },
    ],
  },
  {
    id: 'chlorine_decay',
    title: 'Chlorine decay',
    explanation:
      'Free residual chlorine decays progressively as water moves through the system. Decay is affected by temperature, pH, turbidity, organic load, contact time, pipe condition, and storage vessel type. Higher temperature and organic load accelerate decay.',
    simplification:
      'Decay is modelled using fixed multipliers per stage and condition. Actual decay rates vary continuously and depend on many interacting factors not captured here.',
    links: [],
  },
  {
    id: 'raw_water_chemistry',
    title: 'Raw water chemistry',
    explanation:
      'The chlorine demand of source water depends on its turbidity, organic content, pH, temperature, and microbial load. High-turbidity water requires more chlorine to achieve effective disinfection. At pH above 8.0, hypochlorous acid (the active disinfectant) shifts towards the less effective hypochlorite ion.',
    simplification:
      'This simulator adjusts chlorine demand based on turbidity and pH categories. Real demand depends on site-specific water chemistry and requires field testing.',
    links: [],
  },
  {
    id: 'intermittent_supply',
    title: 'Intermittent supply',
    explanation:
      'Intermittent supply and low or negative pressure create conditions where contaminated water, soil, or groundwater can enter pipe networks. Evidence shows that intermittent piped water systems carry higher microbial risk than continuous systems, particularly in low-income settings.',
    simplification:
      'The simulator applies categorical risk multipliers for supply mode and pressure. Full hydraulic modelling of pressure transients is not included.',
    links: [
      { label: 'Kumpel & Nelson 2016 — Intermittent water supply', url: 'https://doi.org/10.1021/acs.est.5b03973' },
    ],
  },
  {
    id: 'household_storage',
    title: 'Household storage',
    explanation:
      'Stored drinking water can become contaminated between collection and consumption, especially when containers are uncovered, wide-mouthed, dirty, or accessed by dipping cups. Longer storage allows more time for chlorine decay and microbial regrowth. Container type and handling practice are key determinants of household water safety.',
    simplification:
      'In this simulator, storage duration and container type increase microbial risk and accelerate apparent loss of residual protection. This is simplified for training and does not replace field monitoring.',
    links: [
      { label: 'Wright et al. 2004 — Household water contamination', url: 'https://doi.org/10.1111/j.1365-3156.2004.01318.x' },
    ],
  },
  {
    id: 'taste_odour',
    title: 'Taste and odour',
    explanation:
      'Chlorine taste and odour become perceptible above approximately 0.6–1.0 mg/L FRC, though individual sensitivity varies widely. In humanitarian settings, taste complaints may lead households to reject chlorinated water and use untreated alternative sources, undermining the public health benefit of chlorination.',
    simplification:
      'The simulator uses a user-adjustable taste threshold. The actual acceptability threshold varies by population, context, and cultural factors.',
    links: [],
  },
  {
    id: 'swot',
    title: 'SWOT method',
    explanation:
      'The Safe Water Optimization Tool (SWOT) is a data-driven method for estimating context-specific chlorination targets. It uses paired tapstand–household monitoring data to identify the tapstand FRC target most likely to achieve adequate FRC at point of consumption (≥0.2 mg/L) across a defined proportion of the monitored population.',
    simplification:
      'The SWOT panel in this simulator uses simplified rule-based calculations, not field data. Real SWOT targets require calibrated models based on actual monitoring datasets from the operational context.',
    links: [],
  },
];
