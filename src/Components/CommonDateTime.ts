import moment, { type MomentInput } from 'moment';
import 'moment-timezone';

/**
 * CommonDateTime - reusable date-time formatting function
 *
 * @param date - date input (string, number, or Date object)
 * @param format - desired output format, e.g. "DD-MM-YYYY hh:mm A"
 * @param method - optional, if "show" and date is null, returns "-", otherwise null
 * @returns formatted date string or fallback
 */
const CommonDateTime = (date: MomentInput | null, format: string, method?: 'show'): string | null => {
  if (date !== null) {
    const currentTimezone = moment.tz.guess();
    return moment(date).tz(currentTimezone).format(format);
  } else {
    return method === 'show' ? '-' : null;
  }
};

export default CommonDateTime;
