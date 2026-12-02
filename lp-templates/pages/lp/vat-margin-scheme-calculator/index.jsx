// PPC landing page: /lp/vat-margin-scheme-calculator/ ("VAT Margin Scheme Calculator for Car Dealers"). Keyword-led address for the VAT margin scheme campaign ad group.
import MarginTemplate from '../../../templates/MarginTemplate';
import { marginProps } from '../../../lib/keywords';

export default MarginTemplate;

export function getStaticProps() {
  return { props: { ...marginProps('calculator'), path: '/lp/vat-margin-scheme-calculator/' } };
}
