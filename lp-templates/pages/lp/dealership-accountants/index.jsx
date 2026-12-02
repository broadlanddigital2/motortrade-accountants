// PPC landing page: /lp/dealership-accountants/ ("Dealership Accountants across the UK"). Keyword-led address for the national campaign ad group.
import LocationTemplate from '../../../templates/LocationTemplate';
import { placeProps } from '../../../lib/places';

export default LocationTemplate;

export function getStaticProps() {
  return { props: { ...placeProps('uk', 'dealership'), path: '/lp/dealership-accountants/' } };
}
