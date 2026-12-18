import React, { useEffect, useState } from 'react';
import { ArrowLeft } from 'lucide-react';
import { musicEngine } from '../utils/musicEngine';
import { ChandTaronMehfil } from '../components/lab/ChandTaronMehfil';
import { RangEMehndiHaveli } from '../components/lab/RangEMehndiHaveli';
import { JashnEShamaBallroom } from '../components/lab/JashnEShamaBallroom';
import { SheeshMahalBaraat } from '../components/lab/SheeshMahalBaraat';
import { GulzarENikkahScroll } from '../components/lab/GulzarENikkahScroll';

interface CreativeLabPageProps {
  onNavigate: (path: string) => void;
}

type LabId = 'chand-taron' | 'rang-mehndi' | 'jashn-shama' | 'sheesh-mahal' | 'gulzar-nikkah';

interface LabEntry {
  id: LabId;
  num: string;
  event: string;
  title: string;
  opening: string;
  experience: string;
  render: (props: { expanded?: boolean; onToggleExpand?: () => void }) => React.ReactNode;
}

const LAB_ENTRIES: LabEntry[] = [
  {
    id: 'chand-taron',
    num: '01',
    event: 'Grand Walima',
    title: 'Chand-Taron ki Mehfil',
    opening: 'Floating sky lantern release & rocket fireworks',
    experience: '4-scene cinema reel with constellation timeline, ticket venue pass & interactive Dua lantern launcher.',
    render: (p) => <ChandTaronMehfil {...p} />,
  },
  {
    id: 'rang-mehndi',
    num: '02',
    event: 'Mehndi & Dholki',
    title: 'Rang-e-Mehndi Haveli',
    opening: 'Interactive brass dhol beat & marigold curtains parting',
    experience: 'Bright saffron scrapbook with tilted polaroids, fabric dress swatches & live dholki marigold bursts.',
    render: (p) => <RangEMehndiHaveli {...p} />,
  },
  {
    id: 'jashn-shama',
    num: '03',
    event: 'Royal Walima',
    title: 'Jashn-e-Shama Ballroom',
    opening: '3D emerald velvet envelope & gold wax seal crack (monogram only)',
    experience: 'Cream cotton-paper royal letter with live blinking-nib typewriter ink, oil-painting ballroom & RSVP stamp.',
    render: (p) => <JashnEShamaBallroom {...p} />,
  },
  {
    id: 'sheesh-mahal',
    num: '04',
    event: 'Shahi Baraat',
    title: 'Sheesh Mahal Baraat',
    opening: '3D carved mirror-mosaic double palace doors & golden light beam',
    experience: 'Horizontal sliding royal story deck with Mughal jharokha reveal, jewel palette & fireworks rose shower.',
    render: (p) => <SheeshMahalBaraat {...p} />,
  },
  {
    id: 'gulzar-nikkah',
    num: '05',
    event: 'Sacred Nikkah',
    title: 'Gulzar-e-Nikkah Scroll',
    opening: 'Untying blush silk ribbon bow & twin gold rollers unrolling',
    experience: 'Sunlit sage & blush botanical vine scroll, stepping-stone arches, Quranic verse & floating lotus candle pool.',
    render: (p) => <GulzarENikkahScroll {...p} />,
  },
];

export const CreativeLabPage: React.FC<CreativeLabPageProps> = ({ onNavigate }) => {
  const [expandedId, setExpandedId] = useState<LabId | null>(null);
  const expandedEntry = LAB_ENTRIES.find((e) => e.id === expandedId) || null;

  useEffect(() => {
    return () => {
      musicEngine.stop();
    };
  }, []);

  useEffect(() => {
    if (!expandedId) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setExpandedId(null);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [expandedId]);

  if (expandedEntry) {
    return (
      <div className="fixed inset-0 z-[100] bg-black/95 backdrop-blur-md flex items-center justify-center sm:p-4 p-0">
        {expandedEntry.render({
          expanded: true,
          onToggleExpand: () => setExpandedId(null),
        })}
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
      <button
        type="button"
        onClick={() => onNavigate('/')}
        className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#545D57] hover:text-[#0E4032] mb-6 cursor-pointer"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Home
      </button>

      <header className="max-w-2xl pb-8 border-b border-[#E5DCCB]">
        <div className="text-xs font-medium text-[#8E6D3B] tracking-wide">
          Preview Lab · 5 Distinct Engines · Not Added to Catalog
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#1D2420] mt-2 text-balance">
          5 Completely Different Wedding Experiences
        </h1>
        <p className="mt-3 text-sm sm:text-base text-[#5B635E] leading-relaxed">
          Har card ka apna alag opening style, apna alag color mood, aur apna alag andar ka design hai. Cover par naam chhupe hue hain — khulne ke baad hi dulha dulhan ke naam aur poori sajawat samne aati hai.
        </p>
        <button
          type="button"
          onClick={() => onNavigate('/premium-20')}
          className="mt-4 inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0E4032] text-[#FAF7F2] text-xs font-semibold hover:bg-[#145845] cursor-pointer"
        >
          View New 20-Template Premium Collection
        </button>
      </header>

      <div className="mt-10 grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-x-8 gap-y-12">
        {LAB_ENTRIES.map((entry) => (
          <article key={entry.id} className="flex flex-col gap-4">
            {entry.render({
              onToggleExpand: () => setExpandedId(entry.id),
            })}

            <div className="pt-1 border-t border-[#E5DCCB]">
              <div className="mt-2.5 flex items-center gap-2 text-xs text-[#8E6D3B]">
                <span className="font-mono tabular-nums">{entry.num}</span>
                <span aria-hidden="true">·</span>
                <span>{entry.event}</span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#1D2420] mt-1">
                {entry.title}
              </h2>
              <p className="mt-1 text-xs font-medium text-[#2F3A34]">
                Opening: {entry.opening}
              </p>
              <p className="mt-1 text-xs text-[#5B635E] leading-relaxed">
                {entry.experience}
              </p>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
};
