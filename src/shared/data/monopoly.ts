import type { MonopolyField } from "../protocol";

/**
 * 24-field classic German Monopoly perimeter board (7x7 outer ring: indices 0..23)
 * 0 = Bottom-Left (LOS), going clockwise:
 * Bottom row (L->R): 0..6
 * Right col  (B->T): 7..12
 * Top row    (R->L): 13..18
 * Left col   (T->B): 19..23
 */
export const MONOPOLY_BOARD: MonopolyField[] = [
  { index: 0, kind: "go", name: "LOS", emoji: "🏁" },
  {
    index: 1,
    kind: "property",
    name: "Badstraße",
    emoji: "🏠",
    group: "braun",
    groupColor: "#92400e",
    price: 60,
    rents: [10, 30, 90, 160, 250],
    houseCost: 50,
  },
  { index: 2, kind: "community", name: "Gemeinschaft", emoji: "📦" },
  {
    index: 3,
    kind: "property",
    name: "Turmstraße",
    emoji: "🏠",
    group: "braun",
    groupColor: "#92400e",
    price: 80,
    rents: [14, 40, 110, 190, 300],
    houseCost: 50,
  },
  {
    index: 4,
    kind: "station",
    name: "Südbahnhof",
    emoji: "🚂",
    group: "bahnhof",
    groupColor: "#64748b",
    price: 200,
    rents: [50, 100, 150, 200],
  },
  {
    index: 5,
    kind: "property",
    name: "Chausseestraße",
    emoji: "🏘️",
    group: "hellblau",
    groupColor: "#38bdf8",
    price: 100,
    rents: [18, 50, 130, 220, 340],
    houseCost: 50,
  },
  { index: 6, kind: "jail", name: "Gefängnis", emoji: "⛓️" },
  {
    index: 7,
    kind: "property",
    name: "Elisenstraße",
    emoji: "🏘️",
    group: "hellblau",
    groupColor: "#38bdf8",
    price: 120,
    rents: [22, 60, 150, 250, 380],
    houseCost: 50,
  },
  {
    index: 8,
    kind: "property",
    name: "Seestraße",
    emoji: "🏢",
    group: "pink",
    groupColor: "#ec4899",
    price: 140,
    rents: [26, 75, 175, 290, 440],
    houseCost: 100,
  },
  { index: 9, kind: "chance", name: "Ereignisfeld", emoji: "❓" },
  {
    index: 10,
    kind: "property",
    name: "Hafenstraße",
    emoji: "🏢",
    group: "pink",
    groupColor: "#ec4899",
    price: 160,
    rents: [30, 85, 195, 320, 480],
    houseCost: 100,
  },
  {
    index: 11,
    kind: "property",
    name: "Münchner Str.",
    emoji: "🏛️",
    group: "orange",
    groupColor: "#f97316",
    price: 180,
    rents: [36, 95, 220, 360, 540],
    houseCost: 100,
  },
  { index: 12, kind: "free_parking", name: "Frei Parken", emoji: "🅿️" },
  {
    index: 13,
    kind: "property",
    name: "Berliner Str.",
    emoji: "🏛️",
    group: "orange",
    groupColor: "#f97316",
    price: 200,
    rents: [40, 110, 240, 400, 600],
    houseCost: 100,
  },
  {
    index: 14,
    kind: "property",
    name: "Theaterstraße",
    emoji: "🎭",
    group: "rot",
    groupColor: "#ef4444",
    price: 220,
    rents: [46, 125, 270, 440, 660],
    houseCost: 150,
  },
  { index: 15, kind: "tax", name: "Einkommensteuer", emoji: "💸", taxAmount: 150 },
  {
    index: 16,
    kind: "property",
    name: "Opernplatz",
    emoji: "🎭",
    group: "rot",
    groupColor: "#ef4444",
    price: 240,
    rents: [52, 140, 300, 480, 720],
    houseCost: 150,
  },
  {
    index: 17,
    kind: "station",
    name: "Hauptbahnhof",
    emoji: "🚄",
    group: "bahnhof",
    groupColor: "#64748b",
    price: 200,
    rents: [50, 100, 150, 200],
  },
  { index: 18, kind: "go_to_jail", name: "Ins Gefängnis!", emoji: "🚔" },
  {
    index: 19,
    kind: "property",
    name: "Rathausplatz",
    emoji: "🏙️",
    group: "gruen",
    groupColor: "#10b981",
    price: 300,
    rents: [65, 175, 360, 580, 840],
    houseCost: 200,
  },
  { index: 20, kind: "chance", name: "Ereignisfeld", emoji: "❓" },
  {
    index: 21,
    kind: "property",
    name: "Bahnhofstraße",
    emoji: "🏙️",
    group: "gruen",
    groupColor: "#10b981",
    price: 320,
    rents: [72, 190, 390, 620, 900],
    houseCost: 200,
  },
  {
    index: 22,
    kind: "property",
    name: "Parkstraße",
    emoji: "💎",
    group: "blau",
    groupColor: "#3b82f6",
    price: 350,
    rents: [85, 220, 450, 720, 1050],
    houseCost: 200,
  },
  {
    index: 23,
    kind: "property",
    name: "Schlossallee",
    emoji: "👑",
    group: "blau",
    groupColor: "#3b82f6",
    price: 400,
    rents: [100, 260, 520, 840, 1200],
    houseCost: 200,
  },
];

