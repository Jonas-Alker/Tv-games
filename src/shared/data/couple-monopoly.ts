import type { CoupleBoardField, CoupleMode } from "../protocol";

export interface CoupleModeMeta {
  id: CoupleMode;
  name: string;
  badge: string;
  emoji: string;
  tagline: string;
  accent: string;
}

export const COUPLE_MODES: Record<CoupleMode, CoupleModeMeta> = {
  playful: {
    id: "playful",
    name: "Spielerisch & Locker",
    badge: "Modus 1",
    emoji: "✨",
    tagline: "Lachen, Neckereien, süße Gesten & leichte Date-Night-Aufgaben",
    accent: "#f59e0b",
  },
  romantic: {
    id: "romantic",
    name: "Romantisch & Tiefgründig",
    badge: "Modus 2",
    emoji: "🌹",
    tagline: "Echte Nähe, tiefe Gespräche, Komplimente & verliebte Momente",
    accent: "#ec4899",
  },
  sensual: {
    id: "sensual",
    name: "Sinnlich & Prickelnd",
    badge: "Modus 3",
    emoji: "🕯️",
    tagline: "Wärme, zärtliche Berührungen, Flüstern & stilvolles Knistern",
    accent: "#e11d48",
  },
};

/**
 * 20-field square perimeter board (6x6 outer ring: indices 0..19)
 * 0 = Bottom-Left (Start), going clockwise:
 * Bottom row (L->R): 0, 1, 2, 3, 4, 5
 * Right col (B->T):  6, 7, 8, 9, 10
 * Top row (R->L):   11, 12, 13, 14, 15
 * Left col (T->B):  16, 17, 18, 19
 */
export const COUPLE_BOARD: CoupleBoardField[] = [
  { index: 0, kind: "start", name: "Unser Abend", emoji: "🥂" },
  {
    index: 1,
    kind: "date",
    name: "Kerzenschein",
    emoji: "🕯️",
    group: "Gemütlich",
    groupColor: "#f59e0b",
    price: 50,
    rent: 25,
    upgradeCost: 40,
  },
  { index: 2, kind: "heart_question", name: "Herzensfrage", emoji: "💌" },
  {
    index: 3,
    kind: "date",
    name: "Kuschelkino",
    emoji: "🎬",
    group: "Gemütlich",
    groupColor: "#f59e0b",
    price: 60,
    rent: 30,
    upgradeCost: 45,
  },
  {
    index: 4,
    kind: "date",
    name: "Sternenblick",
    emoji: "🌌",
    group: "Draußen",
    groupColor: "#38bdf8",
    price: 70,
    rent: 35,
    upgradeCost: 50,
  },
  { index: 5, kind: "cuddle_break", name: "Kuschelpause", emoji: "🫂" },
  {
    index: 6,
    kind: "date",
    name: "Nachtspaziergang",
    emoji: "🌙",
    group: "Draußen",
    groupColor: "#38bdf8",
    price: 75,
    rent: 35,
    upgradeCost: 55,
  },
  { index: 7, kind: "spark_card", name: "Funken-Karte", emoji: "✨" },
  {
    index: 8,
    kind: "date",
    name: "Schaumbad",
    emoji: "🛁",
    group: "Wellness",
    groupColor: "#14b8a6",
    price: 85,
    rent: 40,
    upgradeCost: 60,
  },
  {
    index: 9,
    kind: "date",
    name: "Massage-Lounge",
    emoji: "💆",
    group: "Wellness",
    groupColor: "#14b8a6",
    price: 95,
    rent: 45,
    upgradeCost: 65,
  },
  { index: 10, kind: "wish_well", name: "Wunschbrunnen", emoji: "🌠" },
  {
    index: 11,
    kind: "date",
    name: "Slow-Dance",
    emoji: "💃",
    group: "Musik",
    groupColor: "#a855f7",
    price: 100,
    rent: 50,
    upgradeCost: 70,
  },
  { index: 12, kind: "heart_question", name: "Herzensfrage", emoji: "💌" },
  {
    index: 13,
    kind: "date",
    name: "Vinyl & Wein",
    emoji: "🍷",
    group: "Musik",
    groupColor: "#a855f7",
    price: 110,
    rent: 55,
    upgradeCost: 75,
  },
  { index: 14, kind: "spark_card", name: "Funken-Karte", emoji: "✨" },
  { index: 15, kind: "surprise", name: "Überraschung", emoji: "🎁" },
  {
    index: 16,
    kind: "date",
    name: "Schoko-Tasting",
    emoji: "🍫",
    group: "Genuss",
    groupColor: "#f97316",
    price: 120,
    rent: 60,
    upgradeCost: 80,
  },
  {
    index: 17,
    kind: "date",
    name: "Frühstück im Bett",
    emoji: "🥐",
    group: "Genuss",
    groupColor: "#f97316",
    price: 130,
    rent: 65,
    upgradeCost: 85,
  },
  { index: 18, kind: "spark_card", name: "Funken-Karte", emoji: "✨" },
  {
    index: 19,
    kind: "date",
    name: "Boutique-Suite",
    emoji: "🏩",
    group: "Traum-Date",
    groupColor: "#e11d48",
    price: 160,
    rent: 80,
    upgradeCost: 100,
  },
];

