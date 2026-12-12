export interface WordPool {
  easy: string[];
  medium: string[];
  hard: string[];
}

export const MONTAGSMALER_WORDS: WordPool = {
  easy: [
    "Apfel", "Sonne", "Haus", "Katze", "Hund", "Auto", "Baum", "Blume", "Fisch", "Pizza",
    "Brille", "Fahrrad", "Wolke", "Mond", "Stern", "Herz", "Krone", "Kuchen", "Eis", "Banane",
    "Schlüssel", "Uhr", "Buch", "Tasse", "Bett", "Stuhl", "Regenschirm", "Ballon", "Boot", "Zug",
    "Flugzeug", "Rakete", "Schneemann", "Geist", "Spinne", "Schmetterling", "Elefant", "Giraffe", "Pinguin", "Frosch",
    "Pilz", "Kaktus", "Palme", "Insel", "Berg", "Feuer", "Kerze", "Geschenk", "Gitarre", "Trommel",
    "Kamera", "Handy", "Fernseher", "Roboter", "Burg", "Brücke", "Ampel", "Hut", "Schuh", "Socke"
  ],
  medium: [
    "Lagerfeuer", "Achterbahn", "Leuchtturm", "Heißluftballon", "U-Boot", "Piratenschiff", "Baumhaus", "Sanduhr",
    "Kompass", "Fernglas", "Teleskop", "Mikroskop", "Stethoskop", "Bumerang", "Katapult", "Fallschirm",
    "Surfbrett", "Snowboard", "Schlittschuh", "Boxhandschuh", "Dartscheibe", "Billardtisch", "Schachbrett", "Zauberstab",
    "Schatzkiste", "Flaschenpost", "Traumfänger", "Windmühle", "Vogelscheuche", "Gießkanne", "Rasenmäher", "Staubsauger",
    "Waschmaschine", "Kaffeemaschine", "Toaster", "Pfannkuchen", "Spaghetti", "Sushi", "Brezel", "Popcorn",
    "Zuckerwatte", "Lagerzelt", "Hängematte", "Rucksack", "Koffer", "Reisepass", "Krankenwagen", "Feuerwehr",
    "Polizeiauto", "Hubschrauber", "Traktor", "Bagger", "Känguru", "Flamingo", "Tintenfisch", "Chamäleon",
    "Igel", "Eichhörnchen", "Fledermaus", "Pfau", "Einhorn", "Drache", "Meerjungfrau", "Astronaut"
  ],
  hard: [
    "Zeitreise", "Schwerkraft", "Ohrwurm", "Fernweh", "Lampenfieber", "Spiegelbild", "Schattenboxen", "Seiltänzer",
    "Bauchredner", "Gedankenlesen", "Fata Morgana", "Nordlicht", "Sonnenfinsternis", "Vulkanausbruch", "Erdbeben", "Lawine",
    "Wasserfall", "Korallenriff", "Treibsand", "Labyrinth", "Geheimtür", "Fingerabdruck", "Lügendetektor", "Zeitkapsel",
    "Schlaflosigkeit", "Tagtraum", "Gänsehaut", "Herzklopfen", "Blickkontakt", "Kettenreaktion", "Dominoeffekt", "Sackgasse",
    "Abkürzung", "Stau", "Schwarzfahrer", "Kaffeepause", "Feierabend", "Wochenende", "Überraschungsparty", "Heiratsantrag",
    "Flitterwochen", "Sternschnuppe", "Wunschbrunnen", "Glückskeks", "Schutzengel", "Nachtwächter", "Schornsteinfeger", "Briefträger",
    "Bibliothekar", "Dirigent", "Pantomime", "Archäologe", "Detektiv", "Zauberwürfel", "Marionette", "Origami"
  ],
};

export function pickThreeWords(usedWords: Set<string>): [string, string, string] {
  const pickFrom = (list: string[]): string => {
    const unused = list.filter((w) => !usedWords.has(w));
    const source = unused.length > 0 ? unused : list;
    return source[Math.floor(Math.random() * source.length)];
  };
  return [
    pickFrom(MONTAGSMALER_WORDS.easy),
    pickFrom(MONTAGSMALER_WORDS.medium),
    pickFrom(MONTAGSMALER_WORDS.hard),
  ];
}

export function normalizeGerman(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/ä/g, "ae")
    .replace(/ö/g, "oe")
    .replace(/ü/g, "ue")
    .replace(/ß/g, "ss")
    .replace(/[^a-z0-9]/g, "");
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, i) => i);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[j] = Math.min(dp[j] + 1, dp[j - 1] + 1, prev + cost);
      prev = temp;
    }
  }
  return dp[n];
}

export function buildWordHint(word: string, revealIndices: Set<number>): string {
  return [...word]
    .map((ch, idx) => {
      if (ch === " " || ch === "-") return ch === " " ? "  " : "-";
      if (revealIndices.has(idx)) return ch;
      return "_";
    })
    .join(" ");
}
