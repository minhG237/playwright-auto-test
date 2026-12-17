import type { ResultLabel } from '../../../pages/practice-form/resultDialog';
import { formatDateForResultDialog } from '../../../utils/date/dateUtils';
import type { Student } from '../../../pages/practice-form/practiceFormTypes';

/**
 * Build the rows the result dialog must show for a student.
 * The Date of Birth row is left out when the student has none, because the form then defaults it to today's date.
 * @param student - The submitted student
 * @returns Map of result row label to its expected text
 */
export function buildExpectedResultRows(student: Student): Partial<Record<ResultLabel, string>> {
  const expectedRows: Partial<Record<ResultLabel, string>> = {
    'Student Name': `${student.firstName} ${student.lastName}`,
    'Student Email': student.email ?? '',
    Gender: student.gender ?? '',
    Mobile: student.mobile ?? '',
    Subjects: (student.subjects ?? []).join(', '),
    Hobbies: (student.hobbies ?? []).join(', '),
    Picture: student.picture ? student.picture.split(/[\\/]/).pop() : '',
    Address: student.address ?? '',
    'State and City': [student.state, student.city].filter(Boolean).join(' '),
  };
  if (student.dateOfBirth)
    expectedRows['Date of Birth'] = formatDateForResultDialog(student.dateOfBirth);
  return expectedRows;
}
