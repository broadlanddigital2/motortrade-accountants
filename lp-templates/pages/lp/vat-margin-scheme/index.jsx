// PPC landing page: /lp/vat-margin-scheme/ ("Getting the VAT Margin Scheme Right on Used Cars"). Keyword-led address for the VAT margin scheme campaign ad group.
import MarginTemplate from '../../../templates/MarginTemplate';
import { marginProps } from '../../../lib/keywords';

export default MarginTemplate;

export function getStaticProps() {
  return { props: { ...marginProps('vat-margin-scheme'), path: '/lp/vat-margin-scheme/' } };
}
