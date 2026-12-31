// What Binx says. By mood, and by what is happening.

export type Mood = "happy" | "sleepy" | "annoyed" | "curious" | "playful" | "suspicious";

export const IDLE: Record<Mood, string[]> = {
  happy: ["You may admire me.", "Acceptable. Continue existing.", "I allowed the sun in. You're welcome.", "This is my website now.", "I have compiled my thoughts. All of them are about lunch."],
  sleepy: ["Wake me when it compiles.", "I'm not asleep. I'm waiting on a channel.", "Five more hours.", "Do not disturb. Ever."],
  annoyed: ["What.", "You're still here?", "I own this place.", "I'm turning warnings into errors.", "Personal space is not optional."],
  curious: ["Your keyboard looks edible.", "What does this one do?", "I have seen things. Mostly the rug.", "Is that a cursor? Bring it closer.", "I read your code. I sat on it, too."],
  playful: ["Run. I'll give you a head start.", "One million processes, and I chased every one.", "That semicolon was mine.", "Move the mouse. Go on. I dare you."],
  suspicious: ["Why are you watching me?", "I think the developer is watching us.", "Something moved. It was you.", "I know what you did."],
};

export const RARE = ["You're not the owner. You're the entertainment.", "I know what you did.", "There is no null here. I checked. I ate it."];

export const PET: Record<Mood, string[]> = {
  happy: ["Prrrrrrr.", "Yes. There.", "Actually... continue.", "Behind the ear. No, the other ear."],
  sleepy: ["Mmf. Prr.", "Softer. I'm off duty.", "You may continue while I ignore it."],
  annoyed: ["Stop touching me.", "error: too many hands (expected 0, found 1)", "I'm counting. That's two."],
  curious: ["What is this hand for?", "Oh. It does that.", "Interesting. Again."],
  playful: ["Got your hand.", "Prrr- HA. Mine.", "Again! No. Yes!"],
  suspicious: ["What do you want in return?", "This is a trap. Keep going.", "I'm allowing this. For now."],
};

export const TREAT = ["Finally, a competent human.", "error: expected 2 treats, found 1", "This changes nothing between us. Another.", "Accepted. The tribute is adequate.", "I was not hungry. I was owed."];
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
export const WOKEN = ["I was winning in that dream.", "This had better be a treat.", "...what year is it."];
export const SCARED = ["DID YOU HEAR THAT?", "Nothing happened. Tell no one."];
export const ZOOM = ["I HAVE TO GO THERE. NOW HERE.", "3 a.m. rules apply."];
export const AWAY = ["I'm facing the wall. The wall has better manners.", "This is my good side."];
export const KNOCK = ["I knocked that over on purpose.", "Nobody needs null.", "It was looking at me."];
export const GIFT = ["I brought you this. It was a semicolon. You didn't need it.", "A gift. Don't make it weird."];
export const CLOSE = ["Hello.", "You have something on your face. It's your face.", "I can see your open tabs."];

export const DEEDS: Record<string, [string, string]> = {
  boop: ["Boop Specialist", "Ten boops on one very patient nose."],
  meow: ["Fluent in Cat", "Terrible accent, but fluent."],
  dealer: ["Certified Treat Dealer", "Ten treats. He knows where you live."],
  disturber: ["Professional Cat Disturber", "He'll remember this."],
  tolerated: ["The Cat Tolerates You", "The highest honour there is."],
  still: ["Why Are You Still Here?", "Ten minutes. With a cat. On a website."],
  gift: ["Chosen One", "He brought you something. Be grateful."],
};
