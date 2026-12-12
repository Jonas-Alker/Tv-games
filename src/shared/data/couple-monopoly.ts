import type {
  CoupleBoardField,
  CoupleMode,
  CoupleStory,
  WildcardKind,
} from "../protocol";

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
    badge: "Modus 1 · Romantic Light",
    emoji: "✨",
    tagline: "Lachen, Neckereien, süße Gesten & leichte Date-Night-Aufgaben",
    accent: "#f59e0b",
  },
  romantic: {
    id: "romantic",
    name: "Romantisch & Flirty",
    badge: "Modus 2 · Flirty",
    emoji: "🌹",
    tagline: "Komplimente, Flüstern, tiefe Blicke & verliebte Momente",
    accent: "#ec4899",
  },
  sensual: {
    id: "sensual",
    name: "Sinnlich & After Hours",
    badge: "Modus 3 · After Hours",
    emoji: "🕯️",
    tagline: "Wärme, zärtliche Berührungen, Nähe & stilvolles Knistern",
    accent: "#e11d48",
  },
};

export const COUPLE_STORIES: CoupleStory[] = [
  {
    id: "hotelbar",
    title: "Mitternacht in der Hotelbar",
    emoji: "🍸",
    premise:
      "Draußen prasselt der Regen, im 14. Stock brennen nur noch die Kerzen an der Bar. Zwei Fremde mit auffälligen Blicken treffen sich – und der Abend gehört ganz euch.",
    aliasPool: ["Velvet", "Noir", "Champagne", "Scarlett", "Casanova", "Saphir"],
  },
  {
    id: "berghuette",
    title: "Eingeschneit in der Berghütte",
    emoji: "🏔️",
    premise:
      "Der Kamin knistert, kein Handyempfang weit und breit, und draußen fällt leise der Schnee. Zeit für Geschichten, Wärme und ein paar Geheimnisse.",
    aliasPool: ["Kaminfunke", "Nordlicht", "Eisprinz", "Wildrose", "Sternenkind", "Glühwein"],
  },
  {
    id: "paris",
    title: "Verpasster Nachtflug nach Paris",
    emoji: "✈️",
    premise:
      "Euer Anschlussflug ist gestrichen – stattdessen gibt es ein unerwartetes Upgrade in die Rooftop-Suite mit Blick über die Lichter der Stadt.",
    aliasPool: ["Amour", "Lumière", "Étoile", "Rendezvous", "Mon Chéri", "Minuit"],
  },
  {
    id: "rooftop",
    title: "Private Rooftop-Lounge",
    emoji: "🌃",
    premise:
      "Über den Dächern der Stadt läuft leise Vinyl-Musik. Jeder Zug schreibt das nächste Kapitel eures ganz privaten Date-Abends.",
    aliasPool: ["Midnight", "Goldfunke", "Samt", "Aurora", "Herzschlag", "Nachtschwärmer"],
  },
];

export const WILDCARD_TEMPLATES: Array<{
  kind: WildcardKind;
  title: string;
  emoji: string;
  description: string;
}> = [
  {
    kind: "extra_turn",
    title: "Extrazug",
    emoji: "⚡",
    description: "Nach diesem Zug darfst du direkt noch einmal würfeln!",
  },
  {
    kind: "swap_positions",
    title: "Plätze tauschen",
    emoji: "🔀",
    description: "Ihr tauscht sofort eure Positionen auf dem Spielbrett!",
  },
  {
    kind: "steal_sparks",
    title: "Funken-Flirt",
    emoji: "💸",
    description: "Du stibitzt dir charmant 35 ♥ Funken von deinem Partner.",
  },
  {
    kind: "double_heat",
    title: "Knister-Boost",
    emoji: "🔥",
    description: "Deine nächsten Knister-Punkte zählen in diesem Zug doppelt!",
  },
];

