import {expect,it} from 'vitest';
import {loadLocale,saveLocale,t} from './i18n';

function memory():Storage{const data=new Map<string,string>();return {getItem:k=>data.get(k)??null,setItem:(k,v)=>void data.set(k,v),removeItem:k=>void data.delete(k),clear:()=>data.clear(),key:i=>[...data.keys()][i]??null,get length(){return data.size}} as Storage}

it('defaults to English and persists Thai locale',()=>{
 const storage=memory();
 expect(loadLocale(storage)).toBe('en');
 expect(saveLocale(storage,'th')).toBe(true);
 expect(loadLocale(storage)).toBe('th');
});

it('falls back to the key when a translation is missing',()=>{
 expect(t('th','missing.key' as never)).toBe('missing.key');
});

it('translates core readiness labels',()=>{
 expect(t('th','nav.governanceTasks')).toBe('งานกำกับดูแล');
 expect(t('th','actions.runAutomatedChecks')).toBe('รัน Automated checks');
});
