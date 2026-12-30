// ─────────────────────────────────────────────────────────────
// VOICES (v0.9, ADR-090): how each personality writes in the Inbox and
// on "Right now". SIGNATURE adds lines only one person would send; they
// join the personality's lines (their share grows with how many there are).
//
//   collabYes, booked, unsure   a collab: yes; no time; doesn't know you yet
//   noisy       your Heat or your comments put them off (collabs and hangouts)
//   hangoutNo, invite, missed   hangouts ({spot} is the place)
//   spark, officialYes, officialNo   romance
//   unfollow    your reputation fell and they go
//   glad, hurt  their answer to a kind or an unkind reply
//   met, friend, close   "Right now", by how well you know each other
//
// A key left out falls back to the shared lines (data/inboxLines.ts,
// data/socialLines.ts). PLACEHOLDER text; the team rewrites it. SAFE TO EDIT.
// ─────────────────────────────────────────────────────────────

import { tx } from '../text/language';
import type { PersonalityId } from './personalities';

export type VoiceKey = 'collabYes' | 'booked' | 'unsure' | 'noisy' | 'hangoutNo' | 'invite' | 'missed' | 'spark' | 'officialYes' | 'officialNo' | 'unfollow' | 'glad' | 'hurt' | 'met' | 'friend' | 'close';
export type Voice = Partial<Record<VoiceKey, string[]>>;

/**
 * People who never borrow their personality's lines. Brian is in the Hype group for
 * how he reacts, but he always sounds like himself: kind, practical, aku / kamu.
 */
const BRIAN: Required<Voice> = {
  collabYes: [tx('yes!! i\'d love to. when?', 'mau!! kapan?')],
  booked: [tx('i can\'t this week, i\'m working at the bakery every day. next week?', 'minggu ini enggak bisa, aku kerja terus di toko roti. minggu depan gimana?')],
  unsure: [tx('me? on camera? can we hang out a bit more first', 'aku? di depan kamera? kita main dulu aja ya')],
  noisy: [tx('there\'s a lot of angry people in your comments rn. maybe when it\'s calmer?', 'komentarmu lagi banyak yang marah-marah. nanti ya kalau sudah tenang?')],
  hangoutNo: [tx('can\'t today, sorry! another day?', 'hari ini enggak bisa, maaf ya! lain hari?')],
  invite: [tx('want to go to {spot} tomorrow?', 'besok mau ke {spot} enggak?'), tx('i\'m off tomorrow! {spot}?', 'besok aku libur! ke {spot} yuk?')],
  missed: [tx('hey i waited for you at {spot}. everything ok?', 'tadi aku tunggu di {spot}. kamu enggak apa-apa?')],
  spark: [tx('today was really nice :)', 'hari ini senang banget :)')],
  officialYes: [tx('yes!! i\'m so happy', 'mau!! aku senang banget')],
  officialNo: [tx('i like how we are now. can we stay like this for a bit?', 'aku nyaman kita kayak sekarang. begini dulu ya?')],
  unfollow: [tx('i unfollowed for a bit, sorry. can we talk soon?', 'aku unfollow dulu ya, maaf. nanti ngobrol, yuk?')],
  glad: [tx('aw thank you 🥹', 'aduh, makasih ya 🥹'), tx('you just made my day', 'jadi senang bacanya')],
  hurt: [tx('oh. okay', 'oh. ya sudah')],
  met: [tx('loved your last post!', 'post terakhirmu bagus!')],
  friend: [tx('come by the bakery later? i saved you some bread', 'nanti mampir ke toko roti ya? aku simpan roti buat kamu')],
  close: [tx('miss you! call me later?', 'kangen! nanti telepon ya?')],
};
export const OWN_VOICE: Partial<Record<string, Voice>> = { brian: BRIAN, beth: BRIAN };

