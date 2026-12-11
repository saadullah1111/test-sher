import { Performance } from '../models/performance.model';

import { getPerformanceChartData } from './performance-chart-data';

describe('getPerformanceChartData', () => {
  it('sorts scores by month and leaves missing months empty', () => {
    const records: Performance[] = [
      {
        id: 3,
        employeeId: 101,
        month: '2026-09',
        score: 86,
        tasksCompleted: 40,
        tasksPending: 6,
        lateSubmissions: 3,
      },
      {
        id: 1,
        employeeId: 101,
        month: '2026-07',
        score: 88,
        tasksCompleted: 42,
        tasksPending: 5,
        lateSubmissions: 2,
      },
    ];

    expect(getPerformanceChartData(records)).toEqual({
      months: ['2026-07', '2026-08', '2026-09'],
      scores: [88, null, 86],
    });
  });

  it('keeps a zero score and ignores invalid months or scores', () => {
    const records: Performance[] = [
      {
        id: 1,
        employeeId: 101,
        month: '2026-07',
        score: 0,
        tasksCompleted: 0,
        tasksPending: 0,
        lateSubmissions: 0,
      },
      {
        id: 2,
        employeeId: 101,
        month: '2026-08',
        score: 120,
        tasksCompleted: 0,
        tasksPending: 0,
        lateSubmissions: 0,
      },
      {
        id: 3,
        employeeId: 101,
        month: '2026-13',
        score: 95,
        tasksCompleted: 0,
        tasksPending: 0,
        lateSubmissions: 0,
      },
    ];

    expect(getPerformanceChartData(records)).toEqual({
      months: ['2026-07'],
      scores: [0],
    });
  });

  it('returns empty chart data when there are no valid scores', () => {
    expect(getPerformanceChartData([])).toEqual({ months: [], scores: [] });
  });
});
