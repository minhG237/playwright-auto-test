import type { CalendarDate } from '../../utils/date/dateUtils';

export type Gender = 'Male' | 'Female' | 'Other';
export type Hobby = 'Sports' | 'Reading' | 'Music';
export type State = 'NCR' | 'Uttar Pradesh' | 'Haryana' | 'Rajasthan';

/** The values a test enters into the practice form. Optional fields that are undefined are left untouched. */
export interface Student {
  firstName: string;
  lastName: string;
  email?: string;
  gender?: Gender;
  mobile?: string;
  dateOfBirth?: CalendarDate;
  subjects?: string[];
  hobbies?: Hobby[];
  /** Absolute path of the file to upload. */
  picture?: string;
  address?: string;
  state?: State;
  city?: string;
}

/** The text fields whose current value can be verified with `verifyEnteredValues`. */
export type EnteredValues = Partial<
  Pick<Student, 'firstName' | 'lastName' | 'email' | 'mobile' | 'address'>
>;