export const VOICES: Record<PersonalityId, Required<Voice>> = {
  Hype: {
    collabYes: [tx('YES!! when??', 'MAU!! kapan??'), tx('omg yes i\'m in!!', 'ikut dong!! mau banget')],
    booked: [tx('noo i\'m full this week 😭 next week??', 'yahh minggu ini aku penuh 😭 minggu depan ya??')],
    unsure: [tx('hii! we don\'t really know each other yet, let\'s hang out first!!', 'haii! kita kan belum terlalu kenal, main dulu yuk!!')],
    noisy: [tx('i want to!! but your comments are a lot right now, later?', 'mau!! tapi banyak yang lagi marah di komentarmu, nanti ya?'), tx('people are so mad at you rn 😭 let\'s wait a bit', 'orang-orang lagi marah sama kamu 😭 tunggu dulu ya')],
    hangoutNo: [tx('nooo i can\'t today!! sorry!!', 'yahh hari ini aku nggak bisa!! maaf!!'), tx('not today 😭 ask me again soon!!', 'jangan hari ini 😭 nanti ajak lagi ya!!')],
    invite: [tx('{spot} tomorrow??', 'besok ke {spot} yuk??'), tx('are you free tomorrow!! let\'s go to {spot}', 'besok kosong nggak!! ke {spot} yuk')],
    missed: [tx('i waited at {spot}!! where were you 😭', 'aku nungguin di {spot}!! kamu di mana 😭')],
    spark: [tx('today was SO fun!! can we do it again?', 'hari ini seru BANGET!! kapan-kapan lagi ya?')],
    officialYes: [tx('YES YES YES 😭', 'MAU MAU MAU 😭')],
    officialNo: [tx('oh!! i really like you but can we wait a little?', 'oh!! aku suka kamu, tapi boleh tunggu dulu nggak?')],
    unfollow: [tx('i\'m unfollowing for a bit, sorry!! still rooting for you', 'aku unfollow dulu ya, maaf!! tetep dukung kamu kok')],
    glad: [tx('you\'re the BEST', 'kamu BAIK banget'), tx('aaa thank you!!', 'aaa makasih!!')],
    hurt: [tx('oh. ok', 'oh. oke'), tx('ouch 😭', 'jahat 😭')],
    met: [tx('hi!! i just followed you!', 'haii!! aku baru follow kamu!'), tx('your last post was so good!!', 'post terakhirmu bagus banget!!')],
    friend: [tx('are you busy this week? let\'s do something!!', 'minggu ini sibuk nggak? main yuk!!'), tx('i keep telling people to follow you!!', 'aku nyuruh temen-temenku follow kamu!!')],
    close: [tx('love you!! call me later', 'sayang kamu!! nanti telepon ya'), tx('you\'re my favorite person fr', 'kamu favoritku, serius')],
  },
  Proud: {
    collabYes: [tx('Sure, I\'d be happy to. When?', 'Boleh, aku mau. Kapan?'), tx('Yes. Send me the details.', 'Oke. Kirim detailnya ya.')],
    booked: [tx('I\'m fully booked this week. Maybe next week.', 'Minggu ini jadwalku penuh. Mungkin minggu depan.')],
    unsure: [tx('I don\'t think we know each other well enough yet.', 'Kayaknya kita belum cukup kenal.')],
    noisy: [tx('Not while your comments look like that. Sorry.', 'Jangan dulu, komentarmu lagi parah. Maaf ya.'), tx('Things are a bit messy for you right now. Ask me later.', 'Kamu lagi banyak masalah. Ajak aku lagi nanti.')],
    hangoutNo: [tx('Not today, I have a fitting.', 'Nggak bisa hari ini, aku ada fitting.'), tx('I\'m busy today. Another time.', 'Hari ini aku sibuk. Lain kali ya.')],
    invite: [tx('I\'m going to {spot} tomorrow. Join me?', 'Besok aku ke {spot}. Mau ikut?'), tx('Are you free tomorrow? {spot}?', 'Besok kosong? Ke {spot} yuk.')],
    missed: [tx('I waited for you at {spot}. Please tell me next time.', 'Aku nunggu kamu di {spot}. Lain kali kabari ya.')],
    spark: [tx('I had a really nice time today.', 'Hari ini aku senang banget.')],
    officialYes: [tx('Yes. Of course.', 'Mau. Pasti.')],
    officialNo: [tx('I\'m not ready yet. Ask me again later.', 'Aku belum siap. Tanya lagi nanti, ya.')],
    unfollow: [tx('I\'m unfollowing for now. I don\'t like your recent posts.', 'Aku unfollow dulu. Aku kurang suka post-mu belakangan ini.')],
    glad: [tx('Thank you.', 'Makasih.'), tx('That\'s nice of you.', 'Baik banget kamu.')],
    hurt: [tx('That was rude.', 'Kamu nggak sopan.'), tx('Okay, wow.', 'Oke, wow.')],
    met: [tx('I\'ve seen a few of your posts. Not bad.', 'Aku pernah lihat beberapa post-mu. Lumayan.'), tx('Your posts are getting better.', 'Post-mu makin bagus.')],
    friend: [tx('I told my friends about you.', 'Aku cerita soal kamu ke teman-temanku.'), tx('You looked great in your last post.', 'Kamu keren banget di post terakhir.')],
    close: [tx('I\'m glad we\'re friends.', 'Aku senang kita berteman.'), tx('If anyone bothers you, tell me.', 'Kalau ada yang ganggu kamu, bilang ke aku ya.')],
  },
  Chaotic: {
    collabYes: [tx('yesss let\'s do it', 'gas, yuk'), tx('i\'m in!! i already have an idea', 'ikut!! gue udah ada ide')],
    booked: [tx('can\'t this week, too much going on 😭', 'minggu ini nggak bisa, lagi banyak acara 😭')],
    unsure: [tx('wait who is this lol', 'bentar, ini siapa ya wkwk')],
    noisy: [tx('your comments are kinda scary rn, later?', 'komentar lo lagi serem, nanti aja ya?'), tx('people are SO mad at you rn. let\'s wait', 'orang-orang lagi marah BANGET sama lo. tunggu dulu deh')],
    hangoutNo: [tx('can\'t today sorryyy', 'nggak bisa hari iniii, maaf'), tx('i\'m still in bed, not today lol', 'gue masih di kasur, jangan hari ini ya wkwk')],
    invite: [tx('{spot} tomorrow?? come onnn', 'besok {spot}?? ayooo'), tx('i\'m bored. {spot} tomorrow?', 'gabut nih. besok ke {spot} yuk?')],
    missed: [tx('um hello i was at {spot}, where were you', 'woy gue di {spot}, lo di mana')],
    spark: [tx('today was so fun!! again??', 'hari ini seru banget!! lagi yuk??')],
    officialYes: [tx('YES omg', 'MAU, sumpah')],
    officialNo: [tx('i like you but not yet ok? soon', 'gue suka sama lo tapi jangan sekarang ya? nanti')],
    unfollow: [tx('i unfollowed you for now, your page is a lot lately. sorry', 'gue unfollow dulu ya, akun lo lagi banyak drama. maaf')],
    glad: [tx('stoppp you\'re so nice 😭', 'baik banget sih lo 😭'), tx('haha ok thanks', 'wkwk oke makasih')],
    hurt: [tx('wow ok', 'wow oke'), tx('rude lol', 'jahat lo wkwk')],
    met: [tx('omg hi! i follow you', 'eh hai! gue follow lo'), tx('your posts are so funny', 'post lo lucu banget')],
    friend: [tx('are you busy? i\'m bored', 'lo sibuk nggak? gue gabut'), tx('send me something funny pls', 'kirim yang lucu-lucu dong')],
    close: [tx('you\'re my best friend, you know that right', 'lo sahabat gue, tau kan'), tx('i miss you, when are we hanging out', 'kangen, kapan main lagi')],
  },
  Gentle: {
    collabYes: [tx('i\'d love that! when are you free?', 'aku mau banget! kamu kosongnya kapan?'), tx('yes please! thank you for asking me', 'mau! makasih ya udah ngajak aku')],
    booked: [tx('i\'m so sorry, i\'m busy this week. next week?', 'maaf ya, minggu ini aku ada acara. minggu depan?')],
    unsure: [tx('can we get to know each other first?', 'boleh kenalan dulu nggak?')],
    noisy: [tx('are you ok? your comments look rough. maybe later', 'kamu nggak apa-apa? komentarmu pada jahat. nanti aja ya'), tx('your comments are a bit much for me right now, sorry', 'aku agak takut baca komentarmu, maaf ya')],
    hangoutNo: [tx('i\'m staying home today, but thank you for asking!', 'hari ini aku di rumah aja, makasih ya udah ngajak!'), tx('not today, sorry! another day?', 'nggak bisa hari ini, maaf ya! lain hari?')],
    invite: [tx('would you like to go to {spot} tomorrow? no pressure', 'besok mau ke {spot} nggak? santai aja kok'), tx('i think you\'d like {spot}. want to go tomorrow?', 'kayaknya kamu bakal suka {spot}. besok ke sana yuk?')],
    missed: [tx('i waited at {spot} for a while. i hope you\'re okay', 'tadi aku nunggu di {spot}. semoga kamu nggak apa-apa')],
    spark: [tx('i didn\'t want today to end', 'aku nggak mau hari ini cepet selesai')],
    officialYes: [tx('yes 🥹 i wanted to ask you too', 'mau 🥹 sebenernya aku juga mau nanya')],
    officialNo: [tx('i care about you a lot. can we go a little slower?', 'aku sayang sama kamu. pelan-pelan dulu boleh?')],
    unfollow: [tx('i\'m taking a break from your page for now. take care ok?', 'aku rehat dulu dari akunmu. jaga diri ya')],
    glad: [tx('that\'s so kind, thank you', 'baik banget, makasih ya'), tx('aw, that made me smile', 'aku jadi senyum bacanya')],
    hurt: [tx('oh. alright', 'oh. ya udah'), tx('ok, i\'ll give you some space', 'oke, aku nggak ganggu dulu ya')],
    met: [tx('i saw your post this morning, it was lovely', 'tadi pagi aku lihat post-mu, bagus banget'), tx('you seem really nice', 'kamu kelihatannya baik')],
    friend: [tx('hope you\'re having a good week 🌼', 'semangat ya minggu ini 🌼'), tx('how have you been?', 'kamu apa kabar?')],
    close: [tx('i\'m really glad i met you', 'aku seneng banget bisa kenal kamu'), tx('you can always talk to me, ok?', 'cerita aja ke aku kapan pun, ya?')],
  },
  Blunt: {
    collabYes: [tx('Sure. When?', 'Boleh. Kapan?'), tx('Ok. Send me the idea first.', 'Oke. Kirim idenya dulu.')],
    booked: [tx('No time this week.', 'Minggu ini nggak ada waktu.')],
    unsure: [tx('I don\'t really know you.', 'Gue nggak terlalu kenal lo.')],
    noisy: [tx('Your comments are a mess. Fix that first.', 'Komentar lo berantakan. Beresin dulu.'), tx('Not now. Too many people are mad at you.', 'Jangan sekarang. Lagi banyak yang marah sama lo.')],
    hangoutNo: [tx('No. I\'m tired.', 'Nggak dulu. Gue capek.'), tx('Not today.', 'Nggak hari ini.')],
    invite: [tx('{spot} tomorrow?', 'Besok ke {spot}?'), tx('I\'m going to {spot} tomorrow. Come if you want.', 'Besok gue ke {spot}. Ikut aja kalau mau.')],
    missed: [tx('You didn\'t come to {spot}. Next time just tell me.', 'Lo nggak dateng ke {spot}. Lain kali bilang aja.')],
    spark: [tx('Today was fun. I mean it.', 'Hari ini seru. Serius.')],
    officialYes: [tx('Yes. Finally.', 'Mau. Akhirnya.')],
    officialNo: [tx('Not yet. Maybe later.', 'Belum. Mungkin nanti.')],
    unfollow: [tx('I\'m unfollowing. Your posts got worse.', 'Gue unfollow. Post lo makin nggak bagus.')],
    glad: [tx('Good.', 'Bagus.'), tx('Ok, thanks.', 'Oke, makasih.')],
    hurt: [tx('Ok. Got it.', 'Oke. Paham.'), tx('That was mean.', 'Jahat juga lo.')],
    met: [tx('Your last post was good.', 'Post terakhir lo bagus.'), tx('I like your posts. They\'re honest.', 'Gue suka post lo. Jujur.')],
    friend: [tx('You\'re a good friend.', 'Lo temen yang baik.'), tx('I liked your older posts more, honestly.', 'Jujur, gue lebih suka post lo yang dulu.')],
    close: [tx('If you need help, ask me.', 'Kalau butuh bantuan, bilang aja.'), tx('I trust you, you know.', 'Gue percaya kok sama lo.')],
  },
  Cocky: {
    collabYes: [tx('yeah let\'s do it. gonna get so many views', 'gas. pasti rame'), tx('sure, i\'m in. when', 'boleh, gue ikut. kapan')],
    booked: [tx('super booked this week. next week maybe', 'minggu ini gue penuh banget. minggu depan deh')],
    unsure: [tx('do we know each other?', 'kita kenal ya?')],
    noisy: [tx('not with those comments lol. later', 'jangan dulu, komentar lo lagi parah wkwk. nanti'), tx('lot of drama over there. i\'ll pass for now', 'lagi banyak drama di situ. gue skip dulu')],
    hangoutNo: [tx('can\'t today, busy', 'hari ini nggak bisa, sibuk'), tx('nah not today. ask me again tho', 'nggak dulu hari ini. ajak lagi aja nanti')],
    invite: [tx('{spot} tomorrow, you coming?', 'besok {spot}, ikut nggak?'), tx('let\'s go to {spot} tomorrow, i\'m free', 'besok ke {spot} yuk, gue kosong')],
    missed: [tx('you really left me waiting at {spot}? ok', 'lo beneran nggak dateng ke {spot}? oke')],
    spark: [tx('so that was kind of a date right', 'tadi itu kayak nge-date ya')],
    officialYes: [tx('obviously yes', 'ya jelas mau')],
    officialNo: [tx('not yet. don\'t give up on me tho', 'belum. tapi jangan nyerah ya')],
    unfollow: [tx('unfollowed. not feeling your posts lately', 'gue unfollow. akun lo lagi nggak asik')],
    glad: [tx('i know haha. thanks', 'tau kok wkwk. makasih'), tx('you\'re cool too', 'lo juga keren')],
    hurt: [tx('cute. bye', 'lucu. dah'), tx('jealous?', 'iri ya?')],
    met: [tx('oh hey, i\'ve seen you around', 'eh hai, gue pernah liat akun lo'), tx('saw your numbers, not bad', 'gue liat angka lo, lumayan')],
    friend: [tx('you\'re actually pretty good at this', 'lo jago juga ternyata'), tx('we should do something together soon', 'kapan-kapan bikin sesuatu bareng yuk')],
    close: [tx('ok fine you\'re my favorite', 'oke deh, lo favorit gue'), tx('need anything? just text me', 'butuh apa-apa? chat gue aja')],
  },
  Shy: {
    collabYes: [tx('oh! me? ok yes', 'oh! aku? oke, mau'), tx('yes please. can i hold the camera though', 'mau. tapi boleh aku aja yang pegang kameranya?')],
    booked: [tx('sorry, i\'m already busy this week...', 'maaf, minggu ini aku udah ada acara...')],
    unsure: [tx('sorry, i don\'t really know you yet. i like your posts though', 'maaf, aku belum terlalu kenal kamu. tapi aku suka post-mu')],
    noisy: [tx('your comments are a bit scary rn, sorry', 'komentarmu lagi agak serem, maaf ya'), tx('maybe when it\'s quieter? sorry', 'nanti kalau udah sepi ya? maaf')],
    hangoutNo: [tx('i\'m too tired to go out today, sorry...', 'hari ini aku capek banget, maaf...'), tx('i can\'t today. sorry', 'hari ini aku nggak bisa. maaf')],
    invite: [tx('um do you want to go to {spot} tomorrow? it\'s ok if not', 'um besok mau ke {spot} nggak? kalau nggak juga nggak apa-apa'), tx('are you free tomorrow? maybe {spot}?', 'besok kosong nggak? ke {spot} mungkin?')],
    missed: [tx('i was at {spot}. it\'s ok if you were busy', 'tadi aku di {spot}. nggak apa-apa kalau kamu sibuk')],
    spark: [tx('i really liked today', 'aku suka banget hari ini')],
    officialYes: [tx('yes. sorry i\'m so nervous. yes', 'mau. maaf aku deg-degan. mau')],
    officialNo: [tx('i want to but i\'m scared. can we wait a bit?', 'aku mau tapi takut. tunggu dulu boleh?')],
    unfollow: [tx('i unfollowed for a while. please don\'t be mad', 'aku unfollow dulu sebentar. jangan marah ya')],
    glad: [tx('oh. thank you 🥹', 'oh. makasih 🥹'), tx('you\'re really nice', 'kamu baik banget')],
    hurt: [tx('oh. ok. sorry', 'oh. oke. maaf'), tx('sorry for bothering you', 'maaf udah ganggu')],
    met: [tx('...hi', '...hai'), tx('i really like your posts', 'aku suka banget post-mu')],
    friend: [tx('do you want to hang out sometime?', 'kapan-kapan mau main nggak?'), tx('hi. just checking in. are you ok?', 'hai. cuma mau nanya. kamu nggak apa-apa?')],
    close: [tx('i feel better when i talk to you', 'aku lebih tenang kalau ngobrol sama kamu'), tx('thank you for being my friend', 'makasih udah jadi temenku')],
  },
  Steady: {
    collabYes: [tx('Sure! Just tell me when.', 'Boleh! Bilang aja kapan.'), tx('I\'m in. Need me to bring anything?', 'Aku ikut. Perlu bawa apa?')],
    booked: [tx('I promised someone else this week, sorry. Next week?', 'Minggu ini aku udah janji sama yang lain, maaf. Minggu depan?')],
    unsure: [tx('Let\'s get to know each other first. No rush.', 'Kenalan dulu aja ya. Santai.')],
    noisy: [tx('Let things calm down first, then we\'ll do it.', 'Tunggu tenang dulu, habis itu kita bikin.'), tx('Your comments look rough. Let\'s wait a bit.', 'Komentarmu lagi panas. Tunggu dulu ya.')],
    hangoutNo: [tx('Can\'t today, I have a family thing. Another day?', 'Hari ini nggak bisa, ada acara keluarga. Lain hari ya?'), tx('Not today, sorry. But ask me again!', 'Nggak hari ini, maaf. Tapi ajak aku lagi ya!')],
    invite: [tx('Want to go to {spot} tomorrow?', 'Besok mau ke {spot}?'), tx('I\'m going to {spot} tomorrow if you want to come.', 'Besok aku ke {spot}, ikut aja kalau mau.')],
    missed: [tx('I was at {spot} today. No worries, just call me next time.', 'Tadi aku di {spot}. Nggak apa-apa, lain kali telepon aja.')],
    spark: [tx('Today was good. I like spending time with you.', 'Hari ini seru. Aku suka jalan sama kamu.')],
    officialYes: [tx('Yes. I\'d love that.', 'Mau. Aku mau banget.')],
    officialNo: [tx('I want to be sure first. Can you give me some time?', 'Aku mau yakin dulu. Kasih aku waktu ya?')],
    unfollow: [tx('I\'m unfollowing for now. Hope things get better for you.', 'Aku unfollow dulu ya. Semoga cepat membaik.')],
    glad: [tx('Glad to hear it.', 'Syukur deh.'), tx('Thanks, I appreciate it.', 'Makasih ya, beneran.')],
    hurt: [tx('Ok. Talk later.', 'Oke. Nanti ngobrol lagi.'), tx('That hurt a bit, honestly.', 'Jujur, agak sakit bacanya.')],
    met: [tx('Hey, nice to meet you.', 'Hai, salam kenal ya.'), tx('Good post today.', 'Post hari ini bagus.')],
    friend: [tx('Need help with anything? Just ask.', 'Butuh bantuan? Bilang aja.'), tx('How\'s your week going?', 'Gimana minggu ini?')],
    close: [tx('Call me anytime.', 'Telepon aku kapan aja.'), tx('Really glad we\'re friends.', 'Aku senang kita temenan.')],
  },
};

