import { captureApi } from '../../api/captureApi';
import { CopyButton } from '../ui/CopyButton';

const HEADER_NAME = 'Authorization';
const HEADER_VALUE = 'Bearer <key>';
const FIXED_TEXT = 'Apple Pay payment';

/** Placeholders on purpose: a copied value must not pass for a real payment or time. */
const EXAMPLE_BODY = JSON.stringify(
  {
    amount: '<amount of the payment>',
    merchant: '<name of the merchant>',
    text: FIXED_TEXT,
    occurredAt: '<current date and time>',
  },
  null,
  2,
);

const STEPS = [
  'Create a capture key above, or replace it if you no longer have it, and copy it. It is shown only once.',
  'On your iPhone, open Shortcuts and add an automation with the "Transaction" trigger. It may be called "Wallet" (check on your phone). Choose your cards and let it run without asking.',
  'Add the action "Get Contents of URL" with the URL below, and set the method to POST (check on your phone).',
  `Add a header named ${HEADER_NAME}. Its value is the word Bearer, a space, then your key.`,
  'Set "Request Body" to JSON and add amount and merchant, taken from the payment that started the automation (check on your phone).',
  `Add a field named text with the value "${FIXED_TEXT}", so a payment with no amount or merchant is still recorded.`,
  'Add a field named occurredAt with the "Current Date", formatted by "Format Date" as ISO 8601 with the time, including seconds, and the time zone offset, such as -04:00 (check on your phone).',
  'To test, run the shortcut once (check on your phone). A successful test is saved as a payment waiting for your review, so ignore it. Then reload this page and check "Last contact" above. A new time shows that your phone reached Gastos, not that the payment was accepted.',
];

const WARNINGS = [
  'Declined payments may appear too; ignore them.',
  'Some payments may be missed.',
  'Automated payments are not captured.',
  'You can still add any expense by hand.',
  'Never put your key in the URL. Send it only in the header.',
];

const headingStyle = 'text-sm font-semibold text-slate-900';
const valueStyle = 'block break-all rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700';

/** How to make an iPhone send payments to Gastos. */
export function SetupGuide() {
  return (
    <div className="space-y-4 border-t border-slate-200 pt-4">
      <h3 className="font-bold text-slate-900">Set up your iPhone</h3>
      <ol className="list-decimal space-y-2 pl-5 text-sm text-slate-700">
        {STEPS.map(step => <li key={step}>{step}</li>)}
      </ol>

      <div className="space-y-2">
        <h4 className={headingStyle}>URL (method POST)</h4>
        <code className={valueStyle}>{captureApi.intakeUrl}</code>
        <CopyButton
          value={captureApi.intakeUrl}
          label="Copy URL"
          copiedMessage="URL copied"
          errorMessage="The URL could not be copied. Select it and copy it yourself."
        />
      </div>

      <div className="space-y-2">
        <h4 className={headingStyle}>Header</h4>
        <dl className="space-y-2 text-sm text-slate-600">
          <div>
            <dt>Name</dt>
            <dd><code className={valueStyle}>{HEADER_NAME}</code></dd>
          </div>
          <div>
            <dt>Value</dt>
            <dd><code className={valueStyle}>{HEADER_VALUE}</code></dd>
          </div>
        </dl>
        <p className="text-sm text-slate-600">Replace &lt;key&gt; with your capture key.</p>
        <CopyButton
          value={HEADER_VALUE}
          label="Copy header"
          copiedMessage="Header value copied"
          errorMessage="The header value could not be copied. Select it and copy it yourself."
        />
      </div>

      <div className="space-y-2">
        <h4 className={headingStyle}>Example body (JSON)</h4>
        <pre className="whitespace-pre-wrap break-words rounded-xl bg-slate-100 px-3 py-2 text-sm text-slate-700">{EXAMPLE_BODY}</pre>
      </div>

      <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">
        {WARNINGS.map(warning => <li key={warning}>{warning}</li>)}
      </ul>
    </div>
  );
}
