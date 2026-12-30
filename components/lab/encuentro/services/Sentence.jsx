import React from 'react';
import { whole } from '../../base/whole';

/**
 * A product's sentence, whole, with some of its words marked in it: `parts` are pieces of the very text. The picture lights
 * each one while it shows it (`createTelling`).
 */
export default function Sentence({ text, parts, className }) {
  const said = parts.map((part, i) => ({ i, part: whole(part) })).map((one) => ({ ...one, at: whole(text).indexOf(one.part) })).filter(({ at }) => at >= 0).sort((a, b) => a.at - b.at);
  const rest = whole(text);
  let last = 0;
  return (
    <p className={className}>
      {said.map(({ i, part, at }) => {
        const before = rest.slice(last, at);
        last = at + part.length;
        return <React.Fragment key={part}>{before}<span data-word={i}>{part}</span></React.Fragment>;
      })}
      {rest.slice(last)}
    </p>
  );
}
