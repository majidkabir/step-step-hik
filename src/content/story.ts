// Every word in the game. English, Danish, Persian; each written for itself. docs/STORY.md says why.
export type Lang = 'en' | 'da' | 'fa';
export type T = readonly [en: string, da: string, fa: string];
/** her: a yellow slip from the house. him: a scrap from Hik. artist: pencil on the page itself. door, preben, cone: said aloud, by whoever it is. */
export type Who = 'her' | 'him' | 'artist' | 'door' | 'preben' | 'cone';
export interface Slip { who: Who; t: T }

export const SLIPS: readonly (readonly Slip[])[] = [
  [ // 1. Our street
    { who: 'her', t: ['If you find this, stay where you are. I am looking for you.', 'Hvis du finder den her, så bliv, hvor du er. Jeg leder efter dig.', 'اگه اینو پیدا کردی همون‌جا بمون. دارم دنبالت می‌گردم.'] },
    { who: 'him', t: ['I stayed. Then I had a hiccup.', 'Jeg blev. Så hikkede jeg.', 'موندم. بعد سکسکه‌م گرفت.'] },
    { who: 'her', t: ['I have asked the bin about you. It says you are very polite.', 'Jeg har spurgt skraldespanden om dig. Den siger, du er meget høflig.', 'سراغتو از سطل گرفتم. می‌گه خیلی مؤدبی.'] },
    { who: 'him', t: ['The bin says you asked about me. What did you want to know?', 'Skraldespanden siger, du har spurgt til mig. Hvad ville du vide?', 'سطل می‌گه سراغمو گرفتی. چی می‌خواستی بدونی؟'] },
    { who: 'her', t: ['They ask me what you look like. Pink, I say. One shoe. A hat that isn’t a hat.', 'De spørger, hvordan du ser ud. Lyserød, siger jeg. Én sko. En hat, der ikke er en hat.', 'می‌پرسن چه شکلیه. می‌گم صورتی. یه لنگه کفش. یه کلاه که کلاه نیست.'] },
    { who: 'him', t: ['They ask me what you look like. A house, I say.', 'De spørger, hvordan du ser ud. Som et hus, siger jeg.', 'می‌پرسن چه شکلیه. می‌گم شکل خونه.'] },
    { who: 'her', t: ['They also ask what you are called. I said I would get back to them.', 'De spørger også, hvad du hedder. Jeg sagde, at jeg ville vende tilbage.', 'اسمتم می‌پرسن. گفتم بعداً خبرتون می‌کنم.'] },
    { who: 'preben', t: ['Evening. A house just went by. Lovely manners.', 'Godaften. Der gik lige et hus forbi. Meget velopdragent.', 'شب بخیر. الان یه خونه رد شد. خیلی باادب بود.'] },
    { who: 'him', t: ['Preben says you looked worried. I told him that’s just the gutters.', 'Preben siger, du så bekymret ud. Jeg sagde, det bare er tagrenden.', 'هوشنگ‌خان می‌گه نگران بودی. گفتم نه، ناودونش اون شکلیه.'] },
    { who: 'her', t: ['I left the light on, so that you can find me. It is on me. I see now that this was not thought through.', 'Jeg har ladet lyset være tændt, så du kan finde mig. Det sidder på mig. Det var ikke helt gennemtænkt.', 'چراغو روشن گذاشتم که پیدام کنی. چراغ رو خودمه. الان می‌فهمم فکرشو نکرده بودم.'] },
  ],
  [ // 2. Nearly our street
    { who: 'door', t: ['“Who is it?”\n“Hik.”\n“Bless you.”', '“Hvem er det?”\n“Hik.”\n“Prosit.”', '«کیه؟»\n«هیک.»\n«عافیت باشه.»'] },
    { who: 'her', t: ['Every house here says it is number seven. I said, so am I. It went very quiet.', 'Alle husene her siger, de er nummer syv. Det er jeg også, sagde jeg. Så blev der stille.', 'این‌جا همه‌ی خونه‌ها می‌گن پلاک هفتن. گفتم منم هستم. همه ساکت شدن.'] },
    { who: 'him', t: ['Eleven doors have asked who it is. I told them. They all said bless you.', 'Elleve døre har spurgt, hvem det er. Jeg sagde det. De sagde alle sammen prosit.', 'یازده تا در پرسیدن کیه. گفتم. همه گفتن عافیت باشه.'] },
    { who: 'her', t: ['They say somebody rang the bell and sneezed.', 'De siger, der var en, der ringede på og nyste.', 'می‌گن یکی زنگ زده و عطسه کرده.'] },
    { who: 'him', t: ['One of them has your colour. None of them has your stairs.', 'Et af dem har din farve. Ingen af dem har din trappe.', 'یکیشون هم‌رنگ توئه. هیچ‌کدوم پله‌های تو رو ندارن.'] },
    { who: 'her', t: ['A house asked if I had lost something. No, I said. Someone.', 'Et hus spurgte, om jeg havde tabt noget. Nej, sagde jeg. Nogen.', 'یه خونه پرسید چیزی گم کردی؟ گفتم چیزی نه. کسی.'] },
    { who: 'him', t: ['I have been offered a bed, a sofa and a cat. I said, I’ve got a house. It’s just out.', 'Jeg er blevet tilbudt en seng, en sofa og en kat. Jeg har et hus, sagde jeg. Det er bare ude.', 'بهم تخت دادن، مبل دادن، گربه دادن. گفتم من خونه دارم. فقط رفته بیرون.'] },
    { who: 'her', t: ['I told them you hum when you look for your keys. They said that’s not a name.', 'Jeg fortalte, at du nynner, når du leder efter dine nøgler. De sagde, at det ikke er et navn.', 'گفتم وقتی دنبال کلیدش می‌گرده زیر لب آواز می‌خونه. گفتن این که اسم نشد.'] },
    { who: 'him', t: ['Everybody here has a nameplate. What does ours say?', 'Alle har et navneskilt her. Hvad står der på vores?', 'این‌جا همه رو درشون اسم دارن. رو در ما چی نوشته؟'] },
    { who: 'her', t: ['There is a nameplate on my door. It has been empty since you moved in. I thought you would do it yourself.', 'Der er et navneskilt på min dør. Det har været tomt, siden du flyttede ind. Jeg troede, du selv ville gøre det.', 'رو درم یه پلاک اسم هست. از وقتی اومدی خالیه. فکر کردم خودت پرش می‌کنی.'] },
  ],
  [ // 3. The hat's family
    { who: 'him', t: ['It turns out my hat has family. I didn’t know it had anybody.', 'Min hat har familie her. Jeg vidste ikke, den havde nogen.', 'معلوم شد کلاهم فامیل داره. خبر نداشتم کسی رو داره.'] },
    { who: 'cone', t: ['“Kurt! Look how tall you’ve got! And who is that under you?”', '“Kurt! Hvor er du blevet stor! Og hvem er det, du har under dig?”', '«قندعلی! ماشالا چه قدی کشیدی! اون کیه زیرت؟»'] },
    { who: 'him', t: ['The hat is called Kurt. Eleven years, and it never said.', 'Hatten hedder Kurt. Elleve år, og den har ikke sagt noget.', 'اسم کلاهم قندعلیه. یازده سال رو سرم بود و هیچی نگفت.'] },
    { who: 'her', t: ['I can hear a party. I won’t come in. It’s the floor I’m thinking of.', 'Jeg kan høre en fest. Jeg går ikke med ind. Jeg tænker på gulvet.', 'صدای مهمونی میاد. من تو نمیام. به فکر کفِ زمینم.'] },
    { who: 'him', t: ['There were name cards on the table. Grandmother. Auntie. Kurt. Mine said “and guest”.', 'Der var bordkort. Bedstemor. Tante. Kurt. På mit stod der “med følge”.', 'رو میز کارت اسم گذاشته بودن. مامان‌بزرگ. خاله. قندعلی. مال من نوشته بود «و همراه».'] },
    { who: 'her', t: ['If you are at the party, eat something. I’m not cross. I’m just outside.', 'Hvis du er til festen, så spis noget. Jeg er ikke sur. Jeg står bare udenfor.', 'اگه تو مهمونی‌ای یه چیزی بخور. ناراحت نیستم. فقط بیرونم.'] },
    { who: 'cone', t: ['“Lovely fellow, that one under Kurt.”', '“Flink fyr, ham der under Kurt.”', '«چه آدم خوبیه، اونی که زیر قندعلیه.»'] },
    { who: 'him', t: ['They sang for Kurt. Everybody knew his name. It is a funny feeling, holding up a hat.', 'De sang for Kurt. Alle kunne hans navn. Det er en underlig følelse at holde en hat oppe.', 'برای قندعلی خوندن. همه اسمشو بلد بودن. حس عجیبیه، زیر کلاه بودن.'] },
    { who: 'her', t: ['I have put up a notice. It says MISSING. Then there is a gap. Then it says PLEASE.', 'Jeg har hængt en seddel op. Der står SAVNET. Så er der et hul. Så står der VÆR SØD.', 'یه آگهی زدم. نوشته گم شده. بعدش جاش خالیه. بعدش نوشته تو رو خدا.'] },
    { who: 'him', t: ['There is a notice on the fence. Somebody is missing, and they don’t even know his name. Poor man.', 'Der hænger en seddel på hegnet. Der er en, der er savnet, og de ved ikke engang, hvad han hedder. Stakkels mand.', 'یه آگهی رو نرده بود. یکی گم شده، حتی اسمشم نمی‌دونن. بنده خدا.'] },
  ],
  [ // 4. The margin
    { who: 'artist', t: ['who is this?', 'hvem er det her?', 'این کیه؟'] },
    { who: 'him', t: ['Everything here has its name beside it. Bin. Lamp. There is an arrow at me, too. It says “?”.', 'Alting her har sit navn ved siden af sig. Skraldespand. Lygte. Der er også en pil hen til mig. Der står “?”.', 'این‌جا کنار هر چی اسمشو نوشتن. سطل. چراغ. یه فلش هم سمت منه. نوشته «؟».'] },
    { who: 'her', t: ['I have gone over the edge of the paper. It is so quiet here. Somebody far away says something, every third step.', 'Jeg er gået ud over kanten af papiret. Her er så stille. Langt væk er der en, der siger noget. For hvert tredje skridt.', 'از لبه‌ی کاغذ رد شدم. چقدر ساکته. یکی اون دورها هر سه قدم یه چیزی می‌گه.'] },
    { who: 'him', t: ['The artist is rubbing out. He begins with whatever has no name.', 'Tegneren visker ud. Han begynder med det, der ikke har noget navn.', 'نقاش داره پاک می‌کنه. از چیزایی شروع کرده که اسم ندارن.'] },
    { who: 'her', t: ['Step, step, and then a word. What is it you keep saying?', 'Trin, trin, og så et ord. Hvad er det, du bliver ved med at sige?', 'قدم، قدم، بعد یه کلمه. چی داری می‌گی هی؟'] },
    { who: 'him', t: ['I’m not saying anything. It’s only the hiccups. I have always had them.', 'Jeg siger ikke noget. Det er bare hikke. Det har jeg altid haft.', 'چیزی نمی‌گم. سکسکه‌ست. همیشه داشتم.'] },
    { who: 'artist', t: ['milk, liver pâté, find out who he is', 'mælk, leverpostej, find ud af hvem han er', 'شیر، کتلت، بپرس این کیه'] },
    { who: 'him', t: ['I found the first drawing of me. Under it, it said “untitled”.', 'Jeg fandt den første tegning af mig. Nedenunder stod der “uden titel”.', 'اولین نقاشیمو پیدا کردم. زیرش نوشته بود «بی‌نام».'] },
    { who: 'her', t: ['Keep away from the edge. Say it once more. I will stand still.', 'Hold dig fra kanten. Sig det en gang til. Jeg står stille.', 'نرو لب کاغذ. یه بار دیگه بگو. من تکون نمی‌خورم.'] },
    { who: 'him', t: ['If you find this page and I’m not on it: I was the pink one.', 'Hvis du finder den her side, og jeg ikke er på den: Det var mig, der var den lyserøde.', 'اگه این صفحه رو پیدا کردی و من توش نبودم: اون صورتیه من بودم.'] },
  ],
  [ // 5. Tomorrow
    { who: 'her', t: ['I heard you! I ran to where you were. By then you weren’t.', 'Jeg hørte dig! Jeg løb hen, hvor du var. Så var du der ikke.', 'صداتو شنیدم! دویدم همون‌جا که بودی. دیگه نبودی.'] },
    { who: 'him', t: ['I can see you. Stand still.', 'Jeg kan se dig. Stå stille.', 'می‌بینمت. وایسا.'] },
    { who: 'her', t: ['You stand still.', 'Stå selv stille.', 'تو وایسا.'] },
    { who: 'him', t: ['I can’t. It’s two steps, and then it happens.', 'Det kan jeg ikke. Der er to skridt, og så sker det.', 'نمی‌شه. دو قدمه، بعدش میاد.'] },
    { who: 'her', t: ['You jump one way and I run the other. If somebody played along, it would be a waltz.', 'Du hopper den ene vej, og jeg løber den anden. Hvis nogen spillede til, var det en vals.', 'تو از این ور می‌پری من از اون ور می‌دوم. اگه یکی ساز می‌زد، والس بود.'] },
    { who: 'him', t: ['That was your roof. Sorry. Good morning.', 'Det var dit tag. Undskyld. Godmorgen.', 'اون پشت‌بومت بود. ببخشید. صبح بخیر.'] },
    { who: 'her', t: ['Two steps and a word. All these years. I thought you had the hiccups.', 'To skridt og et ord. I alle de år. Jeg troede, du havde hikke.', 'دو قدم و یه کلمه. این همه سال. فکر می‌کردم سکسکه داری.'] },
    { who: 'him', t: ['I do have the hiccups.', 'Jeg har også hikke.', 'خب سکسکه دارم.'] },
    { who: 'her', t: ['What if you haven’t. What if you have been telling me something.', 'Hvad nu, hvis du ikke har. Hvad nu, hvis du har prøvet at fortælle mig noget.', 'اگه نداشته باشی چی. اگه تموم این مدت داشتی یه چیزی بهم می‌گفتی چی.'] },
  ],
  [ // 6. Her turn
    { who: 'her', t: ['He is asleep, and now I have got them. I have to carry him home without waking him.', 'Han sover, og nu har jeg fået dem. Jeg skal bære ham hjem uden at vække ham.', 'خوابیده، و حالا من گرفتم. باید ببرمش خونه، بدون این‌که بیدار شه.'] },
    { who: 'her', t: ['Two steps and a hiccup. The plates are not enjoying this.', 'To skridt og et hik. Tallerkenerne er ikke begejstrede.', 'دو قدم و یه سکسکه. بشقاب‌ها هیچ خوششون نمیاد.'] },
    { who: 'him', t: ['Mmh. Five more stairs.', 'Mmh. Fem trin til.', 'ممم. پنج تا پله دیگه.'] },
    { who: 'preben', t: ['Morning. Is he in?\nHe’s in.', 'Godmorgen. Er han hjemme?\nHan er hjemme.', 'صبح بخیر. خونه‌ست؟\nخونه‌ست.'] },
    { who: 'door', t: ['“And who lives in you?”\n“Hik.”\nNobody said bless you.', '“Og hvem bor i dig?”\n“Hik.”\nDer var ingen, der sagde prosit.', '«تو تو کی زندگی می‌کنه؟»\n«هیک.»\nهیچ‌کس نگفت عافیت باشه.'] },
    { who: 'cone', t: ['“Tell Kurt to write! And you too, Hik!”', '“Sig til Kurt, at han skal skrive! Også dig, Hik!”', '«به قندعلی بگو نامه بنویسه! تو هم بنویس، هیک!»'] },
    { who: 'artist', t: ['this is Hik', 'det her er Hik', 'این هیکه'] },
    { who: 'her', t: ['Here. Between the two that lean. Softly now.', 'Her. Mellem de to, der hælder. Forsigtigt nu.', 'همین‌جا. بین اون دو تا کجه. یواش.'] },
  ],
];

