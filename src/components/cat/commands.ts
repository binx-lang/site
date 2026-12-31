import type { Binx } from "./brain";

const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const count = (n: number) => n.toLocaleString("en-CA");

/** What `binx check` finds when nothing is wrong. */
export const census = (cat: Pick<Binx, "cats">) => `0 errors, 0 warnings, ${cat.cats === 1 ? "1 cat" : `${count(cat.cats)} cats`}.`;

/** Things that can be typed into the room. Each one does something, or answers. */
type Command = { when: RegExp; run: (cat: Binx, words: RegExpMatchArray) => string | string[] | void };

export const HINTS = ["spawn cat", "gopher", "java", "rust", "windows", "binx check", "sudo sit", "help"];

const COMMANDS: Command[] = [
  { when: /^(help|\?|man( cat| binx)?)$/, run: () => "spawn cat · gopher · java · rust · windows · treat · pet · sit · sleep · run · binx check · binx test · and things nobody told you about" },
  { when: /^(binx )?spawn[ (]*(cat|kitten|cat\(\))?\)?$/, run: (cat) => cat.spawn() },
  {
    when: /^spawn[ (]*([\d_,. ]+) *(cats?|kittens?|processes)?\)?$/,
    run: (cat, [, n]) => {
      const many = Number(n.replace(/[_,. ]/g, "")) || 0;
      if (many < 1) return "Zero cats. The room is full of nothing. Wonderful.";
      if (many === 1) return cat.spawn();
      if (many > 1e9) return `error: ${count(many)} cats don't fit in an Int. Or in my house.`;
      cat.scatter(many);
      return many >= 1e5 ? `${count(many)} cats spawned. You can't see them: they take very little memory.` : `${count(many)} cats spawned. They're behind the sofa. We have no sofa. Think about that.`;
    },
  },
  { when: /^(kill|kill -9|stop|exit)( cat| binx| 9)?$/, run: (cat) => (cat.dismiss() ? "Signal sent. With cats, that takes a while." : ["error: you can't stop a process that owns you", "Nine lives. That was one. It was a practice one."]) },
  { when: /^(ps|top|binx top)$/, run: (cat) => `PID 1  binx  ${cat.doing}  CPU 0.1%\n${cat.company ? `PID 2  ${cat.company.who.name.toLowerCase()}  ${cat.company.doing}  in my spot\n` : ""}${count(cat.cats)} running` },
  { when: /^(gopher|fetch( gopher| toy)?|toy|go|go run.*)$/, run: (cat) => cat.fetch() },
  { when: /^(give )?treats?$/, run: (cat) => cat.treat() },
  { when: /^(pet|pet cat|pat)$/, run: (cat) => cat.pet() },
  { when: /^p+s+(p+s+)+$/, run: (cat) => cat.psps() },
  { when: /^(meow|miaou|miau|mew)\W*$/, run: (cat) => cat.meow() },
  { when: /^(sleep|nap|shutdown|halt)( now|\(.*\))?$/, run: (cat) => { cat.sleep(); return ["Finally. A function I agree with.", "sleeping(20 hours)"]; } },
  { when: /^(run|zoomies|race|binx run.*)$/, run: (cat) => cat.zoomies() },
  { when: /^(sit|stay|come|roll over|give paw|heel)$/, run: () => ["I was going to. Now I'm not.", "error: `sit` is a dog function", "Say it in BinX."] },
  { when: /^sudo\b.*$/, run: (cat) => { cat.earn("sudo"); return ["You're not in the sudoers file. I'm sitting on it.", "sudo is for people who own the house. That's me."]; } },
  { when: /^rm\b.*$/, run: (cat) => { cat.earn("sudo"); return ["error: the sandbox refused it. You don't want to see what else is in the sandbox.", "I delete things too. I start with the edge of the table."]; } },
  { when: /^(null|nil|undefined)$/, run: (cat) => { cat.knock(); return ["error: there is no null here. There's one on the stool. Watch."]; } },
  { when: /^none$/, run: () => ["`none`. That's what's in my bowl. T? was the bowl.", "some(cat) -> purr   none -> silence. You don't want none."] },
  { when: /^;+$/, run: () => ["You dropped this. It's mine now.", "error: unexpected `;`. I ate it. Next."] },
  { when: /^binx check.*$/, run: (cat) => [census(cat), "error: expected 2 treats, found 1\n  help: give 1 more", "error: `human` is never used\n  help: let _ = human"] },
  { when: /^binx test.*$/, run: () => ["test_cat_fits_in_any_box ... ok\ntest_cat_obeys ... refused to run", "2 passed, 1 pushed off the stool."] },
  { when: /^binx fmt.*$/, run: (cat) => { cat.groom(); return "Formatting."; } },
  { when: /^binx build.*$/, run: () => "Built: 1 box. I'm in it." },
  { when: /^binx( --version| version)?$/, run: () => "Yes?" },
  { when: /^(git push.*|git .*force.*)$/, run: (cat) => { cat.knock(); return ["I push things too. With force."]; } },
  { when: /^git blame.*$/, run: () => "It was you. It's always you. I have the paw prints." },
  { when: /^git .*$/, run: () => ["Nothing to commit. Everything to knit.", "On branch: the tall one, by the window."] },
  { when: /^(cat|cat .*)$/, run: () => ["That's my name. Don't wear it out.", "cat: I'm a cat, not a file viewer."] },
  { when: /^(ls|dir|ls .*)$/, run: () => "rug  stool  null  certificates/  sun/  you" },
  { when: /^(cd|cd .*|pwd)$/, run: () => "I don't change directory. The directory comes to me." },
  { when: /^(vim?|:q!?|:wq|emacs|nano)$/, run: () => ["You'll never get out now.", ":q? Doors are for asking to be opened. Then looking at."] },
  { when: /^(panic|panic\(.*\)|crash)$/, run: (cat) => { cat.scare(); return "Don't say that word."; } },
  { when: /^select\b.*$/, run: () => "select {\n  treat.receive() -> purr\n  after 5_000 -> scream\n}" },
  { when: /^(try|throw|catch)\b.*$/, run: () => ["No exceptions here. Not even for you.", "catch? You throw, I watch. That's the arrangement."] },
  { when: /^(hello|hi|hey|bonjour|salut|ol[aá]|oi)\b.*$/, run: () => ["What.", "Bonjour. Le bol est vide.", "Oi. Cadê o sachê?"] },
  { when: /^(who|whoami|who am i)\W*$/, run: () => "The one who opens the cans." },
  { when: /^(good boy|good cat|nice cat|cute|i love you)\W*$/, run: (cat) => cat.compliment() },
  { when: /^\d+ *[-+*/] *\d+$/, run: () => "4. It's always 4. Four paws." },
  { when: /^(php|laravel|\$\w+)$/, run: () => ["I know somebody who comes from there. Good with cats.", "strpos($cat, $box). Or is it $box, $cat? Nobody knows. I fit either way."] },
  { when: /^(rust|crab|ferris|borrow.*)$/, run: (cat) => cat.crab() },
  { when: /^(cargo.*|rustc.*)$/, run: () => ["Compiling cat v9.0.0. 417 crates. Wake me at 416.", "Finished in 9 lives."] },
  { when: /^unsafe.*$/, run: () => ["I'm always in an unsafe block. It's called the shelf."] },
  { when: /^clippy$/, run: () => ["Which one? The crab's or the paperclip? Both judge me. Only one is right.", "It looks like you're petting a cat. Would you like help? No. You wouldn't."] },
  { when: /^(windows.*|microsoft|msft|bsod|blue ?screen|update|reboot|restart|win(32|11)?)$/, run: (cat) => cat.blue() },
  { when: /^(vs ?code|code|visual studio)$/, run: () => ["The one good thing that came out of that window. Don't tell them.", "I have 43 extensions. All of them are claws."] },
  { when: /^(teams|outlook|office|word|excel|powerpoint|sharepoint|azure|bing|edge|ie|internet explorer|copilot|onedrive|notepad)$/, run: (_, [word]) => ({
    teams: "It's ringing. It's always ringing. Nobody has ever found the window.", outlook: "I replied to all. It said meow.", office: "I sit on the keyboard for free. They call it a subscription.",
    word: "I moved one picture by one pixel. The whole house shifted.", excel: "It says I was born on January 9, 1900. It turns everything into a date.", powerpoint: "Next slide. Next. Next. I'm asleep.",
    sharepoint: "I hid a mouse in there in 2014. Not even I can find it.", azure: "A cloud. I watched it for an hour. It rained invoices.", bing: "I asked it where the food is. It asked me to try another browser.",
    edge: "I like edges. I push things off them.", ie: "He'll answer your message from 2009 soon.", "internet explorer": "He'll answer your message from 2009 soon.",
    copilot: "I'm also a copilot. I sit on the map and suggest things nobody asked for.", onedrive: "It took my toys and left me shortcuts to them.", notepad: "Perfect. Finished. So they put an assistant in it.",
  } as Record<string, string>)[word] },
  { when: /^(python|snake)$/, run: () => ["Indent once more and I'll hiss.", "A snake that needs an environment to live in. Virtual, too.", "It would have caught the mouse. At run time."] },
  { when: /^(java|coffee|mug|jvm|spring( boot)?|kotlin|cafe|café)$/, run: (cat) => cat.coffee() },
  { when: /^(javascript|js|node|npm.*|typescript|ts)$/, run: () => ["NaN of your business.", "I tried to sleep on node_modules. I sank.", "[] + [] is an empty string. My bowl is also an empty string.", "=== is just == that stopped trusting people. I respect that."] },
  { when: /^(c|c\+\+|cpp)$/, run: () => ["I once drank after the end of the bowl. Undefined behaviour. I saw things.", "Segmentation fault. The rug is gone. The rug was never there.", "It gives you nine ways to initialise a cat. All of them leak."] },
  { when: /^(c#|csharp|\.net|dotnet)$/, run: () => "The other mug. Same coffee, nicer handle." },
  { when: /^(ruby|rails)$/, run: () => "Pretty. Shiny. Slow to come when called. We have a lot in common." },
  { when: /^(haskell|monad.*)$/, run: () => "A cat is a monoid in the category of laps. Don't ask." },
  { when: /^(erlang|elixir|beam)$/, run: () => "Let it crash. I've been saying that about the glass on your desk." },
  { when: /^(zig|swift|perl|cobol|lisp|scheme|lua|scala|assembly|bash|sql)$/, run: (_, [word]) => ({
    zig: "I zig. Then I zag. That's called zoomies.", swift: "So am I, when the can opens.", perl: "I walked across the keyboard. It compiled.",
    cobol: "Respect your elders. He still pays your salary.", lisp: "((((purr))))", scheme: "I don't scheme. I plan.", lua: "Small, quiet, lives inside other things. Like me and boxes.",
    scala: "Six ways to say no. I only need one.", assembly: "mov treat, cat", bash: "I bash things too. Ask the mug.", sql: "SELECT * FROM fridge. 0 rows. This is an outrage.",
  } as Record<string, string>)[word] },
];

/** Runs what somebody typed. Gives what there is to say, if he doesn't say it himself. */
export function run(cat: Binx, text: string): string | void {
  const line = text.trim().replace(/\s+/g, " ").toLowerCase();
  if (!line) return;
  for (const { when, run } of COMMANDS) {
    const words = line.match(when);
    if (words) {
      const said = run(cat, words);
      return Array.isArray(said) ? any(said) : said;
    }
  }
  const word = text.trim().split(/\s+/)[0].slice(0, 24);
  return any([`error: unknown command \`${word}\` (did you mean \`treat\`?)`, `error: \`${word}\` isn't a cat thing\n  help: try \`help\``, `I heard \`${word}\`. I chose not to.`]);
}
