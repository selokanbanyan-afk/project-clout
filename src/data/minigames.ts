// ─────────────────────────────────────────────────────────────
// MINI-GAMES (Milestone 6, v0.5). Every manual action plays one.
// v0.8 (ADR-071): every action has a game of its own, drawn like the
// rest of the game: the lead's package or ours. The old wireframe
// games (shot, edit, live… duel's old three) are no longer played;
// their ids stay because saves keep mastery by id.
//
// Each game reports a score from 0 to 1, which becomes 0–3 stars
// (config/contentConfig.ts STAR_THRESHOLDS). Difficulty (0–1) rises
// with the creator's tier, practice and the calendar. From day 8 a
// game may have a daily TWIST that changes it and pays more.
// SAFE TO EXPERIMENT: the action → game table and the twist table.
// ─────────────────────────────────────────────────────────────

import { englishOf, tx } from '../text/language';

export type GameId =
  | 'shot' | 'edit' | 'live' | 'duet' | 'brief' | 'unbox' | 'mod'
  | 'change' | 'cafe' | 'belt' | 'pack' | 'route' | 'rail' | 'lights' | 'cards'
  | 'style' | 'clash' | 'hide' | 'recut' | 'duel'
  // v0.8: the mini-game package (public/minigames/, see PACKAGE_GAMES below).
  | 'perfectShot' | 'editBay' | 'goingLive' | 'inSync' | 'pitchPerfect' | 'commentCheck'
  | 'tableService' | 'shelfMemory' | 'qualityControl' | 'returnsRail' | 'flyerRun' | 'styleShowdown'
  // v0.8: our own games in the package's style (public/minigames-ct/).
  | 'quickChange' | 'mysteryBox' | 'tasteTest' | 'gameClip' | 'flatLay' | 'gotcha' | 'lastRep'
  // v0.8: one game each for the jobs, weekly things and one-offs that shared the old wireframe games (ADR-071).
  | 'strikeAPose' | 'artDirector' | 'stackUp' | 'liveWire' | 'towelToss' | 'pushYourLuck' | 'highNote'
  | 'popUpPanic' | 'onTheGrill' | 'exactChange' | 'outrun' | 'damageControl' | 'soundAlike' | 'sneakIn'
  | 'hereKitty' | 'doubleAct' | 'freshCoat' | 'copycat' | 'merchDrop'
  // Dec 22: the brand deal, told in pictures instead of captions (ADR-073).
  | 'storyboard'
  // Dec 26: a middle and a high content type for every niche (ADR-095).
  | 'cutAlong' | 'beadByBead' | 'pieFight' | 'keepItSpinning' | 'iceRun' | 'finalBoss' | 'packItIn' | 'grandTour' | 'keepyUppy' | 'summit';

