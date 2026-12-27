const NOTIFY_EMAIL = 'hello.digidelivery@gmail.com';
const SPREADSHEET_ID = '1f8dGgJIGPi8AP0CYyQbiz8b6xM8bf4x89szVAEorTUM';
const SHEET_NAME = 'DigiDelivery Enquiries';
const TASTE_HUB_ORDERS_SHEET = 'TasteHub Orders';

function doPost(e) {
  try {
    const data = e && e.parameter ? e.parameter : {};
    if (clean_(data.orderType, 40) === 'TasteHub') return saveTasteHubOrder_(data);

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
    const body = 'A new delivery enquiry was submitted.\n\n' +
      'Name: ' + customerName + '\nPhone: ' + customerPhone + '\nPickup address: ' + pickupAddress +
      '\nDelivery address: ' + deliveryAddress + '\nParcel details: ' + parcelDetails +
      '\nRoad distance: ' + distanceKm + ' km\nEstimated driving time: ' + estimatedMinutes +
      ' minutes\nDelivery charge: ' + deliveryCharge + '\n\nView the DigiDelivery Enquiries tab in your Google Sheet.';
    MailApp.sendEmail(NOTIFY_EMAIL, subject, body);
    return response_('digidelivery-enquiry', true);
  } catch (err) {
    console.error(err);
    return response_(clean_(e && e.parameter && e.parameter.orderType, 40) === 'TasteHub' ? 'tastehub-order' : 'digidelivery-enquiry', false);
  }
}

function saveTasteHubOrder_(data) {
  const name = clean_(data.customerName, 100);
  const phone = clean_(data.customerPhone, 20);
  const deliveryOption = clean_(data.deliveryOption, 60);
  const address = clean_(data.deliveryAddress, 1000);
  const items = clean_(data.orderItems, 5000);
  const total = clean_(data.orderTotal, 30);
  const itemCount = clean_(data.itemCount, 20);
  const instructions = clean_(data.instructions, 1000);
  if (!name || !phone || !deliveryOption || !items || !total || !itemCount) throw new Error('Missing required TasteHub order details.');
  if (deliveryOption === 'DigiDelivery' && !address) throw new Error('Delivery address is required for DigiDelivery.');
  const sheet = getTasteHubOrdersSheet_();
  sheet.appendRow([new Date(), 'TasteHub', name, phone, deliveryOption, address, items, itemCount, total, instructions, 'New']);
  const subject = 'New TasteHub order: ' + name + ' - ₹' + total;
  const body = 'A new order was submitted from the TasteHub website.\n\n' +
    'Customer: ' + name + '\nPhone: ' + phone + '\nDelivery option: ' + deliveryOption +
    '\nDelivery address / flat: ' + (address || 'Not provided / society pickup') +
    '\n\nItems:\n' + items + '\n\nItem count: ' + itemCount + '\nFood order total: ₹' + total +
    '\nInstructions: ' + (instructions || 'None') +
    '\n\nThis order is recorded in the TasteHub Orders tab. Confirm acceptance and any delivery fee directly with the customer.';
  MailApp.sendEmail(NOTIFY_EMAIL, subject, body);
  return response_('tastehub-order', true);
}

function getSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = spreadsheet.insertSheet(SHEET_NAME);
  const headers = ['Submitted At', 'Customer Name', 'Phone', 'Pickup Address', 'Delivery Address', 'Parcel Details', 'Distance (km)', 'Estimated Driving Time (minutes)', 'Delivery Charge'];
  if (sheet.getLastRow() === 0) { sheet.appendRow(headers); sheet.setFrozenRows(1); }
  else if (sheet.getLastColumn() < headers.length) { sheet.getRange(1, 1, 1, headers.length).setValues([headers]); sheet.setFrozenRows(1); }
  return sheet;
}

function getTasteHubOrdersSheet_() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = spreadsheet.getSheetByName(TASTE_HUB_ORDERS_SHEET);
  if (!sheet) sheet = spreadsheet.insertSheet(TASTE_HUB_ORDERS_SHEET);
  const headers = ['Submitted At', 'Merchant', 'Customer Name', 'Phone', 'Delivery Option', 'Delivery Address / Flat', 'Order Items', 'Item Count', 'Food Order Total (INR)', 'Special Instructions', 'Order Status'];
  if (sheet.getLastRow() === 0) { sheet.appendRow(headers); sheet.setFrozenRows(1); }
  return sheet;
}

function clean_(value, maxLength) {
  return String(value || '').trim().replace(/[<>]/g, '').slice(0, maxLength);
}

function response_(type, success) {
  const html = '<!doctype html><html><body><script>' +
    'parent.postMessage({type:' + JSON.stringify(type) + ',success:' + (success ? 'true' : 'false') + '},"*");' +
    '</script></body></html>';
  return HtmlService.createHtmlOutput(html);
}

function setupDigiDelivery() {
  const spreadsheet = SpreadsheetApp.openById(SPREADSHEET_ID);
  getSheet_();
  getTasteHubOrdersSheet_();
  Logger.log(spreadsheet.getUrl());
}
