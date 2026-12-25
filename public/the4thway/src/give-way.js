/*
 * The world takes a second or two to build on a computer, several on a phone. So that the page stays awake meanwhile
 * (the mark goes on growing, and no phone asks whether to close a page that does not answer), the work is done in
 * slices: `await giveWay()` between two parts lets the browser have its turn, if the last was more than 24 ms ago.
 */
const door = new MessageChannel(), waiting = [];
let last = performance.now();
door.port1.onmessage = () => {
  last = performance.now();
  waiting.shift()?.();
};
export const giveWay = () => {
  if (performance.now() - last < 24) return undefined;
  return new Promise((go) => {
    waiting.push(go);
    door.port2.postMessage(0);
  });
};
