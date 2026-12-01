import { useState, useEffect, useRef, lazy, Suspense } from "react";
import { Routes, Route, useLocation } from "react-router-dom";
import { LocalizedLink as Link } from "@/components/LocalizedLink";
import { applicationSchema, pagePath } from "@/lib/seo";
import { Header } from "@/components/Header";
import { PointsForm } from "@/components/PointsForm";
import { PointsResult } from "@/components/PointsResult";
import { SEOHead } from "@/components/SEOHead";
import { decodePointsData, replacePointsDataInUrl } from "@/lib/urlShare";
import { PointsData, VisaType } from "@/lib/models";
import { Separator } from "@/components/ui/separator";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Button } from "@/components/ui/button";
import { useI18n } from '@/i18n';
import { trackVisaTypeSelected, trackCalculationCompleted } from '@/lib/analytics';
import { VisaCalculatorService } from '@/services';
import { GraduationCap } from "@phosphor-icons/react/dist/ssr/GraduationCap";
import { Gear } from "@phosphor-icons/react/dist/ssr/Gear";
import { Briefcase } from "@phosphor-icons/react/dist/ssr/Briefcase";
import { Check } from "@phosphor-icons/react/dist/ssr/Check";
import { ArrowsClockwise } from "@phosphor-icons/react/dist/ssr/ArrowsClockwise";
import { BookOpen } from "@phosphor-icons/react/dist/ssr/BookOpen";

// Auto-reload on chunk load failure (stale cache after deployment)
function lazyWithRetry(factory: () => Promise<any>) {
  return lazy(() =>
    factory().catch(() => {
      // Chunk failed to load — likely stale cache, reload once
      const reloaded = sessionStorage.getItem('chunk-reload');
      if (!reloaded) {
        sessionStorage.setItem('chunk-reload', '1');
        window.location.reload();
      }
      throw new Error('Chunk load failed');
    })
  );
}

const GuideLayout = lazyWithRetry(() => import("@/pages/GuideLayout").then(m => ({ default: m.GuideLayout })));
const GuideIndex = lazyWithRetry(() => import("@/pages/GuideIndex").then(m => ({ default: m.GuideIndex })));
const GuidePage = lazyWithRetry(() => import("@/pages/GuidePage").then(m => ({ default: m.GuidePage })));
const InfoPage = lazyWithRetry(() => import("@/pages/InfoPage").then(m => ({ default: m.InfoPage })));
const FAQPage = lazyWithRetry(() => import("@/pages/FAQPage").then(m => ({ default: m.FAQPage })));

function App() {
  const { t } = useI18n();
  const location = useLocation();
  return (
    <Suspense fallback={<div className="min-h-screen bg-background flex items-center justify-center text-muted-foreground">{t('page.loading')}</div>}>
      <Routes location={{ ...location, pathname: pagePath(location.pathname) }}>
        <Route path="/" element={<CalculatorPage />} />
        <Route path="/guide" element={<GuideLayout />}>
          <Route index element={<GuideIndex />} />
          <Route path="info" element={<InfoPage />} />
          <Route path="faq" element={<FAQPage />} />
          <Route path=":slug" element={<GuidePage />} />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Suspense>
  );
}

function NotFoundPage() {
  const { t } = useI18n();
  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center gap-4 p-8 text-center">
      <h1 className="text-4xl font-bold text-foreground">404</h1>
      <p className="text-muted-foreground">{t('page.notFound')}</p>
      <div className="flex gap-3">
        <Link to="/" className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
          {t('nav.calculator')}
        </Link>
        <Link to="/guide" className="border px-4 py-2 rounded-lg text-sm font-medium hover:bg-muted transition-colors">
          {t('nav.guide')}
        </Link>
      </div>
    </div>
  );
}

