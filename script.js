/* =====================================================================
   Portfolio ยื่นโควต้าเรียนต่อ — Interactive Controls
   - สลับโหมด ดูง่าย / ดูละเอียด (บันทึกค่าไว้ในเครื่อง)
   - สลับโหมด สว่าง / มืด (บันทึกค่าไว้ในเครื่อง)
   - เมนูมือถือ + Active Section Highlight
   - แสดงกล่องแทนเมื่อยังไม่ได้วางไฟล์รูปจริงใน assets/
   - Modal รายละเอียดผลงาน และ Lightbox เกียรติบัตร
   - ปุ่มคัดลอกอีเมล และบันทึกเป็น PDF
   ===================================================================== */

const STORAGE_KEY = "portfolio-view-mode";
const THEME_STORAGE_KEY = "portfolio-theme-mode";
const EDITOR_STORAGE_KEY = "portfolio-live-data-v1";

function setThemeMode(theme) {
  const safeTheme = theme === "dark" ? "dark" : "light";
  document.documentElement.setAttribute("data-theme", safeTheme);

  const btn = document.getElementById("themeToggleBtn");
  if (btn) {
    const isDark = safeTheme === "dark";
    btn.setAttribute("aria-pressed", String(isDark));
    btn.setAttribute("aria-label", isDark ? "สลับเป็นโหมดสว่าง" : "สลับเป็นโหมดมืด");
    btn.setAttribute("title", isDark ? "โหมดมืด (กดเพื่อเปลี่ยนเป็นโหมดสว่าง)" : "โหมดสว่าง (กดเพื่อเปลี่ยนเป็นโหมดมืด)");
  }

  try {
    localStorage.setItem(THEME_STORAGE_KEY, safeTheme);
  } catch {
    // ignore storage errors in restricted browsing contexts
  }
}

function initThemeMode() {
  let initial = "light";
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "dark" || saved === "light") {
      initial = saved;
    }
  } catch {
    // default to academic light mode
  }
  setThemeMode(initial);

  const btn = document.getElementById("themeToggleBtn");
  if (btn) {
    btn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-theme");
      setThemeMode(current === "dark" ? "light" : "dark");
    });
  }
}

function setViewMode(mode) {
  const safeMode = mode === "detailed" ? "detailed" : "simple";
  document.documentElement.setAttribute("data-view", safeMode);

  document.querySelectorAll("[data-set-view]").forEach((btn) => {
    const active = btn.dataset.setView === safeMode;
    btn.classList.toggle("is-active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  try {
    localStorage.setItem(STORAGE_KEY, safeMode);
  } catch {
    // ignore storage errors in restricted browsing contexts
  }
}

function initViewMode() {
  let initial = "simple";
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "simple" || saved === "detailed") {
      initial = saved;
    }
  } catch {
    // fallback to simple view
  }
  setViewMode(initial);

  document.querySelectorAll("[data-set-view]").forEach((btn) => {
    btn.addEventListener("click", () => {
      setViewMode(btn.dataset.setView);
    });
  });

  const quickFlipBtn = document.getElementById("quickFlipBtn");
  if (quickFlipBtn) {
    quickFlipBtn.addEventListener("click", () => {
      const current = document.documentElement.getAttribute("data-view");
      setViewMode(current === "simple" ? "detailed" : "simple");
    });
  }
}

function initMobileMenu() {
  const menuBtn = document.getElementById("menuBtn");
  const mobileNav = document.getElementById("mobileNav");
  if (!menuBtn || !mobileNav) return;

  function closeMenu() {
    mobileNav.hidden = true;
    menuBtn.setAttribute("aria-expanded", "false");
  }

  menuBtn.addEventListener("click", () => {
    const willOpen = mobileNav.hidden;
    mobileNav.hidden = !willOpen;
    menuBtn.setAttribute("aria-expanded", String(willOpen));
  });

  mobileNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", closeMenu);
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth >= 900) closeMenu();
  });
}

function initImageFallbacks() {
  const imgs = document.querySelectorAll("img[data-placeholder]");
  imgs.forEach((img) => {
    const applyFallback = () => {
      const frame = img.closest(".photo-frame");
      if (!frame || frame.classList.contains("is-missing")) return;
      frame.classList.add("is-missing");
      const raw = (img.dataset.placeholder || "วางไฟล์รูปภาพจริง").replace(/\\n/g, "\n");
      const lines = raw.split("\n");
      const label = document.createElement("div");
      label.className = "missing-label";
      const title = document.createElement("strong");
      title.textContent = lines[0] || "รอใส่รูปจริง";
      label.appendChild(title);
      if (lines[1]) {
        label.appendChild(document.createTextNode(lines[1]));
      }
      frame.appendChild(label);
    };

    if (img.complete && img.naturalWidth === 0) {
      applyFallback();
    } else {
      img.addEventListener("error", applyFallback, { once: true });
    }
  });
}

function resetImageFallback(frame, img) {
  if (!frame || !img) return;
  frame.classList.remove("is-missing");
  frame.querySelectorAll(".missing-label").forEach((el) => el.remove());

  const applyFallback = () => {
    if (frame.classList.contains("is-missing")) return;
    frame.classList.add("is-missing");
    const raw = (img.dataset.placeholder || "วางไฟล์รูปภาพจริง").replace(/\\n/g, "\n");
    const lines = raw.split("\n");
    const label = document.createElement("div");
    label.className = "missing-label";
    const title = document.createElement("strong");
    title.textContent = lines[0] || "รอใส่รูปจริง";
    label.appendChild(title);
    if (lines[1]) label.appendChild(document.createTextNode(lines[1]));
    frame.appendChild(label);
  };

  if (img.complete && img.naturalWidth === 0) {
    applyFallback();
  } else {
    img.addEventListener("error", applyFallback, { once: true });
  }
}

function initActiveNav() {
  const navLinks = Array.from(document.querySelectorAll(".site-nav a"));
  const sections = navLinks
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

  if (!sections.length || !("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const id = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          link.classList.toggle("is-active", link.getAttribute("href") === id);
        });
      });
    },
    { rootMargin: "-30% 0px -55% 0px" }
  );

  sections.forEach((sec) => observer.observe(sec));
}

