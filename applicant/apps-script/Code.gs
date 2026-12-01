// Paste into Extensions → Apps Script of the responses Google Sheet. Setup steps are in the README.
// Script property SECRET must match APPS_SCRIPT_SECRET in Vercel.

const SHEET = "Applications";
const KEYS = ["name", "email", "roll", "year", "branch", "phone", "domain1", "spec1", "domain2", "spec2", "why", "github", "portfolio", "linkedin", "resume"];
const HEADERS = ["Submitted at", "Name", "Email", "Roll", "Year", "Branch", "Phone", "First domain", "First specialisation", "Second domain", "Second specialisation", "Why", "GitHub", "Portfolio", "LinkedIn", "Resume"];

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return json({ ok: false, error: "bad_request" });
  }
  if (!body.secret || body.secret !== PropertiesService.getScriptProperties().getProperty("SECRET")) {
    return json({ ok: false, error: "unauthorized" });
  }

  // Lock so two submissions with the same email can't both pass the duplicate check.
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const book = SpreadsheetApp.getActive();
    const sheet = book.getSheetByName(SHEET) || book.insertSheet(SHEET);
    if (sheet.getLastRow() === 0) sheet.appendRow(HEADERS);

    const email = String(body.email || "").toLowerCase();
    const existing = sheet.getRange("C:C").createTextFinder(email).matchEntireCell(true).findNext();
    if (existing) return json({ ok: false, error: "duplicate" });

    sheet.appendRow([new Date()].concat(KEYS.map((k) => cell(body[k]))));
    return json({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

// Stop applicant text like "=IMPORTXML(...)" from running as a formula in the sheet.
function cell(value) {
  const s = value == null ? "" : String(value);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