/** Lines of the scenes between the pages. */
export const LINES = {
  p1: ['He was home by eleven.', 'Han var hjemme klokken elleve.', 'ساعت یازده خونه بود.'],
  p2: ['The house wasn’t.', 'Det var huset ikke.', 'خونه نبود.'],
  p3: ['You weren’t home, so I have gone out to look for you. The key is under the mat.', 'Du var ikke hjemme, så jeg er gået ud for at lede efter dig. Nøglen ligger under måtten.', 'خونه نبودی، رفتم دنبالت بگردم. کلید زیر پادریه.'],
  c1a: ['They were never more than a hedge apart.', 'Der var aldrig mere end en hæk imellem dem.', 'هیچ‌وقت بیشتر از یه پرچین از هم دور نبودن.'],
  c1b: ['It was a long hedge.', 'Det var en lang hæk.', 'پرچین درازی بود.'],
  c2a: ['I never asked what he was called. And then so many years went by that I couldn’t.', 'Jeg fik aldrig spurgt, hvad han hed. Og så gik der så mange år, at jeg ikke kunne.', 'هیچ‌وقت نپرسیدم اسمش چیه. بعد این‌قدر سال گذشت که دیگه نمی‌شد پرسید.'],
  c3a: ['MISSING', 'SAVNET', 'گم شده'],
  c3b: ['PLEASE', 'VÆR SØD', 'تو رو خدا'],
  c3c: ['He hoped they would find him.', 'Han håbede, at de fandt ham.', 'کاش پیداش کنن، با خودش گفت.'],
  c4a: ['There was not much page left.', 'Der var ikke meget side tilbage.', 'چیزی از صفحه نمونده بود.'],
  c4b: ['hik?', 'hik?', 'هیک؟'],
  f1: ['Hik.', 'Hik.', 'هیک.'],
  f2: ['Yes?', 'Ja?', 'جانم؟'],
  f3: ['Is that your name?', 'Er det det, du hedder?', 'اسمت اینه؟'],
  f4: ['I did say.', 'Det har jeg jo sagt.', 'گفته بودم که.'],
  f5: ['And I said bless you.', 'Og jeg sagde prosit.', 'منم گفتم عافیت باشه.'],
  f6: ['Come in, Hik.', 'Kom indenfor, Hik.', 'بیا تو، هیک.'],
  e1: ['Goodnight, house.', 'Godnat, hus.', 'شب بخیر، خونه.'],
  e2: ['Goodnight, Hik.', 'Godnat, Hik.', 'شب بخیر، هیک.'],
  e3: ['hik', 'hik', 'هیک'],
  e4: ['Bless you.', 'Prosit.', 'عافیت باشه.'],
  z1: ['The house was home by eleven.', 'Huset var hjemme klokken elleve.', 'خونه ساعت یازده خونه بود.'],
  z2: ['So was he.', 'Det var han også.', 'اونم بود.'],
} satisfies Record<string, T>;
export type LineKey = keyof typeof LINES;

