// ─────────────────────────────────────────────────────────────
// SEASON STORIES IN TOWN (ADR-118): twelve small situations that run
// about a week each: an opening card, a middle card, and a last card
// that depends on what you did.
//
//   Nobody to Rising      the baking contest · the lost camera · the
//                         corner shop · the talent show · the park vote ·
//                         the kind notes
//   Micro to Influencer   the fake you · the mural · the fan club ·
//                         the mug · the two cafés · the weather
//
// They can start in any season of any year, so no card names one.
// The days between cards come from STORY_GAPS (config/calendarConfig.ts).
// SAFE TO EDIT: any text, both languages (docs/WRITING_GUIDE.md).
// ─────────────────────────────────────────────────────────────

import { tx } from '../../text/language';
import { ch, dated, heat, next, type SeasonStory } from './kit';

// ── Nobody to Rising ─────────────────────────────────────────

const BAKING: SeasonStory = {
  id: 'town-baking', maxTier: 'Rising', cards: [
    dated({
      id: 'town-baking-1', title: tx('The Street Baking Contest', 'Lomba Kue Satu Jalan'), cast: tx('A baker with flour on both arms', 'Tukang roti dengan tepung di kedua lengan'), expression: 'Happy', stage: { place: 'bakery', kind: 'person', who: 'baker' },
      story: tx('The bakery is holding a baking contest, and the whole street will be the judge. The baker asks you to join.', 'Toko roti mengadakan lomba kue, dan jurinya semua orang di jalan itu. Tukang rotinya mengajakmu ikut.'),
      choices: [
        ch(tx('Say you only eat', 'Bilang cuma mau makan'), tx('The baker laughs and gives you a bag of warm rolls to take home.', 'Tukang roti tertawa dan memberimu sekantong roti hangat untuk dibawa pulang.'), { change: { heat: -4 } }),
        ch(tx('Buy good ingredients', 'Beli bahan yang bagus'), tx('You sign up with the best butter in town, and the baker writes your name on the window.', 'Kamu mendaftar dengan mentega terbaik, dan tukang roti menulis namamu di kaca tokonya.'), { pay: -0.3, size: { fans: 1 }, followUp: 'town-baking-2' }),
        ch(tx('Join with old flour', 'Ikut pakai tepung lama'), tx('You sign up and use the flour you already have at home.', 'Kamu mendaftar dan memakai tepung yang sudah ada di rumah.'), { followUp: 'town-baking-2' }),
      ],
    }),
    next({
      id: 'town-baking-2', because: tx('You joined the baking contest', 'Kamu ikut lomba kue'), title: tx('Your Practice Cake Burned', 'Kue Latihanmu Gosong'), cast: tx('A neighbor who smelled the smoke', 'Tetangga yang mencium bau asap'), expression: 'Shocked', stage: { place: 'home', kind: 'person' },
      story: tx('Your practice cake comes out flat and burnt, and the contest is a few days away. A neighbor comes over because of the smoke.', 'Kue latihanmu bantat dan gosong, padahal lombanya beberapa hari lagi. Tetanggamu datang karena mencium asap.'),
      choices: [
        ch(tx('Practice every night', 'Latihan tiap malam'), tx('Your fourth cake is good, and the neighbor asks for a second piece.', 'Kue keempatmu enak, dan tetanggamu minta sepotong lagi.'), {
          change: heat(5, 'Burnout'), followUp: 'town-baking-3-won',
          rolled: { bad: { outcome: tx('You bake until midnight every night, but every cake burns.', 'Setiap malam kamu membuat kue sampai tengah malam, tapi semuanya gosong.'), change: heat(5, 'Burnout'), followUp: 'town-baking-3-last' } },
        }),
        ch(tx('Enter the flat cake', 'Ikutkan kue bantatnya'), tx('You decide the cake is fine as it is and get some sleep.', 'Kamu memutuskan kuenya sudah cukup, lalu tidur nyenyak.'), { change: { heat: -4 }, followUp: 'town-baking-3-last' }),
        ch(tx('Secretly buy a cake', 'Diam-diam beli kue'), tx('You buy a beautiful cake from a shop across town and put it on your own plate.', 'Kamu membeli kue cantik dari toko yang jauh dan menaruhnya di piringmu sendiri.'), { pay: -0.3, followUp: 'town-baking-3-bought' }),
      ],
    }),
    next({
      id: 'town-baking-3-won', because: tx('You practiced for the baking contest', 'Kamu berlatih untuk lomba kue'), title: tx('Your Cake Won', 'Kuemu Menang'), cast: tx('A baker with a ribbon for you', 'Tukang roti dengan pita juara'), expression: 'Delighted', stage: { place: 'bakery', kind: 'person', who: 'baker' },
      story: tx('The street picks your cake as the best one. The baker wants to sell it in the shop.', 'Semua orang memilih kuemu sebagai yang terbaik. Tukang roti ingin menjualnya di toko.'),
      choices: [
        ch(tx('Sell the recipe', 'Jual resepnya'), tx('The baker pays you for the recipe and sells the cake under the bakery\'s name.', 'Tukang roti membayar resepmu dan menjual kuenya atas nama toko.'), { pay: 1 }),
        ch(tx('Bake it together', 'Buat kuenya bersama'), tx('You spend the day baking in the shop, and people line up to try your cake.', 'Seharian kamu membuat kue di toko, dan orang-orang antre untuk mencobanya.'), { costSlots: 1, size: { fans: 2 }, feedPost: tx('won a baking contest?? come get cake at the bakery today 🍰', 'menang lomba kue dong?? hari ini kuenya ada di toko roti ya 🍰') }),
        ch(tx('Give the recipe away', 'Bagikan resepnya'), tx('You hand out copies of the recipe, and the street smells of your cake all evening.', 'Kamu membagikan resepnya, dan sore itu seluruh jalan wangi kuemu.'), { size: { fans: 1 }, change: { heat: -3 } }),
      ],
    }),
    next({
      id: 'town-baking-3-last', because: tx('You entered the baking contest', 'Kamu ikut lomba kue'), title: tx('Your Cake Came Last', 'Kuemu Juara Terakhir'), cast: tx('A man with three last-place ribbons', 'Pria dengan tiga pita juara terakhir'), expression: 'Shocked', stage: { place: 'bakery', body: 'masculine', count: 1 },
      story: tx('Your cake comes last. A man who came last three times before invites you to his club for bad bakers.', 'Kuemu juara terakhir. Seorang pria yang sudah tiga kali juara terakhir mengajakmu masuk klub pembuat kue gagal.'),
      choices: [
        ch(tx('Join his club', 'Masuk klubnya'), tx('You eat terrible cake with five kind people and have a lovely evening.', 'Kamu makan kue yang tidak enak bersama lima orang baik, dan malam itu menyenangkan sekali.'), { change: { heat: -6 } }),
        ch(tx('Film people tasting it', 'Rekam orang mencicipinya'), tx('People enjoy the video of everyone trying to chew your cake, but the baker feels mocked.', 'Banyak yang suka video orang-orang susah mengunyah kuemu, tapi tukang rotinya merasa diejek.'), { size: { fans: 2, haters: 1 }, feedPost: tx('my cake came last so i made everyone try it on camera', 'kueku juara terakhir, jadi semua orang aku suruh nyobain di depan kamera') }),
      ],
    }),
    next({
      id: 'town-baking-3-bought', because: tx('You entered a cake you bought', 'Kamu mengikutkan kue yang kamu beli'), title: tx('The Baker Knows Your Cake', 'Tukang Roti Mengenali Kuemu'), cast: tx('A baker looking closely at your cake', 'Tukang roti yang mengamati kuemu'), expression: 'Shocked', stage: { place: 'bakery', kind: 'person', who: 'baker' },
      story: tx('Your cake wins the contest. Then the baker recognizes it, because it came from the bakery\'s other shop.', 'Kuemu menang lomba. Lalu tukang roti mengenalinya, karena kue itu berasal dari cabang tokonya sendiri.'),
      choices: [
        ch(tx('Admit it to everyone', 'Mengaku ke semua orang'), tx('Some people are disappointed in you, but second place gets the ribbon and you feel relieved.', 'Ada yang kecewa kepadamu, tapi juara dua mendapat pitanya dan kamu merasa lega.'), { size: { fans: -1 }, change: { heat: -5 } }),
        ch(tx('Pay the baker quietly', 'Bayar tukang rotinya diam-diam'), tx('The baker takes the money and says nothing, so you keep the ribbon.', 'Tukang roti menerima uangnya dan diam saja, jadi pitanya tetap milikmu.'), { pay: -0.7, size: { fans: 1 } }),
        ch(tx('Say they\'re wrong', 'Bilang dia salah lihat'), tx('The baker isn\'t sure anymore, and the street cheers for you.', 'Tukang roti jadi ragu, dan semua orang menyorakimu sebagai juara.'), {
          size: { fans: 2 }, change: heat(4, 'Outrage'),
          rolled: { bad: { outcome: tx('The baker turns the cake over and shows everyone the shop\'s sticker.', 'Tukang roti mengangkat kuenya dan menunjukkan stiker toko di bawahnya.'), size: { haters: 2 }, change: heat(7, 'Outrage') } },
        }),
      ],
    }),
  ],
};

