export interface ObjectiveConfig {
  total: number;
  pace: number;
  unit: string;
}

export interface ObjectiveEntry {
  date: string;
  amount: number;
}

export interface GoalObjective {
  total: number;
  unit: string;
  pace: number;
  currentPace: number;
  todayTarget: number;
  todayDone: number;
  completed: number;
  remaining: number;
  remainingCheckIns: number;
  doneToday: boolean;
}

/**
 * Computes the total progress of an objective and recalibrates the per-check-in
 * target from the remaining balance and the remaining planned sessions.
 */
export function computeObjective(
  config: ObjectiveConfig,
  entries: ObjectiveEntry[],
  today: string,
): GoalObjective {
  const plannedSessions = Math.ceil(config.total / config.pace);
  const beforeToday = entries.filter(({ date }) => date < today);
  const completedBeforeToday = beforeToday.reduce(
    (sum, { amount }) => sum + amount,
    0,
  );
  const sessionsBeforeToday = beforeToday.length;
  const todayDone = entries.find(({ date }) => date === today)?.amount ?? 0;

  const completed = completedBeforeToday + todayDone;
  const remaining = Math.max(0, config.total - completed);
  const remainingBeforeToday = Math.max(0, config.total - completedBeforeToday);
  const remainingSessionsAtStart = Math.max(
    1,
    plannedSessions - sessionsBeforeToday,
  );

  const todayTarget =
    remainingBeforeToday === 0
      ? config.pace
      : Math.min(
          remainingBeforeToday,
          Math.max(
            1,
            Math.ceil(remainingBeforeToday / remainingSessionsAtStart),
          ),
        );

  const doneToday =
    todayDone >= todayTarget || (todayDone > 0 && completed >= config.total);

  const sessionsAfterToday = Math.max(
    1,
    plannedSessions - (sessionsBeforeToday + (todayDone > 0 ? 1 : 0)),
  );
  const currentPace =
    remaining === 0
      ? 0
      : todayDone > 0
        ? Math.min(
            remaining,
            Math.max(1, Math.ceil(remaining / sessionsAfterToday)),
          )
        : todayTarget;

  const remainingCheckIns =
    remaining === 0
      ? 0
      : todayDone > 0
        ? sessionsAfterToday
        : remainingSessionsAtStart;

  return {
    total: config.total,
    unit: config.unit,
    pace: config.pace,
    currentPace,
    todayTarget,
    todayDone,
    completed,
    remaining,
    remainingCheckIns,
    doneToday,
  };
}
