/**
 * What people say for things that are written short: money, dates, units and the like. The page keeps
 * showing what is written, and every voice gets the words from here. Each word stays by itself, so the light
 * still knows where the voice is.
 */

import { romanNumber, sayRoman } from './roman';

const months = 'January February March April May June July August September October November December'.split(
  ' ',
);

const coins: Record<string, { one: string; many: string; part: string; parts: string }> = {
  $: { one: 'dollar', many: 'dollars', part: 'cent', parts: 'cents' },
  '€': { one: 'euro', many: 'euros', part: 'cent', parts: 'cents' },
  '£': { one: 'pound', many: 'pounds', part: 'penny', parts: 'pence' },
  '¥': { one: 'yen', many: 'yen', part: 'sen', parts: 'sen' },
};
const sizes: Record<string, string> = {
  k: 'thousand',
  m: 'million',
  mn: 'million',
  b: 'billion',
  bn: 'billion',
  t: 'trillion',
};

/** One and many. A capital letter counts, because "MB" isn't "mb" and "5G" isn't five grams. */
const units: Record<string, [string, string]> = {
  mm: ['millimeter', 'millimeters'],
  cm: ['centimeter', 'centimeters'],
  m: ['meter', 'meters'],
  km: ['kilometer', 'kilometers'],
  mg: ['milligram', 'milligrams'],
  g: ['gram', 'grams'],
  kg: ['kilogram', 'kilograms'],
  ml: ['milliliter', 'milliliters'],
  mL: ['milliliter', 'milliliters'],
  L: ['liter', 'liters'],
  ft: ['foot', 'feet'],
  mi: ['mile', 'miles'],
  yd: ['yard', 'yards'],
  lb: ['pound', 'pounds'],
  lbs: ['pound', 'pounds'],
  oz: ['ounce', 'ounces'],
  tsp: ['teaspoon', 'teaspoons'],
  tbsp: ['tablespoon', 'tablespoons'],
  mph: ['mile per hour', 'miles per hour'],
  'km/h': ['kilometer per hour', 'kilometers per hour'],
  kph: ['kilometer per hour', 'kilometers per hour'],
  'm/s': ['meter per second', 'meters per second'],
  KB: ['kilobyte', 'kilobytes'],
  kB: ['kilobyte', 'kilobytes'],
  MB: ['megabyte', 'megabytes'],
  GB: ['gigabyte', 'gigabytes'],
  TB: ['terabyte', 'terabytes'],
  'MB/s': ['megabyte per second', 'megabytes per second'],
  'GB/s': ['gigabyte per second', 'gigabytes per second'],
  Kbps: ['kilobit per second', 'kilobits per second'],
  kbps: ['kilobit per second', 'kilobits per second'],
  Mbps: ['megabit per second', 'megabits per second'],
  Gbps: ['gigabit per second', 'gigabits per second'],
  Hz: ['hertz', 'hertz'],
  kHz: ['kilohertz', 'kilohertz'],
  MHz: ['megahertz', 'megahertz'],
  GHz: ['gigahertz', 'gigahertz'],
  fps: ['frame per second', 'frames per second'],
  kW: ['kilowatt', 'kilowatts'],
  kWh: ['kilowatt hour', 'kilowatt hours'],
  ms: ['millisecond', 'milliseconds'],
  sec: ['second', 'seconds'],
  secs: ['second', 'seconds'],
  min: ['minute', 'minutes'],
  mins: ['minute', 'minutes'],
  hr: ['hour', 'hours'],
  hrs: ['hour', 'hours'],
  W: ['watt', 'watts'],
  V: ['volt', 'volts'],
  mAh: ['milliamp hour', 'milliamp hours'],
  dB: ['decibel', 'decibels'],
  'mm^2': ['square millimeter', 'square millimeters'],
  'cm^2': ['square centimeter', 'square centimeters'],
  'm^2': ['square meter', 'square meters'],
  'km^2': ['square kilometer', 'square kilometers'],
  'ft^2': ['square foot', 'square feet'],
  'mi^2': ['square mile', 'square miles'],
  'cm^3': ['cubic centimeter', 'cubic centimeters'],
  'm^3': ['cubic meter', 'cubic meters'],
  '°N': ['degree north', 'degrees north'],
  '°S': ['degree south', 'degrees south'],
  '°E': ['degree east', 'degrees east'],
  '°W': ['degree west', 'degrees west'],
  '°': ['degree', 'degrees'],
  '°C': ['degree Celsius', 'degrees Celsius'],
  '°F': ['degree Fahrenheit', 'degrees Fahrenheit'],
};
const unitNames = Object.keys(units)
  .sort((a, b) => b.length - a.length)
  .map((name) => name.replace('^', '\\^'))
  .join('|');

