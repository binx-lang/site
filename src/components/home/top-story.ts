// The four moments of the story that the console on the home page tells (top-shop.ts says
// when each one begins), and the line of the screen to look at.

export const MOMENTS = [
  {
    name: "An ordinary morning.",
    text: "1,200 visitors come in, and the whole program uses 12 MB of memory.",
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
