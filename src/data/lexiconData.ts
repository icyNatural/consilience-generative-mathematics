import type { TerritoryId } from '../engine/types';

export type LexiconVisualType =
  | 'consilience'
  | 'generativity'
  | 'isomorphism'
  | 'invariance'
  | 'equivariance'
  | 'compositionality'
  | 'superposition'
  | 'emergence'
  | 'homomorphism'
  | 'recursion'
  | 'noesis'
  | 'epistemic-integration'
  | 'quadrature'
  | 'resonance'
  | 'duality'
  | 'attractor';

export interface LexiconEntry {
  term: string;
  ipa: string;
  phonetic: string;
  etymology: string;
  definition: string;
  disciplines: string[];
  related: string[];
  linkedTerritory: TerritoryId;
  visualType: LexiconVisualType;
}

export const LEXICON_ENTRIES: LexiconEntry[] = [
  {
    term: 'Consilience',
    ipa: '/kənˈsɪliəns/',
    phonetic: 'kuhn-SIL-ee-uhns',
    etymology: 'Latin consilire — con- ("together") + salire ("to leap"). Coined by William Whewell (1840).',
    definition: 'The convergence of independent lines of inquiry upon a single, unified explanatory structure.',
    disciplines: ['Epistemology', 'Mathematics', 'Physics', 'Music'],
    related: ['Epistemic Integration', 'Isomorphism', 'Invariance'],
    linkedTerritory: 'oscillation',
    visualType: 'consilience',
  },
  {
    term: 'Generativity',
    ipa: '/ˌdʒɛnərəˈtɪvɪti/',
    phonetic: 'jen-uh-ruh-TIV-ih-tee',
    etymology: 'Latin generare ("to produce, bring into being") + -ivity.',
    definition: 'The capacity of a compact set of rules or primitives to produce an unbounded diversity of forms and behaviors.',
    disciplines: ['Mathematics', 'Computation', 'Biology', 'Design'],
    related: ['Recursion', 'Emergence', 'Compositionality'],
    linkedTerritory: 'discreteness',
    visualType: 'generativity',
  },
  {
    term: 'Isomorphism',
    ipa: '/ˌaɪsəˈmɔːrfɪzəm/',
    phonetic: 'eye-soh-MOR-fiz-uhm',
    etymology: 'Greek isos ("equal, same") + morphē ("form, shape").',
    definition: 'A reversible, structure-preserving correspondence showing two seemingly different systems obey the exact same relations.',
    disciplines: ['Mathematics', 'Physics', 'Computation'],
    related: ['Homomorphism', 'Duality', 'Consilience'],
    linkedTerritory: 'oscillation',
    visualType: 'isomorphism',
  },
  {
    term: 'Invariance',
    ipa: '/ɪnˈvɛəriəns/',
    phonetic: 'in-VAIR-ee-uhns',
    etymology: 'Latin in- ("not") + variare ("to change, vary").',
    definition: 'A property that remains strictly unchanged while a system undergoes transformation.',
    disciplines: ['Physics', 'Geometry', 'Algebra'],
    related: ['Equivariance', 'Noesis', 'Consilience'],
    linkedTerritory: 'symmetry',
    visualType: 'invariance',
  },
  {
    term: 'Equivariance',
    ipa: '/ˌɛkwɪˈvɛəriəns/',
    phonetic: 'ek-wih-VAIR-ee-uhns',
    etymology: 'Latin aequus ("equal") + variare ("to change").',
    definition: 'Transforming an input transforms its output in a matching, predictable way — f(T(x)) = T(f(x)).',
    disciplines: ['Geometry', 'Physics', 'Machine Learning'],
    related: ['Invariance', 'Homomorphism', 'Isomorphism'],
    linkedTerritory: 'transformation',
    visualType: 'equivariance',
  },
  {
    term: 'Compositionality',
    ipa: '/ˌkɒmpəzɪʃəˈnælɪti/',
    phonetic: 'kom-puh-zih-SHUN-al-ih-tee',
    etymology: 'Latin componere — com- ("together") + ponere ("to place").',
    definition: 'The principle that the behavior of a whole is determined systematically by the combination of its parts and how they are arranged.',
    disciplines: ['Logic', 'Computation', 'Mathematics', 'Music'],
    related: ['Generativity', 'Superposition', 'Recursion'],
    linkedTerritory: 'structure',
    visualType: 'compositionality',
  },
  {
    term: 'Superposition',
    ipa: '/ˌsuːpərpəˈzɪʃən/',
    phonetic: 'soo-per-puh-ZIH-shun',
    etymology: 'Latin super- ("over, upon") + positio ("placement").',
    definition: 'In any linear system, the combined response to multiple inputs equals the exact pointwise sum of their individual responses.',
    disciplines: ['Physics', 'Acoustics', 'Signal Processing', 'Mathematics'],
    related: ['Resonance', 'Compositionality', 'Emergence'],
    linkedTerritory: 'interaction',
    visualType: 'superposition',
  },
  {
    term: 'Emergence',
    ipa: '/ɪˈmɜːrdʒəns/',
    phonetic: 'ih-MUR-juhns',
    etymology: 'Latin emergere — e- ("out") + mergere ("to plunge, dip").',
    definition: 'Higher-order structure, pattern, or law arising collectively from interactions that are absent in any isolated element.',
    disciplines: ['Complexity', 'Biology', 'Physics', 'Mathematics'],
    related: ['Generativity', 'Attractor', 'Superposition'],
    linkedTerritory: 'uncertainty',
    visualType: 'emergence',
  },
  {
    term: 'Homomorphism',
    ipa: '/ˌhɒməˈmɔːrfɪzəm/',
    phonetic: 'hah-muh-MOR-fiz-uhm',
    etymology: 'Greek homos ("same, similar") + morphē ("form").',
    definition: 'A structure-preserving map between two algebraic systems that preserves operations even if information is compressed (many-to-one).',
    disciplines: ['Algebra', 'Computation', 'Information Theory'],
    related: ['Isomorphism', 'Equivariance', 'Duality'],
    linkedTerritory: 'magnitude',
    visualType: 'homomorphism',
  },
  {
    term: 'Recursion',
    ipa: '/rɪˈkɜːrʒən/',
    phonetic: 'rih-KUR-zhun',
    etymology: 'Latin recurrere — re- ("back") + currere ("to run").',
    definition: 'Defining a process, form, or value by applying the same rule to its own prior output.',
    disciplines: ['Mathematics', 'Computation', 'Biology'],
    related: ['Generativity', 'Attractor', 'Emergence'],
    linkedTerritory: 'growth',
    visualType: 'recursion',
  },
  {
    term: 'Noesis',
    ipa: '/noʊˈiːsɪs/',
    phonetic: 'noh-EE-sis',
    etymology: 'Greek noēsis ("perception, understanding, intellectual apprehension"), from nous ("mind").',
    definition: 'Direct, integrated intellectual perception — grasping the underlying relationship itself rather than merely reciting symbols.',
    disciplines: ['Philosophy', 'Epistemology', 'Cognitive Science'],
    related: ['Consilience', 'Epistemic Integration', 'Invariance'],
    linkedTerritory: 'continuous-change',
    visualType: 'noesis',
  },
  {
    term: 'Epistemic Integration',
    ipa: '/ˌɛpɪˈstiːmɪk ˌɪntɪˈɡreɪʃən/',
    phonetic: 'ep-ih-STEE-mik in-tuh-GRAY-shun',
    etymology: 'Greek epistēmē ("knowledge") + Latin integrare ("to make whole").',
    definition: 'Distinguishing exact equivalence, approximation, analogy, and speculation while connecting models into a coherent whole.',
    disciplines: ['Epistemology', 'Science', 'Systems Thinking'],
    related: ['Consilience', 'Noesis', 'Isomorphism'],
    linkedTerritory: 'uncertainty',
    visualType: 'epistemic-integration',
  },
  {
    term: 'Quadrature',
    ipa: '/ˈkwɒdrətʃər/',
    phonetic: 'KWAH-druh-chur',
    etymology: 'Latin quadratura ("squaring, a quarter-part").',
    definition: 'A 90° (quarter-cycle) phase separation — the exact geometric relation between sine and cosine, or position and velocity.',
    disciplines: ['Trigonometry', 'Signal Processing', 'Physics'],
    related: ['Superposition', 'Isomorphism', 'Resonance'],
    linkedTerritory: 'oscillation',
    visualType: 'quadrature',
  },
  {
    term: 'Resonance',
    ipa: '/ˈrɛzənəns/',
    phonetic: 'REZ-uh-nuhns',
    etymology: 'Latin resonare — re- ("again") + sonare ("to sound").',
    definition: 'Dramatic amplification when an external periodic drive matches a system’s natural oscillation frequency.',
    disciplines: ['Physics', 'Music', 'Engineering'],
    related: ['Superposition', 'Quadrature', 'Attractor'],
    linkedTerritory: 'interaction',
    visualType: 'resonance',
  },
  {
    term: 'Duality',
    ipa: '/djuːˈælɪti/',
    phonetic: 'doo-AL-ih-tee',
    etymology: 'Latin dualis ("containing two"), from duo ("two").',
    definition: 'Two reciprocal perspectives of the same mathematical object — such as time vs frequency, or points vs hyperplanes.',
    disciplines: ['Mathematics', 'Physics', 'Optimization'],
    related: ['Isomorphism', 'Consilience', 'Invariance'],
    linkedTerritory: 'space',
    visualType: 'duality',
  },
  {
    term: 'Attractor',
    ipa: '/əˈtræktər/',
    phonetic: 'uh-TRAK-tur',
    etymology: 'Latin attrahere — ad- ("toward") + trahere ("to pull").',
    definition: 'A state, loop, or geometric set toward which a dynamical system evolves from a wide region of starting conditions.',
    disciplines: ['Dynamics', 'Physics', 'Biology'],
    related: ['Recursion', 'Emergence', 'Invariance'],
    linkedTerritory: 'continuous-change',
    visualType: 'attractor',
  },
];

export const LEXICON_MAP: Record<string, LexiconEntry> = Object.fromEntries(
  LEXICON_ENTRIES.map((e) => [e.term.toLowerCase(), e])
);
