import palaceCourtyardArt from '../assets/images/mela_palace_courtyard_1797507034273.jpg';
import mehndiCourtyardArt from '../assets/images/mela_mehndi_courtyard_1797507034695.jpg';
import fireworksPalaceArt from '../assets/images/mela_fireworks_palace_1797507035628.jpg';
import lanternPavilionArt from '../assets/images/mela_lantern_pavilion_1797507035069.jpg';
import chandelierBallroomArt from '../assets/images/mela_chandelier_ballroom_1797507035525.jpg';
import shadiNikkahArt from '../assets/images/shadi_nikkah_filigree_1797507735432.jpg';
import valimaGardenArt from '../assets/images/valima_emerald_garden_1797507754984.jpg';
import birthdayCakeArt from '../assets/images/birthday_cake_gala_1797507736197.jpg';
import engagementRingsArt from '../assets/images/engagement_rings_jasmine_1797507754132.jpg';
import anniversaryCandleArt from '../assets/images/anniversary_candle_roses_1797507735809.jpg';
import angooriHaveliArt from '../assets/images/sig_angoori_haveli_1797615571604.jpg';
import jharokhaZariArt from '../assets/images/sig_jharokha_zari_1797615572486.jpg';
import kohsarChandniArt from '../assets/images/sig_kohsar_chandni_1797615571919.jpg';
import gulNilofarArt from '../assets/images/sig_gul_nilofar_1797615570800.jpg';
import firdausYasmeenArt from '../assets/images/sig_firdaus_yasmeen_1797615573668.jpg';
import yaqootMehfilArt from '../assets/images/sig_yaqoot_mehfil_1797615597245.jpg';
import neelamShahiArt from '../assets/images/sig_neelam_shahi_1797615597127.jpg';
import morBaharArt from '../assets/images/sig_mor_bahar_1797615597425.jpg';
import chinarNoorArt from '../assets/images/sig_chinar_noor_1797615597302.jpg';
import afsanaQilaArt from '../assets/images/sig_afsana_qila_1797615598153.jpg';
import type {
  AnimationStyle,
  InvitationCategory,
  InvitationDetails,
  InvitationTemplate,
} from '../types';

export type MelaVideoStyle =
  | 'palace-gates'
  | 'marigold-dholki'
  | 'starry-fireworks'
  | 'sky-lanterns'
  | 'chandelier-sparkle';

export type ParticleEffectMode =
  | 'shadi-royal'
  | 'mehndi-marigold'
  | 'starry-fireworks'
  | 'sky-lanterns'
  | 'birthday-confetti'
  | 'engagement-jasmine'
  | 'anniversary-candles';

export type OpeningMechanism =
  | 'rose-pluck'
  | 'diya-circle'
  | 'balloon-pop'
  | 'lantern-sky'
  | 'firework-launch'
  | 'wax-seal'
  | 'iris-mandala'
  | 'ring-constellation';

export interface MelaSceneConfig {
  style: AnimationStyle;
  artworkSrc: string;
  particleMode: ParticleEffectMode;
  openingStyle: OpeningMechanism;
  gateMode: 'doors' | 'curtains' | 'fireworks' | 'lanterns' | 'chandelier';
  badgeLabel: string;
  suiteLabel: string;
  coverTitle: string;
  guestWelcome: string;
  playCta: string;
  ritualActionLabel: string;
  preludeLead: string;
  preludeSubtitle: string;
  blessingCta: string;
  blessingToast: string;
}

export const MELA_ARTWORKS: Record<MelaVideoStyle, string> = {
  'palace-gates': palaceCourtyardArt,
  'marigold-dholki': mehndiCourtyardArt,
  'starry-fireworks': fireworksPalaceArt,
  'sky-lanterns': lanternPavilionArt,
  'chandelier-sparkle': chandelierBallroomArt,
};