function buildMediaPreview(imgEl, fallbackText) {
  const wrapper = document.createDocumentFragment();
  if (imgEl && imgEl.complete && imgEl.naturalWidth > 0) {
    const clone = document.createElement("img");
    clone.src = imgEl.currentSrc || imgEl.src;
    clone.alt = imgEl.alt || "";
    wrapper.appendChild(clone);
    return { node: wrapper, missing: false };
  }

  const label = document.createElement("div");
  label.className = "missing-label";
  const lines = (fallbackText || "ยังไม่ได้เพิ่มไฟล์รูปภาพจริง").replace(/\\n/g, "\n").split("\n");
  const strong = document.createElement("strong");
  strong.textContent = lines[0];
  label.appendChild(strong);
  if (lines[1]) label.appendChild(document.createTextNode(lines[1]));
  wrapper.appendChild(label);
  return { node: wrapper, missing: true };
}

function refreshFilterCounts() {
  const cards = Array.from(document.querySelectorAll(".project-card[data-project-type]"));
  const counts = {
    all: cards.length,
    solo: cards.filter((c) => c.dataset.projectType === "solo").length,
    group: cards.filter((c) => c.dataset.projectType === "group").length,
  };
  Object.entries(counts).forEach(([key, value]) => {
    const el = document.querySelector(`[data-count-for="${key}"]`);
    if (el) el.textContent = `(${value})`;
  });
}

function initProjectFilter() {
  const filterBtns = Array.from(document.querySelectorAll(".filter-btn[data-filter]"));
  const emptyMsg = document.getElementById("emptyFilterMsg");
  if (!filterBtns.length) return;

  refreshFilterCounts();

  function applyFilter(filter) {
    const cards = Array.from(document.querySelectorAll(".project-card[data-project-type]"));
    let visibleCount = 0;
    cards.forEach((card) => {
      const match = filter === "all" || card.dataset.projectType === filter;
      card.hidden = !match;
      if (match) visibleCount += 1;
    });

    filterBtns.forEach((btn) => {
      const active = btn.dataset.filter === filter;
      btn.classList.toggle("is-active", active);
      btn.setAttribute("aria-pressed", String(active));
    });

    if (emptyMsg) {
      emptyMsg.hidden = visibleCount > 0;
    }
  }

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyFilter(btn.dataset.filter || "all");
    });
  });

  applyFilter("all");
}

function isRealUrl(url) {
  if (!url) return false;
  const trimmed = url.trim();
  if (!trimmed || trimmed.startsWith("[") || trimmed.endsWith("]")) return false;
  return /^https?:\/\//i.test(trimmed) || trimmed.startsWith("./") || trimmed.startsWith("assets/");
}

function buildProjectLinks(card) {
  const container = document.getElementById("projectModalLinks");
  if (!container) return;
  container.innerHTML = "";

  const meta = card.querySelector(".project-links");
  if (!meta) {
    container.hidden = true;
    return;
  }

  const candidates = [
    { url: meta.dataset.demoUrl, label: meta.dataset.demoLabel || "ดูเดโม / ผลงานจริง", primary: true },
    { url: meta.dataset.sourceUrl, label: meta.dataset.sourceLabel || "ซอร์สโค้ด / เอกสาร", primary: false },
  ];

  candidates.forEach((item) => {
    if (!isRealUrl(item.url)) return;
    const a = document.createElement("a");
    a.href = item.url.trim();
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    a.className = item.primary ? "btn btn-primary btn-sm" : "btn btn-outline btn-sm";
    a.textContent = item.label;
    container.appendChild(a);
  });

  container.hidden = container.children.length === 0;
}

function initModals() {
  const projectModal = document.getElementById("projectModal");
  const certModal = document.getElementById("certModal");

  document.querySelectorAll("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const dialog = btn.closest("dialog");
      if (dialog && dialog.open) dialog.close();
    });
  });

  [projectModal, certModal].forEach((dialog) => {
    if (!dialog) return;
    dialog.addEventListener("click", (e) => {
      const rect = dialog.getBoundingClientRect();
      const clickedOutside =
        e.clientX < rect.left ||
        e.clientX > rect.right ||
        e.clientY < rect.top ||
        e.clientY > rect.bottom;
      if (clickedOutside) dialog.close();
    });
  });

  // Certificate Lightbox Modal (delegated so dynamically updated cards still work)
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".open-cert-modal");
    if (!btn || !certModal) return;

    document.getElementById("certModalYear").textContent = btn.dataset.year || "เกียรติบัตร";
    document.getElementById("certModalTitle").textContent = btn.dataset.title || "เกียรติบัตร";
    document.getElementById("certModalOrg").textContent = btn.dataset.org || "";
    document.getElementById("certModalNote").textContent = btn.dataset.note || "";

    const mediaBox = document.getElementById("certModalMedia");
    const srcImg = btn.querySelector("img");
    const preview = buildMediaPreview(srcImg, srcImg?.dataset?.placeholder);
    mediaBox.innerHTML = "";
    mediaBox.classList.toggle("is-missing", preview.missing);
    mediaBox.appendChild(preview.node);

    certModal.showModal();
  });

  // Project Detail Modal (delegated so live-edited cards always work)
  document.addEventListener("click", (e) => {
    const btn = e.target.closest(".open-project-modal");
    if (!btn || !projectModal) return;
    const card = btn.closest(".project-card");
    if (!card) return;

    document.getElementById("projectModalBadge").textContent =
      card.querySelector(".meta-badge")?.textContent?.trim() || "ผลงาน";
    document.getElementById("projectModalTitle").textContent =
      card.querySelector("h3")?.textContent?.trim() || "รายละเอียดผลงาน";

    const mediaBox = document.getElementById("projectModalMedia");
    const srcImg = card.querySelector("img");
    const preview = buildMediaPreview(srcImg, srcImg?.dataset?.placeholder);
    mediaBox.innerHTML = "";
    mediaBox.classList.toggle("is-missing", preview.missing);
    mediaBox.appendChild(preview.node);

    const factsBox = document.getElementById("projectModalFacts");
    factsBox.innerHTML = card.querySelector(".project-facts")?.innerHTML || "";

    const deepBox = document.getElementById("projectModalDeep");
    deepBox.innerHTML = card.querySelector(".project-deep")?.innerHTML || "";

    buildProjectLinks(card);

    projectModal.showModal();
  });
}

let toastTimer;
function showToast(message) {
  const toast = document.getElementById("toast");
  if (!toast) return;
  toast.textContent = message;
  toast.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.hidden = true;
  }, 2200);
}

async function copyTextReliable(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    // fallback below for file:// or restricted contexts
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  } catch {
    return false;
  }
}

