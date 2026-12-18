import React from 'react';
import type { InvitationDetails } from '../../types';
import { ChandTaronMehfil } from '../lab/ChandTaronMehfil';
import { RangEMehndiHaveli } from '../lab/RangEMehndiHaveli';
import { JashnEShamaBallroom } from '../lab/JashnEShamaBallroom';
import { SheeshMahalBaraat } from '../lab/SheeshMahalBaraat';
import { GulzarENikkahScroll } from '../lab/GulzarENikkahScroll';
import { PREMIUM_20_TEMPLATES, type PremiumInvitationData } from '../premium20/premium20Data';
import { Premium20Stage } from '../premium20/Premium20Stage';

const LAB_IDS = new Set([
  'lab-chand-taron',
  'lab-rang-mehndi',
  'lab-jashn-shama',
  'lab-sheesh-mahal',
  'lab-gulzar-nikkah',
]);

export function isBespokeTemplateId(templateId: string): boolean {
  return (
    LAB_IDS.has(templateId) ||
    PREMIUM_20_TEMPLATES.some((t) => t.id === templateId)
  );
}

interface BespokeTemplateStageProps {
  templateId: string;
  details: InvitationDetails;
  expanded?: boolean;
  onToggleExpand?: () => void;
  startOpen?: boolean;
}

export const BespokeTemplateStage: React.FC<BespokeTemplateStageProps> = ({
  templateId,
  details,
  expanded,
  onToggleExpand,
  startOpen = false,
}) => {
  if (templateId === 'lab-chand-taron') {
    return (
      <ChandTaronMehfil
        expanded={expanded}
        onToggleExpand={onToggleExpand}
        customData={details}
        startOpen={startOpen}
      />
    );
  }
  if (templateId === 'lab-rang-mehndi') {
    return (
      <RangEMehndiHaveli
        expanded={expanded}
        onToggleExpand={onToggleExpand}
        customData={details}
        startOpen={startOpen}
      />
    );
  }
  if (templateId === 'lab-jashn-shama') {
    return (
      <JashnEShamaBallroom
        expanded={expanded}
        onToggleExpand={onToggleExpand}
        customData={details}
        startOpen={startOpen}
      />
    );
  }
  if (templateId === 'lab-sheesh-mahal') {
    return (
      <SheeshMahalBaraat
        expanded={expanded}
        onToggleExpand={onToggleExpand}
        customData={details}
        startOpen={startOpen}
      />
    );
  }
  if (templateId === 'lab-gulzar-nikkah') {
    return (
      <GulzarENikkahScroll
        expanded={expanded}
        onToggleExpand={onToggleExpand}
        customData={details}
        startOpen={startOpen}
      />
    );
  }

  const premTpl = PREMIUM_20_TEMPLATES.find((t) => t.id === templateId);
  if (!premTpl) return null;

  const mergedData: PremiumInvitationData = {
    ...premTpl.defaultData,
    brideName: details.brideName || premTpl.defaultData.brideName,
    groomName: details.groomName || premTpl.defaultData.groomName,
    eventTitle: details.eventTitle || premTpl.defaultData.eventTitle,
    eventDate: /^\d{4}-\d{2}-\d{2}$/.test(details.eventDate || '')
      ? details.eventDate
      : premTpl.defaultData.eventDate,
    eventTime: details.eventTime || premTpl.defaultData.eventTime,
    venueName: details.venueName || premTpl.defaultData.venueName,
    venueAddress: details.venueAddress || premTpl.defaultData.venueAddress,
    googleMapsUrl: details.googleMapsUrl || premTpl.defaultData.googleMapsUrl,
    message: details.message || premTpl.defaultData.message,
    rsvpPhone: details.contactWhatsapp || premTpl.defaultData.rsvpPhone,
    whatsappNumber: (details.contactWhatsapp || premTpl.defaultData.whatsappNumber).replace(/[^\d]/g, ''),
    couplePhotoUrl: details.photoUrl || premTpl.defaultData.couplePhotoUrl,
  };

  return (
    <Premium20Stage
      template={premTpl}
      data={mergedData}
      expanded={expanded}
      onToggleExpand={onToggleExpand}
      startOpen={startOpen}
    />
  );
};
