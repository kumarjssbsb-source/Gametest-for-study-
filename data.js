/* ==========================================================================
   ITIHAS ARENA v2 — DATA & MULTI-SUBJECT PLUGIN REGISTRY
   Clean schema: add Physics, Chemistry, Math, Biology, English or Hindi packs
   via window.ITIHAS_DATA.registerSubjectPack(packObj) without touching game.js.
   ========================================================================== */

(function () {
  'use strict';

  const HISTORY_PACK = {
    id: 'history',
    title: 'Itihas Arena',
    subtitle: 'Mission 2027 • Bihar Board & Exam Tactical Edition',
    eras: [
      { id: 'all', label: 'All Eras', short: 'All', icon: '🌐', desc: 'Ancient, Medieval, Modern aur Bihar ka full tactical mix.' },
      { id: 'ancient', label: 'Ancient', short: 'Ancient', icon: '🏛️', desc: 'Sindhu Ghati se Maurya aur Gupta samrajya tak.' },
      { id: 'medieval', label: 'Medieval', short: 'Medieval', icon: '⚔️', desc: 'Delhi Sultanate, Sher Shah, Mughal aur Bhakti yug.' },
      { id: 'modern', label: 'Modern', short: 'Modern', icon: '🇮🇳', desc: '1857 kranti se Gandhi yug aur Samvidhan nirman tak.' },
      { id: 'bihar', label: 'Bihar', short: 'Bihar', icon: '🔥', desc: 'Pataliputra, Nalanda, Kunwar Singh aur Bihar Gaurav.' }
    ],

    missions: {
      all: {
        title: 'Operation: Itihas Sangram',
        purpose: 'Poore Bharatiya Itihas ke high-yield exam sawalon par 90%+ accuracy aur fast recall pakka karna.',
        speechHi: 'Commander, Operation Itihas Sangram live ho chuka hai. Har sawal aapke board exam ka ek target hai. Shant dimaag aur tez decision se maidan jeeto.',
        storyLines: [
          'Bharat ka itihas sirf tarikhon ki kitab nahi, balki sabhyata, sahas aur samrajyon ki zinda kahani hai.',
          'Sindhu Ghati ki shahri yojana se lekar Maurya aur Gupta kaal ke swarnim yug ne duniya ko vigyan aur shasan sikhaya.',
          'Madhyakaal me Sher Shah Suri ki sadak-vyavastha, Akbar ki neeti aur Shivaji ke swarajya ne naye adhyay likhe.',
          'Aadhunik kaal me 1857 ki chingari, Champaran ka satyagraha aur 1947 ki azaadi ne aadhunik Bharat ki neev rakhi.',
          'Aaj is mission me har yug ke mukhya tathya aapko combat aur instant revision notes ke zariye hamesha ke liye yaad ho jayenge.'
        ]
      },
      ancient: {
        title: 'Operation: Prachin Virasat',
        purpose: 'Harappa, Bauddh-Jain dharm, Maurya aur Gupta kaal ke core dates, sthal aur rachnayein lock karna.',
        speechHi: 'Operation Prachin Virasat shuru ho raha hai. Harappa se Nalanda tak har prachin saboot par nazar rakho aur fast headshot score karo.',
        storyLines: [
          'Lagbhag 2500 Eesa Purv me Sindhu Ghati Sabhyata ne pakki eenton, naliyon aur Lothal jaise bandargahon se duniya ko chaunkaya.',
          'Chhathi shatabdi Eesa Purv me Gautam Buddha aur Bhagwan Mahavir ne ahinsa aur gyan ka naya marg dikhaya.',
          'Chandragupta Maurya aur Chanakya ne Bharat ka pehla vishal samrajya banaya, jise Samrat Ashoka ne Kalinga yuddh ke baad dhamm-vijay me badal diya.',
          'Gupta kaal ko Bharat ka Swarnim Yug kaha gaya, jab Aryabhata ne shunya aur khagol-shastra me kranti laayi aur Kumaragupta ne Nalanda Vishwavidyalaya banwaya.'
        ]
      },
      medieval: {
        title: 'Operation: Madhyakaal Morcha',
        purpose: 'Panipat, Sher Shah Suri, Mughal prashasan, Vijayanagara aur Bhakti andolan ke exam-favorite points pakke karna.',
        speechHi: 'Madhyakaal Morcha active hai. Sultanate se Mughal aur Maratha yug tak ke nirnayak yuddh aur sudhar dhyan me rakho.',
        storyLines: [
          'Delhi Sultanate ke dauran Qutb Minar ka nirman aur Alauddin Khalji ke bazar sudhar itihas me khas pehchan rakhte hain.',
          '1526 me Panipat ke pratham yuddh ne Bharat me Mughal samrajya ki neev rakhi, jabki 1540 me Bihar ke Sher Shah Suri ne Grand Trunk Road aur rupaye ka prachalan shuru kiya.',
          'Akbar ne sulah-e-kul aur mansabdari vyavastha chalayi, jabki Maharana Pratap aur Chhatrapati Shivaji Maharaj ne swabhiman aur swarajya ka parcham buland kiya.',
          'Dakshin me Harihara aur Bukka ne Vijayanagara samrajya basaya, aur Kabir-Nanak ke Bhakti andolan ne samaj ko ekta ka sandesh diya.'
        ]
      },
      modern: {
        title: 'Operation: Swatantrata Sangram',
        purpose: '1757 Plassey se lekar 1950 Samvidhan laagu hone tak ke sabhi andolan, varsh aur netaon ko crystal-clear karna.',
        speechHi: 'Operation Swatantrata Sangram ka ailan ho gaya hai. Har andolan ki tarikh aur uska prabhav yaad rakho — ek bhi sawal miss nahi hona chahiye.',
        storyLines: [
          '1757 ke Plassey aur 1764 ke Buxar yuddh ke baad East India Company ne Bharat par rajneetik pakad mazboot kar li.',
          '1857 ki mahakranti ne angrezi shasan ki neev hila di, aur 1885 me Bharatiya Rashtriya Congress ki sthapna se sangathit azaadi ki ladai tez hui.',
          '1917 me Mahatma Gandhi ne Bihar ke Champaran se apna pehla satyagraha chheda, jiske baad Asahyog, Dandi March aur 1942 ka Bharat Chhodo Andolan aaya.',
          'Aakhirkar 15 August 1947 ko Bharat azaad hua aur 26 January 1950 ko hamara loktantrik Samvidhan poore desh me laagu hua.'
        ]
      },
      bihar: {
        title: 'Operation: Bihar Gaurav',
        purpose: 'Bihar Board ke sabse high-scoring Bihar Special itihas prashnon par 100% pakad banana.',
        speechHi: 'Mission Bihar Gaurav launch ho raha hai. Magadh, Nalanda, Sasaram aur Champaran ki dharti ke itihas par poori command dikhao!',
        storyLines: [
          'Bihar ki dharti prachin Bharat me shakti aur shiksha ka kendra rahi hai, jahan Udayin ne Ganga-Son ke sangam par Pataliputra nagari basayi.',
          'Bodh Gaya me Gautam Buddha ko gyan prapt hua, aur Nalanda tatha Vikramshila vishwavidyalayon me videshon se chhatra padhne aate the.',
          'Madhyakaal me Sasaram ke Sher Shah Suri ne poore Bharat ko sadak aur prashasan ka naya model diya.',
          '1857 me Jagdishpur ke 80 varshiya Veer Kunwar Singh ne angrezon ko dhool chatayi, aur 1917 ke Champaran Satyagraha ne desh ki azaadi ka rukh badal diya.',
          'Desh ke pratham Rashtrapati Dr. Rajendra Prasad aur Sampoorna Kranti ke nayak Jayaprakash Narayan bhi isi pavan bhumi ke ratna the.'
        ]
      }
    },

    questions: [
      /* ===================== ANCIENT (10) ===================== */
      {
        id: 'anc_01',
        era: 'ancient',
        qHi: 'Sindhu Ghati Sabhyata ka prasiddh bandargah (dockyard) kis sthal par mila tha?',
        options: ['Harappa', 'Mohenjodaro', 'Lothal', 'Kalibangan'],
        ans: 2,
        hintHi: 'Yeh sthal Gujarat me Bhogava nadi ke kinare sthit hai.',
        noteHi: 'Lothal Sindhu Ghati Sabhyata ka pramukh bandargah nagar tha, jo vartaman Gujarat me sthit hai. Yahan pakki eenton ka vishal godi-bada (dockyard) mila tha, jo samudri vyapar ka saboot deta hai.'
      },
      {
        id: 'anc_02',
        era: 'ancient',
        qHi: 'Bharat ka sabse prachin Ved kaun sa hai?',
        options: ['Samaveda', 'Rigveda', 'Yajurveda', 'Atharvaveda'],
        ans: 1,
        hintHi: 'Isme 10 mandal aur 1028 sukt hain, tatha Gayatri Mantra bhi isi me hai.',
        noteHi: 'Rigveda Bharat aur vishva ka sabse prachin dharmik granth mana jata hai. Isme kul 10 mandal aur 1028 sukt hain, aur prasiddh Gayatri Mantra iske teesre mandal me milta hai.'
      },
      {
        id: 'anc_03',
        era: 'ancient',
        qHi: 'Gautam Buddha ko gyan (Bodhi) ki prapti kis sthan par hui thi?',
        options: ['Sarnath', 'Lumbini', 'Kushinagar', 'Bodh Gaya'],
        ans: 3,
        hintHi: 'Yeh Bihar me Niranjana (Phalgu) nadi ke tat par Peepal vriksh ke neeche hua tha.',
        noteHi: 'Gautam Buddha ko 35 varsh ki aayu me Bihar ke Bodh Gaya me Peepal vriksh ke neeche gyan prapt hua. Unhone apna pehla updesh Sarnath me diya tha, jise Dharmachakrapravartan kehte hain.'
      },
      {
        id: 'anc_04',
        era: 'ancient',
        qHi: 'Jain dharm ke 24ven aur antim Tirthankar kaun the?',
        options: ['Rishabhadeva', 'Parshvanath', 'Bhagwan Mahavir', 'BhadraBahu'],
        ans: 2,
        hintHi: 'Unka janm Vaishali ke Kundagrama me hua tha aur unka bachpan ka naam Vardhamana tha.',
        noteHi: 'Bhagwan Mahavir Jain dharm ke 24ven aur antim Tirthankar the. Unka janm 540 Eesa Purv ke aaspaas Vaishali ke Kundagrama (Bihar) me hua tha aur nirvana Pawapuri me prapt hua.'
      },
      {
        id: 'anc_05',
        era: 'ancient',
        qHi: 'Prasiddh granth "Arthashastra" ke lekhak kaun the?',
        options: ['Megasthenes', 'Kautilya (Chanakya)', 'Kalidasa', 'Banabhatta'],
        ans: 1,
        hintHi: 'Ve Chandragupta Maurya ke guru aur mahamantri the.',
        noteHi: 'Arthashastra ki rachna Kautilya (Chanakya ya Vishnugupta) ne ki thi. Naam ke bawajood yeh mukhya roop se rajneeti, kootneeti aur Maurya kaalin prashasan par aadharit granth hai.'
      },
      {
        id: 'anc_06',
        era: 'ancient',
        qHi: 'Samrat Ashoka ne Kalinga ka prasiddh yuddh kis varsh lada tha?',
        options: ['261 Eesa Purv', '326 Eesa Purv', '185 Eesa Purv', '273 Eesa Purv'],
        ans: 0,
        hintHi: 'Yeh unke rajyabhishek ke 8ven varsh me hua tha aur 13ven shilalekh me varnit hai.',
        noteHi: 'Samrat Ashoka ne 261 Eesa Purv me Kalinga par vijay prapt ki thi. Is yuddh ke bhari raktpaat ko dekhkar unhone yuddh-neeti tyag di aur Bauddh dharm tatha Dhamm-vijay ka marg apnaya.'
      },
      {
        id: 'anc_07',
        era: 'ancient',
        qHi: 'Prachin Nalanda Vishwavidyalaya ki sthapna kis shasak ne karwayi thi?',
        options: ['Chandragupta II', 'Samudragupta', 'Kumaragupta I', 'Harshavardhana'],
        ans: 2,
        hintHi: 'Ve Gupta vansh ke shasak the aur 5vin shatabdi me shasan karte the.',
        noteHi: 'Nalanda Vishwavidyalaya ki sthapna Gupta shasak Kumaragupta I ne 5vin shatabdi Eesvi me karwayi thi. Chini yatri Hiuen Tsang ne yahan adhyayan kiya aur iski bhavyata ka varnan kiya hai.'
      },
      {
        id: 'anc_08',
        era: 'ancient',
        qHi: '"Indica" namak prasiddh pustak kis videshi yatri ne likhi thi?',
        options: ['Fa-Hien', 'Hiuen Tsang', 'Al-Biruni', 'Megasthenes'],
        ans: 3,
        hintHi: 'Ve Seleucus Nicator ke rajdoot bankar Chandragupta Maurya ke darbar me aaye the.',
        noteHi: 'Megasthenes Yunan ke shasak Seleucus Nicator ka rajdoot tha, jo Chandragupta Maurya ke darbar me Pataliputra aaya tha. Uski pustak Indica se Maurya nagar prashasan aur samaj ki mahatvapurna jankari milti hai.'
      },
      {
        id: 'anc_09',
        era: 'ancient',
        qHi: 'Kis Gupta shasak ko "Bharat ka Napoleon" kaha jata hai?',
        options: ['Samudragupta', 'Skandagupta', 'Srigupta', 'Chandragupta I'],
        ans: 0,
        hintHi: 'Unki vijayon ka varnan Harishena dwara likhit Prayag Prashasti me milta hai.',
        noteHi: 'Itihaskar V.A. Smith ne Samudragupta ko unki avijit sainya vijayon ke karan Bharat ka Napoleon kaha hai. Unke sikkon par unhe Veena bajate hue bhi dikhaya gaya hai.'
      },
      {
        id: 'anc_10',
        era: 'ancient',
        qHi: 'Prachin Bharat ke kis mahan ganitagya ne "Aryabhatiya" likhi aur shunya ke siddhant me yogdan diya?',
        options: ['Varahamihira', 'Aryabhata', 'Charaka', 'Sushruta'],
        ans: 1,
        hintHi: 'Unka sambandh Kusumapura (Pataliputra) se tha aur Bharat ka pehla upgrah unke naam par tha.',
        noteHi: 'Aryabhata Gupta kaal ke mahan ganitagya aur khagolshastri the, jinka sambandh Kusumapura (Pataliputra) se tha. Unhone bataya ki Prithvi apni dhuri par ghoomti hai aur surya-chandra grahan ka vaigyanik karan diya.'
      },

      /* ===================== MEDIEVAL (10) ===================== */
      {
        id: 'med_01',
        era: 'medieval',
        qHi: 'Panipat ka pratham yuddh kab aur kiske beech hua tha?',
        options: ['1526 — Babur aur Ibrahim Lodi', '1556 — Akbar aur Hemu', '1761 — Maratha aur Abdali', '1527 — Babur aur Rana Sanga'],
        ans: 0,
        hintHi: 'Isi yuddh ke baad Bharat me Mughal samrajya ki neev padi thi.',
        noteHi: 'Panipat ka pratham yuddh 21 April 1526 ko Babur aur Delhi ke Sultan Ibrahim Lodi ke beech hua tha. Babur ne topkhane aur Tulughma yuddh neeti ka upyog karke vijay payi aur Mughal vansh sthapit kiya.'
      },
      {
        id: 'med_02',
        era: 'medieval',
        qHi: 'Grand Trunk Road (Sadak-e-Azam) ka nirman aur "Rupiya" chandi ka sikka kisne chalwaya?',
        options: ['Akbar', 'Sher Shah Suri', 'Humayun', 'Shah Jahan'],
        ans: 1,
        hintHi: 'Unka bhavya maqbara Bihar ke Sasaram (Rohtas) me talab ke beech sthit hai.',
        noteHi: 'Sher Shah Suri ne Sonargaon (Bengal) se Peshawar tak Sadak-e-Azam (Grand Trunk Road) banwayi aur 178 grain ka chandi ka Rupiya chalwaya. Unka prasiddh maqbara Bihar ke Sasaram me sthit hai.'
      },
      {
        id: 'med_03',
        era: 'medieval',
        qHi: 'Akbar ne "Din-i-Ilahi" (Tauhid-i-Ilahi) ki shuruat kis varsh ki thi?',
        options: ['1556', '1576', '1582', '1605'],
        ans: 2,
        hintHi: 'Yeh sabhi dharmon ke acchhe siddhanton ka samanvay tha aur Birbal ise swikar karne wale pehle Hindu the.',
        noteHi: 'Samrat Akbar ne 1582 me Din-i-Ilahi ki shuruat ki, jiska uddeshya sabhi dharmon ke beech sahishnuta aur ekta badhana tha. Iske pradhan purohit Abul Fazl the aur Birbal isme shamil hone wale pehle Hindu the.'
      },
      {
        id: 'med_04',
        era: 'medieval',
        qHi: '1576 ka prasiddh Haldighati ka yuddh kiske beech lada gaya tha?',
        options: ['Shivaji aur Aurangzeb', 'Maharana Pratap aur Akbar ki sena', 'Prithviraj aur Ghori', 'Rana Sanga aur Babur'],
        ans: 1,
        hintHi: 'Mughal sena ka netritva Raja Man Singh kar rahe the aur Chetak ghoda isi yuddh se juda hai.',
        noteHi: 'Haldighati ka yuddh 18 June 1576 ko Mewar ke Maharana Pratap aur Akbar ki sena (netritva: Man Singh) ke beech hua. Maharana Pratap ne kabhi adheenta swikar nahi ki aur shaurya ke pratik bane.'
      },
      {
        id: 'med_05',
        era: 'medieval',
        qHi: 'Chhatrapati Shivaji Maharaj ka rajyabhishek 1674 me kis kile me hua tha?',
        options: ['Pratapgad', 'Sinhagad', 'Raigad', 'Torna'],
        ans: 2,
        hintHi: 'Yeh Maratha samrajya ki rajdhani thi aur Pandit Gaga Bhatt ne rajyabhishek karwaya tha.',
        noteHi: '6 June 1674 ko Raigad ke kile me Chhatrapati Shivaji Maharaj ka vidhivat rajyabhishek hua. Unhone Ashtapradhan mantriparishad ka gathan kiya aur Hindavi Swarajya ki neev mazboot ki.'
      },
      {
        id: 'med_06',
        era: 'medieval',
        qHi: 'Dakshin Bharat ke prasiddh Vijayanagara Samrajya ki sthapna 1336 me kisne ki thi?',
        options: ['Krishnadevaraya', 'Harihara aur Bukka', 'Raja Raja Chola', 'Alauddin Bahman Shah'],
        ans: 1,
        hintHi: 'Yeh dono bhai the aur unhone Tungabhadra nadi ke kinare rajdhani Hampi basayi.',
        noteHi: 'Vijayanagara Samrajya ki sthapna 1336 me Harihara aur Bukka namak do bhaiyon ne Guru Vidyaranya ke aashirwad se ki thi. Is samrajya ke sabse mahan shasak Tuluva vansh ke Krishnadevaraya the.'
      },
      {
        id: 'med_07',
        era: 'medieval',
        qHi: 'Delhi me Qutb Minar ka nirman karya kisne shuru karwaya aur kisne poora karwaya?',
        options: ['Qutb-ud-din Aibak ne shuru, Iltutmish ne poora', 'Balban ne shuru, Alauddin ne poora', 'Iltutmish ne shuru, Razia ne poora', 'Aibak ne shuru, Firoz Tughlaq ne shuru'],
        ans: 0,
        hintHi: 'Ghulam vansh ke sansthapak ne iski neev rakhi aur unke damad ne ise poora karwaya.',
        noteHi: 'Qutb Minar ka nirman Qutb-ud-din Aibak ne sufi sant Qutbuddin Bakhtiyar Kaki ki yaad me shuru karwaya. Ise poora Iltutmish ne karwaya, aur baad me Firoz Shah Tughlaq ne iski upari manzil ki marammat karwayi.'
      },
      {
        id: 'med_08',
        era: 'medieval',
        qHi: 'Delhi Sultanate ke kis shasak ne sakht "Bazar Niyantran Pranali" (Market Control) laagu ki thi?',
        options: ['Muhammad bin Tughlaq', 'Alauddin Khalji', 'Ghiyasuddin Balban', 'Sikandar Lodi'],
        ans: 1,
        hintHi: 'Unhone vishal sthayi sena rakhne aur daag-huliya pratha ke liye yeh vyavastha chalayi.',
        noteHi: 'Alauddin Khalji ne kam vetan me badi sthayi sena rakhne ke liye Bazar Niyantran Pranali laagu ki thi. Isme sabhi avashyak vastuon ke daam nishchit kar diye gaye aur Shahna-i-Mandi adhikari niyukt hua.'
      },
      {
        id: 'med_09',
        era: 'medieval',
        qHi: 'Bhakti andolan ke prasiddh sant Kabir ke dohon ka sangrah kis naam se jana jata hai?',
        options: ['Ramcharitmanas', 'Bijak', 'Padmavat', 'Sursagar'],
        ans: 1,
        hintHi: 'Isme Sakhi, Sabad aur Ramaini teen bhag hote hain.',
        noteHi: 'Sant Kabir Nirguna Bhakti dhara ke pramukh sant the, jinhone jati-paati aur aadamabar ka virodh kiya. Unki vaniyon ka pramukh sangrah "Bijak" kehlata hai, jisme Sakhi, Sabad aur Ramaini shamil hain.'
      },
      {
        id: 'med_10',
        era: 'medieval',
        qHi: 'Sikh dharm ke sansthapak aur pratham Guru kaun the?',
        options: ['Guru Gobind Singh Ji', 'Guru Arjan Dev Ji', 'Guru Nanak Dev Ji', 'Guru Tegh Bahadur Ji'],
        ans: 2,
        hintHi: 'Unka janm 1469 me Talwandi (Nankana Sahib) me hua tha.',
        noteHi: 'Guru Nanak Dev Ji Sikh dharm ke sansthapak aur pratham Guru the. Unhone ek ishwar, sangat-pangat (Langar) aur manav samanta ka updesh diya. Dasham Guru Gobind Singh Ji ka janm Patna Sahib (Bihar) me hua tha.'
      },

      /* ===================== MODERN (10) ===================== */
      {
        id: 'mod_01',
        era: 'modern',
        qHi: 'Plassey ka yuddh 23 June 1757 ko kiske beech lada gaya tha?',
        options: ['Siraj-ud-Daulah aur Robert Clive', 'Mir Qasim aur Hector Munro', 'Tipu Sultan aur Cornwallis', 'Shah Alam II aur Hastings'],
        ans: 0,
        hintHi: 'Mir Jafar ke vishwasghat ke karan Bengal ke Nawab ki haar hui thi.',
        noteHi: 'Plassey ka yuddh 23 June 1757 ko Bengal ke Nawab Siraj-ud-Daulah aur British senapati Robert Clive ke beech hua. Mir Jafar ke dhokhe se angrez jeete aur Bharat me British shasan ki neev padi.'
      },
      {
        id: 'mod_02',
        era: 'modern',
        qHi: 'Buxar ka nirnayak yuddh kis varsh hua tha?',
        options: ['1757', '1761', '1764', '1773'],
        ans: 2,
        hintHi: 'Yeh Bihar ke Buxar me hua tha, jahan angrez senapati Hector Munro ki jeet hui.',
        noteHi: 'Buxar ka yuddh 22 October 1764 ko British sena (Hector Munro) aur Mir Qasim, Shuja-ud-Daulah tatha Shah Alam II ki sanyukt sena ke beech hua. Iske baad 1765 ki Allahabad sandhi se angrezon ko Bengal-Bihar-Odisha ki Diwani mil gayi.'
      },
      {
        id: 'mod_03',
        era: 'modern',
        qHi: '1857 ke swatantrata sangram ki vidhivat shuruat 10 May 1857 ko kis shahar se hui thi?',
        options: ['Jhansi', 'Meerut', 'Kanpur', 'Awadh'],
        ans: 1,
        hintHi: 'Yahan ke sipahiyon ne charbi wale kartoos se inkar karke Delhi ki taraf kooch kiya tha.',
        noteHi: '1857 ki kranti ki pehli chingari Barrackpore me Mangal Pandey ne jalayi thi, par sangathit shuruat 10 May 1857 ko Meerut chhavni se hui. Agle hi din krantikariyon ne Delhi pahunchkar Bahadur Shah Zafar ko neta ghoshit kiya.'
      },
      {
        id: 'mod_04',
        era: 'modern',
        qHi: 'Bharatiya Rashtriya Congress (INC) ki sthapna 1885 me kahan hui thi?',
        options: ['Calcutta', 'Delhi', 'Bombay (Mumbai)', 'Madras'],
        ans: 2,
        hintHi: 'Gokuldas Tejpal Sanskrit College me A.O. Hume ke prayas se 72 pratinidhiyon ne bhag liya.',
        noteHi: 'Bharatiya Rashtriya Congress ki sthapna 28 December 1885 ko Bombay me A.O. Hume ki pahal par hui thi. Iske pratham adhyaksh Womesh Chunder Bonnerjee (W.C. Bonnerjee) the.'
      },
      {
        id: 'mod_05',
        era: 'modern',
        qHi: 'Mahatma Gandhi ne Bharat me apna pehla Satyagraha andolan 1917 me kahan se shuru kiya?',
        options: ['Kheda', 'Ahmedabad', 'Bardoli', 'Champaran'],
        ans: 3,
        hintHi: 'Yeh Bihar ke neel kisanon ki Tinkathia pratha ke khilaf tha.',
        noteHi: '1917 ka Champaran Satyagraha Mahatma Gandhi ka Bharat me pehla safal satyagraha tha. Yahan angrez bagan malik kisanon se 3/20 bhaag zameen par neel ki kheti (Tinkathia pratha) karwate the, jise andolan ke baad samapt kiya gaya.'
      },
      {
        id: 'mod_06',
        era: 'modern',
        qHi: 'Jallianwala Bagh hatyakand kis tarikh ko Amritsar me hua tha?',
        options: ['13 April 1919', '15 August 1919', '5 February 1922', '23 March 1931'],
        ans: 0,
        hintHi: 'Us din Baisakhi ka tyohar tha aur General Dyer ne nihatthe logon par goli chalwayi thi.',
        noteHi: '13 April 1919 ko Baisakhi ke din Amritsar ke Jallianwala Bagh me Rowlatt Act ke virodh me jutey logon par General Dyer ne andhadhund goli chalwayi. Iske virodh me Rabindranath Tagore ne apni "Knighthood" upadhi lauta di.'
      },
      {
        id: 'mod_07',
        era: 'modern',
        qHi: 'Kis ghatna ke karan Mahatma Gandhi ne 1922 me Asahyog Andolan (Non-Cooperation) wapas le liya?',
        options: ['Kakori Kand', 'Chauri-Chaura Kand', 'Simon Commission', 'Lahore Adhiveshan'],
        ans: 1,
        hintHi: 'Yeh Gorakhpur (Uttar Pradesh) me 4-5 February 1922 ko hua tha.',
        noteHi: 'February 1922 me Gorakhpur ke Chauri-Chaura me ugra bheed ne ek police thane me aag laga di jisme 22 policekarmi maare gaye. Hinsa se dukhi hokar Gandhiji ne 12 February 1922 ko Asahyog Andolan sthagit kar diya.'
      },
      {
        id: 'mod_08',
        era: 'modern',
        qHi: 'Mahatma Gandhi ne 12 March 1930 ko Sabarmati Ashram se Dandi March kis andolan ke liye shuru kiya?',
        options: ['Bharat Chhodo Andolan', 'Savinay Avagya Andolan (Civil Disobedience)', 'Swadeshi Andolan', 'Khilafat Andolan'],
        ans: 1,
        hintHi: '6 April 1930 ko Dandi tat par namak banakar namak kanoon toda gaya.',
        noteHi: '12 March 1930 ko Gandhiji ne 78 anuyayiyon ke saath 24 din ki Dandi Yatra shuru ki aur 6 April 1930 ko namak kanoon tod diya. Isi ke saath poore desh me Savinay Avagya Andolan (Civil Disobedience Movement) prarambh hua.'
      },
      {
        id: 'mod_09',
        era: 'modern',
        qHi: '"Karo ya Maro" (Do or Die) ka prasiddh naara kis andolan me diya gaya tha?',
        options: ['Asahyog Andolan 1920', 'Bharat Chhodo Andolan 1942', 'Home Rule 1916', 'Swadeshi 1905'],
        ans: 1,
        hintHi: 'Yeh 8 August 1942 ko Bombay ke Gowalia Tank maidan se shuru hua tha.',
        noteHi: '8 August 1942 ko Bharat Chhodo Andolan (Quit India Movement) ke prastav ke samay Mahatma Gandhi ne "Karo ya Maro" ka naara diya. Yeh angrezi shasan ke khilaf sabse vyapak antim jan-andolan tha.'
      },
      {
        id: 'mod_10',
        era: 'modern',
        qHi: 'Bharatiya Samvidhan Sabha ki Praroop Samiti (Drafting Committee) ke adhyaksh kaun the?',
        options: ['Dr. Rajendra Prasad', 'Jawaharlal Nehru', 'Dr. B.R. Ambedkar', 'Sardar Vallabhbhai Patel'],
        ans: 2,
        hintHi: 'Unhe Bharatiya Samvidhan ka Janak (Architect of Constitution) kaha jata hai.',
        noteHi: 'Dr. Bhimrao Ambedkar Samvidhan ki Praroop Samiti ke adhyaksh the, jabki Dr. Rajendra Prasad Samvidhan Sabha ke sthayi adhyaksh the. Hamara Samvidhan 26 November 1949 ko angikrit hua aur 26 January 1950 ko laagu hua.'
      },

      /* ===================== BIHAR SPECIAL (10) ===================== */
      {
        id: 'bih_01',
        era: 'bihar',
        qHi: '1857 ki kranti me Bihar (Jagdishpur, Arrah) ka netritva kis veer yoddha ne kiya tha?',
        options: ['Birsa Munda', 'Veer Kunwar Singh', 'Peer Ali', 'Sahajanand Saraswati'],
        ans: 1,
        hintHi: '80 varsh ki umr me bhi unhone angrezi sena ko kayi morchon par haraya tha.',
        noteHi: 'Babu Veer Kunwar Singh Jagdishpur (Bhojpur, Bihar) ke zamindar the, jinhone 80 varsh ki aayu me 1857 kranti ka adbhut netritva kiya. Unki veerta ke karan Bihar me har saal 23 April ko Vijayotsav manaya jata hai.'
      },
      {
        id: 'bih_02',
        era: 'bihar',
        qHi: 'Pataliputra (vartaman Patna) nagar ki sthapna kis shasak ne ki thi?',
        options: ['Bimbisara', 'Udayin', 'Ashoka', 'Chandragupta Maurya'],
        ans: 1,
        hintHi: 'Ve Haryanka vansh ke shasak Ajatashatru ke putra the.',
        noteHi: 'Haryanka vansh ke shasak Udayin ne Ganga aur Son nadiyon ke sangam par Pataliputra nagar basaya aur apni rajdhani Rajgriha se yahan sthanantarit ki. Baad me yeh Maurya aur Gupta samrajyon ki mahan rajdhani bana.'
      },
      {
        id: 'bih_03',
        era: 'bihar',
        qHi: 'Mahatma Gandhi ko Champaran aane ka nimantran kis Bihar ke kisan neta ne diya tha?',
        options: ['Raj Kumar Shukla', 'Anugrah Narayan Sinha', 'Shri Krishna Sinha', 'Mazharul Haque'],
        ans: 0,
        hintHi: 'Unhone 1916 ke Lucknow Congress adhiveshan me Gandhiji se mulakat ki thi.',
        noteHi: 'Champaran ke kisan Raj Kumar Shukla ne 1916 ke Lucknow adhiveshan me Gandhiji ko neel kisanon ki durdasha batayi aur unhe Bihar aane ke liye raazi kiya. Unhi ke prayas se 1917 ka aitihasik Champaran Satyagraha sambhav hua.'
      },
      {
        id: 'bih_04',
        era: 'bihar',
        qHi: 'Bhagalpur ke paas sthit prachin Vikramshila Vishwavidyalaya ki sthapna kisne ki thi?',
        options: ['Kumaragupta', 'Dharmapala', 'Gopala', 'Devapala'],
        ans: 1,
        hintHi: 'Ve Pala vansh ke sabse prasiddh shasak the.',
        noteHi: 'Vikramshila Vishwavidyalaya ki sthapna 8vin-9vin shatabdi me Pala vansh ke shasak Dharmapala ne karwayi thi. Yeh Bihar ke Bhagalpur zile (Antichak) me sthit tha aur Vajrayana Bauddh shiksha ka bada kendra tha.'
      },
      {
        id: 'bih_05',
        era: 'bihar',
        qHi: 'Patna ke prasiddh "Golghar" ka nirman 1786 me kis uddeshya se karwaya gaya tha?',
        options: ['Sainya qila banane ke liye', 'Anaaj bhandaran (Granary) ke liye', 'Rajmahal ke roop me', 'Shiksha kendra ke liye'],
        ans: 1,
        hintHi: '1770 ke bhishan akaal ke baad Captain John Garstin ne ise design kiya tha.',
        noteHi: 'Patna ke Golghar ka nirman 1786 me Captain John Garstin ne British fauj aur janta ke liye anaaj surakshit rakhne (granary) ke uddeshya se karwaya tha. Isme 145 seedhiyan hain aur yeh bina stambh (pillarless) stupa aakar me bana hai.'
      },
      {
        id: 'bih_06',
        era: 'bihar',
        qHi: 'Bihar Diwas har varsh kis tarikh ko manaya jata hai?',
        options: ['15 November', '26 January', '22 March', '1 April'],
        ans: 2,
        hintHi: 'Isi din 1912 me Bengal Presidency se alag hokar Bihar prant ka gathan hua tha.',
        noteHi: '22 March 1912 ko angrezon ne Bengal se alag karke Bihar (aur Odisha) prant ka gathan kiya tha. Isi aitihasik din ki yaad me har varsh 22 March ko Bihar Diwas manaya jata hai.'
      },
      {
        id: 'bih_07',
        era: 'bihar',
        qHi: 'Bharat ke pratham Rashtrapati Dr. Rajendra Prasad ka janm Bihar ke kis zile me hua tha?',
        options: ['Patna', 'Siwan (Ziradei)', 'Rohtas', 'Nalanda'],
        ans: 1,
        hintHi: 'Unke gaanv ka naam Ziradei hai aur unhe "Deshratna" kaha jata hai.',
        noteHi: 'Dr. Rajendra Prasad ka janm 3 December 1884 ko Bihar ke Siwan zile ke Ziradei gaanv me hua tha. Ve Samvidhan Sabha ke sthayi adhyaksh aur Bharat ke lagatar do baar Rashtrapati rahne wale ekmatra neta hain.'
      },
      {
        id: 'bih_08',
        era: 'bihar',
        qHi: '1974 me "Sampoorna Kranti" (Total Revolution) ka aahwan kis mahan neta ne Patna ke Gandhi Maidan se kiya?',
        options: ['Karpoori Thakur', 'Jayaprakash Narayan', 'Ram Manohar Lohia', 'Shri Krishna Sinha'],
        ans: 1,
        hintHi: 'Unhe sneh se "Loknayak" kaha jata hai aur Bharat Ratna se sammanit kiya gaya.',
        noteHi: 'Loknayak Jayaprakash Narayan (JP) ne 5 June 1974 ko Patna ke Gandhi Maidan se bhrashtachar aur tanashahi ke khilaf Sampoorna Kranti ka aahwan kiya. Unke andolan ne Bharatiya loktantra ko nayi disha di.'
      },
      {
        id: 'bih_09',
        era: 'bihar',
        qHi: 'Sher Shah Suri ka vishal ashtakoniya maqbara Bihar ke kis shahar me sthit hai?',
        options: ['Rajgir', 'Sasaram (Rohtas)', 'Gaya', 'Munger'],
        ans: 1,
        hintHi: 'Yeh Kaimur pahadiyon ke paas Rohtas zile ka mukhyalaya hai.',
        noteHi: 'Sher Shah Suri ka pratishthit laal balua patthar se bana maqbara Bihar ke Rohtas zile ke Sasaram shahar me ek kritrim jheel ke beech sthit hai. Ise Indo-Islamic vastukala ka behtareen namuna mana jata hai.'
      },
      {
        id: 'bih_10',
        era: 'bihar',
        qHi: 'Swatantra Bihar ke pratham Mukhyamantri kaun the, jinhe "Bihar Kesari" bhi kaha jata hai?',
        options: ['Anugrah Narayan Sinha', 'Shri Krishna Sinha', 'Bhola Paswan Shastri', 'Bindeshwari Dubey'],
        ans: 1,
        hintHi: 'Ve 1946 se 1961 tak Bihar ke mukhyamantri rahe aur zamindari unmoolan me aage the.',
        noteHi: 'Dr. Shri Krishna Sinha (Shri Babu) azaad Bihar ke pratham Mukhyamantri the, jinhe "Bihar Kesari" ke naam se jana jata hai. Unke saath Dr. Anugrah Narayan Sinha (Bihar Vibhuti) pratham Up-Mukhyamantri aur Vitta Mantri bane.'
      }
    ],

    oneLiners: [
      /* Ancient (6) */
      { id: 'ol_01', era: 'ancient', title: 'Lothal Dockyard', lines: ['Lothal Gujarat me Bhogava nadi ke kinare Sindhu Sabhyata ka pramukh bandargah tha.', 'Yahan pakki eenton ka vishal godi-bada mila hai.'] },
      { id: 'ol_02', era: 'ancient', title: 'Rigveda & Gayatri Mantra', lines: ['Rigveda sabse prachin Ved hai jisme 10 mandal aur 1028 sukt hain.', 'Gayatri Mantra iske teesre mandal me Vishwamitra dwara rachit hai.'] },
      { id: 'ol_03', era: 'ancient', title: 'Gautam Buddha — 4 Mukhya Sthal', lines: ['Janm Lumbini me, gyan Bodh Gaya me, pratham updesh Sarnath me aur mahaparinirvana Kushinagar me hua.', 'In charon sthanon ko yaad rakhna exam me har baar kaam aata hai.'] },
      { id: 'ol_04', era: 'ancient', title: 'Kalinga Yuddh 261 BCE', lines: ['Samrat Ashoka ne 261 Eesa Purv me Kalinga par vijay paayi aur phir yuddh tyag diya.', 'Iska varnan Ashoka ke 13ven brihat shilalekh me milta hai.'] },
      { id: 'ol_05', era: 'ancient', title: 'Kautilya & Megasthenes', lines: ['Kautilya ne rajneeti par Arthashastra likha aur Megasthenes ne Maurya samaj par Indica likhi.', 'Dono Chandragupta Maurya ke kaal se jude hain.'] },
      { id: 'ol_06', era: 'ancient', title: 'Nalanda & Samudragupta', lines: ['Gupta shasak Kumaragupta I ne Nalanda Vishwavidyalaya banwaya.', 'Samudragupta ko unki vijayon ke karan Bharat ka Napoleon kaha jata hai.'] },

      /* Medieval (6) */
      { id: 'ol_07', era: 'medieval', title: 'Panipat ke 3 Yuddh', lines: ['Pehla Panipat 1526 (Babur vs Ibrahim Lodi), doosra 1556 (Akbar vs Hemu) aur teesra 1761 (Maratha vs Abdali).', 'Yeh teeno varsh exam ke super-hit sawal hain.'] },
      { id: 'ol_08', era: 'medieval', title: 'Sher Shah Suri Sudhar', lines: ['Sher Shah Suri ne Grand Trunk Road banwayi, Rupiya sikka chalwaya aur Patta-Qabuliyat bhumi vyavastha shuru ki.', 'Unka maqbara Sasaram (Rohtas) me hai.'] },
      { id: 'ol_09', era: 'medieval', title: 'Akbar — Din-i-Ilahi 1582', lines: ['Akbar ne 1582 me Din-i-Ilahi chalaya aur 1575 me Fatehpur Sikri me Ibadatkhana banwaya.', 'Abul Fazl ne Akbarnama aur Ain-i-Akbari likhi.'] },
      { id: 'ol_10', era: 'medieval', title: 'Vijayanagara 1336', lines: ['Harihara aur Bukka ne 1336 me Vijayanagara samrajya ki sthapna ki jiski rajdhani Hampi thi.', 'Krishnadevaraya is samrajya ke sabse prasiddh shasak the.'] },
      { id: 'ol_11', era: 'medieval', title: 'Shivaji Maharaj — Raigad 1674', lines: ['Chhatrapati Shivaji Maharaj ka rajyabhishek 1674 me Raigad kile me hua.', 'Unhone prashasan ke liye Ashtapradhan mantriparishad banayi.'] },
      { id: 'ol_12', era: 'medieval', title: 'Alauddin Khalji Market Control', lines: ['Alauddin Khalji ne bazar niyantran pranali aur sainikon ki daag-huliya pratha shuru ki.', 'Qutb Minar Aibak ne shuru aur Iltutmish ne poora karwaya.'] },

      /* Modern (6) */
      { id: 'ol_13', era: 'modern', title: 'Plassey 1757 & Buxar 1764', lines: ['1757 Plassey me Robert Clive ne Siraj-ud-Daulah ko haraya aur 1764 Buxar me Hector Munro ne sanyukt sena ko.', 'Buxar ke baad angrez Bharat ke vastavik shasak ban gaye.'] },
      { id: 'ol_14', era: 'modern', title: '1857 Kranti ki Shuruat', lines: ['10 May 1857 ko Meerut se vidhivat kranti shuru hui aur Barrackpore me Mangal Pandey ne pehla vidroh kiya.', 'Delhi me Bahadur Shah Zafar aur Jhansi me Rani Lakshmibai ne morcha sambhala.'] },
      { id: 'ol_15', era: 'modern', title: 'Congress Sthapna 1885', lines: ['28 December 1885 ko Bombay me A.O. Hume ke prayas se Bharatiya Rashtriya Congress bani.', 'Pratham adhyaksh W.C. Bonnerjee the.'] },
      { id: 'ol_16', era: 'modern', title: 'Gandhi Yug Timeline', lines: ['1917 Champaran, 1920 Asahyog, 1930 Dandi March (Savinay Avagya) aur 1942 Bharat Chhodo Andolan.', 'In chaar varshon ka kram yaad rakhne se 5+ MCQ pakke ho jate hain.'] },
      { id: 'ol_17', era: 'modern', title: 'Jallianwala Bagh 1919', lines: ['13 April 1919 ko Amritsar me General Dyer ne goli chalwayi thi.', 'Virodh me Rabindranath Tagore ne Knighthood aur Gandhiji ne Kaiser-i-Hind upadhi lauta di.'] },
      { id: 'ol_18', era: 'modern', title: 'Samvidhan Nirman', lines: ['Praroop Samiti ke adhyaksh Dr. B.R. Ambedkar aur Samvidhan Sabha ke sthayi adhyaksh Dr. Rajendra Prasad the.', '26 November 1949 ko angikrit aur 26 January 1950 ko laagu hua.'] },

      /* Bihar (6) */
      { id: 'ol_19', era: 'bihar', title: 'Pataliputra & Vikramshila', lines: ['Udayin ne Ganga-Son sangam par Pataliputra basaya tha.', 'Pala shasak Dharmapala ne Bhagalpur me Vikramshila Vishwavidyalaya ki sthapna ki.'] },
      { id: 'ol_20', era: 'bihar', title: 'Veer Kunwar Singh 1857', lines: ['Jagdishpur ke Babu Veer Kunwar Singh ne 80 varsh ki umr me 1857 kranti me Bihar ka netritva kiya.', '23 April ko Bihar me Vijayotsav manaya jata hai.'] },
      { id: 'ol_21', era: 'bihar', title: 'Champaran & Raj Kumar Shukla', lines: ['1916 Lucknow adhiveshan me Raj Kumar Shukla ne Gandhiji ko Champaran bulaya.', '1917 ke andolan ne Tinkathia (3/20 neel kheti) pratha ko khatam kiya.'] },
      { id: 'ol_22', era: 'bihar', title: 'Golghar 1786 & Bihar Diwas', lines: ['Patna ka Golghar 1786 me Captain John Garstin ne anaaj bhandaran ke liye banwaya.', '22 March 1912 ko Bihar Bengal se alag hokar naya prant bana.'] },
      { id: 'ol_23', era: 'bihar', title: 'Dr. Rajendra Prasad & Shri Babu', lines: ['Deshratna Dr. Rajendra Prasad (Ziradei, Siwan) Bharat ke pratham Rashtrapati the.', 'Bihar Kesari Dr. Shri Krishna Sinha azaad Bihar ke pratham Mukhyamantri the.'] },
      { id: 'ol_24', era: 'bihar', title: 'JP & Sampoorna Kranti 1974', lines: ['Loknayak Jayaprakash Narayan ne 5 June 1974 ko Patna Gandhi Maidan se Sampoorna Kranti ka naara diya.', 'Sasaram ka Sher Shah Suri maqbara Rohtas zile ki shaan hai.'] }
    ]
  };

  window.ITIHAS_DATA = {
    schemaVersion: 2,
    activeSubject: 'history',
    subjects: {
      history: HISTORY_PACK
    },

    /** Multi-subject plugin hook: register Physics, Chemistry, Math, Bio, English, Hindi */
    registerSubjectPack(pack) {
      if (!pack || !pack.id || !Array.isArray(pack.questions)) {
        console.warn('[ITIHAS_DATA] Invalid subject pack ignored:', pack);
        return false;
      }
      this.subjects[pack.id] = pack;
      return true;
    },

    getActivePack() {
      return this.subjects[this.activeSubject] || this.subjects.history;
    },

    difficulties: {
      easy: { id: 'easy', label: 'Easy', time: 18, xpMult: 1.0, coinMult: 1.0, dmg: 22 },
      pro: { id: 'pro', label: 'Pro', time: 12, xpMult: 1.25, coinMult: 1.2, dmg: 26 },
      heroic: { id: 'heroic', label: 'Heroic', time: 8, xpMult: 1.5, coinMult: 1.4, dmg: 30 }
    },

    ranks: [
      { id: 'bronze', name: 'Bronze', minXp: 0, color: '#cd7f32', icon: '🥉' },
      { id: 'silver', name: 'Silver', minXp: 300, color: '#cbd5e1', icon: '🥈' },
      { id: 'gold', name: 'Gold', minXp: 800, color: '#f59e0b', icon: '🥇' },
      { id: 'diamond', name: 'Diamond', minXp: 1500, color: '#06b6d4', icon: '💎' },
      { id: 'heroic', name: 'Heroic', minXp: 2500, color: '#ef4444', icon: '🔥' },
      { id: 'grandmaster', name: 'Grandmaster', minXp: 4000, color: '#facc15', icon: '👑' }
    ],

    zones: [
      { name: 'Magadh Perimeter', radius: 44, alive: 24 },
      { name: 'Nalanda Ridge', radius: 37, alive: 18 },
      { name: 'Sasaram Citadel', radius: 30, alive: 12 },
      { name: 'Champaran Ridge', radius: 23, alive: 7 },
      { name: 'Final Safe Zone', radius: 15, alive: 3 }
    ],

    csShop: [
      { id: 'vest', name: 'Lvl-2 Vest', cost: 40, desc: 'Agle wrong hit ka damage block', icon: '🛡️' },
      { id: 'medkit', name: 'Medkit Pack', cost: 35, desc: '+40 HP instant heal', icon: '🩹' },
      { id: 'scope', name: '50-50 Scope', cost: 30, desc: '+1 extra 50-50 lifeline', icon: '🎯' },
      { id: 'chrono', name: 'Chrono +5s', cost: 45, desc: 'Agle round me +5s timer', icon: '⏱️' }
    ],

    commanders: {
      all: { name: 'Chronos Vanguard', squad: 'All-Era Elite Squad', title: 'Zone Commander', badge: 'CV' },
      ancient: { name: 'Rakshak Senapati', squad: 'Prachin Garrison', title: 'Fort Guardian', badge: 'RS' },
      medieval: { name: 'Lohagarh Captain', squad: 'Iron Cavalry', title: 'Siege Commander', badge: 'LC' },
      modern: { name: 'Viceroy Recon', squad: 'Imperial Unit 42', title: 'Sector Warden', badge: 'VR' },
      bihar: { name: 'Magadh Sentinel', squad: 'Pataliputra Guard', title: 'Citadel Boss', badge: 'MS' },
      revenge: { name: 'Shadow Recall', squad: 'Weak-Spot Squad', title: 'Revenge Target', badge: 'SR' }
    },

    killFeedLines: [
      'Safe zone shrinking soon — stay sharp!',
      'Rival squad down near Nalanda Ridge — 14 alive',
      'Airdrop incoming on 3-streak!',
      'Intel radar pinged high-value exam target',
      'Enemy flank eliminated at Sasaram Sector',
      'Zone velocity rising — fast headshot saves HP!',
      'Supply crate spotted in Final Safe Zone'
    ],

    bountyPool: [
      { id: 'b_headshot3', title: '3 Headshots maaro', metric: 'headshots', target: 3, rewardXp: 80, icon: '🎯' },
      { id: 'b_drill5', title: '5 Training Drills karo', metric: 'drills', target: 5, rewardXp: 65, icon: '⚡' },
      { id: 'b_win1', title: '1 Match jeeto (BR/CS)', metric: 'wins', target: 1, rewardXp: 100, icon: '🏆' },
      { id: 'b_correct8', title: '8 Sawal sahi karo', metric: 'correct', target: 8, rewardXp: 75, icon: '✅' },
      { id: 'b_note2', title: '2 Notes Vault me save karo', metric: 'notesSaved', target: 2, rewardXp: 60, icon: '📌' },
      { id: 'b_streak3', title: '3-Streak combo banao', metric: 'maxStreak', target: 3, rewardXp: 85, icon: '🔥' }
    ],

    achievements: [
      { id: 'ach_first', title: 'First Blood', desc: 'Pehla sahi kill/answer score karo', icon: '🩸', check: s => s.kills >= 1 },
      { id: 'ach_sniper', title: 'Sniper', desc: '5 Headshots poora karo', icon: '🎯', check: s => s.headshots >= 5 },
      { id: 'ach_bihar', title: 'Bihar Champion', desc: 'Bihar era ke 6+ sawal master karo', icon: '🔥', check: s => (s.eraCorrectCounts.bihar || 0) >= 6 },
      { id: 'ach_notes', title: 'Note Collector', desc: '10 Notes bookmark karo', icon: '📚', check: s => s.savedNotes.length >= 10 },
      { id: 'ach_streak', title: 'Combo King', desc: '5 Best Streak hasil karo', icon: '⚡', check: s => s.bestStreak >= 5 },
      { id: 'ach_revenge', title: 'Weakness Slayer', desc: '3 Revenge sawal clear karo', icon: '💀', check: s => s.revengeCleared >= 3 }
    ]
  };
})();
