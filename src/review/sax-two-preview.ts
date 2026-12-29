import type { SaxTwo } from '../rendering/cc-spec';
import { saxC4 } from './sax-c4-preview';
export function saxTwoPreview(id: SaxTwo) {
  return saxC4(id, id === 'saxC95' ? '1785' : '1189');
}
