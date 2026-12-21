import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { I18nManager } from 'react-native';
import { APP_LANGUAGES } from '../vision';
import { safeGetItem, safeSetItem } from '../safeStorage';

/**
 * i18n seam: typed bundles for top languages, English fallback per key,
 * persisted choice, RTL flag. Screens migrate key-by-key via useI18n().t();
 * untranslated screens keep English copy (never blank). Full bundle
 * extraction / OTA translations plug in behind this API.
 */
export const I18N_KEYS = [
  'app.tagline','nav.rooms','nav.today','nav.feeds','nav.coach','nav.me',
  'common.back','common.continue','common.cancel','common.save','common.retry',
  'common.freeForever','settings.title','settings.language','rooms.title',
  'rooms.find','feeds.title','coach.title','sos.title','donate.title',
  'a11y.sos','a11y.back','offline.banner','journal.title','journal.private',
  'safety.personNow','coach.journey','practitioner.trust',
] as const;
export type I18nKey = (typeof I18N_KEYS)[number];
type Bundle = Partial<Record<I18nKey, string>>;

const en: Record<I18nKey, string> = {
  'app.tagline': 'Together in Wisdom', 'nav.rooms': 'Rooms', 'nav.today': 'Today',
  'nav.feeds': 'Feeds', 'nav.coach': 'Coach', 'nav.me': 'Me', 'common.back': 'Back',
  'common.continue': 'Continue', 'common.cancel': 'Cancel', 'common.save': 'Save',
  'common.retry': 'Retry', 'common.freeForever': 'Free forever · not-for-profit',
  'settings.title': 'Settings', 'settings.language': 'Language', 'rooms.title': 'Rooms',
  'rooms.find': 'Find my room', 'feeds.title': 'Topic feeds', 'coach.title': 'Coach',
  'sos.title': 'Local community SOS', 'donate.title': 'Donations & free forever',
  'a11y.sos': 'SOS, get support now', 'a11y.back': 'Back',
  'offline.banner': 'You are offline — everything still works, saved things send later',
  'journal.title': 'Private journal', 'journal.private': 'Only on this device — share only if you choose',
  'safety.personNow': 'A person, right now', 'coach.journey': 'Your journey, your choice',
  'practitioner.trust': 'Trust, in the open',
};