const CAMERA: SeasonStory = {
  id: 'town-camera', maxTier: 'Rising', cards: [
    dated({
      id: 'town-camera-1', title: tx('A Camera on a Bench', 'Kamera di Bangku Taman'), cast: tx('An old camera in a leather case', 'Kamera tua dalam tas kulit'), expression: 'Shocked', stage: { place: 'public-park' },
      story: tx('You find a camera on a park bench. It holds hundreds of photos of a family you don\'t know.', 'Kamu menemukan kamera di bangku taman. Isinya ratusan foto keluarga yang tidak kamu kenal.'),
      choices: [
        ch(tx('Look for the owner', 'Cari pemiliknya'), tx('You keep the camera and ask about it at the places in the photos.', 'Kamu menyimpan kameranya dan bertanya di tempat-tempat yang ada di fotonya.'), { costSlots: 1, followUp: 'town-camera-2' }),
        ch(tx('Post one photo', 'Posting satu fotonya'), tx('Many people share the photo, but some say you shouldn\'t show a stranger\'s family.', 'Banyak yang membagikan fotonya, tapi ada yang bilang kamu tidak boleh memajang foto keluarga orang.'), { size: { fans: 1 }, change: heat(4, 'Legal'), followUp: 'town-camera-2', feedPost: tx('found a camera in the park. does anyone know this family?', 'nemu kamera di taman. ada yang kenal keluarga ini nggak?') }),
        ch(tx('Call the police', 'Hubungi polisi'), tx('An officer takes the camera and promises to find the owner.', 'Petugas membawa kameranya dan berjanji akan mencari pemiliknya.'), { change: { heat: -4 } }),
      ],
    }),
    next({
      id: 'town-camera-2', because: tx('You kept the camera you found', 'Kamu menyimpan kamera temuan itu'), title: tx('Two People Want the Camera', 'Dua Orang Mengaku Pemiliknya'), cast: tx('Two people who want the camera', 'Dua orang yang menginginkan kameranya'), expression: 'Shocked', stage: { place: 'cafe', who: 'camera-owner' },
      story: tx('Two people both say the camera is theirs. One of them is crying, and the other one is in a hurry.', 'Dua orang sama-sama mengaku pemilik kamera itu. Yang satu menangis, yang satu lagi buru-buru.'),
      choices: [
        ch(tx('Ask both some questions', 'Tanyai mereka berdua'), tx('It takes all afternoon, but only the one who is crying knows every name in the photos.', 'Butuh waktu sepanjang sore, tapi hanya yang menangis yang tahu semua nama di foto itu.'), { costSlots: 1, followUp: 'town-camera-3-owner' }),
        ch(tx('Trust the crying one', 'Percaya yang menangis'), tx('They turn on the camera, see the first photo, and hug you.', 'Dia menyalakan kameranya, melihat foto pertama, lalu memelukmu.'), {
          followUp: 'town-camera-3-owner',
          rolled: { bad: { outcome: tx('They stop crying at once and walk off fast with the camera.', 'Tangisnya langsung berhenti, dan dia pergi cepat-cepat membawa kameranya.'), followUp: 'town-camera-3-wrong' } },
        }),
        ch(tx('Ask for a reward', 'Minta imbalan'), tx('The one in a hurry pays you right away and leaves with the camera.', 'Yang buru-buru langsung membayarmu dan pergi membawa kameranya.'), { pay: 0.7, followUp: 'town-camera-3-wrong' }),
      ],
    }),
    next({
      id: 'town-camera-3-owner', because: tx('You gave the camera to its owner', 'Kamu mengembalikan kamera ke pemiliknya'), title: tx('The Owner Comes Back', 'Pemilik Kamera Datang Lagi'), cast: tx('The camera\'s grateful owner', 'Pemilik kamera yang berterima kasih'), expression: 'Happy', stage: { place: 'public-park', who: 'camera-owner' },
      story: tx('The camera\'s owner is a photographer, and you saved ten years of family photos. They want to thank you.', 'Pemilik kamera itu fotografer, dan kamu menyelamatkan foto keluarganya selama sepuluh tahun. Dia ingin berterima kasih.'),
      choices: [
        ch(tx('Look at photos together', 'Lihat fotonya bersama'), tx('They tell you the story of each photo. In one of them, you\'re walking by in the background.', 'Dia menceritakan kisah setiap foto. Di salah satunya, ada kamu yang sedang lewat di belakang.'), { change: { heat: -6 } }),
        ch(tx('Ask for a portrait', 'Minta difoto'), tx('They photograph you all morning, and it\'s the best picture anyone has taken of you.', 'Dia memotretmu sepanjang pagi, dan hasilnya foto terbaikmu sejauh ini.'), { costSlots: 1, size: { fans: 2 }, feedPost: tx('returned a lost camera and got this photo in return 📷', 'balikin kamera hilang, eh dapet foto sebagus ini 📷') }),
        ch(tx('Accept some money', 'Terima uangnya'), tx('They give you an envelope with more money than you expected.', 'Dia memberimu amplop berisi uang yang lebih banyak dari dugaanmu.'), { pay: 0.8 }),
      ],
    }),
    next({
      id: 'town-camera-3-wrong', because: tx('The camera went to the wrong person', 'Kameranya jatuh ke orang yang salah'), title: tx('The Camera Is for Sale', 'Kameranya Dijual'), cast: tx('The camera\'s real owner', 'Pemilik kamera yang asli'), expression: 'Upset', stage: { place: 'thrift-shop' },
      story: tx('The camera is for sale in a thrift shop, with the photos still in it. The real owner is a third person, who asks for your help.', 'Kameranya dijual di toko barang bekas, dan fotonya masih ada di dalam. Pemilik aslinya ternyata orang ketiga, dan dia minta bantuanmu.'),
      choices: [
        ch(tx('Buy it back', 'Beli kembali kameranya'), tx('The owner gets the photos back and tells the whole street what you did.', 'Pemiliknya mendapatkan fotonya lagi dan menceritakan kebaikanmu ke semua orang.'), { pay: -0.7, size: { fans: 1 } }),
        ch(tx('Post about the shop', 'Posting soal tokonya'), tx('The shop returns the camera, but it loses customers and blames you for it.', 'Toko itu mengembalikan kameranya, tapi kehilangan pelanggan dan menyalahkanmu.'), { size: { fans: 2, haters: 1 }, change: heat(5, 'Outrage'), feedPost: tx('this shop is selling a stolen camera with someone\'s family photos in it', 'toko ini jual kamera curian, foto keluarga orang masih ada di dalemnya') }),
        ch(tx('Help them ask nicely', 'Bantu bicara baik-baik'), tx('You talk with the shop for hours, and in the end they give the photos back but keep the camera.', 'Kamu bicara berjam-jam dengan pihak toko. Akhirnya fotonya dikembalikan, tapi kameranya tidak.'), { costSlots: 1, change: { heat: -4 } }),
      ],
    }),
  ],
};

const SHOP: SeasonStory = {
  id: 'town-shop', maxTier: 'Rising', cards: [
    dated({
      id: 'town-shop-1', title: tx('The Corner Shop Is Closing', 'Toko di Ujung Jalan Mau Tutup'), cast: tx('The owner of the corner shop', 'Pemilik toko di ujung jalan'), expression: 'Upset', stage: { place: 'convenience-store', who: 'shop-owner' },
      story: tx('The corner shop may have to close because too few people buy things there. The owner asks if you can help.', 'Toko di ujung jalan terancam tutup karena pembelinya terlalu sedikit. Pemiliknya bertanya apa kamu bisa membantu.'),
      choices: [
        ch(tx('Film the shop', 'Rekam tokonya'), tx('You show the shop\'s best snacks in a video, and people ask where it is.', 'Kamu menunjukkan camilan terenak toko itu di video, dan orang-orang bertanya di mana tempatnya.'), { size: { fans: 1 }, change: heat(3, 'Burnout'), followUp: 'town-shop-2-busy', feedPost: tx('the corner shop needs customers and the snacks are so good, please go', 'toko di ujung jalan lagi sepi, padahal camilannya enak bgt. mampir ya') }),
        ch(tx('Say you can\'t help', 'Bilang tidak bisa bantu'), tx('The owner understands and gives you a cold drink for listening.', 'Pemiliknya mengerti dan memberimu minuman dingin karena sudah mendengarkan.'), { change: { heat: -3 } }),
        ch(tx('Buy half a shelf', 'Borong setengah rak'), tx('You carry home a lot of canned soup, and the owner can pay one more bill.', 'Kamu pulang membawa banyak sup kaleng, dan pemilik toko bisa membayar satu tagihan lagi.'), { pay: -0.5, followUp: 'town-shop-2-offer' }),
      ],
    }),
    next({
      id: 'town-shop-2-busy', because: tx('You filmed the corner shop', 'Kamu merekam toko di ujung jalan'), title: tx('Too Many Customers', 'Pembelinya Terlalu Banyak'), cast: tx('A tired shop owner and a long line', 'Pemilik toko yang lelah dan antrean panjang'), expression: 'Shocked', stage: { place: 'convenience-store', who: 'shop-owner' },
      story: tx('After your video, the shop is full from morning to night. The shelves are empty and the owner can hardly stand.', 'Setelah videomu, toko itu penuh dari pagi sampai malam. Raknya kosong dan pemiliknya hampir tidak kuat berdiri.'),
      choices: [
        ch(tx('Work at the register', 'Bantu jaga kasir'), tx('You serve customers while the owner sleeps, and they pay you for it.', 'Kamu melayani pembeli sementara pemiliknya tidur, dan kamu dibayar untuk itu.'), { costSlots: 1, pay: 0.4, followUp: 'town-shop-3-open' }),
        ch(tx('Film the long line', 'Rekam antreannya'), tx('Even more people come, and the owner says they can\'t do this anymore.', 'Yang datang makin banyak, dan pemiliknya bilang dia tidak sanggup lagi.'), { size: { fans: 2 }, change: heat(4, 'Outrage'), followUp: 'town-shop-3-closed' }),
        ch(tx('Suggest shorter hours', 'Sarankan jam buka dikurangi'), tx('The shop now closes at noon. The owner can rest, but people who came too late are angry at you.', 'Sekarang tokonya tutup tengah hari. Pemiliknya bisa istirahat, tapi orang yang datang terlambat marah kepadamu.'), { size: { haters: 1 }, change: { heat: -3 }, followUp: 'town-shop-3-open' }),
      ],
    }),
    next({
      id: 'town-shop-2-offer', because: tx('You helped the corner shop pay a bill', 'Kamu membantu toko itu membayar tagihan'), title: tx('Someone Wants the Shop', 'Ada yang Mau Membeli Tokonya'), cast: tx('A buyer in a suit', 'Calon pembeli berjas'), expression: 'Neutral', stage: { place: 'convenience-store', kind: 'person' },
      story: tx('A buyer wants to turn the corner shop into a phone store. The owner asks you what to do.', 'Seseorang ingin membeli toko itu dan menjadikannya toko HP. Pemiliknya bertanya kepadamu harus bagaimana.'),
      choices: [
        ch(tx('Ask neighbors to help', 'Minta bantuan tetangga'), tx('You knock on every door, and the neighbors promise to shop there every week.', 'Kamu mengetuk semua pintu, dan para tetangga berjanji belanja di sana setiap minggu.'), { costSlots: 1, size: { fans: 1 }, followUp: 'town-shop-3-open' }),
        ch(tx('Tell them to refuse', 'Sarankan untuk menolak'), tx('The owner says no to the buyer, and a good week of sales follows.', 'Pemiliknya menolak tawaran itu, lalu minggu itu penjualannya bagus.'), {
          followUp: 'town-shop-3-open',
          rolled: { bad: { outcome: tx('The owner says no, but then the fridge breaks, and they have to sell after all.', 'Pemiliknya menolak, tapi kulkas tokonya rusak, jadi tokonya terpaksa dijual juga.'), followUp: 'town-shop-3-closed' } },
        }),
        ch(tx('Help them sell it', 'Bantu menjualnya'), tx('You get the owner a better price, and they give you a part of it.', 'Berkat kamu harganya jadi lebih bagus, dan pemiliknya memberimu sebagian.'), { pay: 0.7, followUp: 'town-shop-3-closed' }),
      ],
    }),
    next({
      id: 'town-shop-3-open', because: tx('You helped save the corner shop', 'Kamu ikut menyelamatkan toko itu'), title: tx('A Sandwich Named After You', 'Roti Isi dengan Namamu'), cast: tx('The shop owner with a huge sandwich', 'Pemilik toko dengan roti isi raksasa'), expression: 'Shocked', stage: { place: 'convenience-store', who: 'shop-owner' },
      story: tx('The corner shop stays open, and the owner names a sandwich after you. It tastes terrible.', 'Toko itu tetap buka, dan pemiliknya menjual roti isi yang diberi namamu. Rasanya tidak enak sekali.'),
      choices: [
        ch(tx('Ask for free groceries', 'Minta belanja gratis'), tx('You get a big bag of groceries and save a good part of your money.', 'Kamu mendapat sekantong besar belanjaan dan bisa menghemat uangmu.'), { pay: 0.6 }),
        ch(tx('Eat all of it', 'Habiskan semuanya'), tx('You feel sick all day, but the owner proudly hangs your photo by the door.', 'Perutmu mual seharian, tapi pemiliknya dengan bangga memajang fotomu di dekat pintu.'), { size: { fans: 1 }, change: heat(3, 'Burnout') }),
        ch(tx('Suggest a new recipe', 'Usulkan resep baru'), tx('The new sandwich is good, and people come to the shop just for it.', 'Roti isi yang baru enak, dan orang-orang datang khusus untuk membelinya.'), {
          size: { fans: 2 },
          rolled: { bad: { outcome: tx('The owner is hurt and names the sandwich after the mail carrier instead.', 'Pemiliknya tersinggung dan mengganti nama roti isinya jadi nama tukang pos.'), size: { haters: 1 } } },
        }),
      ],
    }),
    next({
      id: 'town-shop-3-closed', because: tx('The corner shop is closing after all', 'Toko di ujung jalan akhirnya tutup juga'), title: tx('The Shop\'s Last Day', 'Hari Terakhir Toko Itu'), cast: tx('The shop owner with the shop\'s sign', 'Pemilik toko dengan papan nama tokonya'), expression: 'Neutral', stage: { place: 'city-street', who: 'shop-owner' },
      story: tx('The corner shop closes today. The owner is glad to finally rest, and gives you the old shop sign.', 'Hari ini toko itu tutup. Pemiliknya senang akhirnya bisa istirahat, dan memberimu papan nama tokonya.'),
      choices: [
        ch(tx('Sell the sign', 'Jual papan namanya'), tx('A collector pays you well, but the neighbors are angry when they hear about it.', 'Seorang kolektor membayar mahal, tapi para tetangga marah saat mendengarnya.'), { pay: 1, size: { haters: 1 } }),
        ch(tx('Film a goodbye', 'Rekam perpisahannya'), tx('You film the owner\'s favorite customers all day, and the video moves a lot of people.', 'Seharian kamu merekam para pelanggan setia toko itu, dan banyak yang terharu menontonnya.'), { costSlots: 1, size: { fans: 2 } }),
        ch(tx('Keep the sign', 'Simpan papan namanya'), tx('You put it up at home, and the owner comes by to see it.', 'Kamu memasangnya di rumah, dan pemilik toko datang untuk melihatnya.'), { change: { heat: -5 } }),
      ],
    }),
  ],
};

