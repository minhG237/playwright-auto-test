import type { Locator } from '@playwright/test';
import { test } from '../../fixtures/base-test';
import { PracticeFormPage } from '../../pages/practice-form/practiceFormPage';
import type { Student } from '../../pages/practice-form/practiceFormTypes';
import { fullStudent } from './testData/studentData';

test.describe('Practice form - required fields', () => {
  let practiceForm: PracticeFormPage;

  test.beforeEach(async ({ page }) => {
    practiceForm = new PracticeFormPage(page);
    await practiceForm.navigateToPracticeForm();
  });

  const singleMissingFieldCases: {
    id: string;
    title: string;
    student: Student;
    getField: (practiceForm: PracticeFormPage) => Locator;
  }[] = [
    {
      id: 'TC-03',
      title: 'First Name missing alone is rejected',
      student: { ...fullStudent, firstName: '' },
      getField: (practiceForm) => practiceForm.firstNameInput,
    },
    {
      id: 'TC-04',
      title: 'Last Name missing alone is rejected',
      student: { ...fullStudent, lastName: '' },
      getField: (practiceForm) => practiceForm.lastNameInput,
    },
  ];

  for (const { id, title, student, getField } of singleMissingFieldCases) {
    test(`${id} ${title}`, { tag: [`@${id}`, '@unhappy-flow'] }, async () => {
      await practiceForm.fillStudentForm(student);
      await practiceForm.clickSubmit();

      await practiceForm.verifyFormWasNotSubmitted();
      await practiceForm.verifyFieldIsInvalid(getField(practiceForm));
      await practiceForm.verifyFieldHasInvalidBorder(getField(practiceForm));
      await practiceForm.verifyInvalidControlCount(1);
    });
  }

  test('TC-05 Gender not selected is rejected', { tag: ['@TC-05', '@unhappy-flow'] }, async () => {
    await practiceForm.fillStudentForm({ ...fullStudent, gender: undefined });
    await practiceForm.clickSubmit();

    await practiceForm.verifyFormWasNotSubmitted();
    await practiceForm.verifyFieldIsInvalid(practiceForm.genderRadioButtons, 3);
    await practiceForm.verifyInvalidControlCount(3);
  });

  test(
    'TC-06 All required fields empty at once',
    { tag: ['@TC-06', '@unhappy-flow'] },
    async () => {
      await practiceForm.clickSubmit();

      await practiceForm.verifyFormWasNotSubmitted();
      await practiceForm.verifyFieldIsInvalid(practiceForm.firstNameInput);
      await practiceForm.verifyFieldIsInvalid(practiceForm.lastNameInput);
      await practiceForm.verifyFieldIsInvalid(practiceForm.mobileNumberInput);
      await practiceForm.verifyFieldIsInvalid(practiceForm.genderRadioButtons, 3);
      await practiceForm.verifyFieldIsValid(practiceForm.emailInput);
    },
  );
});
