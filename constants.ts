import { Question, LeaderboardEntry, MythRoundData, ShieldRoundData } from './types';

export const TORONTO_HOSPITALS = [
  "University Health Network (UHN)",
  "Mount Sinai Hospital",
  "Sunnybrook Health Sciences Centre",
  "St. Michael's Hospital",
  "SickKids",
  "CAMH",
  "Women's College Hospital",
  "North York General",
  "Michael Garron Hospital",
  "Scarborough Health Network"
];

export const HOSPITAL_UNITS = [
  "ICU / Critical Care",
  "Emergency Department",
  "General Internal Medicine",
  "Surgical Wing",
  "Pediatrics",
  "Oncology",
  "Cardiology",
  "Administration/Support",
  "Other"
];

// Fallback questions for standard rounds
export const FALLBACK_QUESTIONS: Question[] = [
  {
    id: 'f1',
    text: "Which of the following statements about the flu vaccine is TRUE?",
    options: [
      "It can give you the flu.",
      "It provides 100% immunity immediately.",
      "It takes about two weeks to build immunity after vaccination.",
      "It is not recommended for pregnant women."
    ],
    correctIndex: 2,
    explanation: "It takes about two weeks for antibodies to develop in the body and provide protection against influenza virus infection.",
    difficulty: 'easy'
  },
  {
    id: 'f2',
    text: "Why is annual vaccination recommended for HCWs?",
    options: [
      "Vaccine manufacturers need profits.",
      "Flu viruses evolve, and immunity declines over time.",
      "It isn't; once every 10 years is sufficient.",
      "Only to track employee compliance."
    ],
    correctIndex: 1,
    explanation: "Flu viruses are constantly changing, so vaccines are updated each season to protect you and your patients.",
    difficulty: 'medium'
  }
];

// Fallback for Round 2 (Myths)
export const FALLBACK_MYTHS: MythRoundData = {
  myths: [
    "The flu shot gives you the flu",
    "I'm healthy, I don't need it",
    "Vitamin C is better than a vaccine",
    "It causes autism"
  ],
  truth: "It protects me and my patients"
};

// Fallback for Round 5 (Shield Boost)
export const FALLBACK_SHIELD: ShieldRoundData = {
  benefits: [
    "Protects Patients",
    "Reduces Sick Days",
    "Herd Immunity",
    "Prevents Severe Illness",
    "Protect Family"
  ],
  negatives: [
    "Sore Arm Only",
    "Microchips",
    "Fake News",
    "Toxins"
  ]
};

// Initialize with 0 scores for all Toronto Hospitals
export const MOCK_LEADERBOARD: LeaderboardEntry[] = TORONTO_HOSPITALS.map((hospital, index) => ({
  rank: index + 1,
  hospital: hospital,
  score: 0
}));
