import { expect, type Locator, type Page } from '@playwright/test';
import { getMonthName, type CalendarDate } from '../../utils/date/dateUtils';
import type { EnteredValues, Gender, Hobby, State, Student } from './practiceFormTypes';
import { ResultDialog } from './resultDialog';

export const INVALID_BORDER_COLOR = 'rgb(220, 53, 69)';

export class PracticeFormPage {
  readonly resultDialog: ResultDialog;

  readonly firstNameInput: Locator;
  readonly lastNameInput: Locator;
  readonly emailInput: Locator;
  readonly genderRadioButtons: Locator;
  readonly mobileNumberInput: Locator;

  private readonly formElement: Locator;
  private readonly dateOfBirthInput: Locator;
  private readonly datePickerPopup: Locator;
  private readonly datePickerMonthSelect: Locator;
  private readonly datePickerYearSelect: Locator;
  private readonly datePickerDaysOfSelectedMonth: Locator;
  private readonly subjectsInput: Locator;
  private readonly subjectsDropdownMenu: Locator;
  private readonly selectedSubjectTags: Locator;
  private readonly subjectTagRemoveIcon: Locator;
  private readonly pictureFileInput: Locator;
  private readonly currentAddressInput: Locator;
  private readonly stateDropdown: Locator;
  private readonly cityDropdown: Locator;
  private readonly cityDropdownInput: Locator;
  private readonly cityOptions: Locator;
  private readonly selectedCityValue: Locator;
  private readonly allInvalidControls: Locator;
  private readonly invalidPseudoClass: Locator;
  private readonly submitButton: Locator;

  constructor(private readonly page: Page) {
    this.resultDialog = new ResultDialog(page);

    this.firstNameInput = page.getByPlaceholder('First Name');
    this.lastNameInput = page.getByPlaceholder('Last Name');
    this.emailInput = page.getByPlaceholder('name@example.com');
    this.genderRadioButtons = page.getByRole('radio');
    this.mobileNumberInput = page.getByPlaceholder('Mobile Number');

    this.formElement = page.locator('#userForm');
    this.dateOfBirthInput = page.locator('#dateOfBirthInput');
    this.datePickerPopup = page.locator('.react-datepicker');
    this.datePickerMonthSelect = this.datePickerPopup.locator('.react-datepicker__month-select');
    this.datePickerYearSelect = this.datePickerPopup.locator('.react-datepicker__year-select');
    this.datePickerDaysOfSelectedMonth = this.datePickerPopup.locator(
      '.react-datepicker__day:not(.react-datepicker__day--outside-month)',
    );
    this.subjectsInput = page.locator('#subjectsInput');
    this.subjectsDropdownMenu = page.locator('.subjects-auto-complete__menu');
    this.selectedSubjectTags = page.locator('.subjects-auto-complete__multi-value');
    this.subjectTagRemoveIcon = page.locator('.subjects-auto-complete__multi-value__remove');
    this.pictureFileInput = page.locator('#uploadPicture');
    this.currentAddressInput = page.getByPlaceholder('Current Address');
    this.stateDropdown = page.locator('#state');
    this.cityDropdown = page.locator('#city');
    this.cityDropdownInput = this.cityDropdown.locator('input');
    this.cityOptions = this.cityDropdown.getByRole('option');
    this.selectedCityValue = this.cityDropdown.locator('[class*="singleValue"]');
    this.allInvalidControls = this.formElement.locator('input:invalid, textarea:invalid');
    this.invalidPseudoClass = page.locator(':invalid');
    this.submitButton = page.getByRole('button', { name: 'Submit' });
  }

  /**
   * Open the practice form and wait for the First Name field, not for the page load, which slow ads can delay.
   * The ad banner, fixed footer and ad iframes are hidden because they can cover the form and swallow clicks.
   */
  async navigateToPracticeForm(): Promise<void> {
    await this.page.goto('/automation-practice-form', { waitUntil: 'commit' });
    await this.page.addStyleTag({
      content: '#fixedban, footer, [id^="google_ads_iframe"], iframe { display: none !important }',
    });
    await this.firstNameInput.waitFor({ timeout: 30_000 });
  }

  /**
   * Fill in the form with the values of a student. Optional fields that are undefined are left untouched.
   * @param student - The student whose values are entered, e.g. fullStudent
   */
  async fillStudentForm(student: Student): Promise<void> {
    await this.fillFirstName(student.firstName);
    await this.fillLastName(student.lastName);
    if (student.email !== undefined) await this.fillEmail(student.email);
    if (student.gender) await this.selectGender(student.gender);
    if (student.mobile !== undefined) await this.fillMobileNumber(student.mobile);
    if (student.dateOfBirth) await this.selectDateOfBirth(student.dateOfBirth);
    for (const subject of student.subjects ?? []) await this.addSubject(subject);
    for (const hobby of student.hobbies ?? []) await this.setHobbyChecked(hobby, true);
    if (student.picture) await this.uploadPicture(student.picture);
    if (student.address !== undefined) await this.fillCurrentAddress(student.address);
    if (student.state) await this.selectState(student.state);
    if (student.city) await this.selectCity(student.city);
  }

