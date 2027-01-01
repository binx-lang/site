// What Binx says. By mood, and by what is happening.

export type Mood = "happy" | "sleepy" | "annoyed" | "curious" | "playful" | "suspicious";

export const IDLE: Record<Mood, string[]> = {
  happy: ["You may admire me.", "Acceptable. Continue existing.", "I allowed the sun in. You're welcome.", "This is my website now.", "I have compiled my thoughts. All of them are about lunch.",
    "No null, no exceptions. Some naps.", "I'm one process. I act like a million."],
  sleepy: ["Wake me when it compiles.", "I'm not asleep. I'm waiting on a channel.", "Five more hours.", "Do not disturb. Ever.", "select {\n  treat.receive() -> wake\n}"],
  annoyed: ["What.", "You're still here?", "I own this place.", "I'm turning warnings into errors.", "Personal space is not optional.",
    "error: `human` is never used", "This isn't a bug. This is a cat.", "warning: patience goes out of scope here"],
  curious: ["Your keyboard looks edible.", "What does this one do?", "I have seen things. Mostly the rug.", "Is that a cursor? Bring it closer.", "I read your code. I sat on it, too.",
    "What's behind that wall? `T?`. Probably none.", "Tabs or spaces? I sit on both.", "Is it a List of treats? Say it's a List."],
  playful: ["Run. I'll give you a head start.", "One million processes, and I chased every one.", "That semicolon was mine.", "Move the mouse. Go on. I dare you.",
    "Race condition! I win.", "I found a bug. I ate it. You're welcome.", "Type `spawn cat`. I need somebody to blame."],
  suspicious: ["Why are you watching me?", "I think the developer is watching us.", "Something moved. It was you.", "I know what you did.",
    "Somebody added a dependency. I can smell it.", "It works on your machine. I live on your machine.", "You opened the dev tools. I felt that."],
};

export const RARE = ["You're not the owner. You're the entertainment.", "I know what you did.", "There is no null here. I checked. I ate it.", "Everything is a copy. Except me."];

export const PET: Record<Mood, string[]> = {
  happy: ["Prrrrrrr.", "Yes. There.", "Actually... continue.", "Behind the ear. No, the other ear."],
  sleepy: ["Mmf. Prr.", "Softer. I'm off duty.", "You may continue while I ignore it."],
  annoyed: ["Stop touching me.", "error: too many hands (expected 0, found 1)", "I'm counting. That's two."],
  curious: ["What is this hand for?", "Oh. It does that.", "Interesting. Again."],
  playful: ["Got your hand.", "Prrr- HA. Mine.", "Again! No. Yes!"],
  suspicious: ["What do you want in return?", "This is a trap. Keep going.", "I'm allowing this. For now."],
};

export const TREAT = ["Finally, a competent human.", "error: expected 2 treats, found 1", "This changes nothing between us. Another.", "Accepted. The tribute is adequate.", "I was not hungry. I was owed.",
  "match treat {\n  some(t) -> purr\n  none -> judge\n}", "error: `treat` was moved into cat", "warning: this treat has no test", "treats.len() == 1. Explain yourself."];
