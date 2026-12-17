import { expect, type Locator, type Page } from '@playwright/test';

export const RESULT_LABELS = [
  'Student Name',
  'Student Email',
  'Gender',
  'Mobile',
  'Date of Birth',
  'Subjects',
  'Hobbies',
  'Picture',
  'Address',
  'State and City',
] as const;

/** Row labels of the result table, e.g. 'Student Name'. */
export type ResultLabel = (typeof RESULT_LABELS)[number];

/** The "Thanks for submitting the form" dialog that lists the submitted values. */
export class ResultDialog {
  private readonly dialog: Locator;
  private readonly titleText: Locator;
  private readonly closeButton: Locator;
  private readonly renderedHtmlElements: Locator;

  constructor(private readonly page: Page) {
    this.dialog = page.getByRole('dialog');
    this.titleText = this.dialog.getByText('Thanks for submitting the form');
    this.closeButton = this.dialog.getByRole('button', { name: 'Close' });
    this.renderedHtmlElements = this.dialog.locator('table b, table img');
  }

  /**
   * Get the value cell of one row in the result table.
   * @param label - The row label, e.g. 'Student Name'
   * @returns Locator of the cell that holds the submitted value
   */
  private getValueCell(label: ResultLabel): Locator {
    return this.dialog
      .getByRole('row')
      .filter({ has: this.page.getByRole('cell', { name: label, exact: true }) })
      .getByRole('cell')
      .nth(1);
  }

  /** Verify the dialog is visible. */
  async verifyDialogShown(): Promise<void> {
    await expect(this.titleText).toBeVisible();
  }

  /**
   * Verify the dialog is not on the page.
   * @param timeoutMs - How long to wait, e.g. 3000 omit for the default, and keep it short in known-issue tests that wait the full time
   */
  async verifyDialogHidden(timeoutMs?: number): Promise<void> {
    await expect(this.dialog).toBeHidden({ timeout: timeoutMs });
  }

  /**
   * Verify the value shown in each given row. Values are compared as exact text.
   * @param expectedRows - Map of row label to the expected value, e.g. { Mobile: '0612345678' } rows not listed are not checked
   */
  async verifyRows(expectedRows: Partial<Record<ResultLabel, string>>): Promise<void> {
    for (const [label, text] of Object.entries(expectedRows)) {
      await expect(this.getValueCell(label as ResultLabel), `dialog row "${label}"`).toHaveText(
        text,
      );
    }
  }

  /**
   * Verify a row is not empty, for values the test cannot predict.
   * @param label - The row label, e.g. 'Date of Birth' (the form pre-fills today's date)
   */
  async verifyRowIsNotEmpty(label: ResultLabel): Promise<void> {
    await expect(this.getValueCell(label)).toHaveText(/\S/);
  }

  /** Verify the submitted text is shown as plain text: no HTML element was created from it. */
  async verifyNoHtmlIsRendered(): Promise<void> {
    await expect(this.renderedHtmlElements).toHaveCount(0);
  }

  /** Click the Close button. On the live site this does not close the dialog. */
  async clickClose(): Promise<void> {
    await this.closeButton.click();
  }

  /** Close the dialog with the Escape key and wait until it is gone, because the Close button does not close it. */
  async dismissWithEscapeKey(): Promise<void> {
    await this.page.keyboard.press('Escape');
    await this.verifyDialogHidden();
  }
}
