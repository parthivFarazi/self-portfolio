/** Each project's number, in the order the home page lists them. */
const ORDER = [
  'updt',
  'pong-baseball',
  'qard',
  'valuations',
  'quote-search',
  'vini-run',
  'soothe',
  'xgenius',
  'receipt-reader',
  'voice-tutor',
  'robot',
  'island',
];

export const numberOf = (slug: string) => {
  const k = ORDER.indexOf(slug);
  return k < 0 ? '' : String(k + 1).padStart(2, '0');
};
