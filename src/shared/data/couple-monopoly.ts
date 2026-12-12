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
  {
    id: "venedig",
    title: "Nachtzug nach Venedig",
    emoji: "🚂",
    premise:
      "Im privaten Schlafwagen rattert der Zug leise durch die Alpen Richtung Lagune. Vor den Fenstern ziehen Sterne vorbei – drin wartet eine Flasche Rotwein.",
    aliasPool: ["Venezia", "Signorina", "Bellissimo", "Luna", "Espresso", "Amore"],
  },
  {
    id: "strandhaus",
    title: "Sommerregen im Strandhaus",
    emoji: "🌊",
    premise:
      "Die Meereswellen rauschen, draußen zieht ein warmes Sommergewitter vorbei und die Lichterketten auf der Veranda glühen golden.",
    aliasPool: ["Meeresbrise", "Sunset", "Koralle", "Seestern", "Treibholz", "Sommerwind"],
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
    {
      title: "Blick-Wette",
      prompt: "Schaut euch 15 Sekunden tief in die Augen – wer zuerst lacht, küsst die Hand des anderen!",
      timerSec: 15,
    },
    {
      title: "3-Wort-Lob",
      prompt: "Beschreibe deinen Partner in genau 3 schmeichelhaften Worten – und umarme ihn/sie kurz.",
    },
    {
      title: "Lieblings-Grinsen",
      prompt: "Versuche innerhalb von 15 Sekunden das schönste Lächeln bei deinem Partner hervorzulocken.",
      timerSec: 15,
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
      prompt: "Halte 20 Sekunden lang warmen Blickkontakt und lächle – ganz ohne ein Wort zu sagen.",
      timerSec: 20,
    },
    {
      title: "Stirnkuss",
      prompt: "Nimm sanft das Gesicht deines Partners in beide Hände und gib einen zärtlichen Kuss auf die Stirn.",
      timerSec: 15,
    },
    {
      title: "Geflüstertes Geständnis",
      prompt: "Flüstere deinem Partner in deiner Decknamen-Rolle ein kleines Geheimnis oder Kompliment ins Ohr.",
      timerSec: 20,
    },
    {
      title: "Schulter-Anlehnen",
      prompt: "Lehne deinen Kopf 20 Sekunden an die Schulter deines Partners und nenne eine Sache, die du an heute liebst.",
      timerSec: 20,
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
    {
      title: "Handgelenk-Kuss",
      prompt: "Drehe langsam das Handgelenk deines Partners nach oben und küsse sanft die Innenseite.",
      timerSec: 20,
    },
    {
      title: "Haare streichen",
      prompt: "Fahre 25 Sekunden lang ganz langsam durch die Haare deines Partners, während ihr euch anseht.",
      timerSec: 25,
    },
    {
      title: "Atem-Nähe",
      prompt: "Rücke ganz dicht heran, streife mit der Nase sanft die Wange deines Partners und gib einen langsamen Kuss.",
      timerSec: 20,
    },
  ],
};

