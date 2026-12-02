// PPC landing page: /lp/used-car-dealer-accountants/ ("Used Car Dealer Accountants across the UK"). Keyword-led address for the national campaign ad group.
import LocationTemplate from '../../../templates/LocationTemplate';
import { placeProps } from '../../../lib/places';

export default LocationTemplate;

export function getStaticProps() {
  return { props: { ...placeProps('uk', 'used-car'), path: '/lp/used-car-dealer-accountants/' } };
}