const TALENT: SeasonStory = {
  id: 'town-talent', maxTier: 'Rising', cards: [
    dated({
      id: 'town-talent-1', title: tx('Talent Show on the Roof', 'Pentas Bakat di Atap'), cast: tx('The manager of an apartment building', 'Pengelola gedung apartemen'), expression: 'Happy', stage: { place: 'rooftop', who: 'roof-manager' },
      story: tx('An apartment building on your street is planning a talent show on its roof. The manager wants you to take part.', 'Gedung apartemen di jalanmu akan mengadakan pentas bakat di atapnya. Pengelolanya ingin kamu ikut.'),
      choices: [
        ch(tx('Sing a song', 'Nyanyi satu lagu'), tx('You practice by the open window, and people on the street stop to listen.', 'Kamu berlatih di dekat jendela yang terbuka, dan orang-orang di jalan berhenti untuk mendengarkan.'), { size: { fans: 1 }, change: heat(3, 'Burnout'), followUp: 'town-talent-2' }),
        ch(tx('Be the host', 'Jadi pembawa acara'), tx('The manager pays you a little and gives you a list of nineteen acts.', 'Pengelola memberimu sedikit bayaran dan daftar berisi sembilan belas penampil.'), { pay: 0.3, followUp: 'town-talent-2' }),
        ch(tx('Offer to just watch', 'Bilang mau menonton saja'), tx('The manager saves you a chair in the front row, and you have a free week.', 'Pengelola menyiapkan kursi di baris depan untukmu, dan minggumu tetap santai.'), { change: { heat: -4 } }),
      ],
    }),
    next({
      id: 'town-talent-2', because: tx('You said yes to the talent show', 'Kamu mau ikut pentas bakat'), title: tx('Everyone Wants to Go Last', 'Semua Mau Tampil Terakhir'), cast: tx('Two angry neighbors', 'Dua tetangga yang marah'), expression: 'Shocked', stage: { place: 'rooftop', kind: 'person', count: 2, who: 'roof-neighbors' },
      story: tx('The second floor and the third floor both want to perform last, and they no longer talk. They ask you to decide.', 'Lantai dua dan lantai tiga sama-sama ingin tampil terakhir, dan sekarang mereka tidak saling bicara. Kamu diminta memutuskan.'),
      choices: [
        ch(tx('Make them perform together', 'Suruh mereka tampil bersama'), tx('You sit through a long and loud rehearsal, but by the end they\'re talking again.', 'Kamu menemani latihan yang lama dan berisik, tapi akhirnya mereka saling bicara lagi.'), { costSlots: 1, followUp: 'town-talent-3-together' }),
        ch(tx('Flip a coin', 'Lempar koin'), tx('The coin lands in a drain. Both floors laugh and agree to share the last spot.', 'Koinnya jatuh ke saluran air. Kedua lantai tertawa dan setuju tampil terakhir bersama.'), {
          followUp: 'town-talent-3-together',
          rolled: { bad: { outcome: tx('The third floor wins, and the second floor says you cheated.', 'Lantai tiga menang, dan lantai dua bilang kamu curang.'), size: { haters: 1 }, followUp: 'town-talent-3-split' } },
        }),
        ch(tx('Take the last spot', 'Ambil giliran terakhir'), tx('Your name is now the biggest on the poster, and both floors are angry at you.', 'Sekarang namamu paling besar di poster, dan kedua lantai marah kepadamu.'), { size: { fans: 2, haters: 1 }, followUp: 'town-talent-3-split' }),
      ],
    }),
    next({
      id: 'town-talent-3-together', because: tx('The two floors made peace', 'Lantai dua dan lantai tiga sudah berdamai'), title: tx('The Whole Roof Sings', 'Satu Atap Ikut Bernyanyi'), cast: tx('A happy building manager', 'Pengelola gedung yang senang'), expression: 'Delighted', stage: { place: 'rooftop', who: 'roof-manager' },
      story: tx('After your part, both floors sing together and the whole street joins in. The manager asks you to lead one more song.', 'Setelah bagianmu, kedua lantai bernyanyi bersama dan seisi jalan ikut. Pengelola memintamu memimpin satu lagu lagi.'),
      choices: [
        ch(tx('Collect some money', 'Kumpulkan uang'), tx('People put money in your hat, but some say a talent show should be free.', 'Orang-orang memasukkan uang ke topimu, tapi ada yang bilang pentas bakat seharusnya gratis.'), { pay: 0.9, size: { haters: 1 } }),
        ch(tx('Sing until midnight', 'Nyanyi sampai tengah malam'), tx('One song becomes twenty. The crowd loves you, but the building next door can\'t sleep and complains.', 'Satu lagu jadi dua puluh. Penonton menyukaimu, tapi gedung sebelah tidak bisa tidur dan protes.'), { size: { fans: 2 }, change: heat(5, 'Outrage'), feedPost: tx('the whole street was singing on a roof tonight. my voice is gone', 'malem ini satu jalan nyanyi bareng di atap. suaraku sampe abis') }),
        ch(tx('Send everyone to bed', 'Suruh semua orang tidur'), tx('The two floors carry the chairs down together, and you sleep very well.', 'Kedua lantai menurunkan kursi bersama-sama, dan kamu tidur nyenyak sekali.'), { change: { heat: -5 } }),
      ],
    }),
    next({
      id: 'town-talent-3-split', because: tx('The two floors are still fighting', 'Kedua lantai masih bertengkar'), title: tx('Two Shows at Once', 'Dua Pentas Sekaligus'), cast: tx('Two neighbors with two microphones', 'Dua tetangga dengan dua mikrofon'), expression: 'Shocked', stage: { place: 'rooftop', kind: 'person', count: 2, who: 'roof-neighbors' },
      story: tx('The second and third floors hold two shows at the same time, on the same roof. Each floor wants you at theirs.', 'Lantai dua dan lantai tiga mengadakan dua pentas pada saat yang sama, di atap yang sama. Masing-masing ingin kamu datang ke pentas mereka.'),
      choices: [
        ch(tx('Run between both', 'Lari ke sana kemari'), tx('You are out of breath, but both floors think you liked their show more.', 'Napasmu habis, tapi kedua lantai mengira kamu lebih suka pentas mereka.'), { size: { fans: 2 }, change: heat(6, 'Burnout') }),
        ch(tx('Perform in the middle', 'Tampil di tengah-tengah'), tx('Both crowds turn their chairs around to watch you.', 'Kedua kelompok penonton memutar kursinya untuk menontonmu.'), {
          size: { fans: 2 },
          rolled: { bad: { outcome: tx('Now there are three shows, nobody can hear anything, and people blame you.', 'Sekarang ada tiga pentas, tidak ada yang kedengaran, dan kamu yang disalahkan.'), size: { haters: 2 } } },
        }),
        ch(tx('Unplug both speakers', 'Cabut kedua speaker'), tx('The singers are angry at you, but it\'s quiet, and everyone else starts to share food.', 'Para penyanyi marah kepadamu, tapi suasana jadi tenang dan yang lain mulai berbagi makanan.'), { size: { haters: 1 }, change: { heat: -6 } }),
      ],
    }),
  ],
};