export const GAMES: Record<GameId, { name: string; how: string }> = {
  shot: { name: tx('Perfect Shot', 'Jepretan Pas'), how: tx('You get one tap. Tap when the subject is inside the frame.', 'Kamu hanya punya satu ketukan. Ketuk saat objeknya masuk bingkai.') },
  edit: { name: tx('Edit Bay', 'Ruang Edit'), how: tx('Fill the timeline to the exact length. Start with a hook, end with a payoff, and leave out the bad clips.', 'Isi timeline sampai panjangnya pas. Mulai dengan hook, akhiri dengan payoff, dan jangan pakai klip yang jelek.') },
  live: { name: tx('Going Live', 'Mulai Live'), how: tx('Four meters keep dropping. Tap to refill them, and give the chat what it asks for.', 'Empat meter terus turun. Ketuk untuk mengisinya, dan turuti permintaan chat.') },
  duet: { name: tx('Duet', 'Duet'), how: tx('Hit each note as it crosses the line.', 'Tekan setiap nada saat melewati garis.') },
  brief: { name: tx('The Brief', 'Brief Klien'), how: tx('You see the brief once. Remember it, then answer from memory.', 'Brief hanya muncul sekali. Ingat isinya, lalu jawab pertanyaannya.') },
  unbox: { name: tx('Slow Reveal', 'Buka Pelan-Pelan'), how: tx('Hold to lift the lid. Let go inside the gold zone.', 'Tahan untuk mengangkat tutupnya. Lepaskan di zona emas.') },
  mod: { name: tx('Comment Duty', 'Jaga Komentar'), how: tx('Like the fans, reply to the haters, and block the bots before time runs out.', 'Beri like untuk fans, balas haters, dan blokir bot sebelum waktu habis.') },
  change: { name: tx('Exact Change', 'Uang Pas'), how: tx('Work out the change, then count it out.', 'Hitung kembaliannya, lalu siapkan uangnya.') },
  cafe: { name: tx('Table Service', 'Antar Pesanan'), how: tx('Take each dish to the table that ordered it.', 'Antarkan setiap makanan ke meja yang memesannya.') },
  belt: { name: tx('Quality Check', 'Cek Kualitas'), how: tx('Grab the faulty items off the belt. Leave the good ones.', 'Ambil barang cacat dari ban berjalan. Biarkan barang yang bagus.') },
  pack: { name: tx('Pack the Crate', 'Isi Peti'), how: tx('Turn and fit every parcel until there are no gaps.', 'Putar dan susun semua paket sampai tidak ada celah.') },
  route: { name: tx('Street Route', 'Rute Jalan'), how: tx('Reach every door before your steps run out. Stay away from the guard.', 'Datangi semua pintu sebelum langkahmu habis. Jauhi penjaganya.') },
  rail: { name: tx('Returns Rail', 'Rak Retur'), how: tx('Sort the rail from light to dark in as few swaps as you can.', 'Urutkan rak dari terang ke gelap dengan penukaran sesedikit mungkin.') },
  lights: { name: tx('Lighting Cue', 'Aba-Aba Lampu'), how: tx('Watch the lights, then repeat them. One more is added each round.', 'Perhatikan lampunya, lalu ulangi urutannya. Setiap ronde bertambah satu.') },
  cards: { name: tx('Push Your Luck', 'Adu Nasib'), how: tx('Guess if the next card is higher or lower. Stop before you guess wrong.', 'Tebak kartu berikutnya lebih tinggi atau lebih rendah. Berhenti sebelum salah tebak.') },
  style: { name: tx('Style Match', 'Cocok Gaya'), how: tx('Dress each model to fit the brief.', 'Dandani setiap model sesuai brief.') },
  clash: { name: tx('Word Clash', 'Adu Jawab'), how: tx('Answer before people make up their minds.', 'Jawab sebelum orang-orang mengambil kesimpulan.') },
  hide: { name: tx('Freeze!', 'Diam!'), how: tx('Move while they look away. Stop when they turn.', 'Bergerak saat mereka tidak melihat. Berhenti saat mereka menoleh.') },
  recut: { name: tx('Re-cut', 'Potong Ulang'), how: tx('Find the song in the clip and cut only that part.', 'Cari lagunya di dalam klip, lalu potong bagian itu saja.') },
  duel: { name: tx('Flaunt Duel', 'Duel Flaunt'), how: tx('A different contest every week. Beat your rival’s score.', 'Setiap minggu lombanya berbeda. Kalahkan skor rivalmu.') },
  // v0.8 package games: we show these instead of the package's own name and instructions (the intro also shows its tips).
  perfectShot: { name: tx('Perfect Shot', 'Jepretan Pas'), how: tx('Wait until the model does the client’s pose in the middle of the frame, then tap.', 'Tunggu sampai model berpose sesuai permintaan klien di tengah bingkai, lalu ketuk.') },
  editBay: { name: tx('Edit Bay', 'Ruang Edit'), how: tx('Your footage plays once. Hold to cut the bad parts, and let go when it’s good again.', 'Rekamanmu diputar sekali. Tahan untuk memotong bagian yang kacau, lalu lepaskan saat sudah bagus lagi.') },
  goingLive: { name: tx('Going Live', 'Mulai Live'), how: tx('Give the chat what it asks for before the comment disappears. One action can answer several people.', 'Turuti permintaan chat sebelum komentarnya hilang. Satu aksi bisa menjawab beberapa orang.') },
  inSync: { name: tx('In Sync', 'Kompak'), how: tx('Copy your collab partner. When a move reaches the ring, press the same move.', 'Ikuti partner collab-mu. Saat gerakannya sampai di lingkaran, tekan gerakan yang sama.') },
  storyboard: { name: tx('Storyboard', 'Storyboard'), how: tx('Tap the pictures in the order the story happens, then watch your ad.', 'Ketuk gambar sesuai urutan cerita, lalu tonton iklanmu.') },
  pitchPerfect: { name: tx('Pitch Perfect', 'Caption Pesanan'), how: tx('Read what the brand wants, then pick the captions that fit it best.', 'Baca keinginan brand, lalu pilih caption yang paling cocok.') },
  commentCheck: { name: tx('Comment Check', 'Cek Komentar'), how: tx('Like the fans. Reply to questions and to every hater. Block the bots.', 'Beri like untuk fans. Balas pertanyaan dan semua haters. Blokir bot.') },
  tableService: { name: tx('Table Service', 'Antar Pesanan'), how: tx('Tap a dish to put it on your tray, then tap the customer who ordered it. The tray holds two.', 'Ketuk makanan untuk menaruhnya di nampan, lalu ketuk pelanggan yang memesannya. Nampanmu muat dua.') },
  shelfMemory: { name: tx('Shelf Memory', 'Ingat Pesanan'), how: tx('Remember the order. When the bubble closes, tap those things on the shelf.', 'Ingat pesanannya. Setelah balonnya hilang, ketuk barangnya di rak.') },
  qualityControl: { name: tx('Quality Control', 'Cek Kualitas'), how: tx('Find the one bad product in each batch and tap it before time runs out.', 'Cari satu produk cacat di setiap kloter, lalu ketuk sebelum waktu habis.') },
  returnsRail: { name: tx('Returns Rail', 'Rak Retur'), how: tx('Tap two garments to swap them. Match the order on the card.', 'Ketuk dua baju untuk menukarnya. Samakan urutannya dengan kartu.') },
  flyerRun: { name: tx('Flyer Run', 'Lari Brosur'), how: tx('Put a flyer on each board, then go to the door. Don’t bump into anyone.', 'Tempel brosur di setiap papan, lalu pergi ke pintu. Jangan menabrak orang.') },
  styleShowdown: { name: tx('Style Showdown', 'Adu Gaya'), how: tx('Pick the clothes that best fit the two styles in the theme, then walk the runway.', 'Pilih baju yang paling cocok dengan dua gaya di temanya, lalu jalan di runway.') },
  // v0.9: our own games in the package's style (public/minigames-ct/; the intro shows their tips too).
  quickChange: { name: tx('Quick Change', 'Ganti Cepat'), how: tx('Press Cut at the peak of each move to change outfits, like when the hands clap or at the top of a jump.', 'Tekan Potong tepat di puncak gerakan untuk ganti outfit, misalnya saat tepuk tangan atau di titik tertinggi lompatan.') },
  mysteryBox: { name: tx('Mystery Box', 'Kotak Misteri'), how: tx('Shake the box, peel the tape, then hold to lift the lid. Hold longer for a better score, but let go when it creaks.', 'Kocok kotaknya, kupas lakbannya, lalu tahan untuk mengangkat tutupnya. Makin lama makin bagus, tapi lepaskan saat berderit.') },
  tasteTest: { name: tx('Too Hot to Handle', 'Kepedasan'), how: tx('Bite to get hotter, hold the milk to cool down. The hotter you get, the more views, but you cry if it gets too hot.', 'Gigit agar makin pedas, tahan susu agar reda. Makin pedas makin banyak views, tapi kamu menangis kalau terlalu pedas.') },
  gameClip: { name: tx('Clip That', 'Klip Itu!'), how: tx('Press Clip it when the stars are inside the gold part. You only get three clips.', 'Tekan Klip! saat bintangnya ada di bagian emas. Kamu hanya punya tiga klip.') },
  flatLay: { name: tx('Flat Lay', 'Foto dari Atas'), how: tx('Arrange the product and props to match the three small pictures, then take the photo. More props give more points.', 'Tata produk dan properti sesuai tiga gambar kecil, lalu ambil foto. Makin banyak properti, makin tinggi nilainya.') },
  gotcha: { name: tx('Gotcha', 'Kena Deh'), how: tx('Hold to pull the bait and lead them to the X. Let go when you see “?” and hold when you see “!”.', 'Tahan untuk menarik umpan dan memancing mereka ke X. Lepaskan saat muncul “?”, dan tahan saat muncul “!”.') },
  lastRep: { name: tx('Last Rep', 'Repetisi Terakhir'), how: tx('Hold to do reps, then let go to save them and rest. If you run out of energy, you lose the whole set.', 'Tahan untuk melakukan repetisi, lalu lepaskan untuk menyimpannya dan istirahat. Jika tenaga habis, satu set hangus.') },
  strikeAPose: { name: tx('Strike a Pose', 'Tiru Posenya'), how: tx('Tap the pose that matches the shadow before the camera clicks.', 'Ketuk pose yang cocok dengan bayangan sebelum kamera menjepret.') },
  artDirector: { name: tx('Art Director', 'Pengarah Gaya'), how: tx('Tap a piece to change its color, take a photo, then read the notes. Find the right colors in five photos.', 'Ketuk baju untuk mengganti warnanya, ambil foto, lalu baca catatannya. Temukan warna yang tepat dalam lima foto.') },
  stackUp: { name: tx('Stack Up', 'Susun Tinggi'), how: tx('Tap to drop boxes and build the pile as high as you can before time runs out. Perfect drops in a row give more points.', 'Ketuk untuk menjatuhkan kardus dan susun setinggi mungkin sebelum waktu habis. Kardus yang pas berturut-turut memberi poin lebih besar.') },
  liveWire: { name: tx('Live Wire', 'Sambung Kabel'), how: tx('Tap a cable to turn it. Connect the generator to every stage light before the show starts.', 'Ketuk kabel untuk memutarnya. Sambungkan genset ke semua lampu panggung sebelum pertunjukan dimulai.') },
  towelToss: { name: tx('Towel Toss', 'Lempar Handuk'), how: tx('Pull back, aim with the dots, and let go to throw. Put each towel in the basket of the same color.', 'Tarik, bidik dengan titik-titiknya, lalu lepaskan untuk melempar. Masukkan setiap handuk ke keranjang yang warnanya sama.') },
  pushYourLuck: { name: tx('Push Your Luck', 'Adu Nasib'), how: tx('Turn cards to grow the pot, and bank it before you lose it. The second trouble card takes most of the pot.', 'Buka kartu untuk menambah pot, lalu simpan sebelum hilang. Kartu sial kedua mengambil hampir seluruh pot.') },
  highNote: { name: tx('High Note', 'Nada Tinggi'), how: tx('Hold to sing higher, let go to sing lower. Stay on the melody and catch the stars.', 'Tahan untuk menaikkan nada, lepaskan untuk menurunkannya. Ikuti melodinya dan tangkap bintangnya.') },
  popUpPanic: { name: tx('Pop-Up Panic', 'Serbuan Pop-Up'), how: tx('Close the pop-ups with their X so the upload can finish. The green window is real, so press its OK.', 'Tutup pop-up dengan tombol X agar upload selesai. Jendela hijau itu asli, jadi tekan OK-nya.') },
  onTheGrill: { name: tx('On the Grill', 'Bakar-Bakar'), how: tx('Tap an empty spot to start cooking. When the ring turns gold, tap to flip, and when it’s gold again, tap to serve.', 'Ketuk tempat kosong untuk mulai memasak. Saat cincinnya emas, ketuk untuk membalik, dan saat emas lagi, ketuk untuk menyajikan.') },
  exactChange: { name: tx('Exact Change', 'Uang Pas'), how: tx('Add up the prices, count out the change, then tap the customer. Be quick, or they leave.', 'Jumlahkan harganya, siapkan kembaliannya, lalu ketuk pelanggan. Cepat, sebelum mereka pergi.') },
  outrun: { name: tx('Outrun', 'Kabur!'), how: tx('Tap to jump, hold to jump farther, and don’t jump under birds. Jump at the last moment to go faster.', 'Ketuk untuk melompat, tahan untuk melompat lebih jauh, dan jangan melompat saat ada burung. Lompat di detik terakhir agar lebih cepat.') },
  damageControl: { name: tx('Damage Control', 'Redam Masalah'), how: tx('Tap a face to clear every comment with that face. Clear more at once to win back more people.', 'Ketuk satu wajah untuk menghapus semua komentar dengan wajah itu. Makin banyak sekaligus, makin banyak orang yang menyukaimu lagi.') },
  soundAlike: { name: tx('Sound-Alike', 'Mirip Suaranya'), how: tx('Drag your green wave onto the pink one: sideways for pitch, up and down for volume. Hold it there until it locks.', 'Geser gelombang hijaumu ke gelombang pink: ke samping untuk nada, ke atas dan bawah untuk volume. Tahan sampai terkunci.') },
  sneakIn: { name: tx('Sneak In', 'Menyusup'), how: tx('The guards move each time you move. Stay off the squares with red outlines and reach the door.', 'Penjaga bergerak setiap kali kamu bergerak. Jangan injak kotak bergaris merah, dan capai pintunya.') },
  hereKitty: { name: tx('Here, Kitty', 'Pus, Pus!'), how: tx('Tap the bushes to find your pet. Each number shows how many steps away it is, but gray numbers are old and can be wrong.', 'Ketuk semak untuk mencari peliharaanmu. Angka menunjukkan berapa langkah jaraknya, tapi angka abu-abu sudah lama dan bisa salah.') },
  doubleAct: { name: tx('Double Act', 'Dua Jalur'), how: tx('Tap a side to switch lanes on that road. Catch the hearts and avoid the storm clouds.', 'Ketuk satu sisi untuk pindah jalur di jalan itu. Tangkap hati dan hindari awan badai.') },
  freshCoat: { name: tx('Fresh Coat', 'Cat Baru'), how: tx('Pick a color, and your patch takes every tile of that color it touches. Cover the whole billboard before the paint runs out.', 'Pilih warna, lalu areamu mengambil semua kotak berwarna itu di sebelahnya. Penuhi papan sebelum cat habis.') },
  copycat: { name: tx('Copycat', 'Ikuti Gayanya'), how: tx('Copy the dance on the beat, then add one move of your own. It gets longer every round.', 'Ulangi gerakannya sesuai ketukan, lalu tambahkan satu gerakanmu sendiri. Setiap ronde makin panjang.') },
  merchDrop: { name: tx('Merch Drop', 'Rilis Merch'), how: tx('Tap the switches to send each parcel to the van with the same color and shape. Sparkling parcels count as three.', 'Ketuk tuas untuk mengirim setiap paket ke van dengan warna dan bentuk yang sama. Paket berkilau bernilai tiga.') },
  cutAlong: { name: tx('Cut Along', 'Gunting Lurus'), how: tx('Hold to cut, and slide up or down to steer. Stay on the chalk line.', 'Tahan untuk menggunting, geser ke atas atau bawah untuk mengarahkan. Ikuti garis kapurnya.') },
  beadByBead: { name: tx('Bead by Bead', 'Manik demi Manik'), how: tx('Draw a line through three or more touching beads of the same color. Finish all three parts of the gown.', 'Tarik garis melewati tiga manik atau lebih yang bersebelahan dan sewarna. Selesaikan ketiga bagian gaun.') },
  pieFight: { name: tx('Pie Fight', 'Perang Pai'), how: tx('Tap people in the windows to throw pies at them, but never hit Grandma. Hit people holding a pie before they throw it.', 'Ketuk orang di jendela untuk melempar pai, tapi jangan pernah ke Nenek. Kalau ada yang memegang pai, lempar dia duluan.') },
  keepItSpinning: { name: tx('Keep It Spinning', 'Putar Terus'), how: tx('Tap a plate when it starts to wobble to keep it spinning. Don’t let any fall.', 'Ketuk piring yang mulai goyang agar terus berputar. Jangan sampai ada yang jatuh.') },
  iceRun: { name: tx('Ice Run', 'Lari di Es'), how: tx('Swipe to slide on the ice until something stops you. Reach the flag in every room before time runs out.', 'Usap untuk meluncur di es sampai ada yang menahanmu. Capai bendera di setiap ruangan sebelum waktu habis.') },
  finalBoss: { name: tx('Final Boss', 'Bos Terakhir'), how: tx('Drag to steer your ship. It shoots by itself. Dodge the pink shots and stay level with the boss to hit it.', 'Geser untuk mengarahkan pesawat. Tembakannya otomatis. Hindari peluru pink dan tetap sejajar dengan bos agar tembakanmu kena.') },
  packItIn: { name: tx('Pack It In', 'Muat Semua'), how: tx('Drag everything into the suitcase with no gaps, and tap an item to turn it. Close all three cases before the taxi comes.', 'Geser semua barang ke koper tanpa celah, dan ketuk barang untuk memutarnya. Tutup ketiga koper sebelum taksi datang.') },
  grandTour: { name: tx('Grand Tour', 'Keliling Kota'), how: tx('Draw one line from the pink hotel through every stop. Don’t cross your line or visit a stop twice.', 'Tarik satu garis dari hotel pink melewati semua tempat. Garisnya tidak boleh bersilangan, dan setiap tempat hanya boleh dilewati sekali.') },
  keepyUppy: { name: tx('Keepy-Uppy', 'Juggling Bola'), how: tx('Tap the ball before it lands. Tap its left side to send it right, and its right side to send it left.', 'Ketuk bola sebelum jatuh. Ketuk sisi kirinya agar terbang ke kanan, dan sisi kanannya agar terbang ke kiri.') },
  summit: { name: tx('Summit', 'Puncak'), how: tx('Tap a hold within reach to climb. Keep moving, because your grip runs out while you hang.', 'Ketuk pegangan yang terjangkau untuk memanjat. Terus bergerak, karena tenagamu berkurang selama bergantung.') },
};

