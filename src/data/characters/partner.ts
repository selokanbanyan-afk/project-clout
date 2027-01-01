// ───────────────────────────────────────────────────────────
// THE PARTNER'S STORY (ADR-119): starts once the player is officially a couple with someone.
//   partner-friends   {partner} wants to meet the player's friends, so they have dinner with Brian
// It can be any of about 24 creators, so the words fit everybody: no habits, no niche, and hardly any "aku" in Indonesian.
// The couple may be private: what the partner posts never mentions dating or the player.
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ───────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { card, ch, heat, message, say, type CharacterStory } from './kit';

const FRIENDS: CharacterStory = {
  id: 'partner-friends', who: 'partner',
  title: tx('Meet My Friends', 'Kenalan dengan Temanku'),
  needs: {},
  parts: [
    [message('partner-friends-ask', tx('can i get to know your friends? maybe your best friend brian first, you talk about him a lot', 'boleh kenal lebih dekat sama teman-temanmu nggak? mungkin brian dulu, kamu kan sering cerita soal dia'), [
      say('yes', tx('Yes! I\'ll ask Brian', 'Boleh! Nanti aku bilang ke Brian'), 2, tx('ok good. now i\'m a little nervous', 'oke sip. sekarang jadi agak deg-degan')),
      say('warn', tx('Sure, but he asks lots of questions', 'Boleh, tapi dia banyak nanya, loh'), 1, tx('that\'s ok. i\'ll get some answers ready', 'nggak apa-apa. nanti disiapin dulu jawabannya'), 'char:partner-friends:warned'),
      say('wait', tx('Can we wait a little?', 'Nanti dulu, boleh?'), -1, tx('sure, no hurry', 'boleh, nggak buru-buru kok')),
    ])],
    [
      card('partner', {
        id: 'partner-friends-dinner-ready', title: tx('Dinner with Brian', 'Makan Malam dengan Brian'), cast: tx('{partner} at the dinner table', '{partner} di meja makan'), expression: 'Shocked', stage: { place: 'bakery', count: 2 },
        story: tx('Brian cooks dinner for you and {partner}, who has an answer for every question. Then {partner.she} asks one too: what\'s your most embarrassing story?', 'Brian memasak makan malam untukmu dan {partner}, yang sudah siap menjawab semua pertanyaannya. Lalu {partner} balik bertanya: apa ceritamu yang paling memalukan?'),
        choices: [
          ch(tx('Let Brian tell it', 'Biarkan Brian bercerita'), tx('Brian tells how you once cried at a cooking show. You want to hide, but {partner} likes the story.', 'Brian bercerita bahwa kamu pernah menangis menonton acara masak. Kamu ingin sembunyi, tapi {partner} suka ceritanya.'), { bond: 4, change: heat(3, 'Burnout') }),
          ch(tx('Refuse to tell', 'Tidak mau cerita'), tx('You say no, and Brian keeps quiet too. Nobody knows what to say after that, and dinner ends early.', 'Kamu menolak, dan Brian ikut diam. Setelah itu semua bingung mau bicara apa, dan makan malamnya selesai lebih cepat.'), { bond: 1, flag: 'char:partner-friends:stopped' }),
          ch(tx('Tell one about Brian', 'Ceritakan juga soal Brian'), tx('You and Brian take turns telling stories about each other. {partner} stays until very late.', 'Kamu dan Brian bergantian membuka cerita lama. {partner} baru pulang larut malam.'), { bond: 5, costSlots: 1 }),
        ],
      }, { if: 'char:partner-friends:warned' }),
      card('partner', {
        id: 'partner-friends-dinner', title: tx('Dinner with Brian', 'Makan Malam dengan Brian'), cast: tx('{partner} at the dinner table', '{partner} di meja makan'), expression: 'Shocked', stage: { place: 'bakery', count: 2 },
        story: tx('Your best friend, Brian, invites you and {partner} to dinner. He asks {partner} many questions, then starts telling an embarrassing story about you.', 'Sahabatmu, Brian, mengundangmu dan {partner} makan malam. Dia banyak bertanya kepada {partner}, lalu mulai menceritakan kisah memalukan tentangmu.'),
        choices: [
          ch(tx('Let him finish', 'Biarkan dia selesai'), tx('It\'s about the time you cried at a cooking show. You want to hide, but {partner} likes the story.', 'Ceritanya tentang kamu yang menangis menonton acara masak. Kamu ingin sembunyi, tapi {partner} suka ceritanya.'), { bond: 4, change: heat(3, 'Burnout') }),
          ch(tx('Ask him to stop', 'Minta dia berhenti'), tx('Brian says sorry and stops. Nobody knows what to say after that, and dinner ends early.', 'Brian minta maaf dan berhenti. Setelah itu semua bingung mau bicara apa, dan makan malamnya selesai lebih cepat.'), { bond: 1, flag: 'char:partner-friends:stopped' }),
          ch(tx('Tell one about Brian', 'Ceritakan juga soal Brian'), tx('You and Brian take turns telling stories about each other. {partner} stays until very late.', 'Kamu dan Brian bergantian membuka cerita lama. {partner} baru pulang larut malam.'), { bond: 5, costSlots: 1 }),
        ],
      }),
    ],
    [
      card('partner', {
        id: 'partner-friends-quiet', title: tx('The Same Worry', 'Kekhawatiran yang Sama'), cast: tx('{partner} with a worried face', '{partner} dengan wajah khawatir'), expression: 'Shocked', stage: { place: 'cafe' },
        story: tx('Dinner with Brian ended early. Now {partner} thinks Brian doesn\'t like {partner.him}, and Brian thinks {partner} doesn\'t like him.', 'Makan malam dengan Brian waktu itu selesai lebih cepat. Sekarang {partner} mengira Brian tidak suka dia, dan Brian mengira {partner} yang tidak suka.'),
        choices: [
          ch(tx('Say it was you', 'Bilang itu karena kamu'), tx('You tell them both that you were just embarrassed. They feel better, and {partner} still wants to hear the story.', 'Kamu mengaku kepada mereka bahwa waktu itu kamu hanya malu. Mereka lega, dan {partner} masih penasaran dengan cerita itu.'), { bond: 3, change: heat(3, 'Burnout'), flag: 'char:partner-friends:told-both' }),
          ch(tx('Buy them both coffee', 'Traktir mereka kopi'), tx('You pay for their coffee but don\'t go, so they have to talk. They stay for three hours and become friends.', 'Kamu membayar kopi mereka tapi tidak ikut, supaya mereka mengobrol. Mereka di sana tiga jam dan jadi akrab.'), { bond: 5, pay: -0.4, flag: 'char:partner-friends:sent-out' }),
          ch(tx('Stay out of it', 'Jangan ikut campur'), tx('You let them work it out. It\'s less stress for you, but {partner} hoped you would help.', 'Kamu membiarkan mereka menyelesaikannya sendiri. Kamu jadi lebih santai, tapi {partner} berharap kamu membantu.'), { bond: -2, change: { heat: -4 } }),
        ],
      }, { if: 'char:partner-friends:stopped' }),
      card('partner', {
        id: 'partner-friends-worry', title: tx('The Same Worry', 'Kekhawatiran yang Sama'), cast: tx('{partner} with a worried face', '{partner} dengan wajah khawatir'), expression: 'Shocked', stage: { place: 'cafe' },
        story: tx('Dinner with Brian went well, but he and {partner} haven\'t talked since. Now each of them asks you if the other one likes them.', 'Makan malam dengan Brian berjalan lancar, tapi sejak itu dia dan {partner} belum mengobrol lagi. Sekarang keduanya bertanya kepadamu apakah yang satu lagi suka mereka.'),
        choices: [
          ch(tx('Tell them both', 'Beri tahu keduanya'), tx('You tell them they both asked you the same thing. Each of them was waiting for the other to write first.', 'Kamu bilang mereka menanyakan hal yang sama. Ternyata keduanya saling menunggu dikirimi pesan duluan.'), { bond: 3, flag: 'char:partner-friends:told-both' }),
          ch(tx('Buy them both coffee', 'Traktir mereka kopi'), tx('You pay for their coffee but don\'t go, so they have to talk. They stay for three hours and become friends.', 'Kamu membayar kopi mereka tapi tidak ikut, supaya mereka mengobrol. Mereka di sana tiga jam dan jadi akrab.'), { bond: 5, pay: -0.4, flag: 'char:partner-friends:sent-out' }),
          ch(tx('Stay out of it', 'Jangan ikut campur'), tx('You let them work it out. It\'s less stress for you, but {partner} hoped you would help.', 'Kamu membiarkan mereka menyelesaikannya sendiri. Kamu jadi lebih santai, tapi {partner} berharap kamu membantu.'), { bond: -2, change: { heat: -4 } }),
        ],
      }),
    ],
  ],
  endings: [
    { id: 'friends', if: 'char:partner-friends:sent-out', bond: 5, history: tx('{partner} and Brian became friends over coffee', '{partner} dan Brian jadi akrab sambil minum kopi'), post: tx('made a new friend over coffee. we talked for three hours ☕', 'dapet temen baru gara-gara ngopi. ngobrolnya sampe tiga jam ☕') },
    { id: 'cleared-up', if: 'char:partner-friends:told-both', bond: 4, history: tx('You helped {partner} and Brian stop worrying about each other', 'Kamu membantu {partner} dan Brian berhenti saling khawatir'), post: tx('i thought someone didn\'t like me. they thought the same about me. just ask people', 'kirain ada yang nggak suka. ternyata dia juga ngira gitu. mending langsung tanya aja deh') },
    { id: 'own-pace', bond: 1, history: tx('{partner} and Brian are slowly getting to know each other', '{partner} dan Brian pelan-pelan mulai saling mengenal'), post: tx('getting to know new people takes me a while. it\'s going ok', 'kenalan sama orang baru emang butuh waktu. sejauh ini aman') },
  ],
};

export const PARTNER_STORIES: CharacterStory[] = [FRIENDS];
