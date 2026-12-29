import { menuAvailable } from '../../levels/menu-availability';
import { ArrowRight } from 'lucide-react';
import type { LevelData } from '../../levels/catalog';
import { StationPreview } from '../../ui/common/StationPreview';

const menus = import.meta.glob<LevelData['menu']>('../../levels/*/menu.ts', {
  eager: true,
  import: 'menu',
});
const stations = Object.entries(menus)
  .filter(([, menu]) => menuAvailable(menu))
  .map(([path, menu]) => ({ id: path.split('/').at(-2)!, menu }))
  .sort((a, b) => a.menu.order - b.menu.order);

function StationCard({ id, menu }: (typeof stations)[number]) {
  return (
    <article className="landing-feature">
      <StationPreview preview={menu.preview} />
      <h3>{menu.title}</h3>
      <p>{menu.description}</p>
      <a href={'./spiel.html?station=' + id}>
        {menu.title.split(' · ')[0]} spielen{' '}
        <ArrowRight size={16} aria-hidden="true" />
      </a>
    </article>
  );
}

export function Features() {
  return (
    <section
      id="spiel"
      className="landing-features landing-width"
      aria-labelledby="features-title"
    >
      <div className="landing-section-heading">
        <p className="landing-kicker">BETRIEBSFÜHRUNG</p>
        <h2 id="features-title">
          Wo beginnt <em>deine Schicht?</em>
        </h2>
        <p>
          Wähle deinen Bahnhof. Du stellst die Fahrstraßen, rangierst die Wagen
          und hältst den Fahrplan ein.
        </p>
      </div>
      <div className="landing-feature-grid">
        {stations.map((item) => (
          <StationCard key={item.id} {...item} />
        ))}
      </div>
    </section>
  );
}