export const OCCASION_ARTWORKS = {
  shadiNikkah: shadiNikkahArt,
  valimaGarden: valimaGardenArt,
  palaceCourtyard: palaceCourtyardArt,
  fireworksPalace: fireworksPalaceArt,
  lanternPavilion: lanternPavilionArt,
  chandelierBallroom: chandelierBallroomArt,
  mehndiCourtyard: mehndiCourtyardArt,
  birthdayCake: birthdayCakeArt,
  engagementRings: engagementRingsArt,
  anniversaryCandles: anniversaryCandleArt,
};

/**
 * All 30 templates now support the full 9:16 Animated Video Invitation experience.
 */
export function isMelaVideoStyle(_style?: AnimationStyle): boolean {
  return true;
}

export function isOriginalMelaStyle(style: AnimationStyle): style is MelaVideoStyle {
  return (
    style === 'palace-gates' ||
    style === 'marigold-dholki' ||
    style === 'starry-fireworks' ||
    style === 'sky-lanterns' ||
    style === 'chandelier-sparkle'
  );
}

/**
 * Resolves the exact 9:16 occasion-authentic artwork so every Wedding, Mehndi,
 * Birthday, Engagement, and Anniversary card genuinely reflects its event.
 */
export function getTemplateArtwork(
  template: Pick<InvitationTemplate, 'id' | 'category' | 'designVariant' | 'animationStyle' | 'artworkUrl'>,
): string {
  const { id, designVariant, category, animationStyle, artworkUrl } = template;
  const key = designVariant || id;

  // Always honor real custom wallpapers for the 5 Lab & 20 Premium templates
  if ((id.startsWith('lab-') || id.startsWith('prem-')) && artworkUrl) {
    return artworkUrl;
  }

  // 10 Original INVORA Signature Collection Artworks
  if (key === 'wed-burgundy-manor') return angooriHaveliArt;
  if (key === 'wed-sandstone-darbar') return jharokhaZariArt;
  if (key === 'wed-hunza-starlight') return kohsarChandniArt;
  if (key === 'eng-kamal-sarovar') return gulNilofarArt;
  if (key === 'wed-bagh-e-motia') return firdausYasmeenArt;
  if (key === 'ann-yaqoot-shaam') return yaqootMehfilArt;
  if (key === 'wed-neel-parda') return neelamShahiArt;
  if (key === 'meh-taoos-rang') return morBaharArt;
  if (key === 'ann-sabz-jungle') return chinarNoorArt;
  if (key === 'bday-qila-jashn') return afsanaQilaArt;

  if (category === 'Wedding') {
    if (key === 'wed-nikkah-arch' || key === 'wed-nikkah-minimal') return shadiNikkahArt;
    if (key === 'wed-walima-portrait' || key === 'wed-barat-emerald' || key === 'wed-garden-rose') {
      return valimaGardenArt;
    }
    if (key === 'wed-shahi-jharokha') return palaceCourtyardArt;
    if (key === 'wed-baraat-palki') return fireworksPalaceArt;
    if (key === 'wed-chandni-fanoos') return lanternPavilionArt;
    return animationStyle === 'starry-fireworks' ? fireworksPalaceArt : shadiNikkahArt;
  }

  if (category === 'Mehndi') {
    if (key === 'meh-sangeet-fireworks') return fireworksPalaceArt;
    if (key === 'meh-sangeet-lantern') return lanternPavilionArt;
    return mehndiCourtyardArt;
  }

  if (category === 'Birthday' || category === 'Party') {
    return birthdayCakeArt;
  }

  if (category === 'Engagement') {
    return engagementRingsArt;
  }

  if (category === 'Anniversary') {
    if (key === 'ann-chandelier-velvet') return chandelierBallroomArt;
    return anniversaryCandleArt;
  }

  return isOriginalMelaStyle(animationStyle) ? MELA_ARTWORKS[animationStyle] : shadiNikkahArt;
}