/**
 * 20-field square perimeter board (6x6 outer ring: indices 0..19)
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
    rent: 30,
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
    rent: 35,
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
    rent: 40,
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
    rent: 40,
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
    rent: 45,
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
    rent: 50,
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
    rent: 55,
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
    rent: 60,
    upgradeCost: 75,
  },
  { index: 14, kind: "spark_card", name: "Funken-Karte", emoji: "✨" },
  { index: 15, kind: "surprise", name: "Wildcard-Spot", emoji: "🃏" },
  {
    index: 16,
    kind: "date",
    name: "Schoko-Tasting",
    emoji: "🍫",
    group: "Genuss",
    groupColor: "#f97316",
    price: 120,
    rent: 65,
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
    rent: 70,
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
    rent: 85,
    upgradeCost: 100,
  },
];

export interface PromptTemplate {
  title: string;
  prompt: string;
  timerSec?: number;
}

/** Tease (mid-tier, flirty/light) prompts per mode */
export const TEASE_PROMPTS: Record<CoupleMode, PromptTemplate[]> = {
  playful: [
    {
      title: "Augenzwinkern",
      prompt: "Schenke deinem Partner ein charmantes Kompliment in deiner Decknamen-Rolle – und einen kurzen Kuss auf die Wange.",
      timerSec: 20,
    },
    {
      title: "Hände fangen",
      prompt: "Nimm beide Hände deines Partners und verrate, was du an ihm/ihr heute besonders süß findest.",
      timerSec: 20,
    },
    {
      title: "Mini-Flirt",
      prompt: "Mach deinem Partner den besten (oder witzigsten) Anmachspruch des Abends!",
      timerSec: 20,
    },
  ],
  romantic: [
    {
      title: "Leises Flüstern",
      prompt: "Beug dich kurz zu deinem Partner vor und flüstere ihm/ihr ein ehrliches Kompliment ins Ohr.",
      timerSec: 20,
    },
    {
      title: "Sanfter Handkuss",
      prompt: "Halte die Hand deines Partners, schau ihm/ihr tief in die Augen und gib einen langsamen Handkuss.",
      timerSec: 20,
    },
    {
      title: "Blickfang",
      prompt: "Halte 15 Sekunden lang warmen Blickkontakt und lächle – ohne ein Wort zu sagen.",
      timerSec: 15,
    },
  ],
  sensual: [
    {
      title: "Zarte Berührung",
      prompt: "Fahre mit deinen Fingerspitzen ganz langsam über Wange und Kinn deines Partners, gefolgt von einem sanften Kuss.",
      timerSec: 25,
    },
    {
      title: "Nah am Ohr",
      prompt: "Komm ganz nah ans Ohr deines Partners und flüstere ihm/ihr zu, was dich gerade an ihm/ihr reizt.",
      timerSec: 20,
    },
    {
      title: "Kleines Versprechen",
      prompt: "Zieh deinen Partner kurz an dich heran, gib einen Kuss an die Schläfe oder den Hals und lächle geheimnisvoll.",
      timerSec: 25,
    },
  ],
};

/** Bold (top-tier, passionate/memorable) field challenges per mode */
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

export const SPARK_CARDS: Record<
  CoupleMode,
  Array<PromptTemplate & { rewardSparks: number; heatGain: number }>
> = {
  playful: [
    {
      title: "Spontane Umarmung",
      prompt: "Umarmt euch 20 Sekunden lang richtig fest – ohne zwischendurch loszulassen!",
      timerSec: 20,
      rewardSparks: 25,
      heatGain: 10,
    },
    {
      title: "Blitz-Quiz",
      prompt: "Rate in 10 Sekunden das aktuelle Lieblingsessen und den Lieblingsurlaubsort deines Partners!",
      timerSec: 15,
      rewardSparks: 30,
      heatGain: 10,
    },
    {
      title: "Kleine Wette",
      prompt: "Schere-Stein-Papier (Best of 3)! Wer gewinnt, bekommt einen Kuss auf die Wange – und ihr kassiert Funken.",
      rewardSparks: 25,
      heatGain: 12,
    },
    {
      title: "Lach-Challenge",
      prompt: "Versuche 20 Sekunden lang deinen Partner zum Lachen zu bringen – ohne ihn zu kitzeln!",
      timerSec: 20,
      rewardSparks: 30,
      heatGain: 10,
    },
  ],
  romantic: [
    {
      title: "Tiefe Umarmung",
      prompt: "Umarmt euch 30 Sekunden lang still und achtet bewusst auf den Atem des anderen.",
      timerSec: 30,
      rewardSparks: 30,
      heatGain: 15,
    },
    {
      title: "Handkuss & Kompliment",
      prompt: "Küsse sanft die Hand deines Partners und sage ihm/ihr eine Sache, für die du heute dankbar bist.",
      rewardSparks: 30,
      heatGain: 15,
    },
    {
      title: "Stirn an Stirn",
      prompt: "Legt 25 Sekunden lang eure Stirn aneinander und atmet ruhig im gleichen Rhythmus.",
      timerSec: 25,
      rewardSparks: 30,
      heatGain: 18,
    },
    {
      title: "Date-Versprechen",
      prompt: "Plane laut ein kleines Date für die nächsten zwei Wochen, das du komplett organisierst.",
      rewardSparks: 35,
      heatGain: 15,
    },
  ],
  sensual: [
    {
      title: "Kuss am Hals",
      prompt: "Setz dich neben deinen Partner, streiche sanft das Haar zur Seite und gib ihm/ihr einen langsamen Kuss an den Hals.",
      timerSec: 25,
      rewardSparks: 35,
      heatGain: 22,
    },
    {
      title: "Atem-Pause",
      prompt: "Kommt euch so nah, dass sich eure Lippen fast berühren – haltet diese Spannung 15 Sekunden lang aus, bevor ihr euch küsst.",
      timerSec: 25,
      rewardSparks: 40,
      heatGain: 28,
    },
    {
      title: "Berührung erraten",
      prompt: "Dein Partner schließt die Augen. Zeichne mit deinem Finger langsam ein Wort oder Herz auf seinen/ihren Rücken oder Unterarm.",
      timerSec: 35,
      rewardSparks: 35,
      heatGain: 20,
    },
    {
      title: "Lieblingsstelle",
      prompt: "Verrate deinem Partner eine Stelle, an der du besonders gern gestreichelt oder geküsst wirst – und lass ihn/sie es direkt 30 Sekunden testen.",
      timerSec: 35,
      rewardSparks: 40,
      heatGain: 25,
    },
  ],
};

