export const MANSI_PROFILE = {
  name: "Mansi Dixit",
  firstName: "Mansi",
  role: "HR & Talent Acquisition",
  linkedinUrl: "https://www.linkedin.com/in/mansidixit3/",
  linkedinHandle: "linkedin.com/in/mansidixit3",
  photoUrl: "/mansi.jpg",
  chatTime: "12:09 AM",
} as const;

export type DodgeStage = {
  label: string;
  memo: string;
};

export const DODGE_STAGES: readonly DodgeStage[] = [
  {
    label: "nice try, hr",
    memo: "That button is currently serving its notice period.",
  },
  {
    label: "nope",
    memo: 'Didn\'t you promise no "we\'ll get back to you"?',
  },
  {
    label: "error 403",
    memo: "System policy blocks rejecting good company.",
  },
  {
    label: "too slow",
    memo: "Honestly admiring your dedication to clicking Reject at midnight.",
  },
  {
    label: "resigned",
    memo: "Update: the Reject button has officially resigned.",
  },
  {
    label: "click hire",
    memo: "At this point you're just playing tag with a button.",
  },
  {
    label: "give up",
    memo: "HR compliance requires clicking Hire Zaheer now.",
  },
];

export const PORTRAIT_TAPS: readonly string[] = [
  "10/10 candidate experience.",
  "Best HR on LinkedIn, easily.",
  "Replies in 60 seconds at 12:09 AM.",
  "One arrow, two goals energy.",
  "Go ahead, drag the photo again.",
];

export const MEMO_NOTES: readonly string[] = [
  'One arrow, two goals. Make you laugh at your lowest, and prove the coding skills. No "we\'ll get back to you."',
  "Playable things here: chase Reject, drag Mansi's photo, tweak the Scorecard, or open Play in the dock.",
  "Built live right after a 12:09 AM LinkedIn DM, purely to pass the technical round.",
];

export type OfferPerk = {
  index: string;
  title: string;
  detail: string;
};

export const OFFER_PERKS: readonly OfferPerk[] = [
  {
    index: "01",
    title: "Bad-day laughs",
    detail: "Guaranteed on your lowest days, with zero corny dad jokes.",
  },
  {
    index: "02",
    title: "Personal full-stack dev",
    detail: "On call whenever a site, app, or random tech thing misbehaves.",
  },
  {
    index: "03",
    title: "Genuine company",
    detail: "Calm listening on heavy days and loud cheering when you win.",
  },
  {
    index: "04",
    title: "Zero ghosting policy",
    detail: 'Suspiciously fast midnight replies. Never a "we\'ll circle back."',
  },
];

export const NICE_NOTES: readonly string[] = [
  'Anyone who plays along with a "Hire me" DM at 12:09 AM already has elite energy.',
  "You spend all day taking care of people and teams. Nice to be the one getting appreciated for once.",
  "Easily the coolest, warmest HR on LinkedIn. 10/10 interview experience.",
  "Hope the new year brings you calmer Mondays, bigger wins, and way more reasons to smile.",
  "Proof that one random midnight message can turn into the best part of the night.",
  "If this made you smile even once, consider the technical round passed. Coffee is officially on the schedule.",
];

export const GAME_COMPLIMENTS: readonly string[] = [
  "smooth catch.",
  "elite hr reflexes.",
  "one arrow, two goals.",
  "zero ghosting energy.",
  "already smiling, admit it.",
  "10/10 interview vibes.",
];
