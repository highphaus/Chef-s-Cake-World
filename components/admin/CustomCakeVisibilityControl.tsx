'use client';

import React, { useEffect, useState } from 'react';
import { Calendar, Eye, EyeOff, CheckCircle2, Trash2 } from 'lucide-react';
import { useBranch } from '@/context/BranchContext';
import {
  DEFAULT_CUSTOM_CAKE_SCHEDULE,
  formatSeasonDateLabel,
  getResumeDateLabel,
} from '@/lib/customCakeVisibility';

interface CustomCakeVisibilityControlProps {
  onStatusChange?: (message: string) => void;
}

/** Admin control card to show/hide Custom Cake ordering manually or schedule a seasonal auto-off window. */
export default function CustomCakeVisibilityControl({
  onStatusChange,
}: CustomCakeVisibilityControlProps) {
  const {
    customCakeEnabled,
    customCakeConfig,
    customCakeStatus,
    setCustomCakeEnabled,
    saveCustomCakeConfig,
  } = useBranch();

  const [toggling, setToggling] = useState(false);
  const [savingSchedule, setSavingSchedule] = useState(false);
  const [scheduleOpen, setScheduleOpen] = useState(
    Boolean(customCakeConfig.customCakeSchedule?.enabled)
  );
  const [seasonName, setSeasonName] = useState(
    customCakeConfig.customCakeSchedule?.seasonName || ''
  );
  const [hiddenFrom, setHiddenFrom] = useState(
    customCakeConfig.customCakeSchedule?.hiddenFrom || ''
  );
  const [hiddenUntil, setHiddenUntil] = useState(
    customCakeConfig.customCakeSchedule?.hiddenUntil || ''
  );
  const [localError, setLocalError] = useState('');
  const [localNotice, setLocalNotice] = useState('');

  useEffect(() => {
    const sched = customCakeConfig.customCakeSchedule || DEFAULT_CUSTOM_CAKE_SCHEDULE;
    setSeasonName(sched.seasonName || '');
    setHiddenFrom(sched.hiddenFrom || '');
    setHiddenUntil(sched.hiddenUntil || '');
    if (sched.enabled) setScheduleOpen(true);
  }, [customCakeConfig]);

  const notify = (msg: string) => {
    setLocalNotice(msg);
    setLocalError('');
    onStatusChange?.(msg);
  };

  const handleQuickToggle = async () => {
    setToggling(true);
    setLocalError('');
    try {
      const nextVisible = !customCakeEnabled;
      await setCustomCakeEnabled(nextVisible);
      notify(
        nextVisible
          ? 'Custom Cake order option is now SHOWN on the website.'
          : 'Custom Cake order option is now HIDDEN from the website.'
      );
    } finally {
      setToggling(false);
    }
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError('');
    setLocalNotice('');

    if (!hiddenFrom || !hiddenUntil) {
      setLocalError('Please select both Season Start Date and Season End Date.');
      return;
    }
    if (hiddenFrom > hiddenUntil) {
      setLocalError('Season End Date must be on or after the Season Start Date.');
      return;
    }

    setSavingSchedule(true);
    try {
      const cleanName = seasonName.trim() || 'Festive Season';
      await saveCustomCakeConfig({
        customCakeEnabled: true,
        customCakeSchedule: {
          enabled: true,
          seasonName: cleanName,
          hiddenFrom,
          hiddenUntil,
        },
      });
      notify(
        `Seasonal pause saved for "${cleanName}" (${formatSeasonDateLabel(hiddenFrom)} – ${formatSeasonDateLabel(hiddenUntil)}). Custom Cake will automatically show again on ${getResumeDateLabel(hiddenUntil)}.`
      );
    } finally {
      setSavingSchedule(false);
    }
  };

  const handleClearSchedule = async () => {
    setSavingSchedule(true);
    setLocalError('');
    try {
      await saveCustomCakeConfig({
        customCakeEnabled: true,
        customCakeSchedule: DEFAULT_CUSTOM_CAKE_SCHEDULE,
      });
      setSeasonName('');
      setHiddenFrom('');
      setHiddenUntil('');
      setScheduleOpen(false);
      notify('Seasonal schedule cleared. Custom Cake ordering is now SHOWN.');
    } finally {
      setSavingSchedule(false);
    }
  };

  const badgeLabel =
    customCakeStatus.reason === 'season_active'
      ? `Hidden (${customCakeStatus.seasonName || 'Season'})`
      : customCakeStatus.reason === 'manual_off'
      ? 'Hidden Manually'
      : customCakeStatus.reason === 'season_upcoming'
      ? 'Shown (Season Scheduled)'
      : 'Shown';

  const badgeClasses = customCakeEnabled
    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
    : customCakeStatus.reason === 'season_active'
    ? 'bg-amber-50 text-amber-800 border-amber-200'
    : 'bg-rose-50 text-rose-700 border-rose-200';

  const statusDescription = (() => {
    const { reason, seasonName: sName, hiddenFrom: sFrom, hiddenUntil: sUntil } = customCakeStatus;
    if (reason === 'season_active') {
      return `Automatically hidden for ${sName || 'this season'} (${formatSeasonDateLabel(sFrom)} – ${formatSeasonDateLabel(sUntil)}). Will automatically re-appear on ${getResumeDateLabel(sUntil)}.`;
    }
    if (reason === 'season_upcoming') {
      return `Currently visible. Scheduled to auto-hide for ${sName || 'season'} from ${formatSeasonDateLabel(sFrom)} to ${formatSeasonDateLabel(sUntil)}, then re-appear on ${getResumeDateLabel(sUntil)}.`;
    }
    if (reason === 'season_ended') {
      return `${sName || 'Scheduled season'} ended after ${formatSeasonDateLabel(sUntil)} — Custom Cake ordering is automatically shown again.`;
    }
    if (reason === 'manual_off') {
      return 'Manually hidden across the homepage, navigation bar, footer, and custom cake page.';
    }
    return 'Custom Cake ordering section, menu link, and page are currently visible to customers.';
  })();

  return (
    <div className="bg-white rounded-2xl p-4 sm:p-5 border border-brand-chocolate/12 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-heading text-sm sm:text-base font-extrabold text-brand-chocolate">
              Custom Cake Order Option
            </span>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${badgeClasses}`}
            >
              {badgeLabel}
            </span>
          </div>
          <p className="text-xs text-brand-chocolate/75 leading-relaxed">{statusDescription}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setScheduleOpen((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl bg-brand-cream hover:bg-brand-peach border border-brand-chocolate/15 text-brand-chocolate text-xs font-bold transition-colors cursor-pointer"
          >
            <Calendar className="w-3.5 h-3.5 text-brand-caramel" />
            <span>{scheduleOpen ? 'Hide Season Schedule' : 'Set Season Off Dates'}</span>
          </button>

          <button
            type="button"
            disabled={toggling}
            onClick={handleQuickToggle}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-bold transition-colors cursor-pointer disabled:opacity-50 ${
              customCakeEnabled
                ? 'bg-rose-600 hover:bg-rose-700 text-white'
                : 'bg-emerald-600 hover:bg-emerald-700 text-white'
            }`}
          >
            {customCakeEnabled ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
            <span>
              {toggling
                ? 'Updating...'
                : customCakeEnabled
                ? 'Hide Now'
                : customCakeStatus.reason === 'season_active'
                ? 'Show Now (End Season Pause)'
                : 'Show Now'}
            </span>
          </button>
        </div>
      </div>

      {scheduleOpen && (
        <form
          onSubmit={handleSaveSchedule}
          className="pt-3 border-t border-brand-chocolate/10 space-y-3"
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <div>
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-chocolate">
                Seasonal Auto-Hide Schedule
              </h3>
              <p className="text-[11px] text-brand-chocolate/65">
                Hide custom cake orders during peak festive dates and automatically show them again when the season ends.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-brand-chocolate/75 mb-1">
                Season Name
              </label>
              <input
                type="text"
                value={seasonName}
                onChange={(e) => setSeasonName(e.target.value)}
                placeholder="e.g. Christmas & New Year"
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 bg-brand-cream/40 text-xs text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-caramel"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-brand-chocolate/75 mb-1">
                Season Off From (Start Date)
              </label>
              <input
                type="date"
                value={hiddenFrom}
                onChange={(e) => setHiddenFrom(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 bg-brand-cream/40 text-xs text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-caramel"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-brand-chocolate/75 mb-1">
                Season Off Until (Last Day Off)
              </label>
              <input
                type="date"
                value={hiddenUntil}
                min={hiddenFrom || undefined}
                onChange={(e) => setHiddenUntil(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-brand-chocolate/20 bg-brand-cream/40 text-xs text-brand-chocolate focus:outline-none focus:ring-2 focus:ring-brand-caramel"
              />
            </div>
          </div>

          {hiddenFrom && hiddenUntil && hiddenFrom <= hiddenUntil && (
            <p className="text-[11px] font-semibold text-brand-chocolate/80 bg-brand-cream/60 px-3 py-2 rounded-xl">
              Schedule preview: Hidden from{' '}
              <span className="font-extrabold">{formatSeasonDateLabel(hiddenFrom)}</span> through{' '}
              <span className="font-extrabold">{formatSeasonDateLabel(hiddenUntil)}</span>, then{' '}
              <span className="text-emerald-700 font-extrabold">
                automatically shown again on {getResumeDateLabel(hiddenUntil)}
              </span>
              .
            </p>
          )}

          {localError && (
            <p className="text-xs font-semibold text-rose-700 bg-rose-50 border border-rose-200 px-3 py-2 rounded-xl">
              {localError}
            </p>
          )}

          {localNotice && (
            <p className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>{localNotice}</span>
            </p>
          )}

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="submit"
              disabled={savingSchedule}
              className="px-4 py-2 rounded-xl bg-brand-chocolate hover:bg-brand-caramel text-brand-gold hover:text-white text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
            >
              {savingSchedule ? 'Saving Schedule...' : 'Save Season Schedule'}
            </button>

            {(customCakeConfig.customCakeSchedule?.enabled || hiddenFrom || hiddenUntil) && (
              <button
                type="button"
                disabled={savingSchedule}
                onClick={handleClearSchedule}
                className="inline-flex items-center gap-1 px-3.5 py-2 rounded-xl bg-white border border-brand-chocolate/20 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 text-brand-chocolate text-xs font-bold transition-colors cursor-pointer disabled:opacity-50"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear Schedule</span>
              </button>
            )}
          </div>
        </form>
      )}
    </div>
  );
}