function initActions() {
  const printBtn = document.getElementById("printPdfBtn");
  if (printBtn) {
    printBtn.addEventListener("click", () => {
      window.print();
    });
  }

  const copyBtn = document.getElementById("copyEmailBtn");
  const emailValue = document.getElementById("emailValue");
  if (copyBtn && emailValue) {
    copyBtn.addEventListener("click", async () => {
      const text = emailValue.textContent.trim();
      const ok = await copyTextReliable(text);
      showToast(ok ? "คัดลอกอีเมลแล้ว" : "ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาคัดลอกเอง");
    });
  }

  const contactForm = document.getElementById("contactForm");
  const copyMessageBtn = document.getElementById("copyMessageBtn");
  const formHint = document.getElementById("contactFormHint");

  function composeContactText() {
    const name = document.getElementById("senderName")?.value.trim() || "";
    const topic = document.getElementById("senderTopic")?.value.trim() || "ติดต่อสัมภาษณ์โควต้าเรียนต่อ";
    const message = document.getElementById("senderMessage")?.value.trim() || "";
    const body = `ผู้ติดต่อ: ${name}\n\n${message}`;
    return { name, topic, message, body };
  }

  if (contactForm) {
    contactForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const targetEmail = (emailValue?.textContent || "").trim();
      const { topic, message, body } = composeContactText();
      if (!message) return;

      if (!targetEmail || targetEmail.startsWith("[")) {
        if (formHint) {
          formHint.textContent = "กรุณาใส่อีเมลจริงในหน้าเว็บก่อน หรือกด “คัดลอกข้อความ” เพื่อนำไปส่งเอง";
        }
        showToast("ยังไม่ได้ตั้งค่าอีเมลผู้รับ");
        return;
      }

      const mailtoUrl = `mailto:${encodeURIComponent(targetEmail)}?subject=${encodeURIComponent(topic)}&body=${encodeURIComponent(body)}`;
      window.location.href = mailtoUrl;
      if (formHint) {
        formHint.textContent = "เปิดแอปอีเมลพร้อมข้อความแล้ว (หากไม่เปิดให้กด “คัดลอกข้อความ”)";
      }
    });
  }

  if (copyMessageBtn) {
    copyMessageBtn.addEventListener("click", async () => {
      const { topic, message, body } = composeContactText();
      if (!message) {
        showToast("กรุณาพิมพ์ข้อความก่อนคัดลอก");
        return;
      }
      const fullText = `หัวข้อ: ${topic}\n${body}`;
      const ok = await copyTextReliable(fullText);
      showToast(ok ? "คัดลอกข้อความติดต่อแล้ว" : "ไม่สามารถคัดลอกอัตโนมัติได้ กรุณาคัดลอกเอง");
    });
  }
}

/* =====================================================================
   Built-in Live Editor Drawer (merged inside index.html)
   - Live-updates the portfolio DOM as you type
   - Auto-saves draft to localStorage
   - Exports clean self-contained index.html with seed JSON embedded
   ===================================================================== */
const DEFAULT_EDITOR_DATA = {
  fullName: "",
  shortName: "",
  currentMajor: "",
  schoolName: "",
  targetMajor: "",
  coreSkill: "",
  heroSubdetail: "",
  profileImg: "assets/profile/profile.jpg",
  gpax: "",
  termInfo: "",
  bioShort: "",
  bioLong: "",
  strengths: [
    { title: "", desc: "" },
    { title: "", desc: "" },
    { title: "", desc: "" },
  ],
  subjects: [
    { name: "", grade: "", use: "" },
    { name: "", grade: "", use: "" },
    { name: "", grade: "", use: "" },
  ],
  timeline: [
    { step: "ปวช.1", title: "วางพื้นฐานทักษะและค้นหาความสนใจ", desc: "" },
    { step: "ปวช.2", title: "ลงมือทำโปรเจกต์จริงและเก็บประสบการณ์", desc: "" },
    { step: "เป้าหมาย", title: "ศึกษาต่อสาขาเป้าหมาย", desc: "" },
  ],
  hardSkills: [
    { name: "", level: "เคยทำโปรเจกต์จริง", detail: "" },
    { name: "", level: "ใช้งานได้ดี", detail: "" },
    { name: "", level: "ใช้งานได้ดี", detail: "" },
    { name: "", level: "พื้นฐาน", detail: "" },
  ],
  softSkills: [
    { name: "", level: "เคยทำโปรเจกต์จริง", detail: "" },
    { name: "", level: "ใช้งานได้ดี", detail: "" },
    { name: "", level: "ใช้งานได้ดี", detail: "" },
    { name: "", level: "พื้นฐาน", detail: "" },
  ],
  projects: [
    { title: "", type: "solo", year: "", img: "assets/projects/project-1.jpg", role: "", tools: "", outcome: "", problem: "", process: "", learned: "", demoUrl: "", sourceUrl: "" },
    { title: "", type: "group", year: "", img: "assets/projects/project-2.jpg", role: "", tools: "", outcome: "", problem: "", process: "", learned: "", demoUrl: "", sourceUrl: "" },
    { title: "", type: "solo", year: "", img: "assets/projects/project-3.jpg", role: "", tools: "", outcome: "", problem: "", process: "", learned: "", demoUrl: "", sourceUrl: "" },
  ],
  certs: [
    { category: "การแข่งขัน / อบรม", title: "", org: "", year: "", img: "assets/certificates/cert-1.jpg", note: "" },
    { category: "การอบรม", title: "", org: "", year: "", img: "assets/certificates/cert-2.jpg", note: "" },
    { category: "จิตอาสา / กิจกรรม", title: "", org: "", year: "", img: "assets/certificates/cert-3.jpg", note: "" },
  ],
  email: "",
  phone: "",
  githubUrl: "",
  githubLabel: "",
  liveUrl: "",
  qrImg: "assets/docs/qr-portfolio.png",
  contactNote: "",
};

function cloneData(obj) {
  return JSON.parse(JSON.stringify(obj));
}

function mergeEditorData(raw) {
  const base = cloneData(DEFAULT_EDITOR_DATA);
  if (!raw || typeof raw !== "object") return base;
  const out = { ...base, ...raw };
  ["strengths", "subjects", "timeline", "hardSkills", "softSkills", "projects", "certs"].forEach((k) => {
    if (!Array.isArray(raw[k]) || !raw[k].length) out[k] = base[k];
  });
  return out;
}

function hasAnyUserContent(data) {
  if (!data) return false;
  const simpleKeys = ["fullName", "shortName", "currentMajor", "schoolName", "targetMajor", "coreSkill", "gpax", "bioShort", "bioLong", "email", "phone"];
  if (simpleKeys.some((k) => String(data[k] || "").trim())) return true;
  if (data.projects.some((p) => String(p.title || "").trim())) return true;
  if (data.certs.some((c) => String(c.title || "").trim())) return true;
  if (data.hardSkills.some((s) => String(s.name || "").trim())) return true;
  return false;
}

