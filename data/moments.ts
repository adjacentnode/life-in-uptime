/**
 * Hand-picked parts of the show.
 *
 * Quotes are copied from the transcripts word for word. `npm run check:data`
 * fails if one stops matching, so a quote can never drift from what was said.
 */
export interface Quote { number: string; text: string }

/** Answers to the question that closes most episodes. */
export const YOUNGER_SELF: Quote[] = [
  { number: "028", text: "Just keep being curious and don't be afraid of anything that might be in front of you." },
  { number: "025", text: "Don't wait until you finish college to start applying. Apply right away." },
  { number: "015", text: "I would tell myself to chill out a little bit, like relax, it's going to be okay." },
  { number: "007", text: "Keep looking crazy. Keep looking insane. At the end of the day, you're going to have the last laugh." },
  { number: "024", text: "Follow your passion and don't care what other people think." },
  { number: "008", text: "Even if you don't know, just get started. Just do something. I wish I just started sooner." },
  { number: "027", text: "Never be afraid to ask too much and try to ask as many questions you can whilst being reasonable." },
  { number: "009", text: "This is a people-first business. Don't burn bridges. Make as many friends as you can." },
  { number: "016", text: "Man, read more. That was just so basic. I wish I would have started reading so much earlier in life." },
  { number: "021", text: "I think getting out and making community a priority." },
  { number: "022", text: "The lines between a lot of this stuff are way blurrier than we think they are." },
  { number: "017", text: "You should never have to look for a job, but you should always look for opportunities." },
  { number: "002", text: "My advice to 17 year old me would be do it. Go join." },
];

export const YOUNGER_SELF_NOTES: Record<string, string> = {
  "002": "Wes is talking about the Marine Corps.",
};

/** Good advice that came up somewhere else in the conversation. */
export const MORE_ADVICE: Quote[] = [
  { number: "023", text: "Your most effective single hour of CCNA prep is the hour after your first attempt." },
  { number: "003", text: "Leverage AI judiciously, use it as a teacher. Don't use it as a replacement for your brain." },
  { number: "013", text: "Now I'm building my own dream, and I wish I would have stuck with that 20 years ago." },
  { number: "026", text: "You have the tools to be successful. What good is it if you don't share with people?" },
];

export interface Situation {
  id: string;
  /** Finishes the sentence "Right now I'm…" */
  label: string;
  /** What the player calls the mix of guests on it. The mix itself is in mixes.json. */
  mix: string;
  picks: { number: string; why: string }[];
}

export const SITUATIONS: Situation[] = [
  {
    id: "first-job",
    label: "looking for my first tech job",
    mix: "Getting a first tech job",
    picks: [
      { number: "025", why: "Dale drove a forklift before he got into IT. He'd tell you to start applying before you finish college." },
      { number: "028", why: "Joe ran the help desk at his elementary school in third grade. At 19 he's a lead engineer and architect." },
      { number: "002", why: "Wes built his IT career without a college degree, and co-wrote a book on firewalls along the way." },
      { number: "004", why: "Matthew went from working fast food to leading operations at an internet provider." },
    ],
  },
  {
    id: "changing-careers",
    label: "changing careers",
    mix: "Changing careers",
    picks: [
      { number: "007", why: "Ifeanyi competed in track and field professionally, then landed at Amazon Web Services." },
      { number: "009", why: "Mike started on the back of a garbage truck. Now companies hire him as their security chief." },
      { number: "014", why: "Linda went from philosophy student to professional singer to self-taught developer to AI engineer." },
      { number: "003", why: "Chris studied psychology through grad school, and it still shapes how he does his tech job." },
    ],
  },
  {
    id: "studying",
    label: "studying for a cert",
    mix: "Studying for a cert",
    picks: [
      { number: "023", why: "Wendell writes the CCNA books. He gets into how to study and when to get your hands on real gear." },
      { number: "028", why: "Joe passed the CCNA at 15 and walks through how he did it." },
      { number: "010", why: "Listeners asked if certs are worth it. Kevin and Alexis answered." },
      { number: "019", why: "Jason is a CCNA author too. He talks about keeping your skills current as the job changes." },
    ],
  },
  {
    id: "burned-out",
    label: "burned out",
    mix: "Being burned out",
    picks: [
      { number: "026", why: "Girard has a demanding job and seven kids. He's honest about burnout and what got him through it." },
      { number: "005", why: "AJ stepped away from his own podcast because of burnout, and shares what helped him recover." },
      { number: "020", why: "Ricki got the dream job, and it wasn't what he hoped it would be." },
    ],
  },
  {
    id: "something-broke",
    label: "getting over a mistake",
    mix: "Getting over a mistake",
    picks: [
      { number: "027", why: "Marvin misconfigured a core switch and took down a remote office in Korea. He tells the whole story." },
      { number: "024", why: "Dennis had an early startup fail before he co-founded Lightyear. He gets into what he learned." },
    ],
  },
  {
    id: "moving-up",
    label: "moving into a bigger role",
    mix: "Moving into a bigger role",
    picks: [
      { number: "015", why: "Eyvonne moved into leadership and learned that being the only one who can fix it isn't the goal." },
      { number: "006", why: "Matt left on-call operations behind and still got to stay technical." },
      { number: "017", why: "Chris is the one people call when the stakes are high. He talks about how he earned that." },
      { number: "021", why: "Justin leads a global team and travels a lot for it. He's upfront about how hard that is to balance." },
    ],
  },
  {
    id: "own-thing",
    label: "starting something of my own",
    mix: "Starting something of your own",
    picks: [
      { number: "013", why: "Ray runs an IT company and a nonprofit that has donated over a million dollars in network gear." },
      { number: "024", why: "Dennis left investment banking to start companies. The first one didn't make it." },
      { number: "022", why: "Chris started out pulling cable and went on to co-found the Network Automation Forum." },
    ],
  },
  {
    id: "meeting-people",
    label: "trying to meet people in tech",
    mix: "Meeting people in tech",
    picks: [
      { number: "018", why: "Kevin, Alexis and Melina compare notes on Cisco Live and how to get something out of a conference." },
      { number: "005", why: "AJ came over from aviation maintenance, and the people he met made the difference." },
      { number: "021", why: "Justin was 10 or 15 years in before a coworker dragged him to his first industry event." },
    ],
  },
];
