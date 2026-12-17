import { test } from '../../fixtures/base-test';
import { PracticeFormPage } from '../../pages/practice-form/practiceFormPage';
import type { State } from '../../pages/practice-form/practiceFormTypes';
import { citiesByState } from './testData/studentData';

test.describe('Practice form - state and city', () => {
  let practiceForm: PracticeFormPage;

  test.beforeEach(async ({ page }) => {
    practiceForm = new PracticeFormPage(page);
    await practiceForm.navigateToPracticeForm();
  });

  test('TC-15 City depends on State', { tag: ['@TC-15', '@happy-flow'] }, async () => {
    await test.step('City is disabled until a State is chosen', async () => {
      await practiceForm.verifyCityDropdownIsDisabled();
    });

    for (const [state, cities] of Object.entries(citiesByState) as [State, string[]][]) {
      await test.step(`${state} offers ${cities.join(', ')}`, async () => {
        await practiceForm.selectState(state);
        await practiceForm.verifyCityDropdownIsEnabled();
        await practiceForm.openCityDropdown();
        await practiceForm.verifyCityOptions(cities);
      });
    }
  });

  test(
    'TC-17 Known issue: City is cleared when the State changes',
    { tag: ['@TC-17', '@unhappy-flow'] },
    async () => {
      test.fail(true, 'Known issue: City is not cleared when the State changes');

      await practiceForm.selectState('NCR');
      await practiceForm.selectCity('Delhi');
      await practiceForm.selectState('Haryana');

      await practiceForm.verifyNoCityIsSelected(3_000);
    },
  );
});
