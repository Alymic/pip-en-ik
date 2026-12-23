/* Pip & ik — leerapp voor peuters. Alles lokaal, geen netwerkverkeer. */
'use strict';
(() => {
const VERSION = '2.9.2';
/* Passen index.html en app.js niet bij elkaar, haal dan alles vers op en laad opnieuw.
   De offline kopie gaat pas weg als de server echt antwoordt. Opnames en foto's (IndexedDB) blijven staan. */
if(document.documentElement.dataset.v !== VERSION){
  let pogingen=0; try{ pogingen=+sessionStorage.getItem('pip.fix')||0; }catch(e){ pogingen=9; }
  if(pogingen<2){
    const zet=n=>{ try{ sessionStorage.setItem('pip.fix',n); }catch(e){} };
    const vers=u=>Promise.race([fetch(u,{cache:'reload'}),new Promise((_,rej)=>setTimeout(()=>rej(new Error('traag')),8000))]).then(r=>{ if(!r.ok) throw new Error('http '+r.status); });
    Promise.all(['index.html','app.js','styles.css'].map(vers)).then(async()=>{
      zet(pogingen+1);
      if(window.caches) for(const k of await caches.keys()) if(k.startsWith('pip-')) await caches.delete(k);
      if(navigator.serviceWorker) for(const r of await navigator.serviceWorker.getRegistrations()) if(r.scope.includes('/pip')) await r.update().catch(()=>{});
    }).catch(()=>zet(9)).then(()=>location.reload());
    return;
  }
}
try{ sessionStorage.removeItem('pip.fix'); }catch(e){}
/* Eigen gegevens staan niet in de code maar in instellingen.json naast de app, alleen op jullie eigen Home Assistant:
   {"webhook":"...", "child":"...", "childRu":"..."}. Zonder dat bestand werkt de app gewoon, maar zonder rapport. */
const LOKAAL=(()=>{ try{ return JSON.parse(localStorage.getItem('pip.lokaal')||'{}')||{}; }catch(e){ return {}; } })();

/* =========================================================
   Inhoud. Teksten mag je aanpassen; {name} = naam van het kind.
   ========================================================= */
const P = {
  hello:{nl:'Hallo {name}!',ru:'Привет, {name}!',tip:'Blij en enthousiast'},
  naam:{nl:'{name}',ru:'{name}',tip:'Alleen de naam, zoals je haar roept'},
  thatis:{nl:'Dat is',ru:'Это',tip:'Alleen deze woorden, het antwoord volgt los'},
  where:{nl:'Waar is',ru:'Где',tip:'Alleen deze woorden, het antwoord volgt los'},
  retry:{nl:'Probeer het nog eens.',ru:'Попробуй ещё раз.',tip:'Vriendelijk, niet streng'},
  praise1:{nl:'Goed zo!',ru:'Молодец!'},
  praise2:{nl:'Knap hoor!',ru:'Умница!'},
  praise3:{nl:'Super!',ru:'Отлично!'},
  great:{nl:'Wauw, wat goed van jou!',ru:'Вау, как здорово!',tip:'Groot feest'},
  count:{nl:'Tel maar mee!',ru:'Давай считать!'},
  bubble:{nl:'Tik op de bel!',ru:'Лопни пузырёк!'},
  drag:{nl:'Breng de ster naar het doosje.',ru:'Отнеси звёздочку в коробочку.'},
  sort:{nl:'Zet de vormen op hun plek.',ru:'Поставь фигуры на место.'},
  draw:{nl:'Wat ga je tekenen?',ru:'Давай рисовать!'},
  done:{nl:'Klaar! Goed gespeeld!',ru:'Всё! Хорошо поиграли!'},
  t_colors:{nl:'Kleuren',ru:'Цвета'},
  t_count:{nl:'Tellen',ru:'Считаем'},
  t_shapes:{nl:'Vormen',ru:'Фигуры'},
  t_animals:{nl:'Dieren',ru:'Животные'},
  t_tap:{nl:'Tikken',ru:'Нажимай'},
  t_draw:{nl:'Tekenen',ru:'Рисуем'},
  t_size:{nl:'Groot en klein',ru:'Большой и маленький'},
  t_memory:{nl:'Memory',ru:'Пары'},
  t_photos:{nl:"Foto's",ru:'Фото'},
  t_fetch:{nl:'Ga het halen',ru:'Принеси'},
  t_repeat:{nl:'Zeg jij het',ru:'Повтори'},
  t_opp:{nl:'Tegenstellingen',ru:'Противоположности'},
  t_letters:{nl:'Letters',ru:'Буквы'},
  t_pip:{nl:'Pip kiest',ru:'Пип выбирает'},
  t_zorg:{nl:'Verzorgen',ru:'Заботимся'},
  t_hide:{nl:'Verstoppertje',ru:'Прятки'},
  m_intro:{nl:'Nu jij, in het echt!',ru:'А теперь по-настоящему!'},
  m_color:{nl:'Zoek iets met deze kleur:',ru:'Найди что-нибудь такого цвета:'},
  m_shape:{nl:'Zoek deze vorm:',ru:'Найди такую форму:'},
  m_count:{nl:'Pak zoveel lepels:',ru:'Принеси столько ложек:'},
  m_animal:{nl:'Doe dit dier na:',ru:'Покажи, как делает:'},
  m_table:{nl:'Leg je knuffel onder de tafel!',ru:'Положи игрушку под стол!'},
  m_chair:{nl:'Zet je knuffel op de stoel!',ru:'Посади игрушку на стул!'},
  m_jump:{nl:'Spring drie keer!',ru:'Прыгни три раза!'},
  m_hug:{nl:'Geef een dikke knuffel!',ru:'Обними крепко-крепко!'},
  e_moe:{nl:'Pip wordt moe. Nog één verhaaltje.',ru:'Пип устал. Ещё одна сказка.'},
  e_slaap:{nl:'Pip gaat slapen. Tot straks!',ru:'Пип ложится спать. До встречи!'},
  t_story:{nl:'Verhaaltjes',ru:'Сказки'},
  t_stick:{nl:'Plakboek',ru:'Наклейки'},
  t_music:{nl:'Muziek',ru:'Музыка'},
  v_einde:{nl:'Dat was het verhaaltje. Nog een keer?',ru:'Вот и сказочке конец. Ещё разок?'},
  st_do:{nl:'Plak maar!',ru:'Приклеивай!'},
  st_new:{nl:'Kijk, een nieuwe sticker!',ru:'Смотри, новая наклейка!'},
  mu_do:{nl:'Speel maar mee!',ru:'Сыграй со мной!'},
  h_bath:{nl:'In het bad!',ru:'В ванне!'},
  h_closet:{nl:'In de kast!',ru:'В шкафу!'},
  h_bush:{nl:'Achter de struik!',ru:'За кустом!'},
  hp_bath:{nl:'Verstop hem in het bad!',ru:'Спрячь его в ванну!'},
  hp_closet:{nl:'Verstop hem in de kast!',ru:'Спрячь его в шкаф!'},
  hp_bush:{nl:'Verstop hem achter de struik!',ru:'Спрячь его за куст!'},
  h_count:{nl:'Ogen dicht! Een, twee, drie!',ru:'Закрой глазки! Раз, два, три!'},
  h_where:{nl:'Waar is hij? Zoek maar!',ru:'Где он? Ищи!'},
  h_not:{nl:'Hier niet!',ru:'Здесь нет!'},
  h_found:{nl:'Gevonden!',ru:'Нашла!'},
  h_box:{nl:'In de doos!',ru:'В коробке!'},
  h_table:{nl:'Onder de tafel!',ru:'Под столом!'},
  h_couch:{nl:'Achter de bank!',ru:'За диваном!'},
  h_bed:{nl:'Onder het bed!',ru:'Под кроватью!'},
  h_tree:{nl:'Achter de boom!',ru:'За деревом!'},
  h_bucket:{nl:'In de emmer!',ru:'В ведре!'},
  hp_box:{nl:'Verstop hem in de doos!',ru:'Спрячь его в коробку!'},
  hp_table:{nl:'Verstop hem onder de tafel!',ru:'Спрячь его под стол!'},
  hp_couch:{nl:'Verstop hem achter de bank!',ru:'Спрячь его за диван!'},
  hp_bed:{nl:'Verstop hem onder het bed!',ru:'Спрячь его под кровать!'},
  hp_tree:{nl:'Verstop hem achter de boom!',ru:'Спрячь его за дерево!'},
  hp_bucket:{nl:'Verstop hem in de emmer!',ru:'Спрячь его в ведро!'},
  fig_snd:{nl:'Pika pika!',ru:'Пика пика!'},
  givefig:{nl:'Geef hem er zoveel:',ru:'Дай ему:'},
  z_eat:{nl:'Hij heeft honger. Geef hem eten!',ru:'Он голодный. Покорми его!'},
  z_sleep:{nl:'Hij is moe. Leg hem in bed!',ru:'Он устал. Уложи его спать!'},
  z_wash:{nl:'Hij is vies. Was hem!',ru:'Он грязный. Помой его!'},
  z_drink:{nl:'Hij heeft dorst. Geef hem drinken!',ru:'Он хочет пить. Дай ему попить!'},
  z_hug:{nl:'Hij is verdrietig. Geef hem een knuffel!',ru:'Ему грустно. Обними его!'},
  z_dress:{nl:'Hij heeft het koud. Doe zijn jas aan!',ru:'Ему холодно. Надень ему куртку!'},
  z_thanks:{nl:'Dankjewel! Nu is hij blij.',ru:'Спасибо! Теперь он рад.'},
  t_next:{nl:'Nu gaan we',ru:'Теперь играем'},
  whosays:{nl:'Wie zegt dat?',ru:'Кто так говорит?'},
  drag2:{nl:'Breng het dier naar zijn huisje.',ru:'Отведи зверька в домик.'},
  whois:{nl:'Wie is dit?',ru:'Кто это?'},
  act_hug:{nl:'Geef het een knuffel.',ru:'Обними его.'},
  act_couch:{nl:'Leg het op de bank.',ru:'Положи на диван.'},
  act_give:{nl:'En geef het aan mij.',ru:'И дай мне.'},
  bq_see:{nl:'Wat zie je?',ru:'Что ты видишь?'},
  bq_do:{nl:'Wat doet het?',ru:'Что он делает?'},
  seeN:{nl:'Waar zie je',ru:'Где'},
  howmany:{nl:'Hoeveel zijn het?',ru:'Сколько их?'},
  give:{nl:'Leg er zoveel in het mandje:',ru:'Положи в корзинку:'},
  thereare:{nl:'Het zijn er',ru:'Их'},
  biggest:{nl:'Tik op de grootste!',ru:'Покажи самый большой!'},
  smallest:{nl:'Tik op de kleinste!',ru:'Покажи самый маленький!'},
  sayafter:{nl:'Zeg jij het ook!',ru:'А теперь ты, повтори!',tip:'Nodig uit, wacht daarna even'},
  o_happy:{nl:"de blije",ru:"весёлый"},
  o_sad:{nl:"de verdrietige",ru:"грустный"},
  o_many:{nl:"veel",ru:"много"},
  o_few:{nl:"weinig",ru:"мало"},
  o_full:{nl:"vol",ru:"полный"},
  o_empty:{nl:"leeg",ru:"пустой"},
  o_long:{nl:"lang",ru:"длинный"},
  o_short:{nl:"kort",ru:"короткий"},
  o_open:{nl:"open",ru:"открыто"},
  o_closed:{nl:"dicht",ru:"закрыто"},
  o_fast:{nl:"de snelle",ru:"быстрый"},
  o_slow:{nl:"de langzame",ru:"медленный"},
  o_warm:{nl:"warm",ru:"тёплый"},
  o_cold:{nl:"koud",ru:"холодный"},
  l_a:{nl:"A",ru:"А"},
  l_b:{nl:"B",ru:"Б"},
  l_m:{nl:"M",ru:"М"},
  l_o:{nl:"O",ru:"О"},
  l_p:{nl:"P",ru:"П"},
  l_s:{nl:"S",ru:"С"},
  l_t:{nl:"T",ru:"Т"},
  l_i:{nl:"I",ru:"И"},

  t_book:{nl:'Voorlezen',ru:'Читаем'},
  fetch:{nl:'Ga het halen en breng het hier!',ru:'Найди это и принеси сюда!',tip:'Enthousiast, als een spelletje'},
  found:{nl:'Gevonden!',ru:'Нашла!'},
  turn:{nl:'Tik voor de volgende bladzijde.',ru:'Нажми, чтобы перевернуть страницу.'},
  day_01:{nl:"Goedemorgen, zonnetje!",ru:"Доброе утро, солнышко!",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_02:{nl:"Tijd om te eten!",ru:"Пора кушать!",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_03:{nl:"Kom, we wassen onze handjes.",ru:"Давай помоем ручки.",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_04:{nl:"Wil je wat drinken?",ru:"Хочешь попить?",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_05:{nl:"Kom, we gaan naar buiten!",ru:"Пойдём гулять!",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_06:{nl:"Waar zijn je laarsjes?",ru:"Где твои сапожки?",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_07:{nl:"We ruimen het speelgoed op.",ru:"Убираем игрушки.",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_08:{nl:"Kom, we lezen een boekje.",ru:"Давай почитаем книжку.",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_09:{nl:"Tijd om in bad te gaan!",ru:"Пора купаться!",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_10:{nl:"Voorzichtig!",ru:"Осторожно!",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_11:{nl:"Wat knap van jou!",ru:"Какая ты молодец!",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_12:{nl:"Ik hou van jou.",ru:"Я тебя люблю.",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_13:{nl:"Kom eens hier bij mama.",ru:"Иди сюда, к маме.",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_14:{nl:"Tijd om te slapen.",ru:"Пора спать.",tip:'Warm en gewoon, zoals je het thuis zegt'},
  day_15:{nl:"Welterusten, slaap lekker.",ru:"Спокойной ночи, сладких снов.",tip:'Warm en gewoon, zoals je het thuis zegt'},
  big:{nl:'Tik op de grote!',ru:'Покажи большой!'},
  small:{nl:'Tik op de kleine!',ru:'Покажи маленький!'},
  memory:{nl:'Zoek twee dezelfde!',ru:'Найди две одинаковые!'},
  c_red:{nl:'rood',ru:'красный'},
  c_blue:{nl:'blauw',ru:'синий'},
  c_yellow:{nl:'geel',ru:'жёлтый'},
  c_green:{nl:'groen',ru:'зелёный'},
  c_orange:{nl:'oranje',ru:'оранжевый'},
  c_purple:{nl:'paars',ru:'фиолетовый'},
  c_pink:{nl:'roze',ru:'розовый'},
  c_black:{nl:'zwart',ru:'чёрный'},
  s_circle:{nl:'de cirkel',ru:'круг'},
  s_square:{nl:'het vierkant',ru:'квадрат'},
  s_triangle:{nl:'de driehoek',ru:'треугольник'},
  s_star:{nl:'de ster',ru:'звезда'},
  s_heart:{nl:'het hartje',ru:'сердечко'},
  a_cow:{nl:'de koe',ru:'корова'},       a_cow_snd:{nl:'Boe!',ru:'Му-у!',tip:'Doe het geluid na'},
  a_dog:{nl:'de hond',ru:'собака'},      a_dog_snd:{nl:'Woef woef!',ru:'Гав-гав!',tip:'Doe het geluid na'},
  a_cat:{nl:'de kat',ru:'кошка'},        a_cat_snd:{nl:'Miauw!',ru:'Мяу!',tip:'Doe het geluid na'},
  a_pig:{nl:'het varken',ru:'свинья'},   a_pig_snd:{nl:'Knor knor!',ru:'Хрю-хрю!',tip:'Doe het geluid na'},
  a_sheep:{nl:'het schaap',ru:'овечка'}, a_sheep_snd:{nl:'Bèèè!',ru:'Бе-е-е!',tip:'Doe het geluid na'},
  a_duck:{nl:'de eend',ru:'утка'},       a_duck_snd:{nl:'Kwak kwak!',ru:'Кря-кря!',tip:'Doe het geluid na'},
  a_horse:{nl:'het paard',ru:'лошадка'}, a_horse_snd:{nl:'Hihihi!',ru:'И-го-го!',tip:'Doe het geluid na'},
  a_hen:{nl:'de kip',ru:'курочка'},      a_hen_snd:{nl:'Tok tok tok!',ru:'Ко-ко-ко!',tip:'Doe het geluid na'}
};
const NUM = {
  nl:['één','twee','drie','vier','vijf','zes','zeven','acht','negen','tien','elf','twaalf','dertien','veertien','vijftien','zestien','zeventien','achttien','negentien','twintig'],
  ru:['один','два','три','четыре','пять','шесть','семь','восемь','девять','десять','одиннадцать','двенадцать','тринадцать','четырнадцать','пятнадцать','шестнадцать','семнадцать','восемнадцать','девятнадцать','двадцать']
};
NUM.nl.forEach((w,i)=>{ P['n'+(i+1)] = {nl:w, ru:NUM.ru[i]}; });
/* Zinnen met haar naam erin. Kans: hoe vaak Pip de zin met naam kiest. Zonder naamopname gebruikt hij de gewone zin. */
P.v_kies={nl:'Kies maar een boek!',ru:'Выбирай книжку!'}; P.home_wat={nl:'Wat gaan we doen?',ru:'Во что поиграем?'};
const NAAMZIN={
  hello:[1,'Hallo {name}!','Привет, {name}!'], home_wat:[1,'Wat gaan we doen, {name}?','Во что поиграем, {name}?'], v_kies:[1,'Kies maar een boek, {name}!','Выбирай книжку, {name}!'],
  where:[.35,'{name}, waar is','{name}, где'], praise1:[.75,'Goed zo, {name}!','Молодец, {name}!'], praise2:[.75,'Knap hoor, {name}!','Умница, {name}!'], praise3:[.75,'Super, {name}!','Отлично, {name}!'],
  great:[1,'Wauw {name}, wat goed van jou!','Вау, {name}, как здорово!'], retry:[.7,'Probeer het nog eens, {name}.','Попробуй ещё раз, {name}.'],
  count:[1,'Tel maar mee, {name}!','{name}, давай считать!'], bubble:[1,'Tik op de bel, {name}!','{name}, лопни пузырёк!'], draw:[1,'Wat ga jij tekenen, {name}?','{name}, что ты нарисуешь?'],
  memory:[1,'Zoek twee dezelfde, {name}!','{name}, найди две одинаковые!'], fetch:[.7,'Ga het halen, {name}, en breng het hier!','{name}, найди это и принеси сюда!'], sayafter:[.4,'Zeg jij het ook, {name}!','А теперь ты, {name}, повтори!'],
  whosays:[.5,'Wie zegt dat, {name}?','{name}, кто так говорит?'], howmany:[.5,'Hoeveel zijn het, {name}?','{name}, сколько их?'], h_where:[.6,'Waar is hij, {name}? Zoek maar!','{name}, где он? Ищи!'], h_found:[.6,'Gevonden, {name}!','Нашла, {name}!'],
  z_thanks:[.7,'Dankjewel, {name}! Nu is hij blij.','Спасибо, {name}! Теперь он рад.'], m_intro:[1,'Nu jij, {name}, in het echt!','А теперь ты, {name}, по-настоящему!'], m_hug:[1,'{name}, geef een dikke knuffel!','{name}, обними крепко-крепко!'],
  e_moe:[1,'Pip wordt moe, {name}. Nog één verhaaltje.','Пип устал, {name}. Ещё одна сказка.'], e_slaap:[1,'Pip gaat slapen. Dag {name}, tot straks!','Пип ложится спать. Пока, {name}, до встречи!'],
  v_einde:[1,'Dat was het verhaaltje, {name}. Nog een keer?','Вот и сказочке конец, {name}. Ещё разок?'], v_slaap_6:[1,'Welterusten, Pip. Welterusten, {name}.','Спокойной ночи, Пип. Спокойной ночи, {name}.'],
  st_new:[1,'Kijk {name}, een nieuwe sticker!','Смотри, {name}, новая наклейка!'], st_do:[.6,'Plak maar, {name}!','Приклеивай, {name}!'], mu_do:[1,'Speel maar mee, {name}!','{name}, сыграй со мной!']
};
Object.entries(NAAMZIN).forEach(([k,v])=>{ P[k+'_n']={nl:v[1],ru:v[2],tip:'Met haar naam, zoals je haar echt aanspreekt'}; });
const LANGS = {nl:{tts:'nl-NL',label:'Nederlands'}, ru:{tts:'ru-RU',label:'Русский'}};
const PRAISE = ['praise1','praise2','praise3'];

const COLORS = [
  {key:'c_red',hex:'#FF4B55',d:'#C9303A'},{key:'c_blue',hex:'#1E5FD9',d:'#163F99'},
  {key:'c_yellow',hex:'#FFD028',d:'#D9A700'},{key:'c_green',hex:'#3CC66B',d:'#24944B'},
  {key:'c_orange',hex:'#FF8A2A',d:'#D2620E'},{key:'c_purple',hex:'#A45CFF',d:'#7633D6'},
  {key:'c_pink',hex:'#FF7EB6',d:'#D9518E'},{key:'c_black',hex:'#33334A',d:'#16162A'}
];
const COLOR_GAME = COLORS.filter(c=>c.key!=='c_black');
const SHAPES = ['s_circle','s_square','s_triangle','s_star','s_heart'].map(key=>({key}));
const ANIMALS = [
  {key:'a_cow',e:'🐮'},{key:'a_dog',e:'🐶'},{key:'a_cat',e:'🐱'},{key:'a_pig',e:'🐷'},
  {key:'a_sheep',e:'🐑'},{key:'a_duck',e:'🦆'},{key:'a_horse',e:'🐴'},{key:'a_hen',e:'🐔'}
];
const OPPOSITES=[
  [{key:'o_happy',e:'😀'},{key:'o_sad',e:'😢'}],
  [{key:'o_many',e:'🍎🍎🍎🍎'},{key:'o_few',e:'🍎'}],
  [{key:'o_fast',e:'🐇'},{key:'o_slow',e:'🐢'}],
  [{key:'o_full',svg:'<svg viewBox="0 0 100 100"><path d="M26 18h48l-6 70H32z" fill="#E8F4FF" stroke="#33334A" stroke-width="4" stroke-linejoin="round"/><path d="M29 30h42l-5 56H34z" fill="#FF8A2A"/></svg>'},
   {key:'o_empty',svg:'<svg viewBox="0 0 100 100"><path d="M26 18h48l-6 70H32z" fill="#E8F4FF" stroke="#33334A" stroke-width="4" stroke-linejoin="round"/></svg>'}],
  [{key:'o_long',svg:'<svg viewBox="0 0 100 100"><g transform="rotate(-30 50 50)"><rect x="4" y="44" width="80" height="14" rx="3" fill="#FFD028" stroke="#D9A700" stroke-width="2"/><path d="M84 44l12 7-12 7z" fill="#F5D7A8"/><rect x="4" y="44" width="10" height="14" fill="#FF7EB6"/></g></svg>'},
   {key:'o_short',svg:'<svg viewBox="0 0 100 100"><g transform="rotate(-30 50 50)"><rect x="34" y="44" width="24" height="14" rx="3" fill="#FFD028" stroke="#D9A700" stroke-width="2"/><path d="M58 44l12 7-12 7z" fill="#F5D7A8"/><rect x="34" y="44" width="8" height="14" fill="#FF7EB6"/></g></svg>'}]
];
/* Letters: eerst die van haar eigen naam, aangevuld met makkelijke letters. Per taal het eigen alfabet. */
const CYR_KEY={А:'a',Б:'b',В:'v',Г:'g',Д:'d',Е:'e',Ё:'yo',Ж:'zh',З:'z',И:'i',Й:'j',К:'k',Л:'l',М:'m',Н:'n',О:'o',П:'p',Р:'r',С:'s',Т:'t',У:'u',Ф:'f',Х:'h',Ц:'c',Ч:'ch',Ш:'sh',Щ:'sch',Ъ:'hard',Ы:'y',Ь:'soft',Э:'eh',Ю:'yu',Я:'ya'};
const LAT='ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
LAT.forEach(L=>{ P['lat_'+L.toLowerCase()]={nl:L,ru:L,tip:'Zeg de klank, niet de letternaam'}; });
Object.entries(CYR_KEY).forEach(([L,k])=>{ P['cyr_'+k]={nl:L,ru:L,tip:'Zeg de klank, niet de letternaam'}; });
const _inst=(()=>{ try{ return JSON.parse(localStorage.getItem('pip.settings')||'{}'); }catch(e){ return {}; } })();
function naamLetters(naam,lat){
  const uit=[]; (naam||'').toUpperCase().split('').forEach(L=>{ const ok = lat ? LAT.includes(L) : !!CYR_KEY[L]; if(ok && !uit.includes(L)) uit.push(L); });
  const basis = lat ? ['A','M','O','P','S','T','B','I'] : ['А','М','О','П','С','Т','Б','И'];
  basis.forEach(L=>{ if(uit.length<8 && !uit.includes(L)) uit.push(L); });
  return uit.slice(0,8).map(L=>({key: lat ? 'lat_'+L.toLowerCase() : 'cyr_'+CYR_KEY[L], g:L}));
}
const LETTERS_NL=naamLetters(_inst.child||LOKAAL.child||'',true), LETTERS_RU=naamLetters(_inst.childRu||LOKAAL.childRu||'',false);
const LETTERS_OLD=[{"key": "l_a", "nl": "A", "ru": "А"}, {"key": "l_b", "nl": "B", "ru": "Б"}, {"key": "l_m", "nl": "M", "ru": "М"}, {"key": "l_o", "nl": "O", "ru": "О"}, {"key": "l_p", "nl": "P", "ru": "П"}, {"key": "l_s", "nl": "S", "ru": "С"}, {"key": "l_t", "nl": "T", "ru": "Т"}, {"key": "l_i", "nl": "I", "ru": "И"}];
const COUNT_EMOJI = ['🍎','🦆','⭐','🐞','🍓','🚗','🎈','🐟','🧸','🍌','🐣','🌼'];
/* =========================================================
   Eigen tekeningen: Pip, vrienden, dieren en decor. Alles vector, alles van onszelf.
   ========================================================= */
const verloop=(id,a,b,c)=>`<radialGradient id="${id}" cx=".38" cy=".28" r=".85"><stop offset="0" stop-color="${a}"/><stop offset=".6" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></radialGradient>`;
/* o: {slaap, blij, muts, sjaal, nat, klas} */
function pipSVG(o){
  o=o||{}; const g='pg'+(++uid), b='pb'+uid;
  const ogen = o.slaap
    ? `<path d="M41 68q11 9 22 0M77 68q11 9 22 0" stroke="#2B2B40" stroke-width="4" fill="none" stroke-linecap="round"/>`
    : o.blij
    ? `<path d="M42 70q10-13 21 0M78 70q10-13 21 0" stroke="#2B2B40" stroke-width="5" fill="none" stroke-linecap="round"/>`
    : `<g class="eyes"><ellipse cx="52" cy="66" rx="11.5" ry="13.5" fill="#fff"/><ellipse cx="88" cy="66" rx="11.5" ry="13.5" fill="#fff"/>
      <g class="kijk"><circle cx="54" cy="68" r="7.4" fill="#2B2B40"/><circle cx="87" cy="68" r="7.4" fill="#2B2B40"/><circle cx="56.8" cy="64.6" r="2.7" fill="#fff"/><circle cx="89.8" cy="64.6" r="2.7" fill="#fff"/><circle cx="51.6" cy="71" r="1.3" fill="#fff"/><circle cx="84.6" cy="71" r="1.3" fill="#fff"/></g></g>`;
  return `<svg viewBox="0 0 140 140" class="pip ${o.klas||''}" aria-hidden="true"><defs>${verloop(g,'#FFEB94','#FFC636','#F39A12')}
  <radialGradient id="${b}" cx=".5" cy=".25" r=".85"><stop offset="0" stop-color="#FFFBEA"/><stop offset="1" stop-color="#FFE09A"/></radialGradient></defs>
  <ellipse class="schaduw" cx="70" cy="134" rx="36" ry="5" fill="rgba(20,30,60,.16)"/>
  <g class="body">
    <g class="kuif"><path d="M66 28C57 14 62 5 70 8c-2 6 0 12 3 18z" fill="#FFB020"/><path d="M71 28c-2-13 6-21 13-16-5 4-7 9-7 16z" fill="#FF9322"/></g>
    <ellipse cx="54" cy="128" rx="12" ry="6.5" fill="#FF8A2A"/><ellipse cx="86" cy="128" rx="12" ry="6.5" fill="#FF8A2A"/>
    <path class="wing-l" d="M27 72C8 70 4 92 14 100c4 0 6-3 8-5 1 3 4 4 6 2 3-4 4-9 4-13z" fill="#F2A01C"/>
    <circle cx="70" cy="76" r="50" fill="url(#${g})"/>
    <path d="M30 104a50 50 0 0 0 80 0 62 62 0 0 1-80 0z" fill="#E88D0A" opacity=".28"/>
    <ellipse cx="70" cy="97" rx="31" ry="25" fill="url(#${b})"/>
    <ellipse cx="50" cy="42" rx="15" ry="8" fill="#fff" opacity=".38" transform="rotate(-28 50 42)"/>
    <path class="wing-r" d="M113 72c19-2 23 20 13 28-4 0-6-3-8-5-1 3-4 4-6 2-3-4-4-9-4-13z" fill="#F2A01C"/>
    ${ogen}
    <ellipse cx="38" cy="84" rx="8" ry="6" fill="#FF7E9D" opacity=".5"/><ellipse cx="102" cy="84" rx="8" ry="6" fill="#FF7E9D" opacity=".5"/>
    <g class="snavel"><path class="onder" d="M62 82q8 11 16 0z" fill="#D95F12"/><path d="M60 82q10-10 20 0-10 6-20 0z" fill="#FF8A2A"/></g>
    ${o.sjaal?`<path d="M26 98q44 26 88 0l2 11q-46 27-92 0z" fill="#E5484D"/><path d="M92 108l14 26-13 4-9-26z" fill="#C93A40"/><path d="M40 105l-2 10M56 111l-1 10M84 111l1 10" stroke="#fff" stroke-width="3" opacity=".7"/>`:''}
    ${o.boos?`<path d="M39 50l23 6M101 50l-23 6" stroke="#2B2B40" stroke-width="6" fill="none" stroke-linecap="round"/>`:''}
    ${o.oma?`<circle cx="70" cy="18" r="17" fill="#ECE7F3"/><path d="M30 44q40-34 80 0-40-16-80 0z" fill="#ECE7F3"/><g fill="none" stroke="#8E5BB5" stroke-width="4"><circle cx="52" cy="67" r="17"/><circle cx="88" cy="67" r="17"/><path d="M69 66h2"/></g><path d="M24 100q46 30 92 0l-8 24q-38 18-76 0z" fill="#A66FD0"/><g fill="#FFE48A"><circle cx="46" cy="119" r="4"/><circle cx="70" cy="124" r="4"/><circle cx="94" cy="119" r="4"/></g>`:''}
    ${o.muts?`<path d="M28 48C30 10 110 10 112 48z" fill="#3B82E0"/><rect x="23" y="42" width="94" height="14" rx="7" fill="#EAF3FF"/><circle cx="70" cy="15" r="10" fill="#EAF3FF"/>`:''}
    ${o.nat?`<path d="M34 34q-5 8 0 11 5-3 0-11zM108 40q-5 8 0 11 5-3 0-11zM70 40q-4 7 0 9 4-2 0-9z" fill="#7CC8FF"/>`:''}
  </g></svg>`;
}
function milaSVG(o){
  o=o||{}; const g='mg'+(++uid);
  return `<svg viewBox="0 0 140 140" class="vriend mila ${o.klas||''}" aria-hidden="true"><defs>${verloop(g,'#D9CBE8','#B7A3CF','#8D78AC')}</defs>
  <ellipse cx="70" cy="134" rx="30" ry="5" fill="rgba(20,30,60,.16)"/>
  <g class="body"><path d="M100 122c26 4 34-14 24-26-6-6-12 0-8 6" stroke="#E7A3B4" stroke-width="5" fill="none" stroke-linecap="round"/>
    <g class="oor"><path d="M42 52C16 44 14 14 34 12c16-1 25 18 22 34z" fill="url(#${g})"/><path d="M41 44C26 38 25 22 35 21c9 0 14 12 12 20z" fill="#F4B9C6"/></g>
    <g class="oor r"><path d="M98 52c26-8 28-38 8-40-16-1-25 18-22 34z" fill="url(#${g})"/><path d="M99 44c15-6 16-22 6-23-9 0-14 12-12 20z" fill="#F4B9C6"/></g>
    <path d="M40 126q-4-34 30-36 34 2 30 36z" fill="#2FB6A8"/><circle cx="58" cy="112" r="3.5" fill="#fff" opacity=".8"/><circle cx="82" cy="108" r="3.5" fill="#fff" opacity=".8"/><circle cx="70" cy="120" r="3.5" fill="#fff" opacity=".8"/>
    <ellipse cx="56" cy="129" rx="10" ry="5" fill="#E7A3B4"/><ellipse cx="84" cy="129" rx="10" ry="5" fill="#E7A3B4"/>
    <path d="M28 70c0-24 20-36 42-36s42 12 42 36c0 20-26 31-42 31S28 90 28 70z" fill="url(#${g})"/>
    <path d="M52 82c0-9 9-13 18-13s18 4 18 13-9 16-18 16-18-7-18-16z" fill="#F3EBFA"/>
    ${o.slaap?`<path d="M42 66q8 7 16 0M82 66q8 7 16 0" stroke="#2B2B40" stroke-width="4" fill="none" stroke-linecap="round"/>`:`<g class="eyes"><circle cx="50" cy="65" r="7" fill="#2B2B40"/><circle cx="90" cy="65" r="7" fill="#2B2B40"/><circle cx="52.5" cy="62.5" r="2.5" fill="#fff"/><circle cx="92.5" cy="62.5" r="2.5" fill="#fff"/></g>`}
    <ellipse cx="38" cy="79" rx="7" ry="5" fill="#FF8FA8" opacity=".5"/><ellipse cx="102" cy="79" rx="7" ry="5" fill="#FF8FA8" opacity=".5"/>
    <ellipse cx="70" cy="76" rx="6" ry="4.5" fill="#E77F97"/><path d="M62 87q8 7 16 0" stroke="#2B2B40" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M50 82l-22-3M50 87l-21 5M90 82l22-3M90 87l21 5" stroke="#8D78AC" stroke-width="2" stroke-linecap="round" opacity=".6"/>
    ${o.muts?'<path d="M36 46C40 18 100 18 104 46z" fill="#F2B632"/><rect x="31" y="41" width="78" height="12" rx="6" fill="#FFF3D1"/><circle cx="70" cy="22" r="8" fill="#FFF3D1"/>':''}
  </g></svg>`;
}
function brunoSVG(o){
  o=o||{}; const g='bg2'+(++uid);
  return `<svg viewBox="0 0 160 180" class="vriend bruno ${o.klas||''}" aria-hidden="true"><defs>${verloop(g,'#C98F62','#A66A3F','#7F4B27')}</defs>
  <ellipse cx="80" cy="174" rx="52" ry="6" fill="rgba(20,30,60,.16)"/>
  <g class="body">
    <circle cx="36" cy="30" r="18" fill="url(#${g})"/><circle cx="36" cy="31" r="9" fill="#E3B48B"/><circle cx="124" cy="30" r="18" fill="url(#${g})"/><circle cx="124" cy="31" r="9" fill="#E3B48B"/>
    <path d="M22 168q-10-66 58-70 68 4 58 70z" fill="url(#${g})"/><ellipse cx="80" cy="142" rx="34" ry="30" fill="#E3B48B"/>
    <path class="arm-l" d="M34 108c-24 6-28 34-18 42 10 4 20-10 26-22z" fill="#8F5730"/><path class="arm-r" d="M126 108c24 6 28 34 18 42-10 4-20-10-26-22z" fill="#8F5730"/>
    <ellipse cx="52" cy="169" rx="19" ry="8" fill="#7F4B27"/><ellipse cx="108" cy="169" rx="19" ry="8" fill="#7F4B27"/>
    <path d="M18 66c0-32 28-50 62-50s62 18 62 50-30 46-62 46-62-14-62-46z" fill="url(#${g})"/>
    <ellipse cx="80" cy="84" rx="30" ry="22" fill="#F0CDA8"/>
    ${o.slaap?`<path d="M40 62q10 8 20 0M100 62q10 8 20 0" stroke="#2B2B40" stroke-width="4.5" fill="none" stroke-linecap="round"/>`:`<g class="eyes"><circle cx="50" cy="61" r="7.5" fill="#2B2B40"/><circle cx="110" cy="61" r="7.5" fill="#2B2B40"/><circle cx="53" cy="58" r="2.6" fill="#fff"/><circle cx="113" cy="58" r="2.6" fill="#fff"/></g>`}
    <ellipse cx="80" cy="75" rx="11" ry="8" fill="#3A2418"/><ellipse cx="77" cy="72.5" rx="3.5" ry="2" fill="#fff" opacity=".5"/>
    <path d="M80 83v6M66 90q14 11 28 0" stroke="#3A2418" stroke-width="3.5" fill="none" stroke-linecap="round"/>
    <ellipse cx="32" cy="80" rx="9" ry="6.5" fill="#FF8A7A" opacity=".4"/><ellipse cx="128" cy="80" rx="9" ry="6.5" fill="#FF8A7A" opacity=".4"/>
    ${o.sjaal?'<path d="M30 102q50 24 100 0l3 13q-53 26-106 0z" fill="#3FA66B"/><path d="M42 112l-13 34 15 4 12-34z" fill="#2E8752"/>':''}
  </g></svg>`;
}
/* ---------- Acht boerderijdieren in een stijl ---------- */
const oogjes=(x1,x2,y,r=5.5)=>`<g class="eyes"><circle cx="${x1}" cy="${y}" r="${r}" fill="#2B2B40"/><circle cx="${x2}" cy="${y}" r="${r}" fill="#2B2B40"/><circle cx="${x1+2}" cy="${y-2}" r="${r*.36}" fill="#fff"/><circle cx="${x2+2}" cy="${y-2}" r="${r*.36}" fill="#fff"/></g>`;
const wangen=(x1,x2,y)=>`<ellipse cx="${x1}" cy="${y}" rx="6" ry="4.5" fill="#FF7E9D" opacity=".45"/><ellipse cx="${x2}" cy="${y}" rx="6" ry="4.5" fill="#FF7E9D" opacity=".45"/>`;
const DIER={
  a_cow:`<path d="M24 24c-6-10 0-18 8-16 0 8 2 12 8 16zM76 24c6-10 0-18-8-16 0 8-2 12-8 16z" fill="#F3DDB3"/><path d="M22 36C8 26 2 36 8 44c6 5 12 3 17-1zM78 36c14-10 20 0 14 8-6 5-12 3-17-1z" fill="#6B4B3A"/><rect x="20" y="18" width="60" height="66" rx="29" fill="#FFF9F1"/><path d="M50 18c18 0 30 12 30 28-10 8-24 2-26-10-1-8-6-12-4-18z" fill="#6B4B3A"/><ellipse cx="50" cy="73" rx="29" ry="19" fill="#FFB9B4"/><ellipse cx="40" cy="70" rx="4" ry="5" fill="#C9706F"/><ellipse cx="60" cy="70" rx="4" ry="5" fill="#C9706F"/><path d="M41 82q9 6 18 0" stroke="#A85353" stroke-width="3" fill="none" stroke-linecap="round"/>${oogjes(36,64,46)}`,
  a_dog:`<path d="M24 26C6 26 2 58 14 70c10 4 16-10 18-24zM76 26c18 0 22 32 10 44-10 4-16-10-18-24z" fill="#8A5530"/><path d="M50 14c24 0 34 16 34 36S70 88 50 88 16 70 16 50s10-36 34-36z" fill="#E2A567"/><path d="M50 14c-5 14-5 26 0 36 5-10 5-22 0-36z" fill="#FFF3E0"/><ellipse cx="50" cy="66" rx="22" ry="18" fill="#FFF3E0"/><path d="M42 72q8 20 16 0z" fill="#FF7A8A"/><ellipse cx="50" cy="58" rx="8.5" ry="6.5" fill="#33262A"/><path d="M36 69q14 9 28 0" stroke="#33262A" stroke-width="3" fill="none" stroke-linecap="round"/>${oogjes(34,66,45)}`,
  a_cat:`<path d="M18 44L16 10l24 14zM82 44l2-34-24 14z" fill="#6E7FA3"/><path d="M22 34l-1-15 13 8zM78 34l1-15-13 8z" fill="#FFB6C1"/><path d="M50 18c25 0 36 15 36 34S70 86 50 86 14 71 14 52s11-34 36-34z" fill="#8FA0C6"/><path d="M42 19l3 13M50 18v15M58 19l-3 13" stroke="#6E7FA3" stroke-width="5" stroke-linecap="round"/><ellipse cx="50" cy="66" rx="19" ry="13" fill="#F1F4FC"/><path d="M45 58h10l-5 6z" fill="#FF8FA3"/><path d="M50 64q-7 9-13 3M50 64q7 9 13 3" stroke="#2B2B40" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M26 60L8 56M26 66L9 69M74 60l18-4M74 66l17 3" stroke="#F1F4FC" stroke-width="2.6" stroke-linecap="round"/>${oogjes(34,66,49,6)}`,
  a_pig:`<path d="M20 34c-8-14-2-24 6-22 8 2 14 8 16 14zM80 34c8-14 2-24-6-22-8 2-14 8-16 14z" fill="#F08BA5"/><path d="M50 16c25 0 37 16 37 36S70 87 50 87 13 72 13 52s12-36 37-36z" fill="#FFB3C6"/><ellipse cx="50" cy="60" rx="19" ry="14" fill="#F08BA5"/><ellipse cx="43" cy="60" rx="3.8" ry="5.5" fill="#B85470"/><ellipse cx="57" cy="60" rx="3.8" ry="5.5" fill="#B85470"/><path d="M41 78q9 6 18 0" stroke="#B85470" stroke-width="3" fill="none" stroke-linecap="round"/>${wangen(24,76,62)}${oogjes(33,67,43)}`,
  a_sheep:`<g fill="#FFFDF7"><circle cx="50" cy="24" r="18"/><circle cx="28" cy="32" r="17"/><circle cx="72" cy="32" r="17"/><circle cx="18" cy="52" r="15"/><circle cx="82" cy="52" r="15"/><circle cx="27" cy="72" r="16"/><circle cx="73" cy="72" r="16"/><circle cx="50" cy="78" r="17"/></g><path d="M26 50c-12-6-20 0-18 8 6 6 14 5 20 0zM74 50c12-6 20 0 18 8-6 6-14 5-20 0z" fill="#8C7466"/><path d="M50 32c16 0 24 10 24 24S62 84 50 84 26 70 26 56s8-24 24-24z" fill="#A98D7C"/><g fill="#FFFDF7"><circle cx="40" cy="33" r="9"/><circle cx="52" cy="30" r="10"/><circle cx="63" cy="34" r="8"/></g><path d="M45 66h10l-5 5z" fill="#5E473B"/><path d="M50 71q-5 6-9 2M50 71q5 6 9 2" stroke="#5E473B" stroke-width="2.6" fill="none" stroke-linecap="round"/>${oogjes(39,61,55,5)}`,
  a_duck:`<path d="M46 14c-4-9 6-12 8-6 6-5 11 2 5 8z" fill="#2E8C63"/><path d="M50 12c24 0 35 16 35 36S70 86 50 86 15 68 15 48s11-36 35-36z" fill="#3FAE7D"/><path d="M17 62c8 6 58 6 66 0-4 16-18 24-33 24S21 78 17 62z" fill="#FFFDF7"/><path d="M24 58c4-9 14-10 26-10s22 1 26 10c-6 9-16 10-26 10s-20-1-26-10z" fill="#FFA62B"/><path d="M28 60q22 8 44 0-6 14-22 14T28 60z" fill="#E4830F"/><path d="M24 58c4-9 14-10 26-10s22 1 26 10q-26 7-52 0z" fill="#FFB84D"/><circle cx="44" cy="54" r="1.8" fill="#B8660A"/><circle cx="56" cy="54" r="1.8" fill="#B8660A"/>${oogjes(33,67,37,6)}`,
  a_horse:`<path d="M30 24L26 4l16 12zM70 24l4-20-16 12z" fill="#9C5F35"/><path d="M50 10c18 0 27 12 27 28 0 12-4 18-5 28-1 14-10 24-22 24S29 80 28 66c-1-10-5-16-5-28 0-16 9-28 27-28z" fill="#BF7A48"/><path d="M50 6c-12 2-14 12-8 22 2 8 0 12 4 16 6-2 10-8 10-14 6-6 6-22-6-24z" fill="#5A3420"/><path d="M50 58c13 0 21 6 21 16S62 92 50 92 29 84 29 74s8-16 21-16z" fill="#F2D2B0"/><ellipse cx="41" cy="72" rx="3.4" ry="4.6" fill="#8A5636"/><ellipse cx="59" cy="72" rx="3.4" ry="4.6" fill="#8A5636"/><path d="M41 82q9 6 18 0" stroke="#8A5636" stroke-width="3" fill="none" stroke-linecap="round"/>${oogjes(33,67,44)}`,
  a_hen:`<path d="M36 20c-6-10 4-16 9-9 1-11 14-11 14 0 6-6 14 1 8 10z" fill="#E5484D"/><path d="M50 16c24 0 35 15 35 35S70 87 50 87 15 71 15 51s11-35 35-35z" fill="#FFF6E9"/><path d="M15 54c-8 4-9 16-2 22 6-2 9-8 10-13zM85 54c8 4 9 16 2 22-6-2-9-8-10-13z" fill="#EBD9BF"/><path d="M44 66c-4 12 2 18 6 12 4 6 10 0 6-12z" fill="#E5484D"/><path d="M38 56q12-12 24 0-12 14-24 0z" fill="#FFA62B"/><path d="M38 56q12 5 24 0" stroke="#D97F0C" stroke-width="2.5" fill="none"/>${wangen(27,73,60)}${oogjes(34,66,44,5.8)}`
};
const dierSVG=key=>`<svg viewBox="0 0 100 100" class="dier" aria-hidden="true">${DIER[key]}</svg>`;
/* ---------- Losse spullen ---------- */
const DING={
  boom:`<path d="M44 60h14l4 38H40z" fill="#8A5A38"/><path d="M50 62l-14-14M52 66l14-12" stroke="#8A5A38" stroke-width="5" stroke-linecap="round"/><g class="kruin"><circle cx="30" cy="40" r="21" fill="#4BB462"/><circle cx="70" cy="40" r="21" fill="#4BB462"/><circle cx="50" cy="25" r="24" fill="#5FCB78"/><circle cx="50" cy="48" r="20" fill="#5FCB78"/><circle cx="40" cy="20" r="7" fill="#8BE09C" opacity=".7"/></g>`,
  dennen:`<rect x="45" y="80" width="11" height="18" rx="2" fill="#7A4D30"/><path d="M50 6l22 32H28zM50 26l28 34H22zM50 50l34 34H16z" fill="#2F8F63"/><path d="M50 6l9 13q-9 6-18 0zM39 45q11 8 22 0l-11-19zM36 72q14 9 28 0L50 50z" fill="#fff" opacity=".92"/>`,
  struik:`<circle cx="25" cy="66" r="22" fill="#3FA35C"/><circle cx="75" cy="66" r="22" fill="#3FA35C"/><circle cx="50" cy="54" r="27" fill="#4BB462"/><rect x="5" y="66" width="90" height="26" rx="13" fill="#3FA35C"/><g fill="#FF8FB4"><circle cx="30" cy="58" r="4.5"/><circle cx="62" cy="46" r="4.5"/><circle cx="74" cy="70" r="4.5"/><circle cx="46" cy="72" r="4.5"/></g>`,
  bloem:`<path d="M50 54v42" stroke="#3FA35C" stroke-width="6" stroke-linecap="round"/><path d="M50 80q16-2 18-14-16 0-18 14z" fill="#4BB462"/><g fill="#FF8FB4"><circle cx="50" cy="20" r="13"/><circle cx="68" cy="34" r="13"/><circle cx="61" cy="54" r="13"/><circle cx="39" cy="54" r="13"/><circle cx="32" cy="34" r="13"/></g><circle cx="50" cy="39" r="11" fill="#FFD028"/>`,
  paraplu:`<path d="M50 14v66q0 12-11 12-9 0-9-9" stroke="#6B4B3A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M4 50C6 22 28 8 50 8s44 14 46 42q-8-8-16 0-8-8-15 0-7-9-15 0-8-9-15 0-7-8-15 0-8-8-16 0z" fill="#E5484D"/><path d="M35 50C35 28 42 14 50 8c8 6 15 20 15 42q-7-9-15 0-8-9-15 0z" fill="#FF7A6E"/>`,
  appel:`<path d="M50 30c-10-10-36-6-36 22 0 24 18 42 28 40 5-1 11-1 16 0 10 2 28-16 28-40 0-28-26-32-36-22z" fill="#E5383F"/><path d="M50 30q-2-14 6-22" stroke="#6B4B3A" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M56 18c8-10 20-8 24-4-6 10-16 10-24 4z" fill="#4BB462"/><ellipse cx="30" cy="48" rx="6" ry="11" fill="#fff" opacity=".45" transform="rotate(18 30 48)"/>`,
  sneeuwpop:`<circle cx="50" cy="70" r="27" fill="#fff"/><circle cx="50" cy="32" r="19" fill="#fff"/><path d="M25 80a27 27 0 0 0 50 0 34 34 0 0 1-50 0z" fill="#CFE4F5"/><circle cx="43" cy="28" r="2.8" fill="#2B2B40"/><circle cx="57" cy="28" r="2.8" fill="#2B2B40"/><path d="M50 33l17 4-17 4z" fill="#FF8A2A"/><path d="M34 47q16 9 32 0l1 7q-17 9-34 0z" fill="#E5484D"/><circle cx="50" cy="64" r="2.6" fill="#2B2B40"/><circle cx="50" cy="75" r="2.6" fill="#2B2B40"/><path d="M34 15h32v5H34z" fill="#2B2B40"/><rect x="39" y="1" width="22" height="16" rx="2" fill="#2B2B40"/>`,
  zon:`<g class="stralen" stroke="#FFC636" stroke-width="7" stroke-linecap="round"><path d="M50 4v10M50 86v10M4 50h10M86 50h10M17 17l8 8M75 75l8 8M83 17l-8 8M25 75l-8 8"/></g><circle cx="50" cy="50" r="28" fill="#FFD84D"/><circle cx="41" cy="46" r="3.2" fill="#8A5A00"/><circle cx="59" cy="46" r="3.2" fill="#8A5A00"/><path d="M40 57q10 9 20 0" stroke="#8A5A00" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  maan:`<path d="M62 8a42 42 0 1 0 28 62A36 36 0 0 1 62 8z" fill="#FFE9A8"/><path d="M36 50q5 4 10 0M30 66q10 8 20 2" stroke="#C99A2E" stroke-width="3.4" fill="none" stroke-linecap="round"/>`,
  boot:`<path d="M50 8v54" stroke="#8A5A38" stroke-width="5"/><path d="M54 10q30 18 32 46H54z" fill="#FFF6E9"/><path d="M46 18q-22 16-26 38h26z" fill="#FF8FB4"/><path d="M8 64h84q-6 26-24 26H32Q14 90 8 64z" fill="#3B82E0"/><path d="M8 64h84l-2 8H10z" fill="#fff" opacity=".8"/>`,
  vlinder:`<path d="M48 48C30 14 6 20 8 42c2 14 18 18 32 12-14 4-18 30-4 34 10 2 14-20 14-32z" fill="#A45CFF"/><path d="M52 48c18-34 42-28 40-6-2 14-18 18-32 12 14 4 18 30 4 34-10 2-14-20-14-32z" fill="#C08BFF"/><rect x="47" y="34" width="6" height="42" rx="3" fill="#2B2B40"/><circle cx="24" cy="38" r="6" fill="#FFD028"/><circle cx="76" cy="38" r="6" fill="#FFD028"/>`,
  taart:`<rect x="14" y="50" width="72" height="38" rx="8" fill="#F7C98B"/><path d="M14 58q0-14 12-14h48q12 0 12 14-6 12-12 0-6 14-12 0-6 14-12 0-6 14-12 0-6 14-12 0-6 12-12 0z" fill="#FF8FB4"/><rect x="47" y="22" width="6" height="22" rx="2" fill="#3FA7FF"/><path d="M50 8q8 8 0 14-8-6 0-14z" fill="#FFB020"/><rect x="8" y="86" width="84" height="6" rx="3" fill="#DDE6F2"/>`
};
const dingSVG=(k,klas)=>`<svg viewBox="0 0 100 100" class="ding ${klas||''}" aria-hidden="true">${DING[k]}</svg>`;
/* Plaatst een tekening in een grotere scene */
const zet=(svg,x,y,b,h,klas,extra)=>svg.replace('<svg ',`<svg x="${x}" y="${y}" width="${b}" height="${h||b}" overflow="visible" ${extra||''} `).replace('class="',`class="${klas||''} `);

/* ---------- De wereld achter de app: dag, avond en seizoen ---------- */
function wereld(){
  const nu=new Date(), u=nu.getHours()+nu.getMinutes()/60, m=nu.getMonth();
  const seizoen = m===11||m<=1 ? 'winter' : m<=4 ? 'lente' : m<=7 ? 'zomer' : 'herfst';
  const tijd = u<6.5||u>=20 ? 'nacht' : u>=17.5 ? 'avond' : 'dag';
  document.body.dataset.tijd=tijd; const sky=$('#sky'), merk=tijd+seizoen+rustig(); document.body.classList.toggle('rust',rustig()); if(sky.dataset.t===merk) return; sky.dataset.t=merk; sky.className=tijd+' '+seizoen;
  sky.querySelectorAll('.decor').forEach(x=>x.remove());
  const d=document.createElement('div'); d.className='decor';
  const boom = seizoen==='winter' ? 'dennen' : 'boom';
  let h=`<div class="hemel">${dingSVG(tijd==='nacht'?'maan':'zon')}</div>`;
  if(tijd!=='dag') for(let i=0;i<16;i++) h+=`<i class="ster" style="left:${(i*37+11)%97}%;top:${(i*17+7)%44}%;animation-delay:${-(i%7)*.6}s"></i>`;
  h+=`<div class="land"><div class="b b1">${dingSVG(boom)}</div><div class="b b2">${dingSVG(boom)}</div><div class="b b3">${dingSVG(seizoen==='winter'?'sneeuwpop':'struik')}</div>`;
  if(seizoen==='lente'||seizoen==='zomer') h+=[8,24,63,80].map((x,i)=>`<div class="bl" style="left:${x}%;animation-delay:${-i*.7}s">${dingSVG('bloem')}</div>`).join('')+`<div class="vl">${dingSVG('vlinder')}</div>`;
  h+='</div>';
  if(seizoen==='winter') for(let i=0;i<(rustig()?8:22);i++) h+=`<i class="vlok" style="left:${(i*41+5)%100}%;--s:${6+(i*7)%9}px;animation-duration:${9+(i*5)%9}s;animation-delay:${-(i*3)%16}s"></i>`;
  if(seizoen==='herfst') for(let i=0;i<9;i++) h+=`<i class="blad" style="left:${(i*41+5)%100}%;background:${['#E58A2B','#D9572B','#E8B93A'][i%3]};animation-duration:${11+(i*5)%8}s;animation-delay:${-(i*4)%16}s"></i>`;
  d.innerHTML=h; sky.appendChild(d);
}
/* ---------- Pip leeft: kijkt mee, praat, lacht en dommelt in ---------- */
let kijkRaf=0;
document.addEventListener('pointermove',e=>{ if(kijkRaf) return; const x=e.clientX,y=e.clientY; kijkRaf=requestAnimationFrame(()=>{ kijkRaf=0; pipKijk(x,y); }); },{passive:true});
document.addEventListener('pointerdown',e=>{ pipKijk(e.clientX,e.clientY); wakker(); },{passive:true,capture:true});
function pipKijk(x,y){
  document.querySelectorAll('.pip-slot .pip .kijk').forEach(k=>{ const r=k.ownerSVGElement.getBoundingClientRect(); if(!r.width) return;
    const dx=x-(r.left+r.width/2), dy=y-(r.top+r.height*.48), l=Math.hypot(dx,dy)||1, f=Math.min(1,l/160);
    k.style.transform=`translate(${(dx/l*4*f).toFixed(1)}px,${(dy/l*5*f).toFixed(1)}px)`; });
}
const pipPraat=aan=>document.body.classList.toggle('praat',aan);
let dommelT=0;
function wakker(){ document.body.classList.remove('dommel'); clearTimeout(dommelT); dommelT=setTimeout(()=>{ if($('#s-home').classList.contains('active') && $('#parent').hidden) document.body.classList.add('dommel'); },45000); }
function pipKietel(slot){ const p=$(slot+' .pip'); if(!p) return; ensureAC(); p.classList.remove('kietel'); void p.getBoundingClientRect(); p.classList.add('kietel'); setTimeout(()=>p.classList.remove('kietel'),900); [660,880,740,990].forEach((f,i)=>tone(f,i*.08,.1,'triangle',.1,f*1.25)); }

/* =========================================================
   Verhaaltjes: bewegende bladzijden. Op elke bladzijde kan ze iets aantikken.
   ========================================================= */
const W=1000,H=600;
const lucht=(a,b)=>{ const i='lu'+(++uid); return `<defs><linearGradient id="${i}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#${i})"/>`; };
const heuvels=(a,b)=>`<ellipse cx="250" cy="640" rx="560" ry="210" fill="${a}"/><ellipse cx="830" cy="660" rx="520" ry="200" fill="${b}"/>`;
const wolk=(x,y,s,kl,klas)=>`<g transform="translate(${x} ${y}) scale(${s})"><g class="${klas||'zweef'}" fill="${kl||'#fff'}"><circle cx="0" cy="0" r="34"/><circle cx="42" cy="-20" r="44"/><circle cx="92" cy="-4" r="36"/><rect x="-32" y="-4" width="160" height="38" rx="19"/></g></g>`;
const druppels=(n,klas)=>`<g class="${klas||'regen'}">${Array.from({length:n},(_,i)=>`<path d="M${(i*83+20)%W} -30q-7 13 0 18 7-5 0-18z" fill="#4F9FE0" style="animation-delay:${-(i%11)*.11}s;animation-duration:${.9+(i%5)*.13}s"/>`).join('')}</g>`;
const vlokken=n=>`<g class="sneeuw">${Array.from({length:n},(_,i)=>`<circle cx="${(i*97+30)%W}" cy="-12" r="${4+(i*3)%6}" fill="#fff" style="animation-delay:${-(i%13)*.7}s;animation-duration:${5+(i%5)}s"/>`).join('')}</g>`;
const sterren=n=>Array.from({length:n},(_,i)=>`<circle class="twinkel" cx="${(i*131+40)%W}" cy="${(i*67+25)%280}" r="${3+i%3}" fill="#FFF3C4" style="animation-delay:${-(i%6)*.5}s"/>`).join('');
const kamer=(muur,vloer,nacht)=>`<rect width="${W}" height="${H}" fill="${muur}"/><g fill="#fff" opacity=".13">${Array.from({length:28},(_,i)=>`<circle cx="${(i%7)*150+(i%14<7?40:115)}" cy="${Math.floor(i/7)*105+50}" r="11"/>`).join('')}</g><rect y="440" width="${W}" height="160" fill="${vloer}"/><rect y="432" width="${W}" height="14" fill="#fff" opacity=".6"/>
  <g transform="translate(640 70)"><rect x="-14" y="-14" width="248" height="238" rx="20" fill="#fff"/><rect width="220" height="210" rx="10" fill="${nacht?'#26336B':'#A9DCFF'}"/>${nacht?zet(dingSVG('maan'),115,20,85):zet(dingSVG('zon'),125,16,80)}<path d="M110 0v210M0 105h220" stroke="#fff" stroke-width="11"/></g>`;
const bedje=(x,y,b,kleur,wie)=>`<g transform="translate(${x} ${y}) scale(${b/300})"><rect x="0" y="-20" width="22" height="170" rx="10" fill="#A56B3F"/><rect x="278" y="30" width="22" height="120" rx="10" fill="#A56B3F"/><rect x="10" y="70" width="280" height="50" rx="12" fill="#C98952"/><rect x="24" y="28" width="96" height="52" rx="22" fill="#fff"/>${wie}<g class="adem"><path d="M46 72q118-44 238 2v46H46z" fill="${kleur}"/><path d="M46 72q118-44 238 2v14Q164 46 46 88z" fill="#fff" opacity=".55"/></g></g>`;
const tikplek=(inhoud,klas,x,y,b,h)=>`<g class="tik ${klas||''}"><g class="tk">${inhoud}</g>${b?`<rect x="${x}" y="${y}" width="${b}" height="${h}" fill="#000" opacity="0"/>`:''}</g>`;
const VERHALEN=[
 {id:'regen',kleur:'blue',nl:'Pip en de regen',ru:'Пип и дождик',kaft:()=>zet(pipSVG({nat:1}),30,42,56)+zet(dingSVG('paraplu'),20,0,76),blz:[
  {nl:'Tik, tik, tik. Wat hoort Pip?',ru:'Кап, кап, кап. Что слышит Пип?',sfx:'tik',s:()=>lucht('#9CC7E6','#DCEFFA')+heuvels('#7ED08E','#62C27A')+druppels(9)+zet(pipSVG({klas:'luistert'}),380,250,270)+tikplek(wolk(120,140,1.9,'#8FA6BF')+wolk(560,115,1.6,'#A3B7CC'),'schud')},
  {nl:'Het regent! Pip wordt helemaal nat.',ru:'Идёт дождь! Пип весь промок.',sfx:'spat',s:()=>lucht('#7F9FBD','#C4DBEA')+wolk(100,145,2,'#6F869F')+wolk(480,140,2,'#7C93AC')+heuvels('#6BBE7E','#52AE6B')+druppels(34)+tikplek(zet(pipSVG({nat:1,klas:'bibber'}),350,240,300),'spring')},
  {nl:'Muis heeft een paraplu. Kom maar, Pip!',ru:'У Мышки есть зонтик. Иди сюда, Пип!',sfx:'plop',s:()=>lucht('#7F9FBD','#C4DBEA')+wolk(110,140,1.9,'#6F869F')+heuvels('#6BBE7E','#52AE6B')+druppels(26)+zet(milaSVG(),560,290,240)+tikplek(zet(dingSVG('paraplu'),370,40,400),'draai')+zet(pipSVG({nat:1}),350,270,260,0,'aanloop')},
  {nl:'Een grote plas! Pip springt erin. Plons!',ru:'Большая лужа! Пип прыгает. Плюх!',sfx:'plons',s:()=>lucht('#A9CBE3','#E3F1F9')+heuvels('#7ED08E','#62C27A')+druppels(6)+`<ellipse cx="510" cy="520" rx="290" ry="54" fill="#5FB3EC"/><ellipse class="kring" cx="510" cy="516" rx="180" ry="30" fill="none" stroke="#CBEAFF" stroke-width="8"/>`+tikplek(zet(pipSVG({blij:1}),370,230,290)+`<g class="spetters" fill="#8FD0FA">${[-190,-120,-60,60,120,190].map((x,i)=>`<path d="M${510+x} 500q-13 22 0 32 13-10 0-32z" style="--dx:${x*.55}px;--dy:${-120-(i%3)*50}px"/>`).join('')}</g>`,'plons')},
  {nl:'Daar is de zon weer. De regen stopt.',ru:'Выглянуло солнышко. Дождик кончился.',sfx:'chime',s:()=>lucht('#79C8FF','#E2F6FF')+tikplek(zet(dingSVG('zon'),600,20,270),'draaizon')+wolk(120,110,1.6)+heuvels('#84DB95','#66CC80')+zet(milaSVG(),180,300,230)+zet(pipSVG({blij:1}),390,270,270)+zet(dingSVG('bloem'),730,400,130,0,'wuif')+zet(dingSVG('bloem'),850,430,100,0,'wuif')},
  {nl:'Kijk, een regenboog! Welke kleuren zie jij?',ru:'Смотри, радуга! Какие цвета ты видишь?',sfx:'toonladder',s:()=>lucht('#79C8FF','#E2F6FF')+tikplek(['#FF4B55','#FF8A2A','#FFD028','#3CC66B','#2F8CFF','#A45CFF'].map((k,i)=>`<path class="boog" pathLength="1" style="animation-delay:${i*.18}s" d="M${90+i*32} 520a${410-i*32} ${410-i*32} 0 0 1 ${820-i*64} 0" fill="none" stroke="${k}" stroke-width="33"/>`).join(''),'gloei')+heuvels('#84DB95','#66CC80')+wolk(70,470,1.3)+wolk(800,480,1.3)+zet(pipSVG({blij:1}),330,330,220)+zet(milaSVG(),520,345,200)}]},
 {id:'appel',kleur:'red',nl:'De hoge appel',ru:'Яблоко высоко',kaft:()=>zet(dingSVG('appel'),14,6,72),blz:[
  {nl:'Pip ziet een rode appel. De appel hangt hoog.',ru:'Пип видит красное яблоко. Оно висит высоко.',sfx:'plop',s:()=>appelDecor()+tikplek(zet(dingSVG('appel'),560,120,95),'bungel',540,100,140,140)+zet(pipSVG({klas:'omhoog'}),260,320,230)},
  {nl:'Pip springt. Hop, hop! Te hoog.',ru:'Пип прыгает. Оп, оп! Слишком высоко.',sfx:'boing',s:()=>appelDecor()+zet(dingSVG('appel'),560,120,95,0,'bungel')+tikplek(zet(pipSVG(),480,330,220,0,'hop'),'spring')},
  {nl:'Muis helpt mee. Nog steeds te hoog.',ru:'Мышка помогает. Всё равно высоко.',sfx:'boing',s:()=>appelDecor()+zet(dingSVG('appel'),560,120,95,0,'bungel')+zet(pipSVG(),470,370,210)+tikplek(zet(milaSVG(),495,245,150,0,'wiebeltoren'),'spring')},
  {nl:'Daar komt Beer. Beer is groot!',ru:'Вот идёт Мишка. Мишка большой!',sfx:'stap',s:()=>appelDecor()+zet(dingSVG('appel'),560,120,95)+zet(pipSVG({blij:1}),90,370,190)+zet(milaSVG(),250,390,170)+tikplek(zet(brunoSVG(),640,200,330,370,'komtaan'),'stamp')},
  {nl:'Samen lukt het. Ze hebben de appel!',ru:'Вместе получилось. Яблоко у них!',sfx:'chime',s:()=>appelDecor()+zet(brunoSVG(),400,250,300,340)+zet(pipSVG({blij:1}),465,130,170,0,'wiebeltoren')+tikplek(zet(dingSVG('appel'),503,14,96,0,'juich'),'draai',480,0,150,130)+zet(milaSVG(),180,380,180)},
  {nl:'Eén appel, drie vrienden. Ze delen. Hap!',ru:'Одно яблоко, три друга. Они делятся. Ам!',sfx:'hap',s:()=>appelDecor()+`<ellipse cx="500" cy="540" rx="400" ry="50" fill="#FF8FB4"/><ellipse cx="500" cy="536" rx="370" ry="40" fill="#FFC2D6"/>`+zet(brunoSVG(),360,190,280,320)+zet(pipSVG({blij:1}),150,320,210)+zet(milaSVG(),640,325,200)+[250,500,740].map((x,i)=>tikplek(zet(dingSVG('appel'),x-35,470,72),'hapje',x-50,455,100,100)).join('')}]},
 {id:'sneeuw',kleur:'purple',nl:'Pip in de sneeuw',ru:'Пип и снег',kaft:()=>zet(dingSVG('sneeuwpop'),14,6,74),blz:[
  {nl:'Alles is wit. Het sneeuwt!',ru:'Всё белое. Идёт снег!',sfx:'ting',s:()=>sneeuwDecor()+tikplek(zet(dingSVG('dennen'),80,170,260)+zet(dingSVG('dennen'),720,200,230),'schud')+zet(pipSVG({klas:'omhoog'}),390,290,250)+vlokken(26)},
  {nl:'Pip heeft het koud. Muts op, sjaal om!',ru:'Пип замёрз. Надеваем шапку и шарф!',sfx:'plop',s:()=>sneeuwDecor()+zet(dingSVG('dennen'),760,190,220)+tikplek(zet(pipSVG({muts:1,sjaal:1}),350,230,310),'spring')+vlokken(18)},
  {nl:'Pip maakt een bal. Een kleine bal.',ru:'Пип лепит шар. Маленький шар.',sfx:'rol',s:()=>sneeuwDecor()+zet(dingSVG('dennen'),70,190,220)+zet(pipSVG({muts:1,sjaal:1}),300,290,240)+tikplek(`<g class="rol"><circle cx="640" cy="475" r="52" fill="#fff"/><path d="M604 500a52 52 0 0 0 80 4M612 452q18-18 40-14" stroke="#BFD9EE" stroke-width="7" fill="none" stroke-linecap="round"/></g>`,'rolt')+vlokken(14)},
  {nl:'Beer maakt een bal. Een grote bal!',ru:'Мишка лепит шар. Большой шар!',sfx:'rol',s:()=>sneeuwDecor()+zet(brunoSVG({sjaal:1}),150,190,310,350)+tikplek(`<g class="rol"><circle cx="660" cy="410" r="126" fill="#fff"/><path d="M572 470a126 126 0 0 0 190 10M590 350q40-50 100-44" stroke="#BFD9EE" stroke-width="10" fill="none" stroke-linecap="round"/></g>`,'rolt')+vlokken(14)},
  {nl:'Een sneeuwpop! Waar is zijn neus?',ru:'Снеговик! Где его нос?',sfx:'chime',s:()=>sneeuwDecor()+tikplek(zet(dingSVG('sneeuwpop'),350,90,440),'neus')+zet(pipSVG({muts:1,sjaal:1}),130,330,210)+zet(milaSVG({muts:1}),740,350,180)+vlokken(14)},
  {nl:'Nu lekker naar binnen. Warme melk voor iedereen!',ru:'А теперь домой. Тёплое молоко для всех!',sfx:'hap',s:()=>kamer('#F2B88A','#B9764A')+zet(brunoSVG({sjaal:1}),370,180,270,300)+zet(pipSVG({blij:1}),140,300,200)+zet(milaSVG(),650,310,190)+`<rect x="110" y="478" width="780" height="34" rx="14" fill="#8A5636"/><path d="M170 510v90M830 510v90" stroke="#8A5636" stroke-width="26"/>`+[240,505,745].map((x,i)=>tikplek(`<path class="damp" d="M${x-8} 408q-10-14 0-26t0-26M${x+12} 408q-10-14 0-26t0-26" stroke="#fff" stroke-width="6" fill="none" stroke-linecap="round" style="animation-delay:${-i*.5}s"/><path d="M${x-34} 420h68l-6 60h-56z" fill="${['#3B82E0','#E5484D','#2FB6A8'][i]}"/><path d="M${x+32} 432q26 0 20 22-4 12-24 12" stroke="${['#3B82E0','#E5484D','#2FB6A8'][i]}" stroke-width="9" fill="none"/><ellipse cx="${x}" cy="421" rx="34" ry="8" fill="#fff"/>`,'spring',x-50,350,110,140)).join('')}]},
 {id:'slaap',kleur:'orange',nl:'Welterusten, Pip',ru:'Спокойной ночи, Пип',kaft:()=>zet(dingSVG('maan'),14,8,72),blz:[
  {nl:'De zon gaat slapen. De maan wordt wakker.',ru:'Солнышко ложится спать. Луна просыпается.',sfx:'ting',s:()=>lucht('#3E4A8F','#F2A08A')+sterren(16)+zet(dingSVG('zon'),90,330,210,0,'zakt')+heuvels('#3C7A66','#2F6A5A')+tikplek(zet(dingSVG('maan'),660,60,200,0,'stijgt'),'wieg')+zet(pipSVG(),400,330,210)},
  {nl:'Pip is niet moe. Echt niet!',ru:'Пип не хочет спать. Совсем не хочет!',sfx:'boing',s:()=>kamer('#6C78C4','#5A4A7A',1)+bedje(130,330,420,'#FF8FB4','')+tikplek(zet(pipSVG({blij:1}),240,170,240,0,'hop'),'spring')},
  {nl:'Muis slaapt al. Ssst!',ru:'Мышка уже спит. Тсс!',sfx:'zacht',s:()=>kamer('#6C78C4','#5A4A7A',1)+tikplek(bedje(120,330,460,'#2FB6A8',zet(milaSVG({slaap:1}),20,-34,120)),'wieg')+zet(pipSVG({klas:'luistert'}),680,350,210)},
  {nl:'Beer slaapt ook. Beer snurkt!',ru:'Мишка тоже спит. Мишка храпит!',sfx:'snurk',s:()=>kamer('#6C78C4','#5A4A7A',1)+tikplek(bedje(70,310,600,'#3FA66B',zet(brunoSVG({slaap:1}),14,-52,128,144))+`<g class="zzz" fill="#fff" font-weight="900" font-family="sans-serif"><text x="330" y="230" font-size="50">Z</text><text x="390" y="180" font-size="70">Z</text><text x="470" y="120" font-size="92">Z</text></g>`,'snurkt')+zet(pipSVG(),740,370,190)},
  {nl:'Pip gaapt. Zijn oogjes vallen dicht.',ru:'Пип зевает. Глазки закрываются.',sfx:'gaap',s:()=>kamer('#59649F','#4B3E68',1)+bedje(120,340,380,'#FF8FB4','')+tikplek(zet(pipSVG({slaap:1,klas:'gaapt'}),500,240,290),'wieg')},
  {nl:'Welterusten, Pip. Welterusten, {name}.',ru:'Спокойной ночи, Пип. Спокойной ночи, {name}.',sfx:'zacht',s:()=>kamer('#454F86','#3E3459',1)+tikplek(bedje(170,320,560,'#FF8FB4',zet(pipSVG({slaap:1}),20,-36,124)),'wieg')+`<rect width="${W}" height="${H}" fill="#141A40" opacity=".22" pointer-events="none"/>`+sterren(0)}]}
];
/* ---------- Bouwstenen voor de nieuwe verhalen ---------- */
const BLOK=['#FF4B55','#2F8CFF','#FFD028','#3CC66B','#A45CFF'];
const blok=(x,y,k,s,r)=>{ s=s||80; return `<g transform="translate(${x} ${y}) rotate(${r||0})"><rect x="${-s/2}" y="${-s}" width="${s}" height="${s}" rx="13" fill="${k}"/><rect x="${-s/2+9}" y="${-s+9}" width="${s-18}" height="${s*.26}" rx="9" fill="#fff" opacity=".3"/></g>`; };
const toren=(x,y,n,s)=>Array.from({length:n},(_,i)=>blok(x+[0,6,-6,5,-3][i%5],y-i*(s||80),BLOK[i%5],s)).join('');
const POT_A='<ellipse cx="0" cy="4" rx="96" ry="12" fill="rgba(20,30,60,.14)"/><path d="M-70-84q-8-82 70-82t70 82q-70-22-140 0z" fill="#2F8CFF"/><ellipse cx="0" cy="-78" rx="60" ry="14" fill="#1E5FA8"/>';
const POT_V='<path d="M-74-74q74 26 148 0l-14 64q-60 20-120 0z" fill="#3FA7FF"/><path d="M-88-82q88 34 176 0 2 18-10 24-78 26-156 0-12-6-10-24z" fill="#8FCBFF"/>';
const potje=(x,y,s,erin)=>`<g transform="translate(${x} ${y}) scale(${s||1})">${POT_A}${erin||''}${POT_V}</g>`;
/* Een meubel uit het verstophuis, met iemand erin of erachter. Na een tik gaat het open. */
const kiek=(id,x,y,s,wie,hoe)=>{ const p=PLEK.find(q=>q.id===id); return tikplek(`<g transform="translate(${x} ${y}) scale(${s})">${p.achter}<g class="erin ${hoe||'op'}">${wie}</g>${p.voor}</g>`,'kiek',x-150*s,y-200*s,300*s,200*s); };
const dierIn=(k,b,dy)=>`<svg x="${-b/2}" y="${-b+(dy||0)}" width="${b}" height="${b}" viewBox="0 0 100 100" overflow="visible">${DIER[k]}</svg>`;
const muisIn=(b,dy)=>zet(milaSVG(),-b/2,-b+(dy||0),b);
const golven=(y,k,kl)=>`<path class="${kl}" d="M-200 ${y}${'q50-34 100 0t100 0'.repeat(8)}V640H-200z" fill="${k}"/>`;
const hart=(x,y,s,d)=>`<path class="hartje" style="animation-delay:${d||0}s" transform="translate(${x} ${y}) scale(${s})" d="M0 12C-26-10-14-32 0-18 14-32 26-10 0 12z" fill="#FF5C7A"/>`;
const buiten=()=>lucht('#8AD0FF','#E8F8FF')+wolk(130,110,1.3)+wolk(720,90,1.1)+heuvels('#84DB95','#66CC80');
VERHALEN.push(
 {id:'potje',kleur:'green',nl:'Pip op het potje',ru:'Пип и горшок',kaft:()=>`<g transform="translate(50 90) scale(.5)">${POT_A}${POT_V}</g>`,blz:[
  {nl:'Pip bouwt een toren. Pip speelt zo fijn!',ru:'Пип строит башню. Как весело играть!',sfx:'klop',s:()=>kamer('#FFD9A8','#C98952')+tikplek(toren(640,540,4),'schud')+zet(pipSVG({blij:1}),260,300,250)},
  {nl:'O jee. Pip wiebelt. Moet Pip plassen?',ru:'Ой-ой. Пип вертится. Пип хочет писать?',sfx:'boing',s:()=>kamer('#FFD9A8','#C98952')+toren(790,540,2)+tikplek(zet(pipSVG(),330,270,280,0,'moet'),'spring')+`<g class="zweef"><circle cx="600" cy="300" r="13" fill="#fff"/><circle cx="636" cy="258" r="21" fill="#fff"/><ellipse cx="742" cy="170" rx="130" ry="94" fill="#fff"/>${potje(742,232,.74)}</g>`},
  {nl:'Rennen, Pip! Waar is het potje?',ru:'Беги, Пип! Где горшок?',sfx:'plop',s:()=>kamer('#BFE9E4','#8FB9C9')+tikplek(potje(760,540,1.15),'spring')+zet(pipSVG(),250,300,250,0,'aanloop')},
  {nl:'Pip zit. Nu even wachten. Psss!',ru:'Пип сидит. Подождём немножко. Пс-с-с!',sfx:'plasje',s:()=>kamer('#BFE9E4','#8FB9C9')+tikplek(potje(500,545,1.5,zet(pipSVG(),-74,-184,148)),'wieg')+zet(milaSVG(),110,350,170)},
  {nl:'Het is gelukt! Goed zo, Pip!',ru:'Получилось! Молодец, Пип!',sfx:'chime',s:()=>kamer('#BFE9E4','#8FB9C9')+`<g class="stralen2">${Array.from({length:12},(_,i)=>`<path d="M380 330L${(380+430*Math.cos(i*.524)).toFixed(0)} ${(330+430*Math.sin(i*.524)).toFixed(0)}" stroke="#fff" stroke-width="22" opacity=".35"/>`).join('')}</g>`+potje(760,545,1)+tikplek(zet(pipSVG({blij:1}),250,230,270,0,'hop'),'draai')+zet(milaSVG(),90,380,150)},
  {nl:'Nu handen wassen met zeep. Klaar!',ru:'Теперь моем ручки с мылом. Готово!',sfx:'bubbel',s:()=>kamer('#BFE9E4','#8FB9C9')+zet(pipSVG({blij:1}),230,250,260)+`<path d="M560 300v-60q0-34 34-34h40v32" stroke="#B9C6D6" stroke-width="20" fill="none" stroke-linecap="round"/><path class="straal" d="M634 250v96" stroke="#8FD0FA" stroke-width="16" stroke-linecap="round"/><path d="M470 340h270l-26 92q-6 24-34 24H530q-28 0-34-24z" fill="#fff"/><path d="M462 330h286v22H462z" fill="#D6E4F0"/><rect x="574" y="456" width="62" height="110" fill="#E3ECF5"/>`+tikplek(`<g fill="#E9F7FF" stroke="#A9DCFF" stroke-width="4">${[[520,322,30],[566,300,24],[610,326,34],[668,308,26],[704,326,22]].map((b,i)=>`<circle class="sop" style="animation-delay:${-i*.5}s" cx="${b[0]}" cy="${b[1]}" r="${b[2]}"/>`).join('')}</g>`,'spring',470,230,280,130)}]},
 {id:'boos',kleur:'red',nl:'Pip is boos',ru:'Пип сердится',kaft:()=>zet(pipSVG({boos:1}),10,8,80),blz:[
  {nl:'Pip bouwt een toren. Hoog, hoger, hoogst!',ru:'Пип строит башню. Выше, выше, выше!',sfx:'klop',s:()=>kamer('#CFE3F7','#9AA9C9')+tikplek(toren(620,545,5,84),'schud')+zet(pipSVG({klas:'omhoog'}),250,310,240)},
  {nl:'Boem! De toren valt om.',ru:'Бум! Башня упала.',sfx:'boem',s:()=>kamer('#CFE3F7','#9AA9C9')+tikplek([[470,552,-20],[590,560,12],[720,548,48],[840,558,-8],[660,480,24]].map((b,i)=>blok(b[0],b[1],BLOK[i],84,b[2])).join(''),'spring')+zet(pipSVG(),180,300,250)},
  {nl:'Pip is boos. Stamp, stamp, stamp!',ru:'Пип сердится. Топ, топ, топ!',sfx:'stap',s:()=>kamer('#F2A9A0','#B9706A')+[[180,552,-20],[840,555,14],[760,480,40]].map((b,i)=>blok(b[0],b[1],BLOK[i+1],76,b[2])).join('')+tikplek(zet(pipSVG({boos:1}),330,190,340),'stamp')},
  {nl:'Muis komt erbij. Adem in, adem uit.',ru:'Мышка рядом. Вдох и выдох.',sfx:'blaas',s:()=>kamer('#D8CDEB','#9C8BB8')+tikplek('<circle class="ademring" cx="460" cy="330" r="230" fill="#fff" opacity=".45"/>','adem2',230,100,460,440)+zet(pipSVG({boos:1}),330,270,240)+zet(milaSVG(),600,330,190)},
  {nl:'Nog een keer. Adem in, en blaas maar!',ru:'Ещё разок. Вдох, и подуй!',sfx:'blaas',s:()=>buiten()+zet(pipSVG(),230,280,260)+tikplek(`<path d="M640 560q-14-120 0-220" stroke="#4BB462" stroke-width="12" fill="none" stroke-linecap="round"/><circle cx="640" cy="330" r="16" fill="#C9A36A"/>${Array.from({length:18},(_,i)=>{ const a=i*.349, x=Math.cos(a), y=Math.sin(a), r=i%2?74:52; return `<g class="pluis" style="--dx:${(180+i*16)}px;--dy:${(-90-(i*37)%170)}px;animation-delay:${(i%6)*.06}s"><path d="M${(640+x*16).toFixed(0)} ${(330+y*16).toFixed(0)}L${(640+x*r).toFixed(0)} ${(330+y*r).toFixed(0)}" stroke="#fff" stroke-width="4"/><circle cx="${(640+x*r).toFixed(0)}" cy="${(330+y*r).toFixed(0)}" r="13" fill="#fff"/></g>`; }).join('')}`,'blaas',540,220,200,340)},
  {nl:'Samen bouwen ze een nieuwe toren. Hoera!',ru:'Вместе строят новую башню. Ура!',sfx:'chime',s:()=>kamer('#CFE3F7','#9AA9C9')+zet(brunoSVG(),650,210,290,330)+tikplek(toren(500,548,4,84)+`<path transform="translate(500 176) scale(1.5)" d="M0-24l7 15 16 2-12 11 3 17-14-9-14 9 3-17-12-11 16-2z" fill="#FFD028"/>`,'schud')+zet(pipSVG({blij:1}),210,310,230)+zet(milaSVG(),60,390,150)}]},
 {id:'muis',kleur:'pink',nl:'Waar is Muis?',ru:'Где Мышка?',kaft:()=>zet(milaSVG(),12,10,76),blz:[
  {nl:'Pip zoekt Muis. Muis, waar ben je?',ru:'Пип ищет Мышку. Мышка, где ты?',sfx:'plop',s:()=>buiten()+zet(dingSVG('boom'),720,170,260)+tikplek(zet(pipSVG({klas:'luistert'}),340,240,300),'spring')},
  {nl:'Zit Muis in de doos? Klop, klop!',ru:'Мышка в коробке? Тук-тук!',na:{nl:'Nee! Een kat. Miauw!',ru:'Нет! Там кошка. Мяу!'},sfx:'klop',s:()=>kamer('#FFE2B8','#C98952')+kiek('box',600,545,2.3,dierIn('a_cat',88,-4))+zet(pipSVG(),150,310,230)},
  {nl:'Zit Muis achter de boom? Klop, klop!',ru:'Мышка за деревом? Тук-тук!',na:{nl:'Nee! Een koe. Boe!',ru:'Нет! Там корова. Му-у!'},sfx:'klop',s:()=>buiten()+kiek('tree',610,560,1.55,dierIn('a_cow',120),'opzij')+zet(pipSVG(),130,320,230)},
  {nl:'Zit Muis in de kast? Klop, klop!',ru:'Мышка в шкафу? Тук-тук!',na:{nl:'Nee! Een schaap. Bèèè!',ru:'Нет! Там овечка. Бе-е-е!'},sfx:'klop',s:()=>kamer('#D9E6FF','#8E9CC4')+kiek('closet',560,560,2.35,dierIn('a_sheep',92,-6),'stil')+zet(pipSVG(),130,320,230)},
  {nl:'Zit Muis onder de tafel? Klop, klop!',ru:'Мышка под столом? Тук-тук!',na:{nl:'Ja! Daar is Muis!',ru:'Да! Вот она, Мышка!'},sfx:'klop',s:()=>kamer('#FFE2B8','#C98952')+kiek('table',600,560,2,muisIn(92),'stil')+zet(pipSVG(),110,320,230)},
  {nl:'Kiekeboe! Nu zoekt Muis. Waar is Pip?',ru:'Ку-ку! Теперь ищет Мышка. Где Пип?',na:{nl:'Daar is Pip! Gevonden!',ru:'Вот и Пип! Нашли!'},sfx:'chime',s:()=>buiten()+kiek('bush',620,560,1.8,zet(pipSVG({blij:1}),-55,-112,110),'hoog')+zet(milaSVG(),140,330,220)}]},
 {id:'oma',kleur:'yellow',nl:'Pip gaat naar oma',ru:'Пип едет к бабушке',kaft:()=>zet(pipSVG({oma:1}),12,12,76),blz:[
  {nl:'Pip gaat naar oma. Dag, Muis! Dag, Beer!',ru:'Пип едет к бабушке. Пока, Мышка! Пока, Мишка!',sfx:'ting',s:()=>buiten()+tikplek(zet(brunoSVG(),650,190,300,340)+zet(milaSVG(),520,350,180),'spring')+zet(pipSVG({sjaal:1,blij:1}),170,290,250)},
  {nl:'Eerst met de bus. Toet, toet!',ru:'Сначала на автобусе. Би-би!',sfx:'toet',s:()=>buiten()+'<rect y="500" width="1000" height="100" fill="#7C8596"/><path d="M0 550h1000" stroke="#fff" stroke-width="8" stroke-dasharray="60 46" class="wegstreep"/>'+tikplek(`<g class="hobbel"><rect x="210" y="190" width="580" height="280" rx="46" fill="#E5484D"/><rect x="210" y="384" width="580" height="34" fill="#fff" opacity=".85"/><g fill="#CDEBFF"><rect x="250" y="230" width="150" height="124" rx="18"/><rect x="424" y="230" width="150" height="124" rx="18"/><rect x="598" y="230" width="156" height="124" rx="18"/></g><svg x="424" y="230" width="150" height="124" viewBox="424 230 150 124">${zet(pipSVG({sjaal:1,blij:1}),434,240,130)}</svg><circle cx="772" cy="436" r="14" fill="#FFE48A"/></g>${[330,670].map(x=>`<g transform="translate(${x} 478)"><g class="wiel"><circle r="48" fill="#33334A"/><circle r="21" fill="#DDE6F2"/><path d="M0-40V40M-40 0H40" stroke="#5A5F78" stroke-width="6"/></g></g>`).join('')}`,'schud')},
  {nl:'Dan met de trein. Tsjoek, tsjoek, tsjoek!',ru:'Потом на поезде. Чух-чух-чух!',sfx:'tsjoek',s:()=>buiten()+'<rect y="520" width="1000" height="80" fill="#B9A58C"/><path d="M0 524h1000" stroke="#6B7285" stroke-width="12"/>'+tikplek(`<g class="hobbel"><rect x="90" y="300" width="330" height="170" rx="24" fill="#3FA7FF"/><rect x="170" y="330" width="160" height="96" rx="16" fill="#E8F6FF"/><svg x="170" y="330" width="160" height="96" viewBox="170 330 160 96">${zet(pipSVG({sjaal:1,blij:1}),188,334,124)}</svg><rect x="420" y="440" width="40" height="14" fill="#33334A"/><rect x="460" y="330" width="380" height="140" rx="40" fill="#3CC66B"/><rect x="470" y="220" width="150" height="190" rx="20" fill="#2F9E57"/><rect x="500" y="250" width="90" height="74" rx="12" fill="#CDEBFF"/><rect x="730" y="236" width="50" height="100" rx="8" fill="#33334A"/><rect x="718" y="222" width="74" height="22" rx="8" fill="#5A5F78"/><circle cx="832" cy="392" r="18" fill="#FFE48A"/><g class="rook" fill="#fff" opacity=".9"><circle cx="755" cy="196" r="22"/><circle cx="755" cy="196" r="28"/><circle cx="755" cy="196" r="25"/></g></g>${[160,350,530,660,780].map(x=>`<g transform="translate(${x} 482)"><g class="wiel"><circle r="37" fill="#33334A"/><circle r="15" fill="#FFD028"/><path d="M0-30V30M-30 0H30" stroke="#5A5F78" stroke-width="5"/></g></g>`).join('')}`,'schud')},
  {nl:'Nu met de boot. Op en neer, op en neer!',ru:'Теперь на кораблике. Вверх и вниз!',sfx:'plons',s:()=>lucht('#8AD0FF','#E8F8FF')+wolk(140,110,1.3)+zet(dingSVG('zon'),760,30,140)+golven(420,'#7CC4F2','golf1')+tikplek(`<g class="dobber"><path d="M500 390V120" stroke="#8A5636" stroke-width="16" stroke-linecap="round"/><path d="M514 130q170 60 200 210H514z" fill="#fff"/><path d="M488 160q-110 60-130 180h130z" fill="#FFD6E2"/>${zet(pipSVG({sjaal:1,blij:1}),330,290,150)}<path d="M270 392h470q-40 122-130 122H400q-90 0-130-122z" fill="#E5484D"/><path d="M270 392h470l-10 28H282z" fill="#fff" opacity=".8"/></g>`,'wieg')+golven(490,'#4FA8E4','golf2')},
  {nl:'Daar is oma! Een dikke knuffel.',ru:'А вот и бабушка! Крепко обнимаемся.',sfx:'hart',s:()=>buiten()+`<path d="M640 330l170-130 170 130z" fill="#D9573F"/><rect x="664" y="326" width="292" height="210" fill="#F7E3C4"/><rect x="772" y="400" width="84" height="136" rx="10" fill="#8A5A38"/><circle cx="842" cy="470" r="7" fill="#FFE9A8"/>`+tikplek(zet(pipSVG({oma:1,blij:1}),330,210,310)+zet(pipSVG({sjaal:1,blij:1}),200,330,210)+hart(360,190,2,0)+hart(430,130,2.6,.5)+hart(300,120,1.6,1),'spring')},
  {nl:'Oma bakt pannenkoeken. Smullen maar!',ru:'Бабушка печёт блинчики. Приятного аппетита!',sfx:'hap',s:()=>kamer('#FFE2B8','#C98952')+zet(pipSVG({oma:1,blij:1}),560,170,300)+zet(pipSVG({blij:1}),190,250,230)+'<rect x="100" y="452" width="800" height="36" rx="14" fill="#8A5636"/><path d="M170 486v114M830 486v114" stroke="#8A5636" stroke-width="28"/>'+tikplek(`<ellipse cx="480" cy="450" rx="130" ry="20" fill="#fff"/><ellipse cx="480" cy="446" rx="104" ry="13" fill="#DDE6F2"/>${[0,1,2,3,4].map(i=>`<ellipse cx="${480+(i%2?5:-4)}" cy="${434-i*15}" rx="92" ry="17" fill="${i%2?'#E9A94F':'#F4C06B'}"/><path d="M${392+(i%2?5:-4)} ${436-i*15}q88 28 176 0" stroke="#C98436" stroke-width="4" fill="none"/>`).join('')}<path d="M430 366q50-16 100 0 6 22-14 24-6 16-18 2-18 18-32 0-34 8-36-26z" fill="#C2314A"/>${[455,486,512].map((x,i)=>`<path class="damp" d="M${x} 340q-10-14 0-26t0-26" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round" style="animation-delay:${-i*.6}s"/>`).join('')}`,'spring',360,300,240,160)}]}
);
/* Vragen voor als jij zelf voorleest: kort, open en om samen over te praten */
const VRAAG={
 regen:[['Wat hoor jij?','Что ты слышишь?'],['Ben jij wel eens nat?','А ты бываешь мокрая?'],['Welke kleur heeft de paraplu?','Какого цвета зонтик?'],['Zullen wij ook springen?','Попрыгаем тоже?'],['Waar is de zon?','Где солнышко?'],['Wijs eens iets roods aan.','Покажи что-нибудь красное.']],
 appel:[['Waar is de appel?','Где яблоко?'],['Hoe spring jij?','Как ты прыгаешь?'],['Wie helpt Pip?','Кто помогает Пипу?'],['Is Beer groot of klein?','Мишка большой или маленький?'],['Wie zit er bovenop?','Кто на самом верху?'],['Met wie deel jij?','С кем ты делишься?']],
 sneeuw:[['Wat valt er uit de lucht?','Что падает с неба?'],['Waar is de muts?','Где шапка?'],['Is de bal groot of klein?','Шар большой или маленький?'],['Wie maakt de grote bal?','Кто лепит большой шар?'],['Waar zit jouw neus?','А где твой носик?'],['Wat drink jij graag?','Что ты любишь пить?']],
 slaap:[['Waar is de maan?','Где луна?'],['Ben jij moe?','А ты устала?'],['Zullen we fluisteren?','Будем говорить шёпотом?'],['Hoe snurkt Beer?','Как храпит Мишка?'],['Kun jij ook gapen?','Умеешь зевать?'],['Wie geef jij een kus?','Кого поцелуешь?']],
 potje:[['Welke kleuren zie je?','Какие цвета ты видишь?'],['Wat moet Pip doen?','Что нужно Пипу?'],['Waar staat jouw potje?','А где твой горшок?'],['Hoe klinkt plassen?','Какой это звук?'],['Hoe juichen wij?','Как мы радуемся?'],['Hoe was jij je handen?','Как ты моешь ручки?']],
 boos:[['Hoe hoog kun jij bouwen?','Какую башню построишь ты?'],['Wat is er gebeurd?','Что случилось?'],['Wanneer ben jij boos?','Когда ты сердишься?'],['Doen we mee? In, en uit.','Подышим вместе? Вдох, выдох.'],['Kun jij ook blazen?','Умеешь дуть?'],['Is Pip nu blij of boos?','Пип сейчас рад или сердится?']],
 muis:[['Hoe roep jij Muis?','Как ты позовёшь Мышку?'],['Wat zit erin, denk je?','Как думаешь, кто там?'],['Wat zegt de koe?','Как говорит корова?'],['Wie zit er in de kast?','Кто сидит в шкафу?'],['Waar is Muis nu?','Где теперь Мышка?'],['Waar verstop jij je?','Где ты прячешься?']],
 oma:[['Hoe zwaai jij?','Как ты машешь?'],['Wie zit er in de bus?','Кто в автобусе?'],['Hoe doet de trein?','Как делает поезд?'],['Wat zie je op het water?','Что ты видишь на воде?'],['Wie geef jij een knuffel?','Кого ты обнимешь?'],['Wat vind jij lekker?','Что ты любишь кушать?']]
};
function appelDecor(){ return lucht('#8AD0FF','#E8F8FF')+wolk(90,90,1.2)+wolk(790,120,1)+heuvels('#84DB95','#66CC80')+`<path d="M790 540q-14-190 16-330h60q24 150 14 330z" fill="#8A5A38"/><path d="M830 280q-120-40-240-120" stroke="#8A5A38" stroke-width="22" fill="none" stroke-linecap="round"/><g fill="#4BB462"><circle cx="840" cy="110" r="130"/><circle cx="710" cy="90" r="90"/><circle cx="960" cy="150" r="110"/></g><g fill="#5FCB78"><circle cx="800" cy="70" r="90"/><circle cx="620" cy="110" r="52"/><circle cx="910" cy="80" r="80"/></g>`; }
function sneeuwDecor(){ return lucht('#8FB9E6','#E6F2FC')+wolk(120,100,1.5)+wolk(640,80,1.2)+heuvels('#fff','#EAF4FD'); }
VERHALEN.forEach(v=>{ P['vt_'+v.id]={nl:v.nl,ru:v.ru}; v.blz.forEach((b,i)=>{ P['v_'+v.id+'_'+(i+1)]={nl:b.nl,ru:b.ru,tip:'Rustig voorlezen, met gevoel'}; if(b.na) P['v_'+v.id+'_'+(i+1)+'n']={nl:b.na.nl,ru:b.na.ru,tip:'Verrast, dit komt na het openen'}; }); });
const verhaalKeys=v=>['vt_'+v.id,...v.blz.flatMap((b,i)=>b.na?['v_'+v.id+'_'+(i+1),'v_'+v.id+'_'+(i+1)+'n']:['v_'+v.id+'_'+(i+1)])];

/* Vier boeken per dag: het lievelingsboek, het slaapboek in de avond, en verder wat ze het minst hoorde */
function dagBoeken(){
  if((S.tegels||6)>=99) return VERHALEN; const ge=store.get('gelezen',{}), oud=store.get('dagboek',null), merk=today()+(isAvond()?'a':'d');
  if(oud && oud.merk===merk){ const l=VERHALEN.filter(v=>oud.ids.includes(v.id)); if(l.length===4) return l; }
  const uit=[], neem=v=>{ if(v && !uit.includes(v) && uit.length<4) uit.push(v); };
  if(isAvond()) neem(VERHALEN.find(v=>v.id==='slaap'));
  neem([...VERHALEN].filter(v=>(ge[v.id]||0)>2).sort((a,b)=>(ge[b.id]||0)-(ge[a.id]||0))[0]);
  shuffle([...VERHALEN]).sort((a,b)=>(ge[a.id]||0)-(ge[b.id]||0)).forEach(neem);
  store.set('dagboek',{merk,ids:uit.map(v=>v.id)}); return VERHALEN.filter(v=>uit.includes(v));
}
function verhalenKast(){
  const g=state.gid; stage.innerHTML=''; state.prompt=['v_kies'];
  const k=document.createElement('div'); k.className='kast'; const gelezen=store.get('gelezen',{}), boeken=dagBoeken(); k.dataset.n=boeken.length;
  boeken.forEach(v=>{ const b=document.createElement('button'); b.type='button'; b.className='boekje '+v.kleur; b.innerHTML=`<svg viewBox="0 0 100 100" class="kaft">${v.kaft()}</svg><span></span>${gelezen[v.id]?'<i>★</i>':''}`;
    b.querySelector('span').textContent=txt('vt_'+v.id,S.lang); b.addEventListener('pointerdown',e=>{ e.preventDefault(); if(!alive(g)) return; ensureAC(); SFX.swish(); verhaal(v); }); k.appendChild(b); });
  stage.appendChild(k); later(sayPrompt,250);
}
function verhaal(v,na){
  const g=state.gid; stage.innerHTML=''; let i=-1, bezig=0;
  const w=document.createElement('div'); w.className='verhaal';
  w.innerHTML=`<div class="lijst"><div class="toneel"></div></div><div class="vh-regel"><div class="vh-tekst"><span class="zin"></span><small class="vraag"></small></div><button type="button" class="vh-zelf"></button></div><div class="vh-balk"><button type="button" class="vh-nav vorige" aria-label="Vorige">‹</button><div class="stippen">${v.blz.map(()=>'<i></i>').join('')}</div><button type="button" class="vh-nav volgende" aria-label="Volgende">›</button></div>`;
  const toneel=w.querySelector('.toneel'), tekst=w.querySelector('.zin'), vraag=w.querySelector('.vraag'), zelfKnop=w.querySelector('.vh-zelf'), next=w.querySelector('.volgende');
  const spreek=k=>S.zelfLezen?Promise.resolve():say(k);
  const zelfToon=()=>{ zelfKnop.innerHTML=S.zelfLezen?'<svg viewBox="0 0 48 48"><circle cx="17" cy="15" r="8" fill="#FF8FB4"/><path d="M3 42q0-16 14-16t14 16z" fill="#FF8FB4"/><circle cx="35" cy="22" r="6" fill="#FFC93C"/><path d="M25 42q0-12 10-12t10 12z" fill="#FFC93C"/></svg>':'<svg viewBox="0 0 48 48"><path d="M6 18h9l12-10v32L15 30H6z" fill="#3FA7FF"/><path d="M33 16q6 8 0 16M39 10q11 14 0 28" stroke="#3FA7FF" stroke-width="4" fill="none" stroke-linecap="round"/></svg>'; zelfKnop.setAttribute('aria-label',S.zelfLezen?'Jij leest voor':'Pip leest voor');
    const q=VRAAG[v.id]&&VRAAG[v.id][i]; vraag.textContent=S.zelfLezen&&q?q[S.lang==='ru'?1:0]:''; };
  zelfKnop.addEventListener('click',()=>{ S.zelfLezen=!S.zelfLezen; saveS(); zelfToon(); if(S.zelfLezen) stopAudio(); else if(i>=0) say(state.prompt); toast(S.zelfLezen?'Jij leest voor. Onder de zin staat een vraag om samen over te praten.':'Pip leest voor.',3500); });
  const toon=d=>{ if(!alive(g)) return; const n=i+d; if(n<0){ if(!na) verhalenKast(); return; } if(n>=v.blz.length){ einde(); return; }
    i=n; const nr=++bezig, b=v.blz[i], oud=[...toneel.querySelectorAll('svg.vel')];
    const t=document.createElement('div'); t.innerHTML=`<svg class="vel ${d<0?'van-links':'van-rechts'}" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${b.s()}</svg>`; const vel=t.firstChild;
    oud.forEach((x,j)=>{ if(j<oud.length-1) x.remove(); else { x.classList.add('weg'); setTimeout(()=>x.remove(),420); } });
    toneel.appendChild(vel); tekst.textContent=txt('v_'+v.id+'_'+(i+1),S.lang); next.classList.remove('klop');
    w.querySelectorAll('.stippen i').forEach((s,j)=>s.classList.toggle('aan',j<=i));
    w.querySelector('.vorige').style.visibility = na&&i===0 ? 'hidden' : 'visible'; state.prompt=['v_'+v.id+'_'+(i+1)]; zelfToon();
    vel.addEventListener('pointerdown',e=>{ e.preventDefault(); const el=e.target.closest('.tik'); if(!el||!alive(g)) return; ensureAC(); el.classList.remove('raak'); void el.getBoundingClientRect(); el.classList.add('raak','gedaan'); (VSFX[b.sfx]||SFX.pop)(); setTimeout(()=>el.classList.remove('raak'),1300);
      if(b.na && el.classList.contains('kiek')){ const kk='v_'+v.id+'_'+(i+1)+'n', mij=nr; setTimeout(()=>{ if(!alive(g)||mij!==bezig) return; tekst.textContent=txt(kk,S.lang); spreek([kk]).then(()=>{ if(alive(g)&&mij===bezig) next.classList.add('klop'); }); },450); } });
    if(d) SFX.swish();
    later(async()=>{ if(nr!==bezig) return; await spreek(state.prompt); if(!alive(g)||nr!==bezig) return; if(!b.na) next.classList.add('klop'); vel.querySelectorAll('.tik:not(.gedaan)').forEach(x=>x.classList.add('lok')); },420);
  };
  const einde=()=>{ bezig++; const ge=store.get('gelezen',{}); ge[v.id]=(ge[v.id]||0)+1; store.set('gelezen',ge); addStar(next); w.remove(); if(na){ na(); return; } if(state.tijdOp){ eindeRitueel(true); return; }
    const e=document.createElement('div'); e.className='vh-einde'; e.innerHTML=`<div class="pip-slot big">${pipSVG({blij:1})}</div><div class="rij"><button type="button" class="round-btn groot nog" aria-label="Nog een keer">↻</button><button type="button" class="round-btn groot kiezen" aria-label="Ander boek">${ICON.book.replace(/#fff"/,'#3FA7FF"')}</button></div>`;
    stage.appendChild(e); const p=e.querySelector('.pip'); p.classList.add('cheer'); SFX.tada(); state.prompt=['v_einde']; later(sayPrompt,300);
    e.querySelector('.nog').addEventListener('click',()=>{ if(alive(g)) verhaal(v); }); e.querySelector('.kiezen').addEventListener('click',()=>{ if(alive(g)) verhalenKast(); }); };
  next.addEventListener('pointerdown',e=>{ e.preventDefault(); ensureAC(); toon(1); }); w.querySelector('.vorige').addEventListener('pointerdown',e=>{ e.preventDefault(); ensureAC(); toon(-1); });
  /* Vegen bladert ook, zoals in een echt boek */
  let vx=null, vy=0; toneel.addEventListener('pointerdown',e=>{ vx=e.clientX; vy=e.clientY; }); const veeg=e=>{ if(vx===null) return; const dx=e.clientX-vx, dy=e.clientY-vy; vx=null; if(Math.abs(dx)>70 && Math.abs(dx)>Math.abs(dy)*1.6){ if(dx>0 && i<=0) return; toon(dx<0?1:-1); } };
  toneel.addEventListener('pointerup',veeg); toneel.addEventListener('pointercancel',()=>{ vx=null; });
  zelfToon(); stage.appendChild(w); later(()=>spreek(['vt_'+v.id]).then(()=>{ if(alive(g) && i<0) toon(1); }),100); toneel.innerHTML=`<svg class="vel" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${v.blz[0].s()}</svg>`; tekst.textContent=txt('vt_'+v.id,S.lang);
}
function ruis(start,dur,freq,vol,naar){ if(!ac) return; const n=Math.floor(ac.sampleRate*dur), b=ac.createBuffer(1,n,ac.sampleRate), d=b.getChannelData(0); for(let i=0;i<n;i++) d[i]=Math.random()*2-1;
  const s=ac.createBufferSource(), f=ac.createBiquadFilter(), g=ac.createGain(), t=ac.currentTime+start; s.buffer=b; f.type='bandpass'; f.frequency.setValueAtTime(freq,t); if(naar) f.frequency.exponentialRampToValueAtTime(naar,t+dur); f.Q.value=1.1;
  g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+.012); g.gain.exponentialRampToValueAtTime(.0001,t+dur); s.connect(f).connect(g).connect(ac.destination); s.start(t); }
const VSFX={
  tik(){ [0,.18,.36].forEach((t,i)=>tone(1500-i*150,t,.06,'sine',.14,700)); }, spat(){ ruis(0,.18,1800,.3,700); ruis(.14,.16,2200,.2,900); }, plop(){ tone(300,0,.14,'sine',.25,900); },
  plons(){ ruis(0,.5,900,.6,300); tone(200,0,.2,'sine',.25,70); ruis(.22,.35,2200,.2,900); }, chime(){ SFX.chime(); }, boing(){ tone(180,0,.32,'sine',.22,620); }, ting(){ tone(1568,0,.7,'sine',.12); tone(2093,.12,.8,'sine',.08); },
  toonladder(){ [523,587,659,698,784,880,988,1047].forEach((f,i)=>tone(f,i*.09,.3,'triangle',.12)); }, stap(){ [0,.3].forEach(t=>{ tone(90,t,.2,'sine',.4,50); ruis(t,.1,200,.3); }); },
  hap(){ ruis(0,.09,2600,.5,900); ruis(.16,.08,2200,.4,800); ruis(.3,.07,2000,.3,800); }, rol(){ ruis(0,.6,500,.3,260); }, zacht(){ tone(523,0,.6,'sine',.09); tone(392,.3,.9,'sine',.08); },
  klop(){ [0,.2,.4].forEach(t=>{ tone(210,t,.09,'sine',.3,120); ruis(t,.05,900,.2); }); }, boem(){ [0,.13,.24,.4].forEach((t,i)=>{ tone(150-i*18,t,.2,'sine',.32,60); ruis(t,.12,500,.35,200); }); }, plasje(){ for(let i=0;i<9;i++) tone(900+((i*7)%5)*130,i*.1,.09,'sine',.07,500); }, bubbel(){ [420,560,480,700,620].forEach((f,i)=>tone(f,i*.11,.1,'sine',.14,f*1.7)); }, blaas(){ ruis(0,1.5,500,.2,1100); }, toet(){ [0,.34].forEach(t=>{ tone(392,t,.24,'triangle',.2); tone(494,t,.24,'triangle',.14); }); }, tsjoek(){ for(let i=0;i<6;i++) ruis(i*.22,.13,i%2?700:1100,.3,300); }, hart(){ [523,659,784].forEach((f,i)=>tone(f,i*.16,.5,'sine',.11)); },
  snurk(){ ruis(0,.7,170,.9,110); tone(700,.85,.4,'sine',.05,1100); }, gaap(){ tone(420,0,.45,'sine',.1,620); tone(600,.45,.7,'sine',.08,260); }
};

/* =========================================================
   Verstoppertje in het getekende huis
   ========================================================= */
/* Plek: x,y is het midden onderaan. Achter en voor zijn twee lagen; de verstopte zit ertussen. */
const PLEK=[
  {id:'bed',   prep:'onder', zone:'boven',  x:205,y:318,b:210,s:0.58,hid:[0, 0],piept:[104, 0],uit:[0, 0],achter:'<rect x="-94" y="-56" width="188" height="56" fill="#7E8DB8"/>',voor:'<rect x="-108" y="-112" width="18" height="112" rx="8" fill="#A56B3F"/><rect x="92" y="-82" width="16" height="82" rx="8" fill="#A56B3F"/><rect x="-96" y="-100" width="62" height="34" rx="15" fill="#fff"/><path d="M-60-88q70-24 156 6v32H-60z" fill="#FF8FB4"/><path d="M-60-88q70-24 156 6v9Q26-92-60-76z" fill="#fff" opacity=".6"/><path class="kleed" d="M-98-54h196v40q-10 9-20 0t-20 0-20 0-20 0-20 0-20 0-20 0-20 0-20 0-16 0z" fill="#FFC9DB"/>'},
  {id:'closet',prep:'in',    zone:'boven',  x:385,y:318,b:120,s:1.25,hid:[0, -8],piept:[0, -8],uit:[0, -8],achter:'<rect x="-62" y="-178" width="124" height="172" rx="8" fill="#5E3E27"/><path d="M-52-140h104" stroke="#C99A6B" stroke-width="5"/><path d="M-40-138l-8 50h22zM34-138l-9 56h24z" fill="#3FA7FF"/>',voor:'<path d="M-68-184q68-22 136 0v10H-68z" fill="#C98952"/><rect x="-62" y="-8" width="124" height="10" fill="#C98952"/><g class="deur l"><rect x="-62" y="-178" width="62" height="172" rx="6" fill="#D99A5E"/><rect x="-53" y="-166" width="44" height="66" rx="6" fill="#C98952"/><circle cx="-9" cy="-88" r="5" fill="#FFE9A8"/></g><g class="deur r"><rect x="0" y="-178" width="62" height="172" rx="6" fill="#D99A5E"/><rect x="9" y="-166" width="44" height="66" rx="6" fill="#C98952"/><circle cx="9" cy="-88" r="5" fill="#FFE9A8"/></g>'},
  {id:'bath',  prep:'in',    zone:'boven',  x:605,y:318,b:200,s:1.0,hid:[0, 0],piept:[0, -40],uit:[0, -70],achter:'<path d="M96-60v-92q0-20-22-20t-22 18" stroke="#B9C6D6" stroke-width="9" fill="none"/>',voor:'<path d="M-104-78h208q-4 66-48 66H-56q-44 0-48-66z" fill="#fff"/><path d="M-104-78h208l-2 14h-204z" fill="#D6E4F0"/><circle cx="-52" cy="-6" r="9" fill="#FFC93C"/><circle cx="52" cy="-6" r="9" fill="#FFC93C"/><g class="schuim" fill="#E9F7FF"><circle cx="-76" cy="-84" r="18"/><circle cx="-48" cy="-92" r="22"/><circle cx="-14" cy="-86" r="19"/><circle cx="20" cy="-93" r="22"/><circle cx="52" cy="-86" r="18"/><circle cx="78" cy="-82" r="15"/></g>'},
  {id:'couch', prep:'achter',zone:'beneden',x:205,y:578,b:220,s:1.05,hid:[0, 0],piept:[0, -46],uit:[0, -68],achter:'',voor:'<rect x="-100" y="-118" width="200" height="86" rx="26" fill="#3B9BE8"/><path d="M0-112v70" stroke="#2C80C4" stroke-width="5"/><rect x="-104" y="-58" width="208" height="42" rx="16" fill="#55B0F5"/><rect x="-122" y="-84" width="38" height="72" rx="18" fill="#2C80C4"/><rect x="84" y="-84" width="38" height="72" rx="18" fill="#2C80C4"/><path d="M-90-14v14M90-14v14" stroke="#6B4B3A" stroke-width="12"/><rect x="-66" y="-100" width="44" height="40" rx="9" fill="#FFD028" transform="rotate(-10 -44 -80)"/>'},
  {id:'table', prep:'onder', zone:'beneden',x:440,y:578,b:190,s:0.88,hid:[0, 0],piept:[98, 0],uit:[0, 0],achter:'<path d="M-76-90V0M76-90V0" stroke="#8A5636" stroke-width="13"/>',voor:'<g class="kleed"><path d="M-100-104h200l-8 88q-12 9-23 0t-23 0-23 0-23 0-23 0-23 0-23 0-23 0z" fill="#E5484D"/><g fill="#fff" opacity=".7"><circle cx="-58" cy="-64" r="8"/><circle cx="-14" cy="-44" r="8"/><circle cx="34" cy="-66" r="8"/><circle cx="66" cy="-38" r="8"/></g></g><rect x="-108" y="-114" width="216" height="15" rx="7" fill="#B5763C"/><path d="M-20-116q-4-26 8-34M-6-116q0-26 10-40" stroke="#3FA35C" stroke-width="5" fill="none"/><circle cx="-10" cy="-152" r="10" fill="#FF8FB4"/><circle cx="8" cy="-160" r="10" fill="#FFD028"/><path d="M-26-138h40l-5 26h-30z" fill="#A9DCFF"/>'},
  {id:'box',   prep:'in',    zone:'beneden',x:655,y:578,b:130,s:0.92,hid:[0, 4],piept:[0, -36],uit:[0, -62],achter:'<path d="M-62-88h124l-10-18H-52z" fill="#A8733A"/>',voor:'<rect x="-64" y="-92" width="128" height="92" rx="5" fill="#DDA25E"/><rect x="-14" y="-92" width="28" height="92" fill="#C98D49"/><g class="klep l"><path d="M-64-92l-28 26 8 8 24-22z" fill="#EBB877"/></g><g class="klep r"><path d="M64-92l28 26-8 8-24-22z" fill="#EBB877"/></g><path d="M34-34l10-14 10 14M44-46v28" stroke="#8A5F2E" stroke-width="5" fill="none"/>'},
  {id:'tree',  prep:'achter',zone:'tuin',   x:930,y:578,b:200,s:0.95,hid:[30, 0],piept:[52, 0],uit:[74, 0],achter:'',voor:'<path d="M-30 0q10-70-2-150h64q-12 80-2 150z" fill="#8A5A38"/><circle cx="0" cy="-78" r="11" fill="#5E3E27"/><g class="kruin"><circle cx="-66" cy="-180" r="62" fill="#4BB462"/><circle cx="66" cy="-180" r="62" fill="#4BB462"/><circle cx="0" cy="-236" r="74" fill="#5FCB78"/><circle cx="0" cy="-168" r="58" fill="#5FCB78"/><g fill="#E5383F"><circle cx="-62" cy="-190" r="11"/><circle cx="24" cy="-232" r="11"/><circle cx="72" cy="-164" r="11"/><circle cx="-10" cy="-168" r="11"/></g></g>'},
  {id:'bucket',prep:'in',    zone:'tuin',   x:1085,y:590,b:120,s:0.82,hid:[0, -4],piept:[0, -36],uit:[0, -60],achter:'<ellipse cx="0" cy="-92" rx="56" ry="14" fill="#1E5FA8"/>',voor:'<path d="M-56-92q56 26 112 0L42 0q-42 14-84 0z" fill="#3FA7FF"/><path d="M-56-92q56 26 112 0v10q-56 26-112 0z" fill="#8FCBFF"/><path class="hengsel" d="M-54-88q-14 66 54 66t54-66" stroke="#DDE6F2" stroke-width="7" fill="none"/>'},
  {id:'bush',  prep:'achter',zone:'tuin',   x:1245,y:585,b:200,s:1.05,hid:[0, 0],piept:[0, -64],uit:[0, -86],achter:'',voor:'<g class="kruin"><circle cx="-54" cy="-56" r="46" fill="#3FA35C"/><circle cx="54" cy="-56" r="46" fill="#3FA35C"/><circle cx="0" cy="-84" r="56" fill="#4BB462"/><rect x="-100" y="-62" width="200" height="62" rx="28" fill="#3FA35C"/><g fill="#FF8FB4"><circle cx="-46" cy="-72" r="9"/><circle cx="22" cy="-98" r="9"/><circle cx="54" cy="-52" r="9"/><circle cx="-10" cy="-40" r="9"/></g></g>'}
];
const ZONES={boven:[62,86,700,262],beneden:[62,342,700,262],tuin:[790,250,560,360],huis:[30,-40,770,660],alles:[-20,-60,1400,690]};
function huisSVG(){
  const raam=(x,y)=>`<g transform="translate(${x} ${y})"><rect x="-6" y="-6" width="82" height="82" rx="10" fill="#fff"/><rect width="70" height="70" rx="6" fill="#A9DCFF"/><path d="M0 50q20-22 36-6t34-10v36H0z" fill="#7EDB8F"/><path d="M35 0v70M0 35h70" stroke="#fff" stroke-width="5"/></g>`;
  return `<svg class="huis" viewBox="${ZONES.alles.join(' ')}" preserveAspectRatio="xMidYMid meet">
  <rect x="-900" y="575" width="3200" height="900" fill="#6FCF85"/><ellipse cx="1080" cy="600" rx="330" ry="34" fill="#5FC278"/>
  <g class="schoorsteen"><rect x="590" y="-34" width="54" height="90" fill="#C9674B"/><rect x="582" y="-42" width="70" height="16" rx="5" fill="#A94F37"/><g class="rook" fill="#fff" opacity=".85"><circle cx="617" cy="-54" r="14"/><circle cx="617" cy="-54" r="18"/><circle cx="617" cy="-54" r="16"/></g></g>
  <path d="M412-50L20 92h784z" fill="#D9573F"/><path d="M412-50L20 92h40L412-34 764 92h40z" fill="#B94530"/><circle cx="412" cy="38" r="27" fill="#fff"/><circle cx="412" cy="38" r="19" fill="#FFE48A"/><path d="M412 19v38M393 38h38" stroke="#fff" stroke-width="5"/>
  <rect x="50" y="84" width="724" height="506" rx="10" fill="#F7E3C4"/>
  <rect x="66" y="98" width="414" height="228" fill="#C9D8F7"/><g fill="#fff" opacity=".55">${Array.from({length:14},(_,i)=>`<path transform="translate(${90+(i%7)*58} ${120+Math.floor(i/7)*70+(i%2)*22})" d="M0-7l2 5 5 0-4 3 2 6-5-4-5 4 2-6-4-3 5 0z"/>`).join('')}</g>
  <rect x="490" y="98" width="268" height="228" fill="#BFEDE6"/><path d="M490 138h268M490 178h268M490 218h268M490 258h268M530 98v200M570 98v200M610 98v200M650 98v200M690 98v200M730 98v200" stroke="#fff" stroke-width="2.5" opacity=".7"/>
  <rect x="66" y="296" width="414" height="30" fill="#D8A36C"/><rect x="490" y="296" width="268" height="30" fill="#8FCFC6"/>
  <rect x="66" y="340" width="692" height="236" fill="#FFE1A8"/><g stroke="#FFD285" stroke-width="12">${Array.from({length:17},(_,i)=>`<path d="M${86+i*41} 340v206"/>`).join('')}</g><rect x="66" y="546" width="692" height="36" fill="#C98952"/>
  ${raam(240,116)}${raam(130,372)}
  <g transform="translate(560 128)"><rect width="70" height="54" rx="27" fill="#fff"/><rect x="6" y="6" width="58" height="42" rx="21" fill="#E3F4FF"/></g>
  <g transform="translate(330 384)"><rect width="66" height="52" rx="5" fill="#A56B3F"/><rect x="7" y="7" width="52" height="38" fill="#BDE6FF"/><circle cx="33" cy="28" r="12" fill="#FFC636"/><circle cx="29" cy="26" r="1.8" fill="#2B2B40"/><circle cx="37" cy="26" r="1.8" fill="#2B2B40"/><path d="M30 31h6l-3 4z" fill="#FF8A2A"/></g>
  <g class="lamp"><path d="M440 340v28" stroke="#6B4B3A" stroke-width="4"/><path d="M414 392q26-46 52 0z" fill="#FF8A2A"/><ellipse class="licht" cx="440" cy="396" rx="60" ry="14" fill="#FFF3B0" opacity=".8"/></g>
  <g class="klok" transform="translate(560 412)"><circle r="27" fill="#fff" stroke="#A56B3F" stroke-width="6"/><path class="wijzer" d="M0 0V-17" stroke="#2B2B40" stroke-width="4" stroke-linecap="round"/><path d="M0 0h11" stroke="#2B2B40" stroke-width="4" stroke-linecap="round"/></g>
  <ellipse cx="320" cy="566" rx="150" ry="12" fill="#7FC7E8" opacity=".8"/><ellipse cx="300" cy="314" rx="90" ry="9" fill="#FF8FB4" opacity=".6"/>
  <g fill="#fff">${[800,832,864].map(x=>`<path d="M${x} 584v-62l9-11 9 11v62z"/>`).join('')}<rect x="794" y="540" width="100" height="9"/></g>
  ${zet(dingSVG('bloem'),990,520,60,0,'wuif')}${zet(dingSVG('bloem'),1145,530,52,0,'wuif')}${zet(dingSVG('bloem'),1325,526,56,0,'wuif')}
  <g class="plekken">${PLEK.map(p=>`<g class="spot" data-id="${p.id}" transform="translate(${p.x} ${p.y})"><g class="schud"><g class="achter">${p.achter}</g><g class="tussen"></g><g class="voor">${p.voor}</g></g><rect class="raakvlak" x="${-p.b/2}" y="${p.id==='tree'?-300:-190}" width="${p.b}" height="${p.id==='tree'?300:200}" fill="#000" opacity="0"/></g>`).join('')}</g>
  <g class="speler"></g></svg>`;
}
/* Pip of haar eigen figuur, als losse tekening van 100 bij 100 met de voeten op 0,0 */
function heldSVG(){ return `<g class="held-in">${figAan() ? `<image href="${photoURL(state.heldFig||(state.heldFig=pick(FIGS)))}" x="-50" y="-100" width="100" height="100" preserveAspectRatio="xMidYMax meet"/>` : zet(pipSVG(),-50,-98,100)}</g>`; }
function camera(svg,naar,ms){ const van=svg.getAttribute('viewBox').split(' ').map(Number), t0=performance.now(), g=state.gid, ease=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2;
  return new Promise(res=>{ const stap=()=>{ if(!alive(g)||!svg.isConnected) return; const f=Math.min(1,(performance.now()-t0)/ms), e=ease(f); svg.setAttribute('viewBox',van.map((v,i)=>(v+(naar[i]-v)*e).toFixed(1)).join(' ')); if(f<1) requestAnimationFrame(stap); else res(); }; stap(); }); }
const PREPS=['in','onder','achter'];
function hideStart(){
  stage.innerHTML=''; state.heldFig=null; const d=document.createElement('div'); d.className='huis-wrap'; d.innerHTML=huisSVG(); stage.appendChild(d);
  const svg=d.firstChild, zone = S.level>=4 ? pick(['huis','tuin','huis']) : pick(['boven','beneden','tuin'].filter(z=>z!==state.laatsteZone)); state.laatsteZone=zone;
  const plekken=PLEK.filter(p=>zone==='huis'?p.zone!=='tuin':p.zone===zone), el={}; plekken.forEach(p=>{ el[p.id]=svg.querySelector(`.spot[data-id=${p.id}]`); el[p.id].classList.add('aan'); });
  const speler=svg.querySelector('.speler'); speler.innerHTML=heldSVG(); speler.setAttribute('transform','translate(770 590) scale(1.5)');
  return {svg,zone,plekken,el,speler};
}
const hik=(e,k,ms)=>{ e.classList.remove(k); void e.getBoundingClientRect(); e.classList.add(k); if(ms) setTimeout(()=>e.classList.remove(k),ms); };
/* Zet de held op zijn plek tussen de achter- en voorlaag */
function verstop(p,el,speler,stand){
  const zetNaar=k=>{ const q=p[k]; speler.style.transform=`translate(${q[0]}px,${q[1]}px) scale(${p.s})`; };
  if(speler.parentNode!==el.querySelector('.tussen')){ speler.removeAttribute('transform'); el.querySelector('.tussen').appendChild(speler); speler.setAttribute('class','speler weg'); zetNaar('hid'); void speler.getBoundingClientRect(); }
  speler.setAttribute('class','speler '+stand); if(stand==='piept'){ el.classList.add('kier'); zetNaar('piept'); } if(stand==='gevonden'||stand==='erin'){ el.classList.remove('kier'); el.classList.add('open'); zetNaar('uit'); }
}
function zoekRonde(next){
  const g=state.gid, {svg,zone,plekken,el,speler}=hideStart(), doel=pick(plekken), doelEl=el[doel.id]; let klaar=false, kan=false, fout=0;
  speler.classList.add('zwaait'); state.prompt=['h_where'];
  const dicht=document.createElement('div'); dicht.className='ogen-dicht'; dicht.innerHTML=`<div class="handen">${pipSVG({slaap:1})}</div><div class="tel">1</div>`;
  later(()=>{ stage.appendChild(dicht); const tel=dicht.querySelector('.tel'); [2,3].forEach((n,i)=>later(()=>{ tel.textContent=n; hik(tel,'pop'); SFX.blip(n*3); },750*(i+1))); SFX.blip(2);
    Promise.all([say(introBij(['h_count'])),new Promise(r=>setTimeout(r,2350))]).then(()=>{ if(!alive(g)) return; { verstop(doel,doelEl,speler,S.level<=2?'piept':'weg'); dicht.classList.add('open'); later(()=>dicht.remove(),350);
      camera(svg,ZONES[zone],1300).then(()=>{ kan=true; sayPrompt(); if(S.level<=3) later(()=>{ if(!klaar) hik(doelEl,'wiebel',1600); },1700); }); } }); },900);
  svg.addEventListener('pointerdown',e=>{ e.preventDefault(); const s=e.target.closest('.spot.aan'); if(!s||klaar||!kan||!alive(g)) return; ensureAC();
    if(s===doelEl){ klaar=true; verstop(doel,s,speler,'gevonden'); SFX.chime(); burst(s); addStar(s);
      const fig=figAan()&&figKans(); say(['h_found','h_'+doel.id,...(fig?['fig_snd']:[]),pick(PRAISE)]).then(()=>later(next,900)); }
    else{ fout++; SFX.boing(); hik(s,'leeg',900); say(['h_not']).then(()=>{ if(alive(g)&&!klaar&&fout>=2) hik(doelEl,'wiebel',1600); }); } });
}
function verstopRonde(next){
  const g=state.gid, {svg,zone,plekken,el,speler}=hideStart(), doel=weightedPick(plekken.map(p=>Object.assign({key:'hp_'+p.id},p)),null), doelEl=el[doel.id]; let klaar=false, fout=0, pak=null;
  const z=ZONES[zone], thuis={x:z[0]+z[2]*(zone==='tuin'?.36:.5), y:zone==='huis'?z[1]+z[3]*.52:z[1]+z[3]*(zone==='tuin'?.5:.62)}, maat=zone==='huis'?1.25:1.05, prompt=['hp_'+doel.id];
  const plaats=(x,y,s)=>speler.setAttribute('transform',`translate(${x} ${y}) scale(${s})`);
  later(()=>camera(svg,z,1200).then(()=>{ plaats(thuis.x,thuis.y,maat); speler.classList.add('los'); state.prompt=prompt; sayPrompt(); }),350); state.prompt=prompt;
  const punt=e=>{ const m=svg.getScreenCTM().inverse(); return {x:e.clientX*m.a+e.clientY*m.c+m.e, y:e.clientX*m.b+e.clientY*m.d+m.f}; };
  const kies=p=>{ if(klaar) return; const e=el[p.id];
    if(p.id===doel.id){ klaar=true; stat('hp_'+doel.id,fout===0); verstop(p,e,speler,'erin'); hik(e,'wiebel',1600); SFX.chime(); burst(e); addStar(e); say(['h_'+doel.id,pick(PRAISE)]).then(()=>later(next,900)); }
    else{ fout++; SFX.boing(); hik(e,'leeg',900); plaats(thuis.x,thuis.y,maat); say(['retry',...prompt]).then(()=>{ if(alive(g)&&!klaar&&fout>=2) hik(doelEl,'wiebel',1600); }); } };
  svg.addEventListener('pointerdown',e=>{ e.preventDefault(); if(klaar||!speler.classList.contains('los')||!alive(g)) return; ensureAC(); const a=punt(e), t=speler.getAttribute('transform').match(/-?[\d.]+/g).map(Number);
    if(Math.abs(a.x-t[0])<75*maat && a.y<t[1]+30 && a.y>t[1]-130*maat){ pak={dx:t[0]-a.x,dy:t[1]-a.y}; speler.classList.add('pak'); try{ svg.setPointerCapture(e.pointerId); }catch(_){} SFX.pop(); }
    else{ const s=e.target.closest('.spot.aan'); if(s) kies(plekken.find(p=>p.id===s.dataset.id)); } });
  svg.addEventListener('pointermove',e=>{ if(!pak) return; const a=punt(e); plaats(a.x+pak.dx,a.y+pak.dy,maat*1.08);
    const d=dichtst(a); plekken.forEach(p=>el[p.id].classList.toggle('warm',!!d&&d.id===p.id)); });
  const dichtst=a=>{ let b=null,bd=1e9; plekken.forEach(p=>{ const d=Math.hypot((a.x-p.x),(a.y-(p.y-70))*.9); if(d<bd){bd=d;b=p;} }); return bd<115?b:null; };
  const los=e=>{ if(!pak) return; pak=null; speler.classList.remove('pak'); plekken.forEach(p=>el[p.id].classList.remove('warm')); const d=e.type==='pointerup'?dichtst(punt(e)):null; if(d) kies(d); else plaats(thuis.x,thuis.y,maat); };
  svg.addEventListener('pointerup',los); svg.addEventListener('pointercancel',los);
}

/* =========================================================
   Plakboek: sterren worden stickers. Vrij plakken op vier decors.
   ========================================================= */
const STICKERS=[...Object.keys(DIER).map(k=>({id:k,svg:()=>dierSVG(k),zeg:k})),{id:'pip',svg:()=>pipSVG()},{id:'zon',svg:()=>dingSVG('zon')},{id:'bloem',svg:()=>dingSVG('bloem')},{id:'boom',svg:()=>dingSVG('boom')},
  {id:'s_heart',svg:()=>shapeSVG('s_heart','#FF4B55','#C9303A'),zeg:'s_heart'},{id:'appel',svg:()=>dingSVG('appel')},{id:'mila',svg:()=>milaSVG()},{id:'vlinder',svg:()=>dingSVG('vlinder')},{id:'s_star',svg:()=>shapeSVG('s_star','#FFD028','#D9A700'),zeg:'s_star'},{id:'boot',svg:()=>dingSVG('boot')},
  {id:'bruno',svg:()=>brunoSVG()},{id:'paraplu',svg:()=>dingSVG('paraplu')},{id:'maan',svg:()=>dingSVG('maan')},{id:'taart',svg:()=>dingSVG('taart')},{id:'sneeuwpop',svg:()=>dingSVG('sneeuwpop')},{id:'dennen',svg:()=>dingSVG('dennen')}];
const PLAKDECOR=[()=>lucht('#8AD0FF','#E8F8FF')+wolk(120,100,1.4)+wolk(650,80,1.1)+heuvels('#84DB95','#66CC80'),()=>sneeuwDecor(),()=>lucht('#58B7E8','#BDE9F7')+`<path d="M0 300q125-40 250 0t250 0 250 0 250 0v300H0z" fill="#2F8FD0"/><path d="M0 350q125-40 250 0t250 0 250 0 250 0v250H0z" fill="#46A6E2"/><path d="M0 520q300-60 1000 10v70H0z" fill="#F7DFA5"/>`,()=>lucht('#1E2759','#4A5AA8')+sterren(26)+heuvels('#2F6A5A','#27594C')];
const stickersVrij=()=>Math.min(STICKERS.length,8+Math.floor(STARS/8));
function plakGame(){
  const g=state.gid; stage.innerHTML=''; let blad=store.get('plakBlad',0)%PLAKDECOR.length, pak=null; const alles=store.get('plak',{});
  const w=document.createElement('div'); w.className='plak'; w.innerHTML=`<div class="plak-vel"></div><div class="plak-kant"><button type="button" class="round-btn bladwissel" aria-label="Ander blad">🖼️</button><button type="button" class="round-btn plakweg" aria-label="Leegmaken">${ICON.trash}</button></div><div class="plak-la"></div>`; stage.appendChild(w);
  const vel=w.querySelector('.plak-vel'), la=w.querySelector('.plak-la'), bak=w.querySelector('.plakweg');
  const bewaar=()=>{ alles[blad]=[...vel.querySelectorAll('.stk')].map(e=>({i:e.dataset.i,x:+e.dataset.x,y:+e.dataset.y,s:+e.dataset.s||1})).slice(-60); store.set('plak',alles); };
  const zetStk=(o,nieuw)=>{ const st=STICKERS.find(s=>s.id===o.i); if(!st) return; const e=document.createElement('div'); e.className='stk'+(nieuw?' plop':''); e.dataset.i=o.i; e.dataset.x=o.x; e.dataset.y=o.y; e.dataset.s=o.s||1; e.style.left=o.x*100+'%'; e.style.top=o.y*100+'%'; e.style.setProperty('--ss',o.s||1); e.innerHTML=st.svg(); vel.appendChild(e); return e; };
  const toon=()=>{ vel.innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" class="plak-bg">${PLAKDECOR[blad]()}</svg>`; (alles[blad]||[]).forEach(o=>zetStk(o)); };
  const vrij=stickersVrij(), gezien=store.get('stickersGezien',8);
  STICKERS.slice(0,vrij+1).forEach((s,i)=>{ const b=document.createElement('div'); if(i<vrij){ b.className='la-stk'+(i>=gezien?' nieuw':''); b.dataset.i=s.id; b.innerHTML=s.svg(); } else { b.className='la-stk dicht'; b.innerHTML=`<svg viewBox="0 0 100 100"><rect x="12" y="38" width="76" height="52" rx="8" fill="#A45CFF"/><rect x="6" y="28" width="88" height="20" rx="7" fill="#C08BFF"/><path d="M44 28h12v62H44z" fill="#FFD028"/><path d="M50 28C36 4 16 18 50 28zM50 28C64 4 84 18 50 28z" fill="#FFD028"/></svg><b>★ ${8-STARS%8}</b>`; } la.appendChild(b); });
  store.set('stickersGezien',vrij);
  const start=(e,id,bron)=>{ e.preventDefault(); ensureAC(); const r=vel.getBoundingClientRect(), m=Math.min(r.width,r.height)*.24, d=document.createElement('div'); d.className='stk vlieg'; d.style.width=d.style.height=m+'px'; d.innerHTML=STICKERS.find(s=>s.id===id).svg(); d.style.left=e.clientX+'px'; d.style.top=e.clientY+'px'; document.body.appendChild(d); SFX.pop(); pak={d,id,pid:e.pointerId,x0:e.clientX,y0:e.clientY,s:bron?+bron.dataset.s:1,bron}; if(bron) bron.remove(); };
  w.addEventListener('pointerdown',e=>{ if(pak||!alive(g)) return; const l=e.target.closest('.la-stk[data-i]'), s=e.target.closest('.plak-vel .stk'); if(l) start(e,l.dataset.i); else if(s) start(e,s.dataset.i,s); else if(e.target.closest('.dicht')){ SFX.boing(); hik(e.target.closest('.dicht'),'wiebel',900); } });
  const mv=e=>{ if(!pak||e.pointerId!==pak.pid) return; pak.d.style.left=e.clientX+'px'; pak.d.style.top=e.clientY+'px'; const b=bak.getBoundingClientRect(); bak.classList.toggle('warm',Math.hypot(e.clientX-b.left-b.width/2,e.clientY-b.top-b.height/2)<b.width); };
  const up=e=>{ if(!pak||e.pointerId!==pak.pid) return; const p=pak; pak=null; p.d.remove(); const r=vel.getBoundingClientRect(); let x=(e.clientX-r.left)/r.width, y=(e.clientY-r.top)/r.height; const tik=Math.hypot(e.clientX-p.x0,e.clientY-p.y0)<12, inBak=bak.classList.contains('warm'); bak.classList.remove('warm');
    if(inBak){ SFX.swish(); bewaar(); return; }
    if(!p.bron && tik){ x=.2+Math.random()*.6; y=.35+Math.random()*.4; }
    if(x<0||y<0||x>1||y>1){ if(!p.bron){ SFX.swish(); return; } x=clamp(x,.05,.95); y=clamp(y,.05,.95); }
    let s=p.s; if(p.bron && tik) s = s>=1.5?.7:s+.4;
    zetStk({i:p.id,x:+x.toFixed(4),y:+y.toFixed(4),s:+s.toFixed(1)},true); bewaar(); SFX.plak(); const st=STICKERS.find(q=>q.id===p.id); if(st.zeg) say([st.zeg]); };
  window.addEventListener('pointermove',mv); window.addEventListener('pointerup',up); window.addEventListener('pointercancel',up);
  state.opruimen=()=>{ window.removeEventListener('pointermove',mv); window.removeEventListener('pointerup',up); window.removeEventListener('pointercancel',up); if(pak) pak.d.remove(); };
  w.querySelector('.bladwissel').addEventListener('click',()=>{ blad=(blad+1)%PLAKDECOR.length; store.set('plakBlad',blad); SFX.swish(); toon(); hik(vel,'flip',400); });
  let leegT=0; bak.addEventListener('click',()=>{ if(!vel.querySelector('.stk')) return; if(Date.now()-leegT>2500){ leegT=Date.now(); hik(bak,'wiebel',900); SFX.boing(); return; } leegT=0; vel.querySelectorAll('.stk').forEach((s,i)=>{ s.classList.add('valt'); s.style.animationDelay=(i%8)*.04+'s'; }); SFX.swish(); later(()=>{ alles[blad]=[]; store.set('plak',alles); toon(); },700); });
  toon(); const nieuw=la.querySelector('.nieuw'); if(nieuw) nieuw.scrollIntoView({inline:'center',block:'nearest'});
  state.prompt = nieuw ? ['st_new','st_do'] : ['st_do']; if(nieuw){ SFX.tada(); confettiRain(24); } later(sayPrompt,300);
}

/* =========================================================
   Muziek: klokkenspel, trommels en Pip speelt na
   ========================================================= */
const TOON=[523.25,587.33,659.25,698.46,783.99,880,987.77,1046.5], TOONK=['#FF4B55','#FF8A2A','#FFD028','#3CC66B','#2FB6A8','#2F8CFF','#A45CFF','#FF7EB6'];
function klok(f){ if(!ac) return; tone(f,0,1.1,'sine',.24); tone(f*2.76,0,.35,'sine',.06); tone(f*4,0,.12,'triangle',.05); }
const SLAG={trom(){ tone(150,0,.28,'sine',.6,48); ruis(0,.05,300,.3); }, bel(){ tone(1760,0,.9,'triangle',.13); tone(2637,0,.6,'sine',.06); }, klap(){ [0,.018,.036].forEach(t=>ruis(t,.07,1500,.5)); }, schud(){ ruis(0,.09,6500,.35); ruis(.1,.07,6500,.2); }};
function muziekGame(){
  const g=state.gid; stage.innerHTML=''; const w=document.createElement('div'); w.className='muziek';
  w.innerHTML=`<div class="muz-boven"><div class="pip-slot muz-pip">${pipSVG({blij:1})}</div><button type="button" class="round-btn groot naspelen" aria-label="Pip speelt na" disabled><svg viewBox="0 0 48 48"><path d="M16 10l22 14-22 14z" fill="#3CC66B"/></svg></button></div>
  <div class="staven">${TOON.map((f,i)=>`<button type="button" class="staaf" data-n="${i}" style="--k:${TOONK[i]};--h:${100-i*6}%"><i></i><i></i></button>`).join('')}</div>
  <div class="slagwerk"><button type="button" data-n="trom"><svg viewBox="0 0 100 100"><path d="M14 34v38q36 26 72 0V34z" fill="#E5484D"/><path d="M14 44l18 34 18-28 18 28 18-34" stroke="#FFD028" stroke-width="5" fill="none"/><ellipse cx="50" cy="34" rx="36" ry="14" fill="#FFF6E9" stroke="#C9303A" stroke-width="4"/></svg></button><button type="button" data-n="bel"><svg viewBox="0 0 100 100"><path d="M50 12c20 0 26 18 27 34 1 14 6 18 9 24H14c3-6 8-10 9-24 1-16 7-34 27-34z" fill="#FFC636"/><circle cx="50" cy="80" r="9" fill="#D9A700"/><path d="M36 26q-7 12-6 26" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round" opacity=".7"/></svg></button><button type="button" data-n="klap"><svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="37" fill="#C98952"/><circle cx="50" cy="50" r="24" fill="#FFF6E9"/><g fill="#FFD028" stroke="#D9A700" stroke-width="2.5"><circle cx="50" cy="13" r="8"/><circle cx="82" cy="31" r="8"/><circle cx="82" cy="69" r="8"/><circle cx="50" cy="87" r="8"/><circle cx="18" cy="69" r="8"/><circle cx="18" cy="31" r="8"/></g></svg></button><button type="button" data-n="schud"><svg viewBox="0 0 100 100"><path d="M52 56L30 92" stroke="#8A5636" stroke-width="10" stroke-linecap="round"/><ellipse cx="62" cy="36" rx="24" ry="29" fill="#2FB6A8" transform="rotate(28 62 36)"/><path d="M42 40q20 16 40 4" stroke="#FFD028" stroke-width="6" fill="none"/></svg></button></div>`;
  stage.appendChild(w); const pip=w.querySelector('.pip'), na=w.querySelector('.naspelen'); let band=[], speelt=false, tel=0;
  const raak=(n,el)=>{ hik(el,'raak',350); if(isNaN(n)) SLAG[n](); else klok(TOON[+n]); hik(pip,(tel++)%2?'dansL':'dansR',300); const r=el.getBoundingClientRect(), s=document.createElement('div'); s.className='noot'; s.textContent=pick(['♪','♫','♩']); s.style.left=r.left+r.width/2+'px'; s.style.top=r.top+'px'; s.style.color=isNaN(n)?'#fff':TOONK[+n]; s.style.setProperty('--dx',(Math.random()*80-40)+'px'); document.body.appendChild(s); setTimeout(()=>s.remove(),1100); };
  const tref=e=>{ const el=document.elementFromPoint(e.clientX,e.clientY); return el && el.closest('.muziek [data-n]'); }; const vingers=new Map();
  w.addEventListener('pointerdown',e=>{ const el=e.target.closest('[data-n]'); if(!el||speelt||!alive(g)) return; e.preventDefault(); ensureAC(); stopAudio(); try{ el.releasePointerCapture(e.pointerId); }catch(_){} vingers.set(e.pointerId,el); raak(el.dataset.n,el); schrijf(el); });
  w.addEventListener('pointermove',e=>{ if(!vingers.has(e.pointerId)||speelt) return; const el=tref(e); if(el && el!==vingers.get(e.pointerId) && el.classList.contains('staaf')){ vingers.set(e.pointerId,el); raak(el.dataset.n,el); schrijf(el); } });
  ['pointerup','pointercancel','pointerleave'].forEach(t=>w.addEventListener(t,e=>vingers.delete(e.pointerId)));
  const schrijf=el=>{ const t=performance.now(); if(band.length && t-band[band.length-1].t>6000) band=[]; band.push({n:el.dataset.n,t}); if(band.length>24) band.shift(); na.disabled=band.length<2; if(tel%40===0) addStar(el); };
  na.addEventListener('click',()=>{ if(speelt||band.length<2) return; ensureAC(); speelt=true; na.classList.add('bezig'); const b=band.slice(), t0=b[0].t; let eind=0; b.forEach(x=>{ eind=Math.min(12000,x.t-t0); later(()=>raak(x.n,w.querySelector(`[data-n="${x.n}"]`)),eind+300); }); later(()=>{ speelt=false; na.classList.remove('bezig'); pip.classList.add('cheer'); setTimeout(()=>pip.classList.remove('cheer'),1000); },eind+1000); });
  state.prompt=['mu_do']; later(sayPrompt,250);
}

const GROUPS = [
  ['Algemeen',['hello','naam','thatis','where','retry','praise1','praise2','praise3','great','count','bubble','drag','sort','draw','big','small','memory','fetch','found','turn','sayafter','whosays','biggest','smallest','seeN','howmany','give','thereare','drag2','whois','act_hug','act_couch','act_give','bq_see','bq_do','done']],
  ['Opdracht en afsluiten',['m_intro','m_color','m_shape','m_count','m_animal','m_table','m_chair','m_jump','m_hug','e_moe','e_slaap']],
  ['Verstoppertje',['h_count','h_where','h_not','h_found','h_box','h_table','h_couch','h_bed','h_tree','h_bucket','h_bath','h_closet','h_bush','hp_box','hp_table','hp_couch','hp_bed','hp_tree','hp_bucket','hp_bath','hp_closet','hp_bush']],
  ['Figuur',['fig_snd','givefig','z_eat','z_sleep','z_wash','z_drink','z_hug','z_dress','z_thanks']],
  ['Menu',['t_pip','t_next','t_zorg','t_hide','t_story','t_stick','t_music','v_einde','st_do','st_new','mu_do','t_colors','t_count','t_shapes','t_animals','t_tap','t_draw','t_size','t_memory','t_photos','t_fetch','t_book','t_repeat','t_opp','t_letters']],
  ['Kleuren',COLORS.map(c=>c.key)],
  ['Getallen',NUM.nl.map((_,i)=>'n'+(i+1))],
  ['Vormen',SHAPES.map(s=>s.key)],
  ['Dieren',ANIMALS.flatMap(a=>[a.key,a.key+'_snd'])],
  ['Tegenstellingen (vanaf 3 jaar)',["o_happy", "o_sad", "o_many", "o_few", "o_fast", "o_slow", "o_full", "o_empty", "o_long", "o_short"]],
  ['Letters (vanaf 5 jaar)',[...LETTERS_NL,...LETTERS_RU].map(x=>x.key)],
  ['Oude letters',["l_a", "l_b", "l_m", "l_o", "l_p", "l_s", "l_t", "l_i"]],
  ['Dagzinnen voor door het huis',["day_01", "day_02", "day_03", "day_04", "day_05", "day_06", "day_07", "day_08", "day_09", "day_10", "day_11", "day_12", "day_13", "day_14", "day_15"]]
];
GROUPS[0][1].push('home_wat','v_kies'); GROUPS.splice(1,0,['Met haar naam',Object.keys(NAAMZIN).map(k=>k+'_n')]);
VERHALEN.forEach(v=>GROUPS.push(['Verhaaltje: '+v.nl,verhaalKeys(v)]));
const ALL_KEYS = GROUPS.flatMap(g=>g[1]);
const GROUP_LEVEL={'Tegenstellingen (vanaf 3 jaar)':3,'Letters (vanaf 5 jaar)':5,'Oude letters':99};
const groupLevel = naam=>GROUP_LEVEL[naam]||2;
const levelKeys = ()=>GROUPS.filter(g=>groupLevel(g[0])<=S.level).flatMap(g=>g[1]);
const GROUP_OF = {}; GROUPS.forEach(([n,ks])=>ks.forEach(k=>GROUP_OF[k]=n));

/* =========================================================
   SVG-tekeningen
   ========================================================= */
let uid = 0;
const ICON = {
  home:`<svg viewBox="0 0 48 48"><path d="M8 22 24 8l16 14v18a2 2 0 0 1-2 2H29V30h-10v12H10a2 2 0 0 1-2-2z" fill="#FF8F3C"/><path d="M4 23 24 6l20 17" stroke="#DB6B18" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"/><rect x="19" y="30" width="10" height="12" rx="2" fill="#7A4A2A"/></svg>`,
  say:`<svg viewBox="0 0 48 48"><path d="M8 18h8l11-9v30l-11-9H8z" fill="#3FA7FF"/><path d="M33 16c3 2 4 5 4 8s-1 6-4 8M37 10c5 4 7 9 7 14s-2 10-7 14" stroke="#1D7FD6" stroke-width="4" stroke-linecap="round" fill="none"/></svg>`,
  gear:`<svg viewBox="0 0 48 48"><path d="M24 4l4 5 6-2 1 6 6 2-2 6 5 4-5 4 2 6-6 2-1 6-6-2-4 5-4-5-6 2-1-6-6-2 2-6-5-4 5-4-2-6 6-2 1-6 6 2z" fill="#9AA3B5"/><circle cx="24" cy="24" r="7" fill="#fff"/></svg>`,
  trash:`<svg viewBox="0 0 48 48"><path d="M12 14h24l-2 28H14z" fill="#9AA3B5"/><rect x="9" y="9" width="30" height="5" rx="2" fill="#6B7487"/><rect x="19" y="5" width="10" height="5" rx="2" fill="#6B7487"/></svg>`,
  colors:`<svg viewBox="0 0 100 100"><g><path d="M30 64c0 0-2 10 6 26" stroke="#fff" stroke-width="2.5" fill="none"/><ellipse cx="30" cy="40" rx="17" ry="21" fill="#FFD028"/><ellipse cx="25" cy="32" rx="4" ry="7" fill="#fff" opacity=".6"/></g><g><path d="M70 64c0 0 2 10-6 26" stroke="#fff" stroke-width="2.5" fill="none"/><ellipse cx="70" cy="40" rx="17" ry="21" fill="#2F8CFF"/><ellipse cx="65" cy="32" rx="4" ry="7" fill="#fff" opacity=".6"/></g><g><path d="M50 56v34" stroke="#fff" stroke-width="2.5"/><ellipse cx="50" cy="32" rx="18" ry="22" fill="#fff"/><ellipse cx="50" cy="32" rx="14" ry="18" fill="#3CC66B"/><ellipse cx="45" cy="25" rx="4" ry="6" fill="#fff" opacity=".6"/></g></svg>`,
  count:`<svg viewBox="0 0 100 100"><rect x="6" y="52" width="28" height="28" rx="6" fill="#FF4B55"/><rect x="36" y="38" width="28" height="42" rx="6" fill="#2F8CFF"/><rect x="66" y="24" width="28" height="56" rx="6" fill="#3CC66B"/><text x="20" y="73" font-size="20" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">1</text><text x="50" y="66" font-size="20" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">2</text><text x="80" y="58" font-size="20" font-weight="900" text-anchor="middle" fill="#fff" font-family="sans-serif">3</text></svg>`,
  shapes:`<svg viewBox="0 0 100 100"><circle cx="30" cy="34" r="20" fill="#FFD028"/><rect x="54" y="16" width="36" height="36" rx="5" fill="#FF4B55"/><polygon points="50,52 76,92 24,92" fill="#fff"/></svg>`,
  tap:`<svg viewBox="0 0 100 100"><circle cx="34" cy="36" r="22" fill="#FF7EB6"/><circle cx="27" cy="28" r="6" fill="#fff" opacity=".8"/><circle cx="72" cy="30" r="14" fill="#FFD028"/><circle cx="68" cy="25" r="4" fill="#fff" opacity=".8"/><circle cx="66" cy="70" r="20" fill="#3CC66B"/><circle cx="60" cy="63" r="5" fill="#fff" opacity=".8"/><circle cx="28" cy="76" r="10" fill="#2F8CFF"/></svg>`,
  draw:`<svg viewBox="0 0 100 100"><path d="M10 78c14-24 26 6 40-14s20-6 30-24" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><g transform="rotate(40 70 40)"><rect x="62" y="6" width="16" height="56" rx="3" fill="#FFD028"/><rect x="62" y="6" width="16" height="10" rx="3" fill="#FF7EB6"/><polygon points="62,62 78,62 70,78" fill="#F5D7A8"/><polygon points="67,72 73,72 70,78" fill="#33334A"/></g></svg>`,
  players:`<svg viewBox="0 0 48 48"><circle cx="17" cy="16" r="7" fill="#FF8F3C"/><path d="M5 40c0-8 5-13 12-13s12 5 12 13z" fill="#FF8F3C"/><circle cx="33" cy="18" r="6" fill="#3FA7FF"/><path d="M23 40c1-7 5-11 10-11s10 4 10 11z" fill="#3FA7FF"/></svg>`,
  memory:`<svg viewBox="0 0 100 100"><g transform="rotate(-8 27 44)"><rect x="8" y="18" width="38" height="52" rx="8" fill="#fff"/><circle cx="27" cy="44" r="11" fill="#FFD028"/></g><g transform="rotate(8 73 52)"><rect x="54" y="26" width="38" height="52" rx="8" fill="#7E46DB" stroke="#fff" stroke-width="4"/><text x="73" y="62" font-size="28" font-weight="900" fill="#fff" text-anchor="middle" font-family="sans-serif">?</text></g></svg>`,
  size:`<svg viewBox="0 0 100 100"><circle cx="38" cy="56" r="30" fill="#fff"/><circle cx="38" cy="56" r="24" fill="#FF4B55"/><circle cx="80" cy="74" r="12" fill="#fff"/><circle cx="80" cy="74" r="8" fill="#FF4B55"/></svg>`,
  repeat:`<svg viewBox="0 0 100 100"><rect x="38" y="10" width="24" height="42" rx="12" fill="#fff"/><path d="M28 46a22 22 0 0 0 44 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M50 68v14M36 82h28" stroke="#fff" stroke-width="7" stroke-linecap="round"/></svg>`,
  opp:`<svg viewBox="0 0 100 100"><circle cx="30" cy="50" r="26" fill="#fff"/><circle cx="74" cy="50" r="12" fill="#fff"/></svg>`,
  letters:`<svg viewBox="0 0 100 100"><text x="34" y="68" font-size="62" font-weight="900" fill="#fff" text-anchor="middle" font-family="sans-serif">A</text><text x="72" y="72" font-size="40" font-weight="900" fill="#fff" opacity=".75" text-anchor="middle" font-family="sans-serif">b</text></svg>`,
  fetch:`<svg viewBox="0 0 100 100"><circle cx="50" cy="44" r="26" fill="#fff"/><circle cx="50" cy="44" r="20" fill="#FF8A2A"/><path d="M26 74c8 10 40 10 48 0" stroke="#fff" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M50 86v8M36 84l-4 7M64 84l4 7" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`,
  book:`<svg viewBox="0 0 100 100"><path d="M50 26C40 18 22 18 12 22v54c10-4 28-4 38 4z" fill="#fff"/><path d="M50 26c10-8 28-8 38-4v54c-10-4-28-4-38 4z" fill="#FFE3B3"/><path d="M50 26v54" stroke="#DB6B18" stroke-width="4"/></svg>`,
  box:`<svg viewBox="0 0 100 100"><path d="M10 40 50 26l40 14v40L50 94 10 80z" fill="#E59A4C"/><path d="M10 40l40 14 40-14M50 54v40" stroke="#B8732F" stroke-width="3" fill="none"/><path d="M10 40 2 28l40-14 8 12z" fill="#F2B36B"/><path d="M90 40l8-12-40-14-8 12z" fill="#F2B36B"/></svg>`,
  story:`<svg viewBox="0 0 100 100"><path d="M50 36C40 28 22 28 10 32v50c12-4 30-4 40 4z" fill="#fff"/><path d="M50 36c10-8 28-8 40-4v50c-12-4-30-4-40 4z" fill="#FFF0D0"/><path d="M50 36v50" stroke="#DB6B18" stroke-width="3"/><path d="M58 4a18 18 0 1 0 14 24A15 15 0 0 1 58 4z" fill="#FFE48A"/><circle cx="24" cy="16" r="3.5" fill="#fff"/><circle cx="84" cy="10" r="3.5" fill="#fff"/><path d="M18 46h22M18 56h22M18 66h16" stroke="#F3C98A" stroke-width="4" stroke-linecap="round"/><circle cx="70" cy="58" r="11" fill="#FFC636"/><circle cx="66" cy="56" r="1.8" fill="#2B2B40"/><circle cx="74" cy="56" r="1.8" fill="#2B2B40"/><path d="M67 60h6l-3 4z" fill="#FF8A2A"/></svg>`,
  huis:`<svg viewBox="0 0 100 100"><path d="M14 46h72v46H14z" fill="#FFF0D6"/><path d="M50 8L4 50h92z" fill="#E5574A"/><rect x="42" y="62" width="20" height="30" rx="3" fill="#A56B3F"/><rect x="21" y="58" width="15" height="15" rx="3" fill="#8FD0FA"/><rect x="68" y="58" width="13" height="15" rx="3" fill="#8FD0FA"/><circle cx="50" cy="36" r="9" fill="#FFE48A"/><circle cx="47" cy="35" r="1.7" fill="#2B2B40"/><circle cx="53" cy="35" r="1.7" fill="#2B2B40"/></svg>`,
  plak:`<svg viewBox="0 0 100 100"><rect x="12" y="12" width="76" height="76" rx="12" fill="#fff"/><path d="M12 62q20-16 38 0t38-4v18q0 12-12 12H24q-12 0-12-12z" fill="#7EDB8F"/><circle cx="34" cy="34" r="10" fill="#FFC636"/><path d="M66 44c-9-7-13-12-9-18 3-4 7-2 9 1 2-3 6-5 9-1 4 6 0 11-9 18z" fill="#FF4B55"/><path d="M70 88q2-18 18-18z" fill="#DDE6F2"/></svg>`,
  muziek:`<svg viewBox="0 0 100 100"><path d="M36 74V22l46-10v52" stroke="#fff" stroke-width="8" fill="none" stroke-linejoin="round"/><path d="M36 38l46-10" stroke="#fff" stroke-width="8"/><ellipse cx="26" cy="76" rx="14" ry="11" fill="#FFD028"/><ellipse cx="72" cy="66" rx="14" ry="11" fill="#FFD028"/></svg>`,
  star:`<svg viewBox="0 0 100 100"><polygon points="${starPts(50,54,46,20)}" fill="#FFD028" stroke="#E0A800" stroke-width="4" stroke-linejoin="round"/><circle cx="40" cy="50" r="4" fill="#2B2B40"/><circle cx="60" cy="50" r="4" fill="#2B2B40"/><path d="M42 62q8 7 16 0" stroke="#2B2B40" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>`
};
function starPts(cx,cy,R,r){ const p=[]; for(let i=0;i<10;i++){ const rad=i%2?r:R, a=-Math.PI/2+i*Math.PI/5; p.push((cx+rad*Math.cos(a)).toFixed(1)+','+(cy+rad*Math.sin(a)).toFixed(1)); } return p.join(' '); }
function shapeSVG(key,fill,stroke,outline){
  const st = outline ? `fill="none" stroke="rgba(43,43,64,.35)" stroke-width="5" stroke-dasharray="9 7" stroke-linejoin="round"` : `fill="${fill}" stroke="${stroke}" stroke-width="4" stroke-linejoin="round"`;
  const face = outline ? '' : `<circle cx="40" cy="50" r="3.6" fill="#2B2B40"/><circle cx="60" cy="50" r="3.6" fill="#2B2B40"/><path d="M43 60q7 6 14 0" stroke="#2B2B40" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  const s = {
    s_circle:`<circle cx="50" cy="50" r="42" ${st}/>`,
    s_square:`<rect x="9" y="9" width="82" height="82" rx="8" ${st}/>`,
    s_triangle:`<polygon points="50,7 94,90 6,90" ${st}/>`,
    s_star:`<polygon points="${starPts(50,54,47,21)}" ${st}/>`,
    s_heart:`<path d="M50 90 C 20 66, 3 46, 17 24 C 29 8, 46 14, 50 29 C 54 14, 71 8, 83 24 C 97 46, 80 66, 50 90 Z" ${st}/>`
  }[key];
  const fy = key==='s_triangle' ? 'translate(0,12)' : key==='s_heart' ? 'translate(0,-2)' : '';
  return `<svg viewBox="0 0 100 100">${s}<g transform="${fy}">${face}</g></svg>`;
}
function balloonSVG(c){
  const id='bg'+(++uid);
  return `<svg viewBox="0 0 100 130" class="balloon"><defs><radialGradient id="${id}" cx=".35" cy=".3" r=".75"><stop offset="0" stop-color="#fff" stop-opacity=".55"/><stop offset=".35" stop-color="${c.hex}"/><stop offset="1" stop-color="${c.d}"/></radialGradient></defs>
  <path d="M50 92 C 46 104, 56 112, 50 128" stroke="#8A8FA0" stroke-width="2.2" fill="none"/>
  <ellipse cx="50" cy="48" rx="38" ry="44" fill="url(#${id})"/>
  <polygon points="44,93 56,93 50,86" fill="${c.d}"/>
  <ellipse cx="36" cy="30" rx="7" ry="12" fill="#fff" opacity=".55" transform="rotate(-20 36 30)"/></svg>`;
}
/* =========================================================
   Hulpjes en opslag
   ========================================================= */
const $ = s=>document.querySelector(s);
const $$ = s=>Array.from(document.querySelectorAll(s));
const pick = a=>a[Math.floor(Math.random()*a.length)];
const shuffle = a=>{ a=a.slice(); for(let i=a.length-1;i>0;i--){ const j=Math.floor(Math.random()*(i+1)); [a[i],a[j]]=[a[j],a[i]]; } return a; };
const clamp = (v,a,b)=>Math.max(a,Math.min(b,v));
const today = ()=>{ const d=new Date(), p=n=>String(n).padStart(2,'0'); return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate()); };   // lokale datum, niet UTC
const store = {
  get(k,d){ try{ const v=localStorage.getItem('pip.'+k); return v===null?d:JSON.parse(v); }catch(e){ return d; } },
  set(k,v){ try{ localStorage.setItem('pip.'+k,JSON.stringify(v)); }catch(e){} }
};
const DEFAULTS = {figOn:true, lang:'nl', child:LOKAAL.child||'', names:{nl:'Papa',ru:'Мама'}, countMax:5, maxChoices:3, sessionMin:10, voice:{nl:'',ru:''}, rate:0.85, report:true, level:2, childRu:LOKAAL.childRu||''};
const S = Object.assign({}, DEFAULTS, store.get('settings',{}));
S.names = Object.assign({}, DEFAULTS.names, S.names||{});
S.voice = Object.assign({}, DEFAULTS.voice, S.voice||{});
const saveS = ()=>store.set('settings',S);
let STATS = store.get('stats',{});      // key -> {ok, miss, last}
let USAGE = store.get('usage',{});      // datum -> seconden
let STARS = store.get('stars',0);
const state = {gid:0, timers:[], prompt:[], intro:null, sessionStart:0, sessionStars:0, done:false, game:null, greeted:false, sessionPracticed:{}, warned:{}};
let PHOTOS=[], FIGS=[]; const PHOTO_URL=new Map();

function txt(k,lang){ if(k.startsWith('verhaal_')) return ''; if(k.startsWith('photo_')){ const p=PHOTOS.find(x=>'photo_'+x.id===k); return p ? (p[lang]||p.nl||p.ru||'') : ''; } const e=P[k]; if(!e) return ''; return (e[lang]||'').replace(S.child?'{name}':/,? \{name\}/, (lang==='ru'&&S.childRu)||S.child||'').replace('{name}',''); }
/* Eenmalige overstap naar voortgang per taal: oude losse sleutels naar beide talen kopieren */
if(!store.get('statsV2',false)){
  const oud=Object.entries(STATS).filter(([k])=>!k.includes('|'));
  oud.forEach(([k,v])=>{ ['nl','ru'].forEach(l=>{ if(!STATS[l+'|'+k]) STATS[l+'|'+k]={ok:v.ok|0,miss:v.miss|0,last:v.last|0,box:0,due:0}; }); delete STATS[k]; });
  store.set('stats',STATS); store.set('statsV2',true);
}
const LEITNER=[10*60e3, 864e5, 2*864e5, 4*864e5, 9*864e5, 18*864e5];
const sk = (key,lang)=>(lang||S.lang)+'|'+key;
const getStat = (key,lang)=>STATS[sk(key,lang)]||null;
function stat(key,ok){ const id=sk(key); const s=STATS[id]||(STATS[id]={ok:0,miss:0,last:0,box:0,due:0});
  ok?s.ok++:s.miss++; s.box = ok ? Math.min((s.box|0)+1,5) : Math.max((s.box|0)-1,0);
  s.due = Date.now()+LEITNER[s.box]; s.last=Date.now(); store.set('stats',STATS);
  if(state.sessionStart){ const q=state.sessionPracticed[key]||(state.sessionPracticed[key]={ok:0,miss:0}); ok?q.ok++:q.miss++; } }

/* ---------- IndexedDB voor opnames ---------- */
const clips = new Map();
let dbP=null;
function db(){ if(!dbP){ dbP=new Promise((res,rej)=>{ const t=setTimeout(()=>rej(new Error('opslag reageert niet')),10000); const r=indexedDB.open('pip-stemmen',6); r.onupgradeneeded=()=>{ const d=r.result; ['ai','basis'].forEach(n=>{ if(!d.objectStoreNames.contains(n)) d.createObjectStore(n); }); if(!d.objectStoreNames.contains('art')) d.createObjectStore('art',{keyPath:'id'}); if(!d.objectStoreNames.contains('clips')) d.createObjectStore('clips'); if(!d.objectStoreNames.contains('photos')) d.createObjectStore('photos',{keyPath:'id'}); if(!d.objectStoreNames.contains('kid')) d.createObjectStore('kid',{keyPath:'id'}); }; r.onsuccess=()=>{ clearTimeout(t); const d=r.result; d.onversionchange=()=>{ d.close(); dbP=null; }; d.onclose=()=>{ dbP=null; }; res(d); }; r.onerror=()=>{ clearTimeout(t); rej(r.error); }; }); dbP.catch(()=>{ dbP=null; }); } return dbP; }
function tx(mode,fn,name='clips'){ return db().then(d=>new Promise((res,rej)=>{ const t=d.transaction(name,mode); fn(t.objectStore(name)); t.oncomplete=()=>res(); t.onerror=()=>rej(t.error); t.onabort=()=>rej(t.error); })); }
/* AI-stem: gemaakt uit de eigen stem van een ouder. Eigen opnames gaan altijd voor. */
const AI=new Map(); const aiAan=()=>S.aiStem!==false;
/* Ingebouwde stem: door de computer gemaakt, zit bij de app en heeft geen stem van een echt persoon nodig */
const BASIS=new Map(); const basisAan=()=>S.basisStem!==false;
async function laadLaag(M,opslag){ try{ await tx('readonly',st=>{ const q=st.openCursor(); q.onsuccess=()=>{ const c=q.result; if(c){ M.set(c.key,c.value); c.continue(); } }; },opslag); }catch(e){ console.warn(opslag,e); } }
const loadAi=()=>Promise.all([laadLaag(AI,'ai'),laadLaag(BASIS,'basis')]);
async function syncLaag(bestand,soort,M,opslag,merkNaam,opMaat){
  try{
    const kop=await fetch(bestand,{method:'HEAD',cache:'no-store'}); if(!kop.ok) return;
    const merk=(opMaat?'':kop.headers.get('etag')||kop.headers.get('last-modified')||'')+'|'+(kop.headers.get('content-length')||''); if(merk!=='|' && merk===store.get(merkNaam,'') && M.size) return;
    const r=await fetch(bestand,{cache:'no-store'}); if(!r.ok) return; const j=await r.json(); if(!j||j.app!=='pip-leerapp'||j.kind!==soort||!j.clips) return;
    const nieuw=[]; for(const [k,v] of Object.entries(j.clips)) if(validClipKey(k) && typeof v==='string') try{ nieuw.push([k,dataURLToBlob(v)]); }catch(e){}
    if(!nieuw.length) return; const hou=[...M].filter(([k])=>/(:naam|_n)$/.test(k)&&!nieuw.some(n=>n[0]===k));
    await tx('readwrite',st=>{ st.clear(); [...hou,...nieuw].forEach(([k,b])=>st.put(b,k)); },opslag); M.clear(); [...hou,...nieuw].forEach(([k,b])=>M.set(k,b)); store.set(merkNaam,merk); askPersist();
  }catch(e){ console.warn(soort,e); }
}
const syncAi=()=>syncLaag('ai-stem.json','ai',AI,'ai','aiMerk'), syncBasis=()=>syncLaag('stem-basis.json','basis',BASIS,'basis','basisMerk',true);
/* Volgorde: eigen opname, AI-stem van een ouder, ingebouwde stem, en pas daarna de stem van het apparaat */
/* Staat de stem van papa of mama uit, dan gaat de ingebouwde stem voor. In de Ouderhoek hoor je altijd je eigen opname. */
const ouderAan=lang=>!(S.stemUit&&S.stemUit[lang])||!$('#parent').hidden;
const clipVan=id=>{ const eigen=clips.get(id)||(aiAan()?AI.get(id):null); return ouderAan(id.slice(0,2)) ? eigen||(basisAan()?BASIS.get(id):null) : BASIS.get(id)||eigen; };
async function loadClips(){ try{ await tx('readonly',st=>{ const q=st.openCursor(); q.onsuccess=()=>{ const c=q.result; if(c){ clips.set(c.key,c.value); c.continue(); } }; }); }catch(e){ console.warn('opslag',e); } }
function stempel(naam,id){ const t=store.get(naam,{}); t[id]=Date.now(); store.set(naam,t); if(naam==='recTime') opsPlan(3000); }
async function putClip(id,blob,local){ await tx('readwrite',st=>st.put(blob,id)); clips.set(id,blob); if(local) stempel('recTime',id); }
/* Gewist blijft gewist: het tijdstempel houdt een oudere kopie uit stemmen.json tegen */
async function delClip(id){ if(clips.has(id)) stempel('recTime',id); clips.delete(id); try{ await tx('readwrite',st=>st.delete(id)); }catch(e){} }
async function loadPhotos(){ try{ const arr=[]; await tx('readonly',st=>{ const q=st.openCursor(); q.onsuccess=()=>{ const c=q.result; if(c){ arr.push(c.value); c.continue(); } }; },'photos'); arr.sort((a,b)=>(a.created||0)-(b.created||0)); PHOTOS=arr.filter(x=>x.groep!=='figuur'); FIGS=arr.filter(x=>x.groep==='figuur'); rebuildLinks(); }catch(e){ console.warn('fotos',e); } }
async function putPhoto(p,uitBestand){ if(!uitBestand) stempel('phTime',p.id); const rec={id:p.id,nl:p.nl||'',ru:p.ru||'',link:p.link||'',groep:p.groep||'',created:p.created||Date.now(),blob:p.blob}; const L = rec.groep==='figuur' ? FIGS : PHOTOS; const i=L.findIndex(x=>x.id===rec.id); if(i>=0){ L[i]=rec; const u=PHOTO_URL.get(rec.id); if(u){ URL.revokeObjectURL(u); PHOTO_URL.delete(rec.id); } } else L.push(rec); await tx('readwrite',st=>st.put(rec),'photos'); rebuildLinks(); }
async function delPhoto(id){ stempel('phTime',id); const ou=PHOTO_URL.get(id); if(ou){ URL.revokeObjectURL(ou); PHOTO_URL.delete(id); } PHOTOS=PHOTOS.filter(x=>x.id!==id); FIGS=FIGS.filter(x=>x.id!==id); rebuildLinks(); try{ await tx('readwrite',st=>st.delete(id),'photos'); }catch(e){} await delClip('nl:photo_'+id); await delClip('ru:photo_'+id); }
const LINK=new Map();
function rebuildLinks(){ LINK.clear(); PHOTOS.forEach(p=>{ if(p.link) LINK.set(p.link,p); }); }
function imgOrNull(key){ const p=LINK.get(key); return p?`<img class="ph" alt="" src="${photoURL(p)}">`:null; }
function photoURL(p){ let u=PHOTO_URL.get(p.id); if(!u){ u=URL.createObjectURL(p.blob); PHOTO_URL.set(p.id,u); } return u; }
const isPhotoKey = k=>/^(photo|verhaal)_[a-z0-9]{4,24}$/.test(k);
const validClipKey = k=>{ const m=/^(nl|ru):([A-Za-z0-9_]+)$/.exec(k); return !!m && (Object.prototype.hasOwnProperty.call(P,m[2]) || isPhotoKey(m[2])); };
const KID=new Map();
async function loadKid(){ try{ await tx('readonly',st=>{ const q=st.openCursor(); q.onsuccess=()=>{ const c=q.result; if(c){ KID.set(c.value.id,c.value); c.continue(); } }; },'kid'); }catch(e){} }
async function putKid(id,blob,label){ const rec={id,blob,label,at:Date.now()}; KID.set(id,rec); try{ await tx('readwrite',st=>st.put(rec),'kid'); }catch(e){}
  if(KID.size>300){ const oud=[...KID.values()].sort((a,b)=>a.at-b.at)[0]; KID.delete(oud.id); try{ await tx('readwrite',st=>st.delete(oud.id),'kid'); }catch(e){} } }
async function saveArt(blob){ const rec={id:'t'+Date.now(),blob,at:Date.now()}; try{ await tx('readwrite',st=>st.put(rec),'art'); }catch(e){} return rec; }
async function loadArt(){ const arr=[]; try{ await tx('readonly',st=>{ const q=st.openCursor(); q.onsuccess=()=>{ const c=q.result; if(c){ arr.push(c.value); c.continue(); } }; },'art'); }catch(e){} return arr.sort((a,b)=>b.at-a.at); }
async function delArt(id){ try{ await tx('readwrite',st=>st.delete(id),'art'); }catch(e){} }
async function askPersist(){ try{ if(navigator.storage && navigator.storage.persist) return await navigator.storage.persist(); }catch(e){} return false; }

/* =========================================================
   Geluid
   ========================================================= */
let ac=null;
function ensureAC(){ try{ if(!ac) ac=new (window.AudioContext||window.webkitAudioContext)(); if(ac.state==='suspended') ac.resume(); }catch(e){} return ac; }
function tone(f,start,dur,type='sine',vol=.16,toF){
  if(!ac) return; const t=ac.currentTime+start, o=ac.createOscillator(), g=ac.createGain();
  o.type=type; o.frequency.setValueAtTime(f,t); if(toF) o.frequency.exponentialRampToValueAtTime(toF,t+dur);
  g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(vol,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+dur);
  o.connect(g).connect(ac.destination); o.start(t); o.stop(t+dur+.05);
}
const SFX = {
  chime(){ tone(784,0,.22,'triangle'); tone(988,.1,.22,'triangle'); tone(1319,.2,.45,'triangle',.13); },
  pop(){ tone(900,0,.12,'sine',.25,160); },
  blip(n){ tone(330*Math.pow(2,(n%12)/12),0,.14,'triangle',.13); },
  boing(){ tone(220,0,.25,'sine',.14,440); },
  tada(){ [523,659,784,1047].forEach((f,i)=>tone(f,i*.09,.35,'triangle',.12)); },
  plak(){ tone(520,0,.09,'triangle',.2,980); tone(980,.07,.1,'sine',.1); },
  swish(){ tone(1200,0,.25,'sine',.06,300); }
};

let token=0, curAudio=null;
function stopAudio(){ token++; pipPraat(false); try{ if(speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel(); }catch(e){} if(curAudio){ try{ curAudio.pause(); }catch(e){} curAudio=null; } }
/* Kiest de zin met haar naam als die er is. Een eigen opname zonder naam gaat voor een computerzin met naam. */
function metN(k,lang,altijd){
  const z=NAAMZIN[k]; if(!z || S.naamHoe==='nooit') return k; const id=lang+':'+k+'_n'; if(!clipVan(id) || (ouderAan(lang) && clips.has(lang+':'+k) && !clips.has(id) && !(aiAan()&&AI.has(id)))) return k;
  if(state.eerst){ state.eerst=false; altijd=true; } return altijd || Math.random()<z[0]*(S.naamHoe==='soms'?.4:1) ? k+'_n' : k; }
async function say(keys,lang,roep){ stopAudio(); const t=token; lang=lang||S.lang; keys=keys.map((k,i)=>metN(k,lang,roep&&i===0)); if(roep && !keys[0].endsWith('_n') && S.naamHoe!=='nooit' && clipVan(lang+':naam')) keys=['naam',...keys];
  for(const k of keys){ if(t!==token) return; await playKey(k,lang); } if(t===token) pipPraat(false); }
async function metNaam(b,lang){ const t=token; await playBlob(b); const n=clipVan(lang+':naam'); if(n && t===token) await playBlob(n); }
function playKey(k,lang){ const id=lang+':'+k, b=clipVan(id); if(b && b===BASIS.get(id) && k!=='naam' && !k.endsWith('_n') && P[k] && P[k].nl.includes('{name}')){ if(clipVan(lang+':naam')) return metNaam(b,lang); const v=S.child&&pickVoice(lang); if(v&&v.localService) return speak(txt(k,lang),lang,'naam'); } if(b && b===clips.get(id) && NAAMZIN[k] && k!=='where' && !P[k].nl.includes('{name}') && clips.has(lang+':naam') && S.naamHoe!=='nooit' && Math.random()<NAAMZIN[k][0]) return metNaam(b,lang); return b ? playBlob(b) : speak(txt(k,lang),lang,isPhotoKey(k)?'foto':(P[k]&&P[k].nl.includes('{name}'))?'naam':''); }
function playBlob(blob){
  return new Promise(res=>{
    const url=URL.createObjectURL(blob), a=new Audio(url); curAudio=a; let done=false;
    const fin=()=>{ if(done) return; done=true; URL.revokeObjectURL(url); res(); };
    let t=setTimeout(fin,15000); a.onloadedmetadata=()=>{ if(Number.isFinite(a.duration)){ clearTimeout(t); t=setTimeout(fin,a.duration*1000+1500); } };
    a.onplaying=()=>{ if(!done) pipPraat(true); }; a.onended=fin; a.onerror=fin; a.onpause=fin; a.play().catch(fin);
  });
}
let voices=[]; let lastSpeech=null;
function loadVoices(){ try{ voices=speechSynthesis.getVoices()||[]; }catch(e){} fillVoiceSelects(); }
if('speechSynthesis' in window){ loadVoices(); try{ speechSynthesis.addEventListener('voiceschanged',loadVoices); }catch(e){ speechSynthesis.onvoiceschanged=loadVoices; } }
const vlang = v=>(v.lang||'').replace('_','-').toLowerCase();
function voicesFor(lang){
  const tag=LANGS[lang].tts.toLowerCase(), base=tag.slice(0,2);
  const score=v=>{ let s=0; const n=v.name.toLowerCase(); if(vlang(v)===tag) s+=2; if(/natural|neural|premium|enhanced|siri/.test(n)) s+=4; if(/google/.test(n)) s+=2; if(v.localService) s+=20; return s; };   // stem op het apparaat gaat altijd voor
  return voices.filter(v=>vlang(v).startsWith(base)).sort((a,b)=>score(b)-score(a));
}
function pickVoice(lang){ const list=voicesFor(lang); return list.find(v=>v.voiceURI===S.voice[lang]) || list[0]; }
function voicesReady(){
  if(voices.length || !('speechSynthesis' in window)) return Promise.resolve();
  return new Promise(res=>{ const t=setTimeout(res,1500); const h=()=>{ clearTimeout(t); loadVoices(); res(); }; try{ speechSynthesis.addEventListener('voiceschanged',h,{once:true}); }catch(e){ res(); } });
}
const hasVoice = lang=>voicesFor(lang).length>0;
$('#toast').addEventListener('click',()=>{ $('#toast').hidden=true; });
function toast(msg,ms=10000){ const t=$('#toast'); t.textContent=msg; t.hidden=false; clearTimeout(toast._t); toast._t=setTimeout(()=>{ t.hidden=true; },ms); }
function noVoiceWarn(lang){
  if(state.warned[lang]) return; state.warned[lang]=true;
  const naam = lang==='ru' ? 'Russische' : 'Nederlandse';
  toast(`Voor ouders: dit apparaat heeft geen ${naam} computerstem, dus Pip zegt nog niets. Oplossing: neem de stemmen op via ⚙️ > Stemmen, of zet stemmen.json in Home Assistant. Windows: Instellingen > Tijd en taal > Spraak > Stemmen toevoegen.`);
}
async function speak(text,lang,prive){
  if(!text || !('speechSynthesis' in window)) return;
  const mijn=token;
  if(!voices.length){ await voicesReady(); if(mijn!==token) return; }
  const v=pickVoice(lang);
  /* Een online stem stuurt de tekst naar Google of Microsoft. Namen gaan daar niet heen, tenzij je die stem zelf kiest. */
  if(prive && v && !v.localService && S.voice[lang]!==v.voiceURI){
    if(prive==='naam') [S.child,S.childRu].filter(Boolean).forEach(n=>{ text=text.split(', '+n).join('').split(' '+n).join('').split(n).join(''); });
    else { if(!state.warned['on'+lang]){ state.warned['on'+lang]=true; toast('Voor ouders: de naam bij deze foto wordt niet voorgelezen, omdat dit apparaat alleen een online stem heeft. Neem de naam zelf op bij Foto\'s.'); } return; }
  }
  if(!v && voices.length){ noVoiceWarn(lang); return; }   // er zijn stemmen, maar niet in deze taal
  return new Promise(res=>{
    const u=new SpeechSynthesisUtterance(text); u.lang=LANGS[lang].tts;
    if(v) u.voice=v; u.rate=S.rate; u.pitch=1.1;
    let done=false; const fin=()=>{ if(done) return; done=true; res(); };
    lastSpeech={text,lang,voice:v?v.name:'(geen, alleen taal)',started:false,error:''};
    u.onstart=()=>{ lastSpeech.started=true; if(!done) pipPraat(true); };
    u.onend=fin; u.onerror=ev=>{ lastSpeech.error=(ev&&ev.error)||'fout'; fin(); }; setTimeout(fin,1800+text.length*140);
    speak.laatste=u; speechSynthesis.speak(u);
  });
}

/* =========================================================
   Effecten en mascotte
   ========================================================= */
function pipIn(slot){ const el=$(slot); if(el && !el.firstChild) el.innerHTML=pipSVG(); return el && el.querySelector('.pip'); }
function pipDo(slot,mood){ const p=pipIn(slot); if(!p) return; p.classList.remove('cheer','think','wave'); void p.getBoundingClientRect(); p.classList.add(mood); setTimeout(()=>p.classList.remove(mood), mood==='wave'?2400:1000); }
const SPARK_COLS=['#FF4B55','#FFD028','#3CC66B','#2F8CFF','#A45CFF','#FF8A2A','#FF7EB6'];
const rustig=()=>S.rust!==false;
function burst(el,n=22){ if(rustig()) n=Math.ceil(n*.4);
  const r=el.getBoundingClientRect(), cx=r.left+r.width/2, cy=r.top+r.height/2;
  for(let i=0;i<n;i++){
    const p=document.createElement('div'); p.className='spark';
    p.style.left=cx+'px'; p.style.top=cy+'px'; p.style.background=SPARK_COLS[i%SPARK_COLS.length];
    const a=Math.random()*Math.PI*2, d=90+Math.random()*150;
    p.style.setProperty('--dx',Math.cos(a)*d+'px'); p.style.setProperty('--dy',Math.sin(a)*d+'px');
    document.body.appendChild(p); setTimeout(()=>p.remove(),950);
  }
}
function confettiRain(n=70){ if(rustig()) n=Math.ceil(n*.3);
  for(let i=0;i<n;i++){
    const c=document.createElement('div'); c.className='confetti';
    c.style.left=Math.random()*100+'vw'; c.style.background=SPARK_COLS[i%SPARK_COLS.length];
    c.style.animationDuration=(1.6+Math.random()*1.6)+'s'; c.style.animationDelay=(Math.random()*.6)+'s';
    document.body.appendChild(c); setTimeout(()=>c.remove(),4000);
  }
}
function addStar(fromEl){
  STARS++; state.sessionStars++; store.set('stars',STARS);
  const pill=$('#stars'), target=pill.getBoundingClientRect(), r=fromEl.getBoundingClientRect();
  const s=document.createElement('div'); s.className='fly-star'; s.textContent='★';
  s.style.left=(r.left+r.width/2-20)+'px'; s.style.top=(r.top+r.height/2-24)+'px';
  document.body.appendChild(s);
  requestAnimationFrame(()=>requestAnimationFrame(()=>{ s.style.left=(target.left+8)+'px'; s.style.top=(target.top+6)+'px'; s.style.transform='scale(.8)'; }));
  setTimeout(()=>{ s.remove(); $('#star-count').textContent=STARS; pill.classList.remove('bump'); void pill.offsetWidth; pill.classList.add('bump'); },720);
}
/* ---------- Beloningsfiguur: eigen plaatje van de ouders, komt af en toe juichen ---------- */
const figAan = ()=> FIGS.length>0 && S.figOn!==false;
function figImg(cls){ const f=pick(FIGS); return `<img class="${cls||''}" alt="" src="${photoURL(f)}">`; }
let figTeller=0;
function figKans(){ if(!figAan()) return false; figTeller++; return figTeller%3===0 || Math.random()<.12; }
function figPop(){
  if(!figAan()) return;
  const d=document.createElement('div'); d.className='fig-pop'; d.innerHTML=figImg();
  d.style.left=(Math.random()<.5?4:62)+'vw'; document.body.appendChild(d);
  setTimeout(()=>d.remove(),2300);
}
function celebrate(){
  return new Promise(res=>{
    const o=$('#celebrate'); o.hidden=false; pipIn('#pip-cele'); const fs=$('#fig-cele'); fs.innerHTML = figAan()? figImg('fig-dans') : ''; confettiRain(); SFX.tada();
    setTimeout(()=>pipDo('#pip-cele','cheer'),50);
    Promise.all([say(figAan()?['great','fig_snd']:['great']),new Promise(r=>setTimeout(r,1800))]).then(()=>setTimeout(()=>{ o.hidden=true; res(); },300));
  });
}

/* =========================================================
   Schermen
   ========================================================= */
const stage=$('#stage');
function show(id){
  $$('.screen').forEach(s=>s.classList.toggle('active',s.id===id));
  $('#btn-home').hidden = !(id==='s-game');
  $('#btn-players').hidden = id!=='s-home';
  $('#btn-say').hidden = id!=='s-game' || ['draw','stick','music'].includes(state.game);
  $('#stars').hidden = !(id==='s-home'||id==='s-game');
  $('#btn-gear').hidden = id==='s-game';
  document.body.classList.toggle('klein',S.level<=2); document.body.classList.toggle('slaapt',id==='s-done');
}
function later(fn,ms){ const g=state.gid; state.timers.push(setTimeout(()=>{ if(g===state.gid) fn(); },ms)); }
const alive = g=>g===state.gid;
function endGame(){ clearTimeout(hulpT); state.gid++; if(state.opname){ state.opname.cancel(); state.opname=null; } if(state.opruimen){ state.opruimen(); state.opruimen=null; } $('#celebrate').hidden=true; state.timers.forEach(clearTimeout); state.timers=[]; stage.innerHTML=''; stage.onpointerdown=null; stopAudio(); state.game=null; }
/* De naam van het spel vervalt als de eerste vraag hetzelfde zegt; anders hoort ze alles dubbel */
const kaal=k=>P[k]?P[k].nl.toLowerCase().replace(/[^a-zà-ÿ ]/g,''):''; 
function introBij(vraag){ const i=state.intro; state.intro=null; return i && !vraag.some(k=>k===i||(kaal(i)&&kaal(k).startsWith(kaal(i)))) ? [i,...vraag] : vraag; }
function sayPrompt(roep){ return say(introBij(state.prompt),null,roep===true); }

const TILES = [
  {game:'pip',    key:'t_pip',    cls:'green',  icon:pipSVG({blij:1})},
  {game:'story',  key:'t_story',  cls:'orange', icon:ICON.story},
  {game:'hide',   key:'t_hide',   cls:'purple', icon:ICON.huis},
  {game:'zorg',   key:'t_zorg',   cls:'blue', fig:true},
  {game:'colors', key:'t_colors', cls:'red',    icon:ICON.colors},
  {game:'count',  key:'t_count',  cls:'yellow', icon:ICON.count},
  {game:'shapes', key:'t_shapes', cls:'blue',   icon:ICON.shapes},
  {game:'animals',key:'t_animals',cls:'green',  icon:dierSVG('a_cow')},
  {game:'tap',    key:'t_tap',    cls:'purple', icon:ICON.tap},
  {game:'draw',   key:'t_draw',   cls:'orange', icon:ICON.draw},
  {game:'stick',  key:'t_stick',  cls:'yellow', icon:ICON.plak},
  {game:'music',  key:'t_music',  cls:'red',    icon:ICON.muziek},
  {game:'size',   key:'t_size',   cls:'blue',   icon:ICON.size},
  {game:'memory', key:'t_memory', cls:'purple', icon:ICON.memory},
  {game:'photos', key:'t_photos', cls:'green',  emo:'📷', needPhotos:2},
  {game:'fetch',  key:'t_fetch',  cls:'orange', icon:ICON.fetch, needPhotos:1},
  {game:'book',   key:'t_book',   cls:'red',    icon:ICON.book,  needPhotos:1},
  {game:'opp',    key:'t_opp',    cls:'yellow', icon:ICON.opp,     minLevel:3},
  {game:'repeat', key:'t_repeat', cls:'blue',   icon:ICON.repeat,  minLevel:3},
  {game:'letters',key:'t_letters',cls:'purple', icon:ICON.letters, minLevel:5}
];
/* Vier soorten, vier rustige kleuren: leren, lezen, maken en doen */
const SOORT={story:'lees',book:'lees',draw:'maak',stick:'maak',music:'maak',hide:'doe',zorg:'doe',fetch:'doe',tap:'doe'};
const soort=g=>SOORT[g]||'leer';
const kanSpel=t=>(!t.needPhotos || PHOTOS.length>=t.needPhotos) && (!t.minLevel || S.level>=t.minLevel) && (!t.fig || figAan());
/* Elke dag een kleine, vaste keuze: iets om te lezen, iets om te maken, iets om te doen,
   en verder wat ze het meest moet oefenen plus het spel dat ze zelf het vaakst kiest. */
function dagKeuze(){
  const alle=TILES.filter(t=>t.game!=='pip' && kanSpel(t)), max=S.tegels||6; if(max>=alle.length) return alle;
  const bew=store.get('dagkeuze',null), merk=[today(),S.lang,S.level,max].join('|');
  if(bew && bew.merk===merk){ const l=alle.filter(t=>bew.games.includes(t.game)); if(l.length===Math.min(max,alle.length)) return l; }
  const keer=store.get('gespeeld',{}), gister=store.get('dagvorig',[]), uit=[];
  const neem=t=>{ if(t && !uit.includes(t) && uit.length<max) uit.push(t); };
  const vers=l=>{ l=shuffle(l.filter(t=>!uit.includes(t))); return l.find(t=>!gister.includes(t.game))||l[0]; };
  const van=k=>alle.filter(t=>soort(t.game)===k);
  neem(vers(van('lees'))); neem(vers(van('maak')));
  const zwak=van('leer').map(t=>({t,sc:spelScore(t.game)+Math.random()*.6+(gister.includes(t.game)?.5:0)})).sort((a,b)=>a.sc-b.sc).map(o=>o.t);
  neem(zwak[0]); if(max>4) neem(zwak[1]);
  neem(vers(van('doe')));
  neem(alle.filter(t=>!uit.includes(t)&&(keer[t.game]||0)>2).sort((a,b)=>(keer[b.game]||0)-(keer[a.game]||0))[0]);
  while(uit.length<max) neem(vers(alle));
  store.set('dagvorig',bew&&bew.games||[]); store.set('dagkeuze',{merk,games:uit.map(t=>t.game)});
  return alle.filter(t=>uit.includes(t));
}
let golfAan=false;
function golf(el,na){
  if(golfAan) return; const r=el.getBoundingClientRect(); if(!r.width || !el.animate || matchMedia('(prefers-reduced-motion:reduce)').matches){ na(); return; }
  golfAan=true; const x=r.left+r.width/2, y=r.top+r.height/2, d=document.createElement('div'), R=Math.hypot(Math.max(x,innerWidth-x),Math.max(y,innerHeight-y))*2;
  d.className='golf'; d.style.cssText=`left:${x-R/2}px;top:${y-R/2}px;width:${R}px;height:${R}px;background:${getComputedStyle(el).backgroundColor}`; document.body.appendChild(d);
  d.animate([{transform:`scale(${(r.width/R*.7).toFixed(3)})`,opacity:.9},{transform:'scale(1)',opacity:1}],{duration:340,easing:'cubic-bezier(.45,0,.3,1)',fill:'forwards'});
  setTimeout(()=>{ golfAan=false; na(); d.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'}); setTimeout(()=>d.remove(),320); },340);
}
/* Een tik start pas bij het loslaten, zodat een veeg nooit per ongeluk een spel opent */
function tikVeilig(el,fn){ let p=null; el.addEventListener('pointerdown',e=>{ p=[e.clientX,e.clientY]; el.classList.add('druk'); }); const los=()=>{ p=null; el.classList.remove('druk'); };
  el.addEventListener('pointerup',e=>{ const q=p; los(); if(q && Math.hypot(e.clientX-q[0],e.clientY-q[1])<28) fn(); }); ['pointercancel','pointerleave'].forEach(n=>el.addEventListener(n,los)); el.addEventListener('click',e=>{ if(e.detail===0 && e.isTrusted) fn(); }); el.addEventListener('contextmenu',e=>e.preventDefault()); }
function maakBlader(schuif,aantal){
  let w=$('#blader'); if(!w){ const vak=document.createElement('div'); vak.className='schuif-vak'; schuif.parentNode.insertBefore(vak,schuif); w=document.createElement('div'); w.id='blader'; w.innerHTML='<button type="button" class="bl-pijl terug"><svg viewBox="0 0 48 48"><path d="M30 10L16 24l14 14" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></button><div class="bl-stip"></div><button type="button" class="bl-pijl verder"><svg viewBox="0 0 48 48"><path d="M18 10l14 14-14 14" fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"/></svg></button>'; vak.append(schuif,w);
    const ga=d=>{ ensureAC(); const n=+w.dataset.n, i=Math.max(0,Math.min(n-1,(state.blad||0)+d)); if(i!==state.blad) SFX.swish(); state.blad=i; bladStand(schuif); };
    w.querySelector('.terug').addEventListener('pointerdown',e=>{ e.preventDefault(); ga(-1); }); w.querySelector('.verder').addEventListener('pointerdown',e=>{ e.preventDefault(); ga(1); });
    /* Eigen schuif: volgt de vinger of muis, en een korte veeg is al genoeg voor een kleine hand */
    let s=null; const baan=()=>schuif.firstChild;
    schuif.addEventListener('pointerdown',e=>{ if(+w.dataset.n>1 && !s) s={id:e.pointerId,x:e.clientX,y:e.clientY,aan:false,dx:0}; });
    schuif.addEventListener('pointermove',e=>{ if(!s||e.pointerId!==s.id) return; s.dx=e.clientX-s.x; if(!s.aan){ if(Math.abs(s.dx)<16||Math.abs(s.dx)<Math.abs(e.clientY-s.y)) return; s.aan=true; try{ schuif.setPointerCapture(e.pointerId); }catch(x){} baan().style.transition='none'; }
      const i=state.blad||0, rand=(s.dx>0&&i===0)||(s.dx<0&&i>=+w.dataset.n-1); baan().style.transform=`translateX(calc(${-100*i}% + ${(s.dx*(rand?.25:1)).toFixed(0)}px))`; });
    const los=e=>{ if(!s||e.pointerId!==s.id) return; const q=s; s=null; if(!q.aan) return; baan().style.transition=''; if(e.type==='pointerup'&&Math.abs(q.dx)>45) ga(q.dx<0?1:-1); else bladStand(schuif); };
    ['pointerup','pointercancel'].forEach(t=>schuif.addEventListener(t,los)); schuif.addEventListener('dragstart',e=>e.preventDefault());
  }
  state.blad=Math.min(state.blad||0,aantal-1); w.dataset.n=aantal; w.hidden=aantal<2; w.querySelector('.bl-stip').innerHTML=Array.from({length:aantal},(_,i)=>i?'<i></i>':'<b>★</b>').join(''); w.querySelector('.terug').setAttribute('aria-label','Vorige spellen'); w.querySelector('.verder').setAttribute('aria-label','Meer spellen'); bladStand(schuif);
}
function bladStand(schuif){ const w=$('#blader'), n=+w.dataset.n, i=state.blad||0; schuif.firstChild.style.transform=`translateX(${-100*i}%)`; [...schuif.firstChild.children].forEach((x,j)=>{ x.inert=j!==i; });
  [...w.querySelector('.bl-stip').children].forEach((x,j)=>x.classList.toggle('aan',j===i)); w.querySelector('.terug').classList.toggle('weg',i===0); w.querySelector('.verder').classList.toggle('weg',i>=n-1); }
function goHome(){
  if(state.ritueel){ slaapScherm(); return; }
  if(state.reloadNaSpel){ location.reload(); return; }
  state.terug=!!state.game; state.eerst=false; endGame(); state.playlist=null;
  if(state.tijdOp){ eindeRitueel(); return; }
  /* Blad 1 is de keuze van vandaag, daarna volgen alle andere spellen. Vegen of de grote pijlen. */
  const schuif=$('#tiles'), dag=dagKeuze(), max=S.tegels||6, rest=TILES.filter(t=>t.game!=='pip' && kanSpel(t) && !dag.includes(t)), bladen=[dag]; for(let i=0;i<rest.length;i+=max) bladen.push(rest.slice(i,i+max));
  const n=dag.length; schuif.className='schuif'; schuif.innerHTML='<div class="baan"></div>'; const baan=schuif.firstChild;
  bladen.forEach(lijst=>{ const blad=document.createElement('div'), tiles=document.createElement('div'); blad.className='spelblad'; tiles.className='tiles'; blad.appendChild(tiles); baan.appendChild(blad);
  lijst.forEach(t=>{
    const b=document.createElement('button'), naam=txt(t.key,S.lang); b.className='tile '+soort(t.game); b.dataset.game=t.game;
    b.innerHTML='<span class="plaat">'+(t.fig?figImg('tile-fig'):t.icon||`<span class="emo">${t.emo}</span>`)+'</span><span class="lb"></span>';
    b.querySelector('.lb').textContent=naam; b.querySelector('.lb').style.setProperty('--f',Math.min(.13,1.25/Math.max(...naam.split(' ').map(w=>w.length))).toFixed(3));
    b.setAttribute('aria-label',naam);
    tikVeilig(b,()=>{ ensureAC(); SFX.plak(); golf(b,()=>startGame(t.game,t.key)); });
    tiles.appendChild(b);
  });
  tiles.dataset.n=n<=4?4:n<=6?6:'veel';
  tiles.style.setProperty('--tw', n<=4?'min(33vmin,290px)':n<=6?'min(29vmin,250px)':n<=9?'min(21vmin,172px)':n<=12?'min(18vmin,150px)':'min(16vmin,134px)'); });
  maakBlader(schuif,bladen.length);
  let k=$('#pipkies'); if(!k){ k=document.createElement('button'); k.id='pipkies'; k.type='button'; k.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M15 9l24 15-24 15z" fill="#fff" stroke="#fff" stroke-width="4" stroke-linejoin="round"/></svg><span></span>'; k.addEventListener('pointerdown',e=>{ e.preventDefault(); ensureAC(); SFX.plak(); golf(k,()=>startGame('pip','t_pip')); }); const h=$('#pip-home'), w=document.createElement('div'); w.className='pip-hoek'; h.parentNode.insertBefore(w,h); w.append(h,k); }
  k.lastChild.textContent=txt('t_pip',S.lang); k.setAttribute('aria-label',txt('t_pip',S.lang));
  pipIn('#pip-home'); show('s-home');
  if(!state.greeted){ state.greeted=true; pipDo('#pip-home','wave'); say(['hello','home_wat']); } else if(state.terug){ state.terug=false; say(['home_wat']); }
}
function startGame(name,introKey){
  if(state.done) return;
  endGame(); state.eerst=true; state.game=name; state.intro=introKey; show('s-game'); if(name!=='pip'){ const k=store.get('gespeeld',{}); k[name]=(k[name]||0)+1; store.set('gespeeld',k); } meetStage(); pipIn('#pip-game');
  $('#pip-game').hidden = ['draw','tap','memory','book','repeat','zorg','hide','story','stick','music'].includes(name);
  GAMES[name]();
}

/* =========================================================
   Spelmotor: kies het juiste antwoord
   ========================================================= */
const ADAPT = store.get('adapt',{});
if(!store.get('adaptV2',false)){
  Object.keys(ADAPT).filter(k=>!k.includes('|')).forEach(k=>{ ADAPT['nl|'+k]=ADAPT[k]; delete ADAPT[k]; });
  store.set('adapt',ADAPT); store.set('adaptV2',true);
}
/* Moeilijkheid per taal: groeit ze in het Nederlands, dan blijft het Russisch op eigen tempo */
function adapt(id,min){ const k=S.lang+'|'+id; return ADAPT[k] || (ADAPT[k]={n:min,streak:0}); }
/* Kiest wat nu aan de beurt is: nieuw werk eerst, daarna wat het langst over tijd is.
   Zo komt een woord dat ze kent pas dagen later terug in plaats van elke ronde. */
function weightedPick(pool,last){
  const cand = pool.length>2 ? pool.filter(x=>x!==last) : pool;
  const nu=Date.now();
  const nieuw=cand.filter(x=>!getStat(x.key));
  if(nieuw.length && Math.random()<.6) return pick(nieuw);
  const scored=cand.map(x=>{ const st=getStat(x.key); return {x, over: st ? nu-(st.due||0) : 1e12, box: st?(st.box|0):-1}; });
  const due=scored.filter(o=>o.over>=0).sort((a,b)=>b.over-a.over);
  if(due.length) return pick(due.slice(0,Math.min(4,due.length))).x;
  scored.sort((a,b)=>a.box-b.box || b.over-a.over);
  return pick(scored.slice(0,Math.min(3,scored.length))).x;
}
/* Blijft ze stil, dan herhaalt Pip de vraag. Helpt dat niet, dan licht het goede antwoord zacht op. */
let hulpT=0, hulpN=0;
function hulp(doel){ clearTimeout(hulpT); const g=state.gid; hulpT=setTimeout(()=>{ if(!alive(g)||!doel||!doel.isConnected||document.hidden||!$('#parent').hidden) return; hulpN++; if(hulpN>=2) doel.classList.add('hint'); sayPrompt(true); pipDo('#pip-game','wave'); if(hulpN<2) hulp(doel); },hulpN?9000:10000); }
function choiceRound(cfg,next){
  const g=state.gid, a=adapt(cfg.id,cfg.min);
  stage.innerHTML='';
  const n=clamp(a.n, cfg.min, Math.min(cfg.max, S.maxChoices, cfg.pool.length));
  const target=weightedPick(cfg.targetPool||cfg.pool,a.last); a.last=target;
  const items=shuffle([target,...shuffle(cfg.pool.filter(x=>x!==target)).slice(0,n-1)]);
  const ctx=cfg.ctx?cfg.ctx():{};
  if(cfg.scene) stage.appendChild(cfg.scene(target,ctx));
  const wrap=document.createElement('div'); wrap.className='options'; wrap.dataset.n=items.length;
  let misses=0, locked=false, targetEl=null; hulpN=0;
  items.forEach(it=>{
    const el=document.createElement('button'); el.className='opt'; cfg.render(it,el,ctx);
    if(it===target) targetEl=el;
    el.addEventListener('pointerdown',e=>{
      e.preventDefault(); if(locked||!alive(g)) return; ensureAC();
      if(it===target){
        locked=true; clearTimeout(hulpT); stat(target.key,misses===0);
        el.classList.remove('hint'); el.classList.add('right'); SFX.chime(); burst(el); addStar(el); pipDo('#pip-game','cheer');
        if(misses===0){ a.streak++; if(a.streak>=3 && a.n<cfg.max){ a.n++; a.streak=0; } }
        store.set('adapt',ADAPT);
        wrap.querySelectorAll('.opt').forEach(o=>{ if(o!==el) o.classList.add('fade'); });
        if(cfg.onRight) cfg.onRight(el,ctx);
        const fig = !cfg.noFig && figKans(); if(fig) figPop();
        say([...cfg.reward(target), ...(fig?['fig_snd']:[]), pick(PRAISE)]).then(()=>later(next,350));
      }else{
        misses++; a.streak=0;
        el.classList.remove('wobble'); void el.offsetWidth; el.classList.add('wobble'); SFX.boing(); pipDo('#pip-game','think');
        if(misses===2 && a.n>cfg.min){ a.n--; store.set('adapt',ADAPT); }
        if(misses>=2 && targetEl) targetEl.classList.add('hint');
        const naam=cfg.noem&&cfg.reward(it)[0]; el.classList.add('fout'); setTimeout(()=>el.classList.remove('fout'),2600); hulp(targetEl); say(naam?['thatis',naam,...state.prompt]:['retry',...state.prompt]);
      }
    });
    wrap.appendChild(el);
  });
  stage.appendChild(wrap);
  state.prompt=cfg.prompt ? cfg.prompt(target) : ['where',target.key];
  later(sayPrompt,250); hulp(targetEl);
}
function loop(roundFns){
  const g=state.gid; let i=0, wins=0;
  const next=()=>{
    if(!alive(g)) return;
    if(state.tijdOp){ eindeRitueel(); return; }
    if(state.playlist && i>=PIP_RONDES){ volgendInLijst(); return; }
    if(i>0){ wins++; if(wins%5===0){ celebrate().then(()=>{ if(alive(g)) roundFns(i++)(next); }); return; } }
    roundFns(i++)(next);
  };
  roundFns(i++)(next);
}

/* ---------- Kleuren ---------- */
const BASIS_KLEUREN=['c_red','c_blue','c_yellow','c_green'];
const colorPool = ()=> S.level<=2 ? COLOR_GAME.filter(c=>BASIS_KLEUREN.includes(c.key)) : COLOR_GAME;
/* Dezelfde vorm in verschillende kleuren: zo is kleur het enige verschil */
const KLEUR_DING={
  ballon:c=>balloonSVG(c),
  auto:c=>`<svg viewBox="0 0 100 100"><path d="M10 62 L18 44 Q22 36 32 36 L64 36 Q74 36 80 46 L90 62 Z" fill="${c.hex}" stroke="${c.d}" stroke-width="3"/><rect x="6" y="58" width="88" height="18" rx="8" fill="${c.hex}" stroke="${c.d}" stroke-width="3"/><path d="M28 46h16v12H24z M50 46h14l8 12H50z" fill="#E8F4FF"/><circle cx="28" cy="78" r="9" fill="#33334A"/><circle cx="72" cy="78" r="9" fill="#33334A"/><circle cx="28" cy="78" r="3.5" fill="#ccc"/><circle cx="72" cy="78" r="3.5" fill="#ccc"/></svg>`,
  bal:c=>`<svg viewBox="0 0 100 100"><circle cx="50" cy="52" r="38" fill="${c.hex}" stroke="${c.d}" stroke-width="3"/><path d="M14 52h72M50 14c-16 14-16 62 0 76M50 14c16 14 16 62 0 76" stroke="#fff" stroke-width="4" fill="none" opacity=".7"/></svg>`,
  beker:c=>`<svg viewBox="0 0 100 100"><path d="M22 24h48l-6 62H28z" fill="${c.hex}" stroke="${c.d}" stroke-width="3" stroke-linejoin="round"/><path d="M70 36c16 0 16 26 0 26" stroke="${c.d}" stroke-width="7" fill="none"/><rect x="18" y="18" width="56" height="9" rx="4" fill="${c.d}"/></svg>`,
  vis:c=>`<svg viewBox="0 0 100 100"><path d="M14 50c14-22 44-26 62 0-18 26-48 22-62 0z" fill="${c.hex}" stroke="${c.d}" stroke-width="3"/><path d="M74 50l18-16v32z" fill="${c.hex}" stroke="${c.d}" stroke-width="3" stroke-linejoin="round"/><circle cx="32" cy="46" r="4.5" fill="#33334A"/></svg>`
};
const CFG_COLORS={id:'colors',noem:true,min:2,max:6,
  ctx:()=>({ding:pick(Object.keys(KLEUR_DING))}),
  render:(c,el,ctx)=>{ const im=imgOrNull(c.key); if(im){ el.innerHTML=im; } else { el.classList.add('plain'); el.innerHTML=KLEUR_DING[ctx.ding](c); } el.setAttribute('aria-label',P[c.key].nl); },
  onRight:el=>{ setTimeout(()=>el.classList.add('fly'),250); },
  reward:c=>[c.key]};
/* ---------- Vormen ---------- */
const CFG_SHAPES={id:'shapes',noem:true,pool:SHAPES,min:2,max:5,
  ctx:()=>{ const c=pick(COLORS.filter(c=>c.key!=='c_black')); return c; },
  render:(s,el,c)=>{ el.innerHTML=imgOrNull(s.key)||shapeSVG(s.key,c.hex,c.d); },
  reward:s=>[s.key]};
const VORM_DING={s_circle:['⚽','🍪','🕐','🍩'],s_square:['🎁','🧇','🖼️','🔲'],s_triangle:['🍕','⛺','🔺','🧀'],s_star:['⭐','🌟','✴️'],s_heart:['❤️','💝','💗']};
const CFG_SHAPE_OBJ={id:'shapes',noem:true,pool:SHAPES,min:2,max:5,
  render:(x,el)=>{ el.innerHTML=imgOrNull(x.key)||`<span class="emo">${pick(VORM_DING[x.key])}</span>`; },
  reward:x=>[x.key]};
/* ---------- Dieren ---------- */
const CFG_ANIMALS={id:'animals',noem:true,pool:ANIMALS,min:2,max:6,
  render:(a,el)=>{ el.innerHTML=imgOrNull(a.key)||dierSVG(a.key); },
  reward:a=>[a.key,a.key+'_snd']};
const CFG_ANIMAL_SND={id:'animals',noem:true,min:2,max:4,pool:ANIMALS.map(a=>({key:'snd_'+a.key,a})),
  render:(it,el)=>{ el.innerHTML=imgOrNull(it.a.key)||dierSVG(it.a.key); },
  prompt:t=>[t.a.key+'_snd','whosays'],
  reward:t=>[t.a.key]};

/* ---------- Groot en klein ---------- */
const SIZE_OBJ=['⚽','🏠','🍄','🐘','🎈','🐻'];
const CFG_SIZE3={id:'size3',min:3,max:3,
  pool:[{key:'biggest',sz:'min(27vmin,210px)'},{key:'mid',sz:'min(17vmin,130px)'},{key:'smallest',sz:'min(9vmin,66px)'}],
  ctx:()=>({e:pick(SIZE_OBJ)}),
  render:(it,el,ctx)=>{ el.classList.add('plain'); el.innerHTML=`<span class="emo" style="font-size:${it.sz}">${ctx.e}</span>`; },
  prompt:t=>[t.key], reward:()=>[]};
CFG_SIZE3.targetPool=[CFG_SIZE3.pool[0],CFG_SIZE3.pool[2]];
const CFG_SIZE={id:'size',pool:[{key:'big'},{key:'small'}],min:2,max:2,
  ctx:()=>({e:pick(SIZE_OBJ)}),
  render:(it,el,ctx)=>{ el.classList.add('plain'); const sz = it.key==='big' ? 'min(27vmin,210px)' : 'min(10vmin,76px)'; el.innerHTML=`<span class="emo" style="font-size:${sz}">${ctx.e}</span>`; },
  prompt:t=>[t.key], reward:()=>[]};
/* ---------- Eigen foto's ---------- */
const CFG_PHOTOS={id:'photos',noem:true,min:2,max:4,
  render:(it,el)=>{ el.innerHTML=`<img class="ph" alt="" src="${photoURL(it.p)}">`; },
  reward:it=>[it.key]};
/* ---------- Verzorgen: het figuur heeft iets nodig, zij kiest wat helpt ---------- */
const ZORG=[
  {key:'z_eat',  teken:'🍴', item:'🍎', lvl:2},
  {key:'z_sleep',teken:'💤', item:'🛏️', lvl:2},
  {key:'z_drink',teken:'💧', item:'🥛', lvl:2},
  {key:'z_hug',  teken:'😢', item:'❤️', lvl:2},
  {key:'z_wash', teken:'🟤', item:'🧽', lvl:3},
  {key:'z_dress',teken:'❄️', item:'🧥', lvl:3}
];
const CFG_ZORG={id:'zorg',min:2,max:4,noFig:true,
  scene:(t)=>{ const d=document.createElement('div'); d.className='zorg-scene'+(t.key==='z_wash'?' vies':'')+(t.key==='z_dress'?' koud':'');
    d.innerHTML=figImg('zorg-fig')+`<span class="zorg-wolk">${t.teken}</span>`; return d; },
  render:(it,el)=>{ el.innerHTML=`<span class="emo">${it.item}</span>`; el.setAttribute('aria-label',it.key); },
  prompt:t=>[t.key],
  onRight:el=>{ const sc=stage.querySelector('.zorg-scene'); if(!sc) return; const a=el.getBoundingClientRect(), b=sc.querySelector('.zorg-fig').getBoundingClientRect();
    el.style.transition='transform .6s ease-in'; el.style.zIndex=5; el.style.transform=`translate(${b.left+b.width/2-a.left-a.width/2}px,${b.top+b.height/2-a.top-a.height/2}px) scale(.4)`;
    setTimeout(()=>{ sc.classList.remove('vies','koud'); sc.classList.add('blij'); sc.querySelector('.zorg-wolk').textContent='😊'; },600); },
  reward:()=>['z_thanks','fig_snd']};
/* ---------- Tegenstellingen ---------- */
const CFG_OPP={id:'opp',noem:true,pool:[],min:2,max:2,
  render:(it,el)=>{ el.innerHTML=imgOrNull(it.key)||(it.svg?it.svg:`<span class="emo opp-emo${[...it.e].length>2?' meer':''}">${it.e}</span>`); },
  reward:it=>[it.key]};
function oppRound(next){
  const paar=pick(OPPOSITES);
  choiceRound(Object.assign({},CFG_OPP,{pool:paar}),next);
}

/* ---------- Letters ---------- */
const CFG_LETTERS={id:'letters',min:2,max:4,
  render:(it,el)=>{ el.innerHTML=`<span class="letter">${it.g}</span>`; },
  reward:it=>[it.key]};

/* ---------- Zeg jij het ---------- */
function repeatPool(){
  const uit=[...ANIMALS.map(a=>({say:a.key,emo:a.e})), ...COLOR_GAME.map(c=>({say:c.key,kleur:c})), ...SHAPES.map(x=>({say:x.key,vorm:x}))];
  PHOTOS.forEach(ph=>uit.push({say:'photo_'+ph.id,foto:ph}));
  return uit.map(o=>Object.assign(o,{key:'sp|'+o.say}));
}
function repeatRound(next){
  const g=state.gid; stage.innerHTML='';
  const pool=repeatPool(); if(!pool.length){ goHome(); return; }
  const it=weightedPick(pool,state.lastRepeat); state.lastRepeat=it;
  const wrap=document.createElement('div'); wrap.className='rep-wrap';
  const kaart=document.createElement('div'); kaart.className='rep-card';
  if(it.foto) kaart.innerHTML=`<img class="ph" alt="" src="${photoURL(it.foto)}">`;
  else if(it.emo) kaart.innerHTML=imgOrNull(it.say)||dierSVG(it.say);
  else if(it.kleur) kaart.innerHTML=imgOrNull(it.say)||balloonSVG(it.kleur);
  else kaart.innerHTML=imgOrNull(it.say)||shapeSVG(it.vorm.key,'#FF8A2A','#D2620E');
  const woord=document.createElement('div'); woord.className='rep-word'; woord.textContent=txt(it.say,S.lang);
  const mic=document.createElement('button'); mic.className='rep-mic'; mic.type='button'; mic.innerHTML='<span></span>';
  const oordeel=document.createElement('div'); oordeel.className='rep-judge'; oordeel.hidden=true;
  oordeel.innerHTML='<button class="jb good" type="button">👍 Goed</button><button class="jb near" type="button">🤏 Bijna</button><button class="jb no" type="button">👎 Nog niet</button><button class="jb skip" type="button">↻ Nog eens</button>';
  wrap.append(kaart,woord,mic,oordeel); stage.appendChild(wrap);
  const hint=document.createElement('div'); hint.className='luister'; hint.textContent='👂 Pip luistert...'; hint.hidden=true; wrap.insertBefore(hint,oordeel);
  let bezig=null, laatste=null;
  async function luister(auto){
    if(bezig){ bezig.stop(); return; }
    if(auto) {} else stopAudio();
    mic.classList.add('on'); hint.hidden=false; hint.textContent='👂 Pip luistert...';
    const mijn=new Recorder(); bezig=mijn; state.opname=mijn;
    let blob=null;
    try{ blob=await mijn.start(null,4500); }
    catch(err){ mic.classList.remove('on'); hint.hidden=false;
      if(!alive(g)) return; hint.textContent='Pip kan nu niet luisteren. Laat haar het zeggen en kies hieronder.'; laatste=null; oordeel.hidden=false; if(!auto) toast(micError(err)); return; }
    finally{ if(bezig===mijn) bezig=null; if(state.opname===mijn) state.opname=null; }
    mic.classList.remove('on'); hint.hidden=true; if(!alive(g)) return;
    const r=blob?await analyzeWav(blob):null;
    if(!r){ hint.hidden=false; hint.textContent='Ik hoorde niets. Tik op de rode knop, of kies hieronder.'; laatste=null; oordeel.hidden=false; return; }
    laatste=r.blob; await playBlob(r.blob); if(!alive(g)) return;
    oordeel.hidden=false;
  }
  mic.addEventListener('click',()=>luister(false));
  state.prompt=[it.say,'sayafter'];
  later(async()=>{ await sayPrompt(); if(alive(g) && !bezig && oordeel.hidden) luister(true); },250);
  oordeel.addEventListener('click',async e=>{
    const b=e.target.closest('.jb'); if(!b||!alive(g)||oordeel.hidden) return;
    oordeel.hidden=true; hint.hidden=true; if(bezig) bezig.cancel();
    if(b.classList.contains('skip')){ say([it.say,'sayafter']).then(()=>{ if(alive(g)&&!bezig) luister(true); }); return; }
    if(laatste) putKid(S.lang+'|'+it.say+'|'+today().slice(0,7), laatste, txt(it.say,S.lang));
    if(b.classList.contains('good')){ stat(it.key,true); SFX.chime(); burst(mic); addStar(mic); pipDo('#pip-game','cheer'); say([pick(PRAISE)]); }
    else if(b.classList.contains('near')){ stat(it.key,true); const st=STATS[sk(it.key)]; if(st){ st.box=Math.max(0,st.box-1); st.due=Date.now()+LEITNER[st.box]; store.set('stats',STATS); } SFX.blip(4); say([pick(PRAISE)]); }
    else { stat(it.key,false); SFX.blip(1); say([it.say]); }
    later(next,1200);
  });
}

/* ---------- Memory ---------- */
function memoryRound(next){
  const g=state.gid; stage.innerHTML='';
  const a=adapt('memory',2), pairs=clamp(a.n,2,4);
  const metFoto = PHOTOS.length>=2 && Math.random()<.5;
  const picks = metFoto
    ? shuffle(PHOTOS).slice(0,Math.min(pairs,PHOTOS.length)).map(p=>({key:'photo_'+p.id, html:`<img class="ph" alt="" src="${photoURL(p)}">`, snd:false}))
    : shuffle(ANIMALS).slice(0,pairs).map(a=>({key:a.key, html:imgOrNull(a.key)||dierSVG(a.key), snd:true}));
  const paren=picks.length, deck=shuffle([...picks,...picks]);
  const grid=document.createElement('div'); grid.className='mem-grid'; grid.style.setProperty('--cols', paren===2?2:paren===3?3:4);
  let open=null, lock=false, found=0, misses=0;
  deck.forEach(an=>{
    const c=document.createElement('button'); c.className='mcard';
    c.innerHTML=`<span class="back">?</span><span class="front">${an.html}</span>`;
    c.addEventListener('pointerdown',e=>{
      e.preventDefault(); if(lock || !alive(g) || c.classList.contains('open')) return; ensureAC();
      SFX.swish(); c.classList.add('open');
      if(!open){ open={c,an}; say([an.key]); return; }
      const first=open; open=null;
      if(first.an===an){
        found++; first.c.classList.add('done'); c.classList.add('done'); SFX.chime(); burst(c,14);
        if(found===paren){
          lock=true; stat('memory', misses<=paren); addStar(c); pipDo('#pip-game','cheer');
          if(misses<=pairs && a.n<4){ a.n++; store.set('adapt',ADAPT); }
          say([an.key, ...(an.snd?[an.key+'_snd']:[]), pick(PRAISE)]).then(()=>later(next,700));
        }else say([an.key, ...(an.snd?[an.key+'_snd']:[])]);
      }else{
        misses++; lock=true; say([an.key]);
        later(()=>{ first.c.classList.remove('open'); c.classList.remove('open'); lock=false; },1200);
      }
    });
    grid.appendChild(c);
  });
  stage.appendChild(grid); state.prompt=['memory']; later(sayPrompt,250);
}

/* ---------- Foto's: groepjes en wie is dit ---------- */
function fotoRonde(next){
  const groepen={}; PHOTOS.forEach(p=>{ const g=p.groep||'_'; (groepen[g]=groepen[g]||[]).push(p); });
  const bruikbaar=Object.values(groepen).filter(l=>l.length>=2);
  const lijst = bruikbaar.length && Math.random()<.7 ? pick(bruikbaar) : PHOTOS;
  choiceRound(Object.assign({},CFG_PHOTOS,{pool:lijst.map(p=>photoItem(p))}),next);
}
const PHOTO_ITEMS=new Map();
function photoItem(p){ let it=PHOTO_ITEMS.get(p.id); if(!it || it.p!==p){ it={key:'photo_'+p.id,p}; PHOTO_ITEMS.set(p.id,it); } return it; }
function wieRonde(next){
  const g=state.gid; stage.innerHTML='';
  const fam=PHOTOS.filter(p=>p.groep==='familie'); const p=weightedPick((fam.length?fam:PHOTOS).map(photoItem),state.lastWie); state.lastWie=p;
  const box=document.createElement('div'); box.className='fetch-wrap';
  box.innerHTML=`<img class="fetch-img" alt=""><div class="luister" hidden>👂 Pip luistert...</div><div class="rep-judge" hidden><button class="jb good" type="button">👍 Zei het goed</button><button class="jb no" type="button">Nog niet</button></div>`;
  box.querySelector('img').src=photoURL(p.p); stage.appendChild(box);
  const lu=box.querySelector('.luister'), oord=box.querySelector('.rep-judge');
  state.prompt=['whois'];
  later(async()=>{ await sayPrompt(); if(!alive(g)) return; lu.hidden=false;
    later(async()=>{ lu.hidden=true; await say([p.key]); if(alive(g)) oord.hidden=false; },3800); },250);
  oord.addEventListener('click',e=>{ const b=e.target.closest('.jb'); if(!b||!alive(g)) return; oord.hidden=true;
    const goed=b.classList.contains('good'); stat('who_'+p.p.id,goed);
    if(goed){ SFX.chime(); burst(b); addStar(b); pipDo('#pip-game','cheer'); say([pick(PRAISE)]).then(()=>later(next,500)); }
    else { say([p.key]).then(()=>later(next,600)); } });
}

/* ---------- Ga het halen ---------- */
function fetchRound(next){
  const g=state.gid; stage.innerHTML='';
  const p = PHOTOS.length>1 ? weightedPick(PHOTOS.map(photoItem), state.lastFetch) : photoItem(PHOTOS[0]);
  state.lastFetch=p;
  const box=document.createElement('div'); box.className='fetch-wrap';
  box.innerHTML=`<img class="fetch-img" alt=""><button class="fetch-btn" type="button"></button>`;
  box.querySelector('img').src=photoURL(p.p);
  const btn=box.querySelector('.fetch-btn'); btn.innerHTML='<span class="hold-fill"></span><span class="hold-txt">✓ '+txt('found',S.lang)+'</span>';
  const tip=document.createElement('div'); tip.className='note fetch-tip'; tip.textContent='Ouder: houd de knop vast als ze het echt heeft.'; box.appendChild(tip);
  let done=false, t=null;
  const klaar=()=>{ if(done||!alive(g)) return; done=true; btn.classList.remove('holding');
    stat(p.key,true); SFX.chime(); burst(btn); addStar(btn); pipDo('#pip-game','cheer');
    say([p.key, pick(PRAISE)]).then(()=>later(next,700)); };
  btn.addEventListener('pointerdown',e=>{ e.preventDefault(); if(done) return; ensureAC(); try{ btn.setPointerCapture(e.pointerId); }catch(_){} btn.classList.add('holding'); t=setTimeout(klaar,1200); });
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,()=>{ if(!done){ clearTimeout(t); btn.classList.remove('holding'); } }));
  stage.appendChild(box);
  const extra = S.level>=3 ? [pick(['act_hug','act_couch','act_give'])] : [];
  state.prompt=['where',p.key,'fetch',...extra]; later(sayPrompt,250);
}

/* ---------- Voorlezen ---------- */
function bookGame(){
  const g=state.gid; stage.innerHTML='';
  let i=0;
  const volgorde=['familie','knuffels','dieren','eten','spullen',''];
  const BOEK=[...PHOTOS].sort((a,b)=>volgorde.indexOf(a.groep||'')-volgorde.indexOf(b.groep||'') || (a.created||0)-(b.created||0));
  const wrap=document.createElement('div'); wrap.className='book-wrap';
  wrap.innerHTML=`<button class="book-nav prev" type="button" aria-label="Vorige">‹</button><div class="book-page"><img alt=""><div class="book-cap"></div></div><button class="book-nav next" type="button" aria-label="Volgende">›</button>`;
  const img=wrap.querySelector('img'), cap=wrap.querySelector('.book-cap');
  function page(d){
    if(!alive(g)) return;
    i=(i+d+BOEK.length)%BOEK.length;
    const p=BOEK[i]; img.src=photoURL(p); cap.textContent=txt('photo_'+p.id,S.lang);
    oor.hidden=true; clearTimeout(oorT);
    wrap.querySelector('.book-page').classList.remove('flip'); void wrap.offsetWidth; wrap.querySelector('.book-page').classList.add('flip');
    SFX.swish();
    const keys = clips.has(S.lang+':verhaal_'+p.id) ? ['verhaal_'+p.id] : ['photo_'+p.id];
    const vraag = p.groep==='familie' ? 'whois' : pick(['bq_see','bq_do']);
    state.prompt=keys; const deze=i;
    say(keys).then(()=>{ if(!alive(g)||deze!==i) return; return say([vraag]); }).then(()=>{ if(!alive(g)||deze!==i) return; oor.hidden=false; oorT=setTimeout(()=>{ oor.hidden=true; },4500); });
  }
  let oorT=null; const oor=document.createElement('div'); oor.className='luister book-oor'; oor.textContent='👂 Pip luistert...'; oor.hidden=true; wrap.querySelector('.book-page').appendChild(oor);
  wrap.querySelector('.next').addEventListener('pointerdown',e=>{ e.preventDefault(); ensureAC(); page(1); });
  wrap.querySelector('.prev').addEventListener('pointerdown',e=>{ e.preventDefault(); ensureAC(); page(-1); });
  wrap.querySelector('.book-page').addEventListener('pointerdown',e=>{ e.preventDefault(); ensureAC(); page(1); });
  stage.appendChild(wrap);
  state.intro='t_book'; page(0);
}

/* ---------- Vormen sorteren (slepen) ---------- */
function sortRound(next){
  const g=state.gid; stage.innerHTML='';
  const r=stage.getBoundingClientRect(), vmin=Math.min(r.width,r.height);
  const k=adapt('shapes',2).n>=3?3:2;
  const keys=shuffle(SHAPES).slice(0,k).map(s=>s.key);
  const size=Math.min(vmin*.27, r.width/(k+1.2), 190);
  const gap=(r.width-size*k)/(k+1);
  const slots=keys.map((key,i)=>{
    const s=document.createElement('div'); s.className='slot'; s.dataset.key=key;
    Object.assign(s.style,{width:size+'px',height:size+'px',left:(gap+i*(size+gap))+'px',top:(r.height*.12)+'px'});
    s.innerHTML=shapeSVG(key,'','',true); stage.appendChild(s); return s;
  });
  let placed=0;
  shuffle(keys).forEach((key,i)=>{
    const c=pick(COLORS.filter(c=>c.key!=='c_black'));
    const d=document.createElement('div'); d.className='drag-item';
    Object.assign(d.style,{width:size*.9+'px',height:size*.9+'px',left:(gap+i*(size+gap)+size*.05)+'px',top:(r.height*.88-size)+'px'});
    d.innerHTML=shapeSVG(key,c.hex,c.d); stage.appendChild(d);
    draggable(d,(el,back)=>{
      const hit=nearest(el,slots,size*.75);
      if(hit && hit.dataset.key===key && !hit.dataset.full){
        hit.dataset.full='1'; el.dataset.locked='1';
        el.style.left=(hit.offsetLeft+size*.05)+'px'; el.style.top=(hit.offsetTop+size*.05)+'px';
        SFX.chime(); burst(hit,14); stat(key,true); placed++;
        if(placed===keys.length){ addStar(hit); pipDo('#pip-game','cheer'); say([key,pick(PRAISE)]).then(()=>later(next,500)); }
        else say([key]);
      }else{ SFX.boing(); back(); }
    });
  });
  state.prompt=['sort']; later(sayPrompt,250);
}
function nearest(el,targets,maxD){
  const a=el.getBoundingClientRect(), ax=a.left+a.width/2, ay=a.top+a.height/2;
  let best=null, bd=Infinity;
  targets.forEach(t=>{ const b=t.getBoundingClientRect(); const d=Math.hypot(ax-(b.left+b.width/2),ay-(b.top+b.height/2)); if(d<bd){ bd=d; best=t; } });
  return bd<=maxD ? best : null;
}
let stageW=0, stageH=0;
function meetStage(){ const r=stage.getBoundingClientRect(); stageW=r.width; stageH=r.height; }
window.addEventListener('resize',()=>{
  const w0=stageW, h0=stageH; meetStage(); if(!w0||!h0||!stageW||!stageH||(w0===stageW&&h0===stageH)) return;
  const f=Math.min(1,Math.min(stageW,stageH)/Math.min(w0,h0));
  [...stage.children].forEach(el=>{ if(!el.style.left||!el.style.width) return;
    const w=parseFloat(el.style.width), h=parseFloat(el.style.height), nieuw=(v,a,b,m)=>clamp((v+m/2)/a*b-m*f/2,0,Math.max(0,b-m*f));
    const l=nieuw(parseFloat(el.style.left),w0,stageW,w), t=nieuw(parseFloat(el.style.top),h0,stageH,h);
    if(el.dataset.ox){ el.dataset.ox=nieuw(+el.dataset.ox,w0,stageW,w); el.dataset.oy=nieuw(+el.dataset.oy,h0,stageH,h); }
    Object.assign(el.style,{left:l+'px',top:t+'px',width:w*f+'px',height:h*f+'px'}); if(el.style.fontSize.endsWith('px')) el.style.fontSize=parseFloat(el.style.fontSize)*f+'px'; });
});
function draggable(el,onDrop){
  let st=null;
  el.addEventListener('pointerdown',e=>{
    if(el.dataset.locked) return; e.preventDefault(); ensureAC();
    try{ el.setPointerCapture(e.pointerId); }catch(_){}
    st={px:e.clientX,py:e.clientY,ox:el.offsetLeft,oy:el.offsetTop,id:e.pointerId};
    el.classList.remove('snap'); el.classList.add('dragging');
  });
  el.addEventListener('pointermove',e=>{ if(!st||e.pointerId!==st.id) return; el.style.left=(st.ox+e.clientX-st.px)+'px'; el.style.top=(st.oy+e.clientY-st.py)+'px'; });
  const end=e=>{ if(!st||e.pointerId!==st.id) return; const o=st; st=null; el.classList.remove('dragging'); el.classList.add('snap'); onDrop(el,()=>{ el.style.left=o.ox+'px'; el.style.top=o.oy+'px'; }); };
  el.addEventListener('pointerup',end); el.addEventListener('pointercancel',end);
}

/* ---------- Tellen ---------- */
/* ---------- Tellen: drie trappen ----------
   Herkennen zonder tellen (1 tot 3 of 4) -> meetellen -> hoeveel? (zij zegt het, jij beoordeelt) -> geef me N.
   Volgorde volgt het onderzoek: eerst kleine aantallen in een oogopslag, eerst van groepje naar getal, dan andersom. */
const CFG_SEE={id:'see',min:2,max:3,
  ctx:()=>({e:pick(COUNT_EMOJI)}),
  render:(it,el,ctx)=>{ el.innerHTML=`<span class="qdots q${it.n}">${Array(it.n).fill(`<i>${ctx.e}</i>`).join('')}</span>`; },
  prompt:t=>['seeN','n'+t.n], reward:t=>['n'+t.n]};
const SEE_POOL=[1,2,3,4].map(n=>({key:'q'+n,n}));
function seeRound(next){
  const max = S.level>=3 ? 4 : 3;
  choiceRound(Object.assign({},CFG_SEE,{pool:SEE_POOL.slice(0,max)}),next);
}
function itemsGrid(N,em,klikbaar,onTap){
  const grid=document.createElement('div'); grid.className='count-grid';
  const size = N<=5 ? 'min(16vmin,130px)' : N<=10 ? 'min(11.5vmin,92px)' : 'min(8.5vmin,66px)';
  for(let i=0;i<N;i++){
    const b=document.createElement('button'); b.className='cnt'; b.type='button'; b.textContent=em; b.style.fontSize=size;
    if(klikbaar) b.addEventListener('pointerdown',e=>{ e.preventDefault(); onTap(b); });
    grid.appendChild(b);
  }
  return grid;
}
function pickN(max){ const last=state.lastCount||0; let N; do{ N=1+Math.floor(Math.random()*max); }while(max>1 && N===last); state.lastCount=N; return N; }
function howManyRound(next){
  const g=state.gid; stage.innerHTML='';
  const N=pickN(Math.min(S.countMax,10)), em=pick(COUNT_EMOJI);
  const box=document.createElement('div'); box.className='count-wrap';
  const num=document.createElement('div'); num.className='bignum';
  let c=0;
  const grid=itemsGrid(N,em,true,b=>{ if(!alive(g)||b.classList.contains('on')) return; c++; b.dataset.n=c; b.classList.add('on'); SFX.blip(c); });
  const oordeel=document.createElement('div'); oordeel.className='rep-judge';
  oordeel.innerHTML='<button class="jb good" type="button">👍 Goed gezegd</button><button class="jb no" type="button">Samen tellen</button>';
  box.append(num,grid,oordeel); stage.appendChild(box);
  state.prompt=['howmany']; later(sayPrompt,250);
  let klaar=false;
  oordeel.addEventListener('click',async e=>{
    const b=e.target.closest('.jb'); if(!b||klaar||!alive(g)) return; klaar=true; ensureAC();
    if(b.classList.contains('good')){
      stat('hm'+N,true); num.textContent=N; SFX.chime(); burst(num); addStar(num); pipDo('#pip-game','cheer');
      say(['n'+N,pick(PRAISE)]).then(()=>later(next,700));
    }else{
      stat('hm'+N,false);
      const knoppen=[...grid.children]; knoppen.forEach(k=>{ k.classList.remove('on'); delete k.dataset.n; });
      for(let i=0;i<knoppen.length;i++){
        if(!alive(g)) return;
        knoppen[i].dataset.n=i+1; knoppen[i].classList.add('on'); num.textContent=i+1; SFX.blip(i+1);
        await say(['n'+(i+1)]);
      }
      if(!alive(g)) return;
      await say(['thereare','n'+N]); later(next,900);
    }
  });
}
function giveRound(next){
  const g=state.gid; stage.innerHTML='';
  const fig=figAan();
  const N=pickN(Math.min(S.countMax,6)), em=fig?pick(['🍪','🍓','🍎','🍌']):pick(COUNT_EMOJI), totaal=Math.min(9,N+3);
  const r=stage.getBoundingClientRect();
  const mand=document.createElement('div'); mand.className= fig ? 'mand fig-mand' : 'mand'; mand.innerHTML= fig ? figImg() : '<span>🧺</span>';
  stage.appendChild(mand);
  const ms=Math.min(r.width*.38,300); Object.assign(mand.style,{width:ms+'px',height:ms*.75+'px',left:(r.width-ms)/2+'px',top:(r.height*.5)+'px'});
  const sz=Math.min(r.width/(totaal+1.5),90), items=[];
  for(let i=0;i<totaal;i++){
    const d=document.createElement('div'); d.className='drag-item give-it'; d.textContent=em;
    const x=(r.width-totaal*sz*1.15)/2+i*sz*1.15, y=r.height*.12+(i%2)*sz*.5;
    Object.assign(d.style,{width:sz+'px',height:sz+'px',fontSize:sz*.8+'px',left:x+'px',top:y+'px'});
    d.dataset.ox=x; d.dataset.oy=y; stage.appendChild(d); items.push(d);
    draggable(d,(el,back)=>{
      if(nearest(el,[mand],ms*.7)){ el.dataset.in='1'; SFX.blip(items.filter(x=>x.dataset.in).length); }
      else { delete el.dataset.in; el.style.left=el.dataset.ox+'px'; el.style.top=el.dataset.oy+'px'; }
    });
  }
  const klaar=document.createElement('button'); klaar.className='fetch-btn give-done'; klaar.type='button'; klaar.textContent='✓';
  Object.assign(klaar.style,{position:'absolute',right:'4vmin',bottom:'4vmin'}); stage.appendChild(klaar);
  let pogingen=0, af=false;
  klaar.addEventListener('pointerdown',async e=>{
    e.preventDefault(); if(af||!alive(g)) return; ensureAC();
    const erin=items.filter(x=>x.dataset.in).length;
    if(erin===N){ af=true; items.forEach(x=>{ x.dataset.locked='1'; }); stat('give'+N,pogingen===0); SFX.chime(); burst(mand); addStar(mand); pipDo('#pip-game','cheer'); if(fig){ mand.classList.add('blij'); items.filter(x=>x.dataset.in).forEach(x=>x.classList.add('opgegeten')); } say(['n'+N,...(fig?['fig_snd']:[]),pick(PRAISE)]).then(()=>later(next,700)); }
    else if(!erin){ SFX.boing(); say(state.prompt); }
    else { pogingen++; SFX.boing(); await say(['thereare','n'+erin]); if(alive(g)&&!af) say(['retry',fig?'givefig':'give','n'+N]); }
  });
  state.prompt=[fig?'givefig':'give','n'+N]; later(sayPrompt,250);
}
function countRound(next){
  const g=state.gid; stage.innerHTML='';
  const max=S.countMax; const last=state.lastCount||0; let N;
  do{ N=1+Math.floor(Math.random()*max); }while(max>1 && N===last);
  state.lastCount=N;
  const em=pick(COUNT_EMOJI);
  const box=document.createElement('div'); box.className='count-wrap';
  const num=document.createElement('div'); num.className='bignum';
  const grid=document.createElement('div'); grid.className='count-grid';
  const size = N<=5 ? 'min(16vmin,130px)' : N<=10 ? 'min(11.5vmin,92px)' : 'min(8.5vmin,66px)';
  let c=0, locked=false;
  for(let i=0;i<N;i++){
    const b=document.createElement('button'); b.className='cnt'; b.textContent=em; b.style.fontSize=size;
    b.addEventListener('pointerdown',e=>{
      e.preventDefault(); if(locked||b.classList.contains('on')||!alive(g)) return; ensureAC();
      c++; b.dataset.n=c; b.classList.add('on'); num.textContent=c; num.classList.remove('pop'); void num.offsetWidth; num.classList.add('pop'); SFX.blip(c);
      if(c===N){
        locked=true; stat('count_'+N,true);
        say(['n'+c]).then(()=>{ if(!alive(g)) return; SFX.chime(); burst(num); addStar(num); pipDo('#pip-game','cheer'); return say([pick(PRAISE)]); }).then(()=>later(next,700));
      }else say(['n'+c]);
    });
    grid.appendChild(b);
  }
  box.append(num,grid); stage.appendChild(box);
  state.prompt=['count']; later(sayPrompt,250);
}

/* ---------- Tikken en slepen ---------- */
function tapGame(){
  const g=state.gid; let size=Math.min(innerWidth,innerHeight)*.36, pops=0;
  function bubbles(){
    if(!alive(g)) return; stage.innerHTML=''; state.prompt=['bubble']; sayPrompt(); spawn();
  }
  function spawn(){
    if(!alive(g)) return;
    const s=Math.max(64,size), r=stage.getBoundingClientRect(), c=pick(colorPool());
    const b=document.createElement('button'); b.className='bubble';
    Object.assign(b.style,{width:s+'px',height:s+'px',left:Math.random()*Math.max(0,r.width-s)+'px',top:12+Math.random()*Math.max(0,r.height-s-24)+'px',
      background:`radial-gradient(circle at 35% 30%, #fff 0, ${c.hex} 38%, ${c.d} 100%)`});
    b.addEventListener('pointerdown',e=>{
      e.preventDefault(); if(!alive(g)) return; ensureAC();
      SFX.pop(); burst(b,14); b.remove(); pops++; size*=.9; say([c.key]);
      if(pops%5===0){ addStar(stage); SFX.chime(); say([pick(PRAISE)]).then(()=>later(dragRound,300)); }
      else later(spawn,300);
    },{once:true});
    stage.appendChild(b);
  }
  function dragRound(){
    if(!alive(g)) return; stage.innerHTML='';
    const r=stage.getBoundingClientRect(), vmin=Math.min(r.width,r.height);
    const gs=Math.min(vmin*.36,240), ss=Math.min(vmin*.24,160);
    dragN++; const dier = dragN%2===0 ? pick(ANIMALS) : null;
    const goal=document.createElement('div'); goal.className='goal-box'; goal.innerHTML = dier ? '<span class="huisje">🏡</span>' : ICON.box;
    const star=document.createElement('div'); star.className='drag-item'; star.innerHTML = dier ? (imgOrNull(dier.key)||dierSVG(dier.key)) : ICON.star;
    if(dier) star.style.fontSize=Math.min(vmin*.2,130)+'px';
    let sx,sy,gx,gy;
    if(r.width>=r.height){ sx=r.width*.1; sy=(r.height-ss)/2; gx=r.width*.9-gs; gy=(r.height-gs)/2; }
    else{ sx=(r.width-ss)/2; sy=r.height*.06; gx=(r.width-gs)/2; gy=r.height*.94-gs; }
    Object.assign(goal.style,{width:gs+'px',height:gs+'px',left:gx+'px',top:gy+'px'});
    Object.assign(star.style,{width:ss+'px',height:ss+'px',left:sx+'px',top:sy+'px'});
    stage.append(goal,star);
    draggable(star,(el,back)=>{
      if(nearest(el,[goal],gs*.65)){
        el.dataset.locked='1'; el.style.left=(goal.offsetLeft+(goal.offsetWidth-el.offsetWidth)/2)+'px'; el.style.top=(goal.offsetTop+(goal.offsetHeight-el.offsetHeight)/2)+'px';
        SFX.chime(); burst(goal); addStar(goal); stat('drag',true); say(dier?[dier.key,dier.key+'_snd',pick(PRAISE)]:[pick(PRAISE)]).then(()=>later(bubbles,600));
      }else{ SFX.boing(); back(); }
    });
    state.prompt=[dier?'drag2':'drag']; sayPrompt();
  }
  let dragN=0;
  bubbles();
}

/* ---------- Tekenen ---------- */
function drawGame(){
  const g=state.gid; stage.innerHTML='';
  const wrap=document.createElement('div'); wrap.className='draw-wrap';
  const cv=document.createElement('canvas'); cv.className='draw-canvas';
  const pal=document.createElement('div'); pal.className='palette';
  wrap.append(cv,pal); stage.appendChild(wrap);
  const ctx=cv.getContext('2d'); let color=COLORS[0], klaargezet=false, gewijzigd=false;
  function fit(){
    const r=cv.getBoundingClientRect(), dpr=Math.min(window.devicePixelRatio||1,2);
    const bw=Math.round(r.width*dpr), bh=Math.round(r.height*dpr); if(!bw||!bh||(klaargezet&&bw===cv.width&&bh===cv.height)) return;
    let oud=null; if(klaargezet){ oud=document.createElement('canvas'); oud.width=cv.width; oud.height=cv.height; oud.getContext('2d').drawImage(cv,0,0); }
    cv.width=bw; cv.height=bh; historie.length=0;
    ctx.fillStyle='#fff'; ctx.fillRect(0,0,bw,bh);
    if(oud){ const f=Math.min(bw/oud.width,bh/oud.height); ctx.drawImage(oud,0,0,oud.width*f,oud.height*f); }
    klaargezet=true;
    ctx.lineCap='round'; ctx.lineJoin='round';
  }
  const historie=[];
  requestAnimationFrame(fit);
  (S.level<=2 ? COLORS.filter(c=>['c_red','c_yellow','c_blue','c_green','c_black'].includes(c.key)) : COLORS).forEach((c,i)=>{
    const s=document.createElement('button'); s.className='swatch'+(i===0?' sel':''); s.style.background=c.hex; s.setAttribute('aria-label',P[c.key].nl);
    s.addEventListener('pointerdown',e=>{ e.preventDefault(); ensureAC(); color=c; pal.querySelectorAll('.swatch').forEach(x=>x.classList.toggle('sel',x===s)); SFX.blip(i); say([c.key]); });
    pal.appendChild(s);
  });
  /* Terug-stappen, met een grens op geheugen: ongeveer 60 MB */
  const snap=()=>{ gewijzigd=true; try{ historie.push(ctx.getImageData(0,0,cv.width,cv.height)); const max=clamp(Math.floor(60e6/(cv.width*cv.height*4)),2,12); while(historie.length>max) historie.shift(); }catch(e){} };
  let bewaart=false;
  const knop=(cls,html,label,fn)=>{ const b=document.createElement('button'); b.className='swatch tool '+cls; b.innerHTML=html; b.setAttribute('aria-label',label);
    b.addEventListener('pointerdown',e=>{ e.preventDefault(); ensureAC(); fn(b); }); pal.appendChild(b); return b; };
  if(S.level>2) knop('undo','↶','Terug',()=>{ const h=historie.pop(); if(h){ ctx.putImageData(h,0,0); SFX.swish(); } });
  const sjablonen=[null,...SHAPES.map(x=>shapeSVG(x.key,'','',true).replace('rgba(43,43,64,.35)','#33334A').replace('stroke-dasharray="9 7"','')),
    KLEUR_DING.vis({hex:'none',d:'#33334A'}), KLEUR_DING.bal({hex:'none',d:'#33334A'}), KLEUR_DING.beker({hex:'none',d:'#33334A'})];
  let sj=0; const tpl=document.createElement('div'); tpl.className='draw-tpl'; wrap.appendChild(tpl);
  knop('tpl','🖍️','Kleurplaat',()=>{ sj=(sj+1)%sjablonen.length; tpl.innerHTML=sjablonen[sj]||''; SFX.blip(3); });
  knop('save','💾','Bewaren',async b=>{
    if(bewaart||!gewijzigd){ SFX.blip(1); return; } bewaart=true; gewijzigd=false;
    const kopie=document.createElement('canvas'); kopie.width=cv.width; kopie.height=cv.height; const k=kopie.getContext('2d'); k.drawImage(cv,0,0);
    if(sjablonen[sj]){ const svg=tpl.querySelector('svg'); if(svg){ const r=cv.getBoundingClientRect(), t=svg.getBoundingClientRect(), sc=cv.width/r.width;
      const img=new Image(); const data='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg.outerHTML.replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" '));
      await new Promise(res=>{ img.onload=res; img.onerror=res; img.src=data; }); try{ k.drawImage(img,(t.left-r.left)*sc,(t.top-r.top)*sc,t.width*sc,t.height*sc); }catch(e){} } }
    kopie.toBlob(async bl=>{ bewaart=false; if(!bl) return; await saveArt(bl); if(!alive(g)) return; SFX.chime(); burst(b,12); addStar(b); say([pick(PRAISE)]); },'image/png');
  });
  const clr=document.createElement('button'); clr.className='swatch clear'; clr.innerHTML=ICON.trash; clr.setAttribute('aria-label','Nieuw blad');
  clr.addEventListener('pointerdown',e=>{ e.preventDefault(); snap(); SFX.swish(); ctx.fillStyle='#fff'; ctx.fillRect(0,0,cv.width,cv.height); });
  pal.appendChild(clr);
  const pts=new Map(); let strokes=0;
  const pos=e=>{ const r=cv.getBoundingClientRect(), dpr=cv.width/r.width; return [(e.clientX-r.left)*dpr,(e.clientY-r.top)*dpr]; };
  cv.addEventListener('pointerdown',e=>{ e.preventDefault(); ensureAC(); if(!pts.size) snap(); try{ cv.setPointerCapture(e.pointerId); }catch(_){} const p=pos(e); pts.set(e.pointerId,p);
    ctx.fillStyle=color.hex; ctx.beginPath(); ctx.arc(p[0],p[1],(cv.width/cv.getBoundingClientRect().width)*9,0,Math.PI*2); ctx.fill(); });
  cv.addEventListener('pointermove',e=>{ const a=pts.get(e.pointerId); if(!a) return; const b=pos(e);
    ctx.strokeStyle=color.hex; ctx.lineWidth=(cv.width/cv.getBoundingClientRect().width)*18; ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke(); pts.set(e.pointerId,b); });
  const up=e=>{ if(pts.delete(e.pointerId)){ strokes++; if(strokes%25===0 && alive(g)){ addStar(cv); say([pick(PRAISE)]); } } };
  cv.addEventListener('pointerup',up); cv.addEventListener('pointercancel',up);
  window.addEventListener('resize',fit); state.opruimen=()=>{ window.removeEventListener('resize',fit); historie.length=0; cv.width=cv.height=1; };
  state.prompt=['draw']; later(sayPrompt,250);
}

/* ---------- Opdracht in het echt: van het scherm naar de kamer ---------- */
const lepel=x=>`<g transform="translate(${x} 0)"><ellipse cx="0" cy="26" rx="13" ry="18" fill="#C9D3E0"/><ellipse cx="-3" cy="23" rx="5" ry="9" fill="#EEF3F9"/><rect x="-4" y="42" width="8" height="50" rx="4" fill="#C9D3E0"/></g>`;
const stoeltje='<path d="M30 10v80M70 52v38M30 52h40v14H30z" stroke="#B5763C" stroke-width="9" fill="#C98952" stroke-linejoin="round" stroke-linecap="round"/>';
function opdrachten(){
  const vast=[
    {k:['m_table'],s:()=>`<svg viewBox="0 0 200 150"><rect x="16" y="22" width="168" height="14" rx="7" fill="#B5763C"/><path d="M34 36v104M166 36v104" stroke="#8A5636" stroke-width="12" stroke-linecap="round"/>${zet(brunoSVG(),64,48,72,84)}</svg>`},
    {k:['m_chair'],s:()=>`<svg viewBox="0 0 150 150"><g transform="translate(5 5) scale(1.4)">${stoeltje}</g>${zet(brunoSVG(),42,2,66,76)}</svg>`},
    {k:['m_jump'],s:()=>pipSVG({blij:1,klas:'hop'})},{k:['m_hug'],s:()=>`<svg viewBox="0 0 200 150">${zet(brunoSVG(),24,4,120,138)}${zet(pipSVG({blij:1}),92,54,92)}</svg>`}];
  const uit=[]; const ge=Object.keys(state.sessionPracticed||{});
  ge.forEach(k=>{ const c=COLOR_GAME.find(x=>x.key===k), v=SHAPES.find(x=>x.key===k), d=ANIMALS.find(x=>x.key===k||'snd_'+x.key===k), n=/^(?:q|give|hm|count_)([123])$/.exec(k);
    if(c) uit.push({k:['m_color',c.key],s:()=>KLEUR_DING.bal(c)}); if(v) uit.push({k:['m_shape',v.key],s:()=>shapeSVG(v.key,'#5BA8E8','#3B82C4')});
    if(d) uit.push({k:['m_animal',d.key],s:()=>dierSVG(d.key)}); if(n) uit.push({k:['m_count','n'+n[1]],s:()=>`<svg viewBox="0 0 120 100">${Array.from({length:+n[1]},(_,i)=>lepel(60+(i-(n[1]-1)/2)*36)).join('')}</svg>`}); });
  return uit.length && Math.random()<.7 ? uit : vast;
}
function opdracht(klaar){
  const g=state.gid, laatst=state.laatsteOpdracht; let l=opdrachten().filter(o=>o.k.join()!==laatst); if(!l.length) l=opdrachten(); const o=pick(l); state.laatsteOpdracht=o.k.join();
  state.playlist=null; stage.innerHTML=''; $('#pip-game').hidden=false; pipIn('#pip-game');
  const w=document.createElement('div'); w.className='opdracht'; w.innerHTML=`<div class="opd-kaart">${o.s()}</div><button class="fetch-btn" type="button"><span class="hold-fill"></span><span class="hold-txt">✓</span></button><div class="note opd-tip">Ouder: doe mee, en houd ✓ vast als het gelukt is.</div>`; stage.appendChild(w);
  const btn=w.querySelector('.fetch-btn'); let af=false, t=0;
  btn.addEventListener('pointerdown',e=>{ e.preventDefault(); if(af) return; ensureAC(); try{ btn.setPointerCapture(e.pointerId); }catch(_){} btn.classList.add('holding');
    t=setTimeout(()=>{ if(af||!alive(g)) return; af=true; btn.classList.remove('holding'); SFX.chime(); burst(btn); addStar(btn); pipDo('#pip-game','cheer'); say([pick(PRAISE)]).then(()=>{ if(alive(g)) later(klaar,500); }); },1200); });
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>btn.addEventListener(ev,()=>{ if(!af){ clearTimeout(t); btn.classList.remove('holding'); } }));
  state.prompt=o.k; say(['m_intro',...o.k]);
}
/* ---------- Rustig einde: gapen, een verhaaltje, een opdracht en slapen ---------- */
const isAvond=()=>{ const u=new Date().getHours(); return u>=18||u<6; };
function eindeRitueel(zonderVerhaal){
  if(state.ritueel) return; endGame(); state.playlist=null; state.tijdOp=false; state.ritueel=true; state.game='einde'; show('s-game'); $('#pip-game').hidden=true; const g=state.gid;
  const slot=()=>{ if(!alive(g)) return; if(isAvond()) slaapScherm(); else opdracht(()=>slaapScherm()); };
  if(zonderVerhaal){ slot(); return; }
  stage.innerHTML=`<div class="gaap-groot">${pipSVG({slaap:1,klas:'gaapt'})}</div>`; state.prompt=['e_moe']; VSFX.gaap();
  const ge=store.get('gelezen',{}), kies=isAvond() ? VERHALEN.find(v=>v.id==='slaap') : VERHALEN.filter(v=>v.id!=='slaap').sort((a,b)=>(ge[a.id]||0)-(ge[b.id]||0))[0];
  Promise.all([say(['e_moe']),new Promise(r=>setTimeout(r,2600))]).then(()=>{ if(alive(g)) verhaal(kies,slot); });
}
const SLAAPT_MIN=45;
function slaapScherm(stil){
  if(!stil){ sendReport(); store.set('slaapTot',Date.now()+SLAAPT_MIN*60000); } endGame(); state.done=true; state.ritueel=false; state.tijdOp=false; state.sessionStart=0;
  $('#done-title').textContent=txt('e_slaap',S.lang); $('#done-stars').textContent='';
  $('#pip-done').className='slaapkamer'; $('#pip-done').innerHTML=`<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice">${kamer('#454F86','#3E3459',1)+bedje(150,310,560,'#E58BA8',zet(pipSVG({slaap:1}),20,-36,124))}</svg>`;
  show('s-done'); if(!stil){ ensureAC(); VSFX.zacht(); say(['e_slaap']); }
}
const wakkerMaken=()=>{ store.set('slaapTot',0); state.done=false; state.ritueel=false; state.tijdOp=false; };
/* ---------- Pip kiest: drie spellen achter elkaar, het zwakste eerst ---------- */
const PIP_RONDES=4;
function spelSleutels(game){
  switch(game){
    case 'colors': return colorPool().map(c=>c.key);
    case 'shapes': return SHAPES.map(x=>x.key);
    case 'animals': return ANIMALS.map(a=>a.key).concat(ANIMALS.map(a=>'snd_'+a.key));
    case 'size': return ['big','small'];
    case 'hide': return PLEK.map(x=>'hp_'+x.id);
    case 'zorg': return ZORG.filter(z=>z.lvl<=S.level).map(z=>z.key);
    case 'opp': return OPPOSITES.flat().map(o=>o.key);
    case 'count': return ['q1','q2','q3'];
    case 'photos': return PHOTOS.map(p=>'who_'+p.id);
    case 'letters': return (S.lang==='ru'?LETTERS_RU:LETTERS_NL).map(x=>x.key);
    default: return [];
  }
}
/* Score: gemiddelde Leitner-doos in de huidige taal. Lager is zwakker; nooit geoefend telt als 0. */
function spelScore(game){
  const ks=spelSleutels(game); if(!ks.length) return 2.5;
  const nu=Date.now(); let som=0;
  ks.forEach(k=>{ const st=getStat(k); som += st ? (st.box|0) - (st.due<nu ? .5 : 0) : 0; });
  return som/ks.length;
}
function pipLijst(){
  const kan=['colors','shapes','animals','count','size','memory','opp','photos','letters','zorg','hide'].filter(g=>{
    const t=TILES.find(x=>x.game===g); if(!t) return false;
    return kanSpel(t);
  });
  const lijst=kan.map(g=>({g, sc:spelScore(g)+Math.random()*.8})).sort((a,b)=>a.sc-b.sc).map(o=>o.g);
  return lijst.slice(0,3);
}
function startLijstSpel(){
  const pl=state.playlist; startGame(pl.games[pl.idx], null);
}
function volgendInLijst(){
  const pl=state.playlist; pl.idx++;
  if(pl.idx>=pl.games.length){ const g=state.gid; celebrate().then(()=>{ if(alive(g)) opdracht(()=>goHome()); }); return; }
  const t=TILES.find(x=>x.game===pl.games[pl.idx]);
  const g=state.gid;
  say(['t_next',t.key]).then(()=>{ if(alive(g)) startLijstSpel(); });
}
const GAMES = {
  story:verhalenKast,
  stick:plakGame,
  music:muziekGame,
  hide:()=>loop(i=>next=>(S.level<=2 ? zoekRonde : S.level===3 ? (i%3===2?verstopRonde:zoekRonde) : (i%2?verstopRonde:zoekRonde))(next)),
  zorg:()=>{ if(!figAan()){ goHome(); return; } loop(()=>next=>choiceRound(Object.assign({},CFG_ZORG,{pool:ZORG.filter(z=>z.lvl<=S.level)}),next)); },
  pip:()=>{
    const games=pipLijst(); if(!games.length){ goHome(); return; }
    state.playlist={games, idx:0};
    const t=TILES.find(x=>x.game===games[0]); const g=state.gid;
    say(['t_next',t.key]).then(()=>{ if(alive(g)) startLijstSpel(); });
  },
  colors:()=>loop(()=>next=>choiceRound(Object.assign({},CFG_COLORS,{pool:colorPool()}),next)),
  shapes:()=>loop(i=>next=>(i%3===2 ? sortRound(next) : i%3===1 ? choiceRound(CFG_SHAPE_OBJ,next) : choiceRound(CFG_SHAPES,next))),
  animals:()=>loop(i=>next=>(i%2===1 ? choiceRound(CFG_ANIMAL_SND,next) : choiceRound(CFG_ANIMALS,next))),
  count:()=>loop(i=>next=>{
    if(S.level<=2) return (i%2===0 ? seeRound : countRound)(next);
    if(S.level===3) return [seeRound,countRound,howManyRound][i%3](next);
    return [countRound,howManyRound,giveRound][i%3](next);
  }),
  tap:tapGame,
  draw:drawGame,
  size:()=>loop(i=>next=>choiceRound(S.level>=3 && i%2===1 ? CFG_SIZE3 : CFG_SIZE,next)),
  memory:()=>loop(()=>next=>memoryRound(next)),
  photos:()=>{ if(PHOTOS.length<2){ goHome(); return; } loop(i=>next=>(i%3===2 ? wieRonde(next) : fotoRonde(next))); },
  fetch:()=>{ if(!PHOTOS.length){ goHome(); return; } loop(()=>next=>fetchRound(next)); },
  book:()=>{ if(!PHOTOS.length){ goHome(); return; } bookGame(); },
  opp:()=>loop(()=>next=>oppRound(next)),
  letters:()=>loop(()=>next=>choiceRound(Object.assign({},CFG_LETTERS,{pool:S.lang==='ru'?LETTERS_RU:LETTERS_NL}),next)),
  repeat:()=>loop(()=>next=>repeatRound(next))
};

/* =========================================================
   Sessie, speeltijd en start
   ========================================================= */
let wakeLock=null;
async function keepAwake(){ try{ if('wakeLock' in navigator && document.visibilityState==='visible') wakeLock=await navigator.wakeLock.request('screen'); }catch(e){} }
/* iOS: geluid vrijgeven binnen een tik, en spelen ook als de stil-schakelaar aan staat */
let audioUnlocked=false;
/* iOS: 'playback' laat geluid horen ondanks de stil-schakelaar, maar blokkeert de microfoon.
   Voor opnemen schakelen we daarom tijdelijk naar 'play-and-record'. */
function setSession(t){ try{ if(navigator.audioSession && navigator.audioSession.type!==t) navigator.audioSession.type=t; }catch(e){} }
const isSafari = /safari/i.test(navigator.userAgent) && !/chrome|crios|android|edg/i.test(navigator.userAgent);
function unlockAudio(){
  if(audioUnlocked) return; audioUnlocked=true;
  setSession('playback');
  ensureAC();
  try{ if(ac){ const b=ac.createBuffer(1,1,22050), src=ac.createBufferSource(); src.buffer=b; src.connect(ac.destination); src.start(0); } }catch(e){}
  try{ if('speechSynthesis' in window){ const u=new SpeechSynthesisUtterance(' '); u.volume=0; speechSynthesis.speak(u); } }catch(e){}
  try{ const a=new Audio('data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='); a.play().catch(()=>{}); }catch(e){}
}
document.addEventListener('pointerdown',unlockAudio,{capture:true});
function choosePlayer(lang){
  unlockAudio(); ensureAC(); S.lang=lang; saveS(); state.blad=0;
  state.sessionStart=Date.now(); state.speelSec=0; state.sessionStars=0; wakkerMaken(); state.greeted=false; state.sessionPracticed={};
  voicesReady().then(()=>{ if(!hasVoice(lang) && countDone(lang)<ALL_KEYS.length && ![...(aiAan()?AI.keys():[]),...(basisAan()?BASIS.keys():[])].some(k=>k.startsWith(lang+':'))) noVoiceWarn(lang); });
  try{ const de=document.documentElement; if(de.requestFullscreen && !document.fullscreenElement) de.requestFullscreen().catch(()=>{}); }catch(e){}
  keepAwake(); goHome();
}
$$('.player').forEach(b=>b.addEventListener('click',()=>choosePlayer(b.dataset.lang)));
/* Speeltijd per taal over 7 dagen. Russisch hoort ze buiten de deur nauwelijks, dus dat mag voorgaan. */
function taalWeek(){ const td=store.get('taalTijd',{}), uit={nl:0,ru:0}; const grens=new Date(Date.now()-6*864e5), p=n=>String(n).padStart(2,'0'), g=grens.getFullYear()+'-'+p(grens.getMonth()+1)+'-'+p(grens.getDate()); Object.entries(td).forEach(([d,v])=>{ if(d>=g){ uit.nl+=v.nl||0; uit.ru+=v.ru||0; } }); return uit; }
const ruVoor=()=>{ const t=taalWeek(); return S.ruEerst!==false && t.ru<=t.nl; };
function refreshPlayers(){ $$('.pname').forEach(el=>el.textContent=S.names[el.dataset.lang]);
  $$('.player').forEach(b=>{ const l=b.dataset.lang; let f=b.querySelector('.pfoto'); if(!f){ f=document.createElement('span'); f.className='pfoto'; b.prepend(f); } const im=imgOrNull('p_'+l); f.innerHTML=im||(l==='nl'?pipSVG({blij:1}):milaSVG()); f.classList.toggle('echt',!!im); b.classList.toggle('voorrang',l==='ru'&&ruVoor()); }); }
function itemLabel(k){
  if(k.startsWith('count_')) return 'tellen tot '+k.slice(6);
  if(k.startsWith('hp_')){ const t=P['h_'+k.slice(3)]; return 'verstopt '+(t?t.nl.toLowerCase().replace('!',''):k); }
  const ZL={z_eat:'eten geven',z_sleep:'in bed leggen',z_drink:'drinken geven',z_hug:'troosten',z_wash:'wassen',z_dress:'jas aandoen'}; if(ZL[k]) return ZL[k];
  if(k.startsWith('who_')){ const ph=PHOTOS.find(x=>'who_'+x.id===k); return 'noemt '+(ph?(ph.nl||ph.ru):'foto'); }
  if(/^q\d$/.test(k)) return 'herkent '+k.slice(1);
  if(/^hm\d+$/.test(k)) return 'zegt hoeveel ('+k.slice(2)+')';
  if(/^give\d+$/.test(k)) return 'geeft er '+k.slice(4);
  if(k.startsWith('snd_')) return 'geluid van '+itemLabel(k.slice(4));
  if(k==='big') return 'groot'; if(k==='small') return 'klein'; if(k==='memory') return 'memory'; if(k==='drag') return 'slepen';
  if(isPhotoKey(k)) return txt(k,'nl') || 'foto';
  const e=P[k]; return e ? e.nl.replace(/^(de|het) /,'') : k;
}
function sendReport(){
  if(!S.report || !state.sessionStart || !LOKAAL.webhook) return;
  const pr=Object.entries(state.sessionPracticed); if(!pr.length) return;
  const mins=Math.max(1,Math.round((state.speelSec||0)/60));
  const good=pr.filter(([k,v])=>v.ok>0 && v.miss===0).map(([k])=>itemLabel(k));
  const hard=pr.filter(([k,v])=>v.miss>v.ok).map(([k])=>itemLabel(k));
  const pre=S.lang+'|'; const known=Object.entries(STATS).filter(([k,s])=>k.startsWith(pre) && s.ok>=5 && s.ok/(s.ok+s.miss)>=.8 && !/^(count_|memory|drag|sp\|)/.test(k.slice(pre.length))).map(([k])=>itemLabel(k.slice(pre.length)));
  const body={app:'pip',child:S.child||'',player:S.names[S.lang],taal:S.lang==='ru'?'Russisch':'Nederlands',minuten:mins,sterren:state.sessionStars,
    goed:good.slice(0,12).join(', ')||'-',lastig:hard.slice(0,8).join(', ')||'-',kent:known.slice(0,20).join(', ')||'-'};
  state.sessionPracticed={};
  try{ fetch('/api/webhook/'+LOKAAL.webhook,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body),keepalive:true}).catch(()=>{}); }catch(e){}
}
function toStart(){ sendReport(); endGame(); state.sessionStart=0; wakkerMaken(); refreshPlayers(); pipIn('#pip-start'); show('s-start'); }
function finishSession(){ state.tijdOp=true; eindeRitueel(); }
setInterval(()=>{
  if(state.done && $('#parent').hidden && Date.now()>store.get('slaapTot',0)) toStart();
  const playing = state.sessionStart && !state.done && document.visibilityState==='visible' && $('#parent').hidden && $('#gate').hidden;
  if(!playing) return;
  const d=today(); USAGE[d]=(USAGE[d]||0)+5; store.set('usage',USAGE); const td=store.get('taalTijd',{}); td[d]=td[d]||{nl:0,ru:0}; td[d][S.lang]+=5; Object.keys(td).sort().slice(0,-30).forEach(k=>delete td[k]); store.set('taalTijd',td);
  state.speelSec=(state.speelSec||0)+5; if(state.ritueel) return;
  /* Tijd om: eerst de ronde of het verhaal afmaken, daarna pas het rustige einde */
  const over=state.speelSec-S.sessionMin*60; if(over<0) return; state.tijdOp=true;
  if(!state.game || over>=(['story','book'].includes(state.game)?180:60)) eindeRitueel();
},5000);
/* App even weg: geluid en microfoon uit. Langer dan 15 minuten weg: sessie afsluiten met rapport. */
let wegSinds=0;
document.addEventListener('visibilitychange',()=>{
  if(document.visibilityState==='visible'){
    if(wegSinds && Date.now()-wegSinds>15*60000 && state.sessionStart && $('#parent').hidden) toStart();
    else if(state.sessionStart) keepAwake();
    wegSinds=0;
  }else{ wegSinds=Date.now(); stopAudio(); if(state.opname) state.opname.cancel(); }
});
window.addEventListener('pagehide',()=>sendReport());

$('#btn-home').innerHTML=ICON.home; $('#btn-players').innerHTML=ICON.players; $('#btn-say').innerHTML=ICON.say; $('#btn-gear').innerHTML=ICON.gear;
$('#btn-home').addEventListener('click',()=>goHome());
$('#btn-players').addEventListener('click',()=>toStart());
$('#btn-say').addEventListener('click',()=>{ ensureAC(); say(state.prompt); });
$('#star-count').textContent=STARS;

/* =========================================================
   Ouderpoort: knop 1,5 seconde vasthouden
   ========================================================= */
let gateRAF=null, gateT0=0;
const GATE_MS=1500, prog=$('#gate-prog');
$('#btn-gear').addEventListener('click',()=>{ stopAudio(); $('#gate').hidden=false; prog.style.strokeDashoffset=327; });
$('#gate-cancel').addEventListener('click',()=>{ $('#gate').hidden=true; });
const hold=$('#gate-hold');
hold.addEventListener('pointerdown',e=>{
  e.preventDefault(); try{ hold.setPointerCapture(e.pointerId); }catch(_){} gateT0=performance.now();
  const step=()=>{ const f=Math.min(1,(performance.now()-gateT0)/GATE_MS); prog.style.strokeDashoffset=327*(1-f);
    if(f>=1){ gateRAF=null; $('#gate').hidden=true; openParent(); return; } gateRAF=requestAnimationFrame(step); };
  gateRAF=requestAnimationFrame(step);
});
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>hold.addEventListener(ev,()=>{ if(gateRAF){ cancelAnimationFrame(gateRAF); gateRAF=null; prog.style.strokeDashoffset=327; } }));

/* =========================================================
   Ouderhoek
   ========================================================= */
function setSel(sel,val){ $$(sel+' .chip').forEach(c=>c.classList.toggle('sel',c.dataset.v===String(val))); }
function countDone(lang){ return ALL_KEYS.filter(k=>clips.has(lang+':'+k)).length; }
function openParent(tab){ stopAudio(); if(state.game){ endGame(); state.playlist=null; show('s-home'); } renderParent(); $('#parent').hidden=false; showTab(tab||'play'); }
function closeParent(){ if(rec){ rec.cancel(); rec=null; } if(phRec){ phRec.cancel(); phRec=null; } stopAudio(); $('#parent').hidden=true; if(state.reloadNaSpel){ location.reload(); return; } if($('#s-home').classList.contains('active')) goHome(); }
function showTab(t){ renderSyncWarn(); $$('#p-tabs button').forEach(b=>b.classList.toggle('sel',b.dataset.tab===t)); $$('.tab').forEach(x=>x.hidden=x.id!=='tab-'+t);
  if(t==='voice') renderVoice(); if(t==='photos') renderPhotos(); if(t==='toets') renderToets(); if(t==='progress'){ renderKid(); renderArt(); } if(t==='progress') renderProgress(); if(t==='settings') renderSettings(); }
$('#p-tabs').addEventListener('click',e=>{ const t=e.target.dataset.tab; if(t) showTab(t); });
function syncAchter(){
  if(store.get('opsInfo',{kan:false}).kan) return 0;
  const rt=store.get('recTime',{}); const nieuwste=Math.max(0,...Object.values(rt).map(Number).filter(Number.isFinite));
  const info=store.get('voiceSyncInfo',null); const bestand=info?(info.fileAt||0):0;
  if(!nieuwste) return 0;
  if(!info) return Object.keys(rt).length;
  return nieuwste>bestand ? Object.entries(rt).filter(([,t])=>t>bestand).length : 0;
}
function renderSyncWarn(){
  const n=syncAchter(), box=$('#p-sync');
  box.hidden=!n;
  if(n) box.textContent=`${n} opname${n===1?'' : 's'} staat nog niet in Home Assistant. Ga naar Instellingen, maak stemmen.json en vervang het bestand in www/pip. Daarna hebben alle apparaten het.`;
}
function renderParent(){
  $('#p-lang .chip[data-v=nl]').textContent=S.names.nl+' · Nederlands';
  $('#p-lang .chip[data-v=ru]').textContent=S.names.ru+' · Русский';
  renderSyncWarn();
  setSel('#p-lang',S.lang); setSel('#p-level',S.level); setSel('#p-count',S.countMax); setSel('#p-choices',S.maxChoices); setSel('#p-session',S.sessionMin);
  const m=Math.round((USAGE[today()]||0)/60);
  $('#p-today').textContent=`Vandaag gespeeld: ${m} min. Richtlijn voor 2 tot 4 jaar: maximaal 30 minuten scherm per dag. Als de tijd om is, maakt ze de ronde af. Daarna volgt een verhaaltje, een opdracht en gaat Pip ${SLAAPT_MIN} minuten slapen.`;
  setSel('#p-tiles',S.tegels||6); setSel('#p-naam',S.naamHoe||'vaak'); $('#p-rust').checked=rustig(); $('#p-ru').checked=S.ruEerst!==false;
  const tw=taalWeek(), tt=tw.nl+tw.ru; $('#p-balans').innerHTML=`<i style="width:${tt?100*tw.nl/tt:50}%"></i><i style="width:${tt?100*tw.ru/tt:50}%"></i>`; $('#p-balans-t').textContent=`Laatste 7 dagen: Nederlands ${Math.round(tw.nl/60)} min, Russisch ${Math.round(tw.ru/60)} min.`;
  $('#p-vandaag').textContent='Vandaag op het beginscherm: '+dagKeuze().map(t=>txt(t.key,'nl')).join(', ')+'.';
}
function chipHandler(sel,fn){ $(sel).addEventListener('click',e=>{ const v=e.target.dataset && e.target.dataset.v; if(v===undefined) return; fn(v); saveS(); renderParent(); }); }
chipHandler('#p-lang',v=>{ S.lang=v; if($('#s-home').classList.contains('active')) goHome(); });
chipHandler('#p-level',v=>{
  S.level=+v;
  const d={2:{countMax:5,maxChoices:3},3:{countMax:10,maxChoices:4},4:{countMax:20,maxChoices:5},5:{countMax:20,maxChoices:6}}[S.level];
  S.countMax=d.countMax; S.maxChoices=d.maxChoices;
  if($('#s-home').classList.contains('active')) goHome();
});
chipHandler('#p-naam',v=>{ S.naamHoe=v; });
chipHandler('#p-tiles',v=>{ S.tegels=+v; });
$('#p-rust').addEventListener('change',e=>{ S.rust=e.target.checked; saveS(); wereld(); });
$('#p-ru').addEventListener('change',e=>{ S.ruEerst=e.target.checked; saveS(); refreshPlayers(); });
$('#p-anders').addEventListener('click',()=>{ store.set('dagkeuze',null); renderParent(); });
chipHandler('#p-count',v=>{ S.countMax=+v; });
chipHandler('#p-choices',v=>{ S.maxChoices=+v; });
chipHandler('#p-session',v=>{ S.sessionMin=+v; });
$('#p-close').addEventListener('click',closeParent);
$('#p-again').addEventListener('click',()=>{ closeParent(); wakkerMaken(); state.sessionStart=Date.now(); state.speelSec=0; state.sessionStars=0; state.greeted=false; state.sessionPracticed={}; goHome(); });
$('#p-switch').addEventListener('click',()=>{ closeParent(); toStart(); });

/* ---------- Opnemen ---------- */
function micError(e){
  const n=e && e.name;
  if(n==='Insecure') return 'De microfoon werkt alleen als de app via https of vanaf deze computer (localhost) draait. Open de app via het Home Assistant https-adres.';
  if(n==='NotAllowedError'||n==='SecurityError') return 'De microfoon is geblokkeerd. 1) Klik op het slotje links van het adres en zet Microfoon op Toestaan. 2) Windows: Instellingen > Privacy en beveiliging > Microfoon. Zet Toegang tot microfoon aan en ook "Bureaublad-apps toegang geven". 3) iPhone: Instellingen > Safari > Microfoon > Toestaan. Laad daarna de pagina opnieuw.';
  if(n==='NotFoundError'||n==='OverconstrainedError') return 'Er is geen microfoon gevonden. Sluit een headset of webcam met microfoon aan, of gebruik de tablet of iPhone.';
  if(n==='NotReadableError'||n==='AbortError') return 'De microfoon is bezet door een andere app, zoals Teams of Zoom. Sluit die app en probeer opnieuw.';
  if(n==='Timeout') return 'De microfoon reageert niet. Sluit de app helemaal af (omhoog vegen in de app-wisselaar) en open hem opnieuw. iPhone: kijk bij Instellingen > Apps > Safari > Microfoon of die op Vraag of Sta toe staat.';
  if(n==='NoRecorder') return 'Deze browser kan niet opnemen. Gebruik Chrome, Edge of Safari (iOS 14.3 of nieuwer).';
  return 'Opnemen lukte niet: '+((e&&e.message)||n||'onbekende fout');
}
function pickMime(){ if(!window.MediaRecorder) return null; const lijst = isSafari ? ['audio/mp4','audio/aac','audio/webm;codecs=opus','audio/webm'] : ['audio/webm;codecs=opus','audio/mp4','audio/webm','audio/ogg;codecs=opus']; return lijst.find(t=>MediaRecorder.isTypeSupported && MediaRecorder.isTypeSupported(t)) || ''; }
class Recorder{
  async start(onLevel,maxMs){
    if(!window.isSecureContext) throw {name:'Insecure'};
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || !window.MediaRecorder) throw {name:'NoRecorder'};
    setSession('play-and-record');
    const gum=navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true,autoGainControl:true}});
    let laat=false;
    gum.then(st=>{ if(laat||this.cancelled) try{ st.getTracks().forEach(t=>t.stop()); }catch(e){} }).catch(()=>{});
    try{ this.stream=await Promise.race([gum,new Promise((_,rej)=>setTimeout(()=>rej({name:'Timeout'}),10000))]); }
    catch(err){ laat=true; setSession('playback'); throw err; }
    if(this.cancelled){ this.cleanup(); return null; }
    const ctx=ensureAC(); this.src=ctx.createMediaStreamSource(this.stream); this.an=ctx.createAnalyser(); this.an.fftSize=1024; this.src.connect(this.an);
    const mime=pickMime(); this.mime=mime;
    try{ this.mr=new MediaRecorder(this.stream, mime?{mimeType:mime}:undefined); }
    catch(e){ this.mr=new MediaRecorder(this.stream); this.mime=''; }
    this.chunks=[];
    this.mr.ondataavailable=e=>{ if(e.data && e.data.size) this.chunks.push(e.data); };
    const done=new Promise(res=>{ this.mr.onstop=()=>{ this.cleanup(); res(this.cancelled||!this.chunks.length ? null : new Blob(this.chunks,{type:this.mr.mimeType||mime||'audio/webm'})); }; });
    this.mr.start(100);
    const buf=new Float32Array(this.an.fftSize), t0=performance.now(); let spoke=false, lastLoud=t0;
    const tick=()=>{
      if(!this.mr || this.mr.state==='inactive') return;
      this.an.getFloatTimeDomainData(buf); let s=0; for(let i=0;i<buf.length;i++) s+=buf[i]*buf[i];
      const rms=Math.sqrt(s/buf.length); onLevel && onLevel(Math.min(1,rms*7)); const now=performance.now();
      if(rms>.025){ spoke=true; lastLoud=now; }
      if((spoke && now-lastLoud>1300 && now-t0>700) || now-t0>(maxMs||8000)){ this.stop(); return; }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
    return done;
  }
  stop(){ if(this.mr && this.mr.state!=='inactive') this.mr.stop(); else if(!this.mr) this.cancelled=true; }
  cancel(){ this.cancelled=true; this.stop(); }
  cleanup(){ try{ this.stream.getTracks().forEach(t=>t.stop()); }catch(e){} try{ this.src.disconnect(); }catch(e){} setTimeout(()=>setSession('playback'),400); }
}
/* Opname naar WAV: stilte eraf, volume gelijk, speelt op elk apparaat.
   Geeft {blob, waarschuwingen, duur, piek} terug zodat je kunt beoordelen voor je bewaart. */
async function toWav(blob){
  const r=await analyzeWav(blob);
  return r ? r.blob : null;
}
/* Maakt een opname netjes: lage brom weg, pauzes iets stiller en elke zin even hard. De klank van de stem blijft gelijk. */
function polijst(x,sr){
  const n=x.length, w0=2*Math.PI*75/sr, al=Math.sin(w0)/1.414, c=Math.cos(w0), a0=1+al, b0=(1+c)/2/a0, b1=-(1+c)/a0, a1=-2*c/a0, a2=(1-al)/a0;
  let x1=0,x2=0,y1=0,y2=0; for(let i=0;i<n;i++){ const v=x[i], y=b0*v+b1*x1+b0*x2-a1*y1-a2*y2; x2=x1; x1=v; y2=y1; y1=y; x[i]=y; }
  const w=Math.max(1,Math.floor(sr*.02)), m=Math.ceil(n/w), e=new Float32Array(m); for(let k=0;k<m;k++){ let q=0; const z=Math.min(n,(k+1)*w); for(let i=k*w;i<z;i++) q+=x[i]*x[i]; e[k]=Math.sqrt(q/Math.max(1,z-k*w)); }
  const so=[...e].sort((a,b)=>a-b), top=so[Math.floor(m*.9)]||0; if(!(top>0)) return x;
  /* pauzes: meer dan 40 dB onder de stem gaat tot 10 dB omlaag, met zachte overgangen */
  const g=e.map(v=>{ const d=20*Math.log10((v+1e-7)/top); return d>-34?1:d<-46?.32:.32+.68*(d+46)/12; }), gl=g.map((_,k)=>{ let q=0,t=0; for(let j=-2;j<=2;j++) if(g[k+j]!==undefined){ q+=g[k+j]; t++; } return Math.max(g[k],q/t); });
  const hard=so.filter(v=>v>top*.14), kern=hard.slice(0,Math.max(1,Math.floor(hard.length*.88))); const sterk=Math.min(8,.115/Math.sqrt(kern.reduce((a,v)=>a+v*v,0)/kern.length));
  for(let i=0;i<n;i++){ const p=i/w-.5, k=Math.max(0,Math.floor(p)), f=Math.min(1,Math.max(0,p-k)), h=gl[k]*(1-f)+gl[Math.min(m-1,k+1)]*f; let v=x[i]*h*sterk; const a=Math.abs(v); if(a>.6) v=Math.sign(v)*(.6+.29*Math.tanh((a-.6)/.29)); x[i]=v; }
  return x;
}
async function analyzeWav(blob){
  try{
    const ctx=ensureAC(); const ab=await blob.arrayBuffer();
    const audio=await new Promise((res,rej)=>{ const p=ctx.decodeAudioData(ab.slice(0),res,rej); if(p && p.catch) p.catch(rej); });
    const d=audio.getChannelData(0), sr=audio.sampleRate;
    let peak=0, clip=0; for(let i=0;i<d.length;i++){ const v=Math.abs(d[i]); if(v>peak) peak=v; if(v>.985) clip++; }
    if(peak<.02) return null;
    const thr=Math.max(.015,peak*.08); let s=0, e=d.length-1;
    while(s<d.length && Math.abs(d[s])<thr) s++; while(e>s && Math.abs(d[e])<thr) e--;
    s=Math.max(0,s-Math.floor(sr*.08)); e=Math.min(d.length-1,e+Math.floor(sr*.18));
    const target=24000, ratio=sr/target, len=Math.max(1,Math.floor((e-s)/ratio)), gain=Math.min(6,.92/peak), fade=Math.floor(target*.012);
    const pcm=new Int16Array(len), fl=new Float32Array(len);
    for(let i=0;i<len;i++){
      const x=s+i*ratio, i0=Math.floor(x), f=x-i0; fl[i]=(d[i0]*(1-f)+(d[Math.min(i0+1,d.length-1)])*f)*gain; }
    polijst(fl,target);
    for(let i=0;i<len;i++){ let v=fl[i];
      if(i<fade) v*=i/fade; if(i>len-fade) v*=(len-i)/fade;
      pcm[i]=Math.max(-1,Math.min(1,v))*32767;
    }
    const buf=new ArrayBuffer(44+pcm.length*2), dv=new DataView(buf), w=(o,s)=>{ for(let i=0;i<s.length;i++) dv.setUint8(o+i,s.charCodeAt(i)); };
    w(0,'RIFF'); dv.setUint32(4,36+pcm.length*2,true); w(8,'WAVE'); w(12,'fmt '); dv.setUint32(16,16,true); dv.setUint16(20,1,true); dv.setUint16(22,1,true);
    dv.setUint32(24,target,true); dv.setUint32(28,target*2,true); dv.setUint16(32,2,true); dv.setUint16(34,16,true); w(36,'data'); dv.setUint32(40,pcm.length*2,true);
    new Int16Array(buf,44).set(pcm);
    /* kwaliteit beoordelen op het bijgesneden stuk, voor de versterking */
    const win=Math.max(1,Math.floor(sr*.05)); const blokken=[];
    for(let i=s;i+win<=e;i+=win){ let q=0; for(let j=0;j<win;j++){ const v=d[i+j]; q+=v*v; } blokken.push(Math.sqrt(q/win)); }
    blokken.sort((a,b)=>a-b);
    const ruis=blokken.length?blokken[Math.floor(blokken.length*.15)]:0;
    const luid=blokken.length?blokken[Math.floor(blokken.length*.9)]:0;
    const durMs=Math.round((e-s)/sr*1000);
    const waarsch=[];
    if(durMs<320) waarsch.push('Erg kort. Het begin of einde kan afgekapt zijn.');
    if(durMs>5200) waarsch.push('Erg lang voor een los woord. Misschien is er doorheen gepraat.');
    if(peak<.08) waarsch.push('Erg zacht. Spreek dichter bij de microfoon.');
    if(clip> d.length*.004) waarsch.push('Te hard opgenomen, het geluid vervormt.');
    if(luid>0 && ruis/luid>.22) waarsch.push('Veel achtergrondgeluid. Probeer het in een stille kamer.');
    return {blob:new Blob([buf],{type:'audio/wav'}), warn:waarsch, durMs, peak:Math.min(100,Math.round(peak*100))};
  }catch(err){ console.warn('wav',err); return {blob, warn:['Kon de opname niet controleren.'], durMs:0, peak:0}; }
}

let vLang=S.lang, vIdx=0, rec=null;
/* Stemstudio: 32 zinnen die je direct in de app hoort en die samen lang genoeg zijn als voorbeeld voor de AI-stem */
const STUDIO=['praise1','praise2','praise3','great',...VERHALEN.slice(0,4).flatMap(verhaalKeys)]; let studio=false;
function renderStudio(){
  const n=STUDIO.filter(k=>clips.has(vLang+':'+k)).length, wie=S.names[vLang]||'', ai=[...AI.keys()].filter(k=>k.startsWith(vLang+':')).length;
  $('#st-stand').textContent=`${wie}, ${vLang==='ru'?'Russisch':'Nederlands'}: ${n} van ${STUDIO.length} zinnen.`+(ai?` AI-stem: ${ai} zinnen aanwezig.`:'');
  $('#st-bar').style.width=(100*n/STUDIO.length)+'%'; $('#st-start').textContent = studio ? 'Studio sluiten' : n>=STUDIO.length ? 'Opnieuw nalopen' : n ? 'Verder inspreken' : 'Start inspreken'; $('#st-zip').disabled=n<10; $('#st-ai').checked=aiAan(); $('#st-ouder').checked=!(S.stemUit&&S.stemUit[vLang]); $('#st-ouder-t').textContent=`Stem van ${wie||'ouder'} gebruiken`; $('#st-basis').checked=basisAan();
}
function vBase(){ if(studio) return STUDIO; return $('#w-all') && $('#w-all').checked ? ALL_KEYS : levelKeys(); }
function vKeys(){ const b=vBase().filter(k=>!k.startsWith('l_') && !(k.startsWith('lat_')&&vLang!=='nl') && !(k.startsWith('cyr_')&&vLang!=='ru')); return $('#w-missing').checked ? b.filter(k=>!clips.has(vLang+':'+k)) : b; }
/* Zet de opnamehulp op precies deze zin; de lijst kan gefilterd zijn, dus zoek in dezelfde lijst */
function kiesZin(k){ if(studio && !STUDIO.includes(k)) studio=false; $('#w-missing').checked=false; let i=vKeys().indexOf(k); if(i<0){ $('#w-all').checked=true; i=vKeys().indexOf(k); } vIdx=Math.max(0,i); hideReview(); renderVoice(); }
function renderVoice(){
  renderStudio(); renderOpslag();
  setSel('#v-lang',vLang);
  const basis=vBase(), n=basis.filter(k=>clips.has(vLang+':'+k)).length, mis=basis.length-n;
  $('#v-bar').style.width=(100*n/Math.max(1,basis.length))+'%';
  $('#v-count').textContent=`${n} van ${basis.length} opgenomen in het ${vLang==='ru'?'Russisch':'Nederlands'}.`+(mis?` Nog ${mis} te gaan; bestaande opnames blijven altijd staan.`:'');
  const keys=vKeys();
  if(!keys.length){
    $('#w-group').textContent=''; $('#w-text').textContent=studio?'Klaar! Tik hieronder op Stembestand maken.':'Alles is opgenomen!'; $('#w-tip').textContent='Zet het vinkje uit om opnames te verbeteren.';
    $('#w-rec').disabled=true; ['#w-prev','#w-play','#w-del','#w-next'].forEach(s=>$(s).disabled=true);
  }else{
    vIdx=clamp(vIdx,0,keys.length-1); const k=keys[vIdx];
    $('#w-group').textContent=`${GROUP_OF[k]} · ${vIdx+1} van ${keys.length}`;
    $('#w-text').textContent=txt(k,vLang);
    $('#w-tip').textContent=(P[k].tip ? P[k].tip+'. ' : '')+(k.startsWith('c_')||k.startsWith('n')&&/^n\d+$/.test(k)||k.startsWith('s_')||/^a_[a-z]+$/.test(k) ? 'Alleen het woord, duidelijk.' : '');
    $('#w-rec').disabled=false; $('#w-rec').classList.toggle('has',clips.has(vLang+':'+k));
    $('#w-prev').disabled=vIdx===0; $('#w-play').disabled=false; $('#w-del').disabled=!clips.has(vLang+':'+k); $('#w-next').disabled=vIdx>=keys.length-1;
  }
  const list=$('#v-list'); list.innerHTML='';
  GROUPS.filter(([name])=>name!=='Oude letters' && (vBase()===ALL_KEYS || groupLevel(name)<=S.level)).forEach(([name,ks])=>{
    ks=ks.filter(k=>!(k.startsWith('lat_')&&vLang!=='nl') && !(k.startsWith('cyr_')&&vLang!=='ru'));
    const g=document.createElement('div'); g.className='v-group'; g.innerHTML=`<h4>${name}</h4>`;
    ks.forEach(k=>{ const r=document.createElement('div'); r.className='v-row';
      r.innerHTML=`<span class="dot${clips.has(vLang+':'+k)?' ok':aiAan()&&AI.has(vLang+':'+k)?' ai':basisAan()&&BASIS.has(vLang+':'+k)?' basis':''}"></span><span class="t"></span>`; r.querySelector('.t').textContent=txt(k,vLang);
      r.addEventListener('click',()=>{ if(rec) return; kiesZin(k); $('#v-wizard').scrollIntoView({behavior:'smooth'}); });
      g.appendChild(r); });
    list.appendChild(g);
  });
}
$('#v-lang').addEventListener('click',e=>{ const v=e.target.dataset.v; if(!v||rec) return; vLang=v; vIdx=0; hideReview(); renderVoice(); });
$('#st-start').addEventListener('click',()=>{ if(rec) return; studio=!studio; hideReview(); vIdx=0; $('#w-missing').checked=!STUDIO.every(k=>clips.has(vLang+':'+k)); renderVoice(); if(studio) $('#v-wizard').scrollIntoView({behavior:'smooth'}); });
$('#st-basis').addEventListener('change',e=>{ S.basisStem=e.target.checked; saveS(); renderVoice(); });
$('#st-ouder').addEventListener('change',e=>{ S.stemUit=Object.assign({},S.stemUit,{[vLang]:!e.target.checked}); saveS(); renderVoice(); toast(e.target.checked?`Pip praat weer met de stem van ${S.names[vLang]}.`:`De stem van ${S.names[vLang]} staat uit op dit apparaat. Pip gebruikt nu de ingebouwde stem. Alle opnames blijven bewaard.`,5000); });
$('#st-in').addEventListener('click',()=>$('#st-in-f').click());
$('#st-in-f').addEventListener('change',async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return;
  try{ const j=JSON.parse(await f.text()); if(!j||j.app!=='pip-leerapp'||!['ai','basis'].includes(j.kind)||!j.clips) throw 0; const l=[], soort=j.kind, M=soort==='ai'?AI:BASIS; for(const [k,v] of Object.entries(j.clips)) if(validClipKey(k)&&typeof v==='string'&&v.length<400000) l.push([k,dataURLToBlob(v)]); if(!l.length) throw 0;
    let mooi=0; for(const [k,v] of Object.entries(j.eigen||{})) if(validClipKey(k)&&clips.has(k)&&v&&clips.get(k).size===v.van&&typeof v.d==='string'){ await putClip(k,dataURLToBlob(v.d),true); mooi++; }
    await tx('readwrite',st=>l.forEach(([k,b])=>st.put(b,k)),soort); l.forEach(([k,b])=>M.set(k,b)); S[soort==='ai'?'aiStem':'basisStem']=true; saveS(); store.set('aiTijd',Date.now()); store.set('aiStuur',[...store.get('aiStuur',[]),...l.map(x=>soort+'|'+x[0])]); renderVoice(); toast(`${l.length} zinnen ingeladen${mooi?` en ${mooi} eigen opnames opgepoetst`:''}. Ze gaan nu vanzelf naar jullie andere apparaten.`,6000); opsPlan(500);
  }catch(x){ toast('Dit is geen AI-stembestand van Pip. Kies het json-bestand dat je hebt gekregen.',6000); } });
$('#st-ai').addEventListener('change',e=>{ S.aiStem=e.target.checked; saveS(); renderVoice(); });
$('#st-zip').addEventListener('click',async()=>{
  const files=[], regels=[]; for(const [id,b] of clips){ const [l,k]=id.split(':'); if(l!==vLang||!P[k]) continue; files.push({name:k+((b.type||'').includes('wav')?'.wav':'.webm'),data:new Uint8Array(await b.arrayBuffer())}); regels.push(k+'\t'+txt(k,l)); }
  const alle=ALL_KEYS.filter(k=>!k.startsWith('l_')&&!(k.startsWith('lat_')&&vLang!=='nl')&&!(k.startsWith('cyr_')&&vLang!=='ru')).map(k=>k+'\t'+txt(k,vLang));
  const enc=new TextEncoder(); files.push({name:'opgenomen.tsv',data:enc.encode(regels.join('\n')+'\n')},{name:'alle-zinnen.tsv',data:enc.encode(alle.join('\n')+'\n')});
  /* Op de telefoon meteen het deelmenu, anders gewoon downloaden */
  const zip=makeZip(files), bestand=new File([zip],`stem-${vLang}.zip`,{type:'application/zip'});
  if(navigator.canShare && navigator.canShare({files:[bestand]}) && matchMedia('(pointer:coarse)').matches){ try{ await navigator.share({files:[bestand],title:'Stembestand Pip'}); return; }catch(e){ if(e.name==='AbortError') return; } }
  const a=document.createElement('a'); a.href=URL.createObjectURL(zip); a.download=`stem-${vLang}.zip`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),5000); });
$('#w-missing').addEventListener('change',()=>{ vIdx=0; renderVoice(); });
$('#w-all').addEventListener('change',()=>{ vIdx=0; renderVoice(); });
$('#w-prev').addEventListener('click',()=>{ if(rec) return; hideReview(); vIdx--; renderVoice(); });
$('#w-next').addEventListener('click',()=>{ if(rec) return; hideReview(); vIdx++; renderVoice(); });
$('#w-play').addEventListener('click',()=>{ ensureAC(); const k=vKeys()[vIdx]; if(k) say([k],vLang); });
$('#w-del').addEventListener('click',async()=>{ const k=vKeys()[vIdx]; if(k && !rec && confirm('Deze opname wissen?')){ await delClip(vLang+':'+k); renderVoice(); renderSyncWarn(); } });
let pending=null;   // {key, lang, blob, warn} wacht op Bewaren of Opnieuw
function showReview(r,k,taal){
  pending={key:k, lang:taal, blob:r.blob, warn:r.warn};
  $('#w-review').hidden=false;
  $('#w-rev-meta').textContent=`${(r.durMs/1000).toFixed(1)} seconden, niveau ${r.peak}%.`;
  const box=$('#w-rev-warn');
  box.hidden=!r.warn.length; box.textContent=r.warn.join(' ');
  $('#w-status').textContent='Luister terug. Tevreden? Bewaren. Anders Opnieuw.';
}
function hideReview(){ pending=null; $('#w-review').hidden=true; }
async function doRecord(k){
  stopAudio(); hideReview(); $('#v-error').hidden=true;
  const btn=$('#w-rec'), status=$('#w-status'), meter=$('#w-meter');
  const taal=vLang, mijn=new Recorder(); rec=mijn; btn.classList.add('on'); status.textContent='Microfoon wordt gestart...';
  let blob=null, gestart=false;
  try{ blob=await mijn.start(l=>{ if(!gestart){ gestart=true; status.textContent='Spreek nu. Tik nog eens om te stoppen.'; } meter.style.width=(l*100)+'%'; }, /^(day|v)_/.test(k)?12000:8000); }
  catch(err){ if(rec===mijn) rec=null; btn.classList.remove('on'); meter.style.width='0';
    const msg=micError(err); status.textContent='Opnemen lukte niet. '+msg; const box=$('#v-error'); box.textContent=msg; box.hidden=false; return; }
  finally{ if(rec===mijn) rec=null; }
  btn.classList.remove('on'); meter.style.width='0';
  if(!blob){ status.textContent='Geen opname.'; return; }
  status.textContent='Even controleren...';
  const r=await analyzeWav(blob);
  if(!r){ status.textContent='Ik hoorde niets. Spreek iets harder of dichter bij de microfoon.'; return; }
  if($('#parent').hidden) return;
  if(/^(day|v)_/.test(k)) r.warn=r.warn.filter(w=>!w.startsWith('Erg lang'));
  showReview(r,k,taal);
  await playBlob(r.blob);
}
$('#w-rec').addEventListener('click',()=>{
  if(rec){ rec.stop(); return; }
  const k=vKeys()[vIdx]; if(k) doRecord(k);
});
$('#w-rev-play').addEventListener('click',()=>{ if(pending){ stopAudio(); playBlob(pending.blob); } });
$('#w-rev-again').addEventListener('click',()=>{ const k=pending&&pending.key; hideReview(); if(k) doRecord(k); });
$('#w-rev-drop').addEventListener('click',()=>{ hideReview(); $('#w-status').textContent='Weggegooid. De vorige opname is ongewijzigd.'; });
$('#w-rev-save').addEventListener('click',async()=>{
  if(!pending) return;
  const {key,lang,blob}=pending;
  try{ await putClip(lang+':'+key,blob,true); askPersist(); }
  catch(e){ $('#w-status').textContent='Opslaan mislukt. Is de opslag vol of staat prive-modus aan?'; return; }
  hideReview(); renderSyncWarn();
  if($('#w-missing').checked){ renderVoice(); $('#w-status').textContent='Bewaard. De volgende zin staat klaar.'; }
  else { renderVoice(); $('#w-status').textContent='Bewaard.'; }
});

/* ---------- Opnames nalopen ---------- */
let checkList=[], checkIdx=0;
$('#w-check').addEventListener('click',()=>{
  checkList=vBase().filter(k=>clips.has(vLang+':'+k));
  if(!checkList.length){ alert('Er zijn nog geen opnames in deze taal.'); return; }
  checkIdx=0; $('#w-missing').checked=false; renderCheck(); $('#v-check').hidden=false; playCheck();
});
function renderCheck(){
  const k=checkList[checkIdx];
  $('#c-pos').textContent=`${checkIdx+1} van ${checkList.length}`;
  $('#c-text').textContent=k?txt(k,vLang):'';
}
function playCheck(){ const k=checkList[checkIdx]; if(k){ ensureAC(); say([k],vLang); } }
function nextCheck(){
  checkIdx++;
  if(checkIdx>=checkList.length){ $('#v-check').hidden=true; $('#w-status').textContent='Alle opnames nagelopen.'; renderVoice(); return; }
  renderCheck(); playCheck();
}
$('#c-play').addEventListener('click',playCheck);
$('#c-ok').addEventListener('click',nextCheck);
$('#c-stop').addEventListener('click',()=>{ stopAudio(); $('#v-check').hidden=true; renderVoice(); });
$('#c-again').addEventListener('click',()=>{
  const k=checkList[checkIdx]; stopAudio(); $('#v-check').hidden=true;
  kiesZin(k); doRecord(k); $('#v-wizard').scrollIntoView({behavior:'smooth'});
});

/* ---------- Voortgang ---------- */
function renderProgress(){
  const box=$('#g-progress'); box.innerHTML='';
  const kop=document.createElement('div'); kop.className='note';
  kop.textContent='Per taal apart geteld. Groen is Nederlands, blauw is Russisch. Alleen in een keer goed telt mee. "Kent ze" vanaf 5 keer goed en 80 procent.';
  box.appendChild(kop);
  const sec=(titel,items)=>{
    const g=document.createElement('div'); g.className='prog-game'; g.innerHTML=`<h4>${titel}</h4>`;
    items.forEach(([key,label])=>{
      const row=document.createElement('div'); row.className='prog-item';
      const nm=document.createElement('span'); nm.className='nm'; nm.textContent=label; row.appendChild(nm);
      ['nl','ru'].forEach(l=>{
        const st=getStat(key,l); const tot=st?st.ok+st.miss:0, pct=tot?Math.round(100*st.ok/tot):0;
        const kent = st && st.ok>=5 && pct>=80;
        const wrap=document.createElement('span'); wrap.className='lang-cell';
        wrap.innerHTML=`<span class="lang-tag ${l}">${l.toUpperCase()}</span><span class="bar"><div style="width:${pct}%;background:${l==='nl'?'#3CC66B':'#2F8CFF'}"></div></span><span class="val">${tot?pct+'%':'-'}</span>`;
        if(kent) wrap.querySelector('.val').classList.add('kent');
        row.appendChild(wrap);
      });
      g.appendChild(row);
    });
    box.appendChild(g);
  };
  sec('Kleuren',COLOR_GAME.map(c=>[c.key,P[c.key].nl]));
  sec('Vormen',SHAPES.map(x=>[x.key,P[x.key].nl.replace(/^(de|het) /,'')]));
  sec('Dieren',ANIMALS.map(a=>[a.key,a.e+' '+P[a.key].nl.replace(/^(de|het) /,'')]));
  sec('Groot en klein',[['big','groot'],['small','klein']]);
  if(PHOTOS.length) sec("Foto's",PHOTOS.map(ph=>['photo_'+ph.id,ph.nl||ph.ru||'foto']));
  const sp=Object.keys(STATS).filter(k=>k.includes('|sp|'));
  if(sp.length){
    const g=document.createElement('div'); g.className='prog-game'; g.innerHTML='<h4>Zelf nazeggen</h4>';
    ['nl','ru'].forEach(l=>{
      const mijn=Object.entries(STATS).filter(([k])=>k.startsWith(l+'|sp|'));
      if(!mijn.length) return;
      const g2=mijn.filter(([,v])=>v.ok>0).length;
      const q=document.createElement('p'); q.className='note';
      q.textContent=`${l==='nl'?'Nederlands':'Russisch'}: ${g2} van ${mijn.length} woorden zegt ze goed na.`;
      g.appendChild(q);
    });
    box.appendChild(g);
  }
  const counted=[...new Set(Object.keys(STATS).filter(k=>k.includes('|count_')).map(k=>+k.split('|count_')[1]))].sort((a,b)=>a-b);
  const pp=document.createElement('p'); pp.className='note';
  pp.textContent= counted.length ? `Tellen: rondes afgemaakt met ${counted.join(', ')} voorwerpen.` : 'Tellen: nog niet gespeeld.';
  box.appendChild(pp);
  const days=Object.keys(USAGE).sort().slice(-7).map(d=>`${d.slice(5)}: ${Math.round(USAGE[d]/60)} min`).join(' · ');
  const qq=document.createElement('p'); qq.className='note';
  qq.textContent='Speeltijd laatste dagen: '+(days||'nog niets')+`. Totaal sterren: ${STARS}.`;
  box.appendChild(qq);
}

/* ---------- Maandtoets ---------- */
let CHECKS=store.get('checks',[]);
function toetsItems(){
  const uit=[...COLOR_GAME.map(c=>[c.key,P[c.key].nl]), ...ANIMALS.map(a=>[a.key,P[a.key].nl.replace(/^(de|het) /,'')]), ...SHAPES.map(x=>[x.key,P[x.key].nl.replace(/^(de|het) /,'')])];
  PHOTOS.forEach(p=>uit.push(['photo_'+p.id,p.nl||p.ru||'foto']));
  if(S.level>=3) OPPOSITES.flat().forEach(o=>uit.push([o.key,P[o.key].nl]));
  return uit;
}
let toetsTaal='nl', toetsAntw={};
function renderToets(){
  setSel('#t-lang',toetsTaal);
  const lijst=$('#t-list'); lijst.innerHTML='';
  toetsItems().forEach(([k,label])=>{
    const r=document.createElement('div'); r.className='t-row';
    r.innerHTML=`<span class="t-nm"></span><span class="t-btns"><button class="tb" data-v="2">zegt</button><button class="tb" data-v="1">begrijpt</button><button class="tb" data-v="0">nog niet</button></span>`;
    r.querySelector('.t-nm').textContent=label;
    const huidig=toetsAntw[k];
    r.querySelectorAll('.tb').forEach(b=>{ if(huidig!==undefined && +b.dataset.v===huidig) b.classList.add('sel');
      b.addEventListener('click',()=>{ toetsAntw[k]=+b.dataset.v; r.querySelectorAll('.tb').forEach(x=>x.classList.toggle('sel',x===b)); updateToetsTel(); }); });
    lijst.appendChild(r);
  });
  updateToetsTel(); renderToetsGesch();
}
function updateToetsTel(){
  const items=toetsItems(), ing=items.filter(([k])=>toetsAntw[k]!==undefined).length;
  const zegt=items.filter(([k])=>toetsAntw[k]===2).length, begr=items.filter(([k])=>toetsAntw[k]===1).length;
  $('#t-count').textContent=`${ing} van ${items.length} ingevuld. Zegt: ${zegt}. Begrijpt: ${begr}.`;
  $('#t-save').disabled=!ing;
}
function renderToetsGesch(){
  const g=$('#t-hist'); g.innerHTML='';
  const mijn=CHECKS.filter(c=>c.lang===toetsTaal).slice(-8);
  if(!mijn.length){ g.textContent='Nog geen eerdere meting in deze taal.'; return; }
  mijn.forEach(c=>{ const d=document.createElement('div'); d.className='t-hist-row';
    d.textContent=`${c.date}: zegt ${c.zegt}, begrijpt ${c.begrijpt}, van ${c.totaal}`; g.appendChild(d); });
  if(mijn.length>1){
    const e=mijn[mijn.length-1], v=mijn[mijn.length-2], d=document.createElement('div'); d.className='note';
    const vs=e.zegt-v.zegt; d.textContent= vs>0 ? `Sinds de vorige meting zegt ze ${vs} woorden meer.` : vs<0 ? `Sinds de vorige meting ${Math.abs(vs)} minder. Een keer minder scoren is normaal; kijk naar de lijn over maanden.` : 'Gelijk gebleven sinds de vorige meting.';
    g.appendChild(d);
  }
}
$('#t-lang').addEventListener('click',e=>{ const v=e.target.dataset.v; if(!v) return; toetsTaal=v; toetsAntw={}; renderToets(); });
$('#t-save').addEventListener('click',()=>{
  const items=toetsItems();
  const rec={date:today(),lang:toetsTaal,totaal:items.length,
    zegt:items.filter(([k])=>toetsAntw[k]===2).length,
    begrijpt:items.filter(([k])=>toetsAntw[k]===1).length,
    detail:Object.fromEntries(Object.entries(toetsAntw))};
  CHECKS.push(rec); if(CHECKS.length>60) CHECKS=CHECKS.slice(-60);
  store.set('checks',CHECKS); toetsAntw={}; renderToets();
  alert('Meting bewaard.');
});
$('#t-clear').addEventListener('click',()=>{ toetsAntw={}; renderToets(); });

/* ---------- Printblad ---------- */
$('#s-print').addEventListener('click',()=>{
  if(PHOTOS.length<2){ alert("Je hebt minstens 2 foto's nodig."); return; }
  const vel=$('#printsheet'); vel.innerHTML='';
  const kop=document.createElement('h1'); kop.textContent=`Memory van ${S.child||'ons kind'}`; vel.appendChild(kop);
  const grid=document.createElement('div'); grid.className='print-grid';
  [...PHOTOS,...PHOTOS].forEach(p=>{
    const k=document.createElement('div'); k.className='print-card';
    k.innerHTML=`<img alt=""><div class="pc-nl"></div><div class="pc-ru"></div>`;
    k.querySelector('img').src=photoURL(p);
    k.querySelector('.pc-nl').textContent=p.nl||''; k.querySelector('.pc-ru').textContent=p.ru||'';
    grid.appendChild(k);
  });
  vel.appendChild(grid);
  const uitleg=document.createElement('p'); uitleg.className='print-note';
  uitleg.textContent='Knip de kaartjes uit, plak ze op karton en speel memory. Elk kaartje staat er twee keer op.';
  vel.appendChild(uitleg);
  document.body.classList.add('printing'); window.print();
  setTimeout(()=>document.body.classList.remove('printing'),800);
});

/* ---------- Haar eigen opnames terugluisteren ---------- */
async function renderArt(){
  const box=$('#a-list'); if(!box) return; const lijst=await loadArt();
  (renderArt.urls||[]).forEach(u=>URL.revokeObjectURL(u)); renderArt.urls=[]; box.innerHTML='';
  if(!lijst.length){ box.innerHTML='<p class="note">Nog geen tekeningen bewaard. Tik in Tekenen op 💾.</p>'; return; }
  lijst.forEach(r=>{
    const d=document.createElement('div'); d.className='art-card';
    const url=URL.createObjectURL(r.blob); renderArt.urls.push(url);
    d.innerHTML=`<img alt="" loading="lazy"><div class="art-meta"></div><div class="row"><a class="btn ghost" download>Opslaan</a><button class="btn ghost danger" type="button">Wissen</button></div>`;
    d.querySelector('img').src=url; d.querySelector('.art-meta').textContent=new Date(r.at).toLocaleDateString('nl-NL');
    const a=d.querySelector('a'); a.href=url; a.download=`tekening-${new Date(r.at).toISOString().slice(0,10)}.png`;
    d.querySelector('button').addEventListener('click',async()=>{ if(confirm('Deze tekening wissen?')){ await delArt(r.id); renderArt(); } });
    box.appendChild(d);
  });
}
function renderKid(){
  const box=$('#k-list'); box.innerHTML='';
  const rijen=[...KID.values()].sort((a,b)=>b.at-a.at);
  if(!rijen.length){ box.innerHTML='<p class="note">Nog geen opnames van haar. Die komen uit het spel Zeg jij het.</p>'; return; }
  rijen.forEach(r=>{
    const d=document.createElement('div'); d.className='k-row';
    d.innerHTML=`<button class="btn ghost">▶</button><span class="k-nm"></span><span class="k-dt"></span>`;
    d.querySelector('.k-nm').textContent=`${r.label} (${r.id.split('|')[0].toUpperCase()})`;
    d.title=r.id.split('|')[2]||'';
    d.querySelector('.k-dt').textContent=new Date(r.at).toLocaleDateString('nl-NL');
    d.querySelector('button').addEventListener('click',()=>{ stopAudio(); ensureAC(); playBlob(r.blob); });
    box.appendChild(d);
  });
}

/* ---------- Instellingen ---------- */
function fillVoiceSelects(){
  ['nl','ru'].forEach(l=>{
    const sel=$('#s-voice-'+l); if(!sel) return; const list=voicesFor(l);
    sel.innerHTML=''; const o0=document.createElement('option'); o0.value=''; o0.textContent=list.length?'Automatisch (beste)':'Geen stem gevonden op dit apparaat'; sel.appendChild(o0);
    list.forEach(v=>{ const o=document.createElement('option'); o.value=v.voiceURI; o.textContent=v.name+(v.localService?'':' (online)'); sel.appendChild(o); });
    sel.value=S.voice[l]||'';
  });
}
let installEvt=null;
window.addEventListener('beforeinstallprompt',e=>{ e.preventDefault(); installEvt=e; const b=$('#s-install'); if(b) b.hidden=false; });
async function renderSettings(){
  $('#s-report').checked=!!S.report; $('#s-child').value=S.child; $('#s-child-ru').value=S.childRu||''; $('#s-nl').value=S.names.nl; $('#s-ru').value=S.names.ru; $('#s-rate').value=String(S.rate);
  fillVoiceSelects();
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  const ios=/iphone|ipad|ipod/i.test(navigator.userAgent);
  $('#s-install').hidden=!installEvt;
  $('#s-install-help').textContent = standalone ? 'De app is geïnstalleerd en werkt ook zonder internet.'
    : ios ? 'iPhone: tik in Safari op Delen en kies "Zet op beginscherm". Let op: neem stemmen op ín de geïnstalleerde app, of zet een back-up terug. Safari en de app delen geen opslag.'
    : 'Android en Windows: kies in het browsermenu "App installeren" of gebruik de knop hierboven.';
  let st=`Versie ${VERSION}. ${window.isSecureContext?'Beveiligde verbinding: ja.':'Beveiligde verbinding: nee, microfoon en offline werken niet.'}`;
  try{ if(navigator.storage){ const p=navigator.storage.persisted?await navigator.storage.persisted():false; const e=navigator.storage.estimate?await navigator.storage.estimate():null;
    st+=` Opslag ${p?'beschermd tegen opschonen':'niet beschermd (neem een back-up)'}${e?`, ${(e.usage/1048576).toFixed(1)} MB in gebruik`:''}.`; } }catch(e){}
  const nl=levelKeys().filter(k=>clips.has('nl:'+k)).length, ru=levelKeys().filter(k=>clips.has('ru:'+k)).length;
  const vs=store.get('voiceSyncInfo',null);
  st+= ` Opnames voor dit niveau: Nederlands ${nl}, Russisch ${ru} van ${levelKeys().length}.`;
  st+= vs ? ` Stemmen van Home Assistant: ${vs.total} beschikbaar, laatst gecontroleerd ${new Date(vs.at).toLocaleString('nl-NL')}.` : ' Stemmen van Home Assistant: nog geen stemmen.json gevonden.';
  st+=` Offline klaar: ${navigator.serviceWorker && navigator.serviceWorker.controller ? 'ja' : 'nee'}.`;
  $('#s-status').textContent=st;
}
const saveName=()=>{ S.child=$('#s-child').value.trim().slice(0,20); S.childRu=$('#s-child-ru').value.trim().slice(0,20); S.names.nl=$('#s-nl').value.trim().slice(0,20)||'Papa'; S.names.ru=$('#s-ru').value.trim().slice(0,20)||'Мама'; saveS(); refreshPlayers(); renderParent(); };
['#s-child','#s-child-ru','#s-nl','#s-ru'].forEach(s=>$(s).addEventListener('change',saveName));
$('#s-voice-nl').addEventListener('change',e=>{ S.voice.nl=e.target.value; saveS(); });
$('#s-voice-ru').addEventListener('change',e=>{ S.voice.ru=e.target.value; saveS(); });
$('#s-rate').addEventListener('change',e=>{ S.rate=+e.target.value; saveS(); });
$('#s-report').addEventListener('change',e=>{ S.report=e.target.checked; saveS(); });
$('#s-test-nl').addEventListener('click',()=>{ stopAudio(); speak(txt('hello','nl')+' '+txt('where','nl')+' '+txt('c_red','nl')+'?','nl'); });
$('#s-test-ru').addEventListener('click',()=>{ stopAudio(); speak(txt('hello','ru')+' '+txt('where','ru')+' '+txt('c_red','ru')+'?','ru'); });
$('#s-install').addEventListener('click',async()=>{ if(!installEvt) return; installEvt.prompt(); try{ await installEvt.userChoice; }catch(e){} installEvt=null; renderSettings(); });
$('#s-reset').addEventListener('click',()=>{ if(!confirm('Alle voortgang, sterren en speeltijd wissen? Opnames blijven bewaard.')) return;
  STATS={}; USAGE={}; STARS=0; Object.keys(ADAPT).forEach(k=>delete ADAPT[k]);
  ['stats','usage','stars','adapt'].forEach(k=>store.set(k, k==='stars'?0:{})); $('#star-count').textContent='0'; renderSettings(); });

/* ---------- Foto's beheren ---------- */
let phRec=null;
function newId(){ const a=new Uint8Array(6); crypto.getRandomValues(a); return Array.from(a,b=>b.toString(16).padStart(2,'0')).join(''); }
function resizeImage(file,max=640){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file), img=new Image();
    img.onload=()=>{ const r=Math.min(1,max/Math.max(img.width,img.height)); const c=document.createElement('canvas');
      c.width=Math.round(img.width*r); c.height=Math.round(img.height*r); c.getContext('2d').drawImage(img,0,0,c.width,c.height);
      URL.revokeObjectURL(url); c.toBlob(b=>b?res(b):rej(new Error('omzetten mislukt')),'image/jpeg',.82); };
    img.onerror=()=>{ URL.revokeObjectURL(url); rej(new Error('geen geldige afbeelding')); };
    img.src=url;
  });
}
$('#ph-add').addEventListener('click',()=>$('#ph-file').click());
$('#ph-file').addEventListener('change',async e=>{
  const files=[...e.target.files].slice(0,20); e.target.value='';
  for(const f of files){ try{ const blob=await resizeImage(f); await putPhoto({id:newId(),nl:'',ru:'',created:Date.now(),blob}); }catch(err){ alert(f.name+': '+err.message); } }
  askPersist(); renderPhotos();
});
/* ---------- Figuur-editor: achtergrond weghalen, volledig lokaal op dit apparaat ---------- */
const FE={cv:null,ctx:null,orig:null,alpha:null,undo:[],mode:'wand',w:0,h:0};
function feLoad(file){
  return new Promise((res,rej)=>{
    const url=URL.createObjectURL(file), img=new Image();
    img.onload=()=>{ const r=Math.min(1,600/Math.max(img.width,img.height)); const w=Math.round(img.width*r), h=Math.round(img.height*r);
      const cv=$('#fe-canvas'); cv.width=w; cv.height=h; const c=cv.getContext('2d',{willReadFrequently:true}); c.clearRect(0,0,w,h); c.drawImage(img,0,0,w,h);
      URL.revokeObjectURL(url); Object.assign(FE,{cv,ctx:c,w,h,orig:c.getImageData(0,0,w,h),undo:[]}); FE.alpha=new Uint8Array(w*h);
      for(let i=0;i<w*h;i++) FE.alpha[i]=FE.orig.data[i*4+3]; res(); };
    img.onerror=()=>{ URL.revokeObjectURL(url); rej(new Error('geen geldige afbeelding')); };
    img.src=url;
  });
}
function feDraw(){ const out=new ImageData(new Uint8ClampedArray(FE.orig.data),FE.w,FE.h); for(let i=0;i<FE.w*FE.h;i++) out.data[i*4+3]=Math.min(out.data[i*4+3],FE.alpha[i]); FE.ctx.putImageData(out,0,0); }
function fePush(){ FE.undo.push(FE.alpha.slice()); if(FE.undo.length>15) FE.undo.shift(); }
function feTol(){ return +$('#fe-tol').value; }
/* Toverstaf: wist het aaneengesloten gebied met bijna dezelfde kleur als het startpunt */
function feWand(x,y,tol){
  const {w,h}=FE, d=FE.orig.data, a=FE.alpha, i0=y*w+x; if(a[i0]===0) return;
  const r0=d[i0*4],g0=d[i0*4+1],b0=d[i0*4+2], t2=tol*tol*3, seen=new Uint8Array(w*h), st=[i0]; seen[i0]=1;
  while(st.length){ const i=st.pop(); a[i]=0; const x1=i%w, y1=(i/w)|0;
    const nb=[x1>0?i-1:-1, x1<w-1?i+1:-1, y1>0?i-w:-1, y1<h-1?i+w:-1];
    for(const j of nb){ if(j<0||seen[j]) continue; seen[j]=1; const dr=d[j*4]-r0, dg=d[j*4+1]-g0, db=d[j*4+2]-b0; if(dr*dr+dg*dg+db*db<=t2 && a[j]>0) st.push(j); } }
}
function feAuto(){
  fePush(); const {w,h}=FE, tol=feTol(), stap=Math.max(4,Math.round(Math.min(w,h)/40));
  for(let x=0;x<w;x+=stap){ feWand(x,0,tol); feWand(x,h-1,tol); }
  for(let y=0;y<h;y+=stap){ feWand(0,y,tol); feWand(w-1,y,tol); }
  feDraw();
}
function feGum(x,y){ const {w,h}=FE, r=Math.max(6,Math.round(Math.min(w,h)/28));
  for(let yy=Math.max(0,y-r);yy<=Math.min(h-1,y+r);yy++) for(let xx=Math.max(0,x-r);xx<=Math.min(w-1,x+r);xx++){ if((xx-x)**2+(yy-y)**2<=r*r) FE.alpha[yy*w+xx]=0; } }
function fePt(e){ const b=FE.cv.getBoundingClientRect(); return [clamp(Math.round((e.clientX-b.left)/b.width*FE.w),0,FE.w-1), clamp(Math.round((e.clientY-b.top)/b.height*FE.h),0,FE.h-1)]; }
/* Opslaan: losse stipjes weg, zachte rand, bijsnijden en als PNG met transparantie */
function feExport(){
  const {w,h}=FE, a=FE.alpha, zacht=new Uint8Array(a);
  for(let y=1;y<h-1;y++) for(let x=1;x<w-1;x++){ const i=y*w+x; if(!a[i]) continue; const n=(a[i-1]?1:0)+(a[i+1]?1:0)+(a[i-w]?1:0)+(a[i+w]?1:0);
    if(n<=1) zacht[i]=0; else if(n<4) zacht[i]=Math.min(a[i],170); }
  let x0=w,y0=h,x1=-1,y1=-1; for(let y=0;y<h;y++) for(let x=0;x<w;x++) if(zacht[y*w+x]>20){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
  if(x1<0) return Promise.reject(new Error('alles is weggehaald'));
  const out=new ImageData(new Uint8ClampedArray(FE.orig.data),w,h); for(let i=0;i<w*h;i++) out.data[i*4+3]=Math.min(out.data[i*4+3],zacht[i]);
  const tmp=document.createElement('canvas'); tmp.width=w; tmp.height=h; tmp.getContext('2d').putImageData(out,0,0);
  const pad=6, cw=Math.min(w,x1-x0+1+pad*2), ch=Math.min(h,y1-y0+1+pad*2), sc=Math.min(1,512/Math.max(cw,ch));
  const c=document.createElement('canvas'); c.width=Math.round(cw*sc); c.height=Math.round(ch*sc);
  c.getContext('2d').drawImage(tmp,Math.max(0,x0-pad),Math.max(0,y0-pad),cw,ch,0,0,c.width,c.height);
  return new Promise((res,rej)=>c.toBlob(b=>b?res(b):rej(new Error('opslaan mislukt')),'image/png'));
}
function feOpen(on){ $('#fe-edit').hidden=!on; $('#fe-start').hidden=on; }
function feMode(m){ FE.mode=m; $$('#fe-edit [data-mode]').forEach(b=>b.classList.toggle('sel',b.dataset.mode===m)); }
$('#fe-add').addEventListener('click',()=>$('#fe-file').click());
$('#fe-file').addEventListener('change',async e=>{ const f=e.target.files[0]; e.target.value=''; if(!f) return;
  if(FIGS.length>=8){ alert('Maximaal 8 plaatjes. Wis er eerst een.'); return; }
  try{ await feLoad(f); feOpen(true); feMode('wand'); feAuto(); }catch(err){ alert(err.message); } });
$('#fe-auto').addEventListener('click',()=>feAuto());
$('#fe-undo').addEventListener('click',()=>{ const u=FE.undo.pop(); if(u){ FE.alpha=u; feDraw(); } });
$('#fe-reset').addEventListener('click',()=>{ fePush(); for(let i=0;i<FE.w*FE.h;i++) FE.alpha[i]=FE.orig.data[i*4+3]; feDraw(); });
$$('#fe-edit [data-mode]').forEach(b=>b.addEventListener('click',()=>feMode(b.dataset.mode)));
$('#fe-cancel').addEventListener('click',()=>feOpen(false));
$('#fe-save').addEventListener('click',async()=>{ try{ const blob=await feExport(); await putPhoto({id:newId(),nl:'',ru:'',groep:'figuur',created:Date.now(),blob}); askPersist(); feOpen(false); renderFig(); }catch(err){ alert('Niet gelukt: '+err.message); } });
(()=>{ const cv=$('#fe-canvas'); let down=false;
  cv.addEventListener('pointerdown',e=>{ e.preventDefault(); if(!FE.orig) return; fePush(); const [x,y]=fePt(e);
    if(FE.mode==='wand'){ feWand(x,y,feTol()); feDraw(); } else { down=true; cv.setPointerCapture(e.pointerId); feGum(x,y); feDraw(); } });
  cv.addEventListener('pointermove',e=>{ if(!down) return; const [x,y]=fePt(e); feGum(x,y); feDraw(); });
  ['pointerup','pointercancel'].forEach(t=>cv.addEventListener(t,()=>{ down=false; }));
})();
$('#fe-on').addEventListener('change',()=>{ S.figOn=$('#fe-on').checked; saveS(); });
function renderFig(){
  $('#fe-on').checked=S.figOn!==false;
  const l=$('#fe-list'); l.innerHTML='';
  FIGS.forEach(f=>{ const d=document.createElement('div'); d.className='fe-card'; d.innerHTML=`<img alt="" src="${photoURL(f)}"><button class="btn ghost danger" type="button">Wissen</button>`;
    d.querySelector('button').addEventListener('click',async()=>{ if(confirm('Dit plaatje wissen?')){ await delPhoto(f.id); renderFig(); } }); l.appendChild(d); });
  ['nl','ru'].forEach(lg=>{ const b=$('#fe-rec-'+lg); b.textContent='🎙 Geluid '+lg.toUpperCase()+(clips.has(lg+':fig_snd')?' ✓':''); });
}
['nl','ru'].forEach(lg=>{
  $('#fe-rec-'+lg).addEventListener('click',async ev=>{ await recordInto(lg+':fig_snd',ev.currentTarget,4000); renderFig(); });
  $('#fe-play-'+lg).addEventListener('click',()=>{ ensureAC(); say(['fig_snd'],lg); });
});
function renderPhotos(){
  renderFig();
  const list=$('#ph-list'); list.innerHTML='';
  if(!PHOTOS.length){ const n=document.createElement('p'); n.className='note'; n.textContent="Nog geen foto's. Vanaf 2 foto's verschijnt de tegel Foto's."; list.appendChild(n); return; }
  PHOTOS.forEach(p=>{
    const row=document.createElement('div'); row.className='ph-row';
    row.innerHTML=`<img alt=""><div class="ph-fields"><label>Naam Nederlands<input data-l="nl" maxlength="30" placeholder="bijv. de beer"></label><label>Naam Russisch<input data-l="ru" maxlength="30" placeholder="bijv. мишка"></label><label>Groep<select data-groep></select></label><label>Vervangt vast plaatje<select data-link></select></label></div><div class="ph-btns"><button class="btn ghost" data-a="rec-nl">🎙 NL</button><button class="btn ghost" data-a="play-nl">▶ NL</button><button class="btn ghost" data-a="rec-ru">🎙 RU</button><button class="btn ghost" data-a="play-ru">▶ RU</button></div><div class="ph-btns second"><span class="ph-lb">Verhaaltje:</span><button class="btn ghost" data-a="recv-nl">🎙 NL</button><button class="btn ghost" data-a="playv-nl">▶ NL</button><button class="btn ghost" data-a="recv-ru">🎙 RU</button><button class="btn ghost" data-a="playv-ru">▶ RU</button><button class="btn ghost danger" data-a="del">Foto wissen</button></div>`;
    row.querySelector('img').src=photoURL(p);
    row.querySelectorAll('input').forEach(inp=>{ inp.value=p[inp.dataset.l]||''; inp.addEventListener('change',async()=>{ p[inp.dataset.l]=inp.value.trim().slice(0,30); await putPhoto(p); }); });
    const gsel=row.querySelector('[data-groep]');
    [['','geen'],['familie','Familie'],['knuffels','Knuffels en speelgoed'],['dieren','Dieren'],['eten','Eten'],['spullen','Spullen in huis']].forEach(([v,l])=>{ const o=document.createElement('option'); o.value=v; o.textContent=l; gsel.appendChild(o); });
    gsel.value=p.groep||''; gsel.addEventListener('change',async()=>{ p.groep=gsel.value; await putPhoto(p); });
    const sel=row.querySelector('[data-link]');
    const opties=[['','geen'],['p_nl','Startscherm: '+S.names.nl],['p_ru','Startscherm: '+S.names.ru],...ANIMALS.map(a=>[a.key,'Dier: '+P[a.key].nl]),...SHAPES.map(x=>[x.key,'Vorm: '+P[x.key].nl]),...COLOR_GAME.map(c=>[c.key,'Kleur: '+P[c.key].nl]),...OPPOSITES.flat().map(o=>[o.key,'Tegenstelling: '+P[o.key].nl])];
    opties.forEach(([v,l])=>{ const o=document.createElement('option'); o.value=v; o.textContent=l; sel.appendChild(o); });
    sel.value=p.link||'';
    sel.addEventListener('change',async()=>{ p.link=sel.value; await putPhoto(p); refreshPlayers(); renderPhotos(); });
    ['nl','ru'].forEach(l=>{
      if(clips.has(l+':photo_'+p.id)) row.querySelector(`[data-a=rec-${l}]`).textContent='🎙 '+l.toUpperCase()+' ✓';
      if(clips.has(l+':verhaal_'+p.id)) row.querySelector(`[data-a=recv-${l}]`).textContent='🎙 '+l.toUpperCase()+' ✓';
    });
    row.addEventListener('click',async ev=>{
      const a=ev.target.dataset && ev.target.dataset.a; if(!a) return;
      if(a==='del'){ if(confirm('Deze foto wissen?')){ await delPhoto(p.id); renderPhotos(); } return; }
      const [kind,l]=a.split('-');
      const key = (kind==='recv'||kind==='playv') ? 'verhaal_'+p.id : 'photo_'+p.id;
      if(kind==='play'||kind==='playv'){ ensureAC(); say([key],l); return; }
      if(kind==='rec'||kind==='recv'){ await recordInto(l+':'+key, ev.target, kind==='recv'?12000:6000); renderPhotos(); }
    });
    list.appendChild(row);
  });
}
async function recordInto(id,btn,maxMs){
  if(phRec){ phRec.stop(); return; }
  stopAudio(); btn.textContent='⏹ Spreek nu'; btn.classList.add('recording');
  const mijn=new Recorder(); phRec=mijn; let blob=null;
  try{ blob=await mijn.start(null,maxMs); }catch(err){ btn.classList.remove('recording'); alert(micError(err)); return; }
  finally{ if(phRec===mijn) phRec=null; }
  btn.classList.remove('recording'); if(!blob) return;
  const wav=await toWav(blob); if(!wav){ alert('Ik hoorde niets. Probeer het nog eens.'); return; }
  try{ await putClip(id,wav,true); }catch(e){ alert('Opslaan mislukt. Is de opslag vol?'); return; } askPersist(); await playBlob(wav);
}

/* ---------- Microfoontest ---------- */
$('#s-mic-btn').addEventListener('click',async()=>{
  const out=$('#s-diag'); out.textContent='Microfoon wordt gestart. Zeg iets na de piep...';
  const r=new Recorder(); let blob=null, err=null, niveau=0;
  ensureAC(); SFX.blip(6);
  try{ blob=await r.start(l=>{ niveau=Math.max(niveau,l); },3000); }catch(e){ err=e; }
  const regels=['Versie: '+VERSION,'Browser: '+(isSafari?'Safari':'anders'),'Beveiligde verbinding: '+(window.isSecureContext?'ja':'nee'),
    'Opnemen mogelijk: '+(window.MediaRecorder?'ja':'nee'),'Formaat: '+(r.mime||'standaard'),
    'iOS audio-sessie: '+(navigator.audioSession?navigator.audioSession.type:'niet ondersteund')];
  if(err){ regels.push('Resultaat: MISLUKT ('+(err.name||'fout')+')'); regels.push(micError(err)); out.textContent=regels.join('\n'); return; }
  regels.push('Hoogste niveau: '+Math.round(niveau*100)+'%');
  const a=blob?await analyzeWav(blob):null;
  regels.push('Resultaat: '+(a?`gelukt, ${(a.durMs/1000).toFixed(1)} s opgenomen`:'opname leeg of stil'));
  if(a && a.warn.length) regels.push('Let op: '+a.warn.join(' '));
  out.textContent=regels.join('\n');
  if(a) playBlob(a.blob);
});

/* ---------- Geluidstest ---------- */
$('#s-diag-btn').addEventListener('click',async()=>{
  unlockAudio(); ensureAC(); SFX.chime();
  const out=$('#s-diag'); out.textContent='Bezig met testen...';
  await voicesReady();
  const lang=S.lang;
  await speak(lang==='ru'?'Привет! Это проверка звука.':'Hallo! Dit is een geluidstest.',lang);
  await new Promise(r=>setTimeout(r,400));
  const vs=voicesFor(lang).slice(0,4).map(v=>v.name+(v.localService?'':' (online)')).join(', ');
  const lines=[
    'Versie: '+VERSION,
    'Taal van de speler: '+(lang==='ru'?'Russisch':'Nederlands'),
    'Pling-geluid (AudioContext): '+(ac?ac.state:'niet beschikbaar'),
    'iOS audio-sessie: '+(navigator.audioSession?navigator.audioSession.type:'niet ondersteund'),
    'Spraak in browser: '+(('speechSynthesis' in window)?'ja':'nee'),
    'Stemmen totaal: '+voices.length,
    'Stemmen voor deze taal: '+(vs||'geen'),
    'Laatste uitspraak: '+(lastSpeech?`stem ${lastSpeech.voice}, gestart ${lastSpeech.started?'ja':'nee'}${lastSpeech.error?', fout '+lastSpeech.error:''}`:'niet geprobeerd'),
    'Eigen opnames voor deze taal: '+countDone(lang)+' van '+ALL_KEYS.length
  ];
  out.textContent=lines.join('\n');
});

/* ---------- Losse audiobestanden voor Home Assistant ---------- */
const CRC=(()=>{ const t=new Uint32Array(256); for(let i=0;i<256;i++){ let c=i; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; t[i]=c>>>0; } return t; })();
function crc32(u8){ let c=0xFFFFFFFF; for(let i=0;i<u8.length;i++) c=CRC[(c^u8[i])&0xFF]^(c>>>8); return (c^0xFFFFFFFF)>>>0; }
function makeZip(files){
  const enc=new TextEncoder(), parts=[], central=[]; let off=0;
  const num=(n,b)=>{ const a=new Uint8Array(b); for(let i=0;i<b;i++) a[i]=(n>>>(8*i))&255; return a; };
  for(const f of files){
    const name=enc.encode(f.name), data=f.data, c=crc32(data);
    const lh=[enc.encode('PK\x03\x04'),num(20,2),num(0,2),num(0,2),num(0,2),num(0,2),num(c,4),num(data.length,4),num(data.length,4),num(name.length,2),num(0,2),name];
    lh.forEach(x=>parts.push(x)); parts.push(data);
    const lhLen=lh.reduce((a,x)=>a+x.length,0);
    central.push([enc.encode('PK\x01\x02'),num(20,2),num(20,2),num(0,2),num(0,2),num(0,2),num(0,2),num(c,4),num(data.length,4),num(data.length,4),num(name.length,2),num(0,2),num(0,2),num(0,2),num(0,2),num(0,4),num(off,4),name]);
    off+=lhLen+data.length;
  }
  const cstart=off; let clen=0;
  central.forEach(cd=>cd.forEach(x=>{ parts.push(x); clen+=x.length; }));
  [enc.encode('PK\x05\x06'),num(0,2),num(0,2),num(files.length,2),num(files.length,2),num(clen,4),num(cstart,4),num(0,2)].forEach(x=>parts.push(x));
  return new Blob(parts,{type:'application/zip'});
}
$('#s-audio').addEventListener('click',async()=>{
  const files=[];
  for(const [k,b] of clips){
    const m=/^(nl|ru):(.+)$/.exec(k); if(!m) continue;
    const ext = (b.type||'').includes('wav') ? 'wav' : 'webm';
    files.push({name:`${m[1]}-${m[2]}.${ext}`, data:new Uint8Array(await b.arrayBuffer())});
  }
  if(!files.length){ alert('Er zijn nog geen opnames.'); return; }
  const lijst=files.map(f=>f.name).sort().join('\n');
  files.push({name:'bestanden.txt',data:new TextEncoder().encode(lijst+'\n')});
  const a=document.createElement('a'); a.href=URL.createObjectURL(makeZip(files));
  a.download='pip-audio.zip'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),5000);
});

/* ---------- Back-up ---------- */
function blobToDataURL(b){ return new Promise((res,rej)=>{ const r=new FileReader(); r.onload=()=>res(r.result); r.onerror=()=>rej(r.error); r.readAsDataURL(b); }); }
function dataURLToBlob(u){
  const m=/^data:((?:audio|image)\/[\w.+-]+)?((?:;[\w=.+-]+)*);base64,([A-Za-z0-9+/=]+)$/.exec(u);
  if(!m) throw new Error('ongeldige opname in back-up');
  const bin=atob(m[3]), arr=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) arr[i]=bin.charCodeAt(i);
  return new Blob([arr],{type:m[1]||'audio/wav'});
}
async function photosOut(){ const o=[]; for(const p of [...PHOTOS,...FIGS]) o.push({id:p.id,nl:p.nl,ru:p.ru,link:p.link||'',groep:p.groep||'',created:p.created,data:await blobToDataURL(p.blob)}); return o; }
async function photosIn(list,seen,fileTime){
  const phTime=store.get('phTime',{});
  let n=0; if(!Array.isArray(list)) return 0;
  for(const ph of list.slice(0,300)){
    if(!ph || !/^[a-z0-9]{4,24}$/.test(ph.id||'') || typeof ph.data!=='string' || !/^data:image\/(jpeg|png|webp);base64,/.test(ph.data)) continue;
    if(seen && (phTime[ph.id]||0) > fileTime) continue;   // hier gewist of aangepast na het maken van het bestand
    const h=strHash(ph.data+'|'+(ph.nl||'')+'|'+(ph.ru||'')+'|'+(ph.link||'')+'|'+(ph.groep||''));
    if(seen && seen['photo:'+ph.id]===h && (PHOTOS.some(x=>x.id===ph.id)||FIGS.some(x=>x.id===ph.id))) continue;
    try{ await putPhoto({id:ph.id,nl:String(ph.nl||'').slice(0,30),ru:String(ph.ru||'').slice(0,30),link:String(ph.link||'').slice(0,20),groep:String(ph.groep||'').slice(0,12),created:+ph.created||Date.now(),blob:dataURLToBlob(ph.data)},!!seen); if(seen) seen['photo:'+ph.id]=h; n++; }catch(e){}
  }
  return n;
}
$('#s-share-voices').addEventListener('click',async()=>{
  if(!clips.size && !PHOTOS.length && !FIGS.length){ alert('Er zijn nog geen opnames.'); return; }
  const out={app:'pip-leerapp',version:1,kind:'stemmen',created:new Date().toISOString(),clips:{}};
  for(const [k,b] of clips) out.clips[k]=await blobToDataURL(b);
  out.photos=await photosOut();
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));
  a.download='stemmen.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),5000);
  const info=store.get('voiceSyncInfo',{})||{}; info.fileAt=Date.now(); info.at=Date.now(); store.set('voiceSyncInfo',info); renderSyncWarn();
});
$('#s-export').addEventListener('click',async()=>{
  const out={app:'pip-leerapp',version:1,created:new Date().toISOString(),settings:{child:S.child,names:S.names},stats:STATS,stars:STARS,clips:{}};
  for(const [k,b] of clips) out.clips[k]=await blobToDataURL(b);
  out.photos=await photosOut();
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([JSON.stringify(out)],{type:'application/json'}));
  a.download=`pip-backup-${today()}.json`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(a.href),5000);
});
$('#s-import').addEventListener('click',()=>$('#s-file').click());
$('#s-file').addEventListener('change',async e=>{
  const f=e.target.files[0]; e.target.value=''; if(!f) return;
  if(f.size>80*1024*1024){ alert('Bestand is te groot.'); return; }
  try{
    const j=JSON.parse(await f.text());
    if(j.app!=='pip-leerapp' && !/^[a-z]+-leerapp$/.test(j.app||'')) throw new Error('dit is geen back-up van deze app');
    let n=0;
    for(const [k,v] of Object.entries(j.clips||{})){
      if(!validClipKey(k)||typeof v!=='string') continue;
      await putClip(k,dataURLToBlob(v)); n++;
    }
    n+=await photosIn(j.photos,null);
    if(j.app==='pip-leerapp'){
      if(j.settings && typeof j.settings.child==='string'){ S.child=j.settings.child.slice(0,20); }
      if(j.settings && j.settings.names){ ['nl','ru'].forEach(l=>{ if(typeof j.settings.names[l]==='string') S.names[l]=j.settings.names[l].slice(0,20); }); }
      saveS(); refreshPlayers();
      if(j.stats && typeof j.stats==='object' && confirm('Ook de voortgang uit de back-up overnemen?')){
        Object.entries(j.stats).forEach(([k,v])=>{ if(/^(nl|ru)\|[a-z0-9_|]+$/.test(k) && v && Number.isFinite(v.ok) && Number.isFinite(v.miss)) STATS[k]={ok:v.ok|0,miss:v.miss|0,last:v.last|0,box:v.box|0,due:v.due|0}; });
        store.set('stats',STATS); if(Number.isFinite(j.stars)){ STARS=Math.max(STARS,j.stars|0); store.set('stars',STARS); $('#star-count').textContent=STARS; }
      }
    }
    askPersist(); alert(n+' opnames teruggezet.'); renderSettings();
  }catch(err){ alert('Terugzetten mislukt: '+err.message); }
});

/* =========================================================
   Peuterproof en opstart
   ========================================================= */
document.addEventListener('contextmenu',e=>e.preventDefault());
document.addEventListener('gesturestart',e=>e.preventDefault());
document.addEventListener('dblclick',e=>e.preventDefault(),{passive:false});
/* Updates: zoek bij elke start en bij terugkeren naar de app naar een nieuwe versie.
   Is die er, dan ververst de app zichzelf zodra ze niet midden in een spel zit. */
if('serviceWorker' in navigator && window.isSecureContext){
  const hadSW=!!navigator.serviceWorker.controller;
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(reg=>{
    reg.update().catch(()=>{});
    document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') reg.update().catch(()=>{}); });
  }).catch(e=>console.warn('sw',e));
  navigator.serviceWorker.addEventListener('controllerchange',()=>{
    if(!hadSW || state.herladen) return; state.herladen=true;
    if(!state.game && $('#parent').hidden) location.reload(); else state.reloadNaSpel=true;   // nooit midden in een spel of opname
  });
}
refreshPlayers(); pipIn('#pip-start'); wereld(); if(Date.now()<store.get('slaapTot',0)) setTimeout(()=>slaapScherm(true),0); setInterval(wereld,600000); wakker();
['#pip-home','#pip-start'].forEach(x=>$(x).addEventListener('pointerdown',e=>{ e.preventDefault(); pipKietel(x); }));
/* ---------- Stemmen automatisch ophalen van Home Assistant (stemmen.json naast de app) ---------- */
function strHash(t){ let h=5381; for(let i=0;i<t.length;i+=3) h=((h*33)^t.charCodeAt(i))>>>0; return t.length+'-'+h.toString(36); }
async function syncVoices(){
  let j;
  let merk='';
  try{
    /* Eerst alleen vragen of het bestand is veranderd; het hele bestand ophalen kost tientallen MB */
    const stop=new AbortController(), t=setTimeout(()=>stop.abort(),8000);
    const kop=await fetch('stemmen.json',{method:'HEAD',cache:'no-store',signal:stop.signal}); clearTimeout(t);
    if(kop.status===404) return;
    if(kop.ok){ const e=kop.headers.get('etag')||kop.headers.get('last-modified'); if(e) merk=VERSION+'|'+e+'|'+(kop.headers.get('content-length')||''); }
    if(merk && merk===store.get('voiceMerk','') && clips.size){ const inf=store.get('voiceSyncInfo',null); if(inf){ inf.at=Date.now(); store.set('voiceSyncInfo',inf); } return; }
    const r=await fetch('stemmen.json',{cache:'no-cache'}); if(!r.ok) return; j=await r.json();
  }catch(e){ return; }
  if(!j || j.app!=='pip-leerapp' || !j.clips || typeof j.clips!=='object') return;
  const seen=store.get('voiceSync',{}), recTime=store.get('recTime',{}); const fileTime=Date.parse(j.created||'')||0; let n=0, mis=0;
  for(const [k,v] of Object.entries(j.clips)){
    if(!validClipKey(k) || typeof v!=='string') continue;
    const h=strHash(v);
    if(seen[k]===h && clips.has(k)) continue;
    if((recTime[k]||0) > fileTime) continue;  // hier later opgenomen of gewist, niet terugzetten
    try{ await putClip(k,dataURLToBlob(v)); seen[k]=h; n++; }catch(e){ mis++; console.warn('sync',k,e); }
  }
  n+=await photosIn(j.photos,seen,fileTime);
  if(merk && !mis) store.set('voiceMerk',merk);
  store.set('voiceSync',seen); store.set('voiceSyncInfo',{at:Date.now(),fileAt:fileTime,total:Object.keys(j.clips).length,new:n});
  if(n){ askPersist(); if($('#s-home').classList.contains('active') && $('#parent').hidden) goHome(); }
}
/* Eenmalig: bestaande foto's op dit apparaat gelden als actueel, zodat een ouder bestand ze niet overschrijft */
function fotoTijden(){ if(store.get('phTimeV1',false)) return; [...PHOTOS,...FIGS].forEach(p=>stempel('phTime',p.id)); store.set('phTimeV1',true); }
/* ---------- Elke opname vanzelf bewaren in Home Assistant ----------
   opslag.txt is een logboek waar alleen bij wordt geschreven. Een nieuwe opname komt eronder, de oude blijft staan.
   Regel: PIP1|soort|sleutel|tijd|deel|aantal|inhoud. Elk apparaat leest alleen wat er sinds de vorige keer bij kwam. */
const OPS_STUK=170000; let opsT=0, opsBezig=false, opsKan=false;
function opsPlan(ms){ clearTimeout(opsT); opsT=setTimeout(syncOpslag,ms); }
async function opsLees(){
  const kop=await fetch('opslag.txt',{method:'HEAD',cache:'no-store'}); if(!kop.ok){ opsKan=false; return 0; } opsKan=true;
  const maat=+kop.headers.get('content-length')||0; let pos=store.get('opsPos',0), n=0; if(pos>maat){ pos=0; store.set('opsAf',{}); } if(!maat) return 0;
  const af=store.get('opsAf',{}), delen=new Map(), rt=store.get('recTime',{});
  while(pos<maat){
    const eind=Math.min(maat,pos+3000000)-1, r=await fetch('opslag.txt',{cache:'no-store',headers:{Range:`bytes=${pos}-${eind}`}}); if(!r.ok) break;
    let buf=new Uint8Array(await r.arrayBuffer()); if(r.status===200) buf=buf.subarray(pos);
    const tot=buf.lastIndexOf(10); if(tot<0) break;
    const stuk=new TextDecoder().decode(buf.subarray(0,tot)); let plek=pos;
    for(const regel of stuk.split('\n')){
      const hier=plek; plek+=regel.length+1; if(!regel.startsWith('PIP1|')) continue; const v=regel.trim().split('|'); if(v.length!==7) continue;
      const [,soort,id,ts,i,aantal,data]=v, t=+ts, N=+aantal; if(!Number.isFinite(t)||!(N>=1&&N<=200)) continue;
      if(soort==='inst'){ try{ neemInst(JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(data),c=>c.charCodeAt(0))))); }catch(e){} continue; }
      if(!['clip','weg','ai','basis'].includes(soort)||!validClipKey(id)) continue;
      if(soort==='weg'){ if(t>(af[id]||0)) af[id]=t; if(t>(rt[id]||0)){ rt[id]=t; if(clips.has(id)){ clips.delete(id); await tx('readwrite',st=>st.delete(id)); n++; } } continue; }
      const m=soort+'|'+id+'|'+t; let d=delen.get(m); if(!d){ d={van:hier,s:[],N}; delen.set(m,d); } d.s[+i]=data; if(d.s.filter(x=>x!==undefined).length<N) continue; delen.delete(m);
      try{
        const ruw=Uint8Array.from(atob(d.s.join('')),c=>c.charCodeAt(0)), mp3=!(ruw[0]===82&&ruw[1]===73), blob=new Blob([ruw],{type:mp3?'audio/mpeg':'audio/wav'});
        if(soort!=='clip'){ const M=soort==='ai'?AI:BASIS; await tx('readwrite',st=>st.put(blob,id),soort); M.set(id,blob); n++; continue; }
        if(t>(af[id]||0)) af[id]=t; if(t<=(rt[id]||0)) continue; rt[id]=t; await tx('readwrite',st=>st.put(blob,id)); clips.set(id,blob); n++;
      }catch(e){ console.warn('opslag',e); }
    }
    pos+=tot+1;
  }
  /* Een opname die nog binnenkomt, wordt de volgende keer vanaf het begin gelezen */
  const open=[...delen.values()].map(d=>d.van); if(open.length && Date.now()-store.get('opsOpen',0)>600000){ store.set('opsOpen',Date.now()); pos=Math.min(pos,...open); }
  const nu=store.get('recTime',{}); Object.entries(rt).forEach(([k,t])=>{ if(!(nu[k]>t)) nu[k]=t; }); store.set('recTime',nu); store.set('opsAf',af); store.set('opsPos',pos); return n;
}
function opsMis(){ const af=store.get('opsAf',{}), rt=store.get('recTime',{}); return { clip:[...clips.keys()].filter(k=>!(af[k]>=(rt[k]||1))), weg:Object.keys(rt).filter(k=>!clips.has(k)&&af[k]&&af[k]<rt[k]) }; }
const opsStuur=r=>fetch('/api/webhook/'+LOKAAL.opslag,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({app:'pip-opslag',r})}).then(x=>{ if(!x.ok) throw new Error('webhook '+x.status); });
async function syncOpslag(){
  if(opsBezig) return; if(state.game){ opsPlan(60000); return; } opsBezig=true;
  try{
    let n=await opsLees(); const mis=opsMis(), rt=store.get('recTime',{});
    if(opsKan && LOKAAL.opslag && (mis.clip.length||mis.weg.length)){
      for(const id of mis.weg) await opsStuur(`PIP1|weg|${id}|${rt[id]}|0|1|-`);
      for(const id of mis.clip){
        const b=clips.get(id); if(!b||b.size>8000000) continue; const t=rt[id]||(rt[id]=Date.now()-1); store.set('recTime',Object.assign(store.get('recTime',{}),{[id]:t}));
        const u=new Uint8Array(await b.arrayBuffer()); let bin=''; for(let i=0;i<u.length;i+=32768) bin+=String.fromCharCode.apply(null,u.subarray(i,i+32768)); const d=btoa(bin), N=Math.ceil(d.length/OPS_STUK);
        for(let i=0;i<N;i++) await opsStuur(`PIP1|clip|${id}|${t}|${i}|${N}|${d.slice(i*OPS_STUK,(i+1)*OPS_STUK)}`);
        if(state.game){ opsPlan(60000); break; } renderOpslag();
      }
      await new Promise(r=>setTimeout(r,1500)); n+=await opsLees();
    }
    /* Een ingeladen AI-stem gaat ook naar de andere apparaten */
    if(opsKan && LOKAAL.opslag){ let rij=store.get('aiStuur',[]); const t0=store.get('aiTijd',Date.now()); while(rij.length && !state.game){ const [srt,id]=rij[0].split('|'), b=(srt==='ai'?AI:BASIS).get(id); if(b){ const d=btoa(String.fromCharCode(...new Uint8Array(await b.arrayBuffer()))), N=Math.ceil(d.length/OPS_STUK); for(let i=0;i<N;i++) await opsStuur(`PIP1|${srt}|${id}|${t0}|${i}|${N}|${d.slice(i*OPS_STUK,(i+1)*OPS_STUK)}`); } rij=rij.slice(1); store.set('aiStuur',rij); } if(rij.length) opsPlan(60000); }
    store.set('opsInfo',{at:Date.now(),kan:opsKan}); if(n) askPersist();
  }catch(e){ console.warn('opslag',e); }
  opsBezig=false; renderOpslag(); renderSyncWarn();
}
function renderOpslag(){
  const b=$('#p-ops'); if(!b) return; const inf=store.get('opsInfo',null), mis=opsMis(), tot=clips.size, over=mis.clip.length; b.className='opslag'+(!inf||!inf.kan?' uit':over?' bezig':' goed');
  b.textContent = !inf||!inf.kan ? 'Home Assistant is nu niet bereikbaar. Je opnames staan veilig op dit apparaat en gaan vanzelf mee zodra het weer lukt.' : over ? `${tot-over} van ${tot} opnames bewaard in Home Assistant. De rest volgt vanzelf.` : tot ? `Alle ${tot} opnames zijn bewaard in Home Assistant en verschijnen op jullie andere apparaten.` : 'Nog geen opnames. Alles wat je inspreekt, wordt vanzelf bewaard in Home Assistant.';
}
function neemInst(j){
  if(!j||typeof j!=='object') return; const nieuw=Object.assign({},LOKAAL); ['webhook','opslag'].forEach(k=>{ if(/^[\w-]{8,80}$/.test(j[k]||'')) nieuw[k]=j[k]; });
  ['child','childRu'].forEach(k=>{ if(typeof j[k]==='string') nieuw[k]=j[k].trim().slice(0,20); });
  Object.assign(LOKAAL,nieuw); store.set('lokaal',nieuw); ['child','childRu'].forEach(k=>{ if(!S[k] && nieuw[k]){ S[k]=nieuw[k]; saveS(); } });
}
async function haalLokaal(){
  try{
    const r=await fetch('instellingen.json',{cache:'no-store'}); if(!r.ok) return; const j=await r.json(); if(!j||typeof j!=='object') return;
    neemInst(j);
  }catch(e){}
}
haalLokaal();
loadClips().then(loadAi).then(loadPhotos).then(fotoTijden).then(refreshPlayers).then(loadKid).then(syncVoices).then(syncAi).then(syncBasis).then(syncOpslag);
addEventListener('online',()=>opsPlan(4000)); document.addEventListener('visibilitychange',()=>{ if(!document.hidden) opsPlan(8000); });
window.__pip={polijst,analyzeWav,NAAMZIN,sayPrompt,dagKeuze,dagBoeken,VERHALEN,verhaal,BASIS,syncBasis,syncOpslag,opsMis,golf,hulp,P,ALL_KEYS,txt,eindeRitueel,opdracht,slaapScherm,taalWeek,AI,syncAi,giveRound,verstopRonde,syncVoices,store,delClip,putClip,state,S,clips,KID,PHOTOS:()=>PHOTOS,putPhoto,sendReport,say,goHome,startGame,openParent,finishSession,toWav};
})();
