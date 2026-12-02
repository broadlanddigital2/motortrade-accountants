import { useEffect, useState } from 'react';
export { default as TrustBand } from './TrustBand';

export function PageShell({margin = false, children}) {
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const update = () => setCompact(window.scrollY > 30);
    update(); window.addEventListener('scroll', update, {passive: true});
    return () => window.removeEventListener('scroll', update);
  }, []);
  return <div className={`${margin ? 'margin-page' : 'location-page'}${compact ? ' compact' : ''}`}>{children}</div>;
}
export function SiteHeader({margin = false}) {
 return <header><div className="wrap head"><img src="/assets/logo.png" alt="The Motortrade Accountants" width="245" height="56" /><div><a className="phone" href="tel:01603904131">01603 904131</a><a className="button" href={margin ? '#check' : '#discovery'}>{margin ? 'Book my free check' : 'Book a discovery call'} <span aria-hidden="true">→</span></a></div></div></header>;
}
const SITE='https://themotortradeaccountants.co.uk';
const AREAS=[['East of England',[['norwich','Norwich'],['cambridge','Cambridge']]],
 ['London & South East',[['london','London'],['brighton-and-hove','Brighton and Hove'],['milton-keynes','Milton Keynes'],['oxford','Oxford'],['portsmouth','Portsmouth'],['reading','Reading'],['southampton','Southampton']]],
 ['Midlands',[['birmingham','Birmingham'],['coventry','Coventry'],['derby','Derby'],['leicester','Leicester'],['nottingham','Nottingham'],['stoke-on-trent','Stoke-on-Trent'],['wolverhampton','Wolverhampton']]],
 ['North of England',[['bradford','Bradford'],['leeds','Leeds'],['liverpool','Liverpool'],['manchester','Manchester'],['newcastle-upon-tyne','Newcastle upon Tyne'],['sheffield','Sheffield'],['sunderland','Sunderland']]],
 ['South West',[['bristol','Bristol'],['plymouth','Plymouth']]]];
const HELP=[['accounts-corporation-tax','Accounts & Corporation Tax'],['motor-trade-bookkeeping','Bookkeeping'],['motor-trade-vat-margin-scheme','VAT Margin Scheme'],['motor-trade-tax-planning','Tax planning'],['motor-trade-virtual-finance-director','Virtual Finance Director']];
// Footer: the same as the main website's footer (logo and summary, How we help, Let's talk, areas we support, legal line).
export function SiteFooter({margin = false}) {
 return <footer className="mta-site-footer"><div className="wrap">
  <div className="mta-footer-main">
   <div className="mta-footer-brand"><img src="/assets/logo.png" alt="The Motor Trade Accountants" width="250" height="57" /><p>Specialist accountants for independent used-car dealerships, garages and MOT centres.</p><p className="mta-footer-office"><strong>Based in Norwich. Supporting the motor trade UK-wide.</strong><br />Online meetings, cloud accounting and practical, ongoing support.</p></div>
   <div><h3>How we help</h3><ul className="mta-footer-links">{HELP.map(([slug,label]) => <li key={slug}><a href={`${SITE}/motor-trade-accounting-services/${slug}/`}>{label}</a></li>)}</ul></div>
   <div><h3>Let’s talk</h3><p>Tell us about your business and what you’d like help with.</p><p className="mta-footer-contact-email"><a href="mailto:enquire@themotortradeaccountants.co.uk">enquire@themotortradeaccountants.co.uk</a></p><a className="button" href={margin ? '#check' : '#discovery'}>Book a Discovery Call</a></div>
  </div>
  <div className="mta-footer-area-wrap"><details className="mta-footer-areas"><summary>Areas we support across England</summary><p>Our office is in Norwich. We support businesses in these areas remotely.</p><div className="mta-footer-area-grid">{AREAS.map(([region,places]) => <div key={region}><h4>{region}</h4><ul className="mta-footer-links">{places.map(([slug,label]) => <li key={slug}><a href={`${SITE}/motor-trade-accountants-${slug}/`}>{label}</a></li>)}</ul></div>)}</div></details></div>
  <div className="mta-footer-bottom"><p>The Motor Trade Accountants and Swinton Accountants are trading names of Swinton and Co. (Consultants) Limited.<br />Registered in England and Wales · Company number 03781302 · VAT registration number 117 6967 81 · Regulated by ICAS.</p><p>Registered office: Park Farm Business Park, Norwich Road, Hethersett, Norwich, England, NR9 3DL.</p><p><a href={`${SITE}/privacy-policy/`}>Privacy Policy</a> · <a href={`${SITE}/cookie-policy/`}>Cookie Policy</a></p><p className="mta-footer-copyright">© {new Date().getFullYear()} Motor Trade Accountants. All rights reserved.</p></div>
 </div></footer>;
}
export function Faqs({items}) {
 const schema = {'@context':'https://schema.org','@type':'FAQPage',mainEntity:items.map(([q,a]) => ({'@type':'Question',name:q,acceptedAnswer:{'@type':'Answer',text:a}}))};
 return <div className="faq-items">{items.map(([q,a],i) => <details key={q} open={i===0}><summary>{q}</summary><p>{a}</p></details>)}<script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(schema).replace(/</g,'\\u003c')}} /></div>;
}

// Canonical address, structured data (AccountingService with a photo, logo and map, plus breadcrumbs) and the
// social preview title for a landing page. Addresses use the live domain the pages are served from in production.
export function SeoExtras({path, name, description, image, crumb}) {
 const url = SITE + path;
 const logo = SITE + '/assets/logo.png';
 const graph = [
  {'@type':'AccountingService','@id':url+'#service',name,url,description,image:SITE+image,logo,telephone:'01603 904131',email:'enquire@themotortradeaccountants.co.uk',
   address:{'@type':'PostalAddress',streetAddress:'Park Farm Business Park, Norwich Road, Hethersett',addressLocality:'Norwich',postalCode:'NR9 3DL',addressCountry:'GB'},
   hasMap:'https://www.google.com/maps/search/?api=1&query=Park+Farm+Business+Park,+Norwich+Road,+Hethersett,+Norwich+NR9+3DL',
   areaServed:{'@type':'Country',name:'United Kingdom'},parentOrganization:{'@type':'Organization',name:'Swinton Accountants'}},
  {'@type':'BreadcrumbList',itemListElement:[{'@type':'ListItem',position:1,name:'Home',item:SITE+'/'},{'@type':'ListItem',position:2,name:crumb,item:url}]}];
 return <><link rel="canonical" href={url} /><meta property="og:url" content={url} /><meta property="og:description" content={description} /><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@graph':graph}).replace(/</g,'\\u003c')}} /></>;
}