/** Lines only this person would send. */
export const SIGNATURE: Record<string, Voice> = {
  'harsh-critic': { hangoutNo: [tx('Can\'t today. I have a review to finish.', 'Hari ini nggak bisa. Ada review yang harus gue kelarin.')], invite: [tx('I\'m reviewing {spot} tomorrow. Want to come?', 'Besok gue mau review {spot}. Mau ikut?')], unsure: [tx('I don\'t know you well enough yet. Ask later.', 'Gue belum terlalu kenal lo. Tanya lagi nanti.')], friend: [tx('Found a good place to eat. I\'ll send it to you.', 'Gue nemu tempat makan enak. Nanti gue kirim.')], missed: [tx('You didn\'t show up at {spot}. Not cool.', 'Lo nggak dateng ke {spot}. Nggak asik.')] },
  sasha: { collabYes: [tx('Fine. But I pick my outfit first.', 'Oke. Tapi aku yang pilih outfit duluan.')], hangoutNo: [tx('I can\'t today. I\'m shooting all day.', 'Hari ini nggak bisa. Aku syuting seharian.')], met: [tx('Nice outfit. I have one like it.', 'Outfit-nya bagus. Aku punya yang mirip.')] },
  rio: { invite: [tx('there\'s a new mural at {spot}, wanna see it tomorrow?', 'di {spot} ada mural baru, besok mau liat nggak?')], hangoutNo: [tx('can\'t, i have to finish a mural today', 'nggak bisa, hari ini gue harus kelarin mural')], friend: [tx('i\'m painting this week, come by if you want', 'minggu ini gue ngecat mural, mampir aja kalau mau')] },
  june: { invite: [tx('the flowers near {spot} are so pretty rn. go see them tomorrow?', 'bunga di deket {spot} lagi bagus banget. besok lihat yuk?')], friend: [tx('i picked some flowers for you 🌼', 'aku petikin bunga buat kamu 🌼')] },
  nova: { collabYes: [tx('ok sure. i\'ll tell my chat', 'oke boleh. nanti gue kasih tau chat')], hangoutNo: [tx('can\'t, i\'m live all day', 'nggak bisa, gue live seharian')], friend: [tx('my chat keeps asking about you', 'chat gue nanyain lo terus')] },
  lena: { hangoutNo: [tx('can\'t, it\'s leg day!!', 'nggak bisa, hari ini leg day!!')], invite: [tx('{spot} tomorrow! wanna jog there??', 'besok {spot}! ke sananya jogging yuk??')], close: [tx('you\'re my favorite gym buddy!!', 'kamu temen gym favoritku!!')] },
  raven: { hangoutNo: [tx('i want to stay in tonight, sorry', 'aku lagi pengen di rumah aja, maaf')], invite: [tx('{spot} tomorrow? maybe when it\'s dark and quiet', 'besok ke {spot}? kalau udah gelap dan sepi mungkin')], friend: [tx('want to watch a horror movie sometime?', 'kapan-kapan nonton film horor yuk?')] },
  'rage-streamer': { hangoutNo: [tx('NOT TODAY I\'M LOSING SO BAD', 'JANGAN HARI INI GUE LAGI KALAH TERUS')], invite: [tx('{spot} TOMORROW? i need a break from this game', 'BESOK KE {spot}? gue butuh istirahat dari game ini')], friend: [tx('you\'re one of the few people i don\'t yell at lol', 'lo salah satu yang nggak pernah gue teriakin wkwk')] },
  'joke-thief': { invite: [tx('{spot} tomorrow? i have an idea for a video', 'besok ke {spot}? gue ada ide video nih')], met: [tx('that joke was so good, can i use it', 'lawakan lo bagus, boleh gue pake nggak')] },
  otto: { missed: [tx('i was at {spot} today. i took some photos for you', 'tadi aku di {spot}. aku fotoin buat kamu')], friend: [tx('i got you a postcard! i\'ll give it to you next time', 'aku beliin kamu kartu pos! nanti aku kasih pas ketemu')] },
  felix: { invite: [tx('{spot} tomorrow? There\'s a thrift shop nearby I want to check.', 'Besok ke {spot}? Aku mau ke toko baju bekas di dekat situ.')], close: [tx('You\'re a really good friend, you know.', 'Kamu temen yang baik banget.')] },
  ivy: { hangoutNo: [tx('Can\'t today, I\'m filming at home.', 'Hari ini nggak bisa, gue syuting di rumah.')], friend: [tx('You should come over sometime.', 'Kapan-kapan main ke rumah gue ya.')] },
};
