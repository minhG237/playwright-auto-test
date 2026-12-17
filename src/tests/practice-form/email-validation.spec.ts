import { test } from '../../fixtures/base-test';
import { PracticeFormPage } from '../../pages/practice-form/practiceFormPage';
import { invalidEmails, requiredOnlyStudent, validEmails } from './testData/studentData';

test.describe('Practice form - email validation', () => {
  let practiceForm: PracticeFormPage;

  test.beforeEach(async ({ page }) => {
    practiceForm = new PracticeFormPage(page);
    await practiceForm.navigateToPracticeForm();
  });

  test(
    'TC-10 Invalid email formats are rejected',
    { tag: ['@TC-10', '@unhappy-flow'] },
    async () => {
      await practiceForm.fillStudentForm(requiredOnlyStudent);

      for (const email of invalidEmails) {
        await test.step(`"${email}" is rejected`, async () => {
          await practiceForm.fillEmail(email);
          await practiceForm.clickSubmit();

          await practiceForm.verifyFormWasNotSubmitted();
          await practiceForm.verifyFieldIsInvalid(practiceForm.emailInput);
          await practiceForm.verifyFieldHasInvalidBorder(practiceForm.emailInput);
        });
      }
    },
  );

  test(
    'TC-11 Typical valid email formats are accepted',
    { tag: ['@TC-11', '@happy-flow'] },
    async () => {
      await practiceForm.fillStudentForm(requiredOnlyStudent);

      for (const email of validEmails) {
        await test.step(`"${email}" is accepted`, async () => {
          await practiceForm.fillEmail(email);
          await practiceForm.clickSubmit();

          await practiceForm.resultDialog.verifyDialogShown();
          await practiceForm.resultDialog.verifyRows({ 'Student Email': email });
          await practiceForm.resultDialog.dismissWithEscapeKey();
        });
      }
    },
  );
});
