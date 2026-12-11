import { Performance } from '../models/performance.model';

import { isValidMonth } from './date-utils';

export interface PerformanceChartData {
  months: string[];
  scores: (number | null)[];
}

export function getPerformanceChartData(
  records: readonly Performance[] | null | undefined,
): PerformanceChartData {
  const scoresByMonth = new Map<string, number>();

  for (const record of records ?? []) {
    if (
      record &&
      isValidMonth(record.month) &&
      Number.isFinite(record.score) &&
      record.score >= 0 &&
      record.score <= 100
    ) {
      scoresByMonth.set(record.month, record.score);
    }
  }

  const recordedMonths = [...scoresByMonth.keys()].sort();
  const firstMonth = recordedMonths[0];
  const lastMonth = recordedMonths[recordedMonths.length - 1];

  if (!firstMonth || !lastMonth) {
    return { months: [], scores: [] };
  }

  const firstMonthIndex = Number(firstMonth.slice(0, 4)) * 12 + Number(firstMonth.slice(5, 7)) - 1;
  const lastMonthIndex = Number(lastMonth.slice(0, 4)) * 12 + Number(lastMonth.slice(5, 7)) - 1;
  const months: string[] = [];
  const scores: (number | null)[] = [];

  for (let monthIndex = firstMonthIndex; monthIndex <= lastMonthIndex; monthIndex++) {
    const year = Math.floor(monthIndex / 12);
    const month = (monthIndex % 12) + 1;
    const label = `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}`;

    months.push(label);
    scores.push(scoresByMonth.get(label) ?? null);
  }

  return { months, scores };
}
