import moment from 'moment';

export const formatTime = (time: string): string => {
  return moment(time, 'HH:mm').format('hh:mm A');
};

export const formatDate = (date: string | Date): string => {
  return moment(date).format('DD MMM YYYY');
};

export const formatDateTime = (dateTime: string | Date): string => {
  return moment(dateTime).format('DD MMM YYYY, hh:mm A');
};

export const getGreeting = (): string => {
  const hour = moment().hour();
  if (hour < 12) return 'Good Morning';
  if (hour < 17) return 'Good Afternoon';
  return 'Good Evening';
};

export const formatDosage = (value: number, unit: string): string => {
  return `${value} ${unit}`;
};

export const formatFrequency = (frequency: string): string => {
  const frequencyMap: Record<string, string> = {
    'once_daily': 'Once Daily',
    'twice_daily': 'Twice Daily',
    'three_times_daily': 'Three Times Daily',
    'four_times_daily': 'Four Times Daily',
    'every_4_hours': 'Every 4 Hours',
    'every_6_hours': 'Every 6 Hours',
    'every_8_hours': 'Every 8 Hours',
    'every_12_hours': 'Every 12 Hours',
    'as_needed': 'As Needed',
    'at_bedtime': 'At Bedtime',
  };
  return frequencyMap[frequency] || frequency;
};

export const capitalize = (str: string): string => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

export const truncateText = (text: string, maxLength: number): string => {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const formatPhoneNumber = (phone: string): string => {
  // Format as (XXX) XXX-XXXX for US numbers
  const cleaned = phone.replace(/\D/g, '');
  const match = cleaned.match(/^(\d{3})(\d{3})(\d{4})$/);
  if (match) {
    return '(' + match[1] + ') ' + match[2] + '-' + match[3];
  }
  return phone;
};