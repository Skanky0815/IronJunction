import { TrainFront } from 'lucide-react';
import { currentScene } from '../app/scene';

export function LoadingScreen({ status }: { status: string }) {
  const scene = currentScene();
  return (
    <div className="loading-screen" role="status" aria-label="Ladebildschirm">
      <TrainFront size={34} aria-hidden="true" />
      <h1>{scene.name}</h1>
      <p>{status} …</p>
    </div>
  );
}
