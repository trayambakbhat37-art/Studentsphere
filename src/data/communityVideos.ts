export interface VideoLesson {
  id: string;
  title: string;
  series: string;
  channel: string;
  duration: string;
}

const computerScience: VideoLesson[] = [
  {
    id: "O5nskjZ_GoI",
    title: "Early Computing",
    series: "Crash Course Computer Science #1",
    channel: "CrashCourse",
    duration: "11:53",
  },
  {
    id: "LN0ucKNX0hc",
    title: "Electronic Computing",
    series: "Crash Course Computer Science #2",
    channel: "CrashCourse",
    duration: "10:43",
  },
  {
    id: "gI-qXk7XojA",
    title: "Boolean Logic & Logic Gates",
    series: "Crash Course Computer Science #3",
    channel: "CrashCourse",
    duration: "10:07",
  },
];

const mathematics: VideoLesson[] = [
  {
    id: "WUvTyaaNkzM",
    title: "The essence of calculus",
    series: "Essence of Calculus · Introduction",
    channel: "3Blue1Brown",
    duration: "17:04",
  },
  {
    id: "9vKqVkMQHKk",
    title: "The paradox of the derivative",
    series: "Essence of Calculus · Chapter 2",
    channel: "3Blue1Brown",
    duration: "16:50",
  },
  {
    id: "fNk_zzaMoSs",
    title: "Vectors",
    series: "Essence of Linear Algebra · Chapter 1",
    channel: "3Blue1Brown",
    duration: "9:51",
  },
];

const physics: VideoLesson[] = [
  {
    id: "ZM8ECpBuQYE",
    title: "Motion in a Straight Line",
    series: "Crash Course Physics #1",
    channel: "CrashCourse",
    duration: "10:40",
  },
  {
    id: "kKKM8Y-u7ds",
    title: "Newton's Laws",
    series: "Crash Course Physics #5",
    channel: "CrashCourse",
    duration: "11:04",
  },
  {
    id: "fo_pmp5rtzo",
    title: "Friction",
    series: "Crash Course Physics #6",
    channel: "CrashCourse",
    duration: "10:58",
  },
];

const engineering: VideoLesson[] = [
  {
    id: "btGYcizV0iI",
    title: "What is Engineering?",
    series: "Crash Course Engineering #1",
    channel: "CrashCourse",
    duration: "9:37",
  },
  {
    id: "-xbtnz4wdaA",
    title: "Civil Engineering",
    series: "Crash Course Engineering #2",
    channel: "CrashCourse",
    duration: "8:46",
  },
  {
    id: "A1V-QQ5wFU4",
    title: "Mechanical Engineering",
    series: "Crash Course Engineering #3",
    channel: "CrashCourse",
    duration: "9:39",
  },
  {
    id: "3nB1Ntku06w",
    title: "The History of Electrical Engineering",
    series: "Crash Course Engineering #4",
    channel: "CrashCourse",
    duration: "9:25",
  },
];

const biology: VideoLesson[] = [
  {
    id: "tZE_fQFK8EY",
    title: "Introduction to Biology",
    series: "Crash Course Biology #1",
    channel: "CrashCourse",
    duration: "13:26",
  },
  {
    id: "xOLcZMw0hd4",
    title: "The Scientific Method",
    series: "Crash Course Biology #2",
    channel: "CrashCourse",
    duration: "15:08",
  },
];

const economics: VideoLesson[] = [
  {
    id: "3ez10ADR_gM",
    title: "Intro to Economics",
    series: "Crash Course Economics #1",
    channel: "CrashCourse",
    duration: "12:09",
  },
  {
    id: "NI9TLDIPVcs",
    title: "Specialization and Trade",
    series: "Crash Course Economics #2",
    channel: "CrashCourse",
    duration: "9:03",
  },
];

const bySubject: Record<string, VideoLesson[]> = {
  "Computer Science": computerScience,
  Programming: computerScience,
  Mathematics: mathematics,
  Physics: physics,
  Engineering: engineering,
  "Mechanical Engineering": engineering,
  "Electrical Engineering": engineering,
  Electronics: engineering,
  Biology: biology,
  Economics: economics,
};

const byCommunity: Record<string, VideoLesson[]> = {
  "Algorithms & DS": computerScience,
  "Calculus & Linear Algebra": mathematics,
  "Classical & Modern Physics": physics,
  "Engineering Design": engineering,
};

function lookup(map: Record<string, VideoLesson[]>, value: string) {
  const wanted = value.trim().toLowerCase();
  return Object.entries(map).find(([key]) => key.toLowerCase() === wanted)?.[1];
}

export function getCommunityVideos(community: { name: string; subjectName: string }): VideoLesson[] {
  return lookup(bySubject, community.subjectName) ?? lookup(byCommunity, community.name) ?? [];
}
