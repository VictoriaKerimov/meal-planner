// Colors and labels from the approved "Juicy Pop" (Style B) design, light pastel version.
// Never use orange.

export const C = {
  bg: '#FAF8FF',
  ink: '#2A1F4D',
  muted: '#5E5578',
  primary: '#6B4EE6',
  primaryDark: '#4B32B8',
  lilac: '#ECE6FF',
  mint: '#D5F5E3',
  mintInk: '#1E5E3D',
  butter: '#FFEB99',
  butterInk: '#6B5300',
  pink: '#FFDDEA',
  pinkInk: '#8E1F4C',
  sky: '#DCEBFF',
  skyInk: '#1D4A94',
  blue: '#2563C9',
  line: '#E4DEF5',
  lineStrong: '#D9D1F2',
  track: '#F1EEF9',
  // Red is only for things going bad / waste.
  redSoft: '#FFC9C9',
  redSoftInk: '#9E1C28',
  redStrong: '#D63845',
  redMedium: '#EE8A8F',
  redMediumInk: '#5C0D15',
  expired: '#1A1426',
  prep: '#8B70F0'
} as const;

export const METHODS = ['No cook', 'Chopping', 'Microwave', 'Air fryer', 'Stove'] as const;
export type Method = (typeof METHODS)[number];

export const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'] as const;
export type MealType = (typeof MEAL_TYPES)[number];

// Meals are colored by cooking method everywhere.
export const METHOD_STYLE: Record<Method, { bg: string; edge: string; tint: string; label: string }> = {
  'No cook': { bg: '#DCEBFF', edge: '#A9C8F5', tint: '#EEF5FF', label: 'No cooking' },
  // Salads and anything made on the chopping board.
  Chopping: { bg: '#E2D9FF', edge: '#B9A6F2', tint: '#F1ECFF', label: 'Chopping board' },
  Microwave: { bg: '#FFFFFF', edge: '#CFC4F0', tint: '#FFFFFF', label: 'Microwave only' },
  'Air fryer': { bg: '#D5F5E3', edge: '#A9E5C4', tint: '#EAFAF1', label: 'Air fryer' },
  Stove: { bg: '#FFDDEA', edge: '#F5B3CC', tint: '#FFEFF5', label: 'Stove' }
};

export const METHOD_INK: Record<Method, string> = {
  'No cook': '#1D4A94',
  Chopping: '#4B32B8',
  Microwave: '#4B32B8',
  'Air fryer': '#1E5E3D',
  Stove: '#8E1F4C'
};

// Calendar column header pills.
export const SLOT_PILL: Record<MealType, { bg: string; color: string }> = {
  Breakfast: { bg: '#FFD84D', color: '#4D3800' },
  Lunch: { bg: '#2A9D8F', color: '#FFFFFF' },
  Dinner: { bg: '#2563C9', color: '#FFFFFF' },
  Snack: { bg: '#D9578A', color: '#FFFFFF' }
};

// Going-bad flag colors on the calendar.
export const FLAG_COLORS = [
  { color: '#8B70F0', tint: '#ECE6FF' },
  { color: '#E0558C', tint: '#FFDDEA' },
  { color: '#3BB273', tint: '#D5F5E3' },
  { color: '#4F8BE8', tint: '#DCEBFF' },
  { color: '#E2B714', tint: '#FFF4C2' },
  { color: '#2A9D8F', tint: '#D4F1ED' },
  { color: '#1D4A94', tint: '#DCE4F5' },
  { color: '#B14FC5', tint: '#F5E1FA' },
  { color: '#8BAA2A', tint: '#EEF5D6' },
  { color: '#5E6B7A', tint: '#E6EAEE' }
];

// Pantry food colors, spread so neighbors never match.
export const FOOD_COLORS = [
  { key: 'mint', bg: '#D5F5E3', ink: '#1E5E3D' },
  { key: 'pink', bg: '#FFDDEA', ink: '#8E1F4C' },
  { key: 'lilac', bg: '#ECE6FF', ink: '#4B32B8' },
  { key: 'white', bg: '#FFFFFF', ink: '#2A1F4D' },
  { key: 'butter', bg: '#FFEB99', ink: '#6B5300' },
  { key: 'sky', bg: '#DCEBFF', ink: '#1D4A94' }
] as const;

export const CATEGORY_COLORS: Record<string, string> = {
  Produce: '#3BB273',
  Protein: '#E0558C',
  'Rice, grains & cans': '#F5C518',
  Dairy: '#4F8BE8',
  Snacks: '#8B70F0',
  Drinks: '#2A9D8F',
  Household: '#B9ACE8',
  Other: '#B9ACE8'
};

export const NUTRIENT_BARS = [
  { key: 'calories', label: 'Calories', unit: '', dv: 2000, color: '#8B70F0' },
  { key: 'protein', label: 'Protein', unit: ' g', dv: 50, color: '#3BB273' },
  { key: 'carbs', label: 'Carbs', unit: ' g', dv: 275, color: '#F5C518' },
  { key: 'fat', label: 'Fat', unit: ' g', dv: 78, color: '#E0558C' },
  { key: 'fiber', label: 'Fiber', unit: ' g', dv: 28, color: '#4F8BE8' },
  { key: 'sodium', label: 'Sodium', unit: ' mg', dv: 2300, color: '#B9ACE8' }
] as const;
