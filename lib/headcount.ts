/** True when one more `employer_decision = 'selected'` would pass the request headcount. */
export function selectionAtHeadcount(selected: number, headcount: number): boolean {
  if (!Number.isFinite(selected) || !Number.isFinite(headcount)) return false;
  if (headcount < 1) return false;
  return selected >= headcount;
}

/** Postgres raises this from employer_decide_match and staff_decide_match (SQLSTATE 23514). */
export function isSelectionHeadcountError(message: string | null | undefined): boolean {
  return /selection_exceeds_headcount/.test(message || '');
}
