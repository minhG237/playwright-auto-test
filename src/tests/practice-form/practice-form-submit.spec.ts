import { test } from '../../fixtures/base-test';
import { PracticeFormPage } from '../../pages/practice-form/practiceFormPage';
import { buildExpectedResultRows } from './testData/expectedResultRows';
import { fullStudent, fullStudentWithoutMobile } from './testData/studentData';

test.describe('Practice form - submit with all fields', () => {
  let practiceForm: PracticeFormPage;

  test.beforeEach(async ({ page }) => {
    practiceForm = new PracticeFormPage(page);
    await practiceForm.navigateToPracticeForm();
  });

  test(
    'TC-01 Happy flow: submit with every field filled',
    { tag: ['@TC-01', '@happy-flow'] },
    async () => {
      await test.step('Fill in every field of the form', async () => {
        await practiceForm.fillStudentForm(fullStudent);
      });

      await test.step('Submit the form', async () => {
        await practiceForm.clickSubmit();
      });

      await test.step('The confirmation dialog shows every submitted value', async () => {
        await practiceForm.resultDialog.verifyDialogShown();
        await practiceForm.resultDialog.verifyRows(buildExpectedResultRows(fullStudent));
      });
    },
  );

  test(
    'TC-02 Unhappy flow: all fields filled except Mobile',
    { tag: ['@TC-02', '@unhappy-flow'] },
    async () => {
      await test.step('Fill in every field except Mobile', async () => {
        await practiceForm.fillStudentForm(fullStudentWithoutMobile);
      });

      await test.step('Submit the form', async () => {
        await practiceForm.clickSubmit();
      });

      await test.step('The form is not submitted and Mobile is flagged invalid', async () => {
        await practiceForm.verifyFormWasNotSubmitted();
        await practiceForm.verifyFormIsMarkedAsValidated();
        await practiceForm.verifyFieldIsInvalid(practiceForm.mobileNumberInput);
        await practiceForm.verifyFieldHasInvalidBorder(practiceForm.mobileNumberInput);
      });

      await test.step('The other entered values are still in the form', async () => {
        await practiceForm.verifyEnteredValues({
          firstName: fullStudent.firstName,
          lastName: fullStudent.lastName,
          email: fullStudent.email,
          address: fullStudent.address,
          mobile: '',
        });
      });
    },
  );
});