export interface MonopolyCard {
  title: string;
  text: string;
  moneyDelta?: number;
  moveTo?: number;
  goToJail?: boolean;
  perHouseFee?: number;
  collectFromEach?: number;
}

export const CHANCE_CARDS: MonopolyCard[] = [
  {
    title: "Rücke vor bis auf LOS!",
    text: "Du ziehst direkt weiter auf LOS und kassierst 200 €.",
    moveTo: 0,
  },
  {
    title: "Ab zur Schlossallee!",
    text: "Ein spontaner Ausflug zur berühmtesten Straße der Stadt.",
    moveTo: 23,
  },
  {
    title: "Bank-Dividende",
    text: "Deine Anlagen zahlen sich aus! Die Bank zahlt dir 150 €.",
    moneyDelta: 150,
  },
  {
    title: "Strafzettel wegen Schnellfahrens",
    text: "Zu schnell über das Brett gerast – zahle 60 € in die Mitte.",
    moneyDelta: -60,
  },
  {
    title: "Straßenausbesserung",
    text: "Zahle 35 € pro eigenem Haus/Hotel an die Bank.",
    perHouseFee: 35,
  },
  {
    title: "Gehe direkt ins Gefängnis!",
    text: "Gehe nicht über LOS und ziehe keine 200 € ein.",
    goToJail: true,
  },
  {
    title: "Hauptbahnhof-Express",
    text: "Rücke vor bis zum Hauptbahnhof! Falls du über LOS kommst, +200 €.",
    moveTo: 17,
  },
];

export const COMMUNITY_CARDS: MonopolyCard[] = [
  {
    title: "Bank-Irrtum zu deinen Gunsten",
    text: "Ziehe 200 € ein!",
    moneyDelta: 200,
  },
  {
    title: "Geburtstag!",
    text: "Jeder Mitspieler schenkt dir 50 €.",
    collectFromEach: 50,
  },
  {
    title: "Steuerrückzahlung",
    text: "Das Finanzamt überweist dir 100 €.",
    moneyDelta: 100,
  },
  {
    title: "Arztkosten",
    text: "Zahle 75 € in den Frei-Parken-Topf.",
    moneyDelta: -75,
  },
  {
    title: "Zweiter Preis im Schönheitswettbewerb",
    text: "Du erhältst 80 € Preisgeld!",
    moneyDelta: 80,
  },
  {
    title: "Versicherung fällig",
    text: "Zahle 50 € in die Mitte.",
    moneyDelta: -50,
  },
];

export function getGroupFieldIndices(group: string): number[] {
  return MONOPOLY_BOARD.filter((f) => f.group === group).map((f) => f.index);
}
