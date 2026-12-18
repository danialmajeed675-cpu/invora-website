import emeraldMosaicArt from '../../assets/images/prem_emerald_mosaic_1797620511418.jpg';
import peacockLotusArt from '../../assets/images/prem_peacock_lotus_1797620509248.jpg';
import crimsonZariArt from '../../assets/images/prem_crimson_zari_1797620508917.jpg';
import navyGatesArt from '../../assets/images/prem_navy_gates_1797620512226.jpg';
import velvetHeartArt from '../../assets/images/prem_velvet_heart_1797620510302.jpg';
import christmasBookArt from '../../assets/images/prem_christmas_book_1797620511536.jpg';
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
import mehndiJashnArt from '../../assets/images/lab_mehndi_jashn_1797618010931.jpg';
import fireworksPalaceArt from '../../assets/images/mela_fireworks_palace_1797507035628.jpg';
import lanternPavilionArt from '../../assets/images/mela_lantern_pavilion_1797507035069.jpg';
import chandelierBallroomArt from '../../assets/images/mela_chandelier_ballroom_1797507035525.jpg';
import palaceCourtyardArt from '../../assets/images/mela_palace_courtyard_1797507034273.jpg';
import royalNikkahArt from '../../assets/images/wedding_royal_nikkah_1797476118243.jpg';

export type PremiumInnerMode =
  | 'book-flip'
  | 'horizontal-carousel'
  | 'cinema-crossfade'
  | 'editorial-letter'
  | 'vertical-scroll';

export interface InnerModeMeta {
  mode: PremiumInnerMode;
  label: string;
  slides: string[];
}

export const INNER_MODE_CONFIG: Record<string, InnerModeMeta> = {
  // === 4 AUTO-FLIPPING 3D STORYBOOKS ===
  'prem-christmas-book': {
    mode: 'book-flip',
    label: 'Auto-Flipping Storybook',
    slides: [christmasBookArt, chandelierBallroomArt, lanternPavilionArt, christmasBookArt],
  },
  'prem-rang-mahal': {
    mode: 'book-flip',
    label: 'Auto-Flipping Storybook',
    slides: [afsanaQilaArt, palaceCourtyardArt, fireworksPalaceArt, chandelierBallroomArt],
  },
  'prem-emerald-velvet': {
    mode: 'book-flip',
    label: 'Auto-Flipping Storybook',
    slides: [emeraldGardenArt, emeraldMosaicArt, walimaChandeliersArt, firdausYasmeenArt],
  },
  'prem-jasmine-garden': {
    mode: 'book-flip',
    label: 'Auto-Flipping Storybook',
    slides: [nikkahPhoolonArt, firdausYasmeenArt, royalNikkahArt, emeraldGardenArt],
  },

  // === 4 HORIZONTAL AUTO-SLIDING DECKS ===
  'prem-emerald-mosaic': {
    mode: 'horizontal-carousel',
    label: 'Horizontal Slide Deck',
    slides: [emeraldMosaicArt, emeraldGardenArt, walimaChandeliersArt, palaceCourtyardArt],
  },
  'prem-crimson-zari': {
    mode: 'horizontal-carousel',
    label: 'Horizontal Slide Deck',
    slides: [crimsonZariArt, sheeshBaraatArt, fireworksPalaceArt, jharokhaZariArt],
  },
  'prem-navy-palace-gates': {
    mode: 'horizontal-carousel',
    label: 'Horizontal Slide Deck',
    slides: [navyGatesArt, fireworksPalaceArt, neelamShahiArt, palaceCourtyardArt],
  },
  'prem-sapphire-palace': {
    mode: 'horizontal-carousel',
    label: 'Horizontal Slide Deck',
    slides: [neelamShahiArt, navyGatesArt, lanternPavilionArt, chandFireworksArt],
  },

  // === 4 CINEMA AUTO-CROSSFADING PICTURE REELS ===
  'prem-peacock': {
    mode: 'cinema-crossfade',
    label: 'Auto-Changing Picture Reel',
    slides: [peacockLotusArt, mehndiJashnArt, fireworksPalaceArt, lanternPavilionArt],
  },
  'prem-midnight-fireworks': {
    mode: 'cinema-crossfade',
    label: 'Auto-Changing Picture Reel',
    slides: [chandFireworksArt, fireworksPalaceArt, navyGatesArt, walimaChandeliersArt],
  },
  'prem-velvet-heart': {
    mode: 'cinema-crossfade',
    label: 'Auto-Changing Picture Reel',
    slides: [velvetHeartArt, yaqootMehfilArt, chandelierBallroomArt, crimsonZariArt],
  },
  'prem-shahi-haveli': {
    mode: 'cinema-crossfade',
    label: 'Auto-Changing Picture Reel',
    slides: [sheeshBaraatArt, mehndiJashnArt, crimsonZariArt, fireworksPalaceArt],
  },

  // === 4 TYPEWRITER STATIONERY LETTERS ===
  'prem-ivory-rose': {
    mode: 'editorial-letter',
    label: 'Typewriter Letter Reveal',
    slides: [walimaChandeliersArt, nikkahPhoolonArt],
  },
  'prem-dusty-rose-silk': {
    mode: 'editorial-letter',
    label: 'Typewriter Letter Reveal',
    slides: [gulNilofarArt, chinarNoorArt],
  },
  'prem-sage-ivory': {
    mode: 'editorial-letter',
    label: 'Typewriter Letter Reveal',
    slides: [royalNikkahArt, firdausYasmeenArt],
  },
  'prem-sacred-garden': {
    mode: 'editorial-letter',
    label: 'Typewriter Letter Reveal',
    slides: [firdausYasmeenArt, nikkahPhoolonArt],
  },

  // === 4 CLASSIC VERTICAL AUTO-SCROLLS ===
  'prem-sage-gold': {
    mode: 'vertical-scroll',
    label: 'Vertical Floral Scroll',
    slides: [firdausYasmeenArt, emeraldGardenArt],
  },
  'prem-golden-paisley': {
    mode: 'vertical-scroll',
    label: 'Vertical Floral Scroll',
    slides: [jharokhaZariArt, mehndiJashnArt],
  },
  'prem-rose-gold': {
    mode: 'vertical-scroll',
    label: 'Vertical Floral Scroll',
    slides: [chinarNoorArt, walimaChandeliersArt],
  },
  'prem-blue-linen': {
    mode: 'vertical-scroll',
    label: 'Vertical Floral Scroll',
    slides: [kohsarChandniArt, neelamShahiArt],
  },
};

export function getInnerModeMeta(templateId: string, fallbackArt: string): InnerModeMeta {
  return (
    INNER_MODE_CONFIG[templateId] || {
      mode: 'vertical-scroll',
      label: 'Vertical Floral Scroll',
      slides: [fallbackArt],
    }
  );
}
