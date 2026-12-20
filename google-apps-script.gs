/**
 * Prism Path log: saves readings, questions and follow-up requests to this Google Sheet.
 * Setup: Extensions → Apps Script → paste this → Deploy → New deployment → Web app
 *        Execute as: Me · Who has access: Anyone → Deploy → copy the /exec address.
 */
const NOTIFY_EMAIL = "bastinad@gmail.com"; // emailed for each follow-up request; set to "" to turn off

const SHEETS = {reading: "Readings", question: "Questions", followup: "Follow-ups"};
const COLS = {
  reading:  ["Received", "Email", "Name", "Pronouns", "Sign", "Source", "Answers", "Reading"],
  question: ["Received", "Email", "Name", "Question", "Answer"],
  followup: ["Received", "Email", "Name", "What they want to talk about", "Phone", "Best times", "Sign"]
};

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const d = JSON.parse(e.postData.contents);
    const kind = SHEETS[d.kind] ? d.kind : "question";
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    let sh = ss.getSheetByName(SHEETS[kind]);
    if (!sh) {
      sh = ss.insertSheet(SHEETS[kind]);
      sh.appendRow(COLS[kind]);
      sh.setFrozenRows(1);
      sh.getRange(1, 1, 1, COLS[kind].length).setFontWeight("bold");
    }
    // keep cells under Google's size limit and stop text being read as a formula
    const clean = v => { v = String(v ?? "").slice(0, 45000); return /^[=+\-@]/.test(v) ? "'" + v : v; };
    const rows = {
      reading:  [d.email, d.name, d.pronouns, d.sign, d.source, d.input, d.output],
      question: [d.email, d.name, d.input, d.output],
      followup: [d.email, d.name, d.topic, d.phone, d.times, d.sign]
    };
    sh.appendRow([new Date(d.at || Date.now()), ...rows[kind].map(clean)]);

    if (kind === "followup" && NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, "Prism Path follow-up request from " + clean(d.email),
        "Name: " + clean(d.name) + "\nEmail: " + clean(d.email) + "\nPhone: " + clean(d.phone) +
        "\nBest times: " + clean(d.times) + "\n\nWhat they want to talk about:\n" + clean(d.topic));
    }
    return ContentService.createTextOutput(JSON.stringify({ok: true})).setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({ok: false, error: String(err)})).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput("Prism Path log is running.");
}
