export const categorySeeds = [
  ['chelo-kebab', 'انواع چلوکباب'],
  ['kebabs', 'انواع کباب'],
  ['specials', 'ویژه‌ها'],
  ['starters', 'پیش‌غذا'],
  ['drinks', 'نوشیدنی'],
] as const;

const extras = [
  ['extra-kebab', 'یک سیخ کوبیده ۱۲۰ گرمی', 280000],
  ['extra-rice', 'چلو کره', 260000],
] as const;
export const optionSeeds = {
  'chelo-kebab': extras,
  kebabs: extras,
  specials: extras,
  starters: [],
  drinks: [],
} as const;

type Category = (typeof categorySeeds)[number][0];
type Dish = [
  slug: string,
  title: string,
  thousands: number,
  description: string,
  ...photos: string[],
];

const chelo: Dish[] = [
  [
    'chelo-kabab-koobideh',
    'چلوکباب کوبیده دو سیخ',
    850,
    'دو سیخ کوبیده با چلو و گوجه کبابی',
    'home/chelo-kabab-koobideh',
    'tehran/koobideh',
  ],
  [
    'chelo-koobideh-single',
    'چلوکباب کوبیده یک سیخ',
    570,
    'یک سیخ کوبیده با برنج ایرانی',
    'menu/single',
  ],
  [
    'chelo-loghmeh',
    'چلوکباب لقمه زعفرانی',
    745,
    'کباب لقمه با عطر زعفران و چلو',
    'menu/loghmeh',
  ],
  [
    'chelo-chef',
    'چلوکباب سرآشپز',
    755,
    'کوبیده مخصوص سرآشپز با برنج ایرانی',
    'menu/single',
  ],
  [
    'chelo-negin',
    'چلوکباب نگین‌دار',
    755,
    'کوبیده با نگین‌های جوجه و چلو',
    'menu/negin',
  ],
  ['barg', 'چلوکباب برگ مخصوص', 1390, 'برگ مخصوص روی زغال با چلو', 'home/barg'],
  [
    'soltani',
    'چلوکباب سلطانی',
    1670,
    'یک سیخ برگ و یک سیخ کوبیده با چلو',
    'home/soltani',
  ],
  [
    'chelo-lamb',
    'چلوکباب بره',
    1390,
    'تکه‌های کباب بره با برنج ایرانی',
    'tehran/chenjeh',
    'menu/lamb',
  ],
  [
    'chelo-bakhtiari',
    'چلوکباب بختیاری',
    990,
    'ترکیب گوشت و جوجه روی یک سیخ با چلو',
    'menu/bakhtiari',
  ],
  [
    'chelo-torsh',
    'چلوکباب ترش',
    1390,
    'کباب با چاشنی ترش و برنج ایرانی',
    'menu/torsh',
  ],
  [
    'chelo-juje-chef',
    'چلوجوجه سرآشپز',
    690,
    'جوجه با چاشنی سرآشپز و برنج ایرانی',
    'tehran/chicken',
  ],
  [
    'juje-zaferani',
    'چلوجوجه زعفرانی',
    675,
    'جوجه زعفرانی با چلو و گوجه کبابی',
    'tehran/chicken',
    'tehran/saffron',
  ],
  ['chelo-thigh', 'چلوجوجه ران', 675, 'کباب ران مرغ با چلو', 'menu/thigh'],
  [
    'chelo-bone-in',
    'چلوجوجه با استخوان',
    1050,
    'جوجه کباب با استخوان و چلو',
    'tehran/bone-in',
  ],
  [
    'chelo-juje-torsh',
    'چلوجوجه ترش',
    690,
    'جوجه با چاشنی ترش و چلو',
    'menu/chicken-torsh',
  ],
  [
    'chelo-mexican',
    'چلوجوجه مکزیکی',
    690,
    'جوجه با ادویه مکزیکی و برنج ایرانی',
    'menu/chili',
  ],
  [
    'chelo-italian',
    'چلوجوجه ایتالیایی',
    690,
    'جوجه با چاشنی ایتالیایی و چلو',
    'home/juje-zaferani',
  ],
  [
    'chelo-tandoori',
    'چلوجوجه تندوری',
    690,
    'جوجه با ادویه تندوری و چلو',
    'menu/chili',
  ],
  [
    'chelo-bbq',
    'چلوجوجه باربیکیو',
    690,
    'جوجه با طعم باربیکیو و برنج ایرانی',
    'menu/bbq',
  ],
  ['chelo-hot', 'چلوجوجه دوآتیشه', 690, 'جوجه دوآتیشه با چلو', 'menu/chili'],
  [
    'chelo-mix',
    'چلوجوجه میکس',
    955,
    'چند طعم جوجه کباب در کنار چلو',
    'menu/mix',
  ],
  [
    'chelo-chicken-loghmeh',
    'چلو لقمه مرغ',
    460,
    'کباب لقمه مرغ با برنج ایرانی',
    'menu/chicken-loghmeh',
  ],
  ['rice-butter', 'چلو کره', 260, 'یک پرس برنج ایرانی با کره', 'home/rice'],
];

