import path from 'node:path';
import type { State, Student } from '../../../pages/practice-form/practiceFormTypes';

/** Absolute path of the picture uploaded by the tests. */
export const SAMPLE_PICTURE = path.resolve(__dirname, 'files/sample-picture.png');

/** Every field filled in (TC-01). */
export const fullStudent = {
  firstName: 'Jane',
  lastName: 'Doe',
  email: 'jane.doe@example.com',
  gender: 'Female',
  mobile: '0612345678',
  dateOfBirth: { day: 5, month: 1, year: 1990 },
  subjects: ['Maths', 'English'],
  hobbies: ['Sports', 'Music'],
  picture: SAMPLE_PICTURE,
  address: '221B Example Street, Amsterdam',
  state: 'NCR',
  city: 'Delhi',
} as const satisfies Student;

/** The same student without a Mobile number (TC-02). */
export const fullStudentWithoutMobile: Student = { ...fullStudent, mobile: undefined };

/** A student with only the required fields filled in (TC-12). */
export const requiredOnlyStudent = {
  firstName: 'Jane',
  lastName: 'Doe',
  gender: 'Female',
  mobile: '0612345678',
} as const satisfies Student;

/** Cities offered for each state on the live site. */
export const citiesByState: Record<State, string[]> = {
  NCR: ['Delhi', 'Gurgaon', 'Noida'],
  'Uttar Pradesh': ['Agra', 'Lucknow', 'Merrut'],
  Haryana: ['Karnal', 'Panipat'],
  Rajasthan: ['Jaipur', 'Jaiselmer'],
};

/** Mobile values the form must reject, with the reason each is invalid. */
export const invalidMobiles = [
  { value: '123456789', reason: '9 digits' },
  { value: 'abcdefghij', reason: 'letters only' },
  { value: '12345abcde', reason: 'digits and letters' },
  { value: '123 456789', reason: 'space inside' },
  { value: '+316123456', reason: 'plus sign' },
] as const;

/** Email addresses that are invalid under any definition. */
export const invalidEmails = [
  'jane.example.com',
  'jane@',
  'jane@example',
  'jane doe@example.com',
  'a@@b.com',
] as const;

/** Email addresses that are valid under any definition. */
export const validEmails = ['a@b.co', 'j_d-x@my-host.example.org', 'JANE@EXAMPLE.COM'] as const;

/** A student whose name and address contain unicode, quotes and HTML-looking text (TC-13). */
export const specialTextStudent = {
  ...requiredOnlyStudent,
  firstName: 'Zoë 李',
  lastName: "O'Brien-Müller",
  address: '<b>Bold</b> & "quotes"',
} as const satisfies Student;