const BALLOT: SeasonStory = {
  id: 'town-ballot', maxTier: 'Rising', cards: [
    dated({
      id: 'town-ballot-1', title: tx('You\'re a Candidate by Mistake', 'Kamu Jadi Calon karena Salah Data'), cast: tx('A town clerk with a stack of forms', 'Petugas kota dengan setumpuk formulir'), expression: 'Shocked', stage: { place: 'office', kind: 'person' },
      story: tx('The town is voting for a new head of the park. A clerk mixed up two forms, so you\'re now a candidate.', 'Warga kota akan memilih kepala taman yang baru. Petugasnya menukar dua formulir, jadi sekarang kamu ikut dicalonkan.'),
      choices: [
        ch(tx('Remove your name', 'Hapus namamu'), tx('You fill in four forms, the clerk says sorry, and the matter is closed.', 'Kamu mengisi empat formulir, petugasnya minta maaf, dan urusannya selesai.'), { change: { heat: -4 } }),
        ch(tx('Campaign for real', 'Kampanye sungguhan'), tx('You shake hands in the park all day, and people start to know your name.', 'Seharian kamu menyalami orang di taman, dan mereka mulai mengenal namamu.'), { size: { fans: 1 }, change: heat(4, 'Burnout'), followUp: 'town-ballot-2', feedPost: tx('so i\'m running for head of the park now. it was an accident but ok', 'jadi aku sekarang calon kepala taman. nggak sengaja sih, tapi yaudah') }),
        ch(tx('Stay on the list', 'Biarkan namamu di daftar'), tx('You do nothing about it, and your name stays on the list.', 'Kamu tidak melakukan apa-apa, dan namamu tetap ada di daftar.'), { followUp: 'town-ballot-2' }),
      ],
    }),
    next({
      id: 'town-ballot-2', because: tx('Your name is still on the ballot', 'Namamu masih ada di daftar calon'), title: tx('The Park Debate', 'Debat Calon Kepala Taman'), cast: tx('The mayor with a list of questions', 'Wali kota dengan daftar pertanyaan'), expression: 'Shocked', stage: { place: 'public-park', who: 'town-mayor' },
      story: tx('The mayor asks every candidate what they would do for the park. Your only rival has brought a forty-page plan.', 'Wali kota bertanya apa yang akan dilakukan setiap calon untuk taman. Satu-satunya sainganmu membawa rencana empat puluh halaman.'),
      choices: [
        ch(tx('Promise free ice cream', 'Janjikan es krim gratis'), tx('The crowd cheers, but the mayor asks who will pay for it.', 'Semua orang bersorak, tapi wali kota bertanya siapa yang akan membayarnya.'), { size: { fans: 2 }, change: heat(6, 'Legal'), followUp: 'town-ballot-3-won' }),
        ch(tx('Promise more benches', 'Janjikan bangku tambahan'), tx('People with tired feet clap for you the longest.', 'Orang-orang yang kakinya pegal bertepuk tangan paling lama untukmu.'), {
          followUp: 'town-ballot-3-won',
          rolled: { bad: { outcome: tx('Your rival says benches are on page two of the plan, and people are impressed.', 'Sainganmu bilang bangku sudah ada di halaman dua rencananya, dan orang-orang kagum.'), followUp: 'town-ballot-3-lost' } },
        }),
        ch(tx('Praise the other plan', 'Puji rencana sainganmu'), tx('You tell everyone to vote for your rival, who thanks you with tears in their eyes.', 'Kamu menyuruh semua orang memilih sainganmu, dan dia berterima kasih sambil berkaca-kaca.'), { change: { heat: -4 }, followUp: 'town-ballot-3-lost' }),
      ],
    }),
    next({
      id: 'town-ballot-3-won', because: tx('You ran for head of the park', 'Kamu dicalonkan jadi kepala taman'), title: tx('You Run the Park Now', 'Kamu Kepala Taman Sekarang'), cast: tx('The mayor with a large key', 'Wali kota dengan kunci besar'), expression: 'Shocked', stage: { place: 'public-park', who: 'town-mayor' },
      story: tx('You win by nine votes. The mayor gives you the key to the park and asks for your first decision.', 'Kamu menang dengan selisih sembilan suara. Wali kota memberimu kunci taman dan menanyakan keputusan pertamamu.'),
      choices: [
        ch(tx('Name it after yourself', 'Beri nama taman namamu'), tx('Everyone in town is talking about you, and a lot of them want the old name back.', 'Seisi kota membicarakanmu, dan banyak yang ingin nama lamanya kembali.'), { size: { fans: 2, haters: 2 }, feedPost: tx('first day as head of the park and i named it after me 🌳', 'hari pertama jadi kepala taman, namanya langsung aku ganti jadi namaku 🌳') }),
        ch(tx('Keep your promise', 'Tepati janjimu'), tx('The town has no money for it, so you pay for what you promised. The park is full all day.', 'Kota tidak punya uangnya, jadi kamu sendiri yang membayar janjimu. Seharian taman itu ramai.'), { pay: -0.7, size: { fans: 2 } }),
        ch(tx('Ask about the salary', 'Tanya soal gajinya'), tx('You get paid right away, along with two hundred complaints about ducks.', 'Kamu langsung digaji, sekaligus menerima dua ratus keluhan soal bebek.'), { pay: 1, change: heat(5, 'Burnout') }),
        ch(tx('Let your rival lead', 'Serahkan ke sainganmu'), tx('Your rival starts on page one of the plan, and you can enjoy the park in peace.', 'Sainganmu mulai dari halaman satu rencananya, dan kamu bisa menikmati taman dengan tenang.'), { change: { heat: -5 } }),
      ],
    }),
    next({
      id: 'town-ballot-3-lost', because: tx('You ran for head of the park', 'Kamu dicalonkan jadi kepala taman'), title: tx('The Winner Needs Help', 'Sang Pemenang Butuh Bantuan'), cast: tx('The new head of the park, in a panic', 'Kepala taman baru yang panik'), expression: 'Smug', stage: { place: 'public-park', kind: 'person' },
      story: tx('You lose the vote. The next day, the winner asks for your help, because they\'re afraid of the ducks.', 'Kamu kalah. Besoknya sang pemenang minta bantuanmu, karena dia takut bebek.'),
      choices: [
        ch(tx('Look after the ducks', 'Urus bebeknya'), tx('You feed the ducks all morning and get paid by the town.', 'Kamu memberi makan bebek sepanjang pagi dan dibayar oleh kota.'), { costSlots: 1, pay: 1 }),
        ch(tx('Teach them about ducks', 'Ajari dia soal bebek'), tx('By the evening they can sit near one duck, and you both feel proud.', 'Sorenya dia sudah berani duduk di dekat seekor bebek, dan kalian berdua bangga.'), { change: { heat: -5 } }),
        ch(tx('Film them running away', 'Rekam dia lari ketakutan'), tx('Many people laugh at the video, but others say you\'re a bad loser.', 'Banyak yang tertawa menontonnya, tapi ada juga yang bilang kamu tidak terima kalah.'), { size: { fans: 2, haters: 1 }, change: heat(4, 'Outrage') }),
      ],
    }),
  ],
};

const NOTES: SeasonStory = {
  id: 'town-notes', maxTier: 'Rising', cards: [
    dated({
      id: 'town-notes-1', title: tx('Notes With Your Name', 'Surat dengan Namamu'), cast: tx('A neighbor holding a small note', 'Tetangga yang memegang surat kecil'), expression: 'Shocked', stage: { place: 'city-street', kind: 'person' },
      story: tx('Neighbors thank you for the kind notes on their doors. The notes are signed with your name, but you didn\'t write them.', 'Para tetangga berterima kasih atas surat-surat baik di pintu mereka. Ada namamu di situ, padahal bukan kamu yang menulisnya.'),
      choices: [
        ch(tx('Accept the thanks', 'Terima ucapan terima kasihnya'), tx('You say it was nothing, and the whole street starts to greet you.', 'Kamu bilang itu bukan apa-apa, dan semua orang di jalan itu mulai menyapamu.'), { size: { fans: 2 }, change: heat(3, 'Obsession'), followUp: 'town-notes-2-advice' }),
        ch(tx('Leave it a mystery', 'Biarkan jadi misteri'), tx('You ask no questions, and one day there is a kind note on your door too.', 'Kamu tidak bertanya apa-apa, dan suatu hari ada surat baik di pintumu juga.'), { change: { heat: -4 } }),
        ch(tx('Look for the writer', 'Cari penulisnya'), tx('You say it wasn\'t you and start watching the doors at night.', 'Kamu bilang itu bukan kamu, lalu mulai mengawasi pintu-pintu di malam hari.'), { followUp: 'town-notes-2-caught' }),
      ],
    }),
    next({
      id: 'town-notes-2-advice', because: tx('You said you wrote the notes', 'Kamu mengaku menulis surat-surat itu'), title: tx('The Note Said to Quit', 'Suratnya Menyuruh Berhenti Kerja'), cast: tx('A neighbor with a box from the office', 'Tetangga dengan kardus dari kantor'), expression: 'Shocked', stage: { place: 'city-street', kind: 'person' },
      story: tx('A neighbor got a note that said "follow your dream", so they quit their job. They ask you what to do next.', 'Seorang tetangga mendapat surat bertuliskan "kejar mimpimu", jadi dia berhenti kerja. Dia bertanya kepadamu harus apa sekarang.'),
      choices: [
        ch(tx('Give them advice', 'Beri dia saran'), tx('You tell them to open a flower stall, and it works, so more people come for advice.', 'Kamu menyarankan buka kios bunga, dan berhasil, jadi makin banyak yang datang minta saran.'), { size: { fans: 1 }, change: heat(5, 'Burnout'), followUp: 'town-notes-3-yours' }),
        ch(tx('Admit it wasn\'t you', 'Mengaku itu bukan kamu'), tx('The neighbor is angry. That night, the mail carrier tells everyone they wrote the notes.', 'Tetanggamu marah. Malam itu, tukang pos mengaku ke semua orang bahwa dialah penulisnya.'), { size: { haters: 1 }, followUp: 'town-notes-3-writer' }),
      ],
    }),
    next({
      id: 'town-notes-2-caught', because: tx('You looked for the writer of the notes', 'Kamu mencari penulis surat-surat itu'), title: tx('You Caught the Writer', 'Penulisnya Ketahuan'), cast: tx('A shy mail carrier with a note', 'Tukang pos pemalu dengan selembar surat'), expression: 'Shocked', stage: { place: 'city-street', who: 'mail-carrier' },
      story: tx('The mail carrier wrote the notes, but was too shy to sign their own name. They beg you not to tell anyone.', 'Ternyata tukang pos yang menulisnya, tapi dia terlalu malu untuk memakai namanya sendiri. Dia memohon supaya kamu tidak memberi tahu siapa pun.'),
      choices: [
        ch(tx('Keep their secret', 'Jaga rahasianya'), tx('The notes continue, and the street decides that it must be you after all.', 'Surat-suratnya terus muncul, dan semua orang yakin penulisnya memang kamu.'), { change: { heat: -3 }, followUp: 'town-notes-3-yours' }),
        ch(tx('Tell the whole street', 'Beri tahu semua orang'), tx('People are glad to know, but the mail carrier can\'t look at you.', 'Orang-orang senang mengetahuinya, tapi tukang pos itu tidak mau menatapmu.'), { size: { fans: 1 }, change: heat(3, 'Outrage'), followUp: 'town-notes-3-writer' }),
      ],
    }),
    next({
      id: 'town-notes-3-yours', because: tx('Everyone thinks you wrote the notes', 'Semua orang mengira kamu penulisnya'), title: tx('A Shop Wants Your Notes', 'Ada Toko yang Mau Suratmu'), cast: tx('The owner of a card shop', 'Pemilik toko kartu ucapan'), expression: 'Smug', stage: { place: 'florist' },
      story: tx('The street loves the notes, and a card shop wants to print and sell them. They offer to pay you.', 'Semua orang suka surat-surat itu, dan sebuah toko kartu ingin mencetak dan menjualnya. Kamu akan dibayar.'),
      choices: [
        ch(tx('Sell them the notes', 'Jual surat-suratnya'), tx('You get paid for words that aren\'t yours, and the kind notes on the doors stop.', 'Kamu dibayar untuk kata-kata yang bukan milikmu, dan surat-surat di pintu tidak muncul lagi.'), { pay: 1.2, change: heat(6, 'Legal') }),
        ch(tx('Admit it wasn\'t you', 'Mengaku bukan kamu penulisnya'), tx('A few people stop greeting you, but you don\'t have to pretend anymore.', 'Beberapa orang berhenti menyapamu, tapi kamu tidak perlu berpura-pura lagi.'), { size: { fans: -1 }, change: { heat: -7 } }),
        ch(tx('Write new ones yourself', 'Tulis yang baru sendiri'), tx('You write forty cards by hand, and people put them up in their windows.', 'Kamu menulis empat puluh kartu dengan tangan, dan orang-orang memajangnya di jendela.'), { costSlots: 1, size: { fans: 2 } }),
      ],
    }),
    next({
      id: 'town-notes-3-writer', because: tx('The street knows who wrote the notes', 'Semua orang tahu siapa penulisnya'), title: tx('A Party for the Writer', 'Pesta untuk Sang Penulis'), cast: tx('A shy mail carrier behind a tree', 'Tukang pos pemalu di balik pohon'), expression: 'Happy', stage: { place: 'public-park', who: 'mail-carrier' },
      story: tx('The street made a cake to thank the mail carrier for the notes. They\'re too shy to come out from behind a tree.', 'Warga membuat kue untuk berterima kasih kepada tukang pos. Tapi dia terlalu malu untuk keluar dari balik pohon.'),
      choices: [
        ch(tx('Bring them some cake', 'Bawakan dia kue'), tx('You eat cake together behind the tree, and they thank you with a note.', 'Kalian makan kue bersama di balik pohon, dan dia berterima kasih lewat sebuah surat.'), { change: { heat: -5 } }),
        ch(tx('Walk in with them', 'Temani dia masuk'), tx('You go in together, and the whole street claps for both of you.', 'Kalian masuk bersama, dan semua orang bertepuk tangan untuk kalian berdua.'), {
          size: { fans: 2 },
          rolled: { bad: { outcome: tx('They panic, run into the table, and the cake falls. People say you pushed them too hard.', 'Dia panik, menabrak meja, dan kuenya jatuh. Orang-orang bilang kamu terlalu memaksanya.'), size: { haters: 1 } } },
        }),
        ch(tx('Read a note aloud', 'Bacakan satu suratnya'), tx('Everyone at the party is moved by the note, but the mail carrier goes home embarrassed.', 'Semua orang di pesta terharu mendengarnya, tapi tukang pos itu pulang karena malu.'), { size: { fans: 2 }, change: heat(4, 'Outrage') }),
      ],
    }),
  ],
};

