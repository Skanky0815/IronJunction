import { ES300, PLACED_GLSL, PROJECT_MAIN } from '../gpu/gpu-shader';
import { ATLAS, CELL } from './glyph-layout';

const float = (value: number) => value.toFixed(8);
export const LETTER_BIAS = -0.5;

export const LETTER_SLOT_GLSL = `
uniform highp sampler2D uNumbers;
vec2 glyphCell(float code) {
  float row = floor((code + 0.5) / ${float(ATLAS.columns)});
  float column = code - row * ${float(ATLAS.columns)};
  return vec2(column * ${float(CELL.width / ATLAS.width)}, row * ${float(CELL.height / ATLAS.height)});
}
vec4 numberSlot(float slot, float row) {
  return texelFetch(uNumbers, ivec2(int(slot + 0.5), int(row + 0.5)), 0);
}`;

export const LETTER_VERTEX = `${ES300}
in vec3 aPosition;
in vec3 aNormal;
in vec3 aColor;
in vec2 aUv;
in vec4 aMaterial;
in vec4 aGlyph;
out vec3 vColor;
out vec2 vUv;
uniform float uText;${PLACED_GLSL}${LETTER_SLOT_GLSL}
void main() {
  vec3 restPoint = aPosition;
  vec3 restNormal = aNormal;
  vUv = aUv;
  if (aGlyph.x > -0.5) {
    vec4 slot = numberSlot(aGlyph.x, uText);
    restPoint += aGlyph.yzw * slot.y;
    vUv += glyphCell(slot.x);
  }${PROJECT_MAIN}
  vColor = aColor * light;
}`;

export const LETTER_FRAGMENT = `${ES300}
in vec3 vColor;
in vec2 vUv;
out vec4 finalColor;
uniform sampler2D uAtlas;
void main() {
  float cover = texture(uAtlas, vUv, ${float(LETTER_BIAS)}).r;
  finalColor = vec4(vColor * cover, cover);
}`;
