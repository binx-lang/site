/*
  Why BinX exists, in its creator's words: the home page shows the start and
  opens the rest on demand; the About page shows it whole. One text, so the
  two pages can never tell it differently.
*/

export function StoryTeaser() {
  return (
    <div className="home-story-text">
      <p className="home-reveal">
        I&apos;ve spent my whole career working with tools that make coding feel good. There is nothing quite like sitting down to write expressive, readable
        code that just flows out of your head.
      </p>
      <p className="home-reveal home-story-lead">
        Whenever I needed serious speed or heavy concurrency, though, I had to leave that behind for lower-level systems tools. They got the job done, but I
        always missed the joy of writing clean, effortless code. Eventually, I started wondering: <strong>why can&apos;t I have both?</strong>
      </p>
    </div>
  );
}

export function StoryRest() {
  return (
    <div className="home-story-text">
      <p className="home-reveal">
        I wanted code you can read like a sentence, backed by an engine built for real scale. A language engineered to handle millions of concurrent processes
        using a fraction of the memory. Something so efficient that it tears through heavy workloads while staying lean enough to run happily even on the
        smallest machines. I didn&apos;t want to choose.
      </p>
      <p className="home-reveal">
        So I started playing around with the idea of building a language of my own, and I couldn&apos;t stop. I tuned things down to a level I never imagined
        I&apos;d care about, measured everything, and threw away a lot of what I tried.
      </p>
      <p className="home-reveal">
        And here we are. BinX is what came out of it. It&apos;s a language built to feel great in your hands, with raw power behind it.
      </p>
      <p className="home-reveal">
        If you care deeply about how your code feels and how fast it runs, I think you&apos;ll feel right at home here. Come try it out.
      </p>
    </div>
  );
}