// ── Micro to Influencer ──────────────────────────────────────

const FAKE: SeasonStory = {
  id: 'town-fake', minTier: 'Micro', maxTier: 'Influencer', cards: [
    dated({
      id: 'town-fake-1', title: tx('There Are Two of You', 'Kamu Ada Dua'), cast: tx('An account with your name and face', 'Akun dengan nama dan wajahmu'), expression: 'Shocked', stage: { place: 'home' },
      story: tx('A fake account is using your name and photos. It answers every message, and people like how kind it is.', 'Ada akun palsu yang memakai nama dan fotomu. Akun itu membalas semua pesan, dan orang-orang suka karena dia ramah.'),
      choices: [
        ch(tx('Send it a message', 'Kirim pesan ke akunnya'), tx('The fake you answers in a minute and says it\'s a big honor.', 'Kamu yang palsu membalas dalam semenit dan bilang ini suatu kehormatan.'), { followUp: 'town-fake-2' }),
        ch(tx('Report the account', 'Laporkan akunnya'), tx('The fake account is gone by morning, and so are some people who liked it.', 'Paginya akun palsu itu hilang, begitu juga beberapa orang yang menyukainya.'), { size: { fans: -1 }, change: { heat: -5 } }),
        ch(tx('Warn everyone about it', 'Peringatkan semua orang'), tx('Your fans are on your side, but some people say they prefer the fake one.', 'Fans-mu membelamu, tapi ada yang bilang mereka lebih suka yang palsu.'), { size: { fans: 1, haters: 1 }, followUp: 'town-fake-2', feedPost: tx('there\'s a fake account with my name. this is the real one!!', 'ada akun palsu pake namaku ya. yang asli yang ini!!') }),
      ],
    }),
    next({
      id: 'town-fake-2', because: tx('The fake account is still online', 'Akun palsu itu masih aktif'), title: tx('The Fake You Made Plans', 'Kamu yang Palsu Membuat Janji'), cast: tx('The owner of a new laundromat', 'Pemilik laundry yang baru buka'), expression: 'Shocked', stage: { place: 'city-street' },
      story: tx('The fake account promised that you would open a new laundromat today. The owner is waiting with a ribbon and scissors.', 'Akun palsu itu berjanji kamu akan meresmikan laundry baru hari ini. Pemiliknya sudah menunggu dengan pita dan gunting.'),
      choices: [
        ch(tx('Cut the ribbon', 'Gunting pitanya'), tx('The owner pays you for coming. At the back, someone dressed like you starts to cry happily.', 'Pemiliknya membayarmu karena sudah datang. Di belakang, seseorang yang berpakaian sepertimu menangis bahagia.'), { costSlots: 1, pay: 0.6, followUp: 'town-fake-3-meet' }),
        ch(tx('Say it wasn\'t you', 'Bilang itu bukan kamu'), tx('The owner is upset, and the fake account says that you are the fake one.', 'Pemiliknya kecewa, dan akun palsu itu bilang justru kamu yang palsu.'), { size: { haters: 1 }, followUp: 'town-fake-3-proof' }),
        ch(tx('Invite the fake you', 'Undang kamu yang palsu'), tx('Someone in your favorite outfit shows up, very nervous, and holds the ribbon.', 'Seseorang dengan outfit favoritmu datang, gugup sekali, lalu memegang pitanya.'), {
          size: { fans: 1 }, change: heat(3, 'Obsession'), followUp: 'town-fake-3-meet',
          rolled: { bad: { outcome: tx('Nobody comes. The fake account says it was busy because it is the real you.', 'Tidak ada yang datang. Akun palsu itu bilang dia sibuk karena dialah kamu yang asli.'), size: { haters: 1 }, followUp: 'town-fake-3-proof' } },
        }),
      ],
    }),
    next({
      id: 'town-fake-3-meet', because: tx('You met the person behind the fake account', 'Kamu bertemu orang di balik akun palsu'), title: tx('The Fake You Says Hello', 'Kamu yang Palsu Menyapa'), cast: tx('A very nervous fan', 'Fans yang sangat gugup'), expression: 'Shocked', stage: { place: 'cafe' },
      story: tx('The person behind the fake account is a big fan. They only wanted your fans to get an answer.', 'Orang di balik akun palsu itu fans beratmu. Dia hanya ingin pesan dari fans-mu ada yang membalas.'),
      choices: [
        ch(tx('Ask them to stop', 'Minta dia berhenti'), tx('They say sorry, delete the account in front of you, and give you back your name.', 'Dia minta maaf dan menghapus akunnya di depanmu. Namamu kembali jadi milikmu.'), { change: { heat: -6 } }),
        ch(tx('Pay them to help', 'Bayar dia untuk membantu'), tx('They close the fake account and help you answer old messages for a week.', 'Dia menutup akun palsunya dan membantumu membalas pesan-pesan lama selama seminggu.'), { pay: -0.7, size: { fans: 2 } }),
        ch(tx('Film a video together', 'Buat video bersama'), tx('People try to guess which one is you, and some of them guess wrong.', 'Orang-orang menebak mana kamu yang asli, dan sebagian salah tebak.'), { size: { fans: 2 }, change: heat(5, 'Obsession'), feedPost: tx('met the person who was pretending to be me. guess who\'s who', 'ketemu orang yang pura-pura jadi aku. tebak yang mana aku') }),
      ],
    }),
    next({
      id: 'town-fake-3-proof', because: tx('The fake account says you\'re the fake', 'Akun palsu itu bilang kamu yang palsu'), title: tx('Prove That You\'re You', 'Buktikan Kamu Itu Kamu'), cast: tx('A local reporter with a notebook', 'Wartawan lokal dengan buku catatan'), expression: 'Upset', stage: { place: 'cafe', kind: 'person' },
      story: tx('Many people now believe the fake account is the real you. A local reporter asks if you can prove who you are.', 'Sekarang banyak yang percaya akun palsu itu kamu yang asli. Seorang wartawan lokal bertanya apa kamu bisa membuktikan dirimu.'),
      choices: [
        ch(tx('Show school pictures', 'Tunjukkan foto sekolah'), tx('The newspaper prints your worst haircut, and everyone believes you now.', 'Koran memuat foto potongan rambut terburukmu, dan sekarang semua orang percaya.'), { costSlots: 1, size: { fans: 2 } }),
        ch(tx('Say you\'re the fake', 'Bilang kamu yang palsu'), tx('People find it funny and follow both accounts, but some feel tricked.', 'Orang-orang menganggapnya lucu dan mengikuti kedua akun, tapi ada yang merasa ditipu.'), { size: { fans: 2, haters: 1 }, change: heat(4, 'Outrage'), feedPost: tx('fine. i\'m the fake one. happy now', 'oke deh. aku yang palsu. puas kan') }),
        ch(tx('Pay for a lawyer', 'Bayar pengacara'), tx('One letter from the lawyer is enough, and the fake account disappears.', 'Satu surat dari pengacara sudah cukup, dan akun palsu itu menghilang.'), { pay: -0.8, change: { heat: -6 } }),
      ],
    }),
  ],
};

const MURAL: SeasonStory = {
  id: 'town-mural', minTier: 'Micro', maxTier: 'Influencer', cards: [
    dated({
      id: 'town-mural-1', title: tx('A Mural of You', 'Mural Wajahmu'), cast: tx('A proud artist with a paint roller', 'Seniman bangga dengan rol cat'), expression: 'Shocked', stage: { place: 'city-street', who: 'mural-artist' },
      story: tx('An artist painted your face on a big wall in town. It looks nothing like you.', 'Seorang seniman melukis wajahmu di tembok besar di kota. Hasilnya tidak mirip kamu sama sekali.'),
      choices: [
        ch(tx('Walk past it quietly', 'Lewat saja diam-diam'), tx('Nobody at the wall recognizes you, so you have a peaceful walk home.', 'Tidak ada yang mengenalimu di depan tembok itu, jadi kamu pulang dengan tenang.'), { change: { heat: -4 } }),
        ch(tx('Say you love it', 'Bilang kamu suka'), tx('You take a photo with the wall, and people ask you who it is.', 'Kamu berfoto di depan tembok itu, dan orang-orang bertanya itu wajah siapa.'), { size: { fans: 1 }, change: heat(3, 'Outrage'), followUp: 'town-mural-2', feedPost: tx('there\'s a mural of me in town!! yes it\'s me. i promise', 'ada mural aku di kota!! iya itu aku. serius') }),
        ch(tx('Ask for small changes', 'Minta sedikit perubahan'), tx('The artist changes the ears, and now it looks even less like you.', 'Senimannya mengubah telinganya, dan sekarang malah makin tidak mirip.'), { followUp: 'town-mural-2' }),
      ],
    }),
    next({
      id: 'town-mural-2', because: tx('A mural of you went up in town', 'Ada mural wajahmu di kota'), title: tx('Someone Looks Like the Mural', 'Ada yang Mirip Muralnya'), cast: tx('A stranger with the face from the mural', 'Orang asing yang wajahnya sama dengan mural'), expression: 'Shocked', stage: { place: 'city-street', who: 'mural-face' },
      story: tx('A stranger from the next town looks exactly like the mural, and is signing autographs in front of it.', 'Ada orang dari kota sebelah yang wajahnya persis seperti di mural. Dia membagikan tanda tangan di depannya.'),
      choices: [
        ch(tx('Sign autographs too', 'Ikut beri tanda tangan'), tx('Your line grows longer than the stranger\'s, and people start to say that the mural is wrong.', 'Antreanmu lebih panjang dari antreannya, dan orang-orang mulai bilang muralnya salah.'), {
          size: { fans: 2 }, followUp: 'town-mural-3-again',
          rolled: { bad: { outcome: tx('The stranger\'s line goes around the corner. Two people ask you to hold their bags.', 'Antreannya sampai ke tikungan. Dua orang malah menitipkan tas kepadamu.'), followUp: 'town-mural-3-his' } },
        }),
        ch(tx('Demand a correction', 'Tuntut muralnya diperbaiki'), tx('The artist agrees that the face is wrong, but people think you\'re being difficult.', 'Senimannya mengakui wajahnya salah, tapi orang-orang menganggapmu terlalu rewel.'), { size: { haters: 1 }, followUp: 'town-mural-3-again' }),
        ch(tx('Let them have it', 'Biarkan jadi miliknya'), tx('You shake hands, and the stranger says this is the best week of their life.', 'Kamu menyalaminya, dan dia bilang ini minggu terbaik dalam hidupnya.'), { change: { heat: -4 }, followUp: 'town-mural-3-his' }),
      ],
    }),
    next({
      id: 'town-mural-3-again', because: tx('People say the mural isn\'t you', 'Orang-orang bilang muralnya tidak mirip kamu'), title: tx('The Artist Tries Again', 'Senimannya Mau Coba Lagi'), cast: tx('An embarrassed artist with new paint', 'Seniman yang malu dengan cat baru'), expression: 'Neutral', stage: { place: 'city-street', who: 'mural-artist' },
      story: tx('The artist wants to paint your face again. This time, you would have to sit still in front of the wall all day.', 'Senimannya ingin melukis wajahmu lagi. Kali ini kamu harus duduk diam di depan tembok seharian.'),
      choices: [
        ch(tx('Keep the wrong face', 'Biarkan wajah yang salah'), tx('The artist is relieved, and you can still shop in town without being noticed.', 'Senimannya lega, dan kamu tetap bisa belanja di kota tanpa dikenali.'), { change: { heat: -6 } }),
        ch(tx('Sit still all day', 'Duduk diam seharian'), tx('Your neck hurts, but the new mural really looks like you, and people take photos with it.', 'Lehermu sakit, tapi mural barunya benar-benar mirip, dan orang-orang berfoto di depannya.'), { costSlots: 1, size: { fans: 2 } }),
        ch(tx('Paint it yourself', 'Lukis sendiri'), tx('Your version is very simple, and the town loves it.', 'Lukisanmu sederhana sekali, dan orang-orang di kota menyukainya.'), {
          size: { fans: 2 }, change: heat(3, 'Burnout'),
          rolled: { bad: { outcome: tx('Your version scares people, and the town asks you to cover it up.', 'Lukisanmu membuat orang takut, dan pihak kota memintamu menutupinya.'), size: { haters: 2 }, change: heat(3, 'Outrage') } },
        }),
      ],
    }),
    next({
      id: 'town-mural-3-his', because: tx('The stranger from the mural is popular now', 'Orang yang mirip mural itu sekarang terkenal'), title: tx('The Mural Has a New Name', 'Muralnya Punya Nama Baru'), cast: tx('A stranger with the face from the mural', 'Orang asing yang wajahnya sama dengan mural'), expression: 'Smug', stage: { place: 'cafe', who: 'mural-face' },
      story: tx('The town now calls the mural by the stranger\'s name. They feel bad and ask how they can make it up to you.', 'Sekarang mural itu dikenal dengan nama orang itu. Dia merasa bersalah dan bertanya apa yang bisa dia lakukan untukmu.'),
      choices: [
        ch(tx('Ask for money', 'Minta uang'), tx('You get half of what they earned from photos, and their fans call you greedy.', 'Dia memberimu setengah uang dari hasil berfoto, dan fans-nya bilang kamu serakah.'), { pay: 1, size: { haters: 1 } }),
        ch(tx('Send them to dinner', 'Suruh dia makan malam'), tx('They go to a boring dinner as you, nobody notices, and you sleep for ten hours.', 'Dia datang ke makan malam yang membosankan sebagai kamu. Tidak ada yang sadar, dan kamu tidur sepuluh jam.'), { change: { heat: -6 } }),
        ch(tx('Film a video together', 'Buat video bersama'), tx('They play you for a whole day, and people find it very funny.', 'Seharian dia berperan jadi kamu, dan orang-orang menganggapnya lucu sekali.'), { costSlots: 1, size: { fans: 2 } }),
      ],
    }),
  ],
};