/** Buttons, places, and the few things that have to be explained. */
export const UI = {
  title: ['Step, step, Hik', 'Trin, trin, hik', 'قدم، قدم، هیک'],
  place1: ['Our street', 'Vores vej', 'کوچه‌ی خودمون'], place2: ['Nearly our street', 'Næsten vores vej', 'تقریباً کوچه‌ی خودمون'], place3: ['The hat’s family', 'Hattens familie', 'فامیل کلاه'], place4: ['The margin', 'Margenen', 'حاشیه'], place5: ['Tomorrow', 'I morgen', 'فردا'], place6: ['Her turn', 'Hendes tur', 'نوبت اون'],
  swipe: ['Swipe anywhere. One step at a time.', 'Stryg med fingeren. Ét skridt ad gangen.', 'هر جا خواستی انگشت بکش. هر بار یه قدم.'],
  third: ['Every third time it is a hiccup. It throws him two squares.', 'Hver tredje gang er det et hik. Det kaster ham to felter.', 'هر بار سوم سکسکه‌ست. دو خونه پرتش می‌کنه.'],
  door: ['A door only lets him in on a step.', 'En dør lukker ham kun ind på et skridt.', 'در فقط با قدم بازش می‌کنه، نه با سکسکه.'],
  over: ['He goes over whatever is in between. Not over a hedge.', 'Han ryger hen over alt, hvad der er imellem. Ikke over en hæk.', 'از روی هر چی وسط باشه رد می‌شه. از روی پرچین نه.'],
  bin: ['Bins roll. A hole is a good place for one.', 'Skraldespande ruller. Et hul er et godt sted til en.', 'سطل هل می‌خوره. چاله جای خوبیه براش.'],
  ring: ['The door waits until something stands in every ring.', 'Døren venter, til der står noget i hver ring.', 'تا تو هر دایره یه چیزی نباشه، در باز نمی‌شه.'],
  lid: ['Come down on a bin, and it throws him on.', 'Lander han på en skraldespand, kaster den ham videre.', 'اگه رو سطل بیفته، سطل پرتش می‌کنه جلوتر.'],
  water: ['A glass of water. He starts counting again.', 'Et glas vand. Så tæller han forfra.', 'یه لیوان آب. شمارش از اول.'],
  cone: ['Cones catch it. They all hop the way he goes.', 'Kegler bliver smittet. De hopper alle samme vej som ham.', 'کله‌قندی‌ها می‌گیرن. همه همون وری می‌پرن که اون می‌پره.'],
  rub: ['Pencil squares are gone once he has left them.', 'Blyantsfelter er væk, når han har forladt dem.', 'خونه‌های مدادی، از روشون که رد شه پاک می‌شن.'],
  house: ['When he hiccups, she runs to where he was.', 'Når han hikker, løber hun hen, hvor han var.', 'هر وقت سکسکه کنه، خونه می‌دوه همون‌ور که اون بود.'],
  hers: ['A house must come down on its place. On a hiccup.', 'Et hus skal lande på sin plads. På et hik.', 'خونه باید با سکسکه بیاد پایین، درست سر جاش.'],
  undo: ['Back one', 'Et skridt tilbage', 'یه قدم عقب'], again: ['From the start', 'Forfra', 'از اول'], hat: ['Ask the hat', 'Spørg hatten', 'از کلاه بپرس'], book: ['The pages', 'Siderne', 'صفحه‌ها'], room: ['The room', 'Stuen', 'اتاق'],
  hatNo: ['The hat shakes its head. Go back a bit.', 'Hatten ryster på hovedet. Gå lidt tilbage.', 'کلاه سر تکون می‌ده که نه. یه کم برگرد عقب.'],
  hatShrug: ['The hat doesn’t know either.', 'Det ved hatten heller ikke.', 'کلاهم نمی‌دونه.'],
  next: ['Turn the page', 'Vend siden', 'ورق بزن'], back: ['Back', 'Tilbage', 'برگشت'],
  moves: ['{n} moves', '{n} træk', '{n} حرکت'], best: ['It can be done in {n}', 'Det kan gøres på {n}', 'با {n} تا هم می‌شه'], shortest: ['Not one too many', 'Ikke ét for meget', 'یکی هم اضافه نرفت'],
  dance: ['Once more, with music', 'En gang til med musik', 'یه بار دیگه، با ساز'],
  dropped: ['She hops, so things fall out of her.', 'Hun hopper, så der falder ting ud af hende.', 'می‌پره، برای همین هی یه چیزی ازش می‌افته.'], found: ['{n} of {m}', '{n} af {m}', '{n} از {m}'],
  settings: ['Settings', 'Indstillinger', 'تنظیمات'], sound: ['Sound', 'Lyd', 'صدا'], music: ['Music', 'Musik', 'موسیقی'], vibration: ['Vibration', 'Vibration', 'لرزش'], calm: ['Calm motion', 'Rolige bevægelser', 'حرکت آروم'], language: ['Language', 'Sprog', 'زبان'], on: ['On', 'Til', 'روشن'], off: ['Off', 'Fra', 'خاموش'],
  privacy: ['The game collects nothing about you. What you have done stays on this phone.', 'Spillet indsamler ingenting om dig. Det, du har nået, bliver på telefonen.', 'بازی هیچ اطلاعاتی از شما جمع نمی‌کند. هر چه پیش رفته‌اید روی همین گوشی می‌ماند.'],
  go: ['Go out', 'Gå ud', 'برو بیرون'], skip: ['Skip', 'Spring over', 'رد شو'], again2: ['The story again', 'Historien igen', 'قصه از اول'], tap: ['tap', 'tryk', 'بزن'],
  a11y: ['Puzzle board. Arrow keys or swipe to move. Every third move is a hiccup of two squares.', 'Spilleplade. Brug piletaster, eller stryg. Hvert tredje træk er et hik på to felter.', 'صفحه‌ی بازی. با انگشت یا کلیدهای جهت حرکت کنید. هر حرکت سوم یک سکسکه‌ی دوخانه‌ای است.'],
} satisfies Record<string, T>;
export type UiKey = keyof typeof UI;
export const LANGS: readonly (readonly [Lang, string])[] = [['en', 'English'], ['da', 'Dansk'], ['fa', 'فارسی']];
export const pickLang = (l: Lang): 0 | 1 | 2 => (l === 'da' ? 1 : l === 'fa' ? 2 : 0);
/** The name of the hiccup is his name, so it is never translated, only spelt. */
export function say(t: T, lang: Lang, vars: Record<string, number> = {}): string {
  return t[pickLang(lang)].replace(/\{(\w+)\}/g, (_, k: string) => { const s = String(vars[k] ?? ''); return lang === 'fa' ? s.replace(/\d/g, (d) => String.fromCharCode(0x6f0 + Number(d))) : s; });
}
