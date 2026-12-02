import { useEffect, useRef, useState } from 'react';
import { sectorGroups, painGroups, services } from '../data/content.json';
import { useCheck } from './LeadForm';
// Dots under a mobile swipe row (the element just before them). Hidden on desktop by CSS.
export function SwipeDots({count, label}) {
 const ref = useRef(null);
 const [active, setActive] = useState(0);
 useEffect(() => {
  const row = ref.current && ref.current.previousElementSibling;
  if (!row) return;
  const onScroll = () => { const card = row.children[0]; if (!card) return; const step = card.getBoundingClientRect().width + parseFloat(getComputedStyle(row).columnGap || 0); setActive(Math.min(count - 1, Math.round(row.scrollLeft / step))); };
  row.addEventListener('scroll', onScroll, {passive:true});
  return () => row.removeEventListener('scroll', onScroll);
 }, [count]);
 function go(i) { const row = ref.current.previousElementSibling; const card = row.children[i]; row.scrollTo({left: card.offsetLeft - row.children[0].offsetLeft, behavior: 'smooth'}); }
 return <div className="swipe-dots" ref={ref}>{Array.from({length:count},(_,i)=><button type="button" key={i} aria-label={`${label} ${i+1} of ${count}`} aria-current={active===i ? 'true' : undefined} onClick={()=>go(i)} />)}</div>;
}
export function SectorCards() {
 return <><div className="sectors swipe" id="sectors">{sectorGroups.map(([im,alt,n,t,p,tags]) => <article className="sector photo-sector" key={t}><div className="sector-image"><img src={`/assets/${im}`} alt={alt} loading="lazy" width="1500" height="1000" /><span>{n}</span></div><div className="sector-content"><h3>{t}</h3><p>{p}</p><div className="sector-tags">{tags.map(x=><span key={x}>{x}</span>)}</div></div></article>)}</div><SwipeDots count={sectorGroups.length} label="Business type" /></>;
}
export function PainGroups() {
 return <><div className="pain-groups swipe" id="pain">{painGroups.map(([n,t,p,r]) => <article className="pain-group" key={n}><span className="pain-index">{n}</span><div><h3>{t}</h3><p>{p}</p><span className="pain-resolution">{r}</span></div></article>)}</div><SwipeDots count={painGroups.length} label="Point" /></>;
}
export function ServiceExplorer() {
 const [selected,setSelected] = useState(0);
 const refs = useRef([]);
 const [title,heading,copy,tags,image,alt] = services[selected];
 function keyboard(event,index) {
  let next = index;
  if (event.key==='ArrowDown'||event.key==='ArrowRight') next=(index+1)%services.length;
  else if (event.key==='ArrowUp'||event.key==='ArrowLeft') next=(index+services.length-1)%services.length;
  else if (event.key==='Home') next=0;
  else if (event.key==='End') next=services.length-1;
  else return;
  event.preventDefault(); setSelected(next); refs.current[next].focus();
 }
 return <><div className="service-explorer" id="services"><div className="service-menu" role="tablist" aria-label="Explore our services" aria-orientation="vertical">{services.map(([title],i)=><button type="button" key={title} ref={el=>{refs.current[i]=el;}} className="service-tab" role="tab" id={`service-tab-${i}`} aria-controls="service-panel" aria-selected={selected===i} tabIndex={selected===i ? 0 : -1} onClick={()=>setSelected(i)} onKeyDown={e=>keyboard(e,i)}><span className="service-no">{String(i+1).padStart(2,'0')}</span><span>{title}</span><span className="service-arrow" aria-hidden="true">+</span></button>)}</div><section className="service-panel" id="service-panel" role="tabpanel" tabIndex={0} aria-labelledby={`service-tab-${selected}`}><div className="service-photo"><img src={`/assets/${image}`} alt={alt} loading="lazy" width="1500" height="1000" /><span className="service-counter">{String(selected+1).padStart(2,'0')} / 08</span></div><div className="service-detail"><p className="eyebrow">{title}</p><h3>{heading}</h3><p>{copy}</p><ul>{tags.map(t=><li key={t}>{t}</li>)}</ul><a href="#discovery" className="button">Let’s talk about your business <span aria-hidden="true">→</span></a></div></section></div><div className="service-cards swipe" aria-label="Our services">{services.map(([title,heading,copy,tags,image,alt],i)=><article className="service-card" key={title}><img src={`/assets/${image}`} alt={alt} loading="lazy" width="1500" height="1000" /><div><p className="eyebrow">{String(i+1).padStart(2,'0')} · {title}</p><h3>{heading}</h3><p>{copy}</p><ul>{tags.map(t=><li key={t}>{t}</li>)}</ul></div></article>)}</div><SwipeDots count={services.length} label="Service" /></>;
}
const questions=[
 ['Purchase price','Are repairs, preparation and overheads excluded from your purchase price?','These costs do not increase the vehicle purchase price used for the scheme.'],
 ['MOT treatment','Are you keeping the MOT in the full selling price?','Don’t subtract its value when working out the margin.'],
 ['Eligible stock','Are you checking every vehicle is eligible?','New cars and separately VAT-invoiced purchases are excluded. Imports are normally excluded, with limited exceptions.'],
 ['Part-exchanges','Are you carrying the agreed part-exchange value into the next purchase price?','The agreed value forms part of the original sale and the next vehicle’s purchase price.'],
 ['Vehicle records','Do invoices and stock entries identify each vehicle?','Include make/model and the registration number, or VIN if there is no registration.'],
];
export function SelfCheck() {
 const {answers,setAnswers} = useCheck();
 const answered = answers.filter(Boolean).length;
 const score = answers.filter(a=>a && a!=='yes').length;
 const message = answered===0 ? 'Two or more “No” or “Not sure”? Book a free check.' : answered<5 ? 'Keep going to see where a specialist check could help.' : score>=2 ? `${score} answers to take a closer look at. Let’s check your margin scheme.` : score===1 ? 'One point worth a closer look. A free check can help.' : 'Your answers look encouraging. A review of your records can help confirm the detail.';
 return <form id="self-form" className="self-form" onSubmit={e=>e.preventDefault()}>{questions.map(([title,q,explanation],i)=><fieldset className="check-row" key={title}><legend><span>{String(i+1).padStart(2,'0')}</span> {title}</legend><div className="check-question"><p>{q}</p><small>{explanation}</small></div><div className="choices">{[['yes','Yes'],['no','No'],['unsure','Not sure']].map(([value,label])=><label key={value}><input type="radio" name={`answer-${i}`} value={value} checked={answers[i]===value} onChange={()=>setAnswers(previous=>previous.map((v,j)=>i===j ? value : v))} /><span>{label}</span></label>)}</div></fieldset>)}<div className={`check-result${answered>=3 ? ' engaged' : ''}`}><div><span id="check-progress">{answered} OF 5 ANSWERED</span><p id="check-result" role="status" aria-live="polite">{message}</p><small>A starting point for a conversation, not a compliance assessment.</small></div><a href="#check" className="button dark">Check my margin scheme <span>→</span></a></div></form>;
}
