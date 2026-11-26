import React, { useCallback, useEffect, useState } from 'react';
import { Globe, Layers, ShieldAlert, UserCheck, UserCircle2 } from 'lucide-react';
import { UI_COPY } from './data/translations.ts';
import {
  fetchSession,
  logoutSession,
  saveBookmarkRecord,
  saveEligibilityRecord,
  saveSimulationRecord,
} from './services/api.ts';
import type {
  EligibilityInput,
  EligibilityResult,
  Language,
  SimulatorInput,
  SimulatorResult,
  UserProfile,
} from './types/yusr.ts';
import { OtpAuthModal } from './components/OtpAuthModal.tsx';
import { ScaleBlueprintModal } from './components/ScaleBlueprintModal.tsx';
import { EligibilityModule } from './components/EligibilityModule.tsx';
import { SimulatorModule } from './components/SimulatorModule.tsx';
import { ExplainerModule } from './components/ExplainerModule.tsx';
import { TransparencyModule } from './components/TransparencyModule.tsx';
import { PersonalWorkspace } from './components/PersonalWorkspace.tsx';

const HERO_IMG_SRC = '/src/assets/images/yusr_hero_architecture_1795729010883.jpg';
const EMBLEM_IMG_SRC = '/src/assets/images/yusr_transparency_emblem_1795729011775.jpg';

