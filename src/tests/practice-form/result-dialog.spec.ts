import { test } from '../../fixtures/base-test';
import { PracticeFormPage } from '../../pages/practice-form/practiceFormPage';
import { buildExpectedResultRows } from './testData/expectedResultRows';
import { fullStudent, requiredOnlyStudent, specialTextStudent } from './testData/studentData';

test.describe('Practice form - result dialog content', () => {
  let practiceForm: PracticeFormPage;

  test.beforeEach(async ({ page }) => {
    practiceForm = new PracticeFormPage(page);
    await practiceForm.navigateToPracticeForm();
  });

  test(
    'TC-12 Minimum valid submission (required fields only)',
    { tag: ['@TC-12', '@happy-flow'] },
    async () => {
      await practiceForm.fillStudentForm(requiredOnlyStudent);
      await practiceForm.clickSubmit();

      await practiceForm.resultDialog.verifyDialogShown();
      await practiceForm.resultDialog.verifyRows(buildExpectedResultRows(requiredOnlyStudent));
      await practiceForm.resultDialog.verifyRowIsNotEmpty('Date of Birth');
    },
  );

  test(
    'TC-13 Special, unicode and HTML-looking text is shown as plain text',
    { tag: ['@TC-13', '@happy-flow'] },
    async () => {
      await practiceForm.fillStudentForm(specialTextStudent);
      await practiceForm.clickSubmit();

      await practiceForm.resultDialog.verifyDialogShown();
      await practiceForm.resultDialog.verifyRows(buildExpectedResultRows(specialTextStudent));
      await practiceForm.resultDialog.verifyNoHtmlIsRendered();
    },
  );

  test(
    'TC-14 Removing a subject or unchecking a hobby removes it from the result',
    { tag: ['@TC-14', '@happy-flow'] },
    async () => {
      await test.step('Fill the form, then remove Maths and uncheck Sports', async () => {
        await practiceForm.fillStudentForm(fullStudent);
        await practiceForm.removeSubject('Maths');
        await practiceForm.setHobbyChecked('Sports', false);
        await practiceForm.verifySelectedSubjects(['English']);
      });

      await test.step('Only the remaining subject and hobby are submitted', async () => {
        await practiceForm.clickSubmit();
        await practiceForm.resultDialog.verifyDialogShown();
        await practiceForm.resultDialog.verifyRows({
          ...buildExpectedResultRows(fullStudent),
          Subjects: 'English',
          Hobbies: 'Music',
        });
      });
    },
  );

  test('TC-16 Closing the dialog hides it', { tag: ['@TC-16', '@happy-flow'] }, async () => {
    test.fail(true, 'Known issue: the Close button does not close the dialog');

    await practiceForm.fillStudentForm(requiredOnlyStudent);
    await practiceForm.clickSubmit();
    await practiceForm.resultDialog.verifyDialogShown();

    await practiceForm.resultDialog.clickClose();

    await practiceForm.resultDialog.verifyDialogHidden(3_000);
  });
});