export const BUNDLES: Record<string, Bundle> = {
  en,
  hi: { 'app.tagline': 'ज्ञान में एक साथ', 'nav.rooms': 'कक्ष', 'nav.today': 'आज', 'nav.feeds': 'फ़ीड', 'nav.coach': 'कोच', 'nav.me': 'मैं', 'common.back': 'वापस', 'common.continue': 'आगे बढ़ें', 'common.cancel': 'रद्द करें', 'common.save': 'सहेजें', 'common.retry': 'फिर कोशिश करें', 'common.freeForever': 'हमेशा मुफ़्त · गैर-लाभकारी', 'settings.title': 'सेटिंग्स', 'settings.language': 'भाषा', 'rooms.title': 'कक्ष', 'rooms.find': 'मेरा कक्ष खोजें', 'feeds.title': 'विषय फ़ीड', 'coach.title': 'कोच', 'sos.title': 'स्थानीय समुदाय SOS', 'donate.title': 'दान और हमेशा मुफ़्त', 'a11y.sos': 'SOS, अभी सहायता पाएं', 'a11y.back': 'वापस', 'offline.banner': 'आप ऑफ़लाइन हैं — सब कुछ चलता रहेगा, सहेजी चीज़ें बाद में भेजी जाएंगी', 'journal.title': 'निजी डायरी', 'journal.private': 'केवल इस डिवाइस पर — साझा करें तभी जब आप चाहें', 'safety.personNow': 'अभी एक इंसान से बात करें', 'coach.journey': 'आपकी यात्रा, आपका चुनाव', 'practitioner.trust': 'भरोसा, खुलकर' },
  bn: { 'app.tagline': 'জ্ঞানে একসাথে', 'nav.rooms': 'কক্ষ', 'nav.today': 'আজ', 'nav.me': 'আমি', 'common.back': 'ফিরে যান', 'common.continue': 'চালিয়ে যান', 'common.cancel': 'বাতিল', 'common.save': 'সংরক্ষণ', 'settings.title': 'সেটিংস', 'settings.language': 'ভাষা', 'rooms.find': 'আমার কক্ষ খুঁজুন' },
  ta: { 'app.tagline': 'ஞானத்தில் ஒன்றாக', 'nav.rooms': 'அறைகள்', 'nav.today': 'இன்று', 'nav.me': 'நான்', 'common.back': 'பின்செல்', 'common.continue': 'தொடரவும்', 'common.cancel': 'ரத்து', 'common.save': 'சேமி', 'settings.title': 'அமைப்புகள்', 'settings.language': 'மொழி', 'rooms.find': 'என் அறையைக் கண்டறி' },
  te: { 'app.tagline': 'జ్ఞానంలో కలిసి', 'nav.rooms': 'గదులు', 'nav.today': 'ఈరోజు', 'nav.me': 'నేను', 'common.back': 'వెనుకకు', 'common.continue': 'కొనసాగించు', 'common.cancel': 'రద్దు', 'common.save': 'సేవ్', 'settings.title': 'సెట్టింగ్‌లు', 'settings.language': 'భాష', 'rooms.find': 'నా గదిని కనుగొనండి' },
  mr: { 'app.tagline': 'ज्ञानात एकत्र', 'nav.rooms': 'खोल्या', 'nav.today': 'आज', 'nav.me': 'मी', 'common.back': 'मागे', 'common.continue': 'पुढे जा', 'common.cancel': 'रद्द करा', 'common.save': 'जतन करा', 'settings.title': 'सेटिंग्ज', 'settings.language': 'भाषा', 'rooms.find': 'माझी खोली शोधा' },
  as: { 'app.tagline': 'জ্ঞানত একেলগে', 'nav.rooms': 'কোঠা', 'nav.today': 'আজি', 'nav.me': 'মই', 'common.back': 'উভতি যাওক', 'common.continue': 'আগবাঢ়ক', 'common.cancel': 'বাতিল', 'common.save': 'সংৰক্ষণ', 'settings.title': 'ছেটিংছ', 'settings.language': 'ভাষা', 'rooms.find': 'মোৰ কোঠা বিচাৰক' },
  es: { 'app.tagline': 'Juntos en sabiduría', 'nav.rooms': 'Salas', 'nav.today': 'Hoy', 'nav.feeds': 'Temas', 'nav.coach': 'Guía', 'nav.me': 'Yo', 'common.back': 'Atrás', 'common.continue': 'Continuar', 'common.cancel': 'Cancelar', 'common.save': 'Guardar', 'common.retry': 'Reintentar', 'common.freeForever': 'Gratis siempre · sin fines de lucro', 'settings.title': 'Ajustes', 'settings.language': 'Idioma', 'rooms.title': 'Salas', 'rooms.find': 'Encontrar mi sala', 'feeds.title': 'Temas', 'coach.title': 'Guía', 'sos.title': 'SOS comunitario local', 'donate.title': 'Donaciones y gratis siempre', 'a11y.sos': 'SOS, pedir apoyo ahora', 'a11y.back': 'Atrás', 'offline.banner': 'Estás sin conexión — todo sigue funcionando, lo guardado se enviará después', 'journal.title': 'Diario privado', 'journal.private': 'Solo en este dispositivo — comparte solo si quieres', 'safety.personNow': 'Una persona, ahora mismo', 'coach.journey': 'Tu camino, tu elección', 'practitioner.trust': 'Confianza, a la vista' },
  pt: { 'app.tagline': 'Juntos em sabedoria', 'nav.rooms': 'Salas', 'nav.today': 'Hoje', 'nav.me': 'Eu', 'common.back': 'Voltar', 'common.continue': 'Continuar', 'common.cancel': 'Cancelar', 'common.save': 'Salvar', 'settings.title': 'Definições', 'settings.language': 'Idioma', 'rooms.find': 'Encontrar minha sala' },
  fr: { 'app.tagline': 'Ensemble en sagesse', 'nav.rooms': 'Salons', 'nav.today': "Aujourd'hui", 'nav.me': 'Moi', 'common.back': 'Retour', 'common.continue': 'Continuer', 'common.cancel': 'Annuler', 'common.save': 'Enregistrer', 'settings.title': 'Réglages', 'settings.language': 'Langue', 'rooms.find': 'Trouver mon salon' },
  ar: { 'app.tagline': 'معًا في الحكمة', 'nav.rooms': 'الغرف', 'nav.today': 'اليوم', 'nav.me': 'أنا', 'common.back': 'رجوع', 'common.continue': 'متابعة', 'common.cancel': 'إلغاء', 'common.save': 'حفظ', 'settings.title': 'الإعدادات', 'settings.language': 'اللغة', 'rooms.find': 'ابحث عن غرفتي' },
  ur: { 'app.tagline': 'حکمت میں ایک ساتھ', 'nav.rooms': 'کمرے', 'nav.today': 'آج', 'nav.me': 'میں', 'common.back': 'واپس', 'common.continue': 'جاری رکھیں', 'common.cancel': 'منسوخ', 'common.save': 'محفوظ کریں', 'settings.title': 'ترتیبات', 'settings.language': 'زبان', 'rooms.find': 'میرا کمرہ تلاش کریں' },
};

export function translate(locale: string, key: I18nKey, vars?: Record<string, string | number>): string {
  let s = BUNDLES[locale]?.[key] ?? en[key];
  if (vars) for (const [k, v] of Object.entries(vars)) s = s.replace(`{${k}}`, String(v));
  return s;
}
export const isRtlLocale = (code: string) => !!APP_LANGUAGES.find((l) => l.code === code)?.rtl;
/** Coverage per locale, for honest translation progress UI. */
export const bundleCoverage = (code: string) =>
  Math.round((Object.keys(BUNDLES[code] ?? {}).length / I18N_KEYS.length) * 100);

const STORAGE_KEY = 'isangha-locale-v1';
type Ctx = { locale: string; rtl: boolean; setLocale: (c: string) => void; t: (k: I18nKey, v?: Record<string, string | number>) => string };
const I18nContext = createContext<Ctx>({ locale: 'en', rtl: false, setLocale: () => {}, t: (k, v) => translate('en', k, v) });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [locale, setLocaleState] = useState('en');
  useEffect(() => {
    safeGetItem(STORAGE_KEY).then((v) => { if (v && BUNDLES[v]) setLocaleState(v); }).catch(() => {});
  }, []);
  const setLocale = useCallback((code: string) => {
    if (!BUNDLES[code]) return;
    setLocaleState(code);
    void safeSetItem(STORAGE_KEY, code).catch(() => {});
    // RTL layout flip needs native restart; flag only, never force silently.
    if (I18nManager.isRTL !== isRtlLocale(code)) I18nManager.allowRTL(isRtlLocale(code));
  }, []);
  const value = useMemo<Ctx>(() => ({
    locale, rtl: isRtlLocale(locale), setLocale,
    t: (k, v) => translate(locale, k, v),
  }), [locale, setLocale]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}
export const useI18n = () => useContext(I18nContext);