export default function App() {
  const [lang, setLang] = useState<Language>('ar');
  const [view, setView] = useState<'platform' | 'profile'>('platform');
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [blueprintOpen, setBlueprintOpen] = useState(false);
  const [pendingActionToast, setPendingActionToast] = useState<string | null>(null);
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [emblemImgFailed, setEmblemImgFailed] = useState(false);

  const [loadedEligibilityInput, setLoadedEligibilityInput] = useState<EligibilityInput | undefined>(
    undefined
  );
  const [loadedSimulatorInput, setLoadedSimulatorInput] = useState<SimulatorInput | undefined>(
    undefined
  );

  const t = UI_COPY[lang];

  // Sync HTML dir and lang attributes cleanly
  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  // Restore verified session from HttpOnly cookie if present
  useEffect(() => {
    fetchSession()
      .then((res) => {
        if (res.authenticated && res.profile) {
          setProfile(res.profile);
          if (res.profile.preferredLanguage) {
            setLang(res.profile.preferredLanguage);
          }
        }
      })
      .catch(() => {
        // Guest preview mode
      });
  }, []);

  const toggleLanguage = useCallback(() => {
    setLang((prev) => (prev === 'ar' ? 'en' : 'ar'));
  }, []);

  const requireAuthPrompt = useCallback(() => {
    setPendingActionToast(
      lang === 'ar'
        ? 'يرجى تأكيد بريدك الإلكتروني بكود التحقق لحفظ السجلات في صفحتك الشخصية.'
        : 'Please verify your email via 6-digit OTP to save records to your personal profile.'
    );
    setAuthModalOpen(true);
    window.setTimeout(() => setPendingActionToast(null), 5000);
  }, [lang]);

  const handleSaveEligibility = useCallback(
    async (result: EligibilityResult): Promise<boolean> => {
      if (!profile) {
        requireAuthPrompt();
        return false;
      }
      const updated = await saveEligibilityRecord({
        titleAr: `تقييم أهلية — ${UI_COPY.ar.segments[result.input.segment]}`,
        titleEn: `Eligibility Check — ${UI_COPY.en.segments[result.input.segment]}`,
        result,
      });
      setProfile(updated);
      return true;
    },
    [profile, requireAuthPrompt]
  );

  const handleSaveSimulation = useCallback(
    async (result: SimulatorResult): Promise<boolean> => {
      if (!profile) {
        requireAuthPrompt();
        return false;
      }
      const updated = await saveSimulationRecord({
        labelAr: `محاكاة — ${UI_COPY.ar.segments[result.input.segment]}`,
        labelEn: `Simulation — ${UI_COPY.en.segments[result.input.segment]}`,
        result,
      });
      setProfile(updated);
      return true;
    },
    [profile, requireAuthPrompt]
  );

  const handleBookmarkGuidance = useCallback(
    async (payload: {
      ruleId: string;
      question: string;
      answer: string;
      sourceRef: string;
      classification: 'official_rule' | 'illustrative_guidance';
    }): Promise<boolean> => {
      if (!profile) {
        requireAuthPrompt();
        return false;
      }
      const updated = await saveBookmarkRecord(payload);
      setProfile(updated);
      return true;
    },
    [profile, requireAuthPrompt]
  );

  const handleSignOut = async () => {
    await logoutSession();
    setProfile(null);
    setView('platform');
  };

  const scrollToSection = (id: string) => {
    if (view !== 'platform') {
      setView('platform');
      window.setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#F7F9FC] text-slate-900">
      {/* Top Bar Contract: 3 exact zones separated by gap-8 */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xs">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-4 py-3.5 sm:px-6 lg:px-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            type="button"
            onClick={() => setView('platform')}
            className="flex shrink-0 items-center gap-2.5 whitespace-nowrap text-start focus-visible:outline-2 focus-visible:outline-[#0F294A]"
          >
            {!emblemImgFailed ? (
              <img
                src={EMBLEM_IMG_SRC}
                alt="YUSR AI Emblem"
                referrerPolicy="no-referrer"
                onError={() => setEmblemImgFailed(true)}
                className="h-8 w-8 shrink-0 rounded-md object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-[#0F294A] text-xs font-bold text-white">
                Y
              </div>
            )}
            <span className="text-base font-bold tracking-tight text-[#0F294A] whitespace-nowrap shrink-0">
              {t.brandName}
            </span>
          </button>

          {/* Zone 2: 4 Clean Single-Line Nav Links */}
          <nav className="hidden items-center gap-6 text-sm font-medium text-slate-600 md:flex">
            <button
              type="button"
              onClick={() => scrollToSection('eligibility')}
              className="whitespace-nowrap shrink-0 underline-offset-8 transition-colors hover:text-[#0F294A] hover:underline"
            >
              {t.nav.eligibility}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('simulator')}
              className="whitespace-nowrap shrink-0 underline-offset-8 transition-colors hover:text-[#0F294A] hover:underline"
            >
              {t.nav.simulator}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('explainer')}
              className="whitespace-nowrap shrink-0 underline-offset-8 transition-colors hover:text-[#0F294A] hover:underline"
            >
              {t.nav.explainer}
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('transparency')}
              className="whitespace-nowrap shrink-0 underline-offset-8 transition-colors hover:text-[#0F294A] hover:underline"
            >
              {t.nav.transparency}
            </button>
          </nav>

          {/* Zone 3: 1 Primary Action */}
          <div className="shrink-0">
            {profile ? (
              <button
                type="button"
                onClick={() => setView(view === 'profile' ? 'platform' : 'profile')}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#173B69]"
              >
                <UserCheck className="h-4 w-4 text-[#2DD4BF]" />
                <span className="max-w-[140px] truncate">{profile.fullName || t.auth.myProfile}</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthModalOpen(true)}
                className="inline-flex items-center gap-2 whitespace-nowrap shrink-0 rounded-lg bg-[#0F294A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#173B69]"
              >
                <UserCircle2 className="h-4 w-4" />
                <span>{t.auth.signIn}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Operational Utility Ribbon (below header) */}
      <div className="border-b border-slate-200 bg-slate-100/80">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2 text-xs sm:px-6 lg:px-8">
          <div className="flex items-center gap-2 text-slate-700">
            <ShieldAlert className="h-3.5 w-3.5 shrink-0 text-[#0F294A]" />
            <span className="font-medium">{t.utility.advisoryNotice}</span>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <button
              type="button"
              onClick={() => setBlueprintOpen(true)}
              className="inline-flex items-center gap-1.5 whitespace-nowrap font-semibold text-[#0F294A] underline-offset-4 hover:underline"
            >
              <Layers className="h-3.5 w-3.5" />
              <span>{t.utility.scaleBlueprint}</span>
            </button>

            <span aria-hidden="true" className="text-slate-300">
              |
            </span>

            <button
              type="button"
              onClick={toggleLanguage}
              className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-md border border-slate-300 bg-white px-2.5 py-1 font-semibold text-[#0F294A] transition-colors hover:bg-slate-50"
            >
              <Globe className="h-3.5 w-3.5 text-[#0D9488]" />
              <span>{t.utility.langSwitch}</span>
            </button>
          </div>
        </div>
      </div>

      {pendingActionToast && (
        <div className="mx-auto mt-4 max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-lg border border-teal-200 bg-teal-50 px-4 py-2.5 text-xs font-medium text-teal-950">
            {pendingActionToast}
          </div>
        </div>
      )}

      <main>
        {view === 'profile' && profile ? (
          <PersonalWorkspace
            lang={lang}
            profile={profile}
            onProfileUpdate={setProfile}
            onLanguageChange={setLang}
            onBackToPlatform={() => setView('platform')}
            onSwitchAccount={() => setAuthModalOpen(true)}
            onSignOut={handleSignOut}
            onLoadEligibility={(input) => {
              setLoadedEligibilityInput(input);
              scrollToSection('eligibility');
            }}
            onLoadSimulation={(input) => {
              setLoadedSimulatorInput(input);
              scrollToSection('simulator');
            }}
          />
        ) : (
          <>
            {/* Hero Section */}
            <section className="py-12 lg:py-16">
              <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
                <div className="grid items-stretch gap-8 lg:grid-cols-12">
                  <div className="flex flex-col justify-between lg:col-span-7">
                    <div>
                      <p className="text-xs font-semibold text-[#0D9488]">{t.hero.unitLabel}</p>
                      <h1
                        className="mt-3 max-w-2xl font-bold tracking-tight text-[#0F294A]"
                        style={{
                          fontSize: 'clamp(1.85rem, 3.4vw, 3rem)',
                          lineHeight: 1.2,
                          textWrap: 'balance',
                        }}
                      >
                        {t.hero.headline}
                      </h1>
                      <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-600">
                        {t.hero.subheadline}
                      </p>

                      <div className="mt-7 flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => scrollToSection('eligibility')}
                          className="whitespace-nowrap rounded-lg bg-[#0F294A] px-5 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#173B69]"
                        >
                          {t.hero.primaryCta}
                        </button>
                        <button
                          type="button"
                          onClick={() => scrollToSection('simulator')}
                          className="whitespace-nowrap rounded-lg border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-[#0F294A] transition-colors hover:bg-slate-50"
                        >
                          {t.hero.secondaryCta}
                        </button>
                      </div>
                    </div>

                    {!profile && (
                      <div className="mt-8 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-white px-4 py-3 text-xs text-slate-600">
                        <span>{t.auth.guestBanner}</span>
                        <button
                          type="button"
                          onClick={() => setAuthModalOpen(true)}
                          className="whitespace-nowrap font-bold text-[#0D9488] hover:underline"
                        >
                          {t.auth.signIn}
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Institutional Architectural Focal Frame */}
                  <div className="lg:col-span-5">
                    <div className="relative h-full min-h-[260px] overflow-hidden rounded-xl border border-slate-200 bg-[#0F294A]">
                      {!heroImgFailed ? (
                        <img
                          src={HERO_IMG_SRC}
                          alt="YUSR AI Public Finance Transparency Center"
                          referrerPolicy="no-referrer"
                          onError={() => setHeroImgFailed(true)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <div className="flex h-full min-h-[260px] items-center justify-center bg-gradient-to-br from-[#0F294A] to-[#0D9488] p-8 text-white">
                          <span className="text-lg font-bold">{t.brandName}</span>
                        </div>
                      )}
                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/85 via-slate-950/45 to-transparent p-4">
                        <p className="text-xs leading-relaxed text-slate-100">
                          {t.hero.imageCaption}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4-Column Institutional Proof Strip */}
                <div className="mt-10 grid divide-y divide-slate-200 rounded-xl border border-slate-200 bg-white sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4 rtl:sm:divide-x-reverse">
                  <div className="p-5">
                    <div className="text-xs text-slate-500">{t.hero.stat1Label}</div>
                    <div className="font-mono-tabular mt-1 text-lg font-bold text-[#0F294A]">
                      {t.hero.stat1Value}
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-slate-500">{t.hero.stat2Label}</div>
                    <div className="font-mono-tabular mt-1 text-lg font-bold text-[#0D9488]">
                      {t.hero.stat2Value}
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-slate-500">{t.hero.stat3Label}</div>
                    <div className="font-mono-tabular mt-1 text-lg font-bold text-[#0F294A]">
                      {t.hero.stat3Value}
                    </div>
                  </div>
                  <div className="p-5">
                    <div className="text-xs text-slate-500">{t.hero.stat4Label}</div>
                    <div className="font-mono-tabular mt-1 text-lg font-bold text-[#0F294A]">
                      {t.hero.stat4Value}
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Module 1: Proactive Tax & Facilitation Eligibility Engine */}
            <EligibilityModule
              key={loadedEligibilityInput ? JSON.stringify(loadedEligibilityInput) : 'elig-default'}
              lang={lang}
              initialInput={loadedEligibilityInput}
              onSaveResult={handleSaveEligibility}
            />

            {/* Module 2: Financial & Cashflow Impact Simulator */}
            <SimulatorModule
              key={loadedSimulatorInput ? JSON.stringify(loadedSimulatorInput) : 'sim-default'}
              lang={lang}
              initialInput={loadedSimulatorInput}
              onSaveScenario={handleSaveSimulation}
            />

            {/* Module 3: Verified Legal & Policy Explainer */}
            <ExplainerModule lang={lang} onBookmark={handleBookmarkGuidance} />

            {/* Module 4: Transparency & Decision Impact Overview */}
            <TransparencyModule
              lang={lang}
              userSegment={profile?.segment || 'small_business'}
            />
          </>
        )}
      </main>

      {/* Clean Institutional Footer */}
      <footer className="border-t border-slate-200 bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-4 text-xs text-slate-600 sm:px-6 lg:px-8">
          <div>
            <span className="font-bold text-[#0F294A]">{t.brandName}</span>
            <span aria-hidden="true" className="mx-2 text-slate-300">
              ·
            </span>
            <span>{t.brandSubtitle}</span>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="https://www.mof.gov.eg"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#0F294A] hover:underline"
            >
              mof.gov.eg
            </a>
            <a
              href="https://www.eta.gov.eg"
              target="_blank"
              rel="noreferrer"
              className="hover:text-[#0F294A] hover:underline"
            >
              eta.gov.eg
            </a>
            <span className="font-mono-tabular font-semibold text-[#0D9488]">
              {lang === 'ar' ? 'الخط الساخن للضرائب: 16395' : 'ETA Hotline: 16395'}
            </span>
          </div>
        </div>
      </footer>

      <OtpAuthModal
        isOpen={authModalOpen}
        lang={lang}
        onClose={() => setAuthModalOpen(false)}
        onAuthenticated={(newProfile) => {
          setProfile(newProfile);
          if (newProfile.preferredLanguage) {
            setLang(newProfile.preferredLanguage);
          }
        }}
      />

      <ScaleBlueprintModal
        isOpen={blueprintOpen}
        lang={lang}
        onClose={() => setBlueprintOpen(false)}
      />
    </div>
  );
}
