import type { MusicPreset } from '../../types';
import type { ParticleEffectMode } from '../../utils/melaArtworks';

// Brand-new bespoke artworks generated for the 20-template collection
import emeraldMosaicArt from '../../assets/images/prem_emerald_mosaic_1797620511418.jpg';
import peacockLotusArt from '../../assets/images/prem_peacock_lotus_1797620509248.jpg';
import crimsonZariArt from '../../assets/images/prem_crimson_zari_1797620508917.jpg';
import navyGatesArt from '../../assets/images/prem_navy_gates_1797620512226.jpg';
import velvetHeartArt from '../../assets/images/prem_velvet_heart_1797620510302.jpg';
import christmasBookArt from '../../assets/images/prem_christmas_book_1797620511536.jpg';

// Existing rich curated artworks from /src/assets/images/
import emeraldGardenArt from '../../assets/images/valima_emerald_garden_1797507754984.jpg';
import firdausYasmeenArt from '../../assets/images/sig_firdaus_yasmeen_1797615573668.jpg';
import jharokhaZariArt from '../../assets/images/sig_jharokha_zari_1797615572486.jpg';
import chinarNoorArt from '../../assets/images/sig_chinar_noor_1797615597302.jpg';
import afsanaQilaArt from '../../assets/images/sig_afsana_qila_1797615598153.jpg';
import yaqootMehfilArt from '../../assets/images/sig_yaqoot_mehfil_1797615597245.jpg';
import gulNilofarArt from '../../assets/images/sig_gul_nilofar_1797615570800.jpg';
import kohsarChandniArt from '../../assets/images/sig_kohsar_chandni_1797615571919.jpg';
import neelamShahiArt from '../../assets/images/sig_neelam_shahi_1797615597127.jpg';
import nikkahPhoolonArt from '../../assets/images/lab_nikkah_phoolon_1797618013073.jpg';
import chandFireworksArt from '../../assets/images/lab_chand_fireworks_1797618011290.jpg';
import sheeshBaraatArt from '../../assets/images/lab_sheesh_baraat_1797618011675.jpg';
import walimaChandeliersArt from '../../assets/images/lab_walima_chandeliers_1797618013375.jpg';
import royalNikkahArt from '../../assets/images/wedding_royal_nikkah_1797476118243.jpg';

export type PremiumCategory =
  | 'All'
  | 'Wedding'
  | 'Nikah'
  | 'Mehndi'
  | 'Walima'
  | 'Save the Date'
  | 'Christmas';

export const PREMIUM_CATEGORIES: PremiumCategory[] = [
  'All',
  'Wedding',
  'Nikah',
  'Mehndi',
  'Walima',
  'Save the Date',
  'Christmas',
];

export type PremiumOpeningStyle =
  | 'mosaic-doors'
  | 'velvet-envelope'
  | 'ornamental-doors'
  | 'peacock-curtains'
  | 'zari-curtains'
  | 'paisley-scroll'
  | 'palace-arch-doors'
  | 'ribbon-bow'
  | 'wax-seal-letter'
  | 'fireworks-lantern'
  | 'heart-split'
  | 'book-cover';

export interface PremiumSubEvent {
  id: string;
  label: string;
  enabled: boolean;
  date: string;
  time: string;
  venue: string;
}

export interface PremiumInvitationData {
  brideName: string;
  groomName: string;
  parentsNames: string;
  eventTitle: string;
  eventDate: string; // ISO YYYY-MM-DD for live countdown
  eventTime: string;
  venueName: string;
  venueAddress: string;
  googleMapsUrl: string;
  message: string;
  rsvpPhone: string;
  whatsappNumber: string;
  couplePhotoUrl?: string;
  fontChoice: 'Cormorant Garamond' | 'Playfair Display' | 'Cinzel' | 'Lora';
  accentOverride?: string;
  events: PremiumSubEvent[];
  sections: {
    parents: boolean;
    countdown: boolean;
    photo: boolean;
    multiEvents: boolean;
    mapButton: boolean;
    rsvp: boolean;
  };
}

