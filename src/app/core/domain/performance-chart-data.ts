import { Performance } from '../models/performance.model';

import { isValidMonth } from './date-utils';
import { isValidScore } from './performance-calculations';

export interface PerformanceChartData {
  months: string[];
  scores: (number | null)[];
}

export function getPerformanceChartData(
  records: readonly Performance[] | null | undefined,
): PerformanceChartData {
  const scoresByMonth = new Map<string, number>();

  for (const record of records ?? []) {
    if (record && isValidMonth(record.month) && isValidScore(record.score)) {
      scoresByMonth.set(record.month, record.score);
    }
  }

  const recordedMonths = [...scoresByMonth.keys()].sort();
  const firstMonth = recordedMonths[0];
  const lastMonth = recordedMonths[recordedMonths.length - 1];

  if (!firstMonth || !lastMonth) {
    return { months: [], scores: [] };
  }

  const months: string[] = [];
  const scores: (number | null)[] = [];
  let year = Number(firstMonth.slice(0, 4));
  let month = Number(firstMonth.slice(5, 7));

  while (`${year}-${String(month).padStart(2, '0')}` <= lastMonth) {
    const label = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}`;

    months.push(label);
    scores.push(scoresByMonth.get(label) ?? null);

    month++;
    if (month > 12) {
      month = 1;
      year++;
    }
  }

  return { months, scores };
}
