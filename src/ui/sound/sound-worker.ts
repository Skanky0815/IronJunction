import { loadOffice } from './recorded-office';
import { loadCab } from './recorded-cab';
import { loadVillage } from './recorded-village';
import { loadHandSwitch, loadLine } from './recorded-line';
import { loadWorkshop } from './recorded-workshop';
import { loadNature } from './recorded-nature';
import { loadIndustry, loadPlatform, loadYards } from './recorded-industry';
import { loadRunning, loadDrain, loadDepot } from './recorded-running';
import { loadExhaust, recordedExhaust } from './recorded-exhaust';
import { renderTakes, TAKE_NAMES, type TakeMessage } from './synth/takes';

function send(message: TakeMessage) {
  self.postMessage(message, {
    transfer: message.takes.map((take) => take.buffer),
  });
}

async function prepareRunning() {
  const takes = await loadRunning();
  if (takes) {
    send({ name: 'buffer', takes: takes.buffer });
    send({ name: 'impact', takes: takes.impact });
    send({ name: 'couple', takes: takes.couple });
    send({ name: 'uncouple', takes: takes.uncouple });
  }
  return takes;
}

async function prepareDepot() {
  const takes = await loadDepot();
  if (!takes) return;
  send({ name: 'water', takes: takes.water });
  send({ name: 'coal', takes: takes.coal });
}

async function prepareStations() {
  await Promise.all(
    [
      loadPlatform(),
      loadIndustry(),
      loadYards(),
      loadNature(),
      loadVillage(),
      loadCab(),
      loadOffice(),
      loadWorkshop(),
      loadLine(),
      loadHandSwitch(),
    ].map(async (request) => {
      const messages = await request;
      messages?.forEach(send);
    }),
  );
}

async function prepare() {
  const stations = prepareStations();
  const depot = prepareDepot();
  const recording = loadExhaust();
  const running = prepareRunning();
  const drain = loadDrain().then((takes) => {
    if (takes) send({ name: 'drain', takes });
  });
  for (const name of TAKE_NAMES) {
    if (name === 'goods' || name === 'express' || name === 'tank') {
      const data = await recording;
      if (data) send(recordedExhaust(name, data));
    } else if (
      name === 'pump' ||
      name === 'rumble' ||
      name === 'simmer' ||
      name === 'railJoint' ||
      name === 'brakeGrind' ||
      name === 'brakeSqueal'
    ) {
      const takes = (await running)?.[name];
      send(takes ? { name, takes } : renderTakes(name));
    } else send(renderTakes(name));
  }
  await Promise.all([drain, depot, stations]);
  self.close();
}

void prepare();
