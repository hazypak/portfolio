/** Guestbook cards: a 360x240 sheet; each line is [ink, x, y, x, y, ...]. */
export const SHEET = { width: 360, height: 240 } as const;

export type Line = readonly number[];

export interface Card {
  id: string;
  name: string;
  note: string;
  lines: readonly Line[];
}

export const INKS = [
  { name: "Black", color: "#14171d" },
  { name: "Blue", color: "#0b5fcb" },
  { name: "Red", color: "#b3261e" },
] as const;

/** A smooth SVG path: curves through the middle of each pair of points. */
export function linePath(line: Line): string {
  let d = `M${line[1]} ${line[2]}`;
  for (let i = 3; i + 3 < line.length; i += 2)
    d += `Q${line[i]} ${line[i + 1]} ${(line[i]! + line[i + 2]!) / 2} ${(line[i + 1]! + line[i + 3]!) / 2}`;
  return `${d}L${line.at(-2)} ${line.at(-1)}`;
}

/** Bit's own card, so the wall is never empty. */
export const bitCard: Card = {
  id: "bit",
  name: "Bit",
  note: "I was here first.",
  lines: [
    [2, 111, 92, 180, 89, 249, 91, 261, 103, 262, 140, 260, 178, 250, 190, 180, 192, 110, 190, 99, 178, 98, 140, 99, 103, 111, 92],
    [0, 130, 111, 131, 111, 180, 109, 230, 111, 231, 112, 232, 149, 231, 151, 180, 152, 130, 151, 129, 150, 128, 112, 130, 111],
    [2, 158, 122, 159, 139],
    [2, 202, 122, 201, 139],
    [2, 152, 168, 165, 176, 194, 176, 209, 167],
    [0, 180, 89, 181, 68],
    [2, 181, 66, 172, 58, 180, 49, 190, 57, 181, 66],
    [0, 140, 192, 139, 210, 130, 211],
    [0, 220, 192, 221, 210, 231, 211],
    [2, 98, 130, 78, 148, 74, 164],
    [2, 262, 128, 288, 106, 293, 82],
    [0, 38, 38, 39, 80],
    [0, 39, 63, 48, 55, 57, 62, 58, 80],
    [0, 74, 57, 74, 80],
    [0, 74, 43, 75, 45],
  ],
};