export const FULL = ["I couldn't. Leave it there. And there.", "warning: value `treat` is never used. Kidding.", "Put it with the others."];
export const PSPS = ["pspspsps? Pathetic.", "I heard you the first time. In 2019.", "I have a name. It's in the address bar.", "...what.", "That's not even a valid function."];
export const COMPLIMENT = ["Correct.", "Obviously. Next.", "Go on. I have time.", "You're the first to notice today. Third, actually.", "Your taste is improving."];
export const LEAVE = ["Wait. Where are you going?", "I didn't say you could stop.", "Fine. I was leaving first.", "Good. ...Hello?"];
export const TAIL = ["That is attached to me.", "The tail is read-only.", "Rude. Offended. Hurt. Rude."];
export const NOSE = ["Boop detected.", "That's my nose.", "Again? Really?"];
export const PAW = ["Those are load-bearing.", "Hands off the hands.", "I need those for your keyboard."];
export const BODY = ["That's a trap. You were warned.", "Careful. This part has claws nearby.", "Hm. Lower. Too low."];
export const IGNORE = ["(Binx has seen you.)", "(Binx is a wall now.)", "(No answer. The ear moved, though.)"];
export const MEOW = ["Your accent is terrible.", "Did you just call my mother a rug?", "Meow yourself.", "Finally, someone who speaks properly."];
export const FAST = ["What was THAT.", "I saw it. I'm going to get it.", "Do that again."];
export const WOKEN = ["I was winning in that dream.", "This had better be a treat.", "...what year is it.", "Who called my process?"];
export const SCARED = ["DID YOU HEAR THAT?", "Nothing happened. Tell no one."];
export const SIX = ["Six... seveeeen.", "SIX. SEVEN.", "Six, seveeen. Don't ask."];
export const SEVEN = [
  "I don't know what it means either. My paws did it.",
  "error: `67` has no meaning\n  help: that's the meaning",
  "Nobody saw that. You have no proof.",
  "assert_eq(6, 7) failed. I did it anyway.",
  "I'm 9 lives old and I just did that.",
];
/** The big eyes: while he does them, when they're over, and when they worked. */
export const PLEAD = ["Please.", "One treat. It's for a friend. The friend is me.", "I haven't eaten since the last commit.", "I'm very small. Look how small.", "Approve my pull request.", "It's only one more permission. Click Allow."];
export const PLEADED = ["Ow. My eyes. How does the one with the boots do this?", "That's all you get. The sword costs extra.", "Eyes: closed. Request: still open.", "Fine. I'll escalate this to your keyboard.", "It works on everybody. You have no heart. Respect."];
export const FELL = ["Too easy.", "And... scene.", "Never fails. No boots needed.", "Social engineering. Patch yourself."];
export const ZOOM = ["I HAVE TO GO THERE. NOW HERE.", "3 a.m. rules apply."];
export const AWAY = ["I'm facing the wall. The wall has better manners.", "This is my good side."];
export const KNOCK = ["I knocked that over on purpose.", "Nobody needs null.", "It was looking at me.", "null is not a value. It's a target.", "Fixed. The compiler does the same, with less style."];
export const GIFT = ["I brought you this. It was a semicolon. You didn't need it.", "A gift. Don't make it weird."];
export const CLOSE = ["Hello.", "You have something on your face. It's your face.", "I can see your open tabs.", "So this is where the errors come from."];

export const HUNG = ["I hung it myself. Don't ask how.", "It's on the wall. It's crooked on purpose.", "Frame it? I already did."];

export const DEEDS: Record<string, [string, string]> = {
  boop: ["Boop Specialist", "Ten boops on one very patient nose."],
  meow: ["Fluent in Cat", "Terrible accent, but fluent."],
  dealer: ["Certified Treat Dealer", "Ten treats. He knows where you live."],
  disturber: ["Professional Cat Disturber", "He'll remember this."],
  tolerated: ["The Cat Tolerates You", "The highest honour there is."],
  still: ["Why Are You Still Here?", "Ten minutes. With a cat. On a website."],
  gift: ["Chosen One", "He brought you something. Be grateful."],
  parent: ["Parent Process", "You spawned a cat. It's your responsibility now."],
  sudo: ["Not in the Sudoers File", "The attempt was noted. By a cat."],
};

// The stuffed gopher.
export const TOY = ["This is Gopher. He's clean. I washed him. With my mouth.", "He goes everywhere with me. He's a goroutine.", "Don't look at the eye. He's sensitive about the eye."];
export const CRAB = ["He wants to borrow my rug. He brought a lifetime for it.", "He says I can't share the bowl and drink from it. Not at the same time.", "A crab. Fearless, he says. He checked everything twice first.", "He won't sit down until I prove who owns the chair.", "He asked if I am Send. I am Sit."];
export const RETURNED = ["He gave everything back. Before I noticed. I'm not used to that.", "Annoying. Polite. Never wrong. Like me, without polite.", "He was still compiling when he left.", "No garbage left behind. I checked. I respect the crab.", "He fearlessly walked sideways out of the conversation."];
export const BLUE = ["I pressed nothing. That was an update.", "It asked me to restart. I asked it to leave.", "He'll be back on Tuesday. With patches.", "I've crashed a glass, a mug and a block. Never a whole wall.", "Have you tried turning the cat off and on again? Don't."];
export const SMELL = ["What is that smell. Is that... enterprise?", "Something is starting up. Slowly.", "I hear a factory. Making factories."];
export const DESPISE = ["AbstractMugFactory. It needs a Factory to hold coffee.", "3 billion devices. None of them mine.", "public static void why", "It throws NullPointerException. I throw it back.", "They told me the coffee is still warming up. Since 1995."];
export const COLLECTED = ["Garbage collected.", "There. No finally block needed.", "I have released the resource.", "Uncaught. As intended."];
export const PLAY = ["Got him. Again. He never learns.", "He lets me win. That's friendship.", "if err != nil { bite }", "He doesn't say much. He returns two values: himself, and a problem."];
export const SQUEAK = ["*squeak*", "Hands off Gopher.", "*squeak* He likes you. I'm jealous."];

