const NOTIFY_EMAIL = 'hello.digidelivery@gmail.com';
const SHEET_NAME = 'DigiDelivery Enquiries';
const PROPERTY_KEY = 'DIGIDELIVERY_SPREADSHEET_ID';

function doPost(e) {
  try {
    const data = e && e.parameter ? e.parameter : {};
    const customerName = clean_(data.customerName, 100);
    const customerPhone = clean_(data.customerPhone, 20);
    const pickupAddress = clean_(data.pickupAddress, 1000);
    const deliveryAddress = clean_(data.deliveryAddress, 1000);
    const parcelDetails = clean_(data.parcelDetails, 1000);

    if (!customerName || !customerPhone || !pickupAddress || !deliveryAddress || !parcelDetails) {
      throw new Error('Please complete all required fields.');
    }

    const sheet = getSheet_();
    sheet.appendRow([new Date(), customerName, customerPhone, pickupAddress, deliveryAddress, parcelDetails]);

    const subject = 'New DigiDelivery enquiry from ' + customerName;
    const body = 'A new delivery enquiry was submitted.\n\n' +
      'Name: ' + customerName + '\n' +
      'Phone: ' + customerPhone + '\n' +
      'Pickup address: ' + pickupAddress + '\n' +
      'Delivery address: ' + deliveryAddress + '\n' +
      'Parcel details: ' + parcelDetails + '\n\n' +
      'View all enquiries in the DigiDelivery Enquiries Google Sheet.';
    MailApp.sendEmail(NOTIFY_EMAIL, subject, body);

    return response_(true);
  } catch (err) {
    console.error(err);
    return response_(false);
  }
}

function getSheet_() {
  const props = PropertiesService.getScriptProperties();
  let id = props.getProperty(PROPERTY_KEY);
  let spreadsheet;
  if (id) {
    spreadsheet = SpreadsheetApp.openById(id);
  } else {
    spreadsheet = SpreadsheetApp.create('DigiDelivery Customer Enquiries');
    props.setProperty(PROPERTY_KEY, spreadsheet.getId());
  }
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(['Submitted At', 'Customer Name', 'Phone', 'Pickup Address', 'Delivery Address', 'Parcel Details']);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function clean_(value, maxLength) {
  return String(value || '').trim().replace(/[<>]/g, '').slice(0, maxLength);
}

function response_(success) {
  const html = '<!doctype html><html><body><script>' +
    'parent.postMessage({type:"digidelivery-enquiry",success:' + (success ? 'true' : 'false') + '},"*");' +
    '</script></body></html>';
  return HtmlService.createHtmlOutput(html);
}

// Run once from the Apps Script editor while signed in as hello.digidelivery@gmail.com.
// This creates the spreadsheet and requests the required Google permissions.
function setupDigiDelivery() {
  const sheet = getSheet_();
  Logger.log(sheet.getParent().getUrl());
}