/** With their dot, and only before a number, because "Mar." and "Dec." could be names. */
const shortMonths: Record<string, string> = Object.fromEntries(
  months.flatMap((name) => [
    [`${name.slice(0, 3)}.`, name],
    [`${name.slice(0, 4)}.`, name],
  ]),
);

const fractions: Record<string, string> = {
  '1/2': 'one half',
  '1/3': 'one third',
  '2/3': 'two thirds',
  '1/4': 'one quarter',
  '3/4': 'three quarters',
  '½': 'one half',
  '⅓': 'one third',
  '⅔': 'two thirds',
  '¼': 'one quarter',
  '¾': 'three quarters',
  '1/8': 'one eighth',
  '3/8': 'three eighths',
  '5/8': 'five eighths',
  '7/8': 'seven eighths',
  '⅛': 'one eighth',
  '⅜': 'three eighths',
  '⅝': 'five eighths',
  '⅞': 'seven eighths',
};

/** Said as written here wherever they stand. */
const short: Record<string, string> = {
  'e.g.': 'for example',
  'i.e.': 'that is',
  'approx.': 'approximately',
  wwi: 'World War 1',
  wwii: 'World War 2',
  ww1: 'World War 1',
  ww2: 'World War 2',
  macos: 'Mac O S',
  ieee: 'I triple E',
  aka: 'also known as',
  'a.k.a.': 'also known as',
  'w/': 'with',
  'w/o': 'without',
  'and/or': 'and or',
  yoy: 'year over year',
  'viz.': 'namely',
  'tsp.': 'teaspoons',
  'tbsp.': 'tablespoons',
  'univ.': 'university',
  '.net': 'dot net',
  '@': 'at',
  '°c': 'degrees Celsius',
  '°f': 'degrees Fahrenheit',
  phd: 'P H D',
  tsk: 'tisk',
  'ph.d.': 'P H D',
  '24/7': '24 7',
  '=': 'equals',
  '%': 'percent',
  '≈': 'about',
  '≠': 'is not',
  '∞': 'infinity',
  '50/50': '50 50',
  '+': 'plus',
  '&': 'and',
  '±': 'plus or minus',
  '§': 'section',
  '×': 'times',
  '÷': 'divided by',
  'he/she': 'he or she',
  'she/he': 'she or he',
  's/he': 'she or he',
  'his/her': 'his or her',
  'her/his': 'her or his',
  'him/her': 'him or her',
  'himself/herself': 'himself or herself',
  'yes/no': 'yes or no',
  'dept.': 'department',
  dept: 'department',
  'govt.': 'government',
  govt: 'government',
  "gov't": 'government',
  'mtg.': 'meeting',
  mtg: 'meeting',
  'incl.': 'including',
  'excl.': 'excluding',
  'max.': 'maximum',
};
/** Said only between numbers. In "Home > Settings" it is a picture. */
const compared: Record<string, string> = {
  '<': 'is less than',
  '>': 'is more than',
  '≤': 'is at most',
  '≥': 'is at least',
};
/** Only before a name, as in "Lt. Gray". */
const beforeName: Record<string, string> = {
  'Lt.': 'Lieutenant',
  'Col.': 'Colonel',
  'Sgt.': 'Sergeant',
  'Capt.': 'Captain',
  'Cpt.': 'Captain',
  'Cmdr.': 'Commander',
  'Maj.': 'Major',
  'Gen.': 'General',
  'Gov.': 'Governor',
  'Rev.': 'Reverend',
  'Hon.': 'Honorable',
  'Sen.': 'Senator',
  'Rep.': 'Representative',
  'Mt.': 'Mount',
  'Fr.': 'Father',
  'Ft.': 'Fort',
};
/** Said this way only before a number, as in "Fig. 3". */
const beforeNumber: Record<string, string> = {
  'no.': 'number',
  'nos.': 'numbers',
  'fig.': 'figure',
  'figs.': 'figures',
  'p.': 'page',
  'pp.': 'pages',
  'vol.': 'volume',
  'ch.': 'chapter',
  'sec.': 'section',
  'para.': 'paragraph',
  'apt.': 'apartment',
  'lv.': 'level',
  'lvl.': 'level',
  'eq.': 'equation',
  'ext.': 'extension',
  'op.': 'opus',
  'c.': 'around',
  'ca.': 'around',
  'b.': 'born',
  'd.': 'died',
  'r.': 'ruled',
};
const places =
  /^(?:apt\.?|apartment|unit|room|suite|section|grade|class|gate|seat|row|exhibit|figure|fig\.|table|block|building|floor|level|part|no\.|number)$/i;
