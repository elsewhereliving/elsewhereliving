/**
 * Investor shortlist leads (/invest/) → Google Sheet.
 *
 * Paste this into the Apps Script editor of the investor-leads Sheet
 * (Extensions → Apps Script), deploy it as a web app, and set the /exec URL
 * as INVEST_LEAD_SHEET_URL in Cloudflare Pages. Full steps: DEPLOY.md,
 * "Part 5 — Investor shortlist leads".
 *
 * It saves the lead, then emails the shortlist to the visitor from the Google
 * account that deployed it. Replies go to REPLY_TO.
 *
 * Called only by the Cloudflare function web/functions/api/invest-lead.ts,
 * which has already validated the fields.
 */
var REPLY_TO = "contact@elsewhere.living";
var WHATSAPP = "+66 92 999 3852";
var MAX_EMAILS_PER_HOUR = 3; // per address, so the form can't flood anyone

var HEADERS = [
  "Received", "Name", "Email", "WhatsApp", "Country of residence", "Budget (USD)",
  "Purpose", "Strategy", "Bedrooms", "Ownership", "Completion", "Shortlist shown",
  "Source (UTM)", "IP country", "Page", "Shortlist emailed",
];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var d = JSON.parse(e.postData.contents);
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(HEADERS);
      sheet.setFrozenRows(1);
    } else if (!sheet.getRange(1, HEADERS.length).getValue()) {
      sheet.getRange(1, HEADERS.length).setValue(HEADERS[HEADERS.length - 1]);
    }
    sheet.appendRow([
      d.received ? new Date(d.received) : new Date(),
      text(d.name), text(d.email), text(d.whatsapp), text(d.country), Number(d.budget) || "",
      text(d.purpose), text(d.strategy), text(d.bedrooms), text(d.ownership), text(d.completion),
      text(d.shortlist), text(d.source), text(d.ip_country), text(d.page),
    ]);
    // The lead is safe by now: a failed email is noted in the row, not returned
    // as an error.
    var status = emailShortlist(d);
    sheet.getRange(sheet.getLastRow(), HEADERS.length).setValue(status);
    return reply({ ok: true, emailed: status === "Yes" });
  } catch (err) {
    return reply({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function emailShortlist(d) {
  try {
    var items = d.items || [];
    if (!items.length) return "No: no projects";
    var cache = CacheService.getScriptCache();
    var key = "sent:" + String(d.email).toLowerCase();
    var count = Number(cache.get(key)) || 0;
    if (count >= MAX_EMAILS_PER_HOUR) return "No: hourly limit";
    if (MailApp.getRemainingDailyQuota() < 1) return "No: daily limit";

    // First name only, letters only, so no links can ride along in it.
    var first = (String(d.name || "").match(/^[A-Za-z\u00C0-\u024F\u0400-\u04FF\u0E00-\u0E7F'\-]{1,30}(?=\s|$)/) || [""])[0];
    var hello = first ? "Hi " + first + "," : "Hello,";
    var intro = "Here is the shortlist you put together on Elsewhere Living" +
      (Number(d.budget) ? ", for a budget of about US$" + Number(d.budget).toLocaleString("en-US") : "") + ".";
    var outro = "Reply to this email for payment plans, floor plans or current availability, or message us on WhatsApp: " + WHATSAPP + ".";
    var small = "Prices are each project's lowest current unit, converted to US$ at the day's rate. Returns are the developers' own figures unless marked as our estimate, and are not guaranteed unless stated.";

    var plain = [hello, "", intro, ""];
    var html = "";
    items.forEach(function (u, i) {
      var facts = [u.place, u.beds, u.tenure, u.completion ? "Completion " + u.completion : "", u.roi].filter(String);
      plain.push((i + 1) + ". " + u.title, "   From " + u.price, "   " + facts.join(" | "), "   " + u.url, "");
      html += '<tr><td style="padding:18px 0;border-top:1px solid #ddd">' +
        '<a href="' + esc(u.url) + '" style="font:400 19px Georgia,serif;color:#0f1628">' + esc(u.title) + "</a>" +
        '<div style="margin-top:6px;font-size:15px;color:#0f1628"><b>From ' + esc(u.price) + "</b></div>" +
        '<div style="margin-top:4px;font-size:14px;line-height:1.6;color:#555">' + facts.map(esc).join("<br>") + "</div></td></tr>";
    });
    plain.push(outro, "", "Elsewhere Living", "https://elsewhere.living", "", small);

    MailApp.sendEmail({
      to: d.email,
      subject: "Your Elsewhere Living shortlist",
      name: "Elsewhere Living",
      replyTo: REPLY_TO,
      body: plain.join("\n"),
      htmlBody: '<div style="max-width:560px;margin:0 auto;font:400 15px/1.6 Helvetica,Arial,sans-serif;color:#222">' +
        "<p>" + esc(hello) + "</p><p>" + esc(intro) + '</p><table width="100%" cellpadding="0" cellspacing="0">' + html + "</table>" +
        '<p style="border-top:1px solid #ddd;padding-top:18px">' + esc(outro) + "</p>" +
        '<p>Elsewhere Living<br><a href="https://elsewhere.living" style="color:#0f1628">elsewhere.living</a></p>' +
        '<p style="font-size:12px;color:#777">' + esc(small) + "</p></div>",
    });
    cache.put(key, String(count + 1), 3600);
    return "Yes";
  } catch (err) {
    return "No: " + String(err).slice(0, 200);
  }
}

// Run this once from the editor: it asks for permission to send email and sends
// you a sample, so you can see what clients get.
function sendTestEmail() {
  var status = emailShortlist({
    name: "Test", email: Session.getEffectiveUser().getEmail(), budget: 250000,
    items: [{ title: "Sample project", price: "$100,000", place: "Koh Samui, Thailand", beds: "1 bedroom", tenure: "Freehold", completion: "2028", roi: "", url: "https://elsewhere.living/invest/" }],
  });
  Logger.log("Emailed: " + status);
  if (status !== "Yes") throw new Error(status);
}

function esc(v) {
  return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

// Store everything as plain text: keeps "+66…" phone numbers intact and stops
// a value starting with = + - @ from being run as a formula.
function text(v) {
  v = v == null ? "" : String(v);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
