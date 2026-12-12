import { BrandPlaque } from '../common/BrandPlaque';
import { currentScene } from '../app/scene';

export function LoadingScreen({ status }: { status: string }) {
  const scene = currentScene();
  return (
    <div className="loading-screen" role="status" aria-label="Ladebildschirm">
      <BrandPlaque />
      <h1>{scene.name}</h1>
      <p>{status} …</p>
    </div>
  );
}
