export interface CustomCakeSchedule {
  enabled: boolean;
  seasonName: string;
  hiddenFrom: string;
  hiddenUntil: string;
}

export interface CustomCakeConfig {
  customCakeEnabled: boolean;
  customCakeSchedule: CustomCakeSchedule;
}

export type CustomCakeVisibilityReason =
  | 'enabled'
  | 'manual_off'
  | 'season_active'
  | 'season_upcoming'
  | 'season_ended';

export interface CustomCakeStatus {
  isVisible: boolean;
  reason: CustomCakeVisibilityReason;
  seasonName: string;
  hiddenFrom: string;
  hiddenUntil: string;
}

export const DEFAULT_CUSTOM_CAKE_SCHEDULE: CustomCakeSchedule = {
  enabled: false,
  seasonName: '',
  hiddenFrom: '',
  hiddenUntil: '',
};

export const DEFAULT_CUSTOM_CAKE_CONFIG: CustomCakeConfig = {
  customCakeEnabled: true,
  customCakeSchedule: DEFAULT_CUSTOM_CAKE_SCHEDULE,
};

const parseIstBoundary = (dateStr: string, endOfDay: boolean): number => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return NaN;
  const timeSuffix = endOfDay ? 'T23:59:59.999+05:30' : 'T00:00:00.000+05:30';
  return new Date(`${dateStr}${timeSuffix}`).getTime();
};

/** Formats YYYY-MM-DD cleanly for customer and admin display (e.g., 28 Dec 2026). */
export const formatSeasonDateLabel = (dateStr?: string): string => {
  if (!dateStr || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return '';
  const dt = new Date(`${dateStr}T00:00:00+05:30`);
  if (Number.isNaN(dt.getTime())) return dateStr;
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/** Computes the day after hiddenUntil (YYYY-MM-DD) when ordering automatically resumes. */
export const getResumeDateLabel = (hiddenUntil?: string): string => {
  if (!hiddenUntil || !/^\d{4}-\d{2}-\d{2}$/.test(hiddenUntil)) return '';
  const dt = new Date(`${hiddenUntil}T00:00:00+05:30`);
  if (Number.isNaN(dt.getTime())) return '';
  dt.setDate(dt.getDate() + 1);
  return dt.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
};

/** Evaluates whether Custom Cake ordering should currently be shown based on manual switch + seasonal schedule. */
export const evaluateCustomCakeVisibility = (
  config: CustomCakeConfig,
  nowMs: number = Date.now()
): CustomCakeStatus => {
  const sched = config.customCakeSchedule || DEFAULT_CUSTOM_CAKE_SCHEDULE;
  const seasonName = (sched.seasonName || '').trim();
  const hiddenFrom = (sched.hiddenFrom || '').trim();
  const hiddenUntil = (sched.hiddenUntil || '').trim();

  if (config.customCakeEnabled === false) {
    return {
      isVisible: false,
      reason: 'manual_off',
      seasonName,
      hiddenFrom,
      hiddenUntil,
    };
  }

  if (sched.enabled && hiddenUntil) {
    const untilMs = parseIstBoundary(hiddenUntil, true);
    const fromMs = hiddenFrom ? parseIstBoundary(hiddenFrom, false) : 0;

    if (!Number.isNaN(untilMs) && !Number.isNaN(fromMs) && fromMs <= untilMs) {
      if (nowMs >= fromMs && nowMs <= untilMs) {
        return {
          isVisible: false,
          reason: 'season_active',
          seasonName,
          hiddenFrom,
          hiddenUntil,
        };
      }
      if (nowMs < fromMs) {
        return {
          isVisible: true,
          reason: 'season_upcoming',
          seasonName,
          hiddenFrom,
          hiddenUntil,
        };
      }
      return {
        isVisible: true,
        reason: 'season_ended',
        seasonName,
        hiddenFrom,
        hiddenUntil,
      };
    }
  }

  return {
    isVisible: true,
    reason: 'enabled',
    seasonName: '',
    hiddenFrom: '',
    hiddenUntil: '',
  };
};
