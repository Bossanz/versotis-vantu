import type {Locale} from '../lib/i18n';

export function LanguageToggle({locale,onChange}:{locale:Locale;onChange:(locale:Locale)=>void}){
 return <div className="language-toggle" aria-label="Language">
  {(['th','en'] as Locale[]).map(item=><button type="button" key={item} aria-pressed={locale===item} onClick={()=>onChange(item)}>{item.toUpperCase()}</button>)}
 </div>;
}