export interface PromptTemplate {
  title: string;
  prompt: string;
  timerSec?: number;
}

/** Field challenges when choosing "Aufgabe statt Funken zahlen" on partner's field */
export const FIELD_CHALLENGES: Record<CoupleMode, Record<number, PromptTemplate>> = {
  playful: {
    1: {
      title: "Kerzenschein-Kompliment",
      prompt: "Mach deinem Partner ein völlig übertrieben poetisches Kompliment wie in einem Liebesfilm – ohne zu lachen!",
      timerSec: 30,
    },
    3: {
      title: "Film-Zitat",
      prompt: "Stelle in 20 Sekunden pantomimisch euren Lieblingsfilm oder ein gemeinsames Date nach. Dein Partner rät!",
      timerSec: 30,
    },
    4: {
      title: "Wunsch-Stern",
      prompt: "Erzähle von einem verrückten Ort, an dem ihr irgendwann einmal zusammen übernachten solltet.",
    },
    6: {
      title: "Hand in Hand",
      prompt: "Halte beide Hände deines Partners und zähle in 20 Sekunden 5 Dinge auf, die dir an ihm/ihr ein Lächeln ins Gesicht zaubern.",
      timerSec: 25,
    },
    8: {
      title: "Verwöhn-Plan",
      prompt: "Beschreibe das perfekte entspannte Wochenende für euch beide in 30 Sekunden – dein Partner vergibt Sterne!",
      timerSec: 30,
    },
    9: {
      title: "Mini-Nackenmassage",
      prompt: "Schenke deinem Partner eine wohltuende 45-Sekunden-Schultermassage.",
      timerSec: 45,
    },
    11: {
      title: "Wohnzimmer-Tanz",
      prompt: "Steht kurz auf und tanzt 30 Sekunden lang eng zusammen – egal ob mit Musik oder nur gesummt!",
      timerSec: 30,
    },
    13: {
      title: "Unser Soundtrack",
      prompt: "Summe einen Song, der dich an deinen Partner erinnert – oder verrate, welches Lied euren Moment am besten trifft.",
    },
    16: {
      title: "Süße Geste",
      prompt: "Hol deinem Partner einen kleinen Schluck zu trinken oder einen Snack und serviere ihn wie im 5-Sterne-Restaurant.",
    },
    17: {
      title: "Morgenritual",
      prompt: "Verrate ehrlich: Was ist die süßeste Angewohnheit deines Partners am Morgen?",
    },
    19: {
      title: "VIP-Check-in",
      prompt: "Gib deinem Partner einen kleinen Kuss auf die Stirn, die Wange und die Hand – wie ein echter VIP-Empfang.",
    },
  },
  romantic: {
    1: {
      title: "Im warmen Licht",
      prompt: "Schau deinem Partner 30 Sekunden lang tief in die Augen – ganz ohne zu sprechen, nur mit einem sanften Lächeln.",
      timerSec: 30,
    },
    3: {
      title: "Lieblingsmoment",
      prompt: "Erzähle von einem gemeinsamen Moment, an den du oft denkst, ohne dass dein Partner es bisher wusste.",
    },
    4: {
      title: "Unter den Sternen",
      prompt: "Lehne dich an deinen Partner an und flüstere ihm/ihr einen Wunsch für eure gemeinsame Zukunft ins Ohr.",
    },
    6: {
      title: "Warum du?",
      prompt: "Nenne 3 Eigenschaften deines Partners, in die du dich immer wieder neu verliebst.",
    },
    8: {
      title: "Sanfte Hände",
      prompt: "Streichle 45 Sekunden lang ganz langsam und aufmerksam über Hand, Finger und Unterarm deines Partners.",
      timerSec: 45,
    },
    9: {
      title: "Entspannung pur",
      prompt: "Massiere 60 Sekunden lang ganz langsam Nacken und Schultern deines Partners.",
      timerSec: 60,
    },
    11: {
      title: "Enger Slow-Dance",
      prompt: "Steht auf, legt die Arme umeinander und wiegt euch 45 Sekunden lang ganz eng im Takt.",
      timerSec: 45,
    },
    13: {
      title: "Ein Toast auf uns",
      prompt: "Stoßt miteinander an (auch symbolisch) und sprich einen ehrlichen kleinen Toast auf euch beide aus.",
    },
    16: {
      title: "Zärtlicher Kuss",
      prompt: "Gib deinem Partner einen langsamen, bewussten 10-Sekunden-Kuss.",
      timerSec: 15,
    },
    17: {
      title: "Liebesbrief in 3 Sätzen",
      prompt: "Formuliere spontan 3 Sätze, die du in einen Liebesbrief an deinen Partner schreiben würdest.",
    },
    19: {
      title: "Traum-Auszeit",
      prompt: "Halte deinen Partner fest im Arm und male aus, wie eure perfekte gemeinsame Nacht im Traumhotel aussähe.",
      timerSec: 40,
    },
  },
  sensual: {
    1: {
      title: "Flüstern im Kerzenschein",
      prompt: "Komm ganz nah ans Ohr deines Partners und flüstere ihm/ihr etwas zu, das du heute Abend besonders anziehend findest.",
      timerSec: 25,
    },
    3: {
      title: "Nah bei dir",
      prompt: "Rück ganz dicht an deinen Partner, lege deine Hand sanft an seinen/ihren Nacken und gib einen langsamen Kuss.",
      timerSec: 30,
    },
    4: {
      title: "Gänsehaut-Spur",
      prompt: "Fahre mit den Fingerspitzen 45 Sekunden lang federleicht über Nacken, Schlüsselbein oder Rücken deines Partners.",
      timerSec: 45,
    },
    6: {
      title: "Spüren statt sehen",
      prompt: "Dein Partner schließt die Augen. Berühre sanft 3 Stellen (z. B. Handgelenk, Wange, Nacken) – ganz langsam und bewusst.",
      timerSec: 40,
    },
    8: {
      title: "Wärmende Berührung",
      prompt: "Reibe deine Hände warm und lege sie sanft auf den Rücken oder die Wangen deines Partners, gefolgt von einem Kuss auf den Hals.",
      timerSec: 45,
    },
    9: {
      title: "Sinnliche Massage",
      prompt: "Verwöhne deinen Partner 75 Sekunden lang mit einer langsamen, gefühlvollen Rücken- oder Schultermassage.",
      timerSec: 75,
    },
    11: {
      title: "Herzschlag spüren",
      prompt: "Zieh deinen Partner eng an dich, sodass ihr euren Atem spürt, und tanzt 45 Sekunden ganz langsam – Lippen ganz nah.",
      timerSec: 45,
    },
    13: {
      title: "Blick & Kuss",
      prompt: "Halte 20 Sekunden lang intensiven Blickkontakt – erst danach darfst du deinen Partner küssen.",
      timerSec: 30,
    },
    16: {
      title: "Süße Verführung",
      prompt: "Küsse deinen Partner erst zart am Mundwinkel, dann an der Wange und zum Schluss ganz langsam auf die Lippen.",
      timerSec: 30,
    },
    17: {
      title: "Kopf- & Nacken-Verwöhnung",
      prompt: "Fahre 60 Sekunden lang zärtlich durch die Haare und über den Nacken deines Partners, während er/sie sich anlehnt.",
      timerSec: 60,
    },
    19: {
      title: "Einladung für später",
      prompt: "Flüstere deinem Partner ein kleines, prickelndes Versprechen für die Zeit nach dem Spiel ins Ohr und besiegle es mit einem intensiven Kuss.",
      timerSec: 35,
    },
  },
};

