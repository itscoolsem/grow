import {
  format,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  addDays,
  subDays,
  isToday,
  isSameDay,
  parseISO,
  differenceInDays,
} from 'date-fns';

export const formatDate = (date, formatStr = 'yyyy-MM-dd') => {
  return format(new Date(date), formatStr);
};

export const formatDisplayDate = (date) => {
  return format(new Date(date), 'MMM d, yyyy');
};

export const formatShortDate = (date) => {
  return format(new Date(date), 'MMM d');
};

export const formatDayName = (date) => {
  return format(new Date(date), 'EEEE');
};

export const formatTime = (time) => {
  if (!time) return '';
  const [hours, minutes] = time.split(':');
  const date = new Date();
  date.setHours(parseInt(hours), parseInt(minutes));
  return format(date, 'h:mm a');
};

export const getWeekDays = (date = new Date(), weekStartsOn = 1) => {
  const start = startOfWeek(date, { weekStartsOn });
  const end = endOfWeek(date, { weekStartsOn });
  return eachDayOfInterval({ start, end });
};

export const getMonthDays = (date = new Date()) => {
  const start = startOfMonth(date);
  const end = endOfMonth(date);
  return eachDayOfInterval({ start, end });
};

export const getDateRange = (startDate, endDate) => {
  return eachDayOfInterval({
    start: new Date(startDate),
    end: new Date(endDate),
  });
};

export const getDaysBetween = (startDate, endDate) => {
  return differenceInDays(new Date(endDate), new Date(startDate));
};

export const isDateToday = (date) => {
  return isToday(new Date(date));
};

export const areSameDay = (date1, date2) => {
  return isSameDay(new Date(date1), new Date(date2));
};

export const addDaysToDate = (date, days) => {
  return addDays(new Date(date), days);
};

export const subtractDaysFromDate = (date, days) => {
  return subDays(new Date(date), days);
};

export const getWeekRange = (date = new Date(), weekStartsOn = 1) => {
  return {
    start: startOfWeek(date, { weekStartsOn }),
    end: endOfWeek(date, { weekStartsOn }),
  };
};

export const getMonthRange = (date = new Date()) => {
  return {
    start: startOfMonth(date),
    end: endOfMonth(date),
  };
};

export const parseDate = (dateString) => {
  if (typeof dateString === 'string') {
    return parseISO(dateString);
  }
  return new Date(dateString);
};

export const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
export const SHORT_DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
