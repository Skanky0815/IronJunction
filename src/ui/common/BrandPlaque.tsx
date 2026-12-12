import plaque from '../../rendering/assets/promotion/dampf-und-eisen.webp';
import './brand.css';

export function BrandPlaque() {
  return (
    <img
      className="brand-plaque"
      src={plaque}
      width="900"
      height="450"
      alt="Dampf und Eisen"
    />
  );
}
