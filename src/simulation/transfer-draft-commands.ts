import { expediteCollection } from './collection-run';
import type { GlobalHandlers } from './engine-command-types';
import {
  cancelNeighbourWagonRequest,
  requestNeighbourWagons,
} from './neighbour-wagon-requests';
import { requestStockTransfer } from './neighbour-stock-dispatch';
import { setTransferWagonDestination } from './transfer-wagon-note';
import { discardTransferDraft, saveTransferDraft } from './transfer-drafts';

export function transferDraftHandlers(): Pick<
  GlobalHandlers,
  | 'setTransferWagonDestination'
  | 'saveTransferDraft'
  | 'discardTransferDraft'
  | 'requestNeighbourWagons'
  | 'cancelNeighbourWagonRequest'
  | 'expediteCollection'
  | 'requestStockTransfer'
> {
  return {
    setTransferWagonDestination: (s, c) =>
      setTransferWagonDestination(s, c.wagonIds, c.neighbourId),
    requestNeighbourWagons: (s, c) =>
      requestNeighbourWagons(s, c.neighbourId, c.need),
    cancelNeighbourWagonRequest: (s, c) =>
      cancelNeighbourWagonRequest(s, c.requestId),
    expediteCollection,
    requestStockTransfer: (s, c) =>
      requestStockTransfer(s, c.neighbourId, c.wagonIds),
    saveTransferDraft: (s, c) => saveTransferDraft(s, c.draft),
    discardTransferDraft: (s, c) => discardTransferDraft(s, c.locomotiveId),
  };
}
