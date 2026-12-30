/** A colour as the light that makes it: the film's curve gives it back exactly as written. */
export const lamp = (hex) => [1, 3, 5].map((at) => {
  const shown = parseInt(hex.slice(at, at + 2), 16) / 255;
  const linear = shown <= 0.04045 ? shown / 12.92 : ((shown + 0.055) / 1.055) ** 2.4;
  return -Math.log(1 - Math.min(linear, 0.985));
});

/** A site's colours by uniform name, each one as light. A number goes as it is. */
export const lamps = (set) => Object.fromEntries(Object.entries(set).map(([name, value]) => [name, typeof value === 'string' ? lamp(value) : value]));
