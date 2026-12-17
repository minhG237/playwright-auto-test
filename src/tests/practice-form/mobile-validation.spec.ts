import { test } from '../../fixtures/base-test';
import { PracticeFormPage } from '../../pages/practice-form/practiceFormPage';
import { fullStudent, invalidMobiles } from './testData/studentData';

test.describe('Practice form - mobile number validation', () => {
  let practiceForm: PracticeFormPage;

  test.beforeEach(async ({ page }) => {
    practiceForm = new PracticeFormPage(page);
    await practiceForm.navigateToPracticeForm();
  });

  test('TC-07 Mobile with 9 digits is rejected', { tag: ['@TC-07', '@unhappy-flow'] }, async () => {
    await practiceForm.fillStudentForm({ ...fullStudent, mobile: '123456789' });
    await practiceForm.clickSubmit();

    await practiceForm.verifyFormWasNotSubmitted();
    await practiceForm.verifyFieldIsInvalid(practiceForm.mobileNumberInput);
    await practiceForm.verifyFieldHasInvalidBorder(practiceForm.mobileNumberInput);
  });

  test(
    'TC-08 Mobile with letters or separators is rejected',
    { tag: ['@TC-08', '@unhappy-flow'] },
    async () => {
      await practiceForm.fillStudentForm(fullStudent);

      for (const { value, reason } of invalidMobiles) {
        await test.step(`"${value}" (${reason}) is rejected`, async () => {
          await practiceForm.fillMobileNumber(value);
          await practiceForm.verifyEnteredValues({ mobile: value });
          await practiceForm.clickSubmit();

          await practiceForm.verifyFormWasNotSubmitted();
          await practiceForm.verifyFieldIsInvalid(practiceForm.mobileNumberInput);
        });
      }
    },
  );

  test(
    'TC-09 Mobile accepts exactly 10 digits and caps input at 10',
    { tag: ['@TC-09', '@happy-flow'] },
    async () => {
      await test.step('Typing 11 digits keeps only the first 10 (leading zeros included)', async () => {
        await practiceForm.fillStudentForm({ ...fullStudent, mobile: undefined });
        await practiceForm.typeMobileNumber('00000000001');
        await practiceForm.verifyEnteredValues({ mobile: '0000000000' });
      });

      await test.step('The 10 digits are accepted and shown unchanged', async () => {
        await practiceForm.clickSubmit();
        await practiceForm.resultDialog.verifyDialogShown();
        await practiceForm.resultDialog.verifyRows({ Mobile: '0000000000' });
      });
    },
  );
});
