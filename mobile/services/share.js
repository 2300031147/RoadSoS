import { Share, Linking, Platform } from 'react-native';

/**
 * Share live location link via the native share sheet.
 */
export async function shareLocation(lat, lng, { incidentId, userName } = {}) {
  const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
  const message = userName
    ? `🚨 EMERGENCY - ${userName} needs help!\nLocation: ${mapsUrl}\n${incidentId ? `Incident #${incidentId}` : ''}`
    : `🚨 EMERGENCY - I need help!\nMy location: ${mapsUrl}`;

  try {
    await Share.share({
      message,
      title: 'RoadSOS Emergency',
    });
    return true;
  } catch (error) {
    console.warn('Share failed:', error);
    return false;
  }
}

/**
 * Open WhatsApp with pre-filled emergency message.
 */
export async function shareViaWhatsApp(lat, lng, phone = '', { incidentId, userName } = {}) {
  const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
  const text = encodeURIComponent(
    `🚨 *EMERGENCY* - ${userName || 'I'} need${userName ? 's' : ''} help!\n📍 Location: ${mapsUrl}\n${incidentId ? `🆔 Incident #${incidentId}` : ''}\n\nSent via RoadSOS`
  );

  const whatsappUrl = phone
    ? `whatsapp://send?phone=${phone}&text=${text}`
    : `whatsapp://send?text=${text}`;

  try {
    const canOpen = await Linking.canOpenURL(whatsappUrl);
    if (canOpen) {
      await Linking.openURL(whatsappUrl);
      return true;
    } else {
      // Fallback to web WhatsApp
      await Linking.openURL(`https://wa.me/${phone || ''}?text=${text}`);
      return true;
    }
  } catch {
    return false;
  }
}

/**
 * Send SMS with emergency location.
 */
export async function shareViaSMS(lat, lng, phone, { incidentId, userName } = {}) {
  const mapsUrl = `https://www.google.com/maps?q=${lat},${lng}`;
  const body = encodeURIComponent(
    `🚨 EMERGENCY - ${userName || 'I'} need${userName ? 's' : ''} help! Location: ${mapsUrl} ${incidentId ? `(Incident #${incidentId})` : ''}`
  );

  const smsUrl = Platform.OS === 'ios'
    ? `sms:${phone}&body=${body}`
    : `sms:${phone}?body=${body}`;

  try {
    await Linking.openURL(smsUrl);
    return true;
  } catch {
    return false;
  }
}

/**
 * Share to emergency contacts (batch share via native sheet).
 */
export async function shareToContacts(lat, lng, contacts = [], { incidentId, userName } = {}) {
  // First share via native sheet
  const shared = await shareLocation(lat, lng, { incidentId, userName });
  return shared;
}

/**
 * Open Google Maps directions to a service.
 */
export function openDirections(destLat, destLng, fromLat, fromLng) {
  const origin = fromLat && fromLng ? `&origin=${fromLat},${fromLng}` : '';
  const url = `https://www.google.com/maps/dir/?api=1&destination=${destLat},${destLng}${origin}&travelmode=driving`;
  Linking.openURL(url);
}

/**
 * Make a phone call.
 */
export function makeCall(phone) {
  if (phone) Linking.openURL(`tel:${phone}`);
}