/** Funken-Karten (Chance / Action cards) per mode */
export const SPARK_CARDS: Record<CoupleMode, Array<PromptTemplate & { rewardSparks: number }>> = {
  playful: [
    {
      title: "Spontane Umarmung",
      prompt: "Umarmt euch 20 Sekunden lang richtig fest – ohne zwischendurch loszulassen!",
      timerSec: 20,
      rewardSparks: 25,
    },
    {
      title: "Blitz-Quiz",
      prompt: "Rate in 10 Sekunden das aktuelle Lieblingsessen und den Lieblingsurlaubsort deines Partners!",
      timerSec: 15,
      rewardSparks: 30,
    },
    {
      title: "Kleine Wette",
      prompt: "Schere-Stein-Papier (Best of 3)! Wer gewinnt, bekommt einen Kuss auf die Wange – und ihr kassiert beide Funken.",
      rewardSparks: 25,
    },
    {
      title: "Lach-Challenge",
      prompt: "Versuche 20 Sekunden lang deinen Partner zum Lachen zu bringen – ohne ihn zu kitzeln!",
      timerSec: 20,
      rewardSparks: 30,
    },
    {
      title: "Lieblingsfoto",
      prompt: "Zeige deinem Partner am Handy ein Foto von euch beiden, das du besonders liebst, und erzähle warum.",
      rewardSparks: 25,
    },
  ],
  romantic: [
    {
      title: "Tiefe Umarmung",
      prompt: "Umarmt euch 30 Sekunden lang still und achtet bewusst auf den Atem des anderen.",
      timerSec: 30,
      rewardSparks: 30,
    },
    {
      title: "Handkuss & Kompliment",
      prompt: "Küsse sanft die Hand deines Partners und sage ihm/ihr eine Sache, für die du heute dankbar bist.",
      rewardSparks: 30,
    },
    {
      title: "Unsere schönste Erinnerung",
      prompt: "Schließt beide kurz die Augen und erzählt euch nacheinander den Moment, in dem ihr gemerkt habt: Das ist etwas Besonderes.",
      rewardSparks: 35,
    },
    {
      title: "Stirn an Stirn",
      prompt: "Legt 25 Sekunden lang eure Stirn aneinander und atmet ruhig im gleichen Rhythmus.",
      timerSec: 25,
      rewardSparks: 30,
    },
    {
      title: "Date-Versprechen",
      prompt: "Plane laut ein kleines Date für die nächsten zwei Wochen, das du komplett organisierst.",
      rewardSparks: 35,
    },
  ],
  sensual: [
    {
      title: "Kuss am Hals",
      prompt: "Setz dich neben deinen Partner, streiche sanft das Haar zur Seite und gib ihm/ihr einen langsamen Kuss an den Hals.",
      timerSec: 25,
      rewardSparks: 35,
    },
    {
      title: "Verbundene Hände",
      prompt: "Verschränkt eure Finger, lehnt euch ganz nah aneinander und flüstert euch gegenseitig zu, was euch gerade durch den Kopf geht.",
      timerSec: 30,
      rewardSparks: 35,
    },
    {
      title: "Atem-Pause",
      prompt: "Kommt euch so nah, dass sich eure Lippen fast berühren – haltet diese Spannung 15 Sekunden lang aus, bevor ihr euch küsst.",
      timerSec: 25,
      rewardSparks: 40,
    },
    {
      title: "Berührung erraten",
      prompt: "Dein Partner schließt die Augen. Zeichne mit deinem Finger langsam ein Wort oder Herz auf seinen/ihren Rücken oder Unterarm.",
      timerSec: 35,
      rewardSparks: 35,
    },
    {
      title: "Lieblingsstelle",
      prompt: "Verrate deinem Partner eine Stelle, an der du besonders gern gestreichelt oder geküsst wirst – und lass ihn/sie es direkt 30 Sekunden testen.",
      timerSec: 35,
      rewardSparks: 40,
    },
  ],
};