/** 3 unique bold challenges per Date field per mode (99 total!) */
export const FIELD_CHALLENGES: Record<CoupleMode, Record<number, PromptTemplate[]>> = {
  playful: {
    1: [
      {
        title: "Kerzenschein-Poesie",
        prompt: "Mach deinem Partner ein völlig übertrieben poetisches Kompliment wie in einem Liebesfilm – ohne zu lachen!",
        timerSec: 30,
      },
      {
        title: "Candlelight-Ansprache",
        prompt: "Halte eine 20-Sekunden-Dankesrede dafür, warum dein Partner heute dein Lieblingsmensch ist.",
        timerSec: 25,
      },
      {
        title: "Kerzen-Wunsch",
        prompt: "Tu so, als würdest du eine Kerze ausblasen – und verrate deinem Partner danach deinen Wunsch für diese Woche.",
      },
    ],
    3: [
      {
        title: "Film-Pantomime",
        prompt: "Stelle in 25 Sekunden pantomimisch euren Lieblingsfilm oder ein gemeinsames Date nach. Dein Partner rät!",
        timerSec: 30,
      },
      {
        title: "Kino-Kuscheln",
        prompt: "Such dir 30 Sekunden lang die bequemste Kuschelposition bei deinem Partner aus – genau wie im Kino!",
        timerSec: 30,
      },
      {
        title: "Unser Filmtitel",
        prompt: "Wenn eure Beziehung ein Kinofilm wäre – wie würde er heißen und wer würde euch spielen?",
      },
    ],
    4: [
      {
        title: "Traum-Übernachtung",
        prompt: "Erzähle von einem verrückten Ort, an dem ihr irgendwann einmal zusammen unter Sternen übernachten solltet.",
      },
      {
        title: "Sternbild-Erfinder",
        prompt: "Erfinde ein neues Sternbild, das nach deinem Partner benannt ist, und zeichne es mit dem Finger in die Luft!",
        timerSec: 25,
      },
      {
        title: "Bucket-List-Abenteuer",
        prompt: "Nenne 2 Abenteuer, die du unbedingt noch gemeinsam mit deinem Partner erleben willst.",
      },
    ],
    6: [
      {
        title: "Hand in Hand",
        prompt: "Halte beide Hände deines Partners und zähle in 20 Sekunden 5 Dinge auf, die dir an ihm/ihr ein Lächeln ins Gesicht zaubern.",
        timerSec: 25,
      },
      {
        title: "Fremde in der Nacht",
        prompt: "Stellt 25 Sekunden lang nach, wie ihr euch heute Abend als Fremde bei einem Spaziergang ansprechen würdet!",
        timerSec: 25,
      },
      {
        title: "Geheimer Spitzname",
        prompt: "Erfinde spontan einen süßen (oder albernen) neuen Geheim-Spitznamen für deinen Partner für den Rest des Abends.",
      },
    ],
    8: [
      {
        title: "Verwöhn-Plan",
        prompt: "Beschreibe das perfekte entspannte Wochenende für euch beide in 30 Sekunden – dein Partner vergibt Sterne!",
        timerSec: 30,
      },
      {
        title: "Hand-Wellness",
        prompt: "Verwöhne 35 Sekunden lang die Hände deines Partners mit einer lockeren, angenehmen Handmassage.",
        timerSec: 35,
      },
      {
        title: "Wellness-Ritual",
        prompt: "Verrate, was dich nach einem langen Tag am schnellsten entspannt – und hol dir direkt eine 15-Sekunden-Umarmung ab.",
        timerSec: 20,
      },
    ],
    9: [
      {
        title: "Mini-Nackenmassage",
        prompt: "Schenke deinem Partner eine wohltuende 45-Sekunden-Schultermassage.",
        timerSec: 45,
      },
      {
        title: "Kopf-Entspannung",
        prompt: "Streiche deinem Partner 35 Sekunden lang entspannt über Schläfen und Kopf.",
        timerSec: 35,
      },
      {
        title: "Rücken-Rätsel",
        prompt: "Male mit dem Finger ein einfaches Symbol (Sonne, Herz, Stern) auf den Rücken deines Partners – errät er/sie es?",
        timerSec: 30,
      },
    ],
    11: [
      {
        title: "Wohnzimmer-Tanz",
        prompt: "Steht kurz auf und tanzt 30 Sekunden lang eng zusammen – egal ob mit Musik oder nur gesummt!",
        timerSec: 30,
      },
      {
        title: "Drehung inklusive",
        prompt: "Führe deinen Partner in einer kleinen Pirouette durchs Wohnzimmer – Applaus garantiert!",
        timerSec: 25,
      },
      {
        title: "Luftgitarre-Duett",
        prompt: "15 Sekunden übertriebenes Luftgitarren- oder Gesangs-Solo für deinen Partner!",
        timerSec: 20,
      },
    ],
    13: [
      {
        title: "Unser Soundtrack",
        prompt: "Summe einen Song, der dich an deinen Partner erinnert – oder verrate, welches Lied euren Moment am besten trifft.",
      },
      {
        title: "Sommelier-Show",
        prompt: "Beschreibe euer Getränk heute Abend (oder Wasser!) wie ein völlig überdrehter Sterne-Sommelier.",
        timerSec: 25,
      },
      {
        title: "Song-Widmung",
        prompt: "Nenne einen Song, zu dem ihr bei eurem nächsten Roadtrip unbedingt laut mitsingen müsst.",
      },
    ],
    16: [
      {
        title: "5-Sterne-Service",
        prompt: "Hol deinem Partner einen kleinen Schluck zu trinken oder einen Snack und serviere ihn wie im Luxus-Restaurant.",
      },
      {
        title: "Süße Beschreibung",
        prompt: "Wenn dein Partner ein Dessert wäre – welches wäre er/sie und warum?",
      },
      {
        title: "Kuss-Tasting",
        prompt: "Gib deinem Partner 3 verschiedene Küsse: einen schnellen, einen verspielten auf die Nase und einen süßen auf die Lippen.",
        timerSec: 20,
      },
    ],
    17: [
      {
        title: "Morgenritual",
        prompt: "Verrate ehrlich: Was ist die süßeste Angewohnheit deines Partners am Morgen?",
      },
      {
        title: "Perfekter Sonntag",
        prompt: "Male in 3 Sätzen euren perfekten faulen Sonntagmorgen aus – inkl. Wunsch-Frühstück.",
      },
      {
        title: "Aufwach-Kuss",
        prompt: "Zeig deinem Partner genau, wie dein idealer Guten-Morgen-Kuss aussieht.",
        timerSec: 15,
      },
    ],
    19: [
      {
        title: "VIP-Check-in",
        prompt: "Gib deinem Partner einen kleinen Kuss auf die Stirn, die Wange und die Hand – wie ein echter VIP-Empfang.",
      },
      {
        title: "Suite-Tour",
        prompt: "Erfinde in 25 Sekunden 3 absurde Luxus-Extras, die eure Traum-Suite unbedingt haben müsste.",
        timerSec: 25,
      },
      {
        title: "Abend-Toast",
        prompt: "Stoßt miteinander an und flüstere deinem Partner deinen Lieblingsmoment des heutigen Abends zu.",
      },
    ],
  },
  romantic: {
    1: [
      {
        title: "Im warmen Licht",
        prompt: "Schau deinem Partner 30 Sekunden lang tief in die Augen – ganz ohne zu sprechen, nur mit einem sanften Lächeln.",
        timerSec: 30,
      },
      {
        title: "Memory Lane",
        prompt: "Erzähle von dem einen Moment mit deinem Partner, bei dem du dachtest: ‚Mit dieser Person will ich noch ganz viele Abende erleben.‘",
      },
      {
        title: "Lichtblick",
        prompt: "Halte die Hände deines Partners und sag ihm/ihr, was deinen Alltag durch ihn/sie heller macht.",
      },
    ],
    3: [
      {
        title: "Unvergessener Moment",
        prompt: "Erzähle von einem gemeinsamen Moment, an den du oft denkst, ohne dass dein Partner es bisher wusste.",
      },
      {
        title: "Herz an Herz",
        prompt: "Rücke ganz dicht an deinen Partner, lege deinen Kopf an seine/ihre Brust und lausche 30 Sekunden lang ganz ruhig.",
        timerSec: 30,
      },
      {
        title: "Lieblingsszene",
        prompt: "Wenn du einen unserer gemeinsamen Abende noch einmal genau so erleben dürftest – welchen würdest du wählen?",
      },
    ],
    4: [
      {
        title: "Unter den Sternen",
        prompt: "Lehne dich an deinen Partner an und flüstere ihm/ihr einen Wunsch für eure gemeinsame Zukunft ins Ohr.",
      },
      {
        title: "Sternschnuppe",
        prompt: "Nenne einen Ort auf der Welt, an dem du unbedingt einmal mit deinem Partner den Sonnenuntergang sehen möchtest.",
      },
      {
        title: "Blick-Duell",
        prompt: "Haltet 25 Sekunden lang intensiven Blickkontakt – wer zuerst blinzelt oder lacht, schenkt dem anderen einen langen Kuss.",
        timerSec: 25,
      },
    ],
    6: [
      {
        title: "Warum du?",
        prompt: "Nenne 3 Eigenschaften deines Partners, in die du dich immer wieder neu verliebst.",
      },
      {
        title: "Spaziergang der Erinnerungen",
        prompt: "Erinnere deinen Partner an eines eurer ersten Dates und ein Detail, das dir sofort im Gedächtnis blieb.",
      },
      {
        title: "Verschränkte Finger",
        prompt: "Verschränke deine Finger mit denen deines Partners und sage ihm/ihr einen Satz, den er/sie viel öfter hören sollte.",
      },
    ],
    8: [
      {
        title: "Sanfte Hände",
        prompt: "Streichle 45 Sekunden lang ganz langsam und aufmerksam über Hand, Finger und Unterarm deines Partners.",
        timerSec: 45,
      },
      {
        title: "Ruhepol",
        prompt: "Umarme deinen Partner 35 Sekunden lang von hinten und lege dein Kinn sanft auf seine/ihre Schulter.",
        timerSec: 35,
      },
      {
        title: "Achtsame Berührung",
        prompt: "Fahre mit einer Hand ganz langsam über Wange und Haar deines Partners und sag ihm/ihr, was du an seinem/ihrem Gesicht liebst.",
        timerSec: 30,
      },
    ],
    9: [
      {
        title: "Entspannung pur",
        prompt: "Massiere 60 Sekunden lang ganz langsam Nacken und Schultern deines Partners.",
        timerSec: 60,
      },
      {
        title: "Verwöhn-Minute",
        prompt: "Verwöhne 45 Sekunden lang die Schultern oder Hände deines Partners – ganz ohne Eile.",
        timerSec: 45,
      },
      {
        title: "Sanfter Druck",
        prompt: "Dein Partner lehnt sich zurück und schließt die Augen. Streiche 40 Sekunden beruhigend über Stirn, Schläfen und Schultern.",
        timerSec: 40,
      },
    ],
    11: [
      {
        title: "Enger Slow-Dance",
        prompt: "Steht auf, legt die Arme umeinander und wiegt euch 45 Sekunden lang ganz eng im Takt – Kopf an Kopf.",
        timerSec: 45,
      },
      {
        title: "Tanz mit Kuss",
        prompt: "Tanzt 30 Sekunden ganz langsam zusammen und beendet den Tanz mit einem zärtlichen Kuss.",
        timerSec: 35,
      },
      {
        title: "Unser Lied",
        prompt: "Wähle innerlich ein Lied für euch, summe die Melodie leise am Ohr deines Partners und halte ihn/sie dabei im Arm.",
        timerSec: 30,
      },
    ],
    13: [
      {
        title: "Ein Toast auf uns",
        prompt: "Stoßt miteinander an (auch symbolisch) und sprich einen ehrlichen kleinen Toast auf euch beide aus.",
      },
      {
        title: "Blick über das Glas",
        prompt: "Schau deinen Partner an, als würdest du ihn/sie gerade zum ersten Mal in einer Bar entdecken – und mach ein ehrliches Kompliment.",
        timerSec: 25,
      },
      {
        title: "Dankbarkeit",
        prompt: "Verrate deinem Partner eine Sache aus den letzten Wochen, für die du ihm/ihr von Herzen dankbar bist.",
      },
    ],
    16: [
      {
        title: "Zärtlicher Kuss",
        prompt: "Gib deinem Partner einen langsamen, ganz bewussten 15-Sekunden-Kuss.",
        timerSec: 20,
      },
      {
        title: "Süße Versuchung",
        prompt: "Flüstere deinem Partner 3 Dinge ins Ohr, die ihn/sie für dich unwiderstehlich machen.",
        timerSec: 25,
      },
      {
        title: "Kuss-Spur",
        prompt: "Gib deinem Partner nacheinander einen sanften Kuss auf Stirn, Wange und Lippen.",
        timerSec: 20,
      },
    ],
    17: [
      {
        title: "Liebesbrief in 3 Sätzen",
        prompt: "Formuliere spontan 3 Sätze, die du in einen handgeschriebenen Liebesbrief an deinen Partner schreiben würdest.",
      },
      {
        title: "Morgen-Versprechen",
        prompt: "Versprich deinem Partner eine kleine liebevolle Geste für diese Woche – und besiegle sie mit einem Kuss.",
      },
      {
        title: "Zuhause bei dir",
        prompt: "Erzähle deinem Partner, woran du sofort merkst, dass du dich bei ihm/ihr komplett fallen lassen kannst.",
      },
    ],
    19: [
      {
        title: "Traum-Auszeit",
        prompt: "Halte deinen Partner fest im Arm und male aus, wie eure perfekte gemeinsame Nacht im Traumhotel aussähe.",
        timerSec: 40,
      },
      {
        title: "Die nächste Reise",
        prompt: "Beschreibe einen perfekten Wochenendtrip nur für euch zwei – vom ersten Kaffee bis zum letzten Glas Wein.",
      },
      {
        title: "Verliebter Moment",
        prompt: "Schließt beide 20 Sekunden die Augen, haltet euch ganz eng und genießt danach einen langen, liebevollen Kuss.",
        timerSec: 30,
      },
    ],
  },
  sensual: {
    1: [
      {
        title: "Flüstern im Kerzenschein",
        prompt: "Komm ganz nah ans Ohr deines Partners und flüstere ihm/ihr etwas zu, das du heute Abend besonders anziehend findest.",
        timerSec: 25,
      },
      {
        title: "Warmer Atem",
        prompt: "Streiche sanft das Haar zur Seite und küsse deinen Partner ganz langsam vom Kiefer bis zum Hals.",
        timerSec: 30,
      },
      {
        title: "Verführerischer Blick",
        prompt: "Halte 20 Sekunden lang intensiven Blickkontakt – deine Hand ruht dabei sanft an Nacken oder Taille deines Partners.",
        timerSec: 25,
      },
    ],
    3: [
      {
        title: "Nah bei dir",
        prompt: "Rück ganz dicht an deinen Partner, lege deine Hand sanft an seinen/ihren Nacken und gib einen langsamen, tiefen Kuss.",
        timerSec: 30,
      },
      {
        title: "Unter der Decke",
        prompt: "Rückt so nah zusammen wie möglich – fahre 35 Sekunden lang ganz langsam über Arm, Hand und Schulter deines Partners.",
        timerSec: 35,
      },
      {
        title: "Geheime Fantasie-Szene",
        prompt: "Flüstere deinem Partner in deiner Decknamen-Rolle eine romantisch-prickelnde Szene für später ins Ohr.",
        timerSec: 30,
      },
    ],
    4: [
      {
        title: "Gänsehaut-Spur",
        prompt: "Fahre mit den Fingerspitzen 45 Sekunden lang federleicht über Nacken, Schlüsselbein oder Rücken deines Partners.",
        timerSec: 45,
      },
      {
        title: "Blindes Spüren",
        prompt: "Dein Partner schließt die Augen. Fahre 45 Sekunden lang ganz langsam über Nacken, Schultern und Handgelenke – und flüstere danach einen Wunsch für später ins Ohr.",
        timerSec: 45,
      },
      {
        title: "Sternen-Kuss",
        prompt: "Küsse deinen Partner an 3 Stellen seiner/ihrer Wahl (Gesicht, Hals, Hände) – ganz langsam und bewusst.",
        timerSec: 30,
      },
    ],
    6: [
      {
        title: "Spüren statt sehen",
        prompt: "Dein Partner schließt die Augen. Berühre sanft 3 Stellen (z. B. Handgelenk, Wange, Nacken) – ganz langsam und bewusst.",
        timerSec: 40,
      },
      {
        title: "Magnetische Nähe",
        prompt: "Zieh deinen Partner sanft an der Hand zu dir heran, bis kein Platz mehr zwischen euch ist, und küsse ihn/sie langsam.",
        timerSec: 30,
      },
      {
        title: "Geflüstertes Geheimnis",
        prompt: "Verrate deinem Partner leise am Ohr, welche Berührung bei dir sofort für Gänsehaut sorgt.",
        timerSec: 25,
      },
    ],
    8: [
      {
        title: "Wärmende Berührung",
        prompt: "Reibe deine Hände warm und lege sie sanft auf den Rücken oder die Wangen deines Partners, gefolgt von einem Kuss auf den Hals.",
        timerSec: 45,
      },
      {
        title: "Langsame Spuren",
        prompt: "Zeichne mit deinen Fingerspitzen 40 Sekunden lang langsame Kreise auf Rücken oder Schultern deines Partners.",
        timerSec: 40,
      },
      {
        title: "Sinnes-Pause",
        prompt: "Umarme deinen Partner eng von hinten, küsse sanft Nacken oder Schulter und flüstere ein warmes Kompliment.",
        timerSec: 35,
      },
    ],
    9: [
      {
        title: "Sinnliche Massage",
        prompt: "Verwöhne deinen Partner 75 Sekunden lang mit einer langsamen, gefühlvollen Rücken- oder Schultermassage.",
        timerSec: 75,
      },
      {
        title: "Nacken-Ritual",
        prompt: "Massiere 50 Sekunden lang ganz langsam Nacken und Schulterblätter deines Partners – zwischendurch ein sanfter Kuss auf die Schulter.",
        timerSec: 50,
      },
      {
        title: "Hände voller Wärme",
        prompt: "Dein Partner lehnt sich entspannt zurück. Verwöhne 45 Sekunden lang sanft Hände, Arme und Schultern.",
        timerSec: 45,
      },
    ],
    11: [
      {
        title: "Herzschlag spüren",
        prompt: "Zieh deinen Partner eng an dich, sodass ihr euren Atem spürt, und tanzt 45 Sekunden ganz langsam – Lippen ganz nah.",
        timerSec: 45,
      },
      {
        title: "Mitternachts-Tanz",
        prompt: "Tanzt 40 Sekunden eng umschlungen – deine Hände ruhen an Hüfte und Rücken, am Ende ein langer Kuss.",
        timerSec: 40,
      },
      {
        title: "Flüstern im Takt",
        prompt: "Wiegt euch 30 Sekunden langsam im Stehen, während du deinem Partner leise ins Ohr sagst, was du heute Nacht an ihm/ihr liebst.",
        timerSec: 35,
      },
    ],
    13: [
      {
        title: "Blick & Kuss",
        prompt: "Halte 20 Sekunden lang intensiven Blickkontakt – erst danach darfst du deinen Partner küssen.",
        timerSec: 30,
      },
      {
        title: "Atem-Spannung",
        prompt: "Kommt euch so nah, dass sich eure Lippen fast berühren – haltet diese Spannung 15 Sekunden lang aus, bevor ihr euch langsam und intensiv küsst.",
        timerSec: 25,
      },
      {
        title: "Rollenspiel an der Bar",
        prompt: "Flirte 25 Sekunden lang mit deinem Partner, als wärt ihr zwei Fremde in einer schummrigen Hotelbar, die sich nicht mehr loslassen können.",
        timerSec: 30,
      },
    ],
    16: [
      {
        title: "Süße Verführung",
        prompt: "Küsse deinen Partner erst zart am Mundwinkel, dann an der Wange und zum Schluss ganz langsam auf die Lippen.",
        timerSec: 30,
      },
      {
        title: "Zarte Lippen",
        prompt: "Gib deinem Partner 3 ganz langsame Küsse – jeder einzelne darf ein bisschen intensiver werden als der vorherige.",
        timerSec: 30,
      },
      {
        title: "Ohne Worte",
        prompt: "Zeige deinem Partner 30 Sekunden lang nur durch Blicke und sanfte Berührungen an Händen und Gesicht, wie anziehend du ihn/sie findest.",
        timerSec: 30,
      },
    ],
    17: [
      {
        title: "Kopf- & Nacken-Verwöhnung",
        prompt: "Fahre 60 Sekunden lang zärtlich durch die Haare und über den Nacken deines Partners, während er/sie sich anlehnt.",
        timerSec: 60,
      },
      {
        title: "Morgen-Nähe",
        prompt: "Stellt euch vor, es ist Sonntagmorgen im Bett: Kuschelt euch 35 Sekunden ganz eng aneinander und genießt zärtliche Küsse.",
        timerSec: 35,
      },
      {
        title: "Lieblingsstelle verraten",
        prompt: "Verrate deinem Partner eine Stelle, an der du besonders gern sanft geküsst wirst – und lass es direkt testen.",
        timerSec: 30,
      },
    ],
    19: [
      {
        title: "Einladung für später",
        prompt: "Flüstere deinem Partner ein kleines, prickelndes Versprechen für die Zeit nach dem Spiel ins Ohr und besiegle es mit einem intensiven Kuss.",
        timerSec: 35,
      },
      {
        title: "Suite-Geheimnis",
        prompt: "Dein Partner schließt 40 Sekunden lang die Augen – verwöhne ihn/sie in dieser Zeit mit deinen zärtlichsten Berührungen und Küssen.",
        timerSec: 40,
      },
      {
        title: "Verlängerung",
        prompt: "Gib deinem Partner einen 20-Sekunden-Kuss, bei dem deine Hände ganz nah an Gesicht und Nacken bleiben.",
        timerSec: 25,
      },
    ],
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
    {
      title: "Lieblingsfoto",
      prompt: "Zeige deinem Partner am Handy ein Foto von euch beiden, das du liebst, und erzähle kurz warum.",
      rewardSparks: 25,
      heatGain: 12,
    },
    {
      title: "Komplimente-Pingpong",
      prompt: "Sagt euch 25 Sekunden lang abwechselnd kurze Komplimente – ohne Pause!",
      timerSec: 25,
      rewardSparks: 30,
      heatGain: 14,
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
    {
      title: "Goldener Augenblick",
      prompt: "Haltet euch 20 Sekunden an den Händen und sagt gleichzeitig, was ihr an diesem Abend besonders mögt.",
      timerSec: 20,
      rewardSparks: 30,
      heatGain: 16,
    },
    {
      title: "Schönste Erinnerung",
      prompt: "Erzähle deinem Partner von dem Augenblick, in dem dir klar wurde: Das hier ist etwas ganz Besonderes.",
      rewardSparks: 35,
      heatGain: 18,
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
    {
      title: "Verwöhn-Minute",
      prompt: "Dein Partner darf 40 Sekunden lang entscheiden, wo er/sie von dir sanft gestreichelt oder geküsst wird.",
      timerSec: 40,
      rewardSparks: 40,
      heatGain: 26,
    },
    {
      title: "Geflüsterter Wunsch",
      prompt: "Flüstere deinem Partner ganz leise einen Wunsch für die späte Stunde ins Ohr – ohne dass ein Wort laut gesprochen wird.",
      timerSec: 25,
      rewardSparks: 35,
      heatGain: 24,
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
    {
      title: "Lustigste Panne",
      prompt: "Über welche gemeinsame kleine Panne könnt ihr heute noch am meisten lachen?",
      rewardSparks: 25,
      heatGain: 10,
    },
    {
      title: "Zeitreise",
      prompt: "Wenn ihr für einen Tag in jede Stadt der Welt gebeamt werden könntet – wohin nimmst du deinen Partner mit?",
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
    {
      title: "In 5 Jahren",
      prompt: "Welchen Traum möchtest du in den nächsten Jahren unbedingt gemeinsam mit deinem Partner erleben?",
      rewardSparks: 30,
      heatGain: 16,
    },
    {
      title: "Lieblings-Eigenschaft",
      prompt: "Welche Eigenschaft deines Partners macht dich jedes Mal stolz, wenn ihr zusammen unterwegs seid?",
      rewardSparks: 30,
      heatGain: 16,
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
    {
      title: "Knistern",
      prompt: "An welchen besonders prickelnden Moment zwischen euch beiden denkst du immer noch gern zurück?",
      rewardSparks: 35,
      heatGain: 22,
    },
    {
      title: "Verführung",
      prompt: "Womit kann dein Partner dich am schnellsten aus dem Alltag holen und sofort in romantische Stimmung bringen?",
      rewardSparks: 35,
      heatGain: 24,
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
    { title: "Lieblingsessen-Gutschein 🍝", description: "Dein Partner kocht oder bestellt an einem Abend deiner Wahl dein Lieblingsessen." },
  ],
  romantic: [
    { title: "Überraschungs-Date 🌹", description: "Dein Partner plant ein liebevolles Date – du lässt dich einfach fallen." },
    { title: "15-Minuten-Massage 💆", description: "Eine ausgiebige, entspannte Massage ohne Handy und ohne Eile." },
    { title: "Handgeschriebener Brief 💌", description: "Dein Partner schreibt dir ein paar echte, handgeschriebene Zeilen." },
    { title: "Sonnenuntergangs-Spaziergang 🌅", description: "Ein gemeinsamer Abendspaziergang nur zu zweit – Handys bleiben auf Flugmodus." },
  ],
  sensual: [
    { title: "Sinnliche Verwöhn-Massage 🕯️", description: "20 Minuten ganz langsame Massage bei gedimmtem Licht – nur für dich." },
    { title: "Ein Wunsch deiner Wahl ✨", description: "Ein geschmackvoller, prickelnder Wunsch für heute Abend oder die nächste Date-Night." },
    { title: "Private Late-Night-Stunde 🌙", description: "Handys aus, Licht dimmen, Musik an – eine Stunde ungestörte Nähe nach deinen Regeln." },
    { title: "Slow-Dance & Kerzenlicht 🍷", description: "Ein gemeinsamer Abend mit Lieblingsmusik, gedimmtem Licht und voller Aufmerksamkeit." },
  ],
};

export function getFieldChallenge(
  mode: CoupleMode,
  fieldIndex: number,
  usedKeys: string[]
): PromptTemplate {
  const list = FIELD_CHALLENGES[mode][fieldIndex];
  if (!list || list.length === 0) {
    return {
      title: "Zärtlicher Moment",
      prompt: "Schenke deinem Partner eine liebevolle 20-Sekunden-Umarmung und ein ehrliches Kompliment.",
      timerSec: 20,
    };
  }
  const available = list
    .map((item, idx) => ({ item, key: `${mode}:${fieldIndex}:${idx}` }))
    .filter((entry) => !usedKeys.includes(entry.key));
  const pool =
    available.length > 0
      ? available
      : list.map((item, idx) => ({ item, key: `${mode}:${fieldIndex}:${idx}` }));
  const pick = pool[Math.floor(Math.random() * pool.length)];
  if (!usedKeys.includes(pick.key)) usedKeys.push(pick.key);
  return pick.item;
}

export function getTeasePrompt(mode: CoupleMode, seed: number): PromptTemplate {
  const list = TEASE_PROMPTS[mode];
  return list[seed % list.length];
}