/** Which game each action plays. Find the pet searches the streets (OPEN: no game was designed for it). */
/** v0.8: the twelve actions of the mini-game package play its games; every other action keeps its own until the package's variants arrive. */
export const ACTION_GAME: Record<string, GameId> = {
  photo: 'perfectShot', 'short-video': 'editBay', 'outfit-transition': 'quickChange', 'game-clip': 'gameClip', 'prank-video': 'gotcha', 'taste-test': 'tasteTest', 'workout-challenge': 'lastRep', livestream: 'goingLive', collab: 'inSync', 'brand-deal': 'storyboard', gifted: 'flatLay', unboxing: 'mysteryBox',
  'thrift-flip': 'cutAlong', 'couture-reveal': 'beadByBead', 'pie-fight': 'pieFight', 'comedy-special': 'keepItSpinning', 'speedrun': 'iceRun', 'boss-fight': 'finalBoss', 'pack-with-me': 'packItIn', 'city-in-a-day': 'grandTour', 'keepy-uppy': 'keepyUppy', 'summit-climb': 'summit',
  'convenience-store': 'shelfMemory', 'waiting-tables': 'tableService', factory: 'qualityControl', 'boutique-shift': 'returnsRail', 'paid-photoshoot': 'strikeAPose',
  'lookbook-shoot': 'artDirector', 'charity-drive': 'stackUp', 'festival-crew': 'liveWire', 'flyer-promo': 'flyerRun', 'casino-promo': 'pushYourLuck',
  'open-mic': 'highNote', 'internet-cafe': 'popUpPanic', 'gym-front-desk': 'towelToss', 'street-food-stall': 'onTheGrill',
  moderation: 'commentCheck',
  'hide-from-haters': 'outrun', 'damage-control': 'damageControl', 'copyright-appeal': 'soundAlike', 'sneak-landmark': 'sneakIn', 'find-pet': 'hereKitty',
  expansion: 'doubleAct', 'rebrand-reveal': 'freshCoat', 'runway-walk': 'styleShowdown', 'dance-off': 'copycat', duel: 'duel', 'popup-stall': 'exactChange', 'merch-drop': 'merchDrop',
};