/** Herzensfragen (Community Chest / Deep & Flirty Questions) per mode */
export const HEART_QUESTIONS: Record<CoupleMode, Array<PromptTemplate & { rewardSparks: number }>> = {
  playful: [
    {
      title: "Erster Eindruck",
      prompt: "Was war ganz ehrlich dein allererster Gedanke, als du deinen Partner zum ersten Mal gesehen hast?",
      rewardSparks: 25,
    },
    {
      title: "Superkraft",
      prompt: "Wenn ihr morgen zusammen eine kleine Auszeit ohne Handy hättet – was würden wir als Erstes machen?",
      rewardSparks: 25,
    },
    {
      title: "Geheime Stärke",
      prompt: "Was kann dein Partner richtig gut, worüber du ihn/sie manchmal heimlich bewunderst?",
      rewardSparks: 25,
    },
    {
      title: "Lustigste Panne",
      prompt: "Über welche gemeinsame kleine Panne könnt ihr heute noch am meisten lachen?",
      rewardSparks: 25,
    },
  ],
  romantic: [
    {
      title: "Zuhause-Gefühl",
      prompt: "In welchem kleinen Alltagsmoment fühlst du dich bei deinem Partner am meisten angekommen?",
      rewardSparks: 30,
    },
    {
      title: "Unvergesslich",
      prompt: "Welcher gemeinsame Abend oder Ausflug hat sich für immer in dein Herz gebrannt?",
      rewardSparks: 30,
    },
    {
      title: "Was ich an dir liebe",
      prompt: "Welche kleine Geste deines Partners bedeutet dir mehr, als er/sie vielleicht ahnt?",
      rewardSparks: 30,
    },
    {
      title: "In 5 Jahren",
      prompt: "Welchen Traum möchtest du in den nächsten Jahren unbedingt gemeinsam mit deinem Partner erleben?",
      rewardSparks: 30,
    },
  ],
  sensual: [
    {
      title: "Magnetisch",
      prompt: "Was ist ein kleines Detail an deinem Partner (Blick, Stimme, Duft, Bewegung), das dich sofort anzieht?",
      rewardSparks: 35,
    },
    {
      title: "Perfekte Atmosphäre",
      prompt: "Wie sieht für dich die ideale, sinnliche Atmosphäre für einen ungestörten Abend zu zweit aus?",
      rewardSparks: 35,
    },
    {
      title: "Knistern",
      prompt: "An welchen besonders prickelnden Moment zwischen euch beiden denkst du immer noch gern zurück?",
      rewardSparks: 35,
    },
    {
      title: "Heimlicher Wunsch",
      prompt: "Was würdest du heute Abend oder am nächsten Wochenende gern mal ganz langsam und ohne Zeitdruck mit deinem Partner genießen?",
      rewardSparks: 35,
    },
  ],
};

