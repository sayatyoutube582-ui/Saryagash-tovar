/**
 * Optional live-action footage slots.
 *
 * The commercial ships with fully illustrated scenes. When you have real footage
 * (licensed stock or your own shoot), drop the clip in public/footage/ and put its
 * file name here, e.g. s3_stage: 'footage/host_on_stage.mp4'. The clip then replaces
 * the illustrated layer of that shot (titles, UI and grading stay on top).
 * Clips are muted, cropped to fill 1080x1920 and colour-graded to the brand look.
 */
export const FOOTAGE: Record<
  's1_family' | 's3_stage' | 's4_bayan' | 's4_dombra' | 's4_singer' | 's4_dj' | 's6_celebration',
  string | null
> = {
  s1_family: null, // 0–3.3 s  family preparing for the wedding, customer on a phone
  s3_stage: null, // 12–14.4 s wedding host on stage
  s4_bayan: null, // 19.9 s   bayan player
  s4_dombra: null, // 20.8 s  dombra player
  s4_singer: null, // 21.7 s  singer
  s4_dj: null, // 22.6 s      DJ
  s6_celebration: null, // 35–43 s wedding celebration background (kept soft)
};
