// ZipNow mail relay. Paste into a new project at https://script.google.com, signed in to the Gmail that should receive the messages.
// Put your own long secret below, then: Deploy > New deployment > Web app > Execute as: Me, Who has access: Anyone.
const SECRET = 'PASTE_YOUR_SECRET_TEXT_HERE';
const TO = 'madhavan.ai.research@gmail.com';

function doPost(e) {
  let ok = false;
  try {
    const d = JSON.parse(e.postData.contents);
    if (d.secret === SECRET) {
      // The receiver is fixed above, so this can never be used to mail other people.
      MailApp.sendEmail({ to: TO, replyTo: d.replyTo, name: 'ZipNow website', subject: String(d.subject).slice(0, 150), body: String(d.body).slice(0, 5000) });
      ok = true;
    }
  } catch (err) { ok = false; }
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
