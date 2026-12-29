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
  shot: { name: tx('Perfect Shot', 'Jepretan Pas'), how: tx('You get one tap. Take it when the subject is inside the frame.', 'Kamu hanya punya satu ketukan. Tekan saat objeknya masuk ke bingkai.') },
  edit: { name: tx('Edit Bay', 'Ruang Edit'), how: tx('Fill the timeline to the exact length. Start on a hook, end on a payoff, leave out the duds.', 'Isi timeline hingga panjangnya pas. Mulai dengan hook, akhiri dengan payoff, dan jangan pakai klip yang gagal.') },
  live: { name: tx('Going Live', 'Mulai Live'), how: tx('Four meters keep dropping. Tap to refill them, and give the chat what it asks for.', 'Empat meter akan terus menurun. Ketuk untuk mengisinya, dan penuhi permintaan chat.') },
  duet: { name: tx('Duet', 'Duet'), how: tx('Hit each note as it crosses the line.', 'Tekan setiap nada saat melewati garis.') },
  brief: { name: tx('The Brief', 'Brief Klien'), how: tx('You see the brief once. Remember it, then answer from memory.', 'Brief hanya muncul sekali. Ingat isinya, lalu jawab tanpa melihat lagi.') },
  unbox: { name: tx('Slow Reveal', 'Buka Pelan-Pelan'), how: tx('Hold to lift the lid. Let go inside the gold zone.', 'Tahan untuk mengangkat tutupnya. Lepaskan di zona emas.') },
  mod: { name: tx('Comment Duty', 'Jaga Komentar'), how: tx('Like the fans, reply to the haters, block the bots. Beat the timer.', 'Beri like untuk fans, balas haters, dan blokir bot sebelum waktu habis.') },
  change: { name: tx('Exact Change', 'Uang Pas'), how: tx('Work out the change, then count it out.', 'Hitung kembaliannya, lalu siapkan uangnya.') },
  cafe: { name: tx('Table Service', 'Antar Pesanan'), how: tx('Take each dish to the table that ordered it.', 'Antarkan setiap makanan ke meja yang memesannya.') },
  belt: { name: tx('Quality Check', 'Cek Kualitas'), how: tx('Grab the faulty items off the belt. Leave the good ones.', 'Ambil barang cacat dari ban berjalan. Biarkan barang yang bagus.') },
  pack: { name: tx('Pack the Crate', 'Isi Peti'), how: tx('Turn and fit every parcel until there are no gaps.', 'Putar dan susun semua paket hingga tidak ada celah.') },
  route: { name: tx('Street Route', 'Rute Jalan'), how: tx('Reach every door before your steps run out. Stay away from the guard.', 'Datangi semua pintu sebelum langkahmu habis. Jauhi penjaganya.') },
  rail: { name: tx('Returns Rail', 'Rak Retur'), how: tx('Sort the rail by shade in as few swaps as you can.', 'Urutkan rak dari terang ke gelap dengan penukaran sesedikit mungkin.') },
  lights: { name: tx('Lighting Cue', 'Aba-Aba Lampu'), how: tx('Watch the lights, then repeat them. One more is added each round.', 'Perhatikan lampunya, lalu ulangi urutannya. Setiap ronde bertambah satu.') },
  cards: { name: tx('Push Your Luck', 'Adu Nasib'), how: tx('Is the next card higher or lower? Stop while you’re ahead.', 'Kartu berikutnya lebih tinggi atau lebih rendah? Berhentilah selagi untung.') },
  style: { name: tx('Style Match', 'Cocok Gaya'), how: tx('Dress each model to fit a one-line brief.', 'Dandani setiap model sesuai brief satu kalimat.') },
  clash: { name: tx('Word Clash', 'Adu Jawab'), how: tx('Answer before the room makes up its mind.', 'Jawab sebelum semua orang telanjur mengambil kesimpulan.') },
  hide: { name: tx('Freeze!', 'Diam!'), how: tx('Move while they look away. Stop when they turn.', 'Bergeraklah saat mereka lengah. Berhenti saat mereka menoleh.') },
  recut: { name: tx('Re-cut', 'Potong Ulang'), how: tx('Find the song in the clip and cut only that part.', 'Cari lagunya di dalam klip, lalu potong bagian itu saja.') },
  duel: { name: tx('Flaunt Duel', 'Duel Flaunt'), how: tx('A different contest every week. Beat your rival’s score.', 'Setiap minggu lombanya berbeda. Kalahkan skor rivalmu.') },
  // v0.8 package games: we show these instead of the package's own name and instructions (the intro also shows its tips).
  perfectShot: { name: tx('Perfect Shot', 'Jepretan Pas'), how: tx('The client wants one pose per photo. Wait until the model strikes it in the middle of the frame, then tap.', 'Klien meminta satu pose untuk setiap foto. Tunggu hingga model berpose di tengah bingkai, lalu ketuk.') },
  editBay: { name: tx('Edit Bay', 'Ruang Edit'), how: tx('Your footage plays once. Hold to cut while something goes wrong, then let go when it’s good again.', 'Rekamanmu diputar sekali. Tahan untuk memotong saat ada yang kacau, lalu lepaskan saat sudah bagus lagi.') },
  goingLive: { name: tx('Going Live', 'Mulai Live'), how: tx('Give the chat what it asks for before the comment runs out. If several want the same thing, one action answers them all.', 'Penuhi permintaan chat sebelum komentarnya hilang. Jika beberapa orang meminta hal yang sama, satu aksi cukup untuk semuanya.') },
  inSync: { name: tx('In Sync', 'Kompak'), how: tx('Your collab partner leads. When a move reaches the ring, press the same one.', 'Partner collab-mu yang memimpin. Saat gerakannya sampai di lingkaran, tekan gerakan yang sama.') },
  storyboard: { name: tx('Storyboard', 'Storyboard'), how: tx('The pictures for the brand’s ad got mixed up. Tap them in the order the story happens, then watch your ad.', 'Gambar iklan dari brand ini teracak. Ketuk sesuai urutan cerita, lalu tonton iklanmu.') },
  pitchPerfect: { name: tx('Pitch Perfect', 'Caption Pesanan'), how: tx('Read what the brand wants. For each line, pick the caption that sounds like it.', 'Baca keinginan brand. Untuk setiap baris, pilih caption yang gayanya cocok.') },
  commentCheck: { name: tx('Comment Check', 'Cek Komentar'), how: tx('Like the fans. Reply to questions and to every hater. Block the bots.', 'Beri like untuk fans. Balas pertanyaan dan semua haters. Blokir bot.') },
  tableService: { name: tx('Table Service', 'Antar Pesanan'), how: tx('Tap a dish to put it on your tray, then tap the customer who ordered it. The tray holds two.', 'Ketuk makanan untuk menaruhnya di nampan, lalu ketuk pelanggan yang memesannya. Nampanmu muat dua.') },
  shelfMemory: { name: tx('Shelf Memory', 'Ingat Pesanan'), how: tx('Listen to the order. When the bubble closes, tap those things on the shelf, in any order.', 'Dengarkan pesanannya. Setelah balon ucapannya hilang, ketuk barangnya di rak. Urutannya bebas.') },
  qualityControl: { name: tx('Quality Control', 'Cek Kualitas'), how: tx('A batch rolls in with one bad product. Tap it before the time runs out.', 'Satu kloter produk datang, dan satu di antaranya cacat. Ketuk sebelum waktu habis.') },
  returnsRail: { name: tx('Returns Rail', 'Rak Retur'), how: tx('Tap two garments to swap them. Match the order on the card.', 'Ketuk dua baju untuk menukarnya. Samakan urutannya dengan kartu.') },
  flyerRun: { name: tx('Flyer Run', 'Lari Brosur'), how: tx('Put a flyer on each board, then get to the door. Don’t bump into anyone on the way.', 'Tempelkan brosur di setiap papan, lalu pergi ke pintu. Jangan menabrak siapa pun di jalan.') },
  styleShowdown: { name: tx('Style Showdown', 'Adu Gaya'), how: tx('Each look has a theme of two styles. Pick the pieces that fit it best, then walk the runway.', 'Setiap look punya tema dari dua gaya. Pilih baju yang paling cocok, lalu berjalanlah di runway.') },
  // v0.9: our own games in the package's style (public/minigames-ct/; the intro shows their tips too).
  quickChange: { name: tx('Quick Change', 'Ganti Cepat'), how: tx('Count the beat and press Cut right at the peak of the move: the clap, the top of the jump, the half-turn or the hand on the lens. One outfit becomes the next.', 'Ikuti ketukan dan tekan Potong tepat di puncak gerakan: tepuk tangan, titik tertinggi lompatan, setengah putaran, atau tangan di lensa. Outfit akan langsung berganti.') },
  mysteryBox: { name: tx('Mystery Box', 'Kotak Misteri'), how: tx('Shake it, peel the tape, then hold to lift the lid for as long as you dare. Longer pays more, but let go when it creaks, or the lid flies off.', 'Kocok, kupas lakbannya, lalu tahan untuk mengangkat tutupnya selama kamu berani. Makin lama, makin besar hasilnya. Tapi lepaskan begitu berderit, atau tutupnya terlempar.') },
  tasteTest: { name: tx('Too Hot to Handle', 'Kepedasan'), how: tx('Bite to heat up, hold the milk to cool down. The hotter it gets, the more views you get, up to x3. Go past that and you cry.', 'Gigit agar makin pedas, tahan susu untuk meredakannya. Makin pedas, makin banyak views, hingga x3. Lewat dari itu, kamu menangis.') },
  gameClip: { name: tx('Clip That', 'Klip Itu!'), how: tx('Funny moments leave stars on the strip. Press Clip it to save the stars inside the gold part. You only get three clips, so choose well.', 'Momen lucu meninggalkan bintang di strip. Tekan Klip! untuk menyimpan bintang di bagian emas. Kamu hanya punya tiga klip, jadi pilih baik-baik.') },
  flatLay: { name: tx('Flat Lay', 'Foto dari Atas'), how: tx('Lay out the product and props to match the three little pictures, then take the photo. More props, more points. You have three photos.', 'Tata produk dan properti sesuai tiga gambar kecil, lalu ambil foto. Makin banyak properti, makin tinggi nilainya. Kamu punya tiga foto.') },
  gotcha: { name: tx('Gotcha', 'Kena Deh'), how: tx('Hold to reel in the bait so they follow it to the X. Let go when it gets too far away, or they lose interest. When you see a ?, let go. When you see a !, hold.', 'Tahan untuk menarik umpan agar mereka mengikutinya sampai ke X. Lepaskan jika umpan terlalu jauh, atau mereka akan bosan. Saat muncul ?, lepaskan. Saat muncul !, tahan.') },
  lastRep: { name: tx('Last Rep', 'Repetisi Terakhir'), how: tx('Hold to do reps, let go to bank them and rest. In the red zone reps count double, but if you run out of energy you lose the whole set.', 'Tahan untuk melakukan repetisi, lepaskan untuk menyimpannya dan beristirahat. Di zona merah nilainya dobel, tapi jika tenaga habis, satu set hangus.') },
  strikeAPose: { name: tx('Strike a Pose', 'Tiru Posenya'), how: tx('A shadow falls on the backdrop. Tap the pose that matches it before the camera clicks.', 'Sebuah bayangan jatuh di latar. Ketuk pose yang cocok sebelum kamera menjepret.') },
  artDirector: { name: tx('Art Director', 'Pengarah Gaya'), how: tx('The director has a look in mind. Tap a piece to change its color, take a photo, then read the notes. Find the look in five photos. A color can come up twice.', 'Pengarah gaya sudah punya look di benaknya. Ketuk baju untuk mengganti warnanya, ambil foto, lalu baca catatannya. Temukan look itu dalam lima foto. Satu warna bisa muncul dua kali.') },
  stackUp: { name: tx('Stack Up', 'Susun Tinggi'), how: tx('Tap to drop each box, and build the pile as high as you can before time runs out. Perfect drops in a row pay more each time. A box that lands half off falls.', 'Ketuk untuk menjatuhkan kardus, lalu susun setinggi mungkin sebelum waktu habis. Makin banyak yang pas berturut-turut, makin besar poinnya. Kardus yang setengah meleset akan jatuh.') },
  liveWire: { name: tx('Live Wire', 'Sambung Kabel'), how: tx('Tap a cable to turn it. Connect the generator on the left to every stage light on the right before the headliner goes on.', 'Ketuk kabel untuk memutarnya. Sambungkan genset di kiri ke semua lampu panggung di kanan sebelum bintang utama tampil.') },
  towelToss: { name: tx('Towel Toss', 'Lempar Handuk'), how: tx('Pull back anywhere on the picture, aim with the dots, and let go. Throw each towel into the basket of its color.', 'Tarik di mana saja pada gambar, bidik dengan bantuan titik-titik, lalu lepaskan. Lempar setiap handuk ke keranjang yang warnanya sama.') },
  pushYourLuck: { name: tx('Push Your Luck', 'Adu Nasib'), how: tx('Turn cards to grow the pot, and bank it before you lose it. The first trouble card is a warning. The second takes most of the pot.', 'Buka kartu untuk menambah pot, lalu simpan sebelum hilang. Kartu sial pertama hanya peringatan. Yang kedua mengambil hampir seluruh pot.') },
  highNote: { name: tx('High Note', 'Nada Tinggi'), how: tx('Hold to sing higher, let go to go lower. Keep the dot on the melody and catch the stars.', 'Tahan untuk menaikkan nada, lepaskan untuk menurunkannya. Jaga titiknya tetap di melodi dan tangkap bintangnya.') },
  popUpPanic: { name: tx('Pop-Up Panic', 'Serbuan Pop-Up'), how: tx('Close the pop-ups with their X so the customer’s upload can finish. Don’t press the big buttons. The green window is real, so press its OK.', 'Tutup pop-up lewat tombol X agar upload pelanggan selesai. Jangan tekan tombol besarnya. Jendela hijau itu asli, jadi tekan OK-nya.') },
  onTheGrill: { name: tx('On the Grill', 'Bakar-Bakar'), how: tx('Tap an empty spot to start cooking. When the ring turns gold, tap to flip. When it’s gold again, tap to serve. Wait for the sparkle to get it crispy, but don’t let it burn.', 'Ketuk tempat kosong untuk mulai memasak. Saat cincinnya emas, ketuk untuk membalik. Saat emas lagi, ketuk untuk menyajikan. Ingin renyah? Tunggu hingga berkilau, tapi jangan sampai gosong.') },
  exactChange: { name: tx('Exact Change', 'Uang Pas'), how: tx('Add up the price tags, check what they paid, and count out the change. Then tap the customer to hand it over before they lose patience.', 'Jumlahkan harganya, lihat uang yang dibayarkan, lalu siapkan kembaliannya. Ketuk pelanggan untuk menyerahkannya sebelum mereka kehabisan kesabaran.') },
  outrun: { name: tx('Outrun', 'Kabur!'), how: tx('Tap to jump, hold to jump farther, and stay down under the birds. Jump at the last moment to get a burst of speed. Reach your ride!', 'Ketuk untuk melompat, tahan untuk melompat lebih jauh, dan jangan melompat saat ada burung. Lompat di detik terakhir untuk menambah kecepatan. Kejar taksimu!') },
  damageControl: { name: tx('Damage Control', 'Redam Masalah'), how: tx('Mean comments are coming. Tap a face to clear every comment with that face. The more you clear at once, the more people you win back.', 'Komentar jahat berdatangan. Ketuk satu wajah untuk menghapus semua komentar dengan wajah itu. Makin banyak yang hilang sekaligus, makin banyak orang yang kembali menyukaimu.') },
  soundAlike: { name: tx('Sound-Alike', 'Mirip Suaranya'), how: tx('Drag on the screen to match your track to the evidence: sideways for pitch, up and down for volume. Hold it there until it locks.', 'Geser di layar untuk mencocokkan lagumu dengan bukti: ke samping untuk nada, ke atas dan bawah untuk volume. Tahan hingga terkunci.') },
  sneakIn: { name: tx('Sneak In', 'Menyusup'), how: tx('The guards take a step each time you do. Red outlines show where their light lands next. Stay off those squares and reach the door.', 'Setiap kali kamu melangkah, penjaga ikut melangkah. Kotak bergaris merah akan disorot senter berikutnya. Jangan menginjaknya, dan capai pintunya.') },
  hereKitty: { name: tx('Here, Kitty', 'Pus, Pus!'), how: tx('Search a bush. A wrong one shows how many steps away your pet is (diagonals count as one). Later your pet moves. Old numbers turn gray: each move can put them one more off.', 'Intip satu semak. Jika salah, muncul angka: berapa langkah jaraknya dari peliharaanmu (diagonal dihitung satu). Nanti dia berpindah dan angka lama menjadi abu-abu. Setiap kali dia berpindah, angka itu bisa meleset satu lagi.') },
  doubleAct: { name: tx('Double Act', 'Dua Jalur'), how: tx('You post for two audiences now. Tap a side to switch its lane. Catch the hearts, dodge the storm clouds.', 'Kini penontonmu ada dua. Ketuk satu sisi untuk berpindah jalur di sisi itu. Tangkap hati, hindari awan badai.') },
  freshCoat: { name: tx('Fresh Coat', 'Cat Baru'), how: tx('Your patch starts in the top-left corner. Pick a color, and your patch takes every tile of that color it touches. Cover the whole billboard before the paint runs out. White plus signs give extra paint.', 'Areamu dimulai dari pojok kiri atas. Pilih warna, dan semua kotak berwarna itu yang menempel akan menjadi milikmu. Penuhi papan sebelum cat habis. Tanda plus putih memberi cat ekstra.') },
  copycat: { name: tx('Copycat', 'Ikuti Gayanya'), how: tx('Watch the routine, dance it back to the same beat, then add one move of your own. It gets longer every round.', 'Perhatikan gerakannya, ulangi sesuai ketukan, lalu tambahkan satu gerakanmu sendiri. Setiap ronde makin panjang.') },
  merchDrop: { name: tx('Merch Drop', 'Rilis Merch'), how: tx('Tap a switch to turn it, and send every parcel to the van with its color and shape. NEXT shows what’s coming. Sparkling parcels are faster and worth three.', 'Ketuk tuas untuk mengubah arah. Kirim setiap paket ke van dengan warna dan bentuk yang sama. NANTI menunjukkan paket berikutnya. Paket berkilau lebih cepat dan bernilai tiga.') },
  cutAlong: { name: tx('Cut Along', 'Gunting Lurus'), how: tx('Hold to cut and slide up or down to steer. Keep the scissors on the chalk line, through all three pieces.', 'Tahan untuk menggunting, geser ke atas atau bawah untuk mengarahkan. Ikuti garis kapur hingga ketiga potongan selesai.') },
  beadByBead: { name: tx('Bead by Bead', 'Manik demi Manik'), how: tx('Draw a line through three or more touching beads of the same color to sew them on. Finish all three parts of the gown.', 'Tarik garis melalui tiga manik atau lebih yang bersebelahan dan sewarna untuk menjahitnya. Selesaikan ketiga bagian gaun.') },
  pieFight: { name: tx('Pie Fight', 'Perang Pai'), how: tx('Someone pops up in a window? Tap them to throw a pie! But never, ever hit Grandma. If someone is holding a pie, get them before they throw it.', 'Ada yang muncul di jendela? Ketuk untuk melempar pai! Tapi jangan pernah mengenai Nenek. Kalau ada yang memegang pai, dahului sebelum dia melempar.') },
  keepItSpinning: { name: tx('Keep It Spinning', 'Putar Terus'), how: tx('Tap a plate when it starts to wobble to spin it up again. Don’t let any fall. More plates join as you go.', 'Ketuk piring yang mulai goyang agar berputar lagi. Jangan sampai ada yang jatuh. Piringnya akan terus bertambah.') },
  iceRun: { name: tx('Ice Run', 'Lari di Es'), how: tx('The floor is ice. Swipe to push off, and you slide until something stops you. Reach the flag in every room before time runs out.', 'Lantainya es. Usap untuk meluncur, dan kamu baru berhenti saat ada yang menahan. Capai bendera di setiap ruangan sebelum waktu habis.') },
  finalBoss: { name: tx('Final Boss', 'Bos Terakhir'), how: tx('Drag anywhere to steer your ship. It fires by itself. Dodge the pink shots, and stay level with the boss to hurt it.', 'Geser di mana saja untuk mengarahkan pesawat. Tembakannya otomatis. Hindari peluru pink, dan sejajarkan pesawat dengan bos untuk melukainya.') },
  packItIn: { name: tx('Pack It In', 'Muat Semua'), how: tx('Drag everything into the suitcase and leave no gaps. Tap an item to turn it. Close all three cases before the taxi comes.', 'Geser semua barang ke dalam koper tanpa celah. Ketuk barang untuk memutarnya. Tutup ketiga koper sebelum taksi datang.') },
  grandTour: { name: tx('Grand Tour', 'Keliling Kota'), how: tx('Start at the pink hotel and draw one line through every stop. You can’t cross your own line or visit a stop twice.', 'Mulai dari hotel pink dan tarik satu garis melalui semua tempat. Garisnya tidak boleh bersilangan, dan setiap tempat hanya dilewati sekali.') },
  keepyUppy: { name: tx('Keepy-Uppy', 'Juggling Bola'), how: tx('Tap the ball before it lands. Hit its left side and it flies right. Hit its right side and it flies left. Aim for the stars.', 'Ketuk bola sebelum menyentuh tanah. Kena sisi kiri, bola terbang ke kanan. Kena sisi kanan, bola terbang ke kiri. Incar bintangnya.') },
  summit: { name: tx('Summit', 'Puncak'), how: tx('Tap a hold within reach to climb to it. Your grip runs out while you hang, so keep moving and pick a good way up.', 'Ketuk pegangan yang terjangkau untuk memanjat. Tenagamu terkuras selama bergantung, jadi teruslah bergerak dan pilih jalur yang bagus.') },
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