const FAN_CLUB: SeasonStory = {
  id: 'town-fanclub', minTier: 'Micro', maxTier: 'Influencer', cards: [
    dated({
      id: 'town-fanclub-1', title: tx('Your Fan Club Has Rules', 'Fan Club-mu Punya Aturan'), cast: tx('A very strict kid with a folder', 'Anak yang sangat tegas dengan map'), expression: 'Shocked', stage: { place: 'library', who: 'club-president' },
      story: tx('A strict 12-year-old runs your fan club and has written twenty rules. The first one says you must answer every letter.', 'Fan club-mu dipimpin anak 12 tahun yang sangat tegas, dengan dua puluh aturan. Aturan pertama: kamu wajib membalas semua surat.'),
      choices: [
        ch(tx('Agree to the rule', 'Setuju dengan aturannya'), tx('You answer letters until your hand hurts, and the members are very happy.', 'Kamu membalas surat sampai tanganmu pegal, dan para anggotanya senang sekali.'), { size: { fans: 1 }, change: heat(4, 'Burnout'), followUp: 'town-fanclub-2' }),
        ch(tx('Ask for fewer rules', 'Minta aturannya dikurangi'), tx('The president removes one rule and adds two new ones.', 'Sang ketua menghapus satu aturan dan menambah dua yang baru.'), { followUp: 'town-fanclub-2' }),
        ch(tx('Stay out of it', 'Jangan ikut campur'), tx('You tell the president it\'s their club, and they agree with you.', 'Kamu bilang itu klubnya, dan sang ketua setuju.'), { change: { heat: -4 } }),
      ],
    }),
    next({
      id: 'town-fanclub-2', because: tx('You met the president of your fan club', 'Kamu bertemu ketua fan club-mu'), title: tx('Half the Club Is Out', 'Separuh Anggota Dikeluarkan'), cast: tx('Three fans who were kicked out', 'Tiga fans yang dikeluarkan'), expression: 'Shocked', stage: { place: 'city-park' },
      story: tx('The president removed half of the fan club for breaking the rules. They come to you and want to be let back in.', 'Sang ketua mengeluarkan separuh anggota karena melanggar aturan. Mereka datang kepadamu dan ingin diterima lagi.'),
      choices: [
        ch(tx('Support the president', 'Dukung sang ketua'), tx('The club is small, quiet and very tidy now, and the others are angry at you.', 'Sekarang klubnya kecil, tenang, dan rapi, dan anggota yang dikeluarkan marah kepadamu.'), { size: { haters: 1 }, change: { heat: -4 }, followUp: 'town-fanclub-3-grade' }),
        ch(tx('Let everyone back in', 'Terima mereka semua lagi'), tx('The fans cheer, and the president closes the folder without a word.', 'Para fans bersorak, dan sang ketua menutup mapnya tanpa bicara.'), { size: { fans: 2 }, change: heat(3, 'Obsession'), followUp: 'town-fanclub-3-quit' }),
        ch(tx('Hold a club meeting', 'Adakan rapat klub'), tx('After three hours, everyone says sorry, and the president lets them back in.', 'Setelah tiga jam, semuanya minta maaf, dan sang ketua menerima mereka lagi.'), {
          costSlots: 1, size: { fans: 1 }, followUp: 'town-fanclub-3-grade',
          rolled: { bad: { outcome: tx('Everyone talks at once for three hours, and the president walks out.', 'Selama tiga jam semuanya bicara bersamaan, dan sang ketua pergi begitu saja.'), followUp: 'town-fanclub-3-quit' } },
        }),
      ],
    }),
    next({
      id: 'town-fanclub-3-grade', because: tx('The president still runs your fan club', 'Sang ketua masih memimpin fan club-mu'), title: tx('You Got a C', 'Kamu Dapat Nilai C'), cast: tx('A very strict kid with a report card', 'Anak yang sangat tegas dengan rapor'), expression: 'Shocked', stage: { place: 'library', who: 'club-president' },
      story: tx('The president of your fan club gives you a report card. You got a C, because you answer people too slowly.', 'Ketua fan club-mu memberimu rapor. Nilaimu C, karena kamu terlalu lama membalas orang.'),
      choices: [
        ch(tx('Promise to do better', 'Janji akan lebih baik'), tx('You answer messages all week, and the president changes your grade to a B.', 'Kamu membalas pesan sepanjang minggu, dan sang ketua mengubah nilaimu jadi B.'), { size: { fans: 2 }, change: heat(6, 'Burnout') }),
        ch(tx('Hang it up', 'Pajang di dinding'), tx('The president is proud that you kept it, and you stop worrying about your grade.', 'Sang ketua bangga kamu menyimpannya, dan kamu tidak lagi memikirkan nilaimu.'), { change: { heat: -5 }, feedPost: tx('got my report card from the fan club. it\'s a C 😭', 'dapet rapor dari fan club. nilaiku C 😭') }),
        ch(tx('Argue for an A', 'Minta nilai A'), tx('You make a good case, and the president reads your A out to the whole club.', 'Alasanmu bagus, dan sang ketua membacakan nilai A-mu di depan semua anggota.'), {
          size: { fans: 2 },
          rolled: { bad: { outcome: tx('The president gives you a D for arguing, and the whole club agrees.', 'Sang ketua memberimu nilai D karena membantah, dan semua anggota setuju.'), size: { fans: -1, haters: 1 } } },
        }),
      ],
    }),
    next({
      id: 'town-fanclub-3-quit', because: tx('The president walked away from your fan club', 'Sang ketua meninggalkan fan club-mu'), title: tx('The President Quit', 'Sang Ketua Mengundurkan Diri'), cast: tx('A very serious kid with a box', 'Anak yang sangat serius dengan kardus'), expression: 'Upset', stage: { place: 'library', who: 'club-president' },
      story: tx('The president quits and gives you a box with the club\'s lists, keys and letters. Nobody else knows how it all works.', 'Sang ketua mundur dan memberimu kardus berisi daftar, kunci, dan surat klub. Tidak ada orang lain yang tahu cara mengurusnya.'),
      choices: [
        ch(tx('Ask them to return', 'Minta dia kembali'), tx('The president comes back with ten new rules. The club grows, but some members complain.', 'Sang ketua kembali dengan sepuluh aturan baru. Klubnya bertambah besar, tapi ada anggota yang mengeluh.'), { size: { fans: 2, haters: 1 } }),
        ch(tx('Lead the club yourself', 'Pimpin klubnya sendiri'), tx('The fans love having you there, but you answer questions until midnight.', 'Para fans senang kamu ada di sana, tapi kamu menjawab pertanyaan sampai tengah malam.'), { size: { fans: 2 }, change: heat(7, 'Burnout') }),
        ch(tx('Close it for now', 'Tutup klubnya dulu'), tx('A few members leave, and the president says they can finally be a kid again.', 'Beberapa anggota keluar, dan sang ketua bilang akhirnya dia bisa jadi anak-anak lagi.'), { size: { fans: -1 }, change: { heat: -6 } }),
      ],
    }),
  ],
};

