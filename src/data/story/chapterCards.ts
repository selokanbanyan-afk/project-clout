// Chapter cards (M13, plan D3-3): Chapter 1's card on day 6, after Brian's five days. Text only.
// {memory} is one line from what happened; {followers} is the player's follower count.
// SAFE TO EDIT: any line (English first, then Indonesian).

import { tx } from '../../text/language';

export const CHAPTER_1 = {
  title: tx('Chapter 1 · Day One', 'Bab 1 · Hari Pertama'),
  memory: {
    ownedTheMeme: tx('You signed the receipt.', 'Kamu menandatangani struknya.'),
    saidNo: tx('You said no, and meant it.', 'Kamu menolak, dan kamu serius.'),
  },
  line: tx('40 million people know your face. {followers} know your name.', '40 juta orang mengenal wajahmu. {followers} orang mengenal namamu.'),
  button: tx('Day 6', 'Hari 6'),
  /** What the picture shows, for screen readers (story/cinema/moments/chapter.ts). */
  about: tx('Morning in Brian\'s spare room. You sit on the mattress, looking at your phone.', 'Pagi di kamar kosong Brian. Kamu duduk di atas kasur, menatap HP-mu.'),
};
