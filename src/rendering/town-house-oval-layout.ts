export const PLAZA_OVAL = { x: 550, y: 304, rx: 12, ry: 5.5 };
export const plazaOval = (inset = 0) =>
  Array.from({ length: 40 }, (_, i) => {
    const angle = (i * Math.PI) / 20;
    return {
      x: PLAZA_OVAL.x + (PLAZA_OVAL.rx - inset) * Math.cos(angle),
      y: PLAZA_OVAL.y + (PLAZA_OVAL.ry - inset) * Math.sin(angle),
    };
  });

export const plazaTreePit = (inset = 0) =>
  Array.from({ length: 40 }, (_, i) => {
    const angle = (i * Math.PI) / 20;
    return {
      x: PLAZA_OVAL.x - 8 + (2.2 - inset) * Math.cos(angle),
      y: PLAZA_OVAL.y + (2.2 - inset) * Math.sin(angle),
    };
  });
