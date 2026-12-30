import moment from 'moment';
import type { Capture } from '../types';
import { DATE_FORMAT } from './date';

/** The calendar date of the payment: the sender's, else the local day of the best time known. */
export const captureDate = ({ occurredOn, occurredAt, receivedAt }: Capture) =>
  occurredOn ?? moment(occurredAt ?? receivedAt).format(DATE_FORMAT);