export interface PremiumTemplateDef {
  id: string;
  num: string;
  name: string;
  collection:
    | 'Royal & Emerald'
    | 'Traditional Pakistani'
    | 'Floral & Elegant'
    | 'Royal & Dramatic'
    | 'Special Event';
  category: Exclude<PremiumCategory, 'All'>;
  pricePkr: number;
  tagline: string;
  openingStyle: PremiumOpeningStyle;
  openingLabel: string;
  artwork: string;
  particleMode: ParticleEffectMode;
  musicPreset: MusicPreset;
  isLightPaper: boolean;
  palette: {
    bg: string;
    surface: string;
    text: string;
    muted: string;
    accent: string;
    coverA: string;
    coverB: string;
    border: string;
  };
  defaultData: PremiumInvitationData;
}

export const DEFAULT_EVENTS: PremiumSubEvent[] = [
  { id: 'dholki', label: 'Dholki', enabled: false, date: '2027-04-20', time: '8:00 PM', venue: 'Residence Lawn' },
  { id: 'mayun', label: 'Mayun', enabled: false, date: '2027-04-21', time: '7:30 PM', venue: 'Family Courtyard' },
  { id: 'mehndi', label: 'Mehndi', enabled: true, date: '2027-04-22', time: '8:00 PM', venue: 'Garden Marquee' },
  { id: 'nikah', label: 'Nikah', enabled: true, date: '2027-04-23', time: '1:30 PM', venue: 'Heritage Pavilion' },
  { id: 'baraat', label: 'Baraat', enabled: true, date: '2027-04-24', time: '7:30 PM', venue: 'Royal Ballroom' },
  { id: 'walima', label: 'Walima', enabled: true, date: '2027-04-25', time: '8:00 PM', venue: 'Grand Lawn' },
  { id: 'reception', label: 'Reception', enabled: false, date: '2027-04-26', time: '7:30 PM', venue: 'Crystal Hall' },
  { id: 'save-the-date', label: 'Save the Date', enabled: false, date: '2027-04-24', time: '7:30 PM', venue: 'Lahore' },
];

function makeSample(
  brideName: string,
  groomName: string,
  eventTitle: string,
  venueName: string,
  venueAddress: string,
  eventDate: string,
  eventTime: string,
  message: string,
  fontChoice: PremiumInvitationData['fontChoice'] = 'Cormorant Garamond',
): PremiumInvitationData {
  return {
    brideName,
    groomName,
    parentsNames: 'Mr. & Mrs. Tariq Mahmood · Mr. & Mrs. Kamran Qureshi',
    eventTitle,
    eventDate,
    eventTime,
    venueName,
    venueAddress,
    googleMapsUrl: `https://maps.google.com/?q=${encodeURIComponent(`${venueName} ${venueAddress}`)}`,
    message,
    rsvpPhone: '+92 308 6867338',
    whatsappNumber: '923086867338',
    fontChoice,
    events: DEFAULT_EVENTS.map((e) => ({ ...e })),
    sections: {
      parents: true,
      countdown: true,
      photo: true,
      multiEvents: true,
      mapButton: true,
      rsvp: true,
    },
  };
}

