import type {ReactNode} from 'react';
const paths:Record<string,ReactNode>={
 pin:<><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,
 box:<><rect x="3" y="5" width="18" height="14" rx="3"/><path d="M3 10h18m-13 5h4"/></>,
 person:<><circle cx="12" cy="7" r="3.5"/><path d="M4.5 21v-2a7.5 7.5 0 0 1 15 0v2"/></>,
 phone:<path d="m8 3 2 5-2.5 2c1.3 3.3 3.5 5.6 6.7 6.7l2-2.5 4.8 2v3c0 1.5-1.2 2.5-2.7 2.3A19.2 19.2 0 0 1 2.7 5.8C2.5 4.2 3.4 3 5 3Z"/>,
 check:<path d="m4 12 5 5L20 6"/>,back:<path d="m14 5-7 7 7 7"/>,edit:<><path d="m4 17 12-12 3 3L7 20l-4 1Z"/></>,
 screen:<><rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8m-4-4v4m-2-13 5 2.5-5 2.5Z"/></>,
 wifi:<><path d="M2 8c6-5 14-5 20 0M5 12c4-4 10-4 14 0m-10 4c2-2 4-2 6 0"/><circle cx="12" cy="19" r="1"/></>,
 clock:<><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></>};
export function Icon({name}:{name:string}){return <svg aria-hidden="true" viewBox="0 0 24 24" className="icon" fill="none" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>}
export function Choice({icon,title,description,onClick,accent=false}:{icon:string;title:string;description:string;onClick:()=>void;accent?:boolean}){return <button className={'choice '+(accent?'accent':'')} onClick={onClick}><span className="choiceIcon"><Icon name={icon}/></span><span><strong>{title}</strong><small>{description}</small></span></button>}
export function InfoRow({label,children,edit}:{label:string;children:ReactNode;edit?:()=>void}){return <div className="infoRow"><div><small>{label}</small><strong>{children}</strong></div>{edit&&<button className="textbtn" onClick={edit} aria-label={'แก้ไข'+label}>แก้ไข</button>}</div>}

export function StepHeading({step, title, level=2}:{step:number;title:string;level?:1|2}){
  const Heading=level===1?'h1':'h2';
  return <Heading className="stepHeading"><span className="stepNumber" aria-hidden="true">{step}</span><span className="gradientText">{title}</span></Heading>;
}