function escHtml(val) {
  return String(val ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function levelBadgeClass(level) {
  if (level === "เคยทำโปรเจกต์จริง") return "level-project";
  if (level === "ใช้งานได้ดี") return "level-good";
  return "level-basic";
}

function updateImgSource(img, newSrc, placeholderText) {
  if (!img) return;
  const frame = img.closest(".photo-frame");
  const cleanSrc = String(newSrc || "").trim();
  img.dataset.placeholder = placeholderText;
  if (cleanSrc && img.getAttribute("src") !== cleanSrc) {
    img.setAttribute("src", cleanSrc);
    resetImageFallback(frame, img);
  }
}

function applyDataToPage(data) {
  const txt = (v, fb) => (String(v || "").trim() ? String(v).trim() : fb);

  // Header brand
  const brandName = document.querySelector(".brand-text strong");
  if (brandName) brandName.textContent = txt(data.shortName || data.fullName, "[ชื่อเล่น / ชื่อจริง]");

  // Document title & Hero
  const fullName = txt(data.fullName, "[ชื่อ–นามสกุลจริงของคุณ]");
  document.title = `${fullName} — Portfolio ยื่นโควต้าเรียนต่อ`;
  const heroTitle = document.getElementById("hero-title");
  if (heroTitle) heroTitle.textContent = fullName;

  const heroMeta = document.querySelector(".hero-meta");
  if (heroMeta) {
    heroMeta.innerHTML = `ระดับชั้น <strong>ปวช.2</strong> สาขาวิชา <strong>${escHtml(txt(data.currentMajor, "[สาขาที่เรียน]"))}</strong> <span class="sep" aria-hidden="true">·</span> <span>${escHtml(txt(data.schoolName, "[ชื่อวิทยาลัย]"))}</span>`;
  }

  const heroGoal = document.querySelector(".hero-goal");
  if (heroGoal) {
    heroGoal.innerHTML = `กำลังยื่นโควต้าเข้าศึกษาต่อสาขา <strong>${escHtml(txt(data.targetMajor, "[สาขาเป้าหมาย]"))}</strong> เพื่อนำทักษะด้าน <strong>${escHtml(txt(data.coreSkill, "[ทักษะหลักของคุณ]"))}</strong> ไปต่อยอดในการเรียนและการทำงานจริง`;
  }

  const heroSub = document.querySelector(".hero-subdetail");
  if (heroSub) {
    heroSub.textContent = txt(data.heroSubdetail, "[เสริมเป้าหมายระยะสั้น–ยาว 1–2 บรรทัด]");
  }

  const profileImgEl = document.querySelector(".hero-photo-wrap img");
  if (profileImgEl) {
    const src = txt(data.profileImg, "assets/profile/profile.jpg");
    updateImgSource(profileImgEl, src, `วางรูปถ่ายหน้าตรงสุภาพ\\n${src}`);
  }

  // Stats
  const stats = document.querySelectorAll(".quick-stats .stat-item dd");
  const projFilled = data.projects.filter((p) => (p.title || "").trim()).length;
  const certFilled = data.certs.filter((c) => (c.title || "").trim()).length;
  if (stats[0]) stats[0].textContent = txt(data.gpax, "[0.00]");
  if (stats[1]) stats[1].textContent = `${projFilled || data.projects.length} ชิ้น`;
  if (stats[2]) stats[2].textContent = `${certFilled || data.certs.length} รายการ`;

  // About & GPAX
  const bioSimple = document.querySelector(".about-bio .simple-only");
  const bioDetail = document.querySelector(".about-bio .detail-only");
  if (bioSimple) bioSimple.textContent = txt(data.bioShort || data.bioLong, "[สรุปตัวตนสั้นๆ 2 บรรทัด]");
  if (bioDetail) bioDetail.textContent = txt(data.bioLong || data.bioShort, "[เขียนประวัติย่อจริงไม่เกิน 4–5 บรรทัด]");

  const strList = document.querySelector(".strength-block .clean-list");
  if (strList) {
    strList.innerHTML = data.strengths.map((s, i) =>
      `<li><strong>${escHtml(txt(s.title, `[จุดแข็งที่ ${i + 1}]`))}:</strong> <span class="detail-only">${escHtml(txt(s.desc, "[อธิบายสั้นๆ พร้อมตัวอย่างจริง]"))}</span></li>`
    ).join("");
  }

  const gpaxVal = document.querySelector(".gpax-value");
  const gpaxNote = document.querySelector(".gpax-note");
  if (gpaxVal) gpaxVal.textContent = txt(data.gpax, "[0.00]");
  if (gpaxNote) gpaxNote.textContent = txt(data.termInfo, "[ภาคเรียนล่าสุด / ปีการศึกษา]");

  const tagList = document.querySelector(".subjects-summary .tag-list");
  if (tagList) {
    tagList.innerHTML = data.subjects.map((s, i) =>
      `<li class="tag">${escHtml(txt(s.name, `[รายวิชาที่ ${i + 1}]`))}${s.grade ? ` · ${escHtml(s.grade)}` : ""}</li>`
    ).join("");
  }

  const tableBody = document.querySelector(".subjects-detail tbody");
  if (tableBody) {
    tableBody.innerHTML = data.subjects.map((s, i) =>
      `<tr><td>${escHtml(txt(s.name, `[รายวิชาที่ ${i + 1}]`))}</td><td>${escHtml(txt(s.grade, "[เกรด]"))}</td><td>${escHtml(txt(s.use, "[การนำไปต่อยอด]"))}</td></tr>`
    ).join("");
  }

  // Timeline
  const tlItems = document.querySelectorAll(".timeline .timeline-item");
  data.timeline.forEach((t, i) => {
    const li = tlItems[i];
    if (!li) return;
    const h4 = li.querySelector("h4");
    const p = li.querySelector("p");
    if (h4) h4.textContent = txt(t.title, i === 2 ? "ศึกษาต่อสาขาเป้าหมาย" : `ขั้นที่ ${i + 1}`);
    if (p) p.textContent = txt(t.desc, "[อธิบายรายละเอียดจริง]");
  });

  // Skills
  const skillLists = document.querySelectorAll(".skill-group .skill-list");
  [data.hardSkills, data.softSkills].forEach((arr, groupIdx) => {
    const ul = skillLists[groupIdx];
    if (!ul) return;
    ul.innerHTML = arr.map((s, i) => `
      <li class="skill-item">
        <div class="skill-row">
          <span class="skill-name">${escHtml(txt(s.name, `[ทักษะที่ ${i + 1}]`))}</span>
          <span class="level-pill ${levelBadgeClass(s.level)}">${escHtml(s.level || "พื้นฐาน")}</span>
        </div>
        <p class="skill-detail detail-only">${escHtml(txt(s.detail, "[ระบุสิ่งที่ทำได้จริง]"))}</p>
      </li>
    `).join("");
  });

  // Projects
  const projGrid = document.querySelector(".projects-grid");
  if (projGrid) {
    projGrid.innerHTML = data.projects.map((p, i) => {
      const typeVal = p.type === "group" ? "group" : "solo";
      const typeLabel = typeVal === "group" ? "งานกลุ่ม" : "งานเดี่ยว";
      const imgPath = txt(p.img, `assets/projects/project-${i + 1}.jpg`);
      return `
        <article class="card project-card" data-project-id="p${i + 1}" data-project-type="${typeVal}">
          <div class="photo-frame project-frame">
            <img src="${escHtml(imgPath)}" alt="ภาพประกอบผลงาน ${escHtml(txt(p.title, `ที่ ${i + 1}`))}" width="640" height="400" loading="lazy" data-placeholder="ภาพผลงานจริง #${i + 1}\\n${escHtml(imgPath)}" />
          </div>
          <div class="project-body">
            <div class="project-top">
              <span class="meta-badge">${typeLabel}</span>
              <span class="project-year">${escHtml(txt(p.year, "[ปี พ.ศ.]"))}</span>
            </div>
            <h3>${escHtml(txt(p.title, `[ชื่อผลงานที่ ${i + 1}]`))}</h3>
            <dl class="project-facts">
              <div><dt>บทบาท</dt><dd>${escHtml(txt(p.role, "[ระบุส่วนที่คุณทำจริง]"))}</dd></div>
              <div><dt>เครื่องมือ</dt><dd>${escHtml(txt(p.tools, "[เครื่องมือที่ใช้จริง]"))}</dd></div>
              <div><dt>ผลลัพธ์</dt><dd>${escHtml(txt(p.outcome, "[ผลลัพธ์จริง]"))}</dd></div>
            </dl>
            <div class="project-deep detail-only">
              <p><strong>โจทย์ / ปัญหา:</strong> ${escHtml(txt(p.problem, "[อธิบายสั้นๆ]"))}</p>
              <p><strong>ขั้นตอนที่ทำจริง:</strong> ${escHtml(txt(p.process, "[1. ... 2. ...]"))}</p>
              <p><strong>สิ่งที่ได้เรียนรู้:</strong> ${escHtml(txt(p.learned, "[ทักษะที่ได้เพิ่ม]"))}</p>
            </div>
            <div class="project-links" hidden data-demo-url="${escHtml((p.demoUrl || "").trim())}" data-demo-label="ดูเดโม / ผลงานจริง" data-source-url="${escHtml((p.sourceUrl || "").trim())}" data-source-label="ซอร์สโค้ด / เอกสาร"></div>
            <div class="project-footer">
              <button type="button" class="btn-link open-project-modal" data-project="p${i + 1}">ดูรายละเอียดผลงาน →</button>
            </div>
          </div>
        </article>`;
    }).join("");

    projGrid.querySelectorAll("img[data-placeholder]").forEach((img) => {
      resetImageFallback(img.closest(".photo-frame"), img);
    });
    refreshFilterCounts();
  }

  // Certificates
  const certGrid = document.querySelector(".certs-grid");
  if (certGrid) {
    certGrid.innerHTML = data.certs.map((c, i) => {
      const imgPath = txt(c.img, `assets/certificates/cert-${i + 1}.jpg`);
      const titleText = txt(c.title, `[ชื่อเกียรติบัตร / กิจกรรมที่ ${i + 1}]`);
      const orgText = txt(c.org, "[หน่วยงานที่จัด]");
      const yearText = txt(c.year, "[ปี พ.ศ.]");
      const noteText = txt(c.note, "[สิ่งที่ได้รับและเกี่ยวข้องกับสาขาอย่างไร]");
      return `
        <article class="card cert-card">
          <button type="button" class="cert-thumb-btn open-cert-modal" data-img="${escHtml(imgPath)}" data-title="${escHtml(titleText)}" data-org="${escHtml(orgText)}" data-year="${escHtml(yearText)}" data-note="${escHtml(noteText)}" aria-label="ขยายดูเกียรติบัตรที่ ${i + 1}">
            <div class="photo-frame cert-frame">
              <img src="${escHtml(imgPath)}" alt="${escHtml(titleText)}" width="480" height="340" loading="lazy" data-placeholder="ไฟล์เกียรติบัตร #${i + 1}\\n${escHtml(imgPath)}" />
            </div>
          </button>
          <div class="cert-body">
            <div class="project-top">
              <span class="meta-badge">${escHtml(txt(c.category, "กิจกรรม / เกียรติบัตร"))}</span>
              <span class="project-year">${escHtml(yearText)}</span>
            </div>
            <h3>${escHtml(titleText)}</h3>
            <p class="cert-org">${escHtml(orgText)}</p>
            <p class="cert-detail detail-only">${escHtml(noteText)}</p>
          </div>
        </article>`;
    }).join("");

    certGrid.querySelectorAll("img[data-placeholder]").forEach((img) => {
      resetImageFallback(img.closest(".photo-frame"), img);
    });
  }

  // Contact & Footer
  const emailVal = document.getElementById("emailValue");
  if (emailVal) {
    const em = txt(data.email, "[example@email.com]");
    emailVal.textContent = em;
    emailVal.setAttribute("href", em.startsWith("[") ? "mailto:[example@email.com]" : `mailto:${em}`);
  }
  const phoneLink = document.querySelector('.contact-list a[href^="tel:"]');
  if (phoneLink) {
    const ph = txt(data.phone, "[08X-XXX-XXXX]");
    phoneLink.textContent = ph;
    phoneLink.setAttribute("href", `tel:${ph}`);
  }
  const ghLink = document.querySelector('.contact-list a[target="_blank"]');
  if (ghLink) {
    const url = txt(data.githubUrl, "[https://github.com/username]");
    ghLink.setAttribute("href", url);
    ghLink.textContent = txt(data.githubLabel, url.replace(/^https?:\/\//i, ""));
  }
  const qrUrlEl = document.querySelector(".qr-url");
  if (qrUrlEl) qrUrlEl.textContent = txt(data.liveUrl, "[https://username.github.io/portfolio]");
  const qrImgEl = document.querySelector(".qr-frame img");
  if (qrImgEl) {
    const qrSrc = txt(data.qrImg, "assets/docs/qr-portfolio.png");
    updateImgSource(qrImgEl, qrSrc, `QR Code\\n${qrSrc}`);
  }
  const contactNote = document.querySelector(".contact-note");
  if (contactNote) contactNote.textContent = txt(data.contactNote, "[ระบุช่วงเวลาที่สะดวกรับสายหรือนัดสัมภาษณ์]");
  const footerCopy = document.getElementById("footerCopy");
  if (footerCopy) footerCopy.textContent = `© 2026 ${fullName} · แฟ้มสะสมผลงานยื่นโควต้าเรียนต่อ`;
}

function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function initIntegratedEditor() {
  const drawer = document.getElementById("editorDrawer");
  const backdrop = document.getElementById("editorBackdrop");
  const openBtn = document.getElementById("openEditorBtn");
  const closeBtn = document.getElementById("closeEditorBtn");
  const statusEl = document.getElementById("editorStatus");
  if (!drawer || !backdrop || !openBtn) return;

  // Load seed data embedded in exported HTML first, then override with localStorage draft
  let seedData = {};
  try {
    const seedTag = document.getElementById("portfolioDataSeed");
    if (seedTag && seedTag.textContent.trim()) {
      seedData = JSON.parse(seedTag.textContent);
    }
  } catch {}

  let state = mergeEditorData(seedData);
  try {
    const localRaw = localStorage.getItem(EDITOR_STORAGE_KEY);
    if (localRaw) state = mergeEditorData(JSON.parse(localRaw));
  } catch {}

  if (hasAnyUserContent(state)) {
    applyDataToPage(state);
  }

  function persistAndApply() {
    try {
      localStorage.setItem(EDITOR_STORAGE_KEY, JSON.stringify(state));
    } catch {}
    applyDataToPage(state);
    if (statusEl) statusEl.textContent = "อัปเดตหน้าเว็บและบันทึกแล้ว ✓";
  }

  function renderRepeaters() {
    const strWrap = document.getElementById("edStrengthsWrap");
    if (strWrap) {
      strWrap.innerHTML = `<p class="ed-mini-hint"><strong>จุดแข็ง 3 ข้อ</strong></p>` + state.strengths.map((s, i) => `
        <div class="ed-subbox">
          <p class="ed-subbox-title">จุดแข็งที่ ${i + 1}</p>
          <input type="text" data-ed-list="strengths" data-idx="${i}" data-field="title" value="${escHtml(s.title)}" placeholder="ชื่อจุดแข็ง" />
          <input type="text" data-ed-list="strengths" data-idx="${i}" data-field="desc" value="${escHtml(s.desc)}" placeholder="ตัวอย่างจริง (โหมดดูละเอียด)" />
        </div>`).join("");
    }

    const subWrap = document.getElementById("edSubjectsWrap");
    if (subWrap) {
      subWrap.innerHTML = `<p class="ed-mini-hint"><strong>รายวิชาที่โดดเด่น 3 วิชา</strong></p>` + state.subjects.map((s, i) => `
        <div class="ed-subbox">
          <p class="ed-subbox-title">วิชาที่ ${i + 1}</p>
          <div class="ed-row-2">
            <input type="text" data-ed-list="subjects" data-idx="${i}" data-field="name" value="${escHtml(s.name)}" placeholder="ชื่อวิชา" />
            <input type="text" data-ed-list="subjects" data-idx="${i}" data-field="grade" value="${escHtml(s.grade)}" placeholder="เกรด เช่น 4.0" />
          </div>
          <input type="text" data-ed-list="subjects" data-idx="${i}" data-field="use" value="${escHtml(s.use)}" placeholder="การนำไปต่อยอด" />
        </div>`).join("");
    }

    const tlWrap = document.getElementById("edTimelineWrap");
    if (tlWrap) {
      tlWrap.innerHTML = `<p class="ed-mini-hint"><strong>Timeline 3 ขั้น</strong></p>` + state.timeline.map((t, i) => `
        <div class="ed-subbox">
          <p class="ed-subbox-title">${escHtml(t.step)}</p>
          <input type="text" data-ed-list="timeline" data-idx="${i}" data-field="title" value="${escHtml(t.title)}" placeholder="หัวข้อ" />
          <textarea rows="2" data-ed-list="timeline" data-idx="${i}" data-field="desc" placeholder="รายละเอียด">${escHtml(t.desc)}</textarea>
        </div>`).join("");
    }

    [
      ["edHardSkillsWrap", "hardSkills", "Hard Skills"],
      ["edSoftSkillsWrap", "softSkills", "Soft Skills"],
    ].forEach(([wrapId, listKey, title]) => {
      const wrap = document.getElementById(wrapId);
      if (!wrap) return;
      wrap.innerHTML = `<p class="ed-mini-hint"><strong>${title}</strong></p>` + state[listKey].map((s, i) => `
        <div class="ed-subbox">
          <div class="ed-row-2">
            <input type="text" data-ed-list="${listKey}" data-idx="${i}" data-field="name" value="${escHtml(s.name)}" placeholder="ชื่อทักษะที่ ${i + 1}" />
            <select data-ed-list="${listKey}" data-idx="${i}" data-field="level">
              <option value="เคยทำโปรเจกต์จริง"${s.level === "เคยทำโปรเจกต์จริง" ? " selected" : ""}>เคยทำโปรเจกต์จริง</option>
              <option value="ใช้งานได้ดี"${s.level === "ใช้งานได้ดี" ? " selected" : ""}>ใช้งานได้ดี</option>
              <option value="พื้นฐาน"${s.level === "พื้นฐาน" ? " selected" : ""}>พื้นฐาน</option>
            </select>
          </div>
          <input type="text" data-ed-list="${listKey}" data-idx="${i}" data-field="detail" value="${escHtml(s.detail)}" placeholder="ใช้ทำอะไรได้จริง (โหมดดูละเอียด)" />
        </div>`).join("");
    });

    const projWrap = document.getElementById("edProjectsWrap");
    if (projWrap) {
      projWrap.innerHTML = state.projects.map((p, i) => `
        <div class="ed-subbox">
          <p class="ed-subbox-title">ผลงานที่ ${i + 1}</p>
          <input type="text" data-ed-list="projects" data-idx="${i}" data-field="title" value="${escHtml(p.title)}" placeholder="ชื่อผลงานจริง" />
          <div class="ed-row-2">
            <select data-ed-list="projects" data-idx="${i}" data-field="type">
              <option value="solo"${p.type === "solo" ? " selected" : ""}>งานเดี่ยว</option>
              <option value="group"${p.type === "group" ? " selected" : ""}>งานกลุ่ม</option>
            </select>
            <input type="text" data-ed-list="projects" data-idx="${i}" data-field="year" value="${escHtml(p.year)}" placeholder="ปี พ.ศ." />
          </div>
          <input type="text" data-ed-list="projects" data-idx="${i}" data-field="role" value="${escHtml(p.role)}" placeholder="บทบาทที่ทำจริง" />
          <input type="text" data-ed-list="projects" data-idx="${i}" data-field="tools" value="${escHtml(p.tools)}" placeholder="เครื่องมือที่ใช้" />
          <input type="text" data-ed-list="projects" data-idx="${i}" data-field="outcome" value="${escHtml(p.outcome)}" placeholder="ผลลัพธ์ที่ได้" />
          <input type="text" data-ed-list="projects" data-idx="${i}" data-field="img" value="${escHtml(p.img)}" placeholder="assets/projects/project-${i + 1}.jpg" />
          <input type="text" data-ed-list="projects" data-idx="${i}" data-field="problem" value="${escHtml(p.problem)}" placeholder="โจทย์/ปัญหา (โหมดดูละเอียด)" />
          <input type="text" data-ed-list="projects" data-idx="${i}" data-field="process" value="${escHtml(p.process)}" placeholder="ขั้นตอนที่ทำจริง (โหมดดูละเอียด)" />
          <input type="text" data-ed-list="projects" data-idx="${i}" data-field="learned" value="${escHtml(p.learned)}" placeholder="สิ่งที่ได้เรียนรู้ (โหมดดูละเอียด)" />
          <div class="ed-row-2">
            <input type="url" data-ed-list="projects" data-idx="${i}" data-field="demoUrl" value="${escHtml(p.demoUrl)}" placeholder="ลิงก์เดโม (ถ้ามี)" />
            <input type="url" data-ed-list="projects" data-idx="${i}" data-field="sourceUrl" value="${escHtml(p.sourceUrl)}" placeholder="ลิงก์ซอร์สโค้ด (ถ้ามี)" />
          </div>
        </div>`).join("");
    }

    const certWrap = document.getElementById("edCertsWrap");
    if (certWrap) {
      certWrap.innerHTML = state.certs.map((c, i) => `
        <div class="ed-subbox">
          <p class="ed-subbox-title">กิจกรรม / เกียรติบัตรที่ ${i + 1}</p>
          <input type="text" data-ed-list="certs" data-idx="${i}" data-field="title" value="${escHtml(c.title)}" placeholder="ชื่อเกียรติบัตร/กิจกรรม" />
          <div class="ed-row-2">
            <input type="text" data-ed-list="certs" data-idx="${i}" data-field="category" value="${escHtml(c.category)}" placeholder="ประเภท" />
            <input type="text" data-ed-list="certs" data-idx="${i}" data-field="year" value="${escHtml(c.year)}" placeholder="ปี พ.ศ." />
          </div>
          <input type="text" data-ed-list="certs" data-idx="${i}" data-field="org" value="${escHtml(c.org)}" placeholder="หน่วยงานที่จัด" />
          <input type="text" data-ed-list="certs" data-idx="${i}" data-field="img" value="${escHtml(c.img)}" placeholder="assets/certificates/cert-${i + 1}.jpg" />
          <input type="text" data-ed-list="certs" data-idx="${i}" data-field="note" value="${escHtml(c.note)}" placeholder="สิ่งที่ได้รับ / เกี่ยวกับสาขาอย่างไร" />
        </div>`).join("");
    }
  }

  function populateEditorFields() {
    drawer.querySelectorAll("[data-ed-key]").forEach((el) => {
      el.value = state[el.dataset.edKey] || "";
    });
    renderRepeaters();
  }

  function openDrawer() {
    populateEditorFields();
    backdrop.hidden = false;
    drawer.hidden = false;
    document.body.style.overflow = "hidden";
  }

  function closeDrawer() {
    drawer.hidden = true;
    backdrop.hidden = true;
    document.body.style.overflow = "";
  }

  openBtn.addEventListener("click", openDrawer);
  document.querySelectorAll(".js-open-editor").forEach((btn) => {
    if (btn !== openBtn) btn.addEventListener("click", openDrawer);
  });
  closeBtn?.addEventListener("click", closeDrawer);
  backdrop.addEventListener("click", closeDrawer);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !drawer.hidden) closeDrawer();
  });

  // Jump pills 1–6 + Expand / Collapse All
  drawer.querySelectorAll("[data-ed-jump]").forEach((pill) => {
    pill.addEventListener("click", () => {
      const target = document.getElementById(pill.dataset.edJump);
      if (!target) return;
      target.open = true;
      target.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  document.getElementById("edExpandAllBtn")?.addEventListener("click", () => {
    drawer.querySelectorAll("details.ed-section").forEach((d) => { d.open = true; });
  });

  document.getElementById("edCollapseAllBtn")?.addEventListener("click", () => {
    drawer.querySelectorAll("details.ed-section").forEach((d) => { d.open = false; });
    const body = document.getElementById("editorBody");
    if (body) body.scrollTop = 0;
  });

  // Desktop draggable resize handle on left edge of drawer
  const resizeHandle = document.getElementById("editorResizeHandle");
  if (resizeHandle) {
    let dragging = false;
    resizeHandle.addEventListener("pointerdown", (e) => {
      dragging = true;
      drawer.classList.add("is-resizing");
      resizeHandle.setPointerCapture(e.pointerId);
    });
    resizeHandle.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const newWidth = Math.min(Math.max(window.innerWidth - e.clientX, 360), Math.min(window.innerWidth - 24, 900));
      drawer.style.setProperty("--editor-w", `${newWidth}px`);
    });
    const stopDrag = () => {
      if (!dragging) return;
      dragging = false;
      drawer.classList.remove("is-resizing");
    };
    resizeHandle.addEventListener("pointerup", stopDrag);
    resizeHandle.addEventListener("pointercancel", stopDrag);
  }

  drawer.addEventListener("input", (e) => {
    const el = e.target;
    if (el.dataset.edKey) {
      state[el.dataset.edKey] = el.value;
      persistAndApply();
    } else if (el.dataset.edList) {
      const idx = Number(el.dataset.idx);
      state[el.dataset.edList][idx][el.dataset.field] = el.value;
      persistAndApply();
    }
  });

  drawer.addEventListener("change", (e) => {
    const el = e.target;
    if (el.dataset.edList && el.tagName === "SELECT") {
      const idx = Number(el.dataset.idx);
      state[el.dataset.edList][idx][el.dataset.field] = el.value;
      persistAndApply();
    }
  });

  document.getElementById("exportHtmlBtn")?.addEventListener("click", () => {
    const htmlClone = document.documentElement.cloneNode(true);
    htmlClone.setAttribute("data-view", "simple");
    htmlClone.setAttribute("data-theme", "light");
    const clonedBody = htmlClone.querySelector("body");
    if (clonedBody) clonedBody.style.overflow = "";

    // Reset view toggle buttons to simple mode
    htmlClone.querySelectorAll("[data-set-view]").forEach((btn) => {
      const isSimple = btn.getAttribute("data-set-view") === "simple";
      btn.classList.toggle("is-active", isSimple);
      btn.setAttribute("aria-pressed", String(isSimple));
    });

    // Reset project filters so all cards are visible in exported HTML
    htmlClone.querySelectorAll(".project-card[hidden]").forEach((c) => c.removeAttribute("hidden"));
    htmlClone.querySelector("#emptyFilterMsg")?.setAttribute("hidden", "");
    htmlClone.querySelectorAll(".filter-btn[data-filter]").forEach((btn) => {
      const isAll = btn.getAttribute("data-filter") === "all";
      btn.classList.toggle("is-active", isAll);
      btn.setAttribute("aria-pressed", String(isAll));
    });

    // Reset drawer, backdrop, menus, modals, toast
    const clonedDrawer = htmlClone.querySelector("#editorDrawer");
    if (clonedDrawer) {
      clonedDrawer.setAttribute("hidden", "");
      clonedDrawer.classList.remove("is-resizing");
      clonedDrawer.style.removeProperty("--editor-w");
    }
    htmlClone.querySelector("#editorBackdrop")?.setAttribute("hidden", "");
    htmlClone.querySelector("#mobileNav")?.setAttribute("hidden", "");
    htmlClone.querySelector("#toast")?.setAttribute("hidden", "");
    const clonedStatus = htmlClone.querySelector("#editorStatus");
    if (clonedStatus) clonedStatus.textContent = "แก้แล้วหน้าเว็บเปลี่ยนทันที · บันทึกอัตโนมัติ";
    htmlClone.querySelectorAll("dialog[open]").forEach((d) => d.removeAttribute("open"));
    htmlClone.querySelectorAll(".photo-frame.is-missing").forEach((frame) => {
      frame.classList.remove("is-missing");
      frame.querySelectorAll(".missing-label").forEach((lbl) => lbl.remove());
    });

    const seedClone = htmlClone.querySelector("#portfolioDataSeed");
    if (seedClone) seedClone.textContent = JSON.stringify(state).replace(/</g, "\\u003c");
    downloadFile("index.html", "<!DOCTYPE html>\n" + htmlClone.outerHTML, "text/html;charset=utf-8");

    const requiredMissing = ["fullName", "currentMajor", "gpax", "email"].filter((k) => !String(state[k] || "").trim()).length;
    showToast(
      requiredMissing > 0
        ? `ดาวน์โหลด index.html แล้ว (ยังเว้นช่องสำคัญ ${requiredMissing} ช่อง)`
        : "ดาวน์โหลด index.html พร้อมส่งแล้ว!"
    );
  });

  document.getElementById("copyPromptBtn")?.addEventListener("click", async () => {
    const skills = state.hardSkills.filter((s) => s.name.trim()).map((s) => `${s.name} (${s.level})`).join(", ") || "[ใส่ Hard Skills จริง]";
    const projs = state.projects.filter((p) => p.title.trim()).map((p, i) => `${i + 1}. ${p.title} (${p.type === "group" ? "งานกลุ่ม" : "งานเดี่ยว"}) - ${p.role || "-"}`).join("\n") || "[ใส่ผลงานจริง 2-3 ชิ้น]";
    const promptText = `Design a clean, academic, mobile-first responsive portfolio website for a vocational high school student (ปวช.2) applying for quota admission.\nTarget Audience: Academic Admissions Committee / Quota Interviewer.\nColors (max 3): Light (#F8FAFC / #0F172A / #1D4ED8) + Dark toggle (#0F172A / #F8FAFC / #60A5FA).\nFeatures: "ดูง่าย / ดูละเอียด" view toggle, Light/Dark toggle, 375px mobile responsive.\n6 Sections (NO Lorem Ipsum, NO % skill bars):\n1. Hero: ${state.fullName || "[ชื่อ-นามสกุลจริง]"}, ปวช.2 สาขา ${state.currentMajor || "[สาขา]"} (${state.schoolName || "[วิทยาลัย]"}), Goal: ยื่นโควต้าสาขา ${state.targetMajor || "[สาขาเป้าหมาย]"}\n2. About & GPAX: ${state.gpax || "[0.00]"} | ${state.bioShort || "[ประวัติย่อ]"} + Timeline ปวช.1→ปวช.2→เป้าหมาย\n3. Skills: ${skills}\n4. Projects:\n${projs}\n5. Certificates & Activities\n6. Contact: ${state.email || "[อีเมล]"} | ${state.phone || "[เบอร์โทร]"} | QR Code + quick email form`;
    const ok = await copyTextReliable(promptText);
    showToast(ok ? "คัดลอก Prompt Stitch AI แล้ว" : "ไม่สามารถคัดลอกอัตโนมัติได้");
  });

  document.getElementById("exportJsonBtn")?.addEventListener("click", () => {
    downloadFile("portfolio-data.json", JSON.stringify(state, null, 2), "application/json;charset=utf-8");
    showToast("สำรองข้อมูล JSON แล้ว");
  });

  document.getElementById("importJsonInput")?.addEventListener("change", (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        state = mergeEditorData(JSON.parse(String(reader.result)));
        persistAndApply();
        populateEditorFields();
        showToast("นำเข้าข้อมูล JSON เรียบร้อยแล้ว");
      } catch {
        showToast("ไฟล์ JSON ไม่ถูกต้อง");
      }
    };
    reader.readAsText(file, "utf-8");
    e.target.value = "";
  });

  document.getElementById("resetEditorBtn")?.addEventListener("click", () => {
    if (!confirm("ต้องการล้างข้อมูลทั้งหมดที่แก้ไขไว้หรือไม่?")) return;
    state = cloneData(DEFAULT_EDITOR_DATA);
    try { localStorage.removeItem(EDITOR_STORAGE_KEY); } catch {}
    populateEditorFields();
    applyDataToPage(state);
    showToast("ล้างข้อมูลเรียบร้อยแล้ว");
  });
}

document.addEventListener("DOMContentLoaded", () => {
  initThemeMode();
  initViewMode();
  initMobileMenu();
  initImageFallbacks();
  initActiveNav();
  initProjectFilter();
  initModals();
  initActions();
  initIntegratedEditor();
});