function CalculatorPage() {
  const { locale, t } = useI18n();
  const resultsRef = useRef<HTMLDivElement>(null);

  // 초기 데이터 상태 정의 (비자 유형 선택 전 상태)
  const initialPointsData: PointsData = {
    visaType: null,
    educationLevel: '',
    workExperience: '',
    age: '',
    annualSalary: '',
    researchAchievements: [],
    licenses: [],
    jpNationalLicenses: 0,
    innovationBonus: false,
    researchCostBonus: false,
    academicResearchBonus: false,
    businessExecutiveBonus: 'none',
    japaneseLanguage: 'none',
    japaneseEducation: false,
    university: '',
    universityEligible: false,
    contractResearchBonus: false,
    innovativeFieldBonus: false
  };
  
  const [pointsData, setPointsData] = useState<PointsData>(
    () => decodePointsData(window.location.search) || initialPointsData
  );
  const [showAllVisaTypes, setShowAllVisaTypes] = useState(() => !pointsData.visaType);
  const [focusInputOnMount, setFocusInputOnMount] = useState(false);
  const visaToFocus = useRef<string | null>(null);

  useEffect(() => {
    if (showAllVisaTypes && visaToFocus.current) {
      document.getElementById(`visa-${visaToFocus.current}`)?.focus();
      visaToFocus.current = null;
    }
  }, [showAllVisaTypes]);

  useEffect(() => {
    replacePointsDataInUrl(pointsData);
  }, [pointsData]);

  const handleVisaTypeChange = (type: VisaType) => {
    setFocusInputOnMount(true);
    setPointsData({
      ...pointsData,
      visaType: type
    });
    // Track visa type selection
    trackVisaTypeSelected(type);
    // 실제 비자 타입이 선택된 경우에만 축소 모드로 전환
    setShowAllVisaTypes(false);
  };

  const handleViewResults = () => {
    // Track calculation completion with detailed data
    const calculationResult = VisaCalculatorService.calculatePoints(pointsData);
    
    trackCalculationCompleted({
      total_points: calculationResult.totalPoints,
      qualified: calculationResult.isQualified,
      expedited: calculationResult.isPremium,
      visa_type: pointsData.visaType as 'technical' | 'academic' | 'business',
      education_level: pointsData.educationLevel,
      work_experience: pointsData.workExperience,
      age_category: pointsData.age,
      salary_range: pointsData.annualSalary,
      has_university_bonus: pointsData.universityEligible,
      language_ability: pointsData.japaneseLanguage
    });
    
    // 모바일에서 결과 섹션으로 스크롤
    if (resultsRef.current) {
      resultsRef.current.focus({ preventScroll: true });
      resultsRef.current.scrollIntoView({
        behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth',
        block: 'start'
      });
    }
  };

  // Labels are localized via i18n keys

  return (
    <div className="min-h-screen bg-background font-sans">
      <SEOHead title={`${t('app.title')} | kodocalc.com`} description={t('app.subtitle')} path="/"
        jsonLd={[applicationSchema(locale, t('app.title'), t('app.subtitle'))]} />
      <div className="container mx-auto px-4 py-8 max-w-5xl">
        <Header primaryTitle />
        
            <Card className={`mb-6 overflow-hidden ${showAllVisaTypes ? '' : 'py-0'}`}>
              <CardContent className={showAllVisaTypes ? 'pt-6' : 'p-4'}>
                <div className={showAllVisaTypes ? 'mb-6' : ''}>
                  <div className={showAllVisaTypes ? 'flex items-center gap-2 mb-6' : 'sr-only'}>
                    <div className="w-2 h-8 bg-gradient-to-b from-primary to-primary/60 rounded-full"></div>
                    <h3 className="text-xl font-semibold text-primary">
                      {t('result.visaType')}
                    </h3>
                  </div>
                  {showAllVisaTypes ? (
                    <div className="transition-all duration-500 ease-in-out">
                      <RadioGroup
                        value={pointsData.visaType || ''}
                        onValueChange={handleVisaTypeChange}
                        className="grid grid-cols-1 md:grid-cols-3 gap-4"
                      >
                    {/* Academic Visa Card */}
                    <div 
                      className={`relative p-5 border-2 rounded-xl cursor-pointer transition-all duration-300 hover:shadow-lg focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ${
                        pointsData.visaType === 'academic' 
                          ? 'border-primary bg-primary/5 shadow-md ring-2 ring-primary/20' 
                          : 'border-muted hover:border-primary/40 hover:bg-primary/5'
                      }`}
                      onClick={() => handleVisaTypeChange('academic')}
                    >
                      <RadioGroupItem value="academic" id="visa-academic" aria-labelledby="visa-academic-name" className="sr-only" />
                      <div className="flex flex-col items-center text-center space-y-3">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                          pointsData.visaType === 'academic' ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary'
                        }`}>
                          <GraduationCap size={24} weight="duotone" />
                        </div>
                        <div>
                          <div id="visa-academic-name" className="font-semibold text-foreground">{t('visa.academic.type')}</div>
                          <div className="text-sm text-primary font-medium">{t('visa.academic.jpName')}</div>
                          <div className="text-xs text-muted-foreground mt-1">{t('visa.academic.description')}</div>
                        </div>
                        {pointsData.visaType === 'academic' && (
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                            <Check size={14} weight="bold" className="text-primary-foreground" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Technical Visa Card */}
                    <div 
                      className={`relative p-5 border-2 rounded-xl cursor-pointer transition-all duration-300 hover:shadow-lg focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ${
                        pointsData.visaType === 'technical' 
                          ? 'border-primary bg-primary/5 shadow-md ring-2 ring-primary/20' 
                          : 'border-muted hover:border-primary/40 hover:bg-primary/5'
                      }`}
                      onClick={() => handleVisaTypeChange('technical')}
                    >
                      <RadioGroupItem value="technical" id="visa-technical" aria-labelledby="visa-technical-name" className="sr-only" />
                      <div className="flex flex-col items-center text-center space-y-3">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                          pointsData.visaType === 'technical' ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary'
                        }`}>
                          <Gear size={24} weight="duotone" />
                        </div>
                        <div>
                          <div id="visa-technical-name" className="font-semibold text-foreground">{t('visa.technical.type')}</div>
                          <div className="text-sm text-primary font-medium">{t('visa.technical.jpName')}</div>
                          <div className="text-xs text-muted-foreground mt-1">{t('visa.technical.description')}</div>
                        </div>
                        {pointsData.visaType === 'technical' && (
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                            <Check size={14} weight="bold" className="text-primary-foreground" />
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Business Visa Card */}
                    <div 
                      className={`relative p-5 border-2 rounded-xl cursor-pointer transition-all duration-300 hover:shadow-lg focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2 ${
                        pointsData.visaType === 'business' 
                          ? 'border-primary bg-primary/5 shadow-md ring-2 ring-primary/20' 
                          : 'border-muted hover:border-primary/40 hover:bg-primary/5'
                      }`}
                      onClick={() => handleVisaTypeChange('business')}
                    >
                      <RadioGroupItem value="business" id="visa-business" aria-labelledby="visa-business-name" className="sr-only" />
                      <div className="flex flex-col items-center text-center space-y-3">
                        <div className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors ${
                          pointsData.visaType === 'business' ? 'bg-primary text-primary-foreground' : 'bg-primary/10 text-primary'
                        }`}>
                          <Briefcase size={24} weight="duotone" />
                        </div>
                        <div>
                          <div id="visa-business-name" className="font-semibold text-foreground">{t('visa.business.type')}</div>
                          <div className="text-sm text-primary font-medium">{t('visa.business.jpName')}</div>
                          <div className="text-xs text-muted-foreground mt-1">{t('visa.business.description')}</div>
                        </div>
                        {pointsData.visaType === 'business' && (
                          <div className="absolute -top-2 -right-2 w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                            <Check size={14} weight="bold" className="text-primary-foreground" />
                          </div>
                        )}
                      </div>
                    </div>
                      </RadioGroup>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary" aria-hidden="true">
                          {pointsData.visaType === 'academic' ? <GraduationCap size={24} weight="duotone" />
                            : pointsData.visaType === 'technical' ? <Gear size={24} weight="duotone" />
                            : <Briefcase size={24} weight="duotone" />}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold leading-snug break-keep">{t(`visa.${pointsData.visaType}.type`)}</p>
                          <p className="text-sm text-primary">{t(`visa.${pointsData.visaType}.jpName`)}</p>
                        </div>
                      </div>
                        <Button 
                          variant="outline" 
                          onClick={() => {
                            visaToFocus.current = pointsData.visaType;
                            setShowAllVisaTypes(true);
                            setPointsData(initialPointsData);
                          }}
                          className="w-full shrink-0 gap-2 whitespace-normal sm:w-auto"
                        >
                          <ArrowsClockwise size={16} />
                          {t('visa.select.other')}
                        </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
            
            {pointsData.visaType !== null && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2">
                  <PointsForm 
                    data={pointsData} 
                    setData={setPointsData} 
                    onViewResults={handleViewResults}
                    focusOnMount={focusInputOnMount}
                  />
                </div>
                <div 
                  ref={resultsRef}
                  role="region"
                  aria-label={t('result.title')}
                  tabIndex={-1}
                  className="md:col-span-1 md:sticky md:top-4 h-fit md:max-h-[calc(100vh-2rem)] md:overflow-auto"
                >
                  <PointsResult data={pointsData} />
                </div>
              </div>
            )}

        {/* Guide link section for internal linking / SEO */}
        <Card className="mt-6 bg-muted/30 border-muted">
          <CardContent className="pt-5 pb-5">
            <Link to="/guide" className="flex items-center gap-3 group">
              <BookOpen size={20} className="text-primary shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm text-foreground group-hover:text-primary transition-colors">
                  {t('footer.guide.title')}
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  {t('footer.guide.desc')}
                </div>
              </div>
              <span className="text-muted-foreground group-hover:text-primary transition-colors shrink-0">→</span>
            </Link>
          </CardContent>
        </Card>
        
        <Separator className="my-8" />
        
        <footer className="text-center text-sm text-muted-foreground">
          <p>© {new Date().getFullYear()} {t('app.title')}</p>
          <p className="mt-1">
            高度人材ポイント制度 / Points-based Preferential Immigration Treatment for Highly Skilled Foreign Professionals
          </p>
          <p className="mt-1 text-xs">
            {pointsData.visaType === 'academic' && `${t('visa.academic.jpName')} / ${t('visa.academic.enName')}`}
            {pointsData.visaType === 'technical' && `${t('visa.technical.jpName')} / ${t('visa.technical.enName')}`}
            {pointsData.visaType === 'business' && `${t('visa.business.jpName')} / ${t('visa.business.enName')}`}
          </p>
          
          {/* Disclaimer */}
          <div className="mt-4 pt-4 border-t border-muted">
            <p className="text-xs text-muted-foreground/70">
              {t('info.disclaimer')}{' '}
              <a 
                href="https://www.moj.go.jp/isa/applications/resources/newimmiact_3_system_index.html" 
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:text-primary/80 transition-colors underline"
              >
                {t('info.disclaimer.link')}
              </a>
            </p>
          </div>
          
          {/* Business Partnership & Feedback Contact */}
          <div className="mt-4 pt-4 border-t border-muted">
            <p className="text-xs text-muted-foreground/80">
              {t('footer.contact')}
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 mt-2">
              <a 
                href="mailto:kodocalc@gmail.com" 
                className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <rect width="20" height="16" x="2" y="4" rx="2"/>
                  <path d="m22 7-10 5L2 7"/>
                </svg>
                kodocalc@gmail.com
              </a>
              <span className="hidden sm:inline text-muted-foreground/50">|</span>
              <a 
                href="https://forms.gle/KiG8NP3u5eA7UvLEA" 
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs text-primary hover:text-primary/80 transition-colors"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                  <polyline points="14 2 14 8 20 8"/>
                  <line x1="16" y1="13" x2="8" y2="13"/>
                  <line x1="16" y1="17" x2="8" y2="17"/>
                  <polyline points="10 9 9 9 8 9"/>
                </svg>
                {t('footer.feedback')}
              </a>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