const MUG: SeasonStory = {
  id: 'town-mug', minTier: 'Micro', maxTier: 'Influencer', cards: [
    dated({
      id: 'town-mug-1', title: tx('The Mug That Doesn\'t Stir', 'Gelas yang Tidak Bisa Mengaduk'), cast: tx('The owner of a small mug brand', 'Pemilik brand gelas kecil-kecilan'), expression: 'Shocked', stage: { place: 'office', who: 'mug-owner' },
      story: tx('A small brand wants a video of its mug that stirs your drink by itself. You try it, and it doesn\'t stir.', 'Sebuah brand kecil ingin kamu membuat video gelas yang bisa mengaduk sendiri. Saat kamu coba, gelasnya tidak mengaduk.'),
      choices: [
        ch(tx('Pretend that it works', 'Pura-pura gelasnya berfungsi'), tx('You move the drink with a hidden spoon, and the brand pays you in full.', 'Kamu mengaduk minumannya dengan sendok tersembunyi, dan brand itu membayarmu penuh.'), { pay: 1.2, change: heat(5, 'Legal'), followUp: 'town-mug-2-buyers' }),
        ch(tx('Send the mug back', 'Kembalikan gelasnya'), tx('You write that the mug is broken, and the brand thanks you for telling them.', 'Kamu bilang gelasnya rusak, dan brand itu berterima kasih sudah diberi tahu.'), { change: { heat: -4 } }),
        ch(tx('Film it not working', 'Rekam gelasnya gagal'), tx('People thank you for being honest, and the brand doesn\'t pay you.', 'Orang-orang berterima kasih karena kamu jujur, dan brand itu tidak membayarmu.'), { size: { fans: 2 }, followUp: 'town-mug-2-owner', feedPost: tx('tried the mug that stirs by itself. it does not stir', 'nyobain gelas yang katanya bisa ngaduk sendiri. nggak ngaduk') }),
      ],
    }),
    next({
      id: 'town-mug-2-buyers', because: tx('You pretended the mug works', 'Kamu pura-pura gelasnya berfungsi'), title: tx('The Buyers Are Angry', 'Para Pembeli Marah'), cast: tx('An angry customer with a mug', 'Pelanggan marah dengan gelas di tangan'), expression: 'Shocked', stage: { place: 'shopping-mall' },
      story: tx('Many people bought the mug because of your video. A customer stops you in the mall and wants to see it stir.', 'Banyak orang membeli gelas itu karena videomu. Seorang pelanggan mencegatmu di mal dan ingin melihat gelasnya mengaduk.'),
      choices: [
        ch(tx('Pay buyers back', 'Ganti uang pembeli'), tx('Your wallet hurts, but the buyers forgive you, and the owner promises to fix the mug.', 'Dompetmu menipis, tapi para pembeli memaafkanmu, dan pemilik brand berjanji memperbaiki gelasnya.'), { pay: -1, size: { fans: 1 }, followUp: 'town-mug-3-fixed' }),
        ch(tx('Blame the brand', 'Salahkan brand-nya'), tx('The customer is angry at the brand now, and the brand is angry at you.', 'Sekarang pelanggan itu marah ke brand-nya, dan brand itu marah kepadamu.'), { change: heat(5, 'Outrage'), followUp: 'town-mug-3-spoon' }),
        ch(tx('Run away', 'Lari'), tx('You get out of the mall, but now the customer is sure that you have something to hide.', 'Kamu berhasil keluar dari mal, tapi sekarang pelanggan itu yakin ada yang kamu sembunyikan.'), { size: { haters: 1 }, followUp: 'town-mug-3-spoon' }),
      ],
    }),
    next({
      id: 'town-mug-2-owner', because: tx('You showed that the mug doesn\'t work', 'Kamu menunjukkan gelasnya tidak berfungsi'), title: tx('Nobody Buys the Mug', 'Gelasnya Tidak Laku'), cast: tx('The sad owner of the mug brand', 'Pemilik brand gelas yang sedih'), expression: 'Upset', stage: { place: 'cafe', who: 'mug-owner' },
      story: tx('Nobody buys the mug after your video. The owner has four thousand mugs at home and asks you to delete the video.', 'Setelah videomu, gelas itu tidak laku. Pemiliknya punya empat ribu gelas di rumah dan memintamu menghapus videonya.'),
      choices: [
        ch(tx('Help fix the mug', 'Bantu perbaiki gelasnya'), tx('You test thirty mugs together, and the last one finally moves.', 'Kalian menguji tiga puluh gelas bersama, dan yang terakhir akhirnya bergerak.'), { costSlots: 1, followUp: 'town-mug-3-fixed' }),
        ch(tx('Keep the video up', 'Jangan hapus videonya'), tx('More people watch it and trust you, and the owner leaves without finishing their coffee.', 'Makin banyak yang menonton dan percaya kepadamu, dan pemiliknya pergi tanpa menghabiskan kopi.'), { size: { fans: 1, haters: 1 }, followUp: 'town-mug-3-paper' }),
      ],
    }),
    next({
      id: 'town-mug-3-fixed', because: tx('The mug brand fixed its mug', 'Brand gelas itu memperbaiki gelasnya'), title: tx('Now It Stirs Too Fast', 'Sekarang Adukannya Terlalu Kencang'), cast: tx('The mug brand\'s owner, covered in tea', 'Pemilik brand gelas yang basah kena teh'), expression: 'Shocked', stage: { place: 'office', who: 'mug-owner' },
      story: tx('The new mug stirs so fast that the tea hits the ceiling. The owner is proud and wants a second video.', 'Gelas yang baru mengaduk begitu kencang sampai tehnya kena langit-langit. Pemiliknya bangga dan ingin video kedua.'),
      choices: [
        ch(tx('Film the flying tea', 'Rekam tehnya muncrat'), tx('People love the video, but you spend the rest of the day cleaning your ceiling.', 'Orang-orang suka videonya, tapi sisa harimu habis untuk membersihkan langit-langit.'), { costSlots: 1, size: { fans: 2 }, pay: 0.5, feedPost: tx('update: the mug really stirs now. please stand back', 'update: gelasnya sekarang beneran bisa ngaduk. tolong mundur dikit') }),
        ch(tx('Sell it for paint', 'Jual untuk mengaduk cat'), tx('Painters order hundreds of them, and the owner gives you a share.', 'Para tukang cat memesan ratusan gelas, dan pemiliknya memberimu bagian.'), {
          pay: 1.5,
          rolled: { bad: { outcome: tx('The first painter ends up green from head to toe and sends you the bill.', 'Tukang cat pertama jadi hijau dari kepala sampai kaki dan mengirimkan tagihannya kepadamu.'), pay: -0.5, change: heat(4, 'Legal') } },
        }),
        ch(tx('Say you\'re done', 'Bilang kamu sudah selesai'), tx('You wish the owner luck and go home to a drink you stir yourself.', 'Kamu mendoakan pemiliknya sukses, lalu pulang dan mengaduk minumanmu sendiri.'), { change: { heat: -5 } }),
      ],
    }),
    next({
      id: 'town-mug-3-paper', because: tx('You and the mug brand fell out', 'Kamu dan brand gelas itu berselisih'), title: tx('The Mug Is in the Paper', 'Gelas Itu Masuk Koran'), cast: tx('A local reporter holding the mug', 'Wartawan lokal yang memegang gelasnya'), expression: 'Shocked', stage: { place: 'city-street', kind: 'person' },
      story: tx('The mug brand tells the local paper that you ruined its business. A reporter asks for your side of the story.', 'Brand gelas itu bilang ke koran lokal bahwa kamu merusak bisnisnya. Seorang wartawan ingin mendengar versimu.'),
      choices: [
        ch(tx('Apologize to the owner', 'Minta maaf ke pemiliknya'), tx('The paper prints a photo of you two shaking hands, and the argument is over.', 'Koran memuat foto kalian berjabat tangan, dan perselisihannya selesai.'), { change: { heat: -7 } }),
        ch(tx('Show the mug live', 'Tunjukkan gelasnya langsung'), tx('The mug does nothing in front of the whole street. People believe you, and the brand\'s friends are angry.', 'Gelasnya diam saja di depan semua orang. Mereka percaya kepadamu, dan teman-teman pemilik brand marah.'), { size: { fans: 2, haters: 1 } }),
        ch(tx('Sell your side', 'Jual ceritamu'), tx('The paper pays you for a full page, and the brand hires a lawyer.', 'Koran membayarmu untuk cerita satu halaman penuh, dan brand itu menyewa pengacara.'), { pay: 1, change: heat(6, 'Legal') }),
      ],
    }),
    next({
      id: 'town-mug-3-spoon', because: tx('You pretended the mug works', 'Kamu pura-pura gelasnya berfungsi'), title: tx('The Paper Knows About the Spoon', 'Koran Tahu Soal Sendoknya'), cast: tx('A local reporter with a spoon', 'Wartawan lokal dengan sebuah sendok'), expression: 'Shocked', stage: { place: 'city-street', kind: 'person' },
      story: tx('The local paper has heard that you stirred the mug with a hidden spoon. A reporter asks you if it\'s true.', 'Koran lokal mendengar bahwa kamu mengaduk gelas itu dengan sendok tersembunyi. Seorang wartawan bertanya apa itu benar.'),
      choices: [
        ch(tx('Say it isn\'t true', 'Bilang itu tidak benar'), tx('The reporter can\'t prove it, and the story makes more people look you up.', 'Wartawan itu tidak punya bukti, dan beritanya membuat makin banyak orang mencarimu.'), {
          size: { fans: 2 }, change: heat(4, 'Legal'),
          rolled: { bad: { outcome: tx('The reporter plays your video slowly, and everyone can see the spoon.', 'Wartawan itu memutar videomu pelan-pelan, dan sendoknya kelihatan jelas.'), size: { haters: 2 }, change: heat(7, 'Legal') } },
        }),
        ch(tx('Admit everything', 'Akui semuanya'), tx('Some people stop following you, but the story is over in a day.', 'Beberapa orang berhenti mengikutimu, tapi beritanya selesai dalam sehari.'), { size: { fans: -1 }, change: { heat: -7 } }),
        ch(tx('Sell the famous spoon', 'Jual sendok terkenal itu'), tx('A collector pays a lot for the spoon, and the people who bought the mug are furious.', 'Seorang kolektor membeli sendoknya dengan harga mahal, dan para pembeli gelas marah besar.'), { pay: 1.2, size: { haters: 2 } }),
      ],
    }),
  ],
};