export const PREMIUM_20_TEMPLATES: PremiumTemplateDef[] = [
  // === 1. ROYAL & EMERALD COLLECTION ===
  {
    id: 'prem-emerald-mosaic',
    num: '01',
    name: 'Emerald Mosaic',
    collection: 'Royal & Emerald',
    category: 'Nikah',
    pricePkr: 4500,
    tagline: 'Emerald & ivory geometric Islamic arch with antique gold double doors.',
    openingStyle: 'mosaic-doors',
    openingLabel: 'Geometric Double Doors',
    artwork: emeraldMosaicArt,
    particleMode: 'engagement-jasmine',
    musicPreset: 'wedding-sitar-harp',
    isLightPaper: false,
    palette: {
      bg: '#08261D',
      surface: '#0F382B',
      text: '#FAF6EC',
      muted: '#C8DDD3',
      accent: '#DFBE73',
      coverA: '#0A3326',
      coverB: '#051A13',
      border: '#DFBE73',
    },
    defaultData: makeSample(
      'Zoya',
      'Faisal',
      'Sacred Nikah Ceremony',
      'Badshahi Heritage Pavilion',
      'Walled City Road, Lahore',
      '2027-04-23',
      '1:30 PM',
      'With gratitude to Allah Almighty, we cordially invite you to witness the sacred Nikah of our beloved children.',
      'Cinzel',
    ),
  },
  {
    id: 'prem-emerald-velvet',
    num: '02',
    name: 'Emerald Velvet',
    collection: 'Royal & Emerald',
    category: 'Walima',
    pricePkr: 4900,
    tagline: 'Deep emerald velvet with gold floral embroidery & wax-seal unfold.',
    openingStyle: 'velvet-envelope',
    openingLabel: 'Velvet Wax-Seal Envelope',
    artwork: emeraldGardenArt,
    particleMode: 'shadi-royal',
    musicPreset: 'wedding-champagne-waltz',
    isLightPaper: false,
    palette: {
      bg: '#071F18',
      surface: '#0E3327',
      text: '#F7F1E2',
      muted: '#B9CFC4',
      accent: '#E2C278',
      coverA: '#0F3B2B',
      coverB: '#071E16',
      border: '#E2C278',
    },
    defaultData: makeSample(
      'Aiman',
      'Hassan',
      'Royal Walima Reception',
      'Serena Hotel — Emerald Lawn',
      'Sector G-5/1, Islamabad',
      '2027-04-25',
      '8:00 PM',
      'Your gracious presence and heartfelt prayers will make this evening of celebration truly unforgettable.',
    ),
  },
  {
    id: 'prem-sage-gold',
    num: '03',
    name: 'Sage & Gold',
    collection: 'Royal & Emerald',
    category: 'Wedding',
    pricePkr: 4200,
    tagline: 'Sage green embossed florals, gold filigree frame & double-door reveal.',
    openingStyle: 'ornamental-doors',
    openingLabel: 'Embossed Double Doors',
    artwork: firdausYasmeenArt,
    particleMode: 'engagement-jasmine',
    musicPreset: 'wedding-rose-serenade',
    isLightPaper: true,
    palette: {
      bg: '#E8EFE9',
      surface: '#FBFDFB',
      text: '#1E352A',
      muted: '#526B5D',
      accent: '#B08D44',
      coverA: '#708E7A',
      coverB: '#4D6957',
      border: '#C9A962',
    },
    defaultData: makeSample(
      'Mahnoor',
      'Rehan',
      'Wedding Celebration',
      'Royal Palm Courtyard',
      'Canal Bank Road, Lahore',
      '2027-05-02',
      '7:30 PM',
      'Together with our families, we joyfully invite you to celebrate the beginning of our forever.',
      'Playfair Display',
    ),
  },
  {
    id: 'prem-peacock',
    num: '04',
    name: 'Peacock',
    collection: 'Royal & Emerald',
    category: 'Mehndi',
    pricePkr: 5200,
    tagline: 'Iridescent teal peacock feathers, floating pink lotus & gold drapery.',
    openingStyle: 'peacock-curtains',
    openingLabel: 'Peacock Silk Curtains',
    artwork: peacockLotusArt,
    particleMode: 'mehndi-marigold',
    musicPreset: 'mehndi-folk-jhoomar',
    isLightPaper: false,
    palette: {
      bg: '#06262F',
      surface: '#0C3D49',
      text: '#FDF6F0',
      muted: '#B8DCE0',
      accent: '#F2C76E',
      coverA: '#0E5563',
      coverB: '#062933',
      border: '#F2C76E',
    },
    defaultData: makeSample(
      'Hania',
      'Arsalan',
      'Peacock Mehndi Gala',
      'Pearl Continental Pool Lawn',
      'Club Road, Karachi',
      '2027-05-08',
      '8:00 PM',
      'Join us amidst iridescent teal arches, lotus reflections, dhol beats and vibrant floral festivities.',
    ),
  },

  // === 2. TRADITIONAL PAKISTANI COLLECTION ===
  {
    id: 'prem-crimson-zari',
    num: '05',
    name: 'Crimson Zari',
    collection: 'Traditional Pakistani',
    category: 'Wedding',
    pricePkr: 5500,
    tagline: 'Deep crimson velvet, traditional zardozi paisley & parting stage curtains.',
    openingStyle: 'zari-curtains',
    openingLabel: 'Zardozi Velvet Curtains',
    artwork: crimsonZariArt,
    particleMode: 'shadi-royal',
    musicPreset: 'wedding-velvet-strings',
    isLightPaper: false,
    palette: {
      bg: '#2A060B',
      surface: '#450B14',
      text: '#FFF6E8',
      muted: '#E8C5C1',
      accent: '#E8C26A',
      coverA: '#6E0E1C',
      coverB: '#36060D',
      border: '#E8C26A',
    },
    defaultData: makeSample(
      'Alizeh',
      'Shahzaib',
      'Shahi Baraat Ceremony',
      'PC Grand Marquee',
      'Mall Road, Lahore',
      '2027-05-14',
      '7:30 PM',
      'Wrapped in crimson velvet and gold zardozi, we invite you to bless the union of Alizeh and Shahzaib.',
      'Cinzel',
    ),
  },
  {
    id: 'prem-golden-paisley',
    num: '06',
    name: 'Golden Paisley',
    collection: 'Traditional Pakistani',
    category: 'Mehndi',
    pricePkr: 4600,
    tagline: 'Red & antique gold paisley scroll framed in traditional Pakistani motifs.',
    openingStyle: 'paisley-scroll',
    openingLabel: 'Royal Paisley Scroll',
    artwork: jharokhaZariArt,
    particleMode: 'mehndi-marigold',
    musicPreset: 'mehndi-genda-dholki',
    isLightPaper: false,
    palette: {
      bg: '#3B0B0D',
      surface: '#581214',
      text: '#FFF7E6',
      muted: '#F0CFA8',
      accent: '#F5CA5E',
      coverA: '#7F1D1D',
      coverB: '#450A0A',
      border: '#F5CA5E',
    },
    defaultData: makeSample(
      'Nimra',
      'Taimoor',
      'Rasm-e-Heena & Baraat',
      'Faletti’s Grand Ballroom',
      'Egerton Road, Lahore',
      '2027-05-21',
      '8:00 PM',
      'Celebrate timeless Pakistani heritage with live dhol, floral chandeliers and warm family traditions.',
    ),
  },
  {
    id: 'prem-rang-mahal',
    num: '07',
    name: 'Rang Mahal',
    collection: 'Traditional Pakistani',
    category: 'Wedding',
    pricePkr: 5400,
    tagline: 'Warm antique gold palace arches, carved floral pillars & royal doors.',
    openingStyle: 'palace-arch-doors',
    openingLabel: 'Antique Gold Palace Doors',
    artwork: afsanaQilaArt,
    particleMode: 'starry-fireworks',
    musicPreset: 'wedding-sitar-harp',
    isLightPaper: false,
    palette: {
      bg: '#23170A',
      surface: '#382510',
      text: '#FDF5E2',
      muted: '#DFC99B',
      accent: '#F1CA6B',
      coverA: '#6E4B19',
      coverB: '#2E1E09',
      border: '#F1CA6B',
    },
    defaultData: makeSample(
      'Sajal',
      'Danyal',
      'Rang Mahal Wedding Gala',
      'Shahi Qila Heritage Courtyard',
      'Fort Road, Lahore',
      '2027-05-28',
      '7:30 PM',
      'Step through carved golden palace arches into a grand evening of music, blessings and celebration.',
      'Cinzel',
    ),
  },
  {
    id: 'prem-rose-gold',
    num: '08',
    name: 'Rose & Gold',
    collection: 'Traditional Pakistani',
    category: 'Walima',
    pricePkr: 4700,
    tagline: 'Dusty pink silk, carved rose ornaments & shimmering gold embroidery.',
    openingStyle: 'ribbon-bow',
    openingLabel: 'Satin Ribbon Unwrap',
    artwork: chinarNoorArt,
    particleMode: 'anniversary-candles',
    musicPreset: 'wedding-rose-serenade',
    isLightPaper: true,
    palette: {
      bg: '#F8EAEC',
      surface: '#FFF9FA',
      text: '#47212A',
      muted: '#7B4E58',
      accent: '#C29148',
      coverA: '#B86F82',
      coverB: '#7F3F51',
      border: '#D4A85F',
    },
    defaultData: makeSample(
      'Esha',
      'Zain',
      'Walima Reception',
      'Marriott Crystal Marquee',
      'Aga Khan Road, Islamabad',
      '2027-06-05',
      '8:00 PM',
      'Surrounded by blooming dusty roses and soft candlelight, celebrate Esha and Zain’s new chapter.',
      'Playfair Display',
    ),
  },

  // === 3. FLORAL & ELEGANT COLLECTION ===
  {
    id: 'prem-jasmine-garden',
    num: '09',
    name: 'Jasmine Garden',
    collection: 'Floral & Elegant',
    category: 'Nikah',
    pricePkr: 3900,
    tagline: 'Ivory linen, fragrant motia jasmine sprigs & delicate gold hairline border.',
    openingStyle: 'wax-seal-letter',
    openingLabel: 'Gold Wax Seal Letter',
    artwork: nikkahPhoolonArt,
    particleMode: 'engagement-jasmine',
    musicPreset: 'wedding-piano-minimal',
    isLightPaper: true,
    palette: {
      bg: '#FAF6EE',
      surface: '#FFFFFF',
      text: '#233429',
      muted: '#5A6D60',
      accent: '#B79347',
      coverA: '#F1E8D6',
      coverB: '#DDD0B5',
      border: '#CBB072',
    },
    defaultData: makeSample(
      'Areej',
      'Omar',
      'Morning Nikah Ceremony',
      'Shalimar Jasmine Garden',
      'GT Road Wing, Lahore',
      '2027-06-12',
      '12:00 PM',
      'In the fragrance of fresh motia and morning sunlight, please join us for our blessed Nikah.',
    ),
  },
  {
    id: 'prem-ivory-rose',
    num: '10',
    name: 'Ivory Rose',
    collection: 'Floral & Elegant',
    category: 'Walima',
    pricePkr: 4100,
    tagline: 'Warm cream backdrop, blush garden roses & sculpted golden floral arch.',
    openingStyle: 'ornamental-doors',
    openingLabel: 'Floral Arch Opening',
    artwork: walimaChandeliersArt,
    particleMode: 'anniversary-candles',
    musicPreset: 'wedding-champagne-waltz',
    isLightPaper: true,
    palette: {
      bg: '#FBF5EE',
      surface: '#FFFFFF',
      text: '#382520',
      muted: '#73574F',
      accent: '#C49A52',
      coverA: '#E9D6C4',
      coverB: '#CBB19A',
      border: '#D6B67C',
    },
    defaultData: makeSample(
      'Sana',
      'Waleed',
      'Walima Luncheon',
      'Nishat Ivory Hall',
      'Johar Town, Lahore',
      '2027-06-18',
      '1:30 PM',
      'With love and gratitude, our families invite you to share an afternoon of roses, laughter and prayers.',
      'Playfair Display',
    ),
  },
  {
    id: 'prem-dusty-rose-silk',
    num: '11',
    name: 'Dusty Rose Silk',
    collection: 'Floral & Elegant',
    category: 'Save the Date',
    pricePkr: 3500,
    tagline: 'Soft pink silk folds, embossed rose crest & gilded invitation panel.',
    openingStyle: 'ribbon-bow',
    openingLabel: 'Blush Silk Bow Untie',
    artwork: gulNilofarArt,
    particleMode: 'engagement-jasmine',
    musicPreset: 'wedding-rose-serenade',
    isLightPaper: true,
    palette: {
      bg: '#F5E4E7',
      surface: '#FFF7F8',
      text: '#4B242E',
      muted: '#825460',
      accent: '#B98A48',
      coverA: '#CC8D9C',
      coverB: '#9E5E6F',
      border: '#D5AE70',
    },
    defaultData: makeSample(
      'Kiran',
      'Farhan',
      'Save the Date',
      'Clifton Conservatory',
      'Block 4, Karachi',
      '2027-07-04',
      '7:00 PM',
      'Kindly reserve this special evening in your calendar as we prepare to begin our forever together.',
      'Lora',
    ),
  },
  {
    id: 'prem-sage-ivory',
    num: '12',
    name: 'Sage Ivory',
    collection: 'Floral & Elegant',
    category: 'Nikah',
    pricePkr: 3900,
    tagline: 'Pale sage paper, white garden blooms, satin ribbon & embossed wax seal.',
    openingStyle: 'velvet-envelope',
    openingLabel: 'Satin Ribbon & Wax Seal',
    artwork: royalNikkahArt,
    particleMode: 'engagement-jasmine',
    musicPreset: 'wedding-piano-minimal',
    isLightPaper: true,
    palette: {
      bg: '#EEF3EE',
      surface: '#FCFEFC',
      text: '#22382C',
      muted: '#587063',
      accent: '#9C8A5B',
      coverA: '#A9BFA9',
      coverB: '#6E8971',
      border: '#B8A878',
    },
    defaultData: makeSample(
      'Ayesha',
      'Saad',
      'Nikah & Family Lunch',
      'Avari Garden Terrace',
      'The Mall, Lahore',
      '2027-07-11',
      '1:00 PM',
      'Two hearts united in faith and love — please bless Ayesha and Saad with your presence and duas.',
    ),
  },
  {
    id: 'prem-sacred-garden',
    num: '13',
    name: 'Sacred Garden',
    collection: 'Floral & Elegant',
    category: 'Save the Date',
    pricePkr: 3600,
    tagline: 'Cream linen texture, botanical olive leaves & quiet heirloom minimalism.',
    openingStyle: 'wax-seal-letter',
    openingLabel: 'Botanical Fold Open',
    artwork: firdausYasmeenArt,
    particleMode: 'engagement-jasmine',
    musicPreset: 'wedding-piano-minimal',
    isLightPaper: true,
    palette: {
      bg: '#F6F1E6',
      surface: '#FDFBF7',
      text: '#2C3325',
      muted: '#646C5B',
      accent: '#8C7A4A',
      coverA: '#DFD6C0',
      coverB: '#B8AC92',
      border: '#B8A779',
    },
    defaultData: makeSample(
      'Mariam',
      'Imran',
      'Save the Date',
      'Monal Botanical Deck',
      'Margalla Hills, Islamabad',
      '2027-07-24',
      '5:30 PM',
      'Save the date for an intimate celebration surrounded by nature, warm lights and cherished family.',
      'Lora',
    ),
  },
  {
    id: 'prem-blue-linen',
    num: '14',
    name: 'Blue Linen',
    collection: 'Floral & Elegant',
    category: 'Save the Date',
    pricePkr: 3800,
    tagline: 'Powder blue & ivory linen weave with crisp botanical stems.',
    openingStyle: 'paisley-scroll',
    openingLabel: 'Linen Scroll Unroll',
    artwork: kohsarChandniArt,
    particleMode: 'engagement-jasmine',
    musicPreset: 'wedding-champagne-waltz',
    isLightPaper: true,
    palette: {
      bg: '#EAF0F6',
      surface: '#FAFCFE',
      text: '#1B2F45',
      muted: '#536A82',
      accent: '#A48C56',
      coverA: '#7F9FBD',
      coverB: '#4A6E91',
      border: '#9FB6CD',
    },
    defaultData: makeSample(
      'Fiza',
      'Bilal',
      'Save the Date · Walima',
      'Margalla Blue Lawn',
      'F-6/2, Islamabad',
      '2027-08-07',
      '7:00 PM',
      'Mark your calendar for a serene evening of music, laughter and heartfelt memories.',
    ),
  },

  // === 4. ROYAL & DRAMATIC COLLECTION ===
  {
    id: 'prem-navy-palace-gates',
    num: '15',
    name: 'Navy Palace Gates',
    collection: 'Royal & Dramatic',
    category: 'Wedding',
    pricePkr: 5800,
    tagline: 'Towering dark navy Mughal double gates inlaid with gold royal embroidery.',
    openingStyle: 'palace-arch-doors',
    openingLabel: 'Navy Palace Double Gates',
    artwork: navyGatesArt,
    particleMode: 'starry-fireworks',
    musicPreset: 'wedding-velvet-strings',
    isLightPaper: false,
    palette: {
      bg: '#091529',
      surface: '#112444',
      text: '#FAF5E8',
      muted: '#BAC7DC',
      accent: '#E9C56E',
      coverA: '#13284A',
      coverB: '#071021',
      border: '#E9C56E',
    },
    defaultData: makeSample(
      'Mehwish',
      'Zohaib',
      'Royal Baraat Banquet',
      'Royal Fort Grand Gates',
      'Shahrah-e-Quaid, Lahore',
      '2027-08-14',
      '8:00 PM',
      'The royal gates open wide to welcome you to the grand wedding celebration of Mehwish & Zohaib.',
      'Cinzel',
    ),
  },
  {
    id: 'prem-midnight-fireworks',
    num: '16',
    name: 'Midnight & Fireworks',
    collection: 'Royal & Dramatic',
    category: 'Walima',
    pricePkr: 5900,
    tagline: 'Midnight black & gold palace silhouettes with bursting sky fireworks.',
    openingStyle: 'fireworks-lantern',
    openingLabel: 'Sky Lantern & Fireworks',
    artwork: chandFireworksArt,
    particleMode: 'starry-fireworks',
    musicPreset: 'wedding-sitar-harp',
    isLightPaper: false,
    palette: {
      bg: '#06080F',
      surface: '#111626',
      text: '#FFF8EA',
      muted: '#C6CBD6',
      accent: '#F5D16E',
      coverA: '#121829',
      coverB: '#05070C',
      border: '#F5D16E',
    },
    defaultData: makeSample(
      'Tania',
      'Junaid',
      'Midnight Fireworks Walima',
      'Lakeview Grand Pavilion',
      'Rawal Dam Road, Islamabad',
      '2027-08-21',
      '8:30 PM',
      'Under a sky lit with golden fireworks and twinkling stars, join us for a night to remember.',
    ),
  },
  {
    id: 'prem-sapphire-palace',
    num: '17',
    name: 'Sapphire Palace',
    collection: 'Royal & Dramatic',
    category: 'Wedding',
    pricePkr: 5600,
    tagline: 'Luxurious golden palace doors, sapphire reflection pool & warm lanterns.',
    openingStyle: 'mosaic-doors',
    openingLabel: 'Golden Sapphire Doors',
    artwork: neelamShahiArt,
    particleMode: 'sky-lanterns',
    musicPreset: 'wedding-champagne-waltz',
    isLightPaper: false,
    palette: {
      bg: '#071B33',
      surface: '#0E2D52',
      text: '#FDF6E9',
      muted: '#B9CCE3',
      accent: '#F0CA6C',
      coverA: '#0E335C',
      coverB: '#051426',
      border: '#F0CA6C',
    },
    defaultData: makeSample(
      'Ramsha',
      'Salman',
      'Sapphire Palace Reception',
      'PC Royal Sapphire Hall',
      'The Mall, Rawalpindi',
      '2027-09-04',
      '8:00 PM',
      'An unforgettable royal evening bathed in warm lantern glow and timeless sapphire elegance.',
      'Cinzel',
    ),
  },
  {
    id: 'prem-velvet-heart',
    num: '18',
    name: 'Velvet Heart',
    collection: 'Royal & Dramatic',
    category: 'Wedding',
    pricePkr: 5300,
    tagline: 'Deep burgundy velvet drapes with a gilded heart floral wreath reveal.',
    openingStyle: 'heart-split',
    openingLabel: 'Velvet Heart Split Reveal',
    artwork: velvetHeartArt,
    particleMode: 'shadi-royal',
    musicPreset: 'anniversary-blush-sonnet',
    isLightPaper: false,
    palette: {
      bg: '#230710',
      surface: '#3B0D1C',
      text: '#FFF2F4',
      muted: '#E0B9C2',
      accent: '#E8C27A',
      coverA: '#5E1128',
      coverB: '#280711',
      border: '#E8C27A',
    },
    defaultData: makeSample(
      'Noor',
      'Hamza',
      'Celebration of Love',
      'Candlelight Manor Ballroom',
      'DHA Phase 5, Lahore',
      '2027-09-18',
      '8:00 PM',
      'Two hearts, one timeless story — join us as we celebrate a lifetime of love and devotion.',
      'Playfair Display',
    ),
  },

  // === 5. SPECIAL EVENT COLLECTION ===
  {
    id: 'prem-shahi-haveli',
    num: '19',
    name: 'Shahi Haveli',
    collection: 'Special Event',
    category: 'Wedding',
    pricePkr: 5700,
    tagline: 'Grand Pakistani wedding stage, floral mirror entrance & palace fireworks.',
    openingStyle: 'peacock-curtains',
    openingLabel: 'Grand Haveli Stage Reveal',
    artwork: sheeshBaraatArt,
    particleMode: 'starry-fireworks',
    musicPreset: 'wedding-velvet-strings',
    isLightPaper: false,
    palette: {
      bg: '#240E0C',
      surface: '#3C1914',
      text: '#FFF5E5',
      muted: '#E6C6AF',
      accent: '#F5CD67',
      coverA: '#70201B',
      coverB: '#2B0C0A',
      border: '#F5CD67',
    },
    defaultData: makeSample(
      'Laiba',
      'Usman',
      'Grand Shahi Haveli Wedding',
      'Barood Khana Royal Haveli',
      'Gulberg III, Lahore',
      '2027-10-02',
      '7:30 PM',
      'Celebrate a magnificent night of Pakistani hospitality, music, fireworks and grand floral stage decor.',
    ),
  },
  {
    id: 'prem-christmas-book',
    num: '20',
    name: 'The Christmas Book',
    collection: 'Special Event',
    category: 'Christmas',
    pricePkr: 4800,
    tagline: 'Real hardcover 3D book opening with snow-dusted pine arch & warm lights.',
    openingStyle: 'book-cover',
    openingLabel: 'Hardcover Book Opening',
    artwork: christmasBookArt,
    particleMode: 'anniversary-candles',
    musicPreset: 'birthday-peony-chimes',
    isLightPaper: true,
    palette: {
      bg: '#F8F2E6',
      surface: '#FFFCF6',
      text: '#1C3026',
      muted: '#586A60',
      accent: '#A62B32',
      coverA: '#133829',
      coverB: '#091E15',
      border: '#C9A457',
    },
    defaultData: {
      brideName: 'The Miller Family',
      groomName: 'Christmas Gala',
      parentsNames: 'Hosted with warmth by Claire & Daniel Miller',
      eventTitle: 'Annual Christmas Celebration',
      eventDate: '2027-12-25',
      eventTime: '6:30 PM',
      venueName: 'Pinecrest Winter Conservatory',
      venueAddress: '240 Evergreen Lane, Hilltop Estate',
      googleMapsUrl: 'https://maps.google.com/?q=Pinecrest+Winter+Conservatory',
      message:
        'Open our holiday keepsake book and join us by the fireplace for carols, spiced cider, candlelight dinner and joyful Christmas cheer.',
      rsvpPhone: '+1 555 248 1225',
      whatsappNumber: '15552481225',
      fontChoice: 'Playfair Display',
      events: [
        { id: 'carols', label: 'Carols & Cocoa', enabled: true, date: '2027-12-25', time: '6:30 PM', venue: 'Fireside Lounge' },
        { id: 'dinner', label: 'Christmas Dinner', enabled: true, date: '2027-12-25', time: '7:45 PM', venue: 'Glass Conservatory' },
        { id: 'exchange', label: 'Gift Exchange', enabled: true, date: '2027-12-25', time: '9:15 PM', venue: 'Main Tree Hall' },
      ],
      sections: {
        parents: true,
        countdown: true,
        photo: true,
        multiEvents: true,
        mapButton: true,
        rsvp: true,
      },
    },
  },
];

// Export secondary ambient photo helper for gallery/modal variety
export { yaqootMehfilArt };