export function getMelaArtwork(
  style: AnimationStyle,
  template?: Pick<InvitationTemplate, 'id' | 'category' | 'designVariant' | 'animationStyle'>,
): string {
  if (template) return getTemplateArtwork(template);
  if (isOriginalMelaStyle(style)) return MELA_ARTWORKS[style];
  return shadiNikkahArt;
}

/**
 * Selects one of 8 unique tactile opening ceremonies (restricting rose-pluck to
 * rose/floral themes so every category & template feels truly distinctive).
 */
function pickOpeningMechanism(
  template: Pick<InvitationTemplate, 'id' | 'category' | 'designVariant' | 'animationStyle'>,
): {
  openingStyle: OpeningMechanism;
  cta: string;
  ritualLabel: string;
  gateMode: MelaSceneConfig['gateMode'];
} {
  const key = template.designVariant || template.id;
  const { category, animationStyle } = template;

  // Bespoke opening rituals for the 10 original INVORA Signature Collection cards
  if (key === 'wed-burgundy-manor') {
    return {
      openingStyle: 'wax-seal',
      cta: 'Break Velvet Seal',
      ritualLabel: 'Tap the burgundy seal & ribbons to enter the courtyard',
      gateMode: 'doors',
    };
  }
  if (key === 'wed-sandstone-darbar') {
    return {
      openingStyle: 'iris-mandala',
      cta: 'Open Jharokha Arch',
      ritualLabel: 'Tap the carved sandstone crest to part the darbar walls',
      gateMode: 'doors',
    };
  }
  if (key === 'wed-hunza-starlight') {
    return {
      openingStyle: 'lantern-sky',
      cta: 'Light Starlight Lanterns',
      ritualLabel: 'Har fanoos ko tap kar ke paharon ki raat roshan karein',
      gateMode: 'lanterns',
    };
  }
  if (key === 'eng-kamal-sarovar') {
    return {
      openingStyle: 'rose-pluck',
      cta: 'Unfold Lotus Petals',
      ritualLabel: 'Ek ek kar ke pankhriyan hatayein aur dawat kholein',
      gateMode: 'doors',
    };
  }
  if (key === 'wed-bagh-e-motia') {
    return {
      openingStyle: 'iris-mandala',
      cta: 'Enter Jasmine Courtyard',
      ritualLabel: 'Tap the botanical crest to unveil the garden',
      gateMode: 'doors',
    };
  }
  if (key === 'ann-yaqoot-shaam') {
    return {
      openingStyle: 'wax-seal',
      cta: 'Unseal Crimson Keepsake',
      ritualLabel: 'Tap the rose-gold seal to reveal the evening invitation',
      gateMode: 'doors',
    };
  }
  if (key === 'wed-neel-parda') {
    return {
      openingStyle: 'wax-seal',
      cta: 'Part Sapphire Curtains',
      ritualLabel: 'Tap the midnight gold crest for the grand unveil',
      gateMode: 'doors',
    };
  }
  if (key === 'meh-taoos-rang') {
    return {
      openingStyle: 'diya-circle',
      cta: 'Light All 5 Peacock Diyas',
      ritualLabel: 'Har diye par tap kar ke Mehndi mehfil roshan karein',
      gateMode: 'curtains',
    };
  }
  if (key === 'ann-sabz-jungle') {
    return {
      openingStyle: 'lantern-sky',
      cta: 'Illuminate Forest Orbs',
      ritualLabel: 'Tap each glowing lantern to reveal the grove',
      gateMode: 'lanterns',
    };
  }
  if (key === 'bday-qila-jashn') {
    return {
      openingStyle: 'firework-launch',
      cta: 'Launch Castle Fireworks',
      ritualLabel: 'Tap each rocket to sparkle above the twilight castle',
      gateMode: 'fireworks',
    };
  }

  if (category === 'Birthday' || category === 'Party') {
    if (key === 'bday-floating-lanterns') {
      return {
        openingStyle: 'lantern-sky',
        cta: 'Release All 5 Lanterns',
        ritualLabel: 'Tap each glowing lantern to release it',
        gateMode: 'lanterns',
      };
    }
    if (key === 'bday-royal-fireworks' || animationStyle === 'starry-fireworks') {
      return {
        openingStyle: 'firework-launch',
        cta: 'Launch All 4 Fireworks',
        ritualLabel: 'Tap each golden sky-rocket to ignite',
        gateMode: 'fireworks',
      };
    }
    return {
      openingStyle: 'balloon-pop',
      cta: 'Pop All 5 Balloons',
      ritualLabel: 'Tap each balloon one by one to pop & open',
      gateMode: 'chandelier',
    };
  }

  if (category === 'Mehndi') {
    if (key === 'meh-sangeet-lantern') {
      return {
        openingStyle: 'lantern-sky',
        cta: 'Release All 5 Lanterns',
        ritualLabel: 'Tap each sky lantern to illuminate the night',
        gateMode: 'lanterns',
      };
    }
    if (key === 'meh-sangeet-fireworks' || animationStyle === 'starry-fireworks') {
      return {
        openingStyle: 'firework-launch',
        cta: 'Launch All 4 Fireworks',
        ritualLabel: 'Tap each rocket to light the Mehndi sky',
        gateMode: 'fireworks',
      };
    }
    return {
      openingStyle: 'diya-circle',
      cta: 'Light All 5 Diyas',
      ritualLabel: 'Tap each Mehndi diya one by one to light',
      gateMode: 'curtains',
    };
  }

  if (category === 'Engagement') {
    if (key === 'eng-lantern-promise') {
      return {
        openingStyle: 'lantern-sky',
        cta: 'Release All 5 Lanterns',
        ritualLabel: 'Tap each promise lantern to light & release',
        gateMode: 'lanterns',
      };
    }
    if (key === 'eng-mahal-gates') {
      return {
        openingStyle: 'wax-seal',
        cta: 'Break the Royal Seal',
        ritualLabel: 'Tap the wax seal & ribbons to open',
        gateMode: 'doors',
      };
    }
    return {
      openingStyle: 'ring-constellation',
      cta: 'Unite the Twin Rings',
      ritualLabel: 'Tap to interlock the rings & reveal',
      gateMode: 'doors',
    };
  }

  if (category === 'Anniversary') {
    if (key === 'ann-fireworks-memoir' || animationStyle === 'starry-fireworks') {
      return {
        openingStyle: 'firework-launch',
        cta: 'Launch All 4 Fireworks',
        ritualLabel: 'Tap each jubilee rocket to celebrate',
        gateMode: 'fireworks',
      };
    }
    if (key === 'ann-palace-jubilee') {
      return {
        openingStyle: 'lantern-sky',
        cta: 'Release All 5 Lanterns',
        ritualLabel: 'Tap each jubilee lantern to release into sky',
        gateMode: 'lanterns',
      };
    }
    if (key === 'ann-emerald-heirloom' || key === 'ann-blush-sonnet') {
      return {
        openingStyle: 'wax-seal',
        cta: 'Unseal Silk Keepsake',
        ritualLabel: 'Tap the golden wax seal to untie & open',
        gateMode: 'doors',
      };
    }
    return {
      openingStyle: 'ring-constellation',
      cta: 'Unlock Milestone Crest',
      ritualLabel: 'Tap rings to reveal celebration',
      gateMode: 'doors',
    };
  }

  // Wedding: Rich mix across Gulab Rose (only floral cards), Fireworks, Sky Lanterns, Wax Seal & Mandala
  if (key === 'wed-nikkah-arch' || key === 'wed-garden-rose') {
    return {
      openingStyle: 'rose-pluck',
      cta: 'Pluck All Rose Petals',
      ritualLabel: 'Ek ek kar ke gulab ki pankhriyan torein',
      gateMode: 'doors',
    };
  }
  if (key === 'wed-nikkah-minimal') {
    return {
      openingStyle: 'wax-seal',
      cta: 'Break Shahi Wax Seal',
      ritualLabel: 'Tap the golden seal & ribbons to unveil',
      gateMode: 'doors',
    };
  }
  if (key === 'wed-baraat-palki' || animationStyle === 'starry-fireworks') {
    return {
      openingStyle: 'firework-launch',
      cta: 'Launch All 4 Fireworks',
      ritualLabel: 'Tap each Baraat sky-rocket to burst',
      gateMode: 'fireworks',
    };
  }
  if (key === 'wed-walima-portrait' || key === 'wed-chandni-fanoos') {
    return {
      openingStyle: 'lantern-sky',
      cta: 'Release All 5 Fanoos',
      ritualLabel: 'Har fanoos par tap kar ke roshan karein',
      gateMode: 'lanterns',
    };
  }
  return {
    openingStyle: 'iris-mandala',
    cta: 'Unlock Shahi Mandala',
    ritualLabel: 'Tap Shamsa Seal to unveil',
    gateMode: 'doors',
  };
}

