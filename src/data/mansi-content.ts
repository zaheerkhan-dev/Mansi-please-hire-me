export const MANSI_PROFILE = {
  name: "Mansi Dixit",
  firstName: "Mansi",
  role: "HR & Talent Acquisition",
  linkedinUrl: "https://www.linkedin.com/in/mansidixit3/",
  photoUrl: "/mansi.jpg",
  chatTime: "12:09 AM",
} as const;

export const ZAHEER_PROFILE = {
  name: "Zaheer Khan",
  firstName: "Zaheer",
  photoUrl: "/zaheer.jpg",
} as const;

export type DodgeStage = {
  label: string;
  memo: string;
};

export const DODGE_STAGES: readonly DodgeStage[] = [
  {
    label: "nice try, hr",
    memo: "Button's on notice period.",
  },
  {
    label: "nope",
    memo: 'You promised no "we\'ll get back to you."',
  },
  {
    label: "too slow",
    memo: "Playing hard to get at 12am. Respect.",
  },
  {
    label: "error 403",
    memo: "Can't reject this level of charm.",
  },
  {
    label: "resigned",
    memo: "Even the button wants you to hire me.",
  },
  {
    label: "click hire",
    memo: "Just click Hire before you fall for me.",
  },
];

export const PORTRAIT_TAPS: readonly string[] = [
  "Dangerously good at 12am interviews.",
  "Best HR on LinkedIn. Unfair honestly.",
  "Keep tapping and I'll take it personally.",
  "1 arrow, 2 goals. Mostly the second one.",
  "Drag it again, I dare you.",
];

export const MEMO_NOTES: readonly string[] = [
  '1 arrow, 2 goals. No "we\'ll get back to you."',
  "Try Reject. Drag your photo. Open Play below.",
  "Most guys send resumes. I built a site at 12am.",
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
    detail: "Guaranteed at your lowest. Zero corny jokes.",
  },
  {
    index: "02",
    title: "Midnight replies",
    detail: "Zero ghosting. Dangerously fast.",
  },
  {
    index: "03",
    title: "Dev + good company",
    detail: "Fixes your tech, ruins your sleep schedule.",
  },
];

export const NICE_NOTES: readonly string[] = [
  'Replying to "Hire me" at 12:09 AM? Dangerous energy.',
  "Let's be honest, neither of us is here for the job anymore.",
  "You look way too good to still be working at midnight.",
  "Most candidates send resumes. I built you a game.",
  "Fair warning: I'm even better company off LinkedIn.",
  "Tell me I passed so we can skip straight to coffee.",
];

export const GAME_HEART_LINES: readonly string[] = [
  "careful, you're catching feelings.",
  "hr falling for a candidate at 12am.",
  "admit it, you're smiling.",
  "still pretending this is an interview?",
  "that one counted as flirting.",
  "suspiciously good at this.",
  "smooth. very smooth.",
];

export const GAME_ZAHEER_LINES: readonly string[] = [
  "+2 · caught him. now keep him.",
  "+2 · bold move grabbing zaheer directly.",
  "+2 · skipping straight to the good part.",
];
