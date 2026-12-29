import React from 'react';
import e from './Encuentro.module.css';

/**
 * A scene as it ends, for who has no GPU. It is not seen, nor downloaded, by anybody else. `tall` is how high the one for a
 * screen that stands is, in a width of 1080.
 */
export default function Still({ name, width = 960, height, tall, className = '' }) {
  const file = `/NeuralBI/assets/lab/encuentro/${name}`;
  const picture = <img className={`${e.still} ${className}`} src={`${file}.webp`} alt="" width={width} height={height} loading="lazy" decoding="async" />;
  if (!tall) return picture;
  return (
    <picture>
      <source media="(max-aspect-ratio: 1/1)" srcSet={`${file}-tall.webp`} width="1080" height={tall} />
      {picture}
    </picture>
  );
}
