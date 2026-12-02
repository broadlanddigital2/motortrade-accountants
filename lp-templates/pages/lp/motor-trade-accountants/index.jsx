// PPC landing page: /lp/motor-trade-accountants/ ("Motor Trade Accountants across the UK"). Keyword-led address for the national campaign ad group.
import LocationTemplate from '../../../templates/LocationTemplate';
import { placeProps } from '../../../lib/places';

export default LocationTemplate;

export function getStaticProps() {
  return { props: { ...placeProps('uk', 'motor-trade'), path: '/lp/motor-trade-accountants/' } };
}
