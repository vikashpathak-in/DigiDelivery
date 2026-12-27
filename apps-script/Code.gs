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
    const distanceKm = clean_(data.distanceKm, 20);
    const estimatedMinutes = clean_(data.estimatedMinutes, 20);
    const deliveryCharge = clean_(data.deliveryCharge, 30);

    if (!customerName || !customerPhone || !pickupAddress || !deliveryAddress || !parcelDetails || !distanceKm || !deliveryCharge) {
      throw new Error('Please complete all required fields and calculate the route.');
    }

    const sheet = getSheet_();
    sheet.appendRow([new Date(), customerName, customerPhone, pickupAddress, deliveryAddress, parcelDetails, distanceKm, estimatedMinutes, deliveryCharge]);

    const subject = 'New DigiDelivery enquiry from ' + customerName;
    const body = 'A new delivery enquiry was submitted.\\n\\n' +
      'Name: ' + customerName + '\\n' +
      'Phone: ' + customerPhone + '\\n' +
      'Pickup address: ' + pickupAddress + '\\n' +
      'Delivery address: ' + deliveryAddress + '\\n' +
      'Parcel details: ' + parcelDetails + '\\n' +
      'Road distance: ' + distanceKm + ' km\\n' +
      'Estimated driving time: ' + estimatedMinutes + ' minutes\\n' +
      'Delivery charge: ' + deliveryCharge + '\\n\\n' +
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
  const headers = ['Submitted At', 'Customer Name', 'Phone', 'Pickup Address', 'Delivery Address', 'Parcel Details', 'Distance (km)', 'Estimated Driving Time (minutes)', 'Delivery Charge'];
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  } else if (sheet.getLastColumn() < headers.length) {
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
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
function setupDigiDelivery() {
  const sheet = getSheet_();
  Logger.log(sheet.getParent().getUrl());
}