const tens = 'twenties thirties forties fifties sixties seventies eighties nineties'.split(' ');

const number = String.raw`\d{1,3}(?:,\d{3})+|\d+`;
const isOne = (amount: string) => amount === '1';
const digits = (text: string) => [...text.replace(/\D/g, '')].join(' ');

function dateWords(month: number, day: number, year: string): string | null {
  // More than 12 can't be a month, so then the day came first.
  if (month > 12) [month, day] = [day, month];
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const last = day % 10;
  const isTeen = day > 10 && day < 14;
  const ending = isTeen ? 'th' : (['th', 'st', 'nd', 'rd'][last] ?? 'th');
  return `${months[month - 1]} ${day}${ending} ${year.length === 2 ? `20${year}` : year}`;
}

function moneyWords(sign: string, amount: string, part: string | undefined, size?: string): string {
  const { one, many, part: cent, parts } = coins[sign];
  if (size) return `${amount}${part ? `.${part}` : ''} ${size} ${many}`;
  if (part && part.length !== 2) return `${amount}.${part} ${many}`;
  const small = part && part !== '00' ? `${Number(part)} ${isOne(String(Number(part))) ? cent : parts}` : '';
  if (small && /^0+$/.test(amount)) return small;
  return `${amount} ${isOne(amount) ? one : many}${small ? ` and ${small}` : ''}`;
}