export function getTemplateSceneConfig(
  template: Pick<InvitationTemplate, 'id' | 'category' | 'designVariant' | 'animationStyle' | 'artworkUrl'>,
  details?: Partial<InvitationDetails>,
): MelaSceneConfig {
  const { category, animationStyle, designVariant, id } = template;
  const key = designVariant || id;
  const artworkSrc = getTemplateArtwork(template);
  const { openingStyle, cta, ritualLabel, gateMode } = pickOpeningMechanism(template);

  if (category === 'Wedding') {
    const isNikkah = key.includes('nikkah') || key.includes('jharokha');
    const isValima = key.includes('walima') || key.includes('chandni') || key.includes('garden');
    const particleMode: ParticleEffectMode =
      animationStyle === 'starry-fireworks'
        ? 'starry-fireworks'
        : animationStyle === 'sky-lanterns'
          ? 'sky-lanterns'
          : 'shadi-royal';

    return {
      style: animationStyle,
      artworkSrc,
      particleMode,
      openingStyle,
      gateMode,
      badgeLabel: isNikkah ? 'Shadi Nikkah Video' : isValima ? 'Valima Video' : 'Shadi Video Card',
      suiteLabel: isNikkah
        ? 'Bismillah-ir-Rahman-ir-Rahim'
        : isValima
          ? 'Khush Aamdeed · Valima Reception'
          : 'Shahi Shadi Invitation',
      coverTitle: isNikkah
        ? 'A Sacred Union Awaits'
        : isValima
          ? 'You Are Cordially Invited'
          : 'A Joyous Wedding Celebration',
      guestWelcome:
        'Aap ki tashreef-aawari aur duaaen hamari khushiyon ko chaar chand laga dengi. Dil ki gehraiyon se khush aamdeed!',
      playCta: cta,
      ritualActionLabel: ritualLabel,
      preludeLead: isNikkah ? 'Bismillah-ir-Rahman-ir-Rahim' : 'With Gratitude & Joy',
      preludeSubtitle: isNikkah
        ? 'Two Hearts United in Blessing'
        : isValima
          ? 'Honouring Your Presence at the Feast'
          : 'Shadi Mubarak · Welcome Guests',
      blessingCta: 'Shower Rose Petals & Dua',
      blessingToast: 'Ameen · Your dua & rose petals joined the celebration!',
    };
  }

  if (category === 'Mehndi') {
    const particleMode: ParticleEffectMode =
      animationStyle === 'starry-fireworks'
        ? 'starry-fireworks'
        : animationStyle === 'sky-lanterns'
          ? 'sky-lanterns'
          : 'mehndi-marigold';
    return {
      style: animationStyle,
      artworkSrc,
      particleMode,
      openingStyle,
      gateMode,
      badgeLabel: 'Mehndi Dholki Video',
      suiteLabel: 'Rasm-e-Heena & Dholki',
      coverTitle: 'Mehfil-e-Mehndi Mein Khush Aamdeed',
      guestWelcome:
        'Rangon, genda phool aur dholki ki thaap par saji yeh shaam aap ki maujoodgi ke bina adhoori hai — zaroor tashreef laayen!',
      playCta: cta,
      ritualActionLabel: ritualLabel,
      preludeLead: 'Rasm-e-Heena & Dholki',
      preludeSubtitle: 'An Evening of Colours, Music & Smiles',
      blessingCta: 'Toss Genda Phool & Shagun',
      blessingToast: 'Shagun & marigold blessings showered on the celebration!',
    };
  }

  if (category === 'Birthday' || category === 'Party') {
    const particleMode: ParticleEffectMode =
      animationStyle === 'starry-fireworks' ? 'starry-fireworks' : 'birthday-confetti';
    return {
      style: animationStyle,
      artworkSrc,
      particleMode,
      openingStyle,
      gateMode,
      badgeLabel: 'Birthday Video',
      suiteLabel: details?.milestoneYears
        ? `${details.milestoneYears} Celebration`
        : 'Special Birthday Invitation',
      coverTitle: 'A Joyous Celebration Awaits You',
      guestWelcome:
        'Aap ki hansi, duaaen aur pyaar is khaas din ko hamesha ke liye yaadgar bana denge — dil se khush aamdeed!',
      playCta: cta,
      ritualActionLabel: ritualLabel,
      preludeLead: details?.milestoneYears || 'Celebrate Another Radiant Year',
      preludeSubtitle: 'Cake, Wishes & Unforgettable Moments',
      blessingCta: 'Pop Wish Confetti',
      blessingToast: 'Warm birthday wishes & confetti sent!',
    };
  }

  if (category === 'Engagement') {
    return {
      style: animationStyle,
      artworkSrc,
      particleMode: animationStyle === 'sky-lanterns' ? 'sky-lanterns' : 'engagement-jasmine',
      openingStyle,
      gateMode,
      badgeLabel: 'Engagement Video',
      suiteLabel: 'Baat Pakki & Ring Ceremony',
      coverTitle: 'A Promise of Forever Awaits',
      guestWelcome:
        'Aap ki duaaon aur mohabbaton ke saaye mein ek naye khoobsurat safar ka aaghaz — hamari khushiyon mein shareek hon!',
      playCta: cta,
      ritualActionLabel: ritualLabel,
      preludeLead: 'Two Hearts · One Forever Promise',
      preludeSubtitle: 'Join Us in Blessing This Union',
      blessingCta: 'Shower Jasmine & Blessings',
      blessingToast: 'Mubarak · Jasmine petals & prayers added!',
    };
  }

  // Anniversary
  return {
    style: animationStyle,
    artworkSrc,
    particleMode:
      animationStyle === 'starry-fireworks' ? 'starry-fireworks' : 'anniversary-candles',
    openingStyle,
    gateMode,
    badgeLabel: 'Anniversary Video',
    suiteLabel: details?.milestoneYears
      ? `${details.milestoneYears} Keepsake`
      : 'Milestone Anniversary',
    coverTitle: 'Celebrating Years of Togetherness',
    guestWelcome:
      'Saalon ki mohabbat, sabr aur khushiyon ka yeh jashn — aap ki tashreef-aawari hamare liye sab se qeemti tohfa hai!',
    playCta: cta,
    ritualActionLabel: ritualLabel,
    preludeLead: details?.milestoneYears || 'A Timeless Journey of Love',
    preludeSubtitle: 'Honouring Cherished Memories Together',
    blessingCta: 'Send Anniversary Blessings',
    blessingToast: 'Warm wishes & golden candlelight shared!',
  };
}

export function getMelaSceneConfig(
  style: MelaVideoStyle,
  category: InvitationCategory,
): MelaSceneConfig {
  return getTemplateSceneConfig({
    id: style,
    designVariant: style,
    category,
    animationStyle: style,
  });
}