  /** Click the Submit button. */
  async clickSubmit(): Promise<void> {
    await this.submitButton.click();
  }

  /**
   * Replace the content of the First Name field.
   * @param firstName - The first name to enter, e.g. 'Jane'
   */
  async fillFirstName(firstName: string): Promise<void> {
    await this.firstNameInput.fill(firstName);
  }

  /**
   * Replace the content of the Last Name field.
   * @param lastName - The last name to enter, e.g. 'Doe'
   */
  async fillLastName(lastName: string): Promise<void> {
    await this.lastNameInput.fill(lastName);
  }

  /**
   * Replace the content of the Email field.
   * @param email - The email text to enter, e.g. 'jane.doe@example.com'
   */
  async fillEmail(email: string): Promise<void> {
    await this.emailInput.fill(email);
  }

  /**
   * Replace the content of the Mobile field in one step.
   * @param mobileNumber - The mobile number text to enter, e.g. '0612345678'
   */
  async fillMobileNumber(mobileNumber: string): Promise<void> {
    await this.mobileNumberInput.fill(mobileNumber);
  }

  /**
   * Clear the Mobile field and type the value key by key, so the field's max length applies as for a real user.
   * @param mobileNumber - The mobile number text to type, e.g. '00000000001'
   */
  async typeMobileNumber(mobileNumber: string): Promise<void> {
    await this.mobileNumberInput.clear();
    await this.mobileNumberInput.pressSequentially(mobileNumber);
  }

  /**
   * Replace the content of the Current Address field.
   * @param address - The address to enter, e.g. '221B Example Street, Amsterdam'
   */
  async fillCurrentAddress(address: string): Promise<void> {
    await this.currentAddressInput.fill(address);
  }

  /**
   * Select a gender. The radio input is hidden behind a styled label, so the label is clicked.
   * @param gender - The gender option to select, e.g. 'Female'
   */
  async selectGender(gender: Gender): Promise<void> {
    await this.page.getByText(gender, { exact: true }).click();
  }

  /**
   * Check or uncheck a hobby. The checkbox is hidden behind a styled label, so the label is clicked,
   * and only when the current state differs from the wanted one.
   * @param hobby - The hobby option, e.g. 'Sports'
   * @param checked - true to check the hobby, false to uncheck it
   */
  async setHobbyChecked(hobby: Hobby, checked: boolean): Promise<void> {
    const hobbyCheckbox = this.page.getByRole('checkbox', { name: hobby });
    if ((await hobbyCheckbox.isChecked()) !== checked) {
      await this.page.getByText(hobby, { exact: true }).click();
    }
  }

  /**
   * Choose the date of birth in the date picker, because typing into the field is unreliable.
   * After a day is picked the picker closes and, a moment later, gives focus back to the input,
   * so this waits for that to stop it taking focus from the next field.
   * @param dateOfBirth - The day, month number and year to choose, e.g. { day: 5, month: 1, year: 1990 }
   */
  async selectDateOfBirth({ day, month, year }: CalendarDate): Promise<void> {
    await this.dateOfBirthInput.click();
    await this.datePickerMonthSelect.selectOption(getMonthName(month));
    await this.datePickerYearSelect.selectOption(String(year));
    await this.datePickerDaysOfSelectedMonth.getByText(String(day), { exact: true }).click();
    await expect(this.datePickerPopup).toBeHidden();
    await expect(this.dateOfBirthInput).toBeFocused();
  }

  /**
   * Add a subject: type to filter the async autocomplete, then click the matching option once it has loaded.
   * @param subject - The exact subject name, e.g. 'Maths'
   */
  async addSubject(subject: string): Promise<void> {
    await this.subjectsInput.click();
    await expect(this.subjectsInput).toBeFocused();
    await this.subjectsInput.pressSequentially(subject);
    await this.subjectsDropdownMenu.getByText(subject, { exact: true }).click();
  }

  /**
   * Remove a selected subject by clicking the x on its tag.
   * @param subject - The name of the subject to remove, e.g. 'Maths'
   */
  async removeSubject(subject: string): Promise<void> {
    await this.selectedSubjectTags
      .filter({ hasText: subject })
      .locator(this.subjectTagRemoveIcon)
      .click();
  }

  /**
   * Upload a picture. The file input has no label, so it is addressed by its id.
   * @param filePath - Absolute path of the file to upload, e.g. '/repo/src/tests/practice-form/testData/files/sample-picture.png'
   */
  async uploadPicture(filePath: string): Promise<void> {
    await this.pictureFileInput.setInputFiles(filePath);
  }

