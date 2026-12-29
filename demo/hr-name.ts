/** A star with no name, Bayer letter or Flamsteed number goes by its catalogue number, except T CrB, which is known by its variable-star name. */
export const hrName = (hr: number): string => (hr === 5958 ? "T CrB" : `HR ${hr}`);