const CAFES: SeasonStory = {
  id: 'town-cafes', minTier: 'Micro', maxTier: 'Influencer', cards: [
    dated({
      id: 'town-cafes-1', title: tx('Two Cafés Claim You', 'Diperebutkan Dua Kafe'), cast: tx('Two café owners with the same sign', 'Dua pemilik kafe dengan papan yang sama'), expression: 'Shocked', stage: { place: 'cafe-terrace', kind: 'person', count: 2, who: 'cafe-owners' },
      story: tx('Two cafés next door to each other both have a sign that says you\'re their favorite customer. You visited each one once.', 'Dua kafe yang bersebelahan sama-sama memasang papan bahwa kamu pelanggan favorit mereka. Kamu baru sekali ke masing-masing kafe.'),
      choices: [
        ch(tx('Praise both cafés', 'Puji kedua kafe'), tx('Both cafés are full the next day, and both owners think you meant theirs.', 'Besoknya kedua kafe ramai, dan kedua pemiliknya merasa kafenya yang kamu maksud.'), { size: { fans: 1 }, followUp: 'town-cafes-2', feedPost: tx('both cafés on this street are so good, don\'t make me choose', 'dua kafe di jalan ini enak semua, jangan suruh aku milih') }),
        ch(tx('Ask both for payment', 'Minta bayaran ke keduanya'), tx('They both pay you for the sign, and each one asks what the other paid.', 'Keduanya membayarmu untuk papan itu, dan masing-masing bertanya berapa bayaran dari yang lain.'), { pay: 0.7, change: heat(3, 'Legal'), followUp: 'town-cafes-2' }),
        ch(tx('Ask them to stop', 'Minta mereka berhenti'), tx('Both signs come down, and you drink your coffee at home in peace.', 'Kedua papan itu diturunkan, dan kamu minum kopi di rumah dengan tenang.'), { change: { heat: -4 } }),
      ],
    }),
    next({
      id: 'town-cafes-2', because: tx('Two cafés are fighting over you', 'Dua kafe memperebutkanmu'), title: tx('Two Drinks, One Name', 'Dua Minuman, Satu Nama'), cast: tx('Two café owners with two drinks', 'Dua pemilik kafe dengan dua minuman'), expression: 'Shocked', stage: { place: 'cafe-terrace', kind: 'person', count: 2, who: 'cafe-owners' },
      story: tx('Each café now sells a drink named after you. One is blue and one is salty, and you have to say which is better.', 'Sekarang kedua kafe menjual minuman dengan namamu. Yang satu biru, yang satu asin, dan kamu harus memilih yang lebih enak.'),
      choices: [
        ch(tx('Choose the blue one', 'Pilih yang biru'), tx('The blue café pays you and rings a bell. The salty café turns off its lights.', 'Kafe minuman biru membayarmu dan membunyikan lonceng. Kafe minuman asin mematikan lampunya.'), { pay: 0.8, size: { haters: 1 }, followUp: 'town-cafes-3-line' }),
        ch(tx('Mix them together', 'Campur keduanya'), tx('Together they taste wonderful, and the owners look at each other for the first time.', 'Setelah dicampur, rasanya enak sekali, dan kedua pemiliknya saling menatap untuk pertama kali.'), {
          size: { fans: 1 }, followUp: 'town-cafes-3-one',
          rolled: { bad: { outcome: tx('The mix tastes awful, and each owner says the other drink ruined it.', 'Campurannya tidak enak, dan masing-masing pemilik menyalahkan minuman yang lain.'), followUp: 'town-cafes-3-line' } },
        }),
        ch(tx('Make them swap shops', 'Suruh mereka bertukar kafe'), tx('You watch them do each other\'s job all day, and they end up sharing recipes.', 'Seharian kamu menemani mereka bertukar pekerjaan, dan akhirnya mereka saling berbagi resep.'), { costSlots: 1, followUp: 'town-cafes-3-one' }),
      ],
    }),
    next({
      id: 'town-cafes-3-line', because: tx('The two cafés are still fighting', 'Kedua kafe masih bertengkar'), title: tx('A Line on the Sidewalk', 'Garis di Trotoar'), cast: tx('Two café owners with white paint', 'Dua pemilik kafe dengan cat putih'), expression: 'Shocked', stage: { place: 'city-street', kind: 'person', count: 2, who: 'cafe-owners' },
      story: tx('The cafés painted a line on the sidewalk, and every customer has to pick a side. You\'re standing on the line.', 'Kedua kafe mengecat garis di trotoar, dan setiap pelanggan harus memilih sisi. Kamu berdiri tepat di garisnya.'),
      choices: [
        ch(tx('Pick a side', 'Pilih satu sisi'), tx('One café pays you well, and the other one puts your photo under "not welcome".', 'Satu kafe membayarmu mahal, dan kafe yang lain memasang fotomu di bawah tulisan "dilarang masuk".'), { pay: 1.3, size: { haters: 2 } }),
        ch(tx('Dance on the line', 'Joget di atas garisnya'), tx('People from both sides dance with you, and the owners complain to the police about the noise.', 'Orang dari kedua sisi ikut joget, dan pemilik kafenya melapor ke polisi karena berisik.'), { size: { fans: 2 }, change: heat(5, 'Legal') }),
        ch(tx('Wash the line away', 'Cuci garisnya sampai hilang'), tx('You scrub the sidewalk until the line is gone, and the owners quietly bring you water.', 'Kamu menyikat trotoar sampai garisnya hilang, dan kedua pemilik kafe diam-diam membawakanmu air.'), { costSlots: 1, size: { fans: 1 }, change: { heat: -6 } }),
      ],
    }),
    next({
      id: 'town-cafes-3-one', because: tx('You got the two cafés talking', 'Kamu membuat kedua kafe berdamai'), title: tx('Two Cafés Become One', 'Dua Kafe Jadi Satu'), cast: tx('Two café owners with one key', 'Dua pemilik kafe dengan satu kunci'), expression: 'Delighted', stage: { place: 'cafe', kind: 'person', count: 2, who: 'cafe-owners' },
      story: tx('The owners take down the wall between them and open one big café. They want you to choose its name.', 'Kedua pemilik membongkar tembok pemisahnya dan membuka satu kafe besar. Mereka ingin kamu yang memilih namanya.'),
      choices: [
        ch(tx('Use both owners\' names', 'Pakai nama kedua pemilik'), tx('The owners hug, and you get a quiet table by the window.', 'Kedua pemilik berpelukan, dan kamu mendapat meja tenang di dekat jendela.'), { change: { heat: -6 } }),
        ch(tx('Use your own name', 'Pakai namamu sendiri'), tx('New people ask who you are, and the old customers say you took over their café.', 'Orang-orang baru bertanya siapa kamu, dan pelanggan lama bilang kamu merebut kafe mereka.'), { size: { fans: 2, haters: 1 } }),
        ch(tx('Sell them a name', 'Jual sebuah nama'), tx('You charge them for one word. They pay, but they stop giving you free coffee.', 'Kamu menagih bayaran untuk satu kata. Mereka membayar, tapi tidak memberimu kopi gratis lagi.'), { pay: 1 }),
      ],
    }),
  ],
};

const WEATHER: SeasonStory = {
  id: 'town-weather', minTier: 'Micro', maxTier: 'Influencer', cards: [
    dated({
      id: 'town-weather-1', title: tx('You\'re Reading the Weather', 'Kamu Membacakan Cuaca'), cast: tx('A TV presenter who lost their voice', 'Presenter TV yang kehilangan suara'), expression: 'Shocked', stage: { place: 'office', who: 'weather-presenter' },
      story: tx('The weather presenter on local TV has lost their voice. They write on a piece of paper that you should do it tonight.', 'Presenter cuaca di TV lokal kehilangan suaranya. Dia menulis di kertas bahwa kamu harus menggantikannya malam ini.'),
      choices: [
        ch(tx('Say no', 'Tolak'), tx('They show the map without any sound, and you spend the evening at home.', 'Mereka menampilkan petanya tanpa suara, dan kamu bersantai di rumah.'), { change: { heat: -4 } }),
        ch(tx('Read it normally', 'Bacakan seperti biasa'), tx('You read that it will stay dry, and the station pays you for the evening.', 'Kamu membacakan bahwa cuaca akan kering, dan stasiun TV membayarmu malam itu.'), { pay: 0.6, followUp: 'town-weather-2' }),
        ch(tx('Dance through the forecast', 'Joget sambil membacakan'), tx('You promise dry weather while dancing. People like it, but some viewers call the station to say it wasn\'t serious enough.', 'Kamu menjanjikan cuaca kering sambil joget. Banyak yang suka, tapi ada penonton yang menelepon dan bilang itu kurang serius.'), { size: { fans: 2, haters: 1 }, followUp: 'town-weather-2', feedPost: tx('i did the weather on tv tonight. it will be dry. trust me', 'malem ini aku bacain cuaca di tv. bakal kering kok. percaya deh') }),
      ],
    }),
    next({
      id: 'town-weather-2', because: tx('You said on TV it would stay dry', 'Kamu bilang di TV cuacanya akan kering'), title: tx('It Rained on a Wedding', 'Hujan di Pesta Pernikahan'), cast: tx('A very wet couple in wedding clothes', 'Pasangan pengantin yang basah kuyup'), expression: 'Shocked', stage: { place: 'public-park' },
      story: tx('You said it would stay dry, but it rained on an outdoor wedding. The wet couple wants to talk to you.', 'Kamu bilang cuacanya akan kering, tapi hujan turun di pesta pernikahan di taman. Pengantinnya ingin bicara denganmu.'),
      choices: [
        ch(tx('Help them celebrate again', 'Bantu ulang pestanya'), tx('You carry tables and hold umbrellas, and the couple dances until late.', 'Kamu mengangkat meja dan memegang payung, dan pengantinnya berdansa sampai malam.'), { costSlots: 1, size: { fans: 1 }, followUp: 'town-weather-3-job' }),
        ch(tx('Apologize and pay', 'Minta maaf dan ganti rugi'), tx('You pay for a new cake, and the couple says that you\'re kinder than the weather.', 'Kamu membelikan kue baru, dan pengantinnya bilang kamu lebih baik daripada cuacanya.'), { pay: -0.5, change: { heat: -4 }, followUp: 'town-weather-3-job' }),
        ch(tx('Blame the presenter', 'Salahkan presenternya'), tx('You say you only read what they wrote. The couple believes you, but the presenter hears about it.', 'Kamu bilang kamu hanya membacakan tulisannya. Pengantinnya percaya, tapi presenternya mendengar soal itu.'), { change: heat(4, 'Outrage'), followUp: 'town-weather-3-duel' }),
      ],
    }),
    next({
      id: 'town-weather-3-job', because: tx('You were kind to the wet couple', 'Kamu baik kepada pengantin yang kehujanan'), title: tx('The Station Wants You Back', 'Stasiun TV Mau Kamu Lagi'), cast: tx('A TV presenter with a thank-you card', 'Presenter TV dengan kartu ucapan'), expression: 'Happy', stage: { place: 'office', who: 'weather-presenter' },
      story: tx('The couple wrote to the TV station about how kind you were. The presenter asks if you want to do the weather again.', 'Pengantin itu menulis ke stasiun TV tentang kebaikanmu. Presenternya bertanya apa kamu mau membacakan cuaca lagi.'),
      choices: [
        ch(tx('Do it all week', 'Ambil siaran seminggu'), tx('You get up at four every morning, and the station pays you well.', 'Kamu bangun jam empat setiap pagi, dan stasiun TV membayarmu dengan baik.'), { pay: 1.5, change: heat(6, 'Burnout') }),
        ch(tx('Bring the couple along', 'Ajak pengantinnya'), tx('The three of you read the weather in wedding clothes, and the whole town watches.', 'Kalian bertiga membacakan cuaca dengan baju pengantin, dan seisi kota menonton.'), { costSlots: 1, size: { fans: 2 } }),
        ch(tx('Politely say no', 'Tolak baik-baik'), tx('The presenter is glad to keep the job, and nobody asks you about rain anymore.', 'Presenternya lega pekerjaannya aman, dan tidak ada lagi yang bertanya soal hujan kepadamu.'), { change: { heat: -6 } }),
      ],
    }),
    next({
      id: 'town-weather-3-duel', because: tx('You blamed the weather presenter', 'Kamu menyalahkan presenter cuaca'), title: tx('The Presenter Challenges You', 'Presenter Cuaca Menantangmu'), cast: tx('An angry TV presenter with a map', 'Presenter TV yang marah dengan peta'), expression: 'Shocked', stage: { place: 'public-park', who: 'weather-presenter' },
      story: tx('The weather presenter has their voice back and is angry. They challenge you on live TV to guess tomorrow\'s weather.', 'Suara presenter cuaca itu sudah kembali, dan dia marah. Dia menantangmu menebak cuaca besok di siaran langsung.'),
      choices: [
        ch(tx('Apologize on live TV', 'Minta maaf di TV'), tx('The presenter forgives you and lets you point at the map one more time.', 'Presenternya memaafkanmu dan mengizinkanmu menunjuk peta sekali lagi.'), { change: { heat: -7 } }),
        ch(tx('Just guess', 'Tebak saja'), tx('You guess right and the presenter guesses wrong, so the whole town asks you about the weather.', 'Tebakanmu benar dan tebakan presenternya salah, jadi seisi kota bertanya soal cuaca kepadamu.'), {
          size: { fans: 2 },
          rolled: { bad: { outcome: tx('You guess wrong, and the town remembers the wedding too.', 'Tebakanmu salah, dan orang-orang jadi ingat lagi soal pernikahan itu.'), size: { haters: 2 } } },
        }),
        ch(tx('Pay a farmer', 'Bayar petani untuk membantu'), tx('The farmer looks at the clouds for one second and is right. You win the challenge.', 'Petani itu melihat awan sebentar saja, dan tebakannya benar. Kamu menang.'), { pay: -0.6, size: { fans: 2 } }),
      ],
    }),
  ],
};

export const TOWN_STORIES: SeasonStory[] = [
  BAKING, CAMERA, SHOP, TALENT, BALLOT, NOTES,
  FAKE, MURAL, FAN_CLUB, MUG, CAFES, WEATHER,
];