/** What stands around a word and isn't part of it, such as brackets and a comma. */
const around = /^([("“‘'[]*)(.*?)([)"”’'\],;:.!?…]*)$/su;
/** The mark that the voice should still hear after a word that was replaced. */
const heard = (tail: string) => /[.!?…]/.exec(tail)?.[0] ?? /[,;:]/.exec(tail)?.[0] ?? (tail ? ',' : '');

// Made once. Made for each word, they took most of the time before a long text was heard.
/** Whose dollars they are, as in "US$5". */
const lands: Record<string, string> = {
  US: 'U S',
  A: 'Australian',
  AU: 'Australian',
  C: 'Canadian',
  CA: 'Canadian',
  NZ: 'New Zealand',
  HK: 'Hong Kong',
};
const prices = new RegExp(String.raw`^([$€£¥])(${number})[-–][$€£¥]?(${number})$`);
const cost = new RegExp(String.raw`^([$€£¥])(${number})(?:\.(\d+))?(k|m|mn|bn?|t)?$`, 'i');
const priceAfter = new RegExp(String.raw`^(${number})(?:[.,](\d\d))?([$€£¥])$`);
const measure = new RegExp(String.raw`^((?:${number})(?:\.\d+)?)(${unitNames})$`);

/** Words that can stand at the end of a span, as in "1973–present" and "April–June". */
const spans = /^(\d{4}s?|[A-Z][a-z]+)[-–](\d{4}s?|\d\ds|[Pp]resent|[Nn]ow|[Tt]oday|[A-Z][a-z]+)$/;
const times = new Set([
  ...months,
  ...months.map((name) => name.slice(0, 3)),
  ...'Monday Tuesday Wednesday Thursday Friday Saturday Sunday Mon Tue Wed Thu Fri Sat Sun'.split(' '),
]);
const days: Record<string, string> = {
  Mon: 'Monday',
  Tue: 'Tuesday',
  Wed: 'Wednesday',
  Thu: 'Thursday',
  Fri: 'Friday',
  Sat: 'Saturday',
  Sun: 'Sunday',
};
/** Names that the voices can't guess, in letters that they say right. */
const names: Record<string, string> = {
  siobhan: 'Shivawn',
  sean: 'Shawn',
  saoirse: 'Seersha',
  aoife: 'Eefa',
  caoimhe: 'Keeva',
  eoin: 'Owen',
  niamh: 'Neeve',
};
/** Null when it is no span of time, such as "Rhine–Danube". */
function spanWords(core: string): string | null {
  const [, from, to] = spans.exec(core) ?? [];
  if (!from) return null;
  const isTime = (one: string) => /^\d/.test(one) || times.has(one);
  if (!isTime(from) || !(isTime(to) || /^(?:present|now|today)$/i.test(to))) return null;
  const whole = (one: string) =>
    days[one] ?? months.find((name) => one.length === 3 && name.startsWith(one)) ?? coreWords(one) ?? one;
  return `${whole(from)} to ${whole(to)}`;
}

/** "One half" after a whole number, as in "2 and a half". */
const partly = (fraction: string) => fraction.replace(/^one /, 'a ');

const keys: Record<string, string> = { Ctrl: 'Control', Cmd: 'Command', Win: 'Windows', Fn: 'Function' };
/** Ages of teams from 10 on, as in "the U-17s". The voices stumble over "17s". */
const teams =
  'tens elevens twelves thirteens fourteens fifteens sixteens seventeens eighteens nineteens twenties twenty-ones twenty-twos twenty-threes'.split(
    ' ',
  );
/** The ends of names of files that are said as letters. */
const fileEnds = /(?<=\p{L})\.(html?|css|pdf|png|jpe?g|csv|xml|js|ts|py)$/iu;

/** What something can be counted for, as in "5 mg/kg" and "$12/mo". */
const per: Record<string, string> = {
  h: 'hour',
  hr: 'hour',
  hour: 'hour',
  min: 'minute',
  s: 'second',
  day: 'day',
  d: 'day',
  wk: 'week',
  week: 'week',
  mo: 'month',
  month: 'month',
  yr: 'year',
  year: 'year',
  night: 'night',
  person: 'person',
  kg: 'kilogram',
  lb: 'pound',
  L: 'liter',
  l: 'liter',
  mL: 'milliliter',
  km: 'kilometer',
};
/** Before one of these it is "a 5 million dollar deal". */
const priced =
  /^(?:deal|contract|budget|project|house|home|bill|fine|gift|loan|investment|lawsuit|settlement|fund|note|coin|ticket|prize|idea|question|business|company|industry)[.,;:!?]?$/;

/** One word by itself, without what stands around it. Null when it is said as it is written. */
function coreWords(core: string): string | null {
  let found: RegExpExecArray | null;
  if (Object.hasOwn(fractions, core)) return fractions[core];
  if ((found = /^([#§¶])(\d.*)$/.exec(core)))
    return `${{ '#': 'number', '§': 'section', '¶': 'paragraph' }[found[1]]} ${found[2]}`;
  if (/^@\w/.test(core)) return `at ${core.slice(1)}`;
  // Someone's height. With more than 11 inches it is a time.
  if ((found = /^(\d)['’′](\d|1[01])$/.exec(core))) return `${found[1]} foot ${found[2]}`;
  if ((found = /^(\p{L}{1,2}|\d.*)?([♭♯])(\p{L}*)$/u.exec(core)))
    return `${found[1] ?? ''} ${found[2] === '♭' ? 'flat' : 'sharp'} ${found[3]}`.trim();
  if (/^[~≈]\d/.test(core)) return `about ${coreWords(core.slice(1)) ?? core.slice(1)}`;
  // Keys that are held together, and where something is on a computer.
  if (/^(?:Ctrl|Cmd|Alt|Shift|Option|Win|Fn)(?:[+-][\p{L}\d]+)+$/u.test(core))
    return core
      .split(/[+-]/)
      .map((key) => keys[key] ?? key)
      .join(' ');
  if (/^(?:[A-Z]:)?[\\/](?:[\w.-]+[\\/])+[\w.-]*$/.test(core))
    return core
      .split(/[\\/]/)
      .filter(Boolean)
      .map((part) => coreWords(part) ?? part.replace(':', ''))
      .join(', ');
  if ((found = /^(\d[\d,.]*)\+$/.exec(core))) return `${found[1]} plus`;
  if ((found = /^(\d+)([½⅓⅔¼¾⅛⅜⅝⅞])$/.exec(core))) return `${found[1]} and ${partly(fractions[found[2]])}`;
  if ((found = /^(\p{L}|[\d.]+)\^(-?\d+)$/u.exec(core)) && !measure.test(core)) {
    const power = { 2: 'squared', 3: 'cubed' }[found[2]] ?? `to the ${found[2].replace('-', 'minus ')}`;
    return `${found[1].length === 1 ? found[1].toUpperCase() : found[1]} ${power}`;
  }
  if (/^±\d/.test(core)) return `plus or minus ${coreWords(core.slice(1)) ?? core.slice(1)}`;
  // The voices would run "me@" together, and say "CPUs" as one word.
  if (/\S@\S/.test(core)) {
    const [name, site] = core.split('@');
    return `${coreWords(name) ?? name} at ${coreWords(site) ?? site}`;
  }
  if ((found = /^(\p{Lu}{2,5})s$/u.exec(core))) return `${found[1]}'s`;
  // "AD" would sound like "add".
  if (core === 'AD') return 'A D';
  if (/[-–]/.test(core)) {
    const span = spanWords(core);
    if (span) return span;
    found = /^(mid|early|late|pre|post)[-–]((?:\d\d)?\d\d['’]?s)$/i.exec(core);
    if (found) return `${found[1]} ${coreWords(found[2]) ?? found[2]}`;
  }
  if ((found = /^([A-F])\+$/.exec(core))) return `${found[1]} plus`;
  // All that follows has a number or a dot in it, and most words don't.
  if (!/[\d.]/.test(core)) return null;
  if ((found = /^(\d{1,2})[/](\d{1,2})[/](\d{4}|\d\d)$/.exec(core)))
    return dateWords(Number(found[1]), Number(found[2]), found[3]);
  if ((found = /^(\d{4})-(\d\d)-(\d\d)$/.exec(core)))
    return dateWords(Number(found[2]), Number(found[3]), found[1]);
  if ((found = /^(?:\+?1-)?(?:\d{3}-)?\d{3}-\d{4}$/.exec(core)))
    return core.replace('+', '').split('-').map(digits).join(', ');
  if ((found = prices.exec(core))) return `${found[2]} to ${found[3]} ${coins[found[1]].many}`;
  if ((found = cost.exec(core)))
    return moneyWords(found[1], found[2], found[3], sizes[found[4]?.toLowerCase()]);
  if ((found = priceAfter.exec(core))) return moneyWords(found[3], found[1], found[2]);
  if ((found = /^(\d{1,2}(?::\d\d)?)([ap])\.?m$/i.exec(core)))
    return `${found[1]} ${found[2].toUpperCase()} M`;
  if ((found = /^(\d+(?:\.\d+)?)[x×]$/.exec(core)))
    return `${found[1]} ${isOne(found[1]) ? 'time' : 'times'}`;
  // "A380", "F-16" and "abc123", but not "H2O".
  if (
    (found = /^(\p{Lu}(?=-?\d\d)|\p{L}{2,})-?(\d{1,4}(?:\.\d+)*)$/u.exec(core)) &&
    !/^\p{L}{2,}-/u.test(core)
  )
    return `${found[1]} ${found[2]}`;
  if (/^0\d{2,}$/.test(core)) return digits(core);
  if ((found = /^√(\d+|\p{L})$/u.exec(core))) return `the square root of ${found[1]}`;
  if ((found = /^(\d+(?:\.\d+)?)[eE]([-−+]?)(\d{1,3})$/.exec(core)))
    return `${found[1]} times 10 to the ${/[-−]/.test(found[2]) ? 'minus ' : ''}${found[3]}`;
  if ((found = /^v(\d+(?:\.\d+)*)$/.exec(core))) return `version ${found[1]}`;
  if ((found = /^(\d{1,2}(?::\d\d)?(?:[ap]m)?)[-–](\d{1,2}(?::\d\d)?[ap]m)$/i.exec(core)))
    return `${coreWords(found[1]) ?? found[1]} to ${coreWords(found[2])}`;
  const [, amount, each] = /^([$€£¥]?\d.*)\/(\p{L}+)$/u.exec(core) ?? [];
  if (amount && Object.hasOwn(per, each) && !measure.test(core))
    return `${coreWords(amount) ?? amount} ${amount.endsWith('x') ? 'a' : 'per'} ${per[each]}`;
  if ((found = /^i([3579])-(\d\d)(\d{3})(\p{Lu}*)$/u.exec(core)))
    return `I ${found[1]}, ${found[2]} ${found[3]} ${found[4]}`.trim();
  if ((found = /^(\d+)ish$/.exec(core))) return `${found[1]} ish`;
  if ((found = /^(\d+)in$/.exec(core))) return `${found[1]} ${isOne(found[1]) ? 'inch' : 'inches'}`;
  if ((found = /^U-?(1\d|2[0-3])['’]?s$/.exec(core))) return `under ${teams[Number(found[1]) - 10]}`;
  if ((found = /^(\d+\.\d+)s$/.exec(core))) return `${found[1]} seconds`;
  if (/^\.\d+$/.test(core)) return `0${core}`;
  if ((found = measure.exec(core))) return `${found[1]} ${units[found[2]][isOne(found[1]) ? 0 : 1]}`;
  if ((found = /^(\d+(?:\.\d+)?)([KkMB])$/.exec(core)) && !/^[248]K$/.test(core))
    return `${found[1]} ${sizes[found[2].toLowerCase()]}`;
  if ((found = /^(1\d|20)([01])0['’]?s$/.exec(core))) {
    if (found[2] === '1') return `${found[1]} tens`;
    return found[1] === '20' ? 'two thousands' : `${found[1]} hundreds`;
  }
  if ((found = /^(\d+):(\d{1,3}(?:,\d{3})+)$/.exec(core))) return `${found[1]} to ${found[2]}`;
  if ((found = /^(\d+)[x×](\d+)$/.exec(core))) return `${found[1]} by ${found[2]}`;
  if ((found = /^(\d{3,4})([pi])$/.exec(core))) return `${found[1]} ${found[2].toUpperCase()}`;
  // Small ones are parts, as in "5/6", and the voices say them right.
  if ((found = /^(\d{1,4})[/](\d{1,4})$/.exec(core)) && (Number(found[1]) > 9 || Number(found[2]) > 10))
    return `${found[1]} slash ${found[2]}`;
  if ((found = /^(US|AU?|CA?|NZ|HK)([$].+)$/.exec(core)))
    return coreWords(found[2])?.replace(/\b(?=dollar)/, `${lands[found[1]]} `) ?? null;
  if ((found = /^['’]?(\d\d)?([2-9])0['’]?s$/.exec(core))) {
    const decade = tens[Number(found[2]) - 2];
    return found[1] ? `${found[1]} ${decade}` : decade;
  }
  // "U.S." and "J." are letters, and their dots are no ends of sentences.
  if (/^(?:\p{L}\.)*\p{L}\.?$/u.test(core) && core.includes('.'))
    return core
      .replace(/\.(?=\p{L})/gu, ' ')
      .replace('.', '')
      .toUpperCase();
  if ((found = fileEnds.exec(core)) && found.index > 0)
    return `${core.slice(0, found.index).replace(/\./g, ' dot ')} dot ${[...found[1].toUpperCase()].join(' ')}`;
  // "P.O.Box" without a space.
  if ((found = /^((?:\p{Lu}\.){2,})(\p{Lu}\p{Ll}+)$/u.exec(core)))
    return `${found[1].replaceAll('.', ' ')}${found[2]}`;
  // The dot in "example.com" is said.
  if (/\p{L}\.\p{L}/u.test(core)) return core.replace(/(?<=\p{L})\.(?=\p{L})/gu, ' dot ');
  return null;
}

/** Most words are said as they are written, and a long book has a hundred thousand of them. */
const plain = /^[a-z]{2,}(?:['’][a-z]+)?,?$/;
const notPlain = new Set(
  [
    ...Object.keys(short),
    ...Object.keys(units),
    'am',
    'pm',
    'vs',
    'thousand',
    'million',
    'billion',
    'trillion',
  ].map((one) => one.toLowerCase()),
);
/** What is said for each of these words. There are always as many as came in. */
export function sayWords(words: string[]): string[] {
  const said = [...words];
  const startsWithNumber = (at: number) => /^[("“[]*[$€£¥]?\d/.test(words[at] ?? '');
  words.forEach((word, at) => {
    if (!word || (plain.test(word) && !notPlain.has(word.replace(',', '')))) return;
    const [, lead, core, tail] = around.exec(word)!;
    const isLast = at === words.length - 1;
    const put = (text: string, after = heard(tail)) =>
      (said[at] = `${lead && /[([]/.test(lead) ? '(' : ''}${text}${after}`);

    // With their own dot, which `around` takes for the end of a sentence.
    const dotted = tail.startsWith('.') ? `${core}.` : core;
    const low = dotted.toLowerCase();
    const after = heard(dotted === core ? tail : tail.slice(1));
    if (/^re:$/i.test(word)) return void (said[at] = 'regarding');
    // Who speaks in an interview, the points of a list, and "rock 'n' roll".
    if (/^[QA]:$/.test(word) && (at === 0 || /[.?!]$/.test(words[at - 1])))
      return void (said[at] = word === 'Q:' ? 'Question:' : 'Answer:');
    if (/^\(?(?:[a-z]|[ivx]{1,4})\)[,;:.]?$/.test(word)) {
      const point = romanNumber(core.toUpperCase(), true) ?? (core.length === 1 ? core.toUpperCase() : null);
      // "Clause (c) of the act" goes on, and a point of a list waits a moment.
      const isNamed =
        /^(?:clauses?|(?:sub)?paragraphs?|(?:sub)?sections?|parts?|items?|points?|rules?|articles?)$/i;
      if (point !== null)
        return void (said[at] =
          `${point}${/[,;:.]$/.exec(word)?.[0] ?? (isNamed.test(words[at - 1] ?? '') ? '' : ',')}`);
    }
    if (/^(?:['’‘]n['’]?|n['’])$/.test(word)) return void (said[at] = 'and');
    // A letter in a formula. "y" alone sounded like "eye".
    if (/^[b-hj-np-z]$/.test(core) && !tail.startsWith('.')) return void put(core.toUpperCase());
    if (Object.hasOwn(compared, word)) {
      const isMath = [words[at - 1], words[at + 1]].every((one) =>
        /^(?:[-$€£¥]?[\d.]+\S*|\p{L}[,.;:]?)$/u.test(one ?? ''),
      );
      return void (said[at] = isMath ? compared[word] : '');
    }
    if (Object.hasOwn(beforeName, dotted) && /^\p{Lu}/u.test(words[at + 1] ?? ''))
      return void put(beforeName[dotted], after);
    if (Object.hasOwn(short, low)) return void put(short[low], after);
    if (Object.hasOwn(short, core.toLowerCase())) return void put(short[core.toLowerCase()]);
    // The pages before the first one have small numbers, as in "pp. ix–xii".
    if (/^[ivxl]+(?:[-–][ivxl]+)?$/.test(core) && /^(?:pp?\.|pages?)$/i.test(words[at - 1] ?? '')) {
      const pages = core.split(/[-–]/).map((one) => romanNumber(one.toUpperCase(), true));
      if (!pages.includes(null)) {
        said[at - 1] = pages.length > 1 ? 'pages' : 'page';
        return void put(pages.join(' to '));
      }
    }
    if (Object.hasOwn(beforeNumber, low) && startsWithNumber(at + 1))
      return void put(beforeNumber[low], after);
    const name = names[core.toLowerCase().replace(/['’]s$/, '')];
    if (name && /^\p{Lu}/u.test(core)) return void put(/['’]s$/.test(core) ? `${name}'s` : name);
    // "Apartment 4B" is no four billion.
    if (/^\d+[A-Z]$/.test(core) && places.test(words[at - 1] ?? ''))
      return void put(core.replace(/(?=\D)/, ' '));
    if (
      /^2[1-9][1-9]\d$/.test(core) &&
      /^(?:in|since|by|until|year|before|after)$/i.test(words[at - 1] ?? '')
    )
      return void put(`${core.slice(0, 2)} ${core.slice(2)}`);
    if (/^\d+!$/.test(word) && words[at + 1] === '=') return void (said[at] = `${core} factorial`);
    if (/^fl\.?$/.test(low) && /^oz\b/.test(words[at + 1] ?? '')) return void put('fluid', '');
    if (/^\d+-ft$/.test(core)) return void put(core.replace('ft', 'foot'), after);
    // "16:9", but not the verse in "John 3:1".
    if (/^\d+:\d$/.test(core) && !/^\p{Lu}/u.test(words[at - 1] ?? ''))
      return void put(core.replace(':', ' to '));
    if (low === 'fl.' && /^\d+(?:st|nd|rd|th)$/.test(words[at - 1] ?? '')) return void put('floor', after);
    if (/^(?:c|cent)\.$/.test(low) && /^\d+(?:st|nd|rd|th)$/.test(words[at - 1] ?? ''))
      return void put('century', after || (isLast ? '.' : ''));
    if (/^(?:Mon|Tues?|Wed|Thurs?|Fri|Sat|Sun)\.$/.test(dotted)) {
      const isDay =
        tail.includes(',') ||
        startsWithNumber(at + 1) ||
        /^(?:at|morning|night|evening|afternoon)\b/.test(words[at + 1] ?? '') ||
        /^(?:on|every|next|last|this)$/i.test(words[at - 1] ?? '');
      if (isDay) return void put(days[dotted.slice(0, 3)], after);
    }
    // "The US forces" sounded like "used". In a line of capitals it can be "us".
    if (core === 'US' && /\p{Ll}/u.test(words[at - 1] ?? words[at + 1] ?? '')) return void put('U S');
    if (/^yrs?\.?$/.test(low) && /^\d+$/.test(words[at - 1] ?? ''))
      return void put(words[at - 1] === '1' ? 'year' : 'years', after);
    if (Object.hasOwn(shortMonths, dotted) && startsWithNumber(at + 1))
      return void put(shortMonths[dotted], after);
    if (low === 'etc.') return void put('et cetera', after || (isLast ? '.' : ''));
    if (low === 'vs.' || low === 'vs') return void put('versus', after);
    if (dotted === 'Dr.' || dotted === 'St.') {
      const isName = /^\p{Lu}\p{Ll}/u.test(words[at + 1] ?? '');
      const isStreet = /^\p{Lu}/u.test(words[at - 1] ?? '') && !/[,.;:]$/.test(words[at - 1]) && !isName;
      if (dotted === 'Dr.') put(isStreet ? 'Drive' : 'Doctor', isStreet && isLast ? '.' : after);
      else put(isStreet ? 'Street' : 'Saint', isStreet && isLast ? '.' : after);
      return;
    }

    // Two words that only make sense together: "10 cm", "$3.5 million" and "(555) 555-0123".
    const before = around.exec(words[at - 1] ?? '')!;
    let unit = Object.hasOwn(units, core) ? units[core] : null;
    const [, whole, part] = /^(\p{L}+)\/(\p{L}+)$/u.exec(core) ?? [];
    if (!unit && Object.hasOwn(units, whole ?? '') && Object.hasOwn(per, part))
      unit = [`${units[whole][0]} per ${per[part]}`, `${units[whole][1]} per ${per[part]}`];
    if (unit && new RegExp(String.raw`^(?:${number})(?:\.\d+)?$`).test(before[2]) && !before[3])
      return void put(
        unit[isOne(before[2]) ? 0 : 1],
        tail === '.' && !isLast && !/^\p{Lu}/u.test(words[at + 1]) ? '' : heard(tail),
      );
    const size = /^(?:thousand|million|billion|trillion)$/i.test(core);
    const price = size && /^(US|AU?|CA?|NZ|HK)?([$€£¥])([\d,]+(?:\.\d+)?)$/.exec(before[2]);
    if (price && !before[3]) {
      said[at - 1] = price[3];
      const land = price[1] ? `${lands[price[1]]} ` : '';
      const { one, many } = coins[price[2]];
      return void put(`${core} ${land}${!tail && priced.test(words[at + 1] ?? '') ? one : many}`);
    }
    if (/^\d{3}$/.test(core) && word.startsWith('(') && /^\d{3}-\d{4}/.test(words[at + 1] ?? ''))
      return void (said[at] = `${digits(core)},`);
    if (/^[ap]\.?m$/i.test(core) && /^\d{1,2}(?::\d\d)?$/.test(before[2]))
      return void put(`${core[0].toUpperCase()} M`, tail === '.' && !isLast ? '' : heard(tail));

    const count = sayRoman(core.replace(/['’]s$/, ''), words[at - 1] ?? '', !!tail || isLast);
    if (count !== null) return void put(count + (/['’]s$/.test(core) ? "'s" : ''));
    // A minus is only one before a number that has a unit, or after a word. "5 -3" could be a range.
    const below = /^[-−–](\d.*)$/.exec(core);
    if (Object.hasOwn(fractions, core) && /^\d+$/.test(words[at - 1] ?? ''))
      return void put(`and ${partly(fractions[core])}`);
    let own = below ? `minus ${coreWords(below[1]) ?? below[1]}` : coreWords(core);
    if (own !== null) {
      // "A $5 bill" is one of 5 dollar.
      const isOfOne = /^(?:an?|another)$/i.test(words[at - 1] ?? '') && /^\p{Ll}/u.test(words[at + 1] ?? '');
      if ((isOfOne || priced.test(words[at + 1] ?? '')) && !tail)
        own = own.replace(/\b(dollar|euro|pound|cent)s\b/g, '$1');
      // The last dot of "U.S." or "J." only counts at the end.
      const isLetters = /^(?:\p{L}\.)*\p{L}$/u.test(core) && tail.startsWith('.');
      return void put(own, isLetters ? (isLast ? '.' : heard(tail.slice(1))) : heard(tail));
    }
    if (/^\p{Lu}$/u.test(core) && tail === '.' && !isLast) put(core, '');
  });
  return said;
}
