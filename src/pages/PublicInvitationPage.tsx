import React, { useEffect, useState } from 'react';
import { Lock } from 'lucide-react';
import type { PublicInvitationPayload } from '../types';
import { api } from '../utils/api';
import { AnimatedEnvelopeStage } from '../components/invitation/AnimatedEnvelopeStage';
import { BespokeTemplateStage, isBespokeTemplateId } from '../components/invitation/BespokeTemplateStage';

interface PublicInvitationPageProps {
  slug: string;
  onNavigate: (path: string) => void;
}

export const PublicInvitationPage: React.FC<PublicInvitationPageProps> = ({
  slug,
  onNavigate,
}) => {
  const [payload, setPayload] = useState<PublicInvitationPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    api
      .getPublicInvitation(slug)
      .then((res) => {
        if (active) setPayload(res.invitation);
      })
      .catch((err) => {
        if (active)
          setError(
            err instanceof Error
              ? err.message
              : 'This invitation is unavailable or has been deactivated.',
          );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-[100dvh] bg-[#181214] flex items-center justify-center p-6 text-sm text-[#FFF7E6]">
        Opening your invitation...
      </div>
    );
  }

  if (error || !payload) {
    return (
      <div className="min-h-[100dvh] bg-[#FAF7F2] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white rounded-2xl border border-[#E5DCCB] p-8 text-center space-y-4">
          <div className="w-12 h-12 mx-auto rounded-full bg-[#F3EDE2] text-[#8E6D3B] flex items-center justify-center">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#1D2420]">
            Invitation Unavailable
          </h1>
          <p className="text-sm text-[#5B635E]">{error}</p>
          <button
            type="button"
            onClick={() => onNavigate('/')}
            className="px-5 py-2.5 text-xs font-semibold bg-[#0E4032] text-white rounded-lg cursor-pointer"
          >
            Visit INVORA Studio
          </button>
        </div>
      </div>
    );
  }

  if (isBespokeTemplateId(payload.template.id)) {
    return (
      <div
        className="h-[100dvh] w-full flex items-center justify-center overflow-hidden p-0 sm:p-4"
        style={{ backgroundColor: payload.template.palette.bg }}
      >
        <BespokeTemplateStage
          templateId={payload.template.id}
          details={payload.invitationData}
          expanded
        />
      </div>
    );
  }

  return (
    <div
      className="min-h-[100dvh] w-full flex flex-col overflow-x-hidden"
      style={{ backgroundColor: payload.template.palette.bg }}
    >
      <main className="flex-1 w-full flex flex-col">
        <AnimatedEnvelopeStage
          template={payload.template}
          details={payload.invitationData}
          experience={payload.experience}
          showMusicControls
          startOpened={false}
          fullPage
        />
      </main>
    </div>
  );
};