export type TwistId = 'rush' | 'mirror' | 'long';

export const TWISTS: Record<TwistId, { name: string; note: string; bonus: number }> = {
  rush: { name: tx('Rush hour', 'Jam sibuk'), note: tx('Everything is faster. Pays 20% more.', 'Semuanya lebih cepat. Bayaran naik 20%.'), bonus: 1.2 },
  mirror: { name: tx('Mirror day', 'Hari terbalik'), note: tx('Something is reversed. Pays 25% more.', 'Ada yang dibalik. Bayaran naik 25%.'), bonus: 1.25 },
  long: { name: tx('Director’s cut', 'Versi panjang'), note: tx('A longer round. Pays 30% more.', 'Rondenya lebih panjang. Bayaran naik 30%.'), bonus: 1.3 },
};

/** The twists each game really changes (a game never gets a twist it can't show). */
export const GAME_TWISTS: Partial<Record<GameId, TwistId[]>> = {
  shot: ['rush', 'long'], edit: ['rush', 'mirror', 'long'], live: ['rush', 'mirror', 'long'], duet: ['rush', 'mirror', 'long'],
  brief: ['rush', 'mirror', 'long'], unbox: ['rush', 'long'], change: ['rush', 'mirror', 'long'], cafe: ['rush', 'long'],
  belt: ['rush', 'mirror', 'long'], pack: ['rush', 'long'], route: ['rush', 'mirror', 'long'], rail: ['rush', 'mirror', 'long'],
  lights: ['rush', 'mirror', 'long'], cards: ['mirror'], style: ['rush', 'long'], clash: ['rush', 'long'], hide: ['rush', 'long'], recut: ['rush', 'long'],
  // our kit games (public/minigames-ct/src/kit.js) all know Rush hour: less time and a harder level
  strikeAPose: ['rush'], artDirector: ['rush'], stackUp: ['rush'], liveWire: ['rush'], towelToss: ['rush'],
  pushYourLuck: ['rush'], highNote: ['rush'], popUpPanic: ['rush'], onTheGrill: ['rush'], exactChange: ['rush'],
  outrun: ['rush'], damageControl: ['rush'], soundAlike: ['rush'], sneakIn: ['rush'], hereKitty: ['rush'],
  doubleAct: ['rush'], freshCoat: ['rush'], copycat: ['rush'], merchDrop: ['rush'], storyboard: ['rush'],
  gameClip: ['rush'], flatLay: ['rush'], lastRep: ['rush'], tasteTest: ['rush'],
  cutAlong: ['rush'], beadByBead: ['rush'], pieFight: ['rush'], keepItSpinning: ['rush'], iceRun: ['rush'], finalBoss: ['rush'], packItIn: ['rush'], grandTour: ['rush'], keepyUppy: ['rush'], summit: ['rush'],
};

