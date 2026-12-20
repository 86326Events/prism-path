const NOTIFY_EMAIL = "bastinad@gmail.com";

const SHEETS = {reading: "Readings", question: "Questions", followup: "Follow-ups"};
const COLS = {
  reading:  ["Received", "Email", "Name", "Pronouns", "Sign", "Source", "Answers", "Reading"],
  question: ["Received", "Email", "Name", "Question", "Answer"],
  followup: ["Received", "Email", "Name", "What they want to talk about", "Phone", "Best times", "Sign"]
};
const FIELDS = {
  reading:  ["email", "name", "pronouns", "sign", "source", "input", "output"],
  question: ["email", "name", "input", "output"],
  followup: ["email", "name", "topic", "phone", "times", "sign"]
};

function clean(v) {
  v = String(v == null ? "" : v).slice(0, 45000);
  return "=+-@".indexOf(v.charAt(0)) >= 0 ? "'" + v : v;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const info = JSON.parse(e["postData"]["contents"]);
    const kind = SHEETS[info["kind"]] ? info["kind"] : "question";
    const book = SpreadsheetApp.getActiveSpreadsheet();
    let sheet = book.getSheetByName(SHEETS[kind]);
    if (!sheet) {
      sheet = book.insertSheet(SHEETS[kind]);
      sheet.appendRow(COLS[kind]);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, COLS[kind].length).setFontWeight("bold");
    }
    const row = [new Date()];
    FIELDS[kind].forEach(function (f) { row.push(clean(info[f])); });
    sheet.appendRow(row);
    if (kind === "followup" && NOTIFY_EMAIL) {
      MailApp.sendEmail(NOTIFY_EMAIL, "Prism Path follow-up request from " + clean(info["email"]),
        "Name: " + clean(info["name"]) + "\nEmail: " + clean(info["email"]) +
        "\nPhone: " + clean(info["phone"]) + "\nBest times: " + clean(info["times"]) +
        "\n\nWhat they want to talk about:\n" + clean(info["topic"]));
    }
    return ContentService.createTextOutput('{"ok":true}');
  } catch (err) {
    return ContentService.createTextOutput('{"ok":false}');
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return ContentService.createTextOutput("Prism Path log is running.");
}
