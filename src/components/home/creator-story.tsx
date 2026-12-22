/*
  Why BinX exists, in its creator's words: the home page shows the start and
  opens the rest on demand; the About page shows it whole. One text, so the
  two pages can never tell it differently.
*/

export function StoryTeaser() {
  return (
    <div className="home-story-text">
      <p className="home-reveal">I&apos;ve been a PHP developer for basically my whole life, and I love it. Laravel made coding feel good.</p>
      <p className="home-reveal">
        Over the years I also built services in other languages, to run on a small, not-so-powerful machine. They worked, but I always missed that feeling.
        So I started wondering: <strong>why can&apos;t I have both?</strong>
      </p>
    </div>
  );
}

export function StoryRest() {
  return (
    <div className="home-story-text">
      <p className="home-reveal">
        Code you can read like a sentence. A tool that seems to know what you need. And a program light enough to fly on that little machine. I didn&apos;t
        want to choose.
      </p>
      <p className="home-reveal">
        So I started playing with the idea of a language of my own. Then I couldn&apos;t stop. I tuned things down to a level I never imagined I&apos;d care
        about, measured everything, and threw away a lot of what I tried.
      </p>
      <p className="home-reveal">
        And here we are. BinX is what came out of it: a language that tries to be as pleasant as the stack I love, and light enough to run happily on a tiny
        machine.
      </p>
      <p className="home-reveal">
        It&apos;s not finished, and it&apos;s not perfect. But if you love your language the way I love PHP, I think you&apos;ll feel at home here. Come try
        it.
      </p>
    </div>
  );
}