/** The other cats. Each is somebody. */
export type Visitor = { name: string; came: string[]; idle: string[]; touched: string[]; binx: string[]; left: string; panic: Panic };
/** How one ends: said the way a BinX program says it. */
export type Panic = { what: string; line: number; code: string; from: number; long: number; help: string };
export const VISITORS: Record<"rusty" | "dolly" | "pid", Visitor> = {
  rusty: {
    name: "Rusty",
    came: ["I only came to borrow the bowl.", "Is this rug free? I checked. Twice."],
    idle: ["I'll give the bowl back. I always give it back.", "Nobody else is using this sunbeam? Good. It's mine until I leave it.", "I don't trust that stool.", "It took me an hour to get in. It was worth it."],
    touched: ["You may look. One at a time.", "Borrowed pets only."],
    binx: ["That's Rusty. Count the bowls.", "Oh good. He's going to inspect the rug."],
    left: "He returned the bowl first. Then he crashed. Professional.",
    panic: { what: "list index out of bounds: the index is 9, but the list has 9 lives (index 0 to 8)", line: 9, code: "let next = lives[9]", from: 17, long: 1, help: "a cat's lives go from 0 to 8: check `i < lives.len()` before you jump" },
  },
  dolly: {
    name: "Dolly",
    came: ["$hello.", "I was here before all of you. I'm still everywhere."],
    idle: ["I run most of the web. From this rug.", "$nap = true.", "People say I changed. I did. You should visit.", "I start fresh on every visit. Who are you?"],
    touched: ["$purr++;", "Aww. $thank_you."],
    binx: ["Dolly! She taught my human everything.", "Be nice to Dolly. My human started with her."],
    left: "She'll be back on the next request. She always is.",
    panic: { what: "division by zero: 1 sunbeam / 0 cats willing to share", line: 404, code: "let mine = sunbeam / sharing.len()", from: 19, long: 1, help: "nobody shares a sunbeam: check the number first" },
  },
  pid: {
    name: "Pid",
    came: ["Hi! I'm a process!", "I'm small! I start fast!"],
    idle: ["Are there more of me?", "I share nothing! It's mine! It's a copy!", "What's a null? Can I eat it?", "If I crash, somebody starts me again. Isn't that nice?"],
    touched: ["Hihi!", "Again! Again!"],
    binx: ["That's Pid. My child process. Don't feed him, he forks.", "He takes 2 KB. And the whole rug."],
    left: "He's fine. He's small. He starts fast.",
    panic: { what: "too much recursion: he was chasing the tail of a cat chasing its tail", line: 2, code: "self.chase(self.tail)", from: 5, long: 5, help: "a tail is a loop: use `for`, and a maximum" },
  },
};
export const UNMOVED = ["One process crashed. I didn't even blink.", "This process stopped. The rest of the cat goes on.", "Isolation. I share nothing. Especially not feelings.", "Type `spawn cat`. He won't remember a thing."];

const GOES_ON = "       this process stopped; the rest of the program goes on";

