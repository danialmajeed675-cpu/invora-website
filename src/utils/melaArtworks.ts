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

export interface MelaSceneConfig {
  style: AnimationStyle;
  artworkSrc: string;
  particleMode: ParticleEffectMode;
  badgeLabel: string;
  suiteLabel: string;
  playCta: string;
  preludeLead: string;
  preludeSubtitle: string;
  gateMode: 'doors' | 'curtains' | 'fireworks' | 'lanterns' | 'chandelier';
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
  template: Pick<InvitationTemplate, 'id' | 'category' | 'designVariant' | 'animationStyle'>,
): string {
  const { id, designVariant, category, animationStyle } = template;
  const key = designVariant || id;

  // Wedding / Shadi Cards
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

  // Mehndi & Dholki Cards
  if (category === 'Mehndi') {
    if (key === 'meh-sangeet-fireworks') return fireworksPalaceArt;
    if (key === 'meh-sangeet-lantern') return lanternPavilionArt;
    return mehndiCourtyardArt;
  }

  // Birthday Cards -> Authentic Birthday Cake, Sparklers & Balloons Art
  if (category === 'Birthday' || category === 'Party') {
    if (key === 'bday-floating-lanterns') return birthdayCakeArt;
    return birthdayCakeArt;
  }

  // Engagement Cards -> Authentic Diamond Rings & Motia Jasmine Art
  if (category === 'Engagement') {
    return engagementRingsArt;
  }

  // Anniversary Cards -> Candlelit Rose Garden Arch & Ballroom Gala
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

export function getTemplateSceneConfig(
  template: Pick<InvitationTemplate, 'id' | 'category' | 'designVariant' | 'animationStyle'>,
  details?: Partial<InvitationDetails>,
): MelaSceneConfig {
  const { category, animationStyle, designVariant, id } = template;
  const key = designVariant || id;
  const artworkSrc = getTemplateArtwork(template);

  const pickGate = (): MelaSceneConfig['gateMode'] => {
    if (animationStyle === 'marigold-dholki' || animationStyle === 'marigold-swirl') return 'curtains';
    if (animationStyle === 'starry-fireworks' || animationStyle === 'starlight-shimmer') return 'fireworks';
    if (animationStyle === 'sky-lanterns') return 'lanterns';
    if (animationStyle === 'chandelier-sparkle' || animationStyle === 'velvet-bloom') return 'chandelier';
    if (category === 'Mehndi') return 'curtains';
    if (category === 'Birthday') return 'chandelier';
    return 'doors';
  };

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
      badgeLabel: isNikkah ? 'Shadi Nikkah Video' : isValima ? 'Valima Video' : 'Shadi Video Card',
      suiteLabel: isNikkah
        ? 'Royal Pakistani Nikkah Suite'
        : isValima
          ? 'Valima Reception Video Suite'
          : 'Shahi Barat Video Suite',
      playCta: 'Play Shadi Video Card',
      preludeLead: isNikkah
        ? 'Bismillah-ir-Rahman-ir-Rahim'
        : 'With the Blessings of Both Families',
      preludeSubtitle: isNikkah
        ? 'A Sacred Union of Two Hearts'
        : isValima
          ? 'Cordially Inviting You to the Valima Feast'
          : 'Shadi Mubarak · Save the Date',
      gateMode: pickGate(),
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
      badgeLabel: 'Mehndi Dholki Video',
      suiteLabel: 'Rasm-e-Heena & Dholki Video',
      playCta: 'Play Mehndi Video',
      preludeLead: 'Rasm-e-Heena, Genda Phool & Dholki',
      preludeSubtitle: 'An Evening of Beats, Colours & Joy',
      gateMode: pickGate(),
    };
  }

  if (category === 'Birthday' || category === 'Party') {
    const particleMode: ParticleEffectMode =
      animationStyle === 'starry-fireworks' ? 'starry-fireworks' : 'birthday-confetti';
    return {
      style: animationStyle,
      artworkSrc,
      particleMode,
      badgeLabel: 'Birthday Video',
      suiteLabel: details?.milestoneYears
        ? `${details.milestoneYears} Video Invite`
        : 'Birthday Celebration Video',
      playCta: 'Play Birthday Video',
      preludeLead: details?.milestoneYears || 'Celebrate Another Radiant Year',
      preludeSubtitle: 'Cake, Wishes & Unforgettable Memories',
      gateMode: pickGate(),
    };
  }

  if (category === 'Engagement') {
    return {
      style: animationStyle,
      artworkSrc,
      particleMode: animationStyle === 'sky-lanterns' ? 'sky-lanterns' : 'engagement-jasmine',
      badgeLabel: 'Engagement Video',
      suiteLabel: 'Baat Pakki & Ring Ceremony Video',
      playCta: 'Play Engagement Video',
      preludeLead: 'Two Hearts · One Forever Promise',
      preludeSubtitle: 'Join Us for the Ring Exchange',
      gateMode: pickGate(),
    };
  }

  // Anniversary
  return {
    style: animationStyle,
    artworkSrc,
    particleMode:
      animationStyle === 'starry-fireworks' ? 'starry-fireworks' : 'anniversary-candles',
    badgeLabel: 'Anniversary Video',
    suiteLabel: details?.milestoneYears
      ? `${details.milestoneYears} Video`
      : 'Heirloom Anniversary Video',
    playCta: 'Play Anniversary Video',
    preludeLead: details?.milestoneYears || 'A Timeless Journey of Love',
    preludeSubtitle: 'Celebrating Years of Grace & Gratitude',
    gateMode: pickGate(),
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
