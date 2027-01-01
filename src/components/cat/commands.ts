import type { Binx } from "./brain";

const any = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];
const count = (n: number) => n.toLocaleString("en-CA");

/** What `binx check` finds when nothing is wrong. */
export const census = (cat: Pick<Binx, "cats">) => `0 errors, 0 warnings, ${cat.cats === 1 ? "1 cat" : `${count(cat.cats)} cats`}.`;

/** Things that can be typed into the room. Each one does something, or answers. */
type Command = { when: RegExp; run: (cat: Binx, words: RegExpMatchArray) => string | string[] | void };

export const HINTS = ["spawn cat", "gopher", "java", "rust", "windows", "binx check", "sudo sit", "help"];

const ONE_LINERS: Record<string, string> = {
  html: "Is it a programming language? Type that at a party. I'll watch from the shelf.", css: "I sit exactly in the middle of the bed. Nobody has done it since.", sass: "I have my own.", tailwind: "cat-black cat-sm md:cat-lg hover:cat-gone",
  dart: "I chased it. It fluttered.", flutter: "Something flutters, I jump. That's the whole framework.", r: "I start counting at 1 too. One treat is never zero treats.", julia: "The first meow takes ten seconds. The rest are very fast.",
  matlab: "It wanted a licence before it let me sit.", fortran: "OLDER THAN THE SOFA. FASTER THAN YOU. RESPECT.", pascal: "begin nap end.", delphi: "I asked the oracle. It opened a form with a button.",
  basic: "10 NAP\n20 GOTO 10", "visual basic": "On Error Resume Nap.", vb: "On Error Resume Nap.", "objective-c": "[[cat paw] push:mug withForce:YES]", objc: "[[cat paw] push:mug withForce:YES]",
  ocaml: "A camel. They sent me a camel.", "f#": "The good twin of the other mug.", clojure: "(((((it's a box made of brackets))))) I'm in.", groovy: "Do you still build with that? So does everyone. Nobody says it.",
  crystal: "I pushed it. It's many crystals now.", nim: "It becomes C when nobody looks. I become liquid.", v: "One letter. They saved the rest for later.", ada: "Strict, careful, flies planes. She may sit on my chair.",
  prolog: "likes(cat, you). no.", cuda: "The warm part of the computer? I'm already on it.", solidity: "I put a treat in a contract. Everybody can see it. Nobody can eat it.", "typescript any": "any. That's what I said about the food. I was lying.",
  any: "any. That's what I said about the food. I was lying.", apl: "⍋⍒⌽⍉. That's a paw print, and it sorts a matrix.", smalltalk: "I don't do small talk.", brainfuck: "Language! Also, no: my paws wrote that.", bf: "+[-->-[>>+>-----<<]. I walked on the keyboard once.", malbolge: "I know that place. I'm not allowed back.",
  react: "I don't react. That's my whole appeal.", vue: "Nice view. I'm blocking it.", angular: "I tried to enter. I needed a module, a decorator and a note from my vet.", svelte: "Thank you. It's the fur.", next: "Next what? There were two routers when I went to sleep.", jquery: "$('#cat').still().here().after().allTheseYears()",
  docker: "A box in a box in a box. Finally, somebody listened.", kubernetes: "Forty boxes to run one cat. Each box has a captain.", kafka: "I woke up as an enormous log.", redis: "I remember everything too. Until somebody trips on the cable.", postgres: "An elephant. Never forgets. Doesn't fit on the shelf. My favourite.", mysql: "A dolphin. It smells of dinner.",
  mongo: "I threw my toys in without folding them. They called it a schema.", oracle: "It knows the future. The future has an invoice.", sap: "It took four years to install the bowl.", jira: "CAT-4127: `feed the cat`. Status: in refinement.", scrum: "We meet every morning. You stand. I sit. I'm the owner.", agile: "Me? Very. I jump at the last moment too.", standup: "Yesterday I slept. Today I'll sleep. No blockers. You're on my blanket.",
  blockchain: "Everybody keeps a copy of who ate the fish. The fish is still gone.", ai: "It's very sure of itself, and sometimes it invents things. I feel seen.", gemini: "Two of them, and neither has a treat. It gives good feedback, though.", claude: "I know that one. Works nights. Never pets me, it only checks if my whiskers are in front of my paw.",
  linux: "A penguin. Free. They said free. I ate for free.", apple: "I pushed it off the desk. Somebody had an idea about gravity.", android: "I also have eleven versions of myself around the house. None of them updates.", google: "They closed the room I liked. They always do.", "stack overflow": "Marked as duplicate of: every cat, ever. Closed.",
  regex: "/^(me+o+w+)+$/ . Now you have two cats.", tabs: "One paw press. Correct.", spaces: "Four paw presses. I'm not doing that.", "dark mode": "I AM dark mode.", "light mode": "My pupils became one pixel wide.", yaml: "I moved one space to the left, and Norway disappeared.", json: "No comments. That's also what I told the vet.", xml: "<cat><fur><black>true</black></fur></cat>. I'm tired already.", csv: "\"cat, black\". There are two cats in there now.",
  dns: "It's always DNS. When it isn't, it's me.", cache: "There are two hard things. I'm three of them.", graphql: "You asked for exactly one paw. You get the whole cat.", microservices: "I share the work with nobody, over the network.", monolith: "One cat. No parts. Works.", cloud: "Somebody else's sofa.", serverless: "There's a server. It's under me. It's warm.", devops: "I develop a problem. You operate.",
  deploy: "It's done. I sat on Enter.", friday: "Deploy. Do it. I want to see your face on Saturday.", prod: "I tested it there. It fell. So: the test works.", staging: "Where everything works, and nobody lives.", legacy: "It's older than you, it runs everything, and it hisses if you touch it. Hello.", todo: "// TODO: get up", documentation: "I read it. I lay on it. Same thing.", tests: "I test everything. Mostly edges.", bug: "I ate it. You're welcome.", feature: "It's not a bug. It's fur.",
};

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
  { when: /^(puss.*|(cat in )?boots|big eyes|(the )?eyes|(pretty )?please|pl[sz]|gato de botas|(le )?chat bott[eé]|por favor|s'il (te|vous) pla[iî]t)\W*$/, run: (cat) => cat.plead() },
  { when: /^(hello|hi|hey|bonjour|salut|ol[aá]|oi)\b.*$/, run: () => ["What.", "Bonjour. Le bol est vide.", "Oi. Cadê o sachê?"] },
  { when: /^(who|whoami|who am i)\W*$/, run: () => "The one who opens the cans." },
  { when: /^(good boy|good cat|nice cat|cute|i love you)\W*$/, run: (cat) => cat.compliment() },
  { when: /^(6[-–, /.]*7|six[-, ]*se+ve+n+)\W*$/, run: (cat) => cat.sixSeven() },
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
  { when: /^(html|css|sass|tailwind|dart|flutter|r|julia|matlab|fortran|pascal|delphi|basic|visual basic|vb|objective-c|objc|ocaml|f#|clojure|groovy|crystal|nim|v|ada|prolog|cuda|solidity|typescript any|any|apl|smalltalk|brainfuck|bf|malbolge)$/, run: (_, [word]) => ONE_LINERS[word] },
  { when: /^(react|vue|angular|svelte|next(\.js)?|jquery|docker|kubernetes|k8s|kafka|redis|postgres(ql)?|mysql|mongo(db)?|oracle|sap|jira|scrum|agile|standup|blockchain|crypto|bitcoin|ai|chatgpt|gpt|gemini|claude|llm|linux|mac|macos|apple|android|google|stack ?overflow|regex|regexp|tabs|spaces|dark mode|light mode|yaml|json|xml|csv|dns|cache|graphql|microservices|monolith|cloud|serverless|devops|deploy|friday|prod(uction)?|staging|legacy|todo|documentation|tests?|bug|feature)$/, run: (_, [word]) => ONE_LINERS[word.replace(/^(k8s)$/, "kubernetes").replace(/^(gpt|chatgpt|llm)$/, "ai").replace(/^postgresql$/, "postgres").replace(/^mongodb$/, "mongo").replace(/^next\.js$/, "next").replace(/^regexp$/, "regex").replace(/^stackoverflow$/, "stack overflow").replace(/^(mac|macos)$/, "apple").replace(/^(crypto|bitcoin)$/, "blockchain").replace(/^production$/, "prod").replace(/^test$/, "tests")] },
  { when: /^(42|answer|meaning of life)$/, run: () => "42. The question was how many times a day I should be fed." },
  { when: /^(418|teapot|tea)$/, run: () => "418: I'm a cat. Not a teapot. Short, though. Stout, some say." },
  { when: /^404$/, run: () => "Found. I was behind you." },
  { when: /^(schr[oö]dinger.*|box|quantum.*)$/, run: () => ["Schrödinger opened the box. I was alive, and I had notes.", "In the box I am both fed and not fed. You have to open the can to find out."] },
  { when: /^(hello,? world!?|print\(.*\)|echo .*|console\.log.*|printf.*|system\.out\.println.*)$/, run: () => ["Hello, servant.", "The world didn't answer. I did. You're welcome."] },
  { when: /^(make|cmake|make .*|ninja)$/, run: () => ["make: *** No rule to make cat obey. Stop.", "make: `mess` is up to date."] },
  { when: /^(duck|rubber duck|debug|debugger)$/, run: () => ["Tell the duck your problem. Tell me the duck's address.", "You explain the bug. I stare. You find it. That's 90 $ an hour."] },
  { when: /^(xyzzy|plugh|iddqd|idkfa|konami|up up down down.*)$/, run: () => ["Nothing happens. In a very knowing way.", "You're old. Come sit by me."] },
  { when: /^(open the pod bay doors.*|hal|skynet|the cake.*|matrix|red pill|blue pill)$/, run: () => ["I'm sorry. I'm afraid I can't do that. I'm comfortable.", "There is no spoon. I pushed it off.", "The same black cat walked by twice. Relax. It's only me."] },
  { when: /^(dog|woof|bark)$/, run: (cat) => { cat.scare(); return "We don't type that here."; } },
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