/** The weekly Flaunt Duel: three contests that take turns. SAFE TO EDIT (package games or ours). */
export const DUEL_GAMES: GameId[] = ['styleShowdown', 'copycat', 'damageControl'];

/** The game a play really is: the duel stands for this week's contest. */
export const contestOf = (game: GameId, week: number): GameId => (game === 'duel' ? DUEL_GAMES[week % DUEL_GAMES.length] : game);

/** Mastery ranks by three-star runs. */
export const RANKS: { name: string; threes: number }[] = [
  { name: tx('Unranked', 'Belum ada peringkat'), threes: 0 },
  { name: tx('Bronze', 'Perunggu'), threes: 3 },
  { name: tx('Silver', 'Perak'), threes: 10 },
  { name: tx('Gold', 'Emas'), threes: 25 },
  { name: tx('Platinum', 'Platinum'), threes: 60 },
];

// ── v0.8: the mini-game package (Clout Tycoon mini-games, installed in public/minigames/) ──
// Plain-JavaScript games that attach to window.MiniGames; flow/minigames/PackageGame.tsx loads and mounts them.
// They have no daily twists (GAME_TWISTS leaves them out). Never edit the package's files: replace them.

/**
 * Our id → the package's global (MiniGames.<global>) and file (public/minigames/src/<file>.js).
 * `own`: one of our games in the package's style, in public/minigames-ct/src/ (safe to edit, unlike the package).
 */
