// Landing page: links to the Google Apps Script web apps.
// The user enters their Chula email; each card then goes through
// Google's AccountChooser so the right Google account is used.

const CATEGORIES = [
  {
    title: "นิสิต",
    description: "Students",
    url: "https://script.google.com/a/macros/chula.ac.th/s/AKfycbwUS7Zmasb_J6USTMKTq1Kff6_aKCQ18prfijhhKazvx65vmo8znx-Y68ZBpfFA_GHe/exec",
    enabled: true
  },
  {
    title: "บุคลากร",
    description: "Staff",
    url: "https://script.google.com/a/macros/chula.ac.th/s/AKfycbxzB1fI0OhO0mUJykAu6CO6qi4jtJlHFhKRACYgwn01lznIrMcWcippyIu-5e_CjJTt0g/exec",
    enabled: true
  },
  {
    title: "แอดมิน",
    description: "Admin",
    url: "https://script.google.com/a/macros/chula.ac.th/s/AKfycby28zFW0SctDrDp4Sd9f_Qu-X9yR3UNrOKnmVuveDB508YZG2PzQlt8ie-CIkIMqJ75wA/exec",
    enabled: true
  }
];

const STORAGE_KEY = "npcChulaEmail";
const ALLOWED_DOMAINS = ["@chula.ac.th", "@student.chula.ac.th"];

const emailInput = document.getElementById("emailInput");
const emailStatus = document.getElementById("emailStatus");

function normalizeEmail(value) {
  return (value || "").trim().toLowerCase();
}

function isChulaEmail(email) {
  return ALLOWED_DOMAINS.some(domain => email.endsWith(domain)) &&
         email.indexOf("@") > 0;
}

// Build the link for one card.
// Valid email   -> AccountChooser with that email, then continue to the app.
// Empty field   -> the plain app link.
function buildLink(url, email) {
  if (!email) return url;
  return "https://accounts.google.com/AccountChooser" +
    "?Email=" + encodeURIComponent(email) +
    "&continue=" + encodeURIComponent(url);
}

function loadSavedEmail() {
  try {
    return localStorage.getItem(STORAGE_KEY) || "";
  } catch (e) {
    return "";
  }
}

function saveEmail(email) {
  try {
    if (email) localStorage.setItem(STORAGE_KEY, email);
    else localStorage.removeItem(STORAGE_KEY);
  } catch (e) {
    // localStorage may be blocked (e.g. some private modes); ignore.
  }
}

// Returns { ok, email } and updates the status line under the field.
function checkEmail() {
  const email = normalizeEmail(emailInput.value);

  if (!email) {
    emailInput.classList.remove("invalid", "valid");
    emailStatus.className = "";
    emailStatus.textContent = "";
    return { ok: true, email: "" };
  }

  if (isChulaEmail(email)) {
    emailInput.classList.remove("invalid");
    emailInput.classList.add("valid");
    emailStatus.className = "status-ok";
    emailStatus.textContent = "จะเข้าสู่ระบบด้วย: " + email;
    return { ok: true, email };
  }

  emailInput.classList.remove("valid");
  emailInput.classList.add("invalid");
  emailStatus.className = "status-error";
  emailStatus.textContent =
    "กรุณาใช้ Email จุฬาฯ (@chula.ac.th หรือ @student.chula.ac.th)";
  return { ok: false, email };
}

function renderCategories(categories) {
  const container = document.createElement("div");
  container.className = "grid";

  categories.forEach(category => {
    let card;
    if (category.enabled) {
      card = document.createElement("a");
      card.href = category.url;
      card.className = "card card-link";

      card.addEventListener("click", event => {
        const result = checkEmail();
        if (!result.ok) {
          event.preventDefault();
          emailInput.focus();
          return;
        }
        saveEmail(result.email);
        card.href = buildLink(category.url, result.email);
      });
    } else {
      card = document.createElement("div");
      card.className = "card card-disabled";
    }

    const title = document.createElement("div");
    title.className = "title";
    title.textContent = category.title;

    const desc = document.createElement("div");
    desc.className = "description";
    desc.textContent = category.description;

    card.appendChild(title);
    card.appendChild(desc);

    container.appendChild(card);
  });

  document
    .getElementById("content")
    .replaceChildren(container);
}

// Keep card hrefs current so long-press / "open in new tab" also works.
function refreshLinks() {
  const result = checkEmail();
  const email = result.ok ? result.email : "";
  const links = document.querySelectorAll("#content a.card-link");
  CATEGORIES.filter(c => c.enabled).forEach((category, i) => {
    if (links[i]) links[i].href = buildLink(category.url, email);
  });
}

emailInput.value = loadSavedEmail();
renderCategories(CATEGORIES);
refreshLinks();

emailInput.addEventListener("input", refreshLinks);
emailInput.addEventListener("change", () => {
  const result = checkEmail();
  if (result.ok) saveEmail(result.email);
});