/** Wish Vouchers awarded at Wunschbrunnen (index 10) */
export const WISH_VOUCHERS: Record<CoupleMode, Array<{ title: string; description: string }>> = {
  playful: [
    { title: "Filmwahl-Joker 🎬", description: "Du darfst den nächsten Filmabend komplett bestimmen – ohne Veto!" },
    { title: "Frühstücks-Service 🥐", description: "Ein gemütliches Wunsch-Frühstück am Wochenende geht auf deinen Partner." },
    { title: "Snack-Butler 🍿", description: "Heute Abend holt dein Partner dir jederzeit dein Wunschgetränk oder Snack." },
  ],
  romantic: [
    { title: "Überraschungs-Date 🌹", description: "Dein Partner plant ein liebevolles Date – du lässt dich einfach fallen." },
    { title: "15-Minuten-Massage 💆", description: "Eine ausgiebige, entspannte Massage ohne Handy und ohne Eile." },
    { title: "Handgeschriebener Brief 💌", description: "Dein Partner schreibt dir ein paar echte, handgeschriebene Zeilen." },
  ],
  sensual: [
    { title: "Sinnliche Verwöhn-Massage 🕯️", description: "20 Minuten ganz langsame Massage bei gedimmtem Licht – nur für dich." },
    { title: "Ein Wunsch deiner Wahl ✨", description: "Ein geschmackvoller, prickelnder Wunsch für heute Abend oder die nächste Date-Night." },
    { title: "Private Late-Night-Stunde 🌙", description: "Handys aus, Licht dimmen, Musik an – eine Stunde ungestörte Nähe nach deinen Regeln." },
  ],
};

