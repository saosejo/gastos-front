import moment from 'moment';

/** The format of a calendar date, as used by date inputs and the API. */
export const DATE_FORMAT = 'YYYY-MM-DD';

/** Today on the user's calendar. `toISOString` would give the UTC day instead. */
export const todayDate = () => moment().format(DATE_FORMAT);