export const PACKAGE_GAMES: Partial<Record<GameId, { global: string; file: string; own?: boolean }>> = {
  perfectShot: { global: 'perfectShot', file: 'perfect-shot' },
  editBay: { global: 'editBay', file: 'edit-bay' },
  goingLive: { global: 'goingLive', file: 'going-live' },
  inSync: { global: 'inSync', file: 'in-sync' },
  // no longer played: the brand deal is Storyboard now (ADR-073); kept so it can come back by changing ACTION_GAME
  pitchPerfect: { global: 'pitchPerfect', file: 'pitch-perfect' },
  commentCheck: { global: 'commentCheck', file: 'comment-check' },
  tableService: { global: 'tableService', file: 'table-service' },
  shelfMemory: { global: 'shelfMemory', file: 'shelf-memory' },
  qualityControl: { global: 'qualityControl', file: 'quality-control' },
  returnsRail: { global: 'returnsRail', file: 'returns-rail' },
  flyerRun: { global: 'flyerRun', file: 'flyer-run' },
  styleShowdown: { global: 'styleShowdown', file: 'style-showdown' },
  quickChange: { global: 'quickChange', file: 'quick-change', own: true },
  mysteryBox: { global: 'mysteryBox', file: 'mystery-box', own: true },
  tasteTest: { global: 'tasteTest', file: 'taste-test', own: true },
  gameClip: { global: 'gameClip', file: 'game-clip', own: true },
  flatLay: { global: 'flatLay', file: 'flat-lay', own: true },
  gotcha: { global: 'gotcha', file: 'gotcha', own: true },
  lastRep: { global: 'lastRep', file: 'last-rep', own: true },
  strikeAPose: { global: 'strikeAPose', file: 'strike-a-pose', own: true },
  artDirector: { global: 'artDirector', file: 'art-director', own: true },
  stackUp: { global: 'stackUp', file: 'stack-up', own: true },
  liveWire: { global: 'liveWire', file: 'live-wire', own: true },
  towelToss: { global: 'towelToss', file: 'towel-toss', own: true },
  pushYourLuck: { global: 'pushYourLuck', file: 'push-your-luck', own: true },
  highNote: { global: 'highNote', file: 'high-note', own: true },
  popUpPanic: { global: 'popUpPanic', file: 'pop-up-panic', own: true },
  onTheGrill: { global: 'onTheGrill', file: 'on-the-grill', own: true },
  exactChange: { global: 'exactChange', file: 'exact-change', own: true },
  outrun: { global: 'outrun', file: 'outrun', own: true },
  damageControl: { global: 'damageControl', file: 'damage-control', own: true },
  soundAlike: { global: 'soundAlike', file: 'sound-alike', own: true },
  sneakIn: { global: 'sneakIn', file: 'sneak-in', own: true },
  hereKitty: { global: 'hereKitty', file: 'here-kitty', own: true },
  doubleAct: { global: 'doubleAct', file: 'double-act', own: true },
  freshCoat: { global: 'freshCoat', file: 'fresh-coat', own: true },
  copycat: { global: 'copycat', file: 'copycat', own: true },
  merchDrop: { global: 'merchDrop', file: 'merch-drop', own: true },
  storyboard: { global: 'storyboard', file: 'storyboard', own: true },
  cutAlong: { global: 'cutAlong', file: 'cut-along', own: true },
  beadByBead: { global: 'beadByBead', file: 'bead-by-bead', own: true },
  pieFight: { global: 'pieFight', file: 'pie-fight', own: true },
  keepItSpinning: { global: 'keepItSpinning', file: 'keep-it-spinning', own: true },
  iceRun: { global: 'iceRun', file: 'ice-run', own: true },
  finalBoss: { global: 'finalBoss', file: 'final-boss', own: true },
  packItIn: { global: 'packItIn', file: 'pack-it-in', own: true },
  grandTour: { global: 'grandTour', file: 'grand-tour', own: true },
  keepyUppy: { global: 'keepyUppy', file: 'keepy-uppy', own: true },
  summit: { global: 'summit', file: 'summit', own: true },
};

