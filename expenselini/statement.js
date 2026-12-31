// Reads a bank statement and sorts its transactions into categories.
// Everything here runs in the browser; nothing is sent anywhere.

const CATEGORIES = ["Food & Dining", "Groceries", "Travel", "Online Shopping", "Store Shopping", "Subscriptions", "Entertainment", "Medical", "House Recurring", "Investment", "Income", "Transfers", "Fees & Charges", "Miscellaneous"];

/* ---- Category rules: the first match wins. Leave out the sub-category to use the shop's name. ---- */

const RULES = [
  [/instamart/, "Groceries", "Instamart"],
  [/blinkit|grofers/, "Groceries", "Blinkit"],
  [/zepto(?!l)/, "Groceries", "Zepto"],
  [/big ?basket|bbnow|bbdaily/, "Groceries", "BigBasket"],
  [/jio ?mart/, "Groceries", "JioMart"],
  [/d-?mart\b|avenue supermart/, "Groceries", "DMart"],
  [/amazon ?fresh/, "Groceries", "Amazon Fresh"],
  [/\bcountry ?delight/, "Groceries", "Country Delight"],
  [/licious/, "Groceries", "Licious"],
  [/reliance (fresh|smart)|nature'?s basket|ratnadeep|nilgiris|more (retail|super)|super ?market|hyper ?market|\bkirana|provision|grocer|vegetable|\bfruits?\b|\bmilk\b|\bdairy\b/, "Groceries"],

  [/swiggy/, "Food & Dining", "Swiggy"],
  [/zomato/, "Food & Dining", "Zomato"],
  [/domino'?s|jubilant food/, "Food & Dining", "Domino's"],
  [/mc ?donald/, "Food & Dining", "McDonald's"],
  [/starbucks/, "Food & Dining", "Starbucks"],
  [/\bkfc\b/, "Food & Dining", "KFC"],
  [/restaurant|\bidl[iy]\b|\bdosa|\btiffin|\bmess\b|\bcaf[eé]|coffee|bakery|bakers|biryani|pizza|burger|\bdhaba|\bsweets\b|\btea\b|\bchai|\bjuice|ice ?cream|eatery|bhavan\b|\bfoods?\b/, "Food & Dining"],

  [/\buber/, "Travel", "Cab"],
  [/\bola ?(cabs?|money|electric)?\b|olacabs|\brapido|namma ?yatri|blusmart|\btaxi|\bcabs?\b/, "Travel", "Cab"],
  [/irctc|indian railway|\bmetro\b(?! cash)|\bdmrc|\bbmrcl|\bcmrl/, "Travel", "Train"],
  [/indigo|interglobe|air ?india|akasa|spicejet|vistara|\bairlines?\b|\bairways\b/, "Travel", "Flight"],
  [/red ?bus|abhibus|ksrtc|tnstc|msrtc|\bbmtc/, "Travel", "Bus"],
  [/petrol|\bfuel|\bhpcl|\bbpcl|\biocl|indian ?oil|bharat petro|hindustan petro|filling station|\bshell india/, "Travel", "Fuel"],
  [/fastag|\btoll\b|\bparking/, "Travel", "Toll & Parking"],
  [/make ?my ?trip|goibibo|clear ?trip|ixigo|yatra|\boyo\b|airbnb|booking\.com|agoda/, "Travel"],

  [/netflix/, "Subscriptions", "Netflix"],
  [/spotify/, "Subscriptions", "Spotify"],
  [/youtube/, "Subscriptions", "YouTube"],
  [/hotstar/, "Subscriptions", "Hotstar"],
  [/prime video|amazon ?prime/, "Subscriptions", "Amazon Prime"],
  [/sony ?liv|zee5|audible/, "Subscriptions"],
  [/apple\.com|apple (services|media)|itunes|icloud/, "Subscriptions", "Apple"],
  [/google ?(play|one|cloud|workspace|storage)|openai|chatgpt|anthropic|claude|github|\bnotion\b|figma|adobe|microsoft|canva\b|dropbox|linkedin|godaddy|namecheap|hostinger/, "Subscriptions", "Software"],

  [/book ?my ?show|bigtree ent/, "Entertainment", "BookMyShow"],
  [/\bpvr\b|\binox\b|cinepolis|cinema|\bmovies?\b|steam ?(games|power)|playstation/, "Entertainment"],

  [/1 ?mg\b|pharm ?easy|netmeds|pharmac|medplus|\bmedicals?\b|\bchemists?\b|wellness forever/, "Medical", "Pharmacy"],
  [/apollo|hospital|\bclinic|\bdoctor|practo|diagnostic|\bdental|\blabs?\b|pathlab/, "Medical", "Doctor Consultation"],

  [/zerodha/, "Investment", "Zerodha"],
  [/groww|nextbillion/, "Investment", "Groww"],
  [/upstox|indmoney|kuvera|smallcase|angel (one|broking)|\bcoin\b|\bnse\b|\bbse\b|iccl/, "Investment"],
  [/mutual ?fund|\bmf\b|\bsip\b|bse ?star|indian clearing/, "Investment", "Mutual Fund"],
  [/\bppf\b|\bnps\b|fixed deposit|\bfd\b|recurring deposit/, "Investment", "Savings Scheme"],

  [/\brent\b|nobroker/, "House Recurring", "Rent"],
  [/electric|\bbescom|tneb|tangedco|tnpdcl|msedcl|\bbses\b|tata power|adani elec|power dist/, "House Recurring", "Electricity"],
  [/water (board|bill|tax)|\bbwssb|metrowater/, "House Recurring", "Water"],
  [/\bgas\b|indane|\bhp ?gas/, "House Recurring", "Gas"],
  [/airtel|\bjio\b|reliance jio|vodafone|\bbsnl|act fibernet|atria conv|hathway|broadband|\brecharge/, "House Recurring", "Phone & Internet"],
  [/insurance|\blic\b|policybazaar|\backo\b/, "House Recurring", "Insurance"],
  [/\bmaintenance\b|mygate|urban ?company|urbanclap/, "House Recurring"],

  [/amazon|\bamzn/, "Online Shopping", "Amazon"],
  [/flipkart/, "Online Shopping", "Flipkart"],
  [/myntra/, "Online Shopping", "Myntra"],
  [/meesho|ajio|nykaa|tata ?cliq|snapdeal|first ?cry|pepperfry|lenskart|bluestone|\betsy\b|\bebay\b/, "Online Shopping"],
  [/\bh ?& ?m\b|\bzara\b|westside|\btrends\b|pantaloons|max fashion|lifestyle|\bzudio|uniqlo|levi'?s|garment|textile|silks\b|apparel|clothing/, "Store Shopping", "Clothes"],
  [/crossword|\bbook ?(store|shop|house|s)\b/, "Store Shopping", "Book"],
  [/croma|reliance digital|vijay sales|decathlon|\bikea|\bmall\b|\bstores?\b|\bmart\b/, "Store Shopping"],

  [/\bcred\b|credit card (pay|bill)|cc ?(bill)? ?pay|card ?payment|payment (received|thank)|bbps payment|\bautopay received/, "Transfers", "Credit Card Payment"],
  [/\batm\b|\batw\b|\bnwd\b|cash (wdl|withdrawal)/, "Miscellaneous", "Cash Withdrawal"],
  [/\bchrgs?\b|\bcharges?\b|\bfees?\b|\bgst\b|\bigst\b|\bcgst\b|\bsgst\b|penalty|surcharge|finance chg|markup/, "Fees & Charges"]
];

// Only for money coming in
const INCOME = [
  [/salary|\bsal\b|payroll/, "Income", "Salary"],
  [/dividend|\bdiv\b/, "Income", "Dividend"],
  [/\bint(erest)?\b.*(paid|credit|pd|cr)|credit interest|savings interest|int\.? ?pd/, "Income", "Bank Interest"]
];

const TRANSFER = /\b(upi|neft|imps|rtgs|tpt|transfer|trf|ift|nach|ach)\b/i;
const CREDIT_WORDS = /refund|reversal|reversed|cash ?back|reward|payment received|payment.*thank you|waiver|rebate|salary|dividend|\bcredit(ed)?\b(?! card)|\bcr\b/i;

const titleCase = s => s.toLowerCase().replace(/(^|[\s&-])\S/g, c => c.toUpperCase());

// The shop or person in a description, without references, UPI handles and bank codes
function payee(description) {
  const noise = /^(d|c|p2m|p2p|p2a|payment|pay|paid|payment from.*|sent using.*|na|null|inb|mob|vps|collect|web|sbin|hdfc|icic|icici|utib|yesb|kkbk|idfb|idib|ioba|barb|punb|cnrb|ubin|fdrl|indb|rati|airp|pytm|axis)$/i;
  const prefix = /^((upi|neft|imps|rtgs|pos|ecom|ach|nach|dr|cr|to|by|from|transfer|wdl|dep|tfr|debit card|purchase|refund)(\s+|$))+/i;
  const parts = description.split(TRANSFER.test(description) ? /[\/\-:|*]+/ : /[\/:|*]+| - /);
  const clean = p => p.replace(/\S*\d\S*/g, " ").replace(/[^\p{L}&'. ]/gu, " ").replace(/\s+/g, " ").trim().replace(prefix, "");
  const names = parts.filter(p => !p.includes("@")).map(clean);
  const name = names.find(p => p.length > 2 && !noise.test(p) && !/\bbank\b/i.test(p));
  if (name) return name.split(" ").slice(0, 4).join(" ");
  const handle = description.match(/([\w.]+)@/);
  return handle ? handle[1].replace(/[\d.]+/g, " ").trim() || handle[1] : names.find(p => p.length > 1 && !noise.test(p)) || "";
}

const payeeKey = description => payee(description).toLowerCase() || description.trim().toLowerCase();

function categorize(description, amount, saved = {}) {
  const key = payeeKey(description);
  if (Object.hasOwn(saved, key)) return saved[key];

  const text = description.toLowerCase();
  const transfer = description.match(TRANSFER);

  for (const [pattern, category, sub] of amount < 0 ? [...INCOME, ...RULES] : RULES) {
    if (pattern.test(text)) return [category, sub || titleCase(payee(description))];
  }
  // P2M is a UPI payment to a shop, so it isn't a transfer between people
  if (transfer && !/\bp2m\b/.test(text)) {
    const how = transfer[1].toUpperCase();
    return ["Transfers", ["UPI", "NEFT", "IMPS", "RTGS"].includes(how) ? how : ""];
  }
  return ["Miscellaneous", ""];
}

/* ---- Reading the table ---- */

function splitTable(text, delimiter) {
  const rows = [];
  let row = [], cell = "", quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (quoted) {
      if (c !== '"') cell += c;
      else if (text[i + 1] === '"') { cell += '"'; i++; }
      else quoted = false;
    } else if (c === '"' && !cell.trim()) { quoted = true; cell = ""; }
    else if (c === delimiter) { row.push(cell); cell = ""; }
    else if (c === "\n") { row.push(cell); rows.push(row); row = []; cell = ""; }
    else if (c !== "\r") cell += c;
  }
  row.push(cell);
  rows.push(row);
  return rows.map(r => r.map(v => v.replace(/\s+/g, " ").trim()));
}

function columnRole(header) {
  const h = header.toLowerCase().replace(/[^a-z\/ ]+/g, " ").replace(/\s+/g, " ").trim();
  if (!h || /balance|\bbal\b|\bref\b|reference|cheque|\bchq|limit|number|\bno$|points?\b|intl|foreign/.test(h)) return null;
  if (/^(type|(transaction|txn|tran) type|(dr|debit) ?\/? ?(cr|credit)|(cr|credit) ?\/? ?(dr|debit)|.*sign)$/.test(h)) return "type";
  if (/\bdate\b|\bdt\b/.test(h)) return "date";
  if (/debit|withdrawal|\bdr\b|paid out|money out/.test(h)) return "debit";
  if (/credit|deposit|\bcr\b|paid in|money in/.test(h)) return "credit";
  if (/amount|\bamt\b/.test(h)) return "amount";
  if (/narration|description|particulars|details|remarks|merchant|payee/.test(h)) return "description";
  return null;
}

function findHeader(rows) {
  for (let i = 0; i < rows.length; i++) {
    const columns = {};
    rows[i].forEach((cell, j) => {
      const role = cell.length < 40 && columnRole(cell);
      if (!role) return;
      // Prefer the transaction date when there is also a value or posting date
      if (!(role in columns) || (role === "date" && /value|post/i.test(rows[i][columns.date]))) columns[role] = j;
    });
    if ("date" in columns && "description" in columns && ("amount" in columns || "debit" in columns || "credit" in columns)) {
      return { index: i, columns, width: rows[i].length };
    }
  }
  return null;
}

const MONTH_NAMES = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];

function isoDate(y, m, d) {
  y = +y; m = +m; d = +d;
  if (y < 100) y += 2000;
  const date = new Date(Date.UTC(y, m - 1, d));
  if (y < 1990 || y > 2100 || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return null;
  return date.toISOString().slice(0, 10);
}

function parseDate(value, monthFirst) {
  const v = value.trim().toLowerCase();
  let m;
  if ((m = v.match(/^(\d{4})[-\/.](\d{1,2})[-\/.](\d{1,2})(?!\d)/))) return isoDate(m[1], m[2], m[3]);
  if ((m = v.match(/^(\d{1,2})[-\/. ](\d{1,2})[-\/. ](\d{4}|\d{2})(?!\d)/))) return monthFirst ? isoDate(m[3], m[1], m[2]) : isoDate(m[3], m[2], m[1]);
  if ((m = v.match(/^(\d{1,2})[-\/. ]*([a-z]{3})[a-z]*[-\/., ']*(\d{4}|\d{2})(?!\d)/))) return isoDate(m[3], MONTH_NAMES.indexOf(m[2]) + 1, m[1]);
  if ((m = v.match(/^([a-z]{3})[a-z]*[-. ]*(\d{1,2})[-, ]+(\d{4})(?!\d)/))) return isoDate(m[3], MONTH_NAMES.indexOf(m[1]) + 1, m[2]);
  return null;
}

// { value, mark }: value keeps any minus sign, mark is "cr" or "dr" when the cell says so
function parseAmount(cell = "") {
  cell = cell.replace(/\b(rs\.?|inr)(?=[\s\d.-]|$)/gi, "");
  const digits = cell.match(/\d[\d,]*(?:\.\d+)?|\.\d+/);
  if (!digits) return { value: 0, mark: null };
  const negative = /^\s*\(.*\)\s*$|-\s*[^\d\s]*\s*[\d.]|\d\s*-\s*$/.test(cell);
  const mark = cell.match(/(?:^|[^a-z])(cr|dr)(?![a-z])/i);
  const value = parseFloat(digits[0].replace(/,/g, ""));
  return { value: negative ? -value : value, mark: mark ? mark[1].toLowerCase() : null };
}

// Returns every transaction in the statement. Money out is positive and money in is negative.
function readStatement(text) {
  let rows, header;
  for (const delimiter of [",", "\t", ";", "|"]) {
    rows = splitTable(text, delimiter);
    if ((header = findHeader(rows))) break;
  }
  if (!header) throw new Error("Couldn't find the transactions. Include the row with the column names, such as Date, Description and Amount.");

  const { index, columns, width } = header;
  const lines = rows.slice(index + 1);
  const at = (row, role) => role in columns ? row[columns[role]] || "" : "";
  // Day first, unless a date only makes sense month first
  const monthFirst = lines.some(r => { const m = at(r, "date").match(/^(\d{1,2})[-\/.](\d{1,2})[-\/.]\d{2,4}/); return m && +m[2] > 12 && +m[1] <= 12; });

  const list = [];
  let skipped = 0;
  for (const row of lines) {
    const date = parseDate(at(row, "date"), monthFirst);
    const debit = parseAmount(at(row, "debit")), credit = parseAmount(at(row, "credit")), single = parseAmount(at(row, "amount"));
    const hasAmount = debit.value || credit.value || single.value;
    const description = at(row, "description");
    if (!date && !hasAmount) continue;
    if (/^(opening|closing) balance|^balance (b\/f|c\/f|brought|carried)/i.test(description)) continue;
    if (!date && /total|balance|summary/i.test(row.join(" "))) continue;
    // Extra cells mean an unquoted comma has pushed the columns out of line
    if (!date || !hasAmount || row.slice(width).some(Boolean)) { skipped++; continue; }

    const t = { date, description, amount: null };
    if (debit.value || credit.value) {
      t.amount = Math.abs(debit.value) - Math.abs(credit.value);
    } else {
      const type = at(row, "type").toLowerCase();
      const mark = single.mark || (/^(cr|c$|credit|deposit)/.test(type) ? "cr" : /^(dr|d$|debit|withdrawal)/.test(type) ? "dr" : null);
      if (mark) t.amount = Math.abs(single.value) * (mark === "cr" ? -1 : 1);
      else t.raw = single.value;
    }
    list.push(t);
  }

  // Amounts with nothing saying which way the money went
  const unmarked = list.filter(t => t.amount === null);
  const minus = unmarked.filter(t => t.raw < 0).length;
  const someMarked = unmarked.length < list.length;
  for (const t of unmarked) {
    if (minus) t.amount = minus * 2 >= unmarked.length ? -t.raw : t.raw; // most transactions are spending
    else t.amount = !someMarked && CREDIT_WORDS.test(t.description) ? -t.raw : t.raw;
    delete t.raw;
  }
  for (const t of list) t.amount = Math.round(t.amount * 100) / 100;
  return { transactions: list, skipped, guessed: unmarked.length > 0 && !someMarked };
}

/* ---- Writing the CSV ---- */

function toCSV(rows) {
  const cell = v => {
    // Stops Google Sheets from treating a description as a formula
    if (typeof v === "string" && /^[=+@-]/.test(v)) v = "'" + v;
    v = String(v);
    return /[",\n]/.test(v) ? `"${v.replace(/"/g, '""')}"` : v;
  };
  return [["Date", "Description", "Category", "Sub-category", "Amount", "Person", "Bank"], ...rows].map(r => r.map(cell).join(",")).join("\n");
}