const kebabs: Dish[] = [
  [
    'koobideh',
    'کباب کوبیده ۱۲۰ گرم',
    280,
    'یک سیخ کوبیده ۱۲۰ گرمی',
    'tehran/koobideh',
    'home/fire',
  ],
  [
    'loghmeh',
    'کباب لقمه ۱۹۰ گرم',
    455,
    'یک سیخ لقمه ۱۹۰ گرمی',
    'tehran/table',
    'menu/loghmeh',
  ],
  [
    'chef-koobideh',
    'کباب کوبیده سرآشپز',
    465,
    'کوبیده به شیوه سرآشپز',
    'tehran/koobideh',
  ],
  ['negin', 'کباب نگین‌دار', 465, 'کوبیده با تکه‌های جوجه روی سیخ', 'menu/negin'],
  [
    'kabab-barg',
    'کباب برگ مخصوص',
    1100,
    'کباب برگ مخصوص روی زغال',
    'home/barg',
  ],
  [
    'lamb',
    'کباب بره',
    1100,
    'تکه‌های گوشت بره روی آتش',
    'tehran/chenjeh',
    'menu/lamb',
  ],
  [
    'bakhtiari',
    'کباب بختیاری',
    700,
    'ترکیب گوشت و جوجه روی یک سیخ',
    'menu/bakhtiari',
  ],
  ['torsh', 'کباب ترش', 1100, 'گوشت کبابی با چاشنی ترش', 'menu/torsh'],
  [
    'chicken-loghmeh',
    'کباب لقمه مرغ',
    170,
    'کباب لقمه با گوشت مرغ',
    'menu/chicken-loghmeh',
  ],
  [
    'juje-chef',
    'جوجه سرآشپز',
    400,
    'جوجه کباب با چاشنی سرآشپز',
    'tehran/chicken',
  ],
  [
    'saffron',
    'جوجه زعفرانی',
    385,
    'تکه‌های جوجه با عطر زعفران',
    'tehran/saffron',
    'tehran/chicken',
  ],
  ['thigh', 'جوجه ران', 385, 'تکه‌های کبابی ران مرغ', 'menu/thigh'],
  [
    'juje-with-bone',
    'جوجه با استخوان',
    750,
    'جوجه با استخوان روی آتش',
    'tehran/bone-in',
  ],
  [
    'juje-torsh',
    'جوجه ترش',
    400,
    'تکه‌های جوجه با چاشنی ترش',
    'menu/chicken-torsh',
  ],
  ['mexican', 'جوجه مکزیکی', 400, 'جوجه کباب با ادویه مکزیکی', 'menu/chili'],
  [
    'italian',
    'جوجه ایتالیایی',
    400,
    'جوجه کباب با چاشنی ایتالیایی',
    'home/juje-zaferani',
  ],
  ['tandoori', 'جوجه تندوری', 400, 'تکه‌های مرغ با ادویه تندوری', 'menu/chili'],
  ['bbq', 'جوجه باربیکیو', 400, 'جوجه کباب با سس باربیکیو', 'menu/bbq'],
  ['hot', 'جوجه دوآتیشه', 405, 'جوجه کباب دوآتیشه', 'menu/chili'],
  ['wings', 'بال کبابی ۶ تکه', 300, 'شش تکه بال مرغ کبابی', 'menu/wings'],
  [
    'drumettes',
    'کتف کبابی ۶ تکه',
    300,
    'شش تکه کتف مرغ کبابی',
    'menu/drumettes',
  ],
  [
    'spicy-wings',
    'بال اسپایسی ۶ تکه',
    310,
    'شش تکه بال مرغ با ادویه تند',
    'menu/spicy',
  ],
];

