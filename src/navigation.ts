import {catalog} from './data';
import {emptyAnswers,type Answers} from './recommendations';
export const pages = ['start','coverage','catalog','method','eligibility','identity','slots','callback','complete','journey'] as const;
export type Page = typeof pages[number];
export type Route = { page: Page; returnTo?: Route };
export type Draft = { areaId:string;planId:string;answers:Answers;retailIds:string[];slotId:string;verified:boolean;result:''|'self'|'assisted' };
export const emptyDraft:Draft={areaId:'',planId:'',answers:emptyAnswers,retailIds:[],slotId:'',verified:false,result:''};
const key='trueonline-journey-draft-v1';
export function loadDraft():Draft {
 try {
  const v=JSON.parse(sessionStorage.getItem(key)||'null');
  if (!v || !['areaId','planId','slotId'].every(k=>typeof v[k]==='string') || !Array.isArray(v.retailIds))return {...emptyDraft};
  const planId=catalog.plans.some(plan=>plan.id===v.planId)?v.planId:'';
  const a=v.answers;
  const answers=a&&Number.isInteger(a.step)&&a.step>=0&&a.step<=3&&[a.intent,a.preference,a.budget].every(x=>typeof x==='string')?a:emptyAnswers;
  return {...emptyDraft,areaId:v.areaId,planId,slotId:planId?v.slotId:'',answers,
   retailIds:v.retailIds.filter((id:unknown)=>catalog.retail.some(item=>item.id===id)),verified:Boolean(planId)&&v.verified===true,
   result:v.result==='assisted'||(planId&&v.result==='self')?v.result:''};
 }catch{return {...emptyDraft}}
}
export function saveDraft(draft:Draft){try{sessionStorage.setItem(key,JSON.stringify(draft))}catch{/* Draft remains in memory when browser storage is unavailable. */}}
export function currentRoute():Route{
 const page=location.hash.slice(1) as Page;
 const from=history.state?.returnTo as Route | undefined;
 return {page:pages.includes(page)?page:'start',returnTo:from&&pages.includes(from.page)?from:undefined};
}
