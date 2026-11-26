import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckSquare,
  Clock,
  FileCheck,
  LogOut,
  Plus,
  RefreshCw,
  ShieldCheck,
  Square,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { UI_COPY } from '../data/translations.ts';
import {
  addReminderRecord,
  deleteBookmarkRecord,
  deleteEligibilityRecord,
  deleteReminderRecord,
  deleteSimulationRecord,
  toggleReminderRecord,
  updateProfile,
} from '../services/api.ts';
import type {
  EligibilityInput,
  Language,
  SimulatorInput,
  UserProfile,
  UserSegment,
} from '../types/yusr.ts';

interface PersonalWorkspaceProps {
  lang: Language;
  profile: UserProfile;
  onProfileUpdate: (profile: UserProfile) => void;
  onLanguageChange: (lang: Language) => void;
  onBackToPlatform: () => void;
  onSwitchAccount: () => void;
  onSignOut: () => void;
  onLoadEligibility: (input: EligibilityInput) => void;
  onLoadSimulation: (input: SimulatorInput) => void;
}

type WorkspaceTab = 'eligibility' | 'simulations' | 'bookmarks' | 'reminders' | 'activity';

export const PersonalWorkspace: React.FC<PersonalWorkspaceProps> = ({
  lang,
  profile,
  onProfileUpdate,
  onLanguageChange,
  onBackToPlatform,
  onSwitchAccount,
  onSignOut,
  onLoadEligibility,
  onLoadSimulation,
}) => {
  const t = UI_COPY[lang];
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('eligibility');
  const [fullName, setFullName] = useState(profile.fullName);
  const [segment, setSegment] = useState<UserSegment>(profile.segment);
  const [preferredLanguage, setPreferredLanguage] = useState<Language>(profile.preferredLanguage);
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  const [newReminder, setNewReminder] = useState('');
  const [newReminderDate, setNewReminderDate] = useState('2027-03-31');

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileSaved(false);
    try {
      const updated = await updateProfile({ fullName, segment, preferredLanguage });
      onProfileUpdate(updated);
      onLanguageChange(preferredLanguage);
      setProfileSaved(true);
      window.setTimeout(() => setProfileSaved(false), 3000);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleAddReminder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminder.trim()) return;
    const updated = await addReminderRecord({
      title: newReminder.trim(),
      dueDate: newReminderDate,
    });
    onProfileUpdate(updated);
    setNewReminder('');
  };

  const segments: UserSegment[] = [
    'individual_family',
    'small_business',
    'freelancer_creator',
    'investor',
    'green_initiative',
  ];

  const formatNum = (val: number) =>
    new Intl.NumberFormat(lang === 'ar' ? 'ar-EG' : 'en-US').format(val);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Top Return & Account Controls */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 pb-6">
        <div>
          <button
            type="button"
            onClick={onBackToPlatform}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F294A] hover:underline"
          >
            {lang === 'ar' ? (
              <ArrowRight className="h-3.5 w-3.5" />
            ) : (
              <ArrowLeft className="h-3.5 w-3.5" />
            )}
            <span>{t.profile.backToPlatform}</span>
          </button>
          <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
            {t.profile.title}
          </h1>
          <p className="mt-1 text-sm text-slate-600">{t.profile.subtitle}</p>
          <div className="mt-2 flex flex-wrap items-center gap-2 text-xs text-slate-500">
            <ShieldCheck className="h-4 w-4 text-[#0D9488]" />
            <span className="font-semibold text-[#0D9488]">{t.profile.verifiedBadge}</span>
            <span aria-hidden="true">·</span>
            <span dir="ltr" className="font-mono-tabular">
              {profile.email}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onSwitchAccount}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{t.auth.switchAccount}</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-800 transition-colors hover:bg-red-100"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>{t.auth.signOut}</span>
          </button>
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-12">
        {/* Profile Settings Column */}
        <div className="lg:col-span-4">
          <form
            onSubmit={handleSaveDetails}
            className="rounded-xl border border-slate-200 bg-white p-6"
          >
            <h2 className="text-base font-bold text-slate-900">{t.profile.detailsTitle}</h2>
            <div className="mt-4 space-y-4">
              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t.auth.nameLabel}
                </label>
                <input
                  type="text"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {t.auth.segmentLabel}
                </label>
                <select
                  value={segment}
                  onChange={(e) => setSegment(e.target.value as UserSegment)}
                  className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-[#0F294A] focus:outline-none"
                >
                  {segments.map((seg) => (
                    <option key={seg} value={seg}>
                      {t.segments[seg]}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-slate-700">
                  {lang === 'ar' ? 'اللغة المفضلة' : 'Preferred Language'}
                </label>
                <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
                  <button
                    type="button"
                    onClick={() => setPreferredLanguage('ar')}
                    className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                      preferredLanguage === 'ar'
                        ? 'bg-white text-[#0F294A] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    العربية
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreferredLanguage('en')}
                    className={`rounded-md py-1.5 text-xs font-semibold transition-colors ${
                      preferredLanguage === 'en'
                        ? 'bg-white text-[#0F294A] shadow-xs'
                        : 'text-slate-600'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingProfile}
                className="w-full whitespace-nowrap rounded-lg bg-[#0F294A] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[#173B69] disabled:opacity-60"
              >
                {t.profile.saveProfileBtn}
              </button>
              {profileSaved && (
                <p className="text-center text-xs font-semibold text-[#0D9488]">
                  {t.profile.profileSaved}
                </p>
              )}
            </div>
          </form>
        </div>

        {/* Saved Records Tabs Column */}
        <div className="lg:col-span-8">
          <div className="flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
            {(
              [
                { id: 'eligibility', label: t.profile.tabs.eligibility, count: profile.savedEligibility.length },
                { id: 'simulations', label: t.profile.tabs.simulations, count: profile.savedSimulations.length },
                { id: 'bookmarks', label: t.profile.tabs.bookmarks, count: profile.bookmarkedGuidance.length },
                { id: 'reminders', label: t.profile.tabs.reminders, count: profile.reminders.length },
                { id: 'activity', label: t.profile.tabs.activity, count: profile.activityHistory.length },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`whitespace-nowrap rounded-md px-3 py-2 text-xs font-semibold transition-colors ${
                  activeTab === tab.id
                    ? 'bg-white text-[#0F294A] shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {tab.label} ({tab.count})
              </button>
            ))}
          </div>

          <div className="mt-4">
            {activeTab === 'eligibility' && (
              <div className="space-y-3">
                {profile.savedEligibility.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                    {t.profile.emptyEligibility}
                  </div>
                ) : (
                  profile.savedEligibility.map((rec) => (
                    <div
                      key={rec.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <FileCheck className="h-3.5 w-3.5 text-[#0D9488]" />
                          <span>{new Date(rec.createdAt).toLocaleDateString()}</span>
                          <span aria-hidden="true">·</span>
                          <span>{t.segments[rec.result.input.segment]}</span>
                        </div>
                        <div className="mt-1 text-sm font-bold text-slate-900">
                          {lang === 'ar' ? rec.titleAr : rec.titleEn}
                        </div>
                        <div className="mt-1 text-xs text-slate-600">
                          {rec.result.tracks.map((tr) => tr.ruleId).join(' · ')}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onLoadEligibility(rec.result.input)}
                          className="whitespace-nowrap rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
                        >
                          {t.profile.loadInTool}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = await deleteEligibilityRecord(rec.id);
                            onProfileUpdate(updated);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700"
                          aria-label={t.profile.deleteItem}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'simulations' && (
              <div className="space-y-3">
                {profile.savedSimulations.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                    {t.profile.emptySimulations}
                  </div>
                ) : (
                  profile.savedSimulations.map((sim) => (
                    <div
                      key={sim.id}
                      className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5"
                    >
                      <div>
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <TrendingUp className="h-3.5 w-3.5 text-[#0D9488]" />
                          <span>{new Date(sim.createdAt).toLocaleDateString()}</span>
                          <span aria-hidden="true">·</span>
                          <span>{t.segments[sim.result.input.segment]}</span>
                        </div>
                        <div className="mt-1 text-sm font-bold text-slate-900">
                          {lang === 'ar' ? sim.labelAr : sim.labelEn}
                        </div>
                        <div className="font-mono-tabular mt-1 text-xs font-semibold text-[#0D9488]">
                          +{formatNum(sim.result.annualNetGainEgp)} {t.simulator.egpUnit} (
                          +{sim.result.cashflowRetentionLiftPercent}%)
                        </div>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => onLoadSimulation(sim.result.input)}
                          className="whitespace-nowrap rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-[#0F294A] hover:bg-slate-50"
                        >
                          {t.profile.loadInTool}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = await deleteSimulationRecord(sim.id);
                            onProfileUpdate(updated);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700"
                          aria-label={t.profile.deleteItem}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'bookmarks' && (
              <div className="space-y-3">
                {profile.bookmarkedGuidance.length === 0 ? (
                  <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
                    {t.profile.emptyBookmarks}
                  </div>
                ) : (
                  profile.bookmarkedGuidance.map((bm) => (
                    <div
                      key={bm.id}
                      className="rounded-xl border border-slate-200 bg-white p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <Bookmark className="h-3.5 w-3.5 text-[#0F294A]" />
                          <span className="font-mono-tabular font-semibold text-[#0F294A]">
                            {bm.ruleId}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span>{bm.sourceRef}</span>
                        </div>
                        <button
                          type="button"
                          onClick={async () => {
                            const updated = await deleteBookmarkRecord(bm.id);
                            onProfileUpdate(updated);
                          }}
                          className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700"
                          aria-label={t.profile.deleteItem}
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      {bm.question && (
                        <div className="mt-2 text-sm font-bold text-slate-900">{bm.question}</div>
                      )}
                      <p className="mt-1.5 whitespace-pre-line text-xs leading-relaxed text-slate-700">
                        {bm.answer}
                      </p>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === 'reminders' && (
              <div className="rounded-xl border border-slate-200 bg-white p-5">
                <form onSubmit={handleAddReminder} className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={newReminder}
                    onChange={(e) => setNewReminder(e.target.value)}
                    placeholder={t.profile.addReminderPlaceholder}
                    className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm focus:border-[#0F294A] focus:outline-none"
                  />
                  <input
                    type="date"
                    value={newReminderDate}
                    onChange={(e) => setNewReminderDate(e.target.value)}
                    className="rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-700"
                  />
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#173B69]"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>{t.profile.addReminderBtn}</span>
                  </button>
                </form>

                <div className="mt-4 divide-y divide-slate-100">
                  {profile.reminders.map((rem) => (
                    <div
                      key={rem.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <button
                        type="button"
                        onClick={async () => {
                          const updated = await toggleReminderRecord(rem.id, !rem.completed);
                          onProfileUpdate(updated);
                        }}
                        className="flex items-start gap-2.5 text-start"
                      >
                        {rem.completed ? (
                          <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[#0D9488]" />
                        ) : (
                          <Square className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                        )}
                        <div>
                          <div
                            className={`text-sm font-medium ${
                              rem.completed ? 'text-slate-400 line-through' : 'text-slate-800'
                            }`}
                          >
                            {lang === 'ar' ? rem.titleAr : rem.titleEn}
                          </div>
                          <div className="font-mono-tabular text-xs text-slate-500">
                            {rem.dueDate}
                          </div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={async () => {
                          const updated = await deleteReminderRecord(rem.id);
                          onProfileUpdate(updated);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-red-50 hover:text-red-700"
                        aria-label={t.profile.deleteItem}
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === 'activity' && (
              <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 bg-white">
                {profile.activityHistory.map((act) => (
                  <div key={act.id} className="flex items-start gap-3 p-4 text-xs">
                    <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
                    <div>
                      <div className="font-medium text-slate-800">
                        {lang === 'ar' ? act.descriptionAr : act.descriptionEn}
                      </div>
                      <div className="font-mono-tabular mt-0.5 text-slate-500">
                        {new Date(act.timestamp).toLocaleString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
