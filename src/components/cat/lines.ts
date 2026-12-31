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

/** What the screen says when a cat ends. */
export function obituary({ name, panic: p }: Visitor, killed: boolean): string {
  const file = `${name.toLowerCase()}.bx`, room = " ".repeat(`${p.line}`.length);
  if (killed) return `stopped: PID 2 (${name.toLowerCase()}) by somebody with a keyboard\n   = note: he was in the middle of a nap\n       this process stopped; the rest of the program goes on`;
  return [`panic: ${p.what}`, ` ${room}--> ${file}:${p.line}:${p.from + 3}`, ` ${room} |`, ` ${p.line} |   ${p.code}`, ` ${room} |   ${" ".repeat(p.from)}${"^".repeat(p.long)}`, ` ${room} = help: ${p.help}`, "       this process stopped; the rest of the program goes on"].join("\n");
}
export const FULL_HOUSE = ["error: too many cats (expected 1, found 2)", "No. Sandbox limit. One guest."];
