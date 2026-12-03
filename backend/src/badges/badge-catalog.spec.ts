import {
  BADGE_CATALOG,
  type BadgeMetrics,
  evaluateBadges,
  findBadge,
  isBadgeUnlocked,
  resolveSelectedBadge,
} from './badge-catalog.js';

const none: BadgeMetrics = {
  longestStreak: 0,
  checkIns: 0,
  goalsCreated: 0,
};

describe('badge catalog', () => {
  it('lists every badge the UI words, in order', () => {
    expect(BADGE_CATALOG.map(({ id }) => id)).toEqual([
      'streak-7',
      'streak-30',
      'streak-100',
      'streak-365',
      'checkins-50',
      'checkins-250',
      'checkins-1000',
      'goals-5',
      'goals-15',
      'goals-40',
    ]);
  });

  it('numbers tiers from 1 within each category', () => {
    expect(findBadge('streak-365')).toEqual({
      id: 'streak-365',
      category: 'streak',
      tier: 4,
      metric: 'longestStreak',
      threshold: 365,
    });
    expect(findBadge('goals-5')).toMatchObject({
      category: 'goals',
      tier: 1,
      metric: 'goalsCreated',
    });
  });

  it('does not know other ids', () => {
    expect(findBadge('streak-8')).toBeUndefined();
  });
});

describe('evaluateBadges', () => {
  it('unlocks a badge at its threshold and reports raw progress', () => {
    const badges = evaluateBadges({ ...none, longestStreak: 30, checkIns: 49 });
    const byId = new Map(badges.map((badge) => [badge.id, badge]));

    expect(byId.get('streak-7')).toMatchObject({
      progress: 30,
      unlocked: true,
    });
    expect(byId.get('streak-30')).toMatchObject({
      progress: 30,
      unlocked: true,
    });
    expect(byId.get('streak-100')).toMatchObject({
      progress: 30,
      unlocked: false,
    });
    expect(byId.get('checkins-50')).toMatchObject({
      progress: 49,
      unlocked: false,
    });
  });

  it('does not cap progress at the threshold', () => {
    const [first] = evaluateBadges({ ...none, longestStreak: 400 });
    expect(first).toMatchObject({
      id: 'streak-7',
      progress: 400,
      unlocked: true,
    });
  });

  it('locks everything with no activity', () => {
    expect(evaluateBadges(none).every(({ unlocked }) => !unlocked)).toBe(true);
  });
});

describe('selection', () => {
  const metrics = { ...none, goalsCreated: 5, longestStreak: 7 };

  it('accepts an unlocked badge', () => {
    expect(isBadgeUnlocked('goals-5', metrics)).toBe(true);
    expect(resolveSelectedBadge('streak-7', metrics)?.id).toBe('streak-7');
  });

  it('drops a badge no longer unlocked, or no longer known', () => {
    expect(isBadgeUnlocked('goals-15', metrics)).toBe(false);
    expect(resolveSelectedBadge('goals-15', metrics)).toBeNull();
    expect(resolveSelectedBadge('retired-badge', metrics)).toBeNull();
    expect(resolveSelectedBadge(null, metrics)).toBeNull();
  });
});
