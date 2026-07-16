export type Locale='en'|'th';

export const LOCALE_KEY='trustai:locale';

const translations={
 en:{
  'app.skip':'Skip to form',
  'app.subtitle':'Governance scoping / MVP',
  'status.draftSaved':'Draft saved',
  'status.draftNotRestored':'Draft not restored',
  'status.progressSaved':'Progress saved on this device',
  'status.changesNotSaved':'Changes not saved on this device',
  'status.demoBackend':'Demo backend - memory resets on restart',
  'actions.back':'Back',
  'actions.continue':'Continue',
  'actions.submitScope':'Submit scope',
  'actions.submitting':'Submitting...',
  'actions.startNewScope':'Start a new scope',
  'actions.runAutomatedChecks':'Run automated checks',
  'actions.uploadEvidenceFiles':'Upload evidence files',
  'actions.addEvidenceReference':'Add evidence reference',
  'nav.overview':'Overview',
  'nav.governanceTasks':'Governance tasks',
  'nav.methodology':'Methodology',
  'readiness.overall':'Overall readiness',
  'readiness.riskWeighted':'Risk-weighted readiness',
  'readiness.nextActions':'Next actions',
  'readiness.criticalBlockers':'Critical blockers',
  'readiness.categoryProgress':'Category progress',
  'tasks.heading':'Governance tasks',
  'tasks.eyebrow':'Control workspace',
  'tasks.intro':'Complete each task and attach an evidence reference to earn its full weighted score.',
  'tasks.uploadMapped':'Mapped {count} evidence files to governance tasks.',
  'tasks.uploadNoMatch':'No mapped controls found in selected files.',
  'tasks.uploadReadError':'Evidence files could not be read.',
  'methodology.heading':'Methodology',
 } as const,
 th:{
  'app.skip':'ข้ามไปที่ฟอร์ม',
  'app.subtitle':'กำหนด Scope การกำกับดูแล / MVP',
  'status.draftSaved':'บันทึก Draft แล้ว',
  'status.draftNotRestored':'ไม่สามารถกู้ Draft ได้',
  'status.progressSaved':'บันทึกความคืบหน้าบนอุปกรณ์นี้แล้ว',
  'status.changesNotSaved':'ยังไม่ได้บันทึกการเปลี่ยนแปลงบนอุปกรณ์นี้',
  'status.demoBackend':'Demo backend - ข้อมูล memory จะหายเมื่อ restart',
  'actions.back':'กลับ',
  'actions.continue':'ถัดไป',
  'actions.submitScope':'ส่ง Scope',
  'actions.submitting':'กำลังส่ง...',
  'actions.startNewScope':'เริ่ม Scope ใหม่',
  'actions.runAutomatedChecks':'รัน Automated checks',
  'actions.uploadEvidenceFiles':'อัปโหลดไฟล์ Evidence',
  'actions.addEvidenceReference':'เพิ่ม Evidence reference',
  'nav.overview':'ภาพรวม',
  'nav.governanceTasks':'งานกำกับดูแล',
  'nav.methodology':'วิธีคิดคะแนน',
  'readiness.overall':'ความพร้อมโดยรวม',
  'readiness.riskWeighted':'Readiness ตามน้ำหนักความเสี่ยง',
  'readiness.nextActions':'งานถัดไป',
  'readiness.criticalBlockers':'Critical blockers',
  'readiness.categoryProgress':'ความคืบหน้าตามหมวด',
  'tasks.heading':'งานกำกับดูแล',
  'tasks.eyebrow':'Control workspace',
  'tasks.intro':'ทำแต่ละงานให้ครบและแนบ Evidence reference เพื่อรับคะแนนเต็มตามน้ำหนัก',
  'tasks.uploadMapped':'Map ไฟล์ Evidence {count} รายการเข้ากับงานกำกับดูแลแล้ว',
  'tasks.uploadNoMatch':'ไม่พบ Control ที่ map ได้จากไฟล์ที่เลือก',
  'tasks.uploadReadError':'ไม่สามารถอ่านไฟล์ Evidence ได้',
  'methodology.heading':'วิธีคิดคะแนน',
 } as const,
} as const;

export type TranslationKey=keyof typeof translations.en;

export function loadLocale(storage:Storage):Locale{
 try{const value=storage.getItem(LOCALE_KEY);return value==='th'||value==='en'?value:'en'}catch{return 'en'}
}

export function saveLocale(storage:Storage,locale:Locale):boolean{
 try{storage.setItem(LOCALE_KEY,locale);return true}catch{return false}
}

export function t(locale:Locale,key:TranslationKey,params:Record<string,string|number>={}):string{
 const value=(translations[locale] as Record<string,string>)[key]??(translations.en as Record<string,string>)[key]??key;
 return Object.entries(params).reduce((text,[name,replacement])=>text.replaceAll(`{${name}}`,String(replacement)),value);
}
