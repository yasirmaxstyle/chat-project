import { format, formatDistanceToNow, isToday, isYesterday, isThisWeek } from 'date-fns';

/**
 * Format date for display
 */
export function formatDate(date: Date, formatString = 'MMM dd, yyyy'): string {
  return format(date, formatString);
}

/**
 * Format timestamp for chat messages
 */
export function formatMessageTimestamp(date: Date): string {
  if (isToday(date)) {
    return format(date, 'HH:mm');
  } else if (isYesterday(date)) {
    return 'Yesterday';
  } else if (isThisWeek(date)) {
    return format(date, 'EEEE'); // Day name
  } else {
    return format(date, 'MMM dd');
  }
}

/**
 * Format relative time (e.g., "2 hours ago")
 */
export function formatRelativeTime(date: Date): string {
  return formatDistanceToNow(date, { addSuffix: true });
}

/**
 * Format zodiac sign for display
 */
export function formatZodiacSign(sign: string): string {
  return sign.charAt(0).toUpperCase() + sign.slice(1);
}

/**
 * Format Chinese zodiac for display
 */
export function formatChineseZodiac(animal: string): string {
  return animal.charAt(0).toUpperCase() + animal.slice(1);
}

/**
 * Format interest category for display
 */
export function formatInterestCategory(category: string): string {
  return category
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Format file size for display
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';

  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));

  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

/**
 * Format username for display (capitalize first letter)
 */
export function formatUsername(username: string): string {
  return username.charAt(0).toUpperCase() + username.slice(1);
}

/**
 * Format phone number for display
 */
export function formatPhoneNumber(phone: string): string {
  // Simple US phone number formatting
  const cleaned = phone.replace(/\D/g, '');
  
  if (cleaned.length === 10) {
    return `(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`;
  } else if (cleaned.length === 11 && cleaned[0] === '1') {
    return `+1 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7)}`;
  }
  
  return phone; // Return original if can't format
}

/**
 * Truncate text with ellipsis
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength - 3) + '...';
}

/**
 * Format compatibility score as percentage
 */
export function formatCompatibilityScore(score: number): string {
  return `${Math.round(score)}%`;
}

/**
 * Format age display
 */
export function formatAge(age: number): string {
  return `${age} year${age !== 1 ? 's' : ''} old`;
}

/**
 * Format location for display
 */
export function formatLocation(location: string): string {
  return location
    .split(',')
    .map(part => part.trim())
    .filter(part => part.length > 0)
    .join(', ');
}

/**
 * Format height for display
 */
export function formatHeight(heightCm: number): {
  metric: string;
  imperial: string;
} {
  const totalInches = Math.round(heightCm / 2.54);
  const feet = Math.floor(totalInches / 12);
  const inches = totalInches % 12;

  return {
    metric: `${heightCm} cm`,
    imperial: `${feet}'${inches}"`,
  };
}

/**
 * Format conversation name
 */
export function formatConversationName(
  participants: Array<{ displayName: string }>,
  currentUserId: string
): string {
  const otherParticipants = participants.filter(p => p.displayName !== currentUserId);
  
  if (otherParticipants.length === 0) {
    return 'You';
  } else if (otherParticipants.length === 1) {
    return otherParticipants[0].displayName;
  } else {
    const firstTwo = otherParticipants.slice(0, 2).map(p => p.displayName);
    const remaining = otherParticipants.length - 2;
    
    if (remaining > 0) {
      return `${firstTwo.join(', ')} +${remaining}`;
    } else {
      return firstTwo.join(', ');
    }
  }
}

/**
 * Format online status
 */
export function formatOnlineStatus(lastSeen: Date): {
  status: 'online' | 'recently' | 'offline';
  text: string;
} {
  const now = new Date();
  const diffMinutes = Math.floor((now.getTime() - lastSeen.getTime()) / (1000 * 60));

  if (diffMinutes < 5) {
    return { status: 'online', text: 'Online' };
  } else if (diffMinutes < 60) {
    return { status: 'recently', text: `Active ${diffMinutes}m ago` };
  } else if (diffMinutes < 1440) { // 24 hours
    const hours = Math.floor(diffMinutes / 60);
    return { status: 'recently', text: `Active ${hours}h ago` };
  } else {
    return { status: 'offline', text: formatRelativeTime(lastSeen) };
  }
}

/**
 * Format notification text
 */
export function formatNotificationText(
  type: 'message' | 'match' | 'profile_view' | 'horoscope',
  data: Record<string, any>
): string {
  switch (type) {
    case 'message':
      return `New message from ${data.senderName}`;
    case 'match':
      return `You have a new match with ${data.matchName}!`;
    case 'profile_view':
      return `${data.viewerName} viewed your profile`;
    case 'horoscope':
      return `Your daily horoscope for ${data.zodiacSign} is ready`;
    default:
      return 'You have a new notification';
  }
}