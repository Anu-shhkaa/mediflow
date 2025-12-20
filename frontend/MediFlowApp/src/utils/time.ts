import moment from 'moment';

export const timeUtils = {
  // Current time
  now: (): Date => new Date(),
  
  // Formatting
  format: (date: Date | string, format: string = 'DD MMM YYYY'): string => {
    return moment(date).format(format);
  },
  
  formatTime: (time: string): string => {
    return moment(time, 'HH:mm').format('hh:mm A');
  },
  
  formatDateTime: (dateTime: Date | string): string => {
    return moment(dateTime).format('DD MMM YYYY, hh:mm A');
  },
  
  // Time calculations
  addHours: (date: Date, hours: number): Date => {
    return moment(date).add(hours, 'hours').toDate();
  },
  
  addDays: (date: Date, days: number): Date => {
    return moment(date).add(days, 'days').toDate();
  },
  
  addWeeks: (date: Date, weeks: number): Date => {
    return moment(date).add(weeks, 'weeks').toDate();
  },
  
  addMonths: (date: Date, months: number): Date => {
    return moment(date).add(months, 'months').toDate();
  },
  
  // Time differences
  differenceInMinutes: (date1: Date, date2: Date): number => {
    return moment(date1).diff(moment(date2), 'minutes');
  },
  
  differenceInHours: (date1: Date, date2: Date): number => {
    return moment(date1).diff(moment(date2), 'hours');
  },
  
  differenceInDays: (date1: Date, date2: Date): number => {
    return moment(date1).diff(moment(date2), 'days');
  },
  
  // Time comparisons
  isToday: (date: Date): boolean => {
    return moment(date).isSame(moment(), 'day');
  },
  
  isTomorrow: (date: Date): boolean => {
    return moment(date).isSame(moment().add(1, 'day'), 'day');
  },
  
  isYesterday: (date: Date): boolean => {
    return moment(date).isSame(moment().subtract(1, 'day'), 'day');
  },
  
  isPast: (date: Date): boolean => {
    return moment(date).isBefore(moment());
  },
  
  isFuture: (date: Date): boolean => {
    return moment(date).isAfter(moment());
  },
  
  // Time ranges
  startOfDay: (date: Date = new Date()): Date => {
    return moment(date).startOf('day').toDate();
  },
  
  endOfDay: (date: Date = new Date()): Date => {
    return moment(date).endOf('day').toDate();
  },
  
  startOfWeek: (date: Date = new Date()): Date => {
    return moment(date).startOf('week').toDate();
  },
  
  endOfWeek: (date: Date = new Date()): Date => {
    return moment(date).endOf('week').toDate();
  },
  
  startOfMonth: (date: Date = new Date()): Date => {
    return moment(date).startOf('month').toDate();
  },
  
  endOfMonth: (date: Date = new Date()): Date => {
    return moment(date).endOf('month').toDate();
  },
  
  // Medication scheduling
  generateMedicationTimes: (frequency: string): string[] => {
    switch (frequency.toLowerCase()) {
      case 'once_daily':
      case 'od':
        return ['08:00'];
      case 'twice_daily':
      case 'bd':
        return ['08:00', '20:00'];
      case 'three_times_daily':
      case 'tds':
        return ['08:00', '14:00', '20:00'];
      case 'four_times_daily':
      case 'qid':
        return ['08:00', '12:00', '16:00', '20:00'];
      case 'every_4_hours':
        return ['08:00', '12:00', '16:00', '20:00', '00:00', '04:00'];
      case 'every_6_hours':
        return ['06:00', '12:00', '18:00', '00:00'];
      case 'every_8_hours':
        return ['08:00', '16:00', '00:00'];
      case 'every_12_hours':
        return ['08:00', '20:00'];
      case 'at_bedtime':
      case 'hs':
        return ['22:00'];
      default:
        return ['08:00'];
    }
  },
  
  getNextMedicationTime: (times: string[], currentTime: Date = new Date()): string | null => {
    const currentHour = currentTime.getHours();
    const currentMinute = currentTime.getMinutes();
    
    let nextTime = null;
    let minDifference = Infinity;
    
    for (const time of times) {
      const [hour, minute] = time.split(':').map(Number);
      const timeInMinutes = hour * 60 + minute;
      const currentInMinutes = currentHour * 60 + currentMinute;
      
      let difference = timeInMinutes - currentInMinutes;
      if (difference < 0) {
        difference += 24 * 60; // Next day
      }
      
      if (difference < minDifference) {
        minDifference = difference;
        nextTime = time;
      }
    }
    
    return nextTime;
  },
  
  isTimeForMedication: (time: string, marginMinutes: number = 30): boolean => {
    const now = new Date();
    const currentHour = now.getHours();
    const currentMinute = now.getMinutes();
    
    const [medHour, medMinute] = time.split(':').map(Number);
    const medTimeInMinutes = medHour * 60 + medMinute;
    const currentTimeInMinutes = currentHour * 60 + currentMinute;
    
    const difference = Math.abs(medTimeInMinutes - currentTimeInMinutes);
    return difference <= marginMinutes;
  },
  
  // Age calculation
  calculateAge: (birthDate: Date | string): number => {
    return moment().diff(moment(birthDate), 'years');
  },
  
  // Duration formatting
  formatDuration: (minutes: number): string => {
    if (minutes < 60) {
      return `${minutes} minute${minutes !== 1 ? 's' : ''}`;
    }
    
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    
    if (remainingMinutes === 0) {
      return `${hours} hour${hours !== 1 ? 's' : ''}`;
    }
    
    return `${hours} hour${hours !== 1 ? 's' : ''} ${remainingMinutes} minute${remainingMinutes !== 1 ? 's' : ''}`;
  },
};

export default timeUtils;