const specials: Dish[] = [
  [
    'chelo-juje-200',
    'چلوجوجه ۲۰۰ گرم',
    530,
    '۲۰۰ گرم جوجه کباب با برنج ایرانی',
    'tehran/chicken',
  ],
  [
    'zereshk-morgh',
    'زرشک‌پلو مجلسی',
    530,
    'مرغ مجلسی با برنج زعفرانی و زرشک',
    'home/zereshk-morgh',
  ],
  [
    'koobideh-wrap',
    'ساندویچ کباب کوبیده',
    320,
    'کوبیده در نان با گوجه و سبزی تازه',
    'tehran/wraps',
  ],
  [
    'chicken-wrap',
    'ساندویچ جوجه زعفرانی',
    290,
    'جوجه زعفرانی در نان با دورچین',
    'menu/wrap',
  ],
  [
    'gheymeh',
    'خورشت قیمه سیب‌زمینی',
    520,
    'قیمه با لپه و خلال سیب‌زمینی',
    'menu/gheymeh',
  ],
  [
    'ghormeh-sabzi',
    'خورشت قورمه سبزی',
    520,
    'قورمه سبزی با لوبیا و لیموعمانی',
    'menu/ghormeh',
  ],
];

const starters: Dish[] = [
  ['seasonal', 'سالاد فصل', 0, 'سالاد فصل'],
  ['shirazi', 'سالاد شیرازی', 0, 'خیار، گوجه و پیاز', 'menu/shirazi'],
  ['clay-yogurt', 'ماست کوزه‌ای', 0, 'ماست کوزه‌ای'],
  ['mast-moosir', 'ماست موسیر', 0, 'ماست با موسیر', 'menu/yogurt'],
  ['cucumber-yogurt', 'ماست و خیار', 0, 'ماست و خیار'],
  ['eggplant-yogurt', 'ماست بورانی بادمجان', 0, 'بورانی بادمجان'],
  ['spinach-yogurt', 'ماست بورانی اسفناج', 0, 'بورانی اسفناج'],
  ['olives', 'زیتون پرورده', 0, 'زیتون پرورده'],
  ['tomato', 'گوجه کبابی', 0, 'گوجه روی زغال'],
  ['bread', 'نان داغ تنوری', 0, 'نان تنوری'],
];

const drinks: Dish[] = [
  ['family-soda', 'نوشابه خانواده', 0, 'نوشابه خانواده'],
  ['bottle-soda', 'نوشابه بطری', 0, 'نوشابه بطری'],
  ['can-soda', 'نوشابه قوطی', 0, 'نوشابه قوطی'],
  ['water', 'آب معدنی', 0, 'آب معدنی'],
  ['malt', 'دلستر خانواده', 0, 'دلستر خانواده'],
  ['lemonade', 'لیموناد خانواده', 0, 'لیموناد خانواده'],
  ['doogh', 'دوغ', 0, 'دوغ خنک', 'menu/doogh'],
];

const featured = new Set([
  'chelo-kabab-koobideh',
  'juje-zaferani',
  'soltani',
  'lamb',
  'koobideh-wrap',
  'zereshk-morgh',
]);

function section(category: Category, dishes: Dish[]) {
  return dishes.map(
    ([slug, title, thousands, shortDescription, ...photos]) => ({
      category,
      slug,
      title,
      shortDescription,
      description:
        category === 'kebabs'
          ? shortDescription + '، به‌صورت خوراک و بدون برنج.'
          : shortDescription,
      priceToman: thousands * 1000,
      isAvailable: thousands > 0,
      isFeatured: featured.has(slug),
      gallery: photos.map((photo) => '/images/' + photo + '.webp'),
    }),
  );
}

export const productSeeds = [
  ...section('chelo-kebab', chelo),
  ...section('kebabs', kebabs),
  ...section('specials', specials),
  ...section('starters', starters),
  ...section('drinks', drinks),
];
