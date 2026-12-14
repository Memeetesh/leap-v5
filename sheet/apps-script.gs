// Bound to the LEAP Registrations sheet. Deployed as a web app; the site POSTs JSON here.
const FIELDS = ['name', 'email', 'phone', 'roll', 'year', 'branch', 'lang', 'level', 'handle', 'hackerrank'];
const HEADERS = ['Timestamp', 'ID', 'Name', 'Email', 'Phone', 'Roll', 'Year', 'Branch', 'Language', 'Level', 'Handle', 'HackerRank'];

function doPost(e) {
  const token = PropertiesService.getScriptProperties().getProperty('SHEET_MIRROR_TOKEN');
  if (!token) return json({ ok: false, error: 'mirror disabled' });
  let d;
  try {
    d = JSON.parse(e.postData.contents);
  } catch {
    return json({ ok: false, error: 'invalid input' });
  }
  if (!d || d.token !== token) return json({ ok: false, error: 'unauthorized' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000); // serialize writes so IDs never collide
  try {
    if (d.website) return json({ ok: true, id: 0 }); // honeypot: bots fill hidden field
    const email = String(d.email || '').trim().toLowerCase();
    const hr = String(d.hackerrank || '').trim();
    if (!d.name || !/^\S+@\S+\.\S+$/.test(email) || !/^[6-9]\d{9}$/.test(d.phone) || (hr && !/^[A-Za-z0-9_.-]{2,50}$/.test(hr))) {
      return json({ ok: false, error: 'invalid input' });
    }

    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
      sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#BFE5DB');
    }

    // HackerRank column was added after launch: make sure its header exists
    const hrCol = HEADERS.length;
    if (sheet.getRange(1, hrCol).getValue() !== 'HackerRank') {
      sheet.getRange(1, hrCol).setValue('HackerRank').setFontWeight('bold').setBackground('#BFE5DB');
    }

    // same email twice → return the existing pass; fill in a missing HackerRank username
    const rows = sheet.getDataRange().getValues();
    for (let i = 1; i < rows.length; i++) {
      if (rows[i][3] === email) {
        if (hr && !rows[i][hrCol - 1]) sheet.getRange(i + 1, hrCol).setValue("'" + hr);
        return json({ ok: true, id: rows[i][1], duplicate: true });
      }
    }

    // the site's database assigns pass numbers now; row count is the fallback for direct posts
    const id = Number(d.id) > 0 ? Number(d.id) : rows.length;
    // leading ' stops Sheets from treating values as formulas / numbers
    const vals = FIELDS.map(k => "'" + String(d[k] || '').trim().slice(0, 200));
    vals[1] = "'" + email;
    sheet.appendRow([new Date(), id, ...vals]);
    return json({ ok: true, id });
  } catch {
    return json({ ok: false, error: 'registration mirror unavailable' });
  } finally {
    lock.releaseLock();
  }
}

function json(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}

// Visiting the web app URL in a browser shows this, handy to check it's live.
function doGet() {
  return json({ ok: true, service: 'LEAP registrations' });
}