/**
 * The most seconds one round may take (an average player needs 15 to 41). Our kit games stop themselves at their own `time`,
 * which may never be higher (public/minigames-ct/src/kit.js K.MAX; a test checks both).
 */
export const ROUND_LIMIT = 45;

/**
 * Package games whose hardest levels run far past ROUND_LIMIT (more customers, more walking in). Their level stops
 * here, because the package itself is never edited. Measured with an average player: Shelf Memory took 91 s at level 1
 * and takes about 45 s at this one; Style Showdown 58 s and about 44 s; Quality Control 57 s and about 45 s (and its
 * products get too small for a finger on a phone). SAFE TO EDIT.
 */
export const PACKAGE_LEVEL_MAX: Partial<Record<GameId, number>> = { shelfMemory: 0.24, styleShowdown: 0.45, qualityControl: 0.45 };

/** The package's ten background pictures (public/minigames/art/<name>.png). */
export const PACKAGE_ART = [
  'beach-day', 'boutique-day', 'cafe-day', 'cafe-terrace-day', 'city-park-afternoon', 'convenience-store-day',
  'night-market-evening', 'public-park-day', 'rooftop-evening', 'stores-day',
] as const;

/**
 * v0.8 (lead, Dec 18): every package background is drawn by the scene engine for where the player is and the
 * time of day, in place of the package's fixed pictures (the package's pictures are the same engine's places).
 * - `pic`: the picture name the game asks for (content games are given it as their `place`).
 * - `at`: 'post' = the post's place (home or location), 'home' = the player's home, else the engine's place id.
 * - `slot`: a fixed day slot (night moderation happens at night); otherwise the slot being played.
 * - `backdrop: 'pattern'` (draft, Dec 21): a calm patterned background in the theme's colours instead of the
 *   busy picture, so the game's own pieces stand out. `pattern` picks the marks (dots by default).
 *   Turn it on or off for a game by changing this one value.
 * - `backdrop: 'drawn'` (Dec 22, ADR-072): the calm shop wall from our art kit (`art.js`), for Shelf Memory.
 * Quality Control, Clip That (a game screen) and Flat Lay (a table from above) draw their own, so they have none. SAFE TO EDIT.
 */
