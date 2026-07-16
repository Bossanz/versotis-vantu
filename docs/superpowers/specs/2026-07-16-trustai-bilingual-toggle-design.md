# TrustAI Bilingual Toggle Design

## Goal

Add a lightweight bilingual toggle so TrustAI can switch core UI copy between English and Thai while preserving English compliance terminology where it is clearer.

## Scope

This first version translates the primary application chrome, form labels, readiness navigation, dashboard headings, governance task actions, status text, and upload/check messages. It does not translate the full governance task catalog titles/descriptions yet, because those are domain controls that need careful ISO 42001 and NIST AI RMF terminology review.

## Language Model

Support two locales:

- `en`: English
- `th`: Thai-first UI with English compliance terms retained where useful, such as Scope, Evidence, Control, Automated checks, ISO 42001, and NIST AI RMF.

The selected locale is saved in `localStorage` as `trustai:locale`. If no value exists, default to `en`.

## User Experience

Add a `TH / EN` segmented toggle in the topbar. It appears in the form topbar and the readiness topbar. Switching language updates visible UI copy immediately.

Example translations:

- `Overall readiness` -> `ความพร้อมโดยรวม`
- `Governance tasks` -> `งานกำกับดูแล`
- `Run automated checks` -> `รัน Automated checks`
- `Upload evidence files` -> `อัปโหลดไฟล์ Evidence`
- `Submit scope` -> `ส่ง Scope`
- `Progress saved on this device` -> `บันทึกความคืบหน้าบนอุปกรณ์นี้แล้ว`

## Architecture

Create `src/lib/i18n.ts` with:

- `type Locale = 'en' | 'th'`
- `loadLocale(storage: Storage): Locale`
- `saveLocale(storage: Storage, locale: Locale): boolean`
- `t(locale: Locale, key: TranslationKey): string`

`App.tsx` owns locale state and passes `locale`, `setLocale`, and translated labels to child components that need them. Keep this first version explicit and small rather than introducing React Context.

## Components

Add `LanguageToggle` as a small reusable component:

- Props: `{locale: Locale; onChange(locale: Locale): void}`
- Two buttons: `TH` and `EN`
- Uses `aria-pressed` for active language.

Update these components in the first pass:

- `App.tsx`
- `ReviewScreen.tsx`
- `ScopeDossier.tsx`
- `ReadinessWorkspace.tsx`
- `ReadinessOverview.tsx`
- `GovernanceTaskList.tsx`
- `Methodology.tsx`
- core step components where labels are short and stable

## Testing

Add tests for:

- i18n locale load/save fallback.
- `LanguageToggle` calls `onChange`.
- App topbar can switch from English to Thai and persists the choice.
- Readiness workspace shows Thai nav/action copy when locale is Thai.

Run full frontend tests, TypeScript build, and Vite production build.
