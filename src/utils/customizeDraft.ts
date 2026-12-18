import type { InvitationDetails } from '../types';

const PREFIX = 'invora_custom_draft_';

export function saveCustomizeDraft(templateId: string, data: InvitationDetails): void {
  try {
    sessionStorage.setItem(`${PREFIX}${templateId}`, JSON.stringify(data));
    localStorage.setItem(`${PREFIX}${templateId}`, JSON.stringify(data));
  } catch {
    // ignore storage quota restrictions
  }
}

export function loadCustomizeDraft(templateId: string): InvitationDetails | null {
  try {
    const raw =
      sessionStorage.getItem(`${PREFIX}${templateId}`) ||
      localStorage.getItem(`${PREFIX}${templateId}`);
    if (!raw) return null;
    return JSON.parse(raw) as InvitationDetails;
  } catch {
    return null;
  }
}

export function clearCustomizeDraft(templateId: string): void {
  try {
    sessionStorage.removeItem(`${PREFIX}${templateId}`);
    localStorage.removeItem(`${PREFIX}${templateId}`);
  } catch {
    // ignore
  }
}
