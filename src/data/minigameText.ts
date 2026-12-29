// ─────────────────────────────────────────────────────────────
// WORDS OF THE MINI-GAME PACKAGE (ADR-102). The package's files in
// public/minigames/src/ are never edited: flow/minigames/packageFiles.ts
// reads each one, swaps the words listed here, and runs the result.
//
//   s(find, en, id)          a text in quotes: 'find'
//   t(find, en, id)          a text in backticks, with its ${…} parts
//   bank(from, to, en, id)   a whole word list, from its first words to
//                            the first `to` after them (code, both sides)
//   code(find, en, id)       any other piece of code
//
// SAFE TO EDIT: the English and Indonesian sides. The `find` side must be
// exactly what the package says; minigameText.test.ts checks that, and
// that every changed file still runs. When a new package arrives, run the
// tests: they name each line that no longer fits. A swap that isn't found
// in the game is skipped, so the game always plays.
//
// Not here: each game's `name` and `how` (we show data/minigames.ts), and
// anything the games compare (style ids, voice ids, kinds of comment).
// ─────────────────────────────────────────────────────────────

import { LANGUAGE, type LanguageId } from '../text/language';

export type Swap = { from: string; to?: string; en: string; id: string };

const q = (text: string) => JSON.stringify(text);
const s = (find: string, en: string, id: string): Swap => ({ from: `'${find}'`, en: q(en), id: q(id) });
const t = (find: string, en: string, id: string): Swap => ({ from: `\`${find}\``, en: `\`${en}\``, id: `\`${id}\`` });
const code = (from: string, en: string, id: string): Swap => ({ from, en, id });
const bank = (from: string, to: string, en: string, id: string): Swap => ({ from, to, en, id });
/** A word list as code: { kind: ['…', '…'] }. */
const lists = (name: string, lines: Record<string, string[]>) => `const ${name} = ${JSON.stringify(lines)};`;

/** Style Showdown's six styles are ids in its rules: only their labels change. */
const STYLE_ID = { sporty: 'sporty', cosy: 'nyaman', glam: 'glamor', street: 'street', cute: 'imut', smart: 'rapi' };
const STYLE_EN = { sporty: 'sporty', cosy: 'cozy', glam: 'glam', street: 'street', cute: 'cute', smart: 'smart' };
/** The same for the brand voices of Pitch Perfect. */
const VOICE_ID = { bright: 'ceria', friendly: 'akrab', honest: 'jujur', edgy: 'nekat', loud: 'heboh', fast: 'serba cepat', effortless: 'santai', clean: 'simpel', everyday: 'sehari-hari', luxurious: 'mewah' };

