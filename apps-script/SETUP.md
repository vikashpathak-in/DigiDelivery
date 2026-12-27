# DigiDelivery enquiry form setup

The website form is prepared, but it will not submit customer requests until the Apps Script web app is deployed and its URL is added to `index.html`.

## Use the same Google account

1. Sign in to **hello.digidelivery@gmail.com**.
2. Open https://script.google.com/ and create a new project named **DigiDelivery Enquiries**.
3. Replace the editor contents with the code in [Code.gs](Code.gs).
4. Save, select **setupDigiDelivery** and click Run. Approve the Google permissions. This creates a Google Sheet named **DigiDelivery Customer Enquiries** in the same account.
5. Click **Deploy → New deployment → Web app**.
6. Set **Execute as** to **Me** and **Who has access** to **Anyone**, then deploy. Authorize if prompted.
7. Copy the Web app URL ending in `/exec`.
8. In the repository's `index.html`, replace `PASTE_APPS_SCRIPT_WEB_APP_URL_HERE` with that URL and commit the change.

## What happens after setup

Each valid enquiry is added to the Google Sheet and an email notification is sent to **hello.digidelivery@gmail.com**. The script creates the spreadsheet automatically on its first setup run.

Keep the Apps Script deployment URL private to the website configuration. Do not paste passwords, verification codes, or Google account recovery details into chat.
