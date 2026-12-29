/** Things on show in the 3D shop that are not for sale. All of them are samples until the real pieces and sponsors are chosen. */
export interface Exhibit {
  id: string;
  kind: "artifact" | "sponsor";
  name: string;
  /** Short name for the button under the scene. */
  short: string;
  blurb: string;
}

export const EXHIBITS: Exhibit[] = [
  { id: "trophy", kind: "artifact", name: "Championship Trophy", short: "Trophy", blurb: "A spot for a trophy or medal, with the story of the season behind it." },
  { id: "game-ball", kind: "artifact", name: "Game Ball", short: "Game ball", blurb: "A spot for a ball from a big game, with the date, the score and who made the play." },
  { id: "flag-belt", kind: "artifact", name: "Match Flags", short: "Flags", blurb: "A spot for a flag belt worn on the field, with the game it came from." },
  { id: "jersey-12", kind: "artifact", name: "Ambra #12", short: "#12", blurb: "A spot for one of Ambra's own jerseys, framed and signed." },
  { id: "jersey-16", kind: "artifact", name: "Tika #16", short: "#16", blurb: "A spot for one of Tika's own jerseys, framed and signed." },
  { id: "sponsor-wall", kind: "sponsor", name: "Sponsor Wall", short: "Sponsor wall", blurb: "Six panels for sponsor logos." },
  { id: "sponsor-banner", kind: "sponsor", name: "Sponsor Banner", short: "Banners", blurb: "Lit banners in the busiest spots: beside the big screen and next to the hosts." },
];

export function getExhibit(id: string): Exhibit | undefined {
  return EXHIBITS.find((e) => e.id === id);
}

/** Plays on the big screen. Swap these two files to change what is showing. */
export const REEL = { video: "/store/reel.mp4", poster: "/store/reel-poster.webp" };