/** The words to swap, by package file (public/minigames/src/<file>.js). */
export const PACKAGE_TEXT: Record<string, Swap[]> = {
  core: [
    s(' of 3 stars', ' of 3 stars', ' dari 3 bintang'),
  ],

  'perfect-shot': [
    s('A person in front spoils the photo.', 'Someone in front of the model? Wait for them to pass.', 'Ada orang lewat di depan model? Tunggu dulu.'),
    s('A pet in the photo is a bonus.', 'A pet in the photo is a bonus.', 'Ada hewan ikut kefoto? Itu bonus.'),
    s('Heart hands', 'Heart hands', 'Tangan hati'), s('Peace sign', 'Peace sign', 'Dua jari'), s('Cheer', 'Cheer', 'Bersorak'), s('Flex', 'Flex', 'Pamer otot'),
    s('Finger guns', 'Finger guns', 'Jari pistol'), s('Hair flip', 'Hair flip', 'Kibas rambut'), s('Blow a kiss', 'Blow a kiss', 'Kiss bye'), s('Point', 'Point', 'Menunjuk'),
    s('Salute', 'Salute', 'Hormat'), s('Shrug', 'Shrug', 'Angkat bahu'), s('Wave', 'Wave', 'Melambai'), s('Arms crossed', 'Arms crossed', 'Tangan bersedekap'),
    s('Hands on hips', 'Hands on hips', 'Tangan di pinggang'), s('Deep in thought', 'Deep in thought', 'Berpikir keras'), s('Clap', 'Clap', 'Tepuk tangan'), s('Double peace', 'Double peace', 'Dua jari dobel'),
    s('Take the photo', 'Take the photo', 'Ambil foto'),
    s('The client wants', 'The client wants', 'Klien minta'),
    s('Daylight left for this photo', 'Time left for this photo', 'Sisa waktu untuk foto ini'),
    t('${person.who.name} walked in', '${person.who.name} walked in', '${person.who.name} lewat'),
    s('Wrong pose', 'Wrong pose', 'Salah pose'), s('Mostly scenery', 'Nice wall. Where\'s the model?', 'Modelnya mana?'),
    t('With a ${pet.who.n}!', 'With a ${pet.who.n}!', 'Ada ${pet.who.n} ikutan!'),
    code("'capybara']", "'capybara']", "'kapibara']"), code("'duck']", "'duck']", "'bebek']"), code("'cat']", "'cat']", "'kucing']"), code("'raccoon']", "'raccoon']", "'rakun']"),
    s('Perfect', 'Perfect', 'Sempurna'), s('Good frame', 'Good frame', 'Bagus'), s('A bit off-centre', 'A bit off-center', 'Kurang ke tengah'), s('Lost the light', 'Too late', 'Telat'),
  ],

  'edit-bay': [
    s('Cut the bloopers, keep the rest.', 'Cut what goes wrong. Keep everything else.', 'Potong yang gagal. Sisanya biarkan.'),
    s('A pet in the background is good content. A pet on the lens is not.', 'A pet in the background is great. A pet licking the lens is not.', 'Hewan di belakang itu bagus. Hewan menjilat lensa itu tidak.'),
    s('Outfit check', 'Outfit check', 'Cek outfit'), s('Dance trend', 'Dance trend', 'Tren joget'), s('Life advice', 'Life advice', 'Nasihat hidup'), s('New haircut', 'Hair flip', 'Kibas rambut'), s('Morning routine', 'Daily routine', 'Rutinitas harian'),
    s('Sorry! Sorry.', 'Oh! Sorry, sorry.', 'Eh, maaf, maaf.'), s('Is this being filmed?', 'Wait, are you filming?', 'Lho, lagi syuting ya?'), s('Do not mind me.', 'Just passing through!', 'Permisi, numpang lewat!'),
    s('(that is your thumb)', '(that\'s your thumb)', '(itu jempolmu)'), s('(sniffs the lens)', '(sniffs the lens)', '(mengendus lensa)'), s('(licks the lens)', '(licks the lens)', '(menjilat lensa)'),
    s('Line?', 'Uh... what\'s my line?', 'Eee... habis ini apa ya?'), s('Wait. What was I saying?', 'Wait, what was I saying?', 'Bentar, tadi aku ngomong apa?'),
    s('Achoo!', 'Achoo!', 'Hatsyi!'), s('(the tripod gives up)', '(the tripod gives up)', '(tripodnya menyerah)'),
    s('Hi, Mum. No, I am working.', 'Hi, Mom. No, I\'m working.', 'Halo, Ma. Nggak, ini lagi kerja.'), s('Yes, Mum. I ate.', 'Yes, Mom. I ate.', 'Iya, Ma. Udah makan.'),
    s('(good pet)', '(good pet)', '(anak pintar)'),
    s('Your raw footage.', 'Your raw footage.', 'Rekaman mentahmu.'), s('Short video', 'Short video', 'Video pendek'), s('Hold to cut', 'Hold to cut', 'Tahan untuk potong'),
    s('Ready', 'Ready', 'Siap'), s('Cutting', 'Cutting', 'Memotong'), s('Keeping', 'Keeping', 'Disimpan'), s('Your cut', 'Your cut', 'Hasilmu'),
    s('Clean cut!', 'Clean cut!', 'Rapi banget!'), s('It will do', 'Good enough to post', 'Lumayan, layak tayang'), s('You cut the whole video', 'You cut the whole video', 'Videonya habis kamu potong'),
    s('The bloopers are the video now', 'You kept the bloopers', 'Bagian gagalnya malah masuk'), s('You cut the good part', 'You cut the good part', 'Bagian bagusnya malah kepotong'),
  ],

  'going-live': [
    s('Tap a troll’s comment to block it.', 'Live chat moves fast. Tap a troll’s comment to hide it.', 'Chat live jalan cepat. Ketuk komentar troll untuk menyembunyikannya.'),
    s('Doing something nobody asked for loses viewers.', 'Do something nobody asked for and viewers leave.', 'Kalau tidak ada yang minta, penonton malah pergi.'),
    s('Say hi', 'Say hi', 'Sapa'), s('Dance', 'Dance', 'Joget'), s('Show pet', 'Show pet', 'Pamer hewan'), s('Answer', 'Answer', 'Jawab'),
    bank("['say hi to my mum'", ']', q2(['say hi to my mom pls', 'first time here hiii', 'wave at us!!', 'hi from the bus', 'you never say hi to me', 'greet the new people']), q2(['sapa mama gue dong kak', 'baru pertama nonton, haiii', 'dadah dulu dong!!', 'halo dari dalam angkot', 'gue ga pernah disapa :(', 'sapa yang baru join kak'])),
    bank("['DANCE'", ']', q2(['DANCE', 'do the dance do the dance', 'dance break??', 'i was promised dancing', 'one little dance pleaseee', 'show us the moves']), q2(['JOGET', 'joget dong joget', 'kapan jogetnya nih', 'katanya mau joget', 'joget dikit ajaa pliss', 'keluarin jurusnya kak'])),
    bank("['where is the pet'", ']', q2(['where is the pet', 'pet reveal pls', 'im only here for the animal', 'PET CAM PET CAM', 'less you more pet (nicely)', 'is the pet ok']), q2(['hewannya mana kak', 'spill anabulnya dong', 'gue ke sini demi anabul', 'KAMERANYA KE ANABUL', 'anabulnya aja kak yg live', 'anabulnya sehat kan?'])),
    bank("['what is that jacket?'", ']', q2(['do you do this full time?', 'how do i get famous?', 'cereal before milk?', 'whats your sign?', 'is this live?', 'what did you eat today?']), q2(['kak ini kerjaan utama?', 'cara biar terkenal gimana?', 'bubur diaduk apa nggak?', 'zodiaknya apa kak?', 'ini live beneran?', 'hari ini makan apa kak?'])),
    bank("const TROLL = ['mid.'", ']', `const TROLL = ${q2(['mid.', 'my grandma streams better', 'unfollowing (again)', 'FREE CROWN clik here', 'who asked', 'the wall is more fun'])}`, `const TROLL = ${q2(['b aja', 'live nenek gue lebih seru', 'unfoll ah (lagi)', 'KOIN GRATIS klik di sini', 'ga ada yg nanya', 'mending nonton tembok'])}`),
    s('Nobody asked for that.', 'Nobody asked for that.', 'Nggak ada yang minta itu.'), s('Chat has gone quiet.', 'Chat has gone quiet.', 'Chat mendadak sepi.'), s('Bold. Unrequested.', 'Chat looks confused.', 'Chat jadi bingung.'),
    s('You, live on stream.', 'You, live on stream.', 'Kamu, sedang live.'), s('Stream time left', 'Stream time left', 'Sisa waktu live'),
    t('${hits.length} at once! +$${gift}', '${hits.length} at once! +$${gift}', '${hits.length} sekaligus! +$${gift}'),
    s('Blocked.', 'Blocked.', 'Diblokir.'), s('That one is a fan.', 'That one is a fan.', 'Itu fans, jangan diblokir.'),
    s(' watching', ' watching', ' nonton'), t('${gone} of ${TOTAL} comments', '${gone} of ${TOTAL} comments', '${gone} dari ${TOTAL} komentar'), t('$${money} in gifts', '$${money} in gifts', '$${money} dari gift'),
  ],

  'in-sync': [
    s('Right on the ring is Perfect.', 'Dead center in the ring counts as Perfect.', 'Tepat di tengah lingkaran dihitung Sempurna.'),
    s('Pressing with nothing on the ring costs a little.', 'Pressing too early costs a little.', 'Menekan terlalu cepat mengurangi nilai sedikit.'),
    s('Bop', 'Bop', 'Goyang'), s('Wave', 'Wave', 'Dadah'), s('Heart', 'Heart', 'Hati'), s('Peace', 'Peace', 'Dua jari'),
    bank("const GREAT = [", ';', `const GREAT = ${q2(['Perfect!', 'In sync!', 'Twins!'])}, OKAY = ${q2(['Good', 'Close', 'Nice'])}`, `const GREAT = ${q2(['Sempurna!', 'Kompak!', 'Kayak kembar!'])}, OKAY = ${q2(['Bagus', 'Nyaris', 'Mantap'])}`),
    s('You and your collab partner dancing.', 'You and your collab partner dancing.', 'Kamu dan partner collab sedang joget.'),
    t('Collab with ${pal.name}', 'Collab with ${pal.name}', 'Collab dengan ${pal.name}'),
    t('${MOVES[id][0]}, key ${MOVES[id][2]}', '${MOVES[id][0]}, key ${MOVES[id][2]}', '${MOVES[id][0]}, tombol ${MOVES[id][2]}'),
    t('In sync ${hits} of ${N}', 'In sync ${hits} of ${N}', 'Kompak ${hits} dari ${N}'),
    s('Too soon', 'Too soon', 'Kecepetan'), s('Wrong move', 'Wrong move', 'Salah gerakan'), s('Missed', 'Missed', 'Kelewat'),
  ],

  'pitch-perfect': [
    s('Only one caption is on brief each time.', 'Only one caption fits the brief each time.', 'Tiap giliran, cuma satu caption yang cocok.'),
    s('The “never” voice costs you.', 'The voice they never want costs you points.', 'Gaya yang dilarang brand mengurangi nilaimu.'),
    // The voices are ids: `say` turns one into the word on screen. Three captions each, and each must sound like one voice only.
    bank('const VOICE = {', '};',
      `const say_ = v => v; ${lists('VOICE', {
        bright: ['It tastes like the first day of summer.', 'My whole kitchen looks happier.', 'Good morning to this and only this!'],
        friendly: ['Bring a friend. Bring three.', 'I saved you one, come over.', 'Feels like a hug from someone you missed.'],
        honest: ['I used it for a week. Here’s what I think.', 'It’s an ad, and I’d still buy it.', 'Two things I love, one I’d change.'],
        edgy: ['Your mom will hate this. Good.', 'Try it. Unless you’re scared.', 'Rules were read. Then ignored.'],
        loud: ['VOLUME UP. ALL THE WAY UP.', 'THE WHOLE STREET HEARD ME OPEN IT', 'I AM NOT CALM ABOUT THIS'],
        fast: ['Zero to done in ten seconds.', 'Blink and you’ve missed it.', 'For people who are already late.'],
        effortless: ['I threw it on and left.', 'Didn’t try. Still works.', 'Rolled out of bed like this.'],
        clean: ['Simple lines, nothing extra.', 'Three ingredients. That’s the list.', 'Plain, tidy, done.'],
        everyday: ['Monday to Sunday, same favorite.', 'It lives in my bag now.', 'Groceries, laundry, this.'],
        luxurious: ['Soft as silk, and priced like it.', 'The good hotels use this one.', 'I drank tea near it, pinky out.'],
      })}`,
      `const say_ = v => (${JSON.stringify(VOICE_ID)})[v] || v; ${lists('VOICE', {
        bright: ['Rasanya kayak hari pertama liburan.', 'Dapurku langsung kelihatan bahagia.', 'Selamat pagi, dunia yang cerah!'],
        friendly: ['Ajak teman. Ajak tiga sekalian.', 'Udah aku sisain satu, sini mampir.', 'Rasanya kayak dipeluk teman lama.'],
        honest: ['Udah kupakai seminggu. Ini pendapatku.', 'Ini iklan, tapi aku tetap bakal beli.', 'Dua yang aku suka, satu yang kurang.'],
        edgy: ['Ibumu nggak bakal setuju. Bagus.', 'Cobain. Kecuali kamu takut.', 'Aturannya dibaca. Lalu dilanggar.'],
        loud: ['KERASIN VOLUMENYA. MENTOK.', 'SATU GANG DENGAR AKU BUKA INI', 'AKU NGGAK BISA TENANG SOAL INI'],
        fast: ['Sepuluh detik, beres.', 'Kedip sekali, udah kelewat.', 'Buat kamu yang udah telat dari tadi.'],
        effortless: ['Tinggal pakai, terus pergi.', 'Nggak niat. Tetap oke.', 'Bangun tidur langsung begini.'],
        clean: ['Garis simpel, tanpa tambahan.', 'Tiga bahan. Udah, itu aja.', 'Polos, rapi, selesai.'],
        everyday: ['Senin sampai Minggu, andalanku sama.', 'Udah jadi penghuni tetap tasku.', 'Belanja, nyuci, terus ini.'],
        luxurious: ['Selembut sutra, harganya juga.', 'Hotel bintang lima pakainya ini.', 'Minum teh di dekatnya, kelingking langsung naik.'],
      })}`),
    code('B.brief.join(\', \')', 'B.brief.map(say_).join(\', \')', 'B.brief.map(say_).join(\', \')'),
    code('text: B.never', 'text: say_(B.never)', 'text: say_(B.never)'),
    s('Wants ', 'Wants ', 'Maunya '), s('. Never ', '. Never ', '. Jangan '),
    s('You filming a sponsored post.', 'You filming a sponsored post.', 'Kamu merekam post bersponsor.'), s('Time left', 'Time left', 'Sisa waktu'),
    t('${B.n}: line ${r + 1} of ${ROUNDS}', '${B.n}: line ${r + 1} of ${ROUNDS}', '${B.n}: baris ${r + 1} dari ${ROUNDS}'),
    s('Too slow. The moment passed.', 'Too slow!', 'Kelamaan!'),
    t('On brief: ${q.voice}.', 'On brief: ${say_(q.voice)}.', 'Pas: ${say_(q.voice)}.'),
    t('That was ${q.voice}. The one thing they said never.', 'That was ${say_(q.voice)}. They said never.', 'Itu ${say_(q.voice)}. Justru itu yang dilarang.'),
    t('Off brief. That read as ${q.voice}.', 'Off brief. That sounds ${say_(q.voice)}.', 'Kurang pas. Kesannya ${say_(q.voice)}.'),
  ],

  'comment-check': [
    s('A critic says what they did not like. A reply can win them over.', 'A critic says what they didn’t like. A reply can win them over.', 'Pengkritik bilang apa yang kurang. Kalau dibalas, mereka bisa luluh.'),
    s('A troll only insults. Never feed one.', 'A calm reply works on trolls too. Blocking one is only second best.', 'Troll juga bisa luluh kalau dibalas santai. Blokir cuma pilihan kedua.'),
    // The bubble shows the first ~10 letters, so start each comment with a short, telling word.
    bank("fan: ['obsessed'", '};',
      `${JSON.stringify({
        fan: ['obsessed', 'THE FIT', 'you look so happy here', 'screaming rn', 'my new wallpaper', 'ok supermodel', 'saving this', 'never log off', 'so real for this'],
        ask: ['where did you get your top?', 'what song is this?', 'where did you film this?', 'which phone do you use?'],
        critic: ['this again?', 'you wore that last week', 'feels a bit forced tbh', 'can barely hear you', 'you posted this already', 'too many ads lately'],
        troll: ['who asked', 'ratio', 'embarrassing', 'nobody cares', 'unfollowing (i won\'t)'],
        bot: ['FREE FOLLOWERS click my bio', 'WOW great post! DM for collab $$$', 'I made $900/day from home', 'U WON claim prize now', 'HELLO dear nice photo message me'],
      }).slice(1)};`,
      `${JSON.stringify({
        fan: ['gemes bgt', 'OUTFITNYA', 'lo keliatan happy banget', 'teriak gue', 'jadi wallpaper baru gue', 'cakep bener', 'gue save ya', 'jangan pensiun kak', 'relate parah'],
        ask: ['atasannya beli di mana kak?', 'lagunya apa kak?', 'ini di mana sih?', 'pake hp apa kak?'],
        critic: ['ini lagi?', 'minggu lalu udah pake itu', 'agak maksa sih jujur', 'suaranya kecil banget kak', 'udah pernah diposting', 'iklan mulu sekarang'],
        troll: ['ga nanya', 'ga lucu', 'malu-maluin', 'ga ada yg peduli', 'unfoll ah (boong)'],
        bot: ['FOLLOWERS GRATIS klik bio', 'WOW post bagus! DM untuk collab $$$', 'DIBAYAR $900/hari dari rumah', 'SELAMAT kakak menang hadiah', 'HALO kak fotonya bagus chat aku'],
      }).slice(1)};`),
    s('That was a bot. Block bots.', 'That was a bot. Block those.', 'Itu bot. Blokir aja.'), s('Never feed a troll.', 'A troll. Reply to win them over.', 'Itu troll. Balas biar luluh.'),
    s('A reply would have won them over.', 'A reply would have won them over.', 'Kalau dibalas, dia bisa luluh.'), s('That was a fan!', 'That was a fan! Give them a like.', 'Itu fans! Kasih like.'), s('A fan asked you something.', 'They asked you something. Reply.', 'Dia nanya, lho. Balas.'),
    s('You reading comments on your phone, and the person who wrote the comment.', 'You reading comments on your phone, and the person who wrote the comment.', 'Kamu membaca komentar di HP, dan orang yang menulisnya.'),
    s('Block', 'Block', 'Blokir'), s('Reply', 'Reply', 'Balas'), s('♥ Like', '♥ Like', '♥ Like'), s('Time left', 'Time left', 'Sisa waktu'),
    t('Comment ${i + 1} of ${N} · ${cur.handle}', 'Comment ${i + 1} of ${N} · ${cur.handle}', 'Komentar ${i + 1} dari ${N} · ${cur.handle}'),
    s('Too slow. It scrolled away.', 'Too slow. It scrolled away.', 'Kelamaan. Keburu lewat.'), s('Good call.', 'Good call.', 'Tepat.'), s('Fine, but not the best call.', 'Not bad. Something else works better.', 'Lumayan. Ada yang lebih pas.'),
  ],

  'table-service': [
    s('Quick service scores more.', 'The faster you serve, the better you score.', 'Makin cepat disajikan, makin tinggi nilainya.'), s('Wrong dish? Tap the tray to empty it.', 'Wrong dish? Tap the tray to empty it.', 'Salah ambil? Ketuk nampan untuk mengosongkannya.'),
    bank('FOOD = {', '};', `FOOD = ${JSON.stringify({ latte: ['a latte', 'Latte'], cake: ['a slice of cake', 'Cake'], croissant: ['a croissant', 'Croissant'], donut: ['a donut', 'Donut'], boba: ['a boba', 'Boba'], toast: ['avocado toast', 'Avo toast'] })};`,
      `FOOD = ${JSON.stringify({ latte: ['latte', 'Latte'], cake: ['sepotong kue', 'Kue'], croissant: ['croissant', 'Croissant'], donut: ['donat', 'Donat'], boba: ['boba', 'Boba'], toast: ['roti alpukat', 'Roti alpukat'] })};`),
    bank("const ASK = ['%, please.'", ';\n', words({
      ASK: ['%, please.', '%. I’m reviewing it for my followers.', 'Just %. It’s been a day.', 'Could I get %? Thank you!', '%. I’m not in a hurry. Well, a little.', '%. And could you make it look nice?'],
      PET_ASK: ['(points at %)', '(stares at you, then at %)', '(taps the menu: %)', '(puts a small coin down for %)'],
    }), words({
      ASK: ['%, ya, Kak.', '%. Mau aku review buat followers.', '% aja, Kak. Hari ini capek banget.', 'Boleh minta %? Makasih!', '%. Nggak buru-buru kok. Eh, agak.', '%. Tolong ditata yang cantik, ya.'],
      PET_ASK: ['(menunjuk %)', '(menatapmu, lalu menatap %)', '(mengetuk menu: %)', '(menaruh koin kecil untuk %)'],
    })),
    bank("const HAPPY = ['Five stars.'", ';\n', words({
      HAPPY: ['Five stars.', 'Wow, that was fast.', 'I’m posting this.', 'Oh, that looks lovely.', 'You’re good at this!'], PET_HAPPY: ['(happy noises)', '(tips you one leaf)', '(bows politely)'],
      WRONG: ['That’s not mine.', 'Looks great, but I didn’t order it.', 'Hm? I think that’s for someone else.'], PET_WRONG: ['(slides it back to you)', '(looks at it, then at you)'],
      LEFT: ['I’ll eat somewhere else.', 'I’m writing a review about this.', 'My lunch break is over.'], PET_LEFT: ['(leaves with great dignity)', '(takes its coin back)'],
    }), words({
      HAPPY: ['Bintang lima.', 'Wah, cepat banget.', 'Ini wajib diposting.', 'Aduh, cantik banget platingnya.', 'Kamu jago, lho!'], PET_HAPPY: ['(suara senang)', '(memberi tip selembar daun)', '(membungkuk sopan)'],
      WRONG: ['Ini bukan pesananku.', 'Kelihatannya enak, tapi bukan punyaku.', 'Hm? Kayaknya ini buat meja lain.'], PET_WRONG: ['(menggesernya balik ke kamu)', '(melihat makanannya, lalu melihatmu)'],
      LEFT: ['Aku makan di tempat lain aja.', 'Ini bakal aku tulis di review.', 'Jam istirahatku keburu habis.'], PET_LEFT: ['(pergi dengan penuh wibawa)', '(mengambil koinnya lagi)'],
    })),
    s('The café. Keys 1 to 6 pick up a dish, A S D F serve the four tables, Backspace empties the tray.', 'The café. Keys 1 to 6 pick up a dish, A S D F serve the four tables, Backspace empties the tray.', 'Kafe. Tombol 1 sampai 6 mengambil makanan, A S D F menyajikan ke empat meja, Backspace mengosongkan nampan.'),
    s('Your tray. Tap to empty it.', 'Your tray. Tap to empty it.', 'Nampanmu. Ketuk untuk mengosongkan.'), s('Tray', 'Tray', 'Nampan'),
    t('Served ${served} of ${TOTAL}', 'Served ${served} of ${TOTAL}', 'Tersaji ${served} dari ${TOTAL}'), s(' and ', ' and ', ' sama '),
    s('Two at a time. You only have one head.', 'The tray only holds two.', 'Nampannya cuma muat dua.'), s('Pick up a dish first.', 'Pick up a dish first.', 'Ambil makanannya dulu.'), s('The café is open.', 'The café is open.', 'Kafe sudah buka.'),
  ],

  'shelf-memory': [
    s('Customers sometimes change their mind.', 'Customers sometimes change their mind halfway.', 'Pelanggan kadang berubah pikiran di tengah jalan.'), s('“Say it again?” helps, but costs a little.', '“Say it again?” helps, but costs a little.', '“Bisa diulang?” membantu, tapi nilainya turun sedikit.'),
    bank('ITEMS = {', '};', `ITEMS = ${JSON.stringify({ milk: ['milk', 'Milk'], bread: ['bread', 'Bread'], banana: ['bananas', 'Bananas'], ramen: ['ramen', 'Ramen'], soda: ['a soda', 'Soda'], chips: ['chips', 'Chips'], soap: ['soap', 'Soap'], car: ['a toy car', 'Toy car'] })};`,
      `ITEMS = ${JSON.stringify({ milk: ['susu', 'Susu'], bread: ['roti', 'Roti'], banana: ['pisang', 'Pisang'], ramen: ['ramen', 'Ramen'], soda: ['soda', 'Soda'], chips: ['keripik', 'Keripik'], soap: ['sabun', 'Sabun'], car: ['mobil mainan', 'Mobil mainan'] })};`),
    s(' and $1', ' and $1', ' sama $1'),
    bank("const WAIT = ['(they", ';\n', words({
      WAIT: ['(they’re looking at you)', 'You got all that, right?', '(hums along to the fridge)', 'No rush. The bus is in two minutes.'], HAPPY: ['That’s everything, thank you!', 'Exactly right.', 'Keep the receipt.', 'You remembered!'],
      WRONG: ['That’s not it.', 'I didn’t say that one.', 'Close, but no.'], LEFT: ['I’ll try the shop next door.', 'Never mind, I’ll come back.'], AGAIN: ['Sure, one more time:', 'Of course. It was'],
    }), words({
      WAIT: ['(dia menatapmu)', 'Tadi dengar semua, kan?', '(bersenandung bareng kulkas)', 'Santai aja. Busnya dua menit lagi.'], HAPPY: ['Lengkap, makasih ya!', 'Pas semua.', 'Struknya nggak usah.', 'Wah, kamu ingat!'],
      WRONG: ['Bukan yang itu.', 'Aku nggak bilang itu tadi.', 'Hampir, tapi bukan.'], LEFT: ['Aku coba toko sebelah aja.', 'Nggak jadi deh, nanti balik lagi.'], AGAIN: ['Oke, sekali lagi ya:', 'Boleh. Tadi itu'],
    })),
    s('The corner shop counter.', 'The corner store counter.', 'Kasir minimarket.'), s('Say it again?', 'Say it again?', 'Bisa diulang?'), s('Patience', 'Patience', 'Kesabaran'),
    s(', please.', ', please.', ', ya.'), s('Let them finish.', 'Let them finish.', 'Tunggu dia selesai bicara.'), s('Already on the counter.', 'Already on the counter.', 'Itu sudah di kasir.'),
    code('`wait. Not ${ITEMS[out][0]}.', '`wait, not ${ITEMS[out][0]}.', '`eh, ${ITEMS[out][0]} nggak jadi.'), code('m => m.toUpperCase())} instead.`', 'm => m.toUpperCase())} instead.`', 'm => m.toUpperCase())} aja.`'),
  ],

  'quality-control': [
    s('You get one guess per batch.', 'You get one tap per batch, so look first.', 'Tiap kloter cuma boleh ketuk sekali, jadi lihat dulu.'), s('Faster catches score more.', 'Spot it sooner to score more.', 'Makin cepat ketemu, makin tinggi nilainya.'),
    bank('const GOODS = {', '};', `const GOODS = ${JSON.stringify({ car: 'toy cars', soda: 'soda cans', chips: 'chips', soap: 'soap', milk: 'milk', ramen: 'ramen cups' })};`, `const GOODS = ${JSON.stringify({ car: 'mobil mainan', soda: 'kaleng soda', chips: 'keripik', soap: 'sabun', milk: 'susu', ramen: 'ramen cup' })};`),
    bank('const FAULTS = {', '};', `const FAULTS = ${JSON.stringify({ recolor: 'the wrong color', upside: 'upside down', bite: 'missing a piece', nick: 'chipped', dark: 'too dark', pale: 'too pale', crack: 'cracked', small: 'too small' })};`, `const FAULTS = ${JSON.stringify({ recolor: 'salah warna', upside: 'terbalik', bite: 'hilang sepotong', nick: 'gompal', dark: 'terlalu gelap', pale: 'terlalu pucat', crack: 'retak', small: 'kekecilan' })};`),
    s('Good eye.', 'Good eye.', 'Jeli banget.'), s('Caught it.', 'Caught it.', 'Ketemu.'), s('Nothing gets past you.', 'Nothing gets past you.', 'Nggak ada yang lolos.'), s('The line thanks you.', 'The foreman nods.', 'Mandornya mengangguk.'),
    s('The factory line. Number keys pick a product, counted from the far belt, left to right.', 'The factory line. Number keys pick a product, counted from the far belt, left to right.', 'Jalur pabrik. Tombol angka memilih produk, dihitung dari ban yang jauh, kiri ke kanan.'), s('Time left', 'Time left', 'Sisa waktu'),
    t('Batch ${r + 1} of ${TOTAL}: ${GOODS[kind]}', 'Batch ${r + 1} of ${TOTAL}: ${GOODS[kind]}', 'Kloter ${r + 1} dari ${TOTAL}: ${GOODS[kind]}'), s('Find the faulty one.', 'Find the faulty one.', 'Cari yang cacat.'),
    t('${any(GOOD)} It was ${FAULTS[fault]}.', '${any(GOOD)} It was ${FAULTS[fault]}.', '${any(GOOD)} Yang itu ${FAULTS[fault]}.'), t('Too slow. One was ${FAULTS[fault]}.', 'Too slow. One was ${FAULTS[fault]}.', 'Kelamaan. Ada yang ${FAULTS[fault]}.'),
    t('That one was fine. The bad one was ${FAULTS[fault]}.', 'That one was fine. The bad one was ${FAULTS[fault]}.', 'Yang itu bagus. Yang cacat ${FAULTS[fault]}.'), s('Quick catch!', 'Quick catch!', 'Cepat banget!'),
  ],

  'returns-rail': [
    s('Three rails per shift: colour, length, colour.', 'Three rails per shift: by color, by length, then color again.', 'Tiga rak per shift: warna, panjang, lalu warna lagi.'), s('Fewer swaps and a faster finish score more.', 'Fewer swaps and a faster finish score more.', 'Makin sedikit tukar dan makin cepat, makin tinggi nilainya.'),
    s('Sort by colour, in the order on the card.', 'Sort by color, in the order on the card.', 'Urutkan warnanya sesuai kartu.'), s('Shortest on the left, longest on the right.', 'Shortest on the left, longest on the right.', 'Paling pendek di kiri, paling panjang di kanan.'),
    s('Tidy. Odile would weep.', 'Not one hanger out of place.', 'Nggak ada satu hanger pun yang salah.'), s('A rail to be proud of.', 'That’s a rail to be proud of.', 'Rak yang bikin bangga.'), s('That is a boutique now.', 'Now it looks like a boutique.', 'Nah, baru kelihatan kayak butik.'),
    s('Closing time. It will have to do.', 'Closing time. It’ll have to do.', 'Udah mau tutup. Segini dulu.'), s('The customers saw that rail.', 'A customer saw that rail and left.', 'Ada pelanggan lihat raknya, terus pergi.'),
    s('The returns rail. Number keys pick a garment, counted from the left.', 'The returns rail. Number keys pick a garment, counted from the left.', 'Rak barang retur. Tombol angka memilih baju, dihitung dari kiri.'), s('Time left', 'Time left', 'Sisa waktu'),
    t('Rail ${r + 1} of ${PLAN.length}', 'Rail ${r + 1} of ${PLAN.length}', 'Rak ${r + 1} dari ${PLAN.length}'), s('Sorted!', 'Sorted!', 'Rapi!'),
  ],

  'flyer-run': [
    s('Arrow keys, the buttons, or tap the side you want to step to.', 'Use the arrow keys, the buttons, or tap the side you want to go.', 'Pakai tombol panah, tombol di layar, atau ketuk arah tujuanmu.'), s('The pavements are safe. A bump sends you back to the start.', 'The sidewalks are safe. A bump sends you back to the start.', 'Trotoar aman. Kalau tertabrak, kamu balik ke awal.'),
    s('The street from above. Arrow keys move you one step.', 'The street from above. Arrow keys move you one step.', 'Jalan dilihat dari atas. Tombol panah memindahkanmu satu langkah.'),
    s('Left', 'Left', 'Kiri'), s('Up', 'Up', 'Atas'), s('Down', 'Down', 'Bawah'), s('Right', 'Right', 'Kanan'), s('Time left', 'Time left', 'Sisa waktu'),
    t('Flyers ${got} of 3', 'Flyers ${got} of 3', 'Brosur ${got} dari 3'), s('Put a flyer on every board.', 'Put a flyer on every board.', 'Tempel brosur di tiap papan.'), s('All up. Now get to the door!', 'All up. Now get to the door!', 'Sudah semua. Sekarang ke pintu!'),
    s('Bumped! Back to the start.', 'Bumped! Back to the start.', 'Tertabrak! Balik ke awal.'), s('Three bumps. Shift over.', 'Three bumps. Shift over.', 'Tiga kali tertabrak. Shift selesai.'), s('Flyer up!', 'Flyer up!', 'Tertempel!'), s('All three up!', 'All three up!', 'Tiga-tiganya tertempel!'),
  ],

  'style-showdown': [
    s('Every piece counts as two styles. Both on theme is best.', 'Every piece counts as two styles. Aim for both.', 'Tiap baju punya dua gaya. Usahakan dua-duanya cocok.'), s('A piece the judges saw in your last look scores less.', 'Repeat a piece from your last look and it scores less.', 'Baju dari look sebelumnya nilainya turun kalau dipakai lagi.'),
    s('Top', 'Top', 'Atasan'), s('Bottom', 'Bottom', 'Bawahan'), s('Shoes', 'Shoes', 'Sepatu'), s('Layer', 'Layer', 'Luaran'),
    s('Hoodie', 'Hoodie', 'Hoodie'), s('Team jersey', 'Team jersey', 'Jersey tim'), s('Silk blouse', 'Silk blouse', 'Blus sutra'), s('Fair isle jumper', 'Fair Isle sweater', 'Sweter motif'), s('Polo shirt', 'Polo shirt', 'Kaus polo'), s('Sparkle corset', 'Sparkle corset', 'Korset kilau'), s('Heart tee', 'Heart tee', 'Kaus hati'),
    s('Joggers', 'Joggers', 'Celana jogger'), s('Cargo trousers', 'Cargo pants', 'Celana kargo'), s('Pencil skirt', 'Pencil skirt', 'Rok span'), s('Plaid skirt', 'Plaid skirt', 'Rok kotak'), s('Gym shorts', 'Gym shorts', 'Celana gym'), s('Tiered skirt', 'Tiered skirt', 'Rok susun'),
    s('Trainers', 'Sneakers', 'Sneakers'), s('Heels', 'Heels', 'Hak tinggi'), s('Loafers', 'Loafers', 'Loafers'), s('Mary Janes', 'Mary Janes', 'Mary Jane'), s('Fluffy boots', 'Fluffy boots', 'Bot bulu'), s('Platforms', 'Platforms', 'Sol tebal'),
    s('Blazer', 'Blazer', 'Blazer'), s('Puffer', 'Puffer', 'Jaket puffer'), s('Track jacket', 'Track jacket', 'Jaket olahraga'), s('Faux fur', 'Faux fur', 'Bulu imitasi'), s('Cardigan', 'Cardigan', 'Kardigan'), s('Varsity jacket', 'Varsity jacket', 'Jaket varsity'), s('Biker jacket', 'Biker jacket', 'Jaket biker'),
    code("w.tags.join(' · ')", `w.tags.map(x => (${JSON.stringify(STYLE_EN)})[x] || x).join(' · ')`, `w.tags.map(x => (${JSON.stringify(STYLE_ID)})[x] || x).join(' · ')`),
    code('text: theme[0]', `text: (${JSON.stringify(STYLE_EN)})[theme[0]] || theme[0]`, `text: (${JSON.stringify(STYLE_ID)})[theme[0]] || theme[0]`),
    code('text: theme[1]', `text: (${JSON.stringify(STYLE_EN)})[theme[1]] || theme[1]`, `text: (${JSON.stringify(STYLE_ID)})[theme[1]] || theme[1]`),
    s(' · seen', ' · seen', ' · sudah'), s('Theme: ', 'Theme: ', 'Tema: '), s('Walk the runway', 'Walk the runway', 'Jalan di runway'),
    s('Perfectly on theme!', 'Perfectly on theme!', 'Pas banget temanya!'), s('The judges approve.', 'The judges approve.', 'Juri setuju.'), s('A mixed look.', 'Halfway on theme.', 'Setengah cocok.'), s('Off theme.', 'Off theme.', 'Melenceng dari tema.'),
    s('You on the runway in the outfit you picked.', 'You on the runway in the outfit you picked.', 'Kamu di runway dengan outfit pilihanmu.'), s('Time left', 'Time left', 'Sisa waktu'),
    t('Look ${r + 1} of ${LOOKS}', 'Look ${r + 1} of ${LOOKS}', 'Look ${r + 1} dari ${LOOKS}'),
  ],
};

/** A list of texts, as code. */
function q2(texts: string[]): string {
  return JSON.stringify(texts);
}
/** Several word lists in one declaration, as the package writes them (the line break ends the piece that is replaced). */
function words(banks: Record<string, string[]>): string {
  return `const ${Object.entries(banks).map(([name, list]) => `${name} = ${JSON.stringify(list)}`).join(', ')};\n`;
}

/** Swaps one text; null when the package doesn't have it exactly once. */
export function applySwap(source: string, swap: Swap, language: LanguageId): string | null {
  const start = source.indexOf(swap.from);
  if (start < 0 || source.indexOf(swap.from, start + 1) >= 0) return null;
  let end = start + swap.from.length;
  if (swap.to !== undefined) {
    const stop = source.indexOf(swap.to, end);
    if (stop < 0) return null;
    end = stop + swap.to.length;
  }
  return source.slice(0, start) + swap[language] + source.slice(end);
}

/** A package file with its words in the player's language. Swaps that don't fit are skipped. */
export function packageSource(file: string, source: string, language: LanguageId = LANGUAGE): string {
  return (PACKAGE_TEXT[file] ?? []).reduce((text, swap) => applySwap(text, swap, language) ?? text, source);
}