export const HEART_QUESTIONS: Record<
  CoupleMode,
  Array<PromptTemplate & { rewardSparks: number; heatGain: number }>
> = {
  playful: [
    {
      title: "Erster Eindruck",
      prompt: "Was war ganz ehrlich dein allererster Gedanke, als du deinen Partner zum ersten Mal gesehen hast?",
      rewardSparks: 25,
      heatGain: 10,
    },
    {
      title: "Superkraft",
      prompt: "Wenn ihr morgen zusammen eine kleine Auszeit ohne Handy hättet – was würden wir als Erstes machen?",
      rewardSparks: 25,
      heatGain: 10,
    },
    {
      title: "Geheime Stärke",
      prompt: "Was kann dein Partner richtig gut, worüber du ihn/sie manchmal heimlich bewunderst?",
      rewardSparks: 25,
      heatGain: 12,
    },
  ],
  romantic: [
    {
      title: "Zuhause-Gefühl",
      prompt: "In welchem kleinen Alltagsmoment fühlst du dich bei deinem Partner am meisten angekommen?",
      rewardSparks: 30,
      heatGain: 15,
    },
    {
      title: "Unvergesslich",
      prompt: "Welcher gemeinsame Abend oder Ausflug hat sich für immer in dein Herz gebrannt?",
      rewardSparks: 30,
      heatGain: 15,
    },
    {
      title: "Was ich an dir liebe",
      prompt: "Welche kleine Geste deines Partners bedeutet dir mehr, als er/sie vielleicht ahnt?",
      rewardSparks: 30,
      heatGain: 18,
    },
  ],
  sensual: [
    {
      title: "Magnetisch",
      prompt: "Was ist ein kleines Detail an deinem Partner (Blick, Stimme, Duft, Bewegung), das dich sofort anzieht?",
      rewardSparks: 35,
      heatGain: 20,
    },
    {
      title: "Perfekte Atmosphäre",
      prompt: "Wie sieht für dich die ideale, sinnliche Atmosphäre für einen ungestörten Abend zu zweit aus?",
      rewardSparks: 35,
      heatGain: 20,
    },
    {
      title: "Heimlicher Wunsch",
      prompt: "Was würdest du heute Abend oder am nächsten Wochenende gern mal ganz langsam und ohne Zeitdruck mit deinem Partner genießen?",
      rewardSparks: 35,
      heatGain: 25,
    },
  ],
};

export const WISH_VOUCHERS: Record<
  CoupleMode,
  Array<{ title: string; description: string }>
> = {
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

export function getFieldChallenge(mode: CoupleMode, fieldIndex: number): PromptTemplate {
  return (
    FIELD_CHALLENGES[mode][fieldIndex] ?? {
      title: "Zärtlicher Moment",
      prompt: "Schenke deinem Partner eine liebevolle 20-Sekunden-Umarmung und ein ehrliches Kompliment.",
      timerSec: 20,
    }
  );
}

export function getTeasePrompt(mode: CoupleMode, seed: number): PromptTemplate {
  const list = TEASE_PROMPTS[mode];
  return list[seed % list.length];
}
