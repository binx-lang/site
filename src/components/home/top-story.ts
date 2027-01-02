// What a recorded screen of `binx top` is about: which of the four moments of the story
// it shows, and the line to look at.

export const MOMENTS = [
  {
    name: "An ordinary morning.",
    text: "1,200 visitors are on the site, and the whole program uses 12 MB of memory.",
    line: /^web server/,
  },
  {
    name: "Then buying gets slow.",
    text: "One line says why: more and more visitors wait for the payment service, and the longest wait keeps growing. Your program is fine, and now you know whom to call.",
    line: /^payments\./,
  },
  {
    name: "And a page crashes.",
    text: "Here's the reason, with the file and the line. Only those requests stopped; everybody else goes on.",
    line: /^list index/,
  },
  {
    name: "The service is back.",
    text: "Nobody is stuck any more. A few hundred receipts are waiting to be sent, and you can watch the number go down.",
    line: /^receipts/,
  },
];

const number = (frame: string[], line: RegExp) => Number(frame.find((l) => line.test(l))?.match(/ {2,}([\d,]+) /)?.[1].replace(/,/g, "") ?? 0);

// The moment that each screen belongs to. It only goes forward.
export function momentsOf(frames: string[][]): number[] {
  let at = 0;
  return frames.map((f) => {
    const stuck = number(f, MOMENTS[1].line) > 20;
    if (at === 0 && stuck) at = 1;
    if (at === 1 && f.some((l) => MOMENTS[2].line.test(l))) at = 2;
    if (at === 2 && !stuck) at = 3;
    return at;
  });
}
