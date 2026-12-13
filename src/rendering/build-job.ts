export function buildJob<T, R>(
  create: () => Worker,
  input: T,
  fallback: (input: T) => R,
) {
  let notify: () => void;
  const started = new Promise<void>((resolve) => {
    notify = resolve;
  });
  const result = runJob(create, input, fallback, () => notify());
  return { started, result };
}

async function runJob<T, R>(
  create: () => Worker,
  input: T,
  fallback: (input: T) => R,
  started: () => void,
): Promise<R> {
  let worker: Worker | undefined;
  try {
    worker = create();
    return await requestJob<T, R>(worker, input, started);
  } catch (error) {
    console.warn('Map worker unavailable', error);
    return fallback(input);
  } finally {
    started();
    worker?.terminate();
  }
}
function requestJob<T, R>(worker: Worker, input: T, started: () => void) {
  return new Promise<R>((resolve, reject) => {
    worker.onmessage = ({ data }: MessageEvent<R | null>) =>
      data === null ? started() : resolve(data);
    worker.onerror = (event) => {
      event.preventDefault();
      reject(event.message);
    };
    worker.onmessageerror = reject;
    worker.postMessage(input);
  });
}