export const SURPRISE_EVENTS: Record<CoupleMode, Array<PromptTemplate & { rewardSparks: number }>> = {
  playful: [
    {
      title: "Doppelter Glücksmoment 🎲",
      prompt: "High-Five + schneller Kuss! Ihr bekommt beide gute Laune und du kassierst +40 Funken.",
      rewardSparks: 40,
    },
    {
      title: "Komplimente-Pingpong ⚡",
      prompt: "Sagt euch abwechselnd 30 Sekunden lang kurze Komplimente – ohne Pause!",
      timerSec: 30,
      rewardSparks: 35,
    },
  ],
  romantic: [
    {
      title: "Goldener Augenblick ✨",
      prompt: "Haltet euch 20 Sekunden an den Händen und sagt gleichzeitig, was ihr an diesem Abend besonders mögt.",
      timerSec: 20,
      rewardSparks: 45,
    },
    {
      title: "Lieblingslied-Moment 🎶",
      prompt: "Tanzt eine halbe Minute ganz eng zusammen – der TV zählt mit!",
      timerSec: 30,
      rewardSparks: 40,
    },
  ],
  sensual: [
    {
      title: "Prickelnder Bonus 🔥",
      prompt: "Ein langsamer, intensiver 15-Sekunden-Kuss – danach flüstert jeder dem anderen ein Wort ins Ohr, das diesen Abend beschreibt.",
      timerSec: 30,
      rewardSparks: 50,
    },
    {
      title: "Verwöhn-Minute 🕯️",
      prompt: "Dein Partner darf 45 Sekunden lang entscheiden, wo er/sie von dir sanft gestreichelt oder geküsst wird.",
      timerSec: 45,
      rewardSparks: 45,
    },
  ],
};

export function getFieldChallenge(mode: CoupleMode, fieldIndex: number): PromptTemplate {
  return (
    FIELD_CHALLENGES[mode][fieldIndex] ?? {
      title: "Zärtlicher Moment",
      prompt: "Schenke deinem Partner eine liebevolle 20-Sekunden-Umarmung und ein ehrliches Kompliment.",
      timerSec: 20,
    }
  );
}
