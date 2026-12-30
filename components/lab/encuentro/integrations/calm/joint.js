/**
 * What the integrations tell whoever comes after them: whether everything there is connected (`day`). Without a picture it is from the start.
 * `hear(call)` is told of each change, and gives back how to stop hearing.
 */
export function createJoint() {
  const ears = new Set();
  const joint = {
    day: true,
    set(next) {
      const news = Object.keys(next).some((name) => joint[name] !== next[name]);
      Object.assign(joint, next);
      if (news) ears.forEach((call) => call(joint));
    },
    hear(call) { ears.add(call); return () => ears.delete(call); },
  };
  return joint;
}
