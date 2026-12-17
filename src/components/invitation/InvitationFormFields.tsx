import React, { useState } from 'react';
import { ImagePlus, Trash2, Loader2 } from 'lucide-react';
import type { InvitationCategory, InvitationDetails } from '../../types';
import { api } from '../../utils/api';

interface InvitationFormFieldsProps {
  category: InvitationCategory;
  supportsPhoto: boolean;
  value: InvitationDetails;
  onChange: (next: InvitationDetails) => void;
  showCustomerInfo?: boolean;
  customerName?: string;
  customerWhatsapp?: string;
  onCustomerChange?: (name: string, whatsapp: string) => void;
}

export const InvitationFormFields: React.FC<InvitationFormFieldsProps> = ({
  category,
  supportsPhoto,
  value,
  onChange,
  showCustomerInfo = false,
  customerName = '',
  customerWhatsapp = '',
  onCustomerChange,
}) => {
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');

  const isCoupleEvent =
    category === 'Wedding' ||
    category === 'Mehndi' ||
    category === 'Engagement' ||
    category === 'Anniversary';

  const isMilestoneEvent = category === 'Birthday' || category === 'Anniversary';

  const updateField = <K extends keyof InvitationDetails>(key: K, fieldVal: InvitationDetails[K]) => {
    onChange({ ...value, [key]: fieldVal });
  };

  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError('');
    setUploading(true);
    try {
      const url = await api.uploadPhoto(file);
      updateField('photoUrl', url);
    } catch (err) {
      setUploadError(err instanceof Error ? err.message : 'Photo upload failed.');
    } finally {
      setUploading(false);
    }
  };

  const inputCls =
    'w-full px-3.5 py-2.5 text-sm bg-white border border-[#DCD2BF] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0E4032]/25 focus:border-[#0E4032] transition-colors';
  const labelCls = 'block text-xs font-semibold text-[#3B443E] mb-1.5';

  return (
    <div className="space-y-5">
      {showCustomerInfo && onCustomerChange && (
        <div className="pb-5 border-b border-[#E5DCCB] grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Your Full Name *</label>
            <input
              type="text"
              required
              value={customerName}
              onChange={(e) => onCustomerChange(e.target.value, customerWhatsapp)}
              placeholder="e.g. Ayesha Siddiqui"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Your WhatsApp Number *</label>
            <input
              type="tel"
              required
              value={customerWhatsapp}
              onChange={(e) => onCustomerChange(customerName, e.target.value)}
              placeholder="e.g. +92 300 1234567"
              className={inputCls}
            />
          </div>
        </div>
      )}

      {/* Category-relevant Names */}
      {isCoupleEvent ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className={labelCls}>Bride’s Name *</label>
            <input
              type="text"
              required
              value={value.brideName || ''}
              onChange={(e) => updateField('brideName', e.target.value)}
              placeholder="e.g. Zoya"
              className={inputCls}
            />
          </div>
          <div>
            <label className={labelCls}>Groom’s Name *</label>
            <input
              type="text"
              required
              value={value.groomName || ''}
              onChange={(e) => updateField('groomName', e.target.value)}
              placeholder="e.g. Hamza"
              className={inputCls}
            />
          </div>
        </div>
      ) : (
        <div>
          <label className={labelCls}>
            {category === 'Birthday' ? 'Birthday Person’s Name *' : 'Host / Guest of Honour Name *'}
          </label>
          <input
            type="text"
            required
            value={value.celebrantName || ''}
            onChange={(e) => updateField('celebrantName', e.target.value)}
            placeholder="e.g. Amina Tariq"
            className={inputCls}
          />
        </div>
      )}

      {isMilestoneEvent && (
        <div>
          <label className={labelCls}>
            {category === 'Birthday' ? 'Milestone / Age (Optional)' : 'Anniversary Milestone (Optional)'}
          </label>
          <input
            type="text"
            value={value.milestoneYears || ''}
            onChange={(e) => updateField('milestoneYears', e.target.value)}
            placeholder={category === 'Birthday' ? 'e.g. 25th Birthday' : 'e.g. 25th Silver Jubilee'}
            className={inputCls}
          />
        </div>
      )}

      <div>
        <label className={labelCls}>Event Title *</label>
        <input
          type="text"
          required
          value={value.eventTitle}
          onChange={(e) => updateField('eventTitle', e.target.value)}
          placeholder="e.g. Nikkah & Valima Ceremony"
          className={inputCls}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Event Date *</label>
          <input
            type="text"
            required
            value={value.eventDate}
            onChange={(e) => updateField('eventDate', e.target.value)}
            placeholder="e.g. Saturday, 24 October 2026"
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Event Time *</label>
          <input
            type="text"
            required
            value={value.eventTime}
            onChange={(e) => updateField('eventTime', e.target.value)}
            placeholder="e.g. 7:30 PM Onwards"
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls}>Venue Name *</label>
        <input
          type="text"
          required
          value={value.venueName}
          onChange={(e) => updateField('venueName', e.target.value)}
          placeholder="e.g. Royal Palm Golf & Country Club"
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls}>Complete Venue Address *</label>
        <input
          type="text"
          required
          value={value.venueAddress}
          onChange={(e) => updateField('venueAddress', e.target.value)}
          placeholder="e.g. 52 Canal Bank Road, Lahore"
          className={inputCls}
        />
      </div>

      <div>
        <label className={labelCls}>Invitation Message *</label>
        <textarea
          required
          rows={3}
          value={value.message}
          onChange={(e) => updateField('message', e.target.value)}
          placeholder="Write your heartfelt invitation wording..."
          className={inputCls}
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className={labelCls}>Google Maps Location Link</label>
          <input
            type="url"
            value={value.googleMapsUrl || ''}
            onChange={(e) => updateField('googleMapsUrl', e.target.value)}
            placeholder="https://maps.google.com/?q=..."
            className={inputCls}
          />
        </div>
        <div>
          <label className={labelCls}>Guest RSVP / Contact WhatsApp *</label>
          <input
            type="tel"
            required
            value={value.contactWhatsapp}
            onChange={(e) => updateField('contactWhatsapp', e.target.value)}
            placeholder="e.g. +92 300 4567890"
            className={inputCls}
          />
        </div>
      </div>

      <div>
        <label className={labelCls}>Additional Event Details (Optional)</label>
        <input
          type="text"
          value={value.additionalDetails || ''}
          onChange={(e) => updateField('additionalDetails', e.target.value)}
          placeholder="e.g. Dinner at 9:00 PM · Dress code: Formal Eastern"
          className={inputCls}
        />
      </div>

      {/* Conditional Photo Upload — ONLY rendered for photo-enabled templates */}
      {supportsPhoto && (
        <div className="p-4 rounded-xl border border-[#DFD2BC] bg-[#F6F0E4]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <label className="block text-xs font-semibold text-[#0E4032]">
                Celebration Photo Upload (Photo-Enabled Design)
              </label>
              <p className="text-xs text-[#646B66] mt-0.5">
                JPG, PNG, or WebP up to 2.5 MB.
              </p>
            </div>
            {value.photoUrl && (
              <button
                type="button"
                onClick={() => updateField('photoUrl', '')}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#991B1B] hover:underline cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Remove
              </button>
            )}
          </div>

          <div className="mt-3 flex items-center gap-4">
            <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white border border-[#D4C5AA] text-[#1D2420] rounded-lg hover:bg-[#FAF7F2] cursor-pointer transition-colors">
              {uploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Uploading...
                </>
              ) : (
                <>
                  <ImagePlus className="w-4 h-4 text-[#0E4032]" />
                  {value.photoUrl ? 'Replace Photo' : 'Choose Photo'}
                </>
              )}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoUpload}
                disabled={uploading}
                className="sr-only"
              />
            </label>
            {value.photoUrl && (
              <img
                src={value.photoUrl}
                alt="Uploaded preview"
                referrerPolicy="no-referrer"
                className="w-12 h-12 rounded-lg object-cover border border-[#D4C5AA]"
              />
            )}
          </div>

          {uploadError && (
            <p className="mt-2 text-xs font-medium text-[#B91C1C]">{uploadError}</p>
          )}
        </div>
      )}
    </div>
  );
};
