// PPC landing page: /lp/second-hand-car-margin-scheme/ ("Second-Hand Car Margin Scheme"). Keyword-led address for the VAT margin scheme campaign ad group.
import MarginTemplate from '../../../templates/MarginTemplate';
import { marginProps } from '../../../lib/keywords';

export default MarginTemplate;

export function getStaticProps() {
  return { props: { ...marginProps('second-hand'), path: '/lp/second-hand-car-margin-scheme/' } };
}