// How any cat may end. The name goes where NAME is.
export const ENDINGS = [
  `gc: collected 1 cat (NAME), 11 MB of fluff
   = note: nothing was holding on to it: no lap, no hand, no box
   = note: BinX has no garbage collector. This one came with the mug
   = help: pet your cats, or they are unreachable`,
  `Segmentation fault (cat dumped)
   = note: NAME sat on an address that wasn't there
   = note: BinX checks its indexes. NAME was written in C`,
  `error: use of a cat after it was moved
  --> NAME.bx:7:9
   |
 6 |   box.push(NAME)
   |            - it moved in here, by itself
 7 |   pet(NAME)
   |       ^ and it isn't coming out
   = help: there is always a box. There is never a cat.clone()`,
  `deadlock: every cat is waiting for the other one
   = note: NAME waits for you to open the door
   = note: the door waits for NAME to decide
   = help: receive_within(5_000), then close it`,
  `race: two cats wrote to one sunbeam
   = note: binx won, NAME lost, the sunbeam is now NaN
   = help: send cats through a channel. They fit`,
  `killed: out of memory
   = note: NAME remembered every closed door since 2009
   = help: set "max_memory". Then hide the doors`,
  `HTTP/1.1 410 Gone
   Cat-Name: NAME
   Cat-Status: elsewhere
   Retry-After: dinner`,
  `CONFLICT (cat/cat): merge conflict in the good spot
   <<<<<<< binx
   mine
   =======
   also binx's
   >>>>>>> NAME
   = note: resolved using "ours"`,
  `error: NAME is never used
   = note: a cat that nobody uses is an error here, like a variable
   = help: name it \`_NAME\` if it's there on purpose`,
  `java.lang.NullPointerException: NAME is null
       at cat.AbstractCatFactoryBean.meow(AbstractCatFactoryBean.java:1995)
       at cat.CatProxyDecoratorImpl.meow(CatProxyDecoratorImpl.java:404)
       ... 312 more
   = note: somebody left the mug on`,
  `timeout: NAME didn't answer within 5,000 ms
   = note: it heard you
   = note: it always hears you`,
  `Working on updates: 30%
   = note: don't turn off your cat
   = note: NAME will restart several times, always in the middle of something
   = help: there is no "later". There was never a "later"`,
  `error[E0505]: cannot move out of NAME because it is borrowed
   = note: borrowed here: by a sunbeam
   = note: the crab was right. The crab is always right
   = help: consider cloning the sunbeam`,
  `Uncaught (in promise) undefined is not a cat
   = note: NAME promised to stay
   = note: nobody awaited`,
];

/** What the screen says when a cat ends: its own way the first time, then any. */
export function obituary({ name, panic: p }: Visitor, killed: boolean, turn = 0): string {
  const file = `${name.toLowerCase()}.bx`, room = " ".repeat(`${p.line}`.length);
  if (killed) return `stopped: PID 2 (${name.toLowerCase()}), by somebody with a keyboard\n   = note: in the middle of a nap\n${GOES_ON}`;
  if (turn) return `${ENDINGS[(turn - 1) % ENDINGS.length].replaceAll("NAME", name.toLowerCase())}\n${GOES_ON}`;
  return [`panic: ${p.what}`, ` ${room}--> ${file}:${p.line}:${p.from + 3}`, ` ${room} |`, ` ${p.line} |   ${p.code}`, ` ${room} |   ${" ".repeat(p.from)}${"^".repeat(p.long)}`, ` ${room} = help: ${p.help}`, GOES_ON].join("\n");
}

/** What is said when nobody finds it. */
export const LOST = [
  "looked under the rug, behind the stool and in the box",
  "it was here a moment ago. So was my sandwich",
  "searched 1 room in 0.3 ms. Cats are faster",
  "have you tried shaking the treats?",
];

/** The room's own log: things come and go, and somebody writes it down. */
export const LOG = {
  spawn: ["spawned PID 2 (NAME)", "NAME joined the room. No password was needed", "PID 2 (NAME): started, stretched, sat down"],
  fell: ["block: free fall. `free` as in memory", "warning: the stool has no bounds check", "null has been dereferenced, by paw"],
  back: ["supervisor: block restarted, attempt 4,097", "block: rolled back to the last known good stool", "restored from backup. He'll delete it again"],
  toyCame: ["import gopher: 1 toy, 3 stains, 0 errors", "gopher: vendored, by mouth"],
  toyGone: ["gc: gopher collected. It had it coming", "defer toy.Close() ran, at last", "all gophers are asleep: deadlock. Toy removed"],
  mugCame: ["loading 1 mug... 4,212 classes", "mug: warming up the JVM. And the coffee"],
  mugGone: ["gc: freed 1 mug, 2 factories, 1 FactoryFactory. The room paused for 340 ms", "mug: finalize() may run. Some day", "mug: deprecated since 1.0, removed today"],
  crabCame: ["borrow checker: entering, sideways", "crab: compiling 417 crates before coming in"],
  crabGone: ["crab: dropped at the end of its scope. No garbage", "borrow checker: 0 leaks, 1 smug cat"],
  six: ["six: seven", "expected a number, found a generation", "for i in 6..8 { wave(i) }"],
  blue: ["an update nobody asked for is ready", "restarting in 3, 1, 98..."],
  treat: ["treat moved into cat. It can't be used after this", "1 treat consumed, exactly once. Kafka is jealous", "treat: freed. Very freed"],
};
export const FULL_HOUSE = ["error: too many cats (expected 1, found 2)", "No. Sandbox limit. One guest."];
