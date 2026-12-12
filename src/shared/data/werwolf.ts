import type { WerwolfRoleId } from "../protocol";

export interface WerwolfRoleMeta {
  id: WerwolfRoleId;
  name: string;
  emoji: string;
  team: "dorf" | "werwolf";
  color: string;
  shortDesc: string;
  nightAbility: string;
}

export const WERWOLF_ROLES: Record<WerwolfRoleId, WerwolfRoleMeta> = {
  werwolf: {
    id: "werwolf",
    name: "Werwolf",
    emoji: "🐺",
    team: "werwolf",
    color: "#ef4444",
    shortDesc: "Du jagst im Schutz der Nacht. Überlebe unerkannt, bis die Wölfe in der Überzahl sind!",
    nightAbility: "Wähle nachts gemeinsam mit deinem Rudel ein Opfer aus dem Dorf.",
  },
  seherin: {
    id: "seherin",
    name: "Seherin",
    emoji: "🔮",
    team: "dorf",
    color: "#a855f7",
    shortDesc: "Deine Visionen enthüllen die wahre Natur der Dorfbewohner.",
    nightAbility: "Prüfe jede Nacht eine Person und erfahre, ob sie ein Werwolf ist.",
  },
  hexe: {
    id: "hexe",
    name: "Hexe",
    emoji: "🧪",
    team: "dorf",
    color: "#10b981",
    shortDesc: "Du besitzt zwei mächtige Tränke – setze sie weise ein!",
    nightAbility: "1× Heiltrank (rettet das Opfer der Nacht) und 1× Gifttrank (schaltet jemanden aus).",
  },
  amor: {
    id: "amor",
    name: "Amor",
    emoji: "💘",
    team: "dorf",
    color: "#ec4899",
    shortDesc: "In der ersten Nacht verschießt du deine Liebespfeile.",
    nightAbility: "Wähle in Nacht 1 zwei Personen, die sich unsterblich verlieben (stirbt eine, stirbt die andere mit).",
  },
  jaeger: {
    id: "jaeger",
    name: "Jäger",
    emoji: "🏹",
    team: "dorf",
    color: "#f59e0b",
    shortDesc: "Du gibst nicht kampflos auf!",
    nightAbility: "Wenn du stirbst, darfst du noch eine letzte Person mit dir nehmen.",
  },
  dorfbewohner: {
    id: "dorfbewohner",
    name: "Dorfbewohner",
    emoji: "🏡",
    team: "dorf",
    color: "#38bdf8",
    shortDesc: "Beobachte genau, entlarve Lügen und stimme tagsüber gegen die Werwölfe!",
    nightAbility: "Nachts schläfst du tief – am Tag zählt dein Scharfsinn.",
  },
};

export function assignWerwolfRoles(playerIds: string[]): Record<string, WerwolfRoleId> {
  const n = playerIds.length;
  const roles: WerwolfRoleId[] = [];

  if (n <= 4) {
    roles.push("werwolf", "seherin", "hexe");
  } else if (n === 5) {
    roles.push("werwolf", "seherin", "hexe", "jaeger");
  } else if (n === 6) {
    roles.push("werwolf", "werwolf", "seherin", "hexe", "amor");
  } else if (n <= 8) {
    roles.push("werwolf", "werwolf", "seherin", "hexe", "amor", "jaeger");
  } else {
    roles.push("werwolf", "werwolf", "werwolf", "seherin", "hexe", "amor", "jaeger");
  }

  while (roles.length < n) {
    roles.push("dorfbewohner");
  }

  // Fisher-Yates shuffle
  const shuffled = [...roles];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }

  const map: Record<string, WerwolfRoleId> = {};
  playerIds.forEach((id, idx) => {
    map[id] = shuffled[idx];
  });
  return map;
}