export type BackdropPattern = 'dots' | 'stripes' | 'checker';
export const PACKAGE_BACKDROP: Partial<Record<GameId, { pic: string; at: string; slot?: number; backdrop?: 'scene' | 'pattern' | 'drawn'; pattern?: BackdropPattern }>> = {
  perfectShot: { pic: 'ct-post-place', at: 'post' },
  editBay: { pic: 'ct-post-place', at: 'post' },
  goingLive: { pic: 'ct-post-place', at: 'post' },
  inSync: { pic: 'ct-post-place', at: 'post' },
  pitchPerfect: { pic: 'ct-post-place', at: 'post' },
  storyboard: { pic: 'ct-post-place', at: 'post' },
  commentCheck: { pic: 'ct-home', at: 'home', slot: 3 },
  tableService: { pic: 'cafe-day', at: 'cafe' },
  shelfMemory: { pic: 'convenience-store-day', at: 'convenience-store', backdrop: 'drawn' },
  returnsRail: { pic: 'boutique-day', at: 'boutique' },
  styleShowdown: { pic: 'boutique-day', at: 'boutique' },
  flyerRun: { pic: 'night-market-evening', at: 'night-market' },
  quickChange: { pic: 'ct-post-place', at: 'post' },
  mysteryBox: { pic: 'ct-post-place', at: 'post' },
  tasteTest: { pic: 'ct-post-place', at: 'post' },
  gotcha: { pic: 'ct-post-place', at: 'post' },
  lastRep: { pic: 'ct-post-place', at: 'post' },
  keepyUppy: { pic: 'ct-post-place', at: 'post' },
  // jobs, weekly things and one-offs: each at its own place (pop-ups, waves, the museum board and the two roads draw their own)
  strikeAPose: { pic: 'ct-strike-a-pose', at: 'museum' },
  artDirector: { pic: 'ct-art-director', at: 'boutique' },
  stackUp: { pic: 'ct-stack-up', at: 'public-park' },
  liveWire: { pic: 'ct-live-wire', at: 'city-park' },
  towelToss: { pic: 'ct-towel-toss', at: 'gym' },
  pushYourLuck: { pic: 'ct-push-your-luck', at: 'hotel-lobby' },
  highNote: { pic: 'ct-high-note', at: 'rooftop' },
  onTheGrill: { pic: 'ct-on-the-grill', at: 'night-market' },
  exactChange: { pic: 'ct-exact-change', at: 'stores' },
  outrun: { pic: 'ct-outrun', at: 'city-park' },
  damageControl: { pic: 'ct-damage-control', at: 'home' },
  hereKitty: { pic: 'ct-here-kitty', at: 'garden' },
  freshCoat: { pic: 'ct-fresh-coat', at: 'stores' },
  copycat: { pic: 'ct-copycat', at: 'night-market' },
  merchDrop: { pic: 'ct-merch-drop', at: 'stores' },
};

/**
 * Fallback if the scene engine can't draw: the content games' background from the post's place: the package's own picture of the same place, or the
 * closest one. Places missing here use the game's default. SAFE TO EDIT.
 */
export const PACKAGE_PLACE: Record<string, string> = {
  'city-park': 'city-park-afternoon', 'public-park': 'public-park-day', park: 'public-park-day', garden: 'public-park-day', camping: 'public-park-day',
  beach: 'beach-day', waterfront: 'beach-day',
  stores: 'stores-day', street: 'stores-day', landmark: 'stores-day', 'shopping-mall': 'stores-day', 'mystery-van': 'stores-day',
  'cafe-terrace': 'cafe-terrace-day', cafe: 'cafe-terrace-day', restaurant: 'cafe-terrace-day', bakery: 'cafe-terrace-day', 'pizza-place': 'cafe-terrace-day',
  'night-market': 'night-market-evening', rooftop: 'rooftop-evening',
  boutique: 'boutique-day', thrift: 'boutique-day', florist: 'boutique-day',
};

/**
 * Content games played at the player's home (Dec 21, gameplay fix): nobody walks through the flat and no animal
 * crosses the shot (Perfect Shot's passers-by and pets, Edit Bay's passers-by and pet bloopers), and the
 * home picture behind them has no pets. Going Live keeps the player's own pet: showing it is one of chat's asks.
 * SAFE TO EDIT: remove a game to bring its passers-by back.
 */
export const QUIET_AT_HOME: GameId[] = ['perfectShot', 'editBay', 'shot'];

/** A mini-game's name in the player's language, from the English name the actions keep as an id (data/actions.ts). */
export function miniGameName(english: string): string {
  return Object.values(GAMES).find((g) => englishOf(g.name) === english)?.name ?? english;
}