  /**
   * Select a state in the State dropdown, which is a react-select widget and not a native select.
   * @param state - The state name, e.g. 'NCR'
   */
  async selectState(state: State): Promise<void> {
    await this.stateDropdown.click();
    await this.stateDropdown.getByText(state, { exact: true }).click();
  }

  /**
   * Select a city in the City dropdown. City stays disabled until a State is selected.
   * @param city - The city name, e.g. 'Delhi'
   */
  async selectCity(city: string): Promise<void> {
    await this.cityDropdown.click();
    await this.cityDropdown.getByText(city, { exact: true }).click();
  }

  /** Open the City dropdown so its options are visible. */
  async openCityDropdown(): Promise<void> {
    await this.cityDropdown.click();
  }

  /**
   * Narrow a field to the match that the browser currently reports as invalid (CSS :invalid).
   * @param field - The field to check, e.g. this.mobileNumberInput
   * @returns Locator that matches the field only when it is invalid
   */
  filterInvalid(field: Locator): Locator {
    return field.and(this.invalidPseudoClass);
  }

  /**
   * Verify the form was not submitted: the result dialog is not shown.
   * The site shows no error text, so "rejected" means no dialog plus an invalid field.
   */
  async verifyFormWasNotSubmitted(): Promise<void> {
    await this.resultDialog.verifyDialogHidden();
  }

  /** Verify the form carries the "was-validated" class that Bootstrap adds after a submit attempt. */
  async verifyFormIsMarkedAsValidated(): Promise<void> {
    await expect(this.formElement).toHaveClass(/was-validated/);
  }

  /**
   * Verify a field is reported invalid by the browser.
   * @param field - The field to check, e.g. this.mobileNumberInput
   * @param expectedCount - How many matching controls must be invalid, e.g. 3 for the gender radio group
   */
  async verifyFieldIsInvalid(field: Locator, expectedCount = 1): Promise<void> {
    await expect(this.filterInvalid(field)).toHaveCount(expectedCount);
  }

  /**
   * Verify a field is not reported invalid.
   * @param field - The field to check, e.g. this.emailInput
   */
  async verifyFieldIsValid(field: Locator): Promise<void> {
    await expect(this.filterInvalid(field)).toHaveCount(0);
  }

  /**
   * Verify the field shows the red invalid border. Retries until the border animation has finished.
   * @param field - The field to check, e.g. this.mobileNumberInput
   */
  async verifyFieldHasInvalidBorder(field: Locator): Promise<void> {
    await expect(field).toHaveCSS('border-color', INVALID_BORDER_COLOR);
  }

  /**
   * Verify how many controls in the whole form are invalid.
   * @param expectedCount - The expected number of invalid controls, e.g. 1
   */
  async verifyInvalidControlCount(expectedCount: number): Promise<void> {
    await expect(this.allInvalidControls).toHaveCount(expectedCount);
  }

  /**
   * Verify the current value of text fields.
   * @param expectedValues - Map of field to expected text, e.g. { mobile: '' } fields not listed are not checked
   */
  async verifyEnteredValues(expectedValues: EnteredValues): Promise<void> {
    const fieldByName: Record<keyof EnteredValues, Locator> = {
      firstName: this.firstNameInput,
      lastName: this.lastNameInput,
      email: this.emailInput,
      mobile: this.mobileNumberInput,
      address: this.currentAddressInput,
    };
    for (const [name, value] of Object.entries(expectedValues)) {
      await expect(fieldByName[name as keyof EnteredValues], `field "${name}"`).toHaveValue(value);
    }
  }

  /**
   * Verify the subjects that are currently selected, in order.
   * @param subjects - The expected subject names, e.g. ['English']
   */
  async verifySelectedSubjects(subjects: string[]): Promise<void> {
    await expect(this.selectedSubjectTags).toHaveText(subjects);
  }

  /** Verify the City dropdown cannot be used yet (no State selected). */
  async verifyCityDropdownIsDisabled(): Promise<void> {
    await expect(this.cityDropdownInput).toBeDisabled();
  }

  /** Verify the City dropdown can be used (a State is selected). */
  async verifyCityDropdownIsEnabled(): Promise<void> {
    await expect(this.cityDropdownInput).toBeEnabled();
  }

  /**
   * Verify the options of the open City dropdown, in order.
   * @param cities - The expected city names, e.g. ['Delhi', 'Gurgaon', 'Noida']
   */
  async verifyCityOptions(cities: string[]): Promise<void> {
    await expect(this.cityOptions).toHaveText(cities);
  }

  /**
   * Verify no City is selected.
   * @param timeoutMs - How long to wait for that, e.g. 3000 short because a known-issue test waits for the full time
   */
  async verifyNoCityIsSelected(timeoutMs?: number): Promise<void> {
    await expect(this.selectedCityValue).toHaveCount(0, { timeout: timeoutMs });
  }
}
