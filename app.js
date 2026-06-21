/**
 * AI Spend Tracker - Main Application Script
 * Handles state management, local storage, data calculations, dynamic ledger tables,
 * dialog forms, and custom SVG visualizations.
 */

// Initialize default subscriptions list (seed data)
const defaultSubscriptions = [
  {
    id: "sub-1",
    name: "Adobe Creative Cloud",
    source: "Professor Job",
    category: "Design",
    cost: 0,
    estimatedValue: 59.99,
    cycle: "Free/Included",
    discount: "Provided by University",
    status: "Active",
    renewal: "2026-12-31",
    notes: "Full suite license including Photoshop, Illustrator, Premiere, and Firefly AI features."
  },
  {
    id: "sub-2",
    name: "Gemini Edu",
    source: "Professor Job",
    category: "Productivity",
    cost: 0,
    estimatedValue: 20.00,
    cycle: "Free/Included",
    discount: "Included in campus plan",
    status: "Active",
    renewal: "2026-09-01",
    notes: "Gemini Advanced education edition for lesson planning and research."
  },
  {
    id: "sub-3",
    name: "MS Copilot Basic",
    source: "Professor Job",
    category: "Productivity",
    cost: 0,
    estimatedValue: 5.00,
    cycle: "Free/Included",
    discount: "Provided by school",
    status: "Active",
    renewal: "2026-09-01",
    notes: "Standard Copilot integration for office productivity."
  },
  {
    id: "sub-4",
    name: "Canva Pro",
    source: "Eduvators",
    category: "Design",
    cost: 0,
    estimatedValue: 15.00,
    cycle: "Free/Included",
    discount: "Eduvators Partner Grant",
    status: "Active",
    renewal: "2026-08-15",
    notes: "Pro design workspace with AI magic edit tools."
  },
  {
    id: "sub-5",
    name: "MS 365 Copilot Enterprise",
    source: "Eduvators",
    category: "Productivity",
    cost: 0,
    estimatedValue: 30.00,
    cycle: "Free/Included",
    discount: "Paid by Eduvators",
    status: "Active",
    renewal: "2026-11-30",
    notes: "Enterprise-grade Copilot integration inside Word, Excel, and Teams."
  },
  {
    id: "sub-6",
    name: "Suno",
    source: "Personal",
    category: "Music/Audio",
    cost: 8.00,
    estimatedValue: 10.00,
    cycle: "Monthly",
    discount: "$8/mo promo price (normally $10/mo)",
    status: "Active",
    renewal: "2026-07-10",
    notes: "Audio generation for classroom video projects. Grandfathered promo discount rate."
  },
  {
    id: "sub-7",
    name: "Midjourney",
    source: "Personal",
    category: "Art/Image",
    cost: 96.00,
    estimatedValue: 8.00,
    cycle: "Annual",
    discount: "Annual billing discount",
    status: "Active",
    renewal: "2027-01-15",
    notes: "Basic annual plan for high-quality image generation."
  },
  {
    id: "sub-8",
    name: "Gemini Pro",
    source: "Personal",
    category: "Productivity",
    cost: 240.00,
    estimatedValue: 20.00,
    cycle: "Annual",
    discount: "Annual payment tier",
    status: "Active",
    renewal: "2026-12-01",
    notes: "Personal subscription for advanced reasoning tasks."
  },
  {
    id: "sub-9",
    name: "ChatGPT Pro",
    source: "Personal",
    category: "Productivity",
    cost: 240.00,
    estimatedValue: 20.00,
    cycle: "Annual",
    discount: "Plus tier annual",
    status: "Active",
    renewal: "2026-11-20",
    notes: "ChatGPT Plus/Pro annual license for general assistant needs."
  }
];

// App State
let subscriptions = [];
let activeFilters = {
  search: "",
  source: "all",
  category: "all",
  status: "all"
};

// DOM References
const elements = {
  monthlySpend: document.getElementById("val-monthly-spend"),
  annualSpend: document.getElementById("val-annual-spend"),
  coveredMonthly: document.getElementById("val-covered-monthly"),
  coveredAnnual: document.getElementById("val-covered-annual"),
  activeCount: document.getElementById("val-active-count"),
  totalCount: document.getElementById("val-total-count"),
  
  // Ledger
  tbody: document.getElementById("ledger-tbody"),
  emptyState: document.getElementById("table-empty-state"),
  
  // Controls
  btnAddSub: document.getElementById("btn-add-subscription"),
  searchInput: document.getElementById("search-input"),
  filterSource: document.getElementById("filter-source"),
  filterCategory: document.getElementById("filter-category"),
  filterStatus: document.getElementById("filter-status"),
  
  // Dialog / Form
  dialog: document.getElementById("sub-dialog"),
  dialogTitle: document.getElementById("dialog-title"),
  form: document.getElementById("sub-form"),
  formSubId: document.getElementById("form-sub-id"),
  formName: document.getElementById("form-name"),
  formSource: document.getElementById("form-source"),
  formCategory: document.getElementById("form-category"),
  formCycle: document.getElementById("form-cycle"),
  formCost: document.getElementById("form-cost"),
  lblFormCost: document.getElementById("lbl-form-cost"),
  formDiscount: document.getElementById("form-discount"),
  formStatus: document.getElementById("form-status"),
  formRenewal: document.getElementById("form-renewal"),
  formNotes: document.getElementById("form-notes"),
  btnCancel: document.getElementById("btn-cancel-dialog"),
  
  // Visualizations
  donutChart: document.getElementById("category-donut-chart"),
  donutCenterVal: document.getElementById("donut-center-val"),
  donutSlicesGroup: document.getElementById("donut-slices-group"),
  categoryLegend: document.getElementById("category-legend"),
  sourceBarChart: document.getElementById("source-bar-chart"),
  tooltip: document.getElementById("chart-tooltip")
};

// Categories list for dynamic updates
const categories = ["Productivity", "Design", "Art/Image", "Music/Audio", "Coding", "Other"];

// HSL hues for categories to ensure colorful visual harmony
const categoryColors = {
  "Productivity": "hsl(215 80% 60%)",
  "Design": "hsl(290 75% 65%)",
  "Art/Image": "hsl(35 90% 55%)",
  "Music/Audio": "hsl(330 85% 60%)",
  "Coding": "hsl(160 80% 45%)",
  "Other": "hsl(200 15% 60%)"
};

// ==========================================================================
// Initialization & Data Loading
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  loadData();
  setupEventListeners();
  populateCategoryFilters();
  updateDashboard();
});

function loadData() {
  const stored = localStorage.getItem("ai_spend_tracker_subs");
  if (stored) {
    try {
      subscriptions = JSON.parse(stored);
    } catch (e) {
      console.error("Error parsing stored subscriptions, resetting to default", e);
      subscriptions = [...defaultSubscriptions];
    }
  } else {
    subscriptions = [...defaultSubscriptions];
    saveData();
  }
}

function saveData() {
  localStorage.setItem("ai_spend_tracker_subs", JSON.stringify(subscriptions));
}

// Populate the Category dropdown filter with active tags
function populateCategoryFilters() {
  elements.filterCategory.innerHTML = `<option value="all">All Categories</option>`;
  categories.forEach(cat => {
    const opt = document.createElement("option");
    opt.value = cat;
    opt.textContent = cat;
    elements.filterCategory.appendChild(opt);
  });
}

// ==========================================================================
// Event Handlers Setup
// ==========================================================================
function setupEventListeners() {
  // Filters
  elements.searchInput.addEventListener("input", (e) => {
    activeFilters.search = e.target.value.toLowerCase();
    renderLedger();
  });
  
  elements.filterSource.addEventListener("change", (e) => {
    activeFilters.source = e.target.value;
    renderLedger();
  });
  
  elements.filterCategory.addEventListener("change", (e) => {
    activeFilters.category = e.target.value;
    renderLedger();
  });
  
  elements.filterStatus.addEventListener("change", (e) => {
    activeFilters.status = e.target.value;
    renderLedger();
  });
  
  // Dialog show & hide
  elements.btnAddSub.addEventListener("click", () => showDialog());
  elements.btnCancel.addEventListener("click", () => elements.dialog.close());
  
  // Close dialog on close button click
  const btnClose = elements.dialog.querySelector(".btn-close-dialog");
  if (btnClose) {
    btnClose.addEventListener("click", () => elements.dialog.close());
  }

  // Dynamic cost label based on source
  elements.formSource.addEventListener("change", handleFormSourceChange);
  
  // Form submission
  elements.form.addEventListener("submit", handleFormSubmit);
}

// Update the cost field description and defaults depending on selected source
function handleFormSourceChange() {
  const source = elements.formSource.value;
  if (source === "Personal") {
    elements.lblFormCost.textContent = "Cost ($) *";
    elements.formCycle.value = "Monthly";
    if (parseFloat(elements.formCost.value) === 0) {
      elements.formCost.value = "20.00";
    }
  } else {
    elements.lblFormCost.textContent = "Equivalent Monthly Value ($) *";
    elements.formCycle.value = "Free/Included";
    if (parseFloat(elements.formCost.value) === 20 || parseFloat(elements.formCost.value) === 0) {
      elements.formCost.value = "15.00"; // default value suggestion for employer tools
    }
  }
}

// ==========================================================================
// Core Calculations
// ==========================================================================
function calculateMetrics() {
  let personalMonthly = 0;
  let personalAnnual = 0;
  let coveredMonthly = 0;
  let activeCount = 0;
  
  subscriptions.forEach(sub => {
    if (sub.status !== "Active") return;
    activeCount++;
    
    // Convert costs/values to numeric
    const cost = parseFloat(sub.cost) || 0;
    const estVal = parseFloat(sub.estimatedValue) || 0;
    
    if (sub.source === "Personal") {
      if (sub.cycle === "Monthly") {
        personalMonthly += cost;
        personalAnnual += (cost * 12);
      } else if (sub.cycle === "Annual") {
        personalMonthly += (cost / 12);
        personalAnnual += cost;
      }
    } else {
      // Employer covered savings
      coveredMonthly += estVal;
    }
  });

  return {
    personalMonthly,
    personalAnnual,
    coveredMonthly,
    coveredAnnual: coveredMonthly * 12,
    activeCount,
    totalCount: subscriptions.length
  };
}

// ==========================================================================
// Dashboard Update Orchestrator
// ==========================================================================
function updateDashboard() {
  const metrics = calculateMetrics();
  
  // Update Cards
  elements.monthlySpend.textContent = formatCurrency(metrics.personalMonthly);
  elements.annualSpend.textContent = formatCurrency(metrics.personalAnnual);
  elements.coveredMonthly.textContent = formatCurrency(metrics.coveredMonthly);
  elements.coveredAnnual.textContent = `Saving ${formatCurrency(metrics.coveredAnnual)}/yr`;
  elements.activeCount.textContent = metrics.activeCount;
  elements.totalCount.textContent = `${metrics.totalCount} tools cataloged`;
  
  // Render Dynamic Items
  renderLedger();
  renderDonutChart(metrics.personalMonthly);
  renderBarChart();
}

function formatCurrency(val) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD"
  }).format(val);
}

// ==========================================================================
// Ledger Table Rendering
// ==========================================================================
function renderLedger() {
  const filtered = subscriptions.filter(sub => {
    // Search match
    const nameMatch = sub.name.toLowerCase().includes(activeFilters.search);
    const notesMatch = (sub.notes || "").toLowerCase().includes(activeFilters.search);
    const searchMatch = nameMatch || notesMatch;
    
    // Source match
    const sourceMatch = activeFilters.source === "all" || sub.source === activeFilters.source;
    
    // Category match
    const catMatch = activeFilters.category === "all" || sub.category === activeFilters.category;
    
    // Status match
    const statusMatch = activeFilters.status === "all" || sub.status === activeFilters.status;
    
    return searchMatch && sourceMatch && catMatch && statusMatch;
  });

  // Sort by Funding Source, then name
  filtered.sort((a, b) => {
    if (a.source !== b.source) return a.source.localeCompare(b.source);
    return a.name.localeCompare(b.name);
  });

  elements.tbody.innerHTML = "";
  
  if (filtered.length === 0) {
    elements.emptyState.classList.remove("hidden");
    return;
  }
  
  elements.emptyState.classList.add("hidden");

  filtered.forEach(sub => {
    const tr = document.createElement("tr");
    
    // Badge Styles
    const sourceClass = sub.source === "Personal" ? "source-personal" 
                      : sub.source === "Professor Job" ? "source-prof" : "source-eduvators";
    
    const statusClass = sub.status === "Active" ? "status-active" : "status-inactive";
    
    // Cost formatting depending on type
    let costDisplay = "";
    if (sub.source === "Personal") {
      costDisplay = sub.cycle === "Monthly" 
        ? `<strong>${formatCurrency(sub.cost)}</strong><span class="metric-sub">/mo</span>`
        : `<strong>${formatCurrency(sub.cost)}</strong><span class="metric-sub">/yr</span>`;
    } else {
      costDisplay = `<strong>$0.00</strong><br><span class="metric-sub">${formatCurrency(sub.estimatedValue)}/mo val</span>`;
    }

    // Savings Tag / Discount label
    let savingsDetails = sub.discount || "";
    if (sub.notes && sub.notes.trim().length > 0) {
      if (savingsDetails) savingsDetails += " — ";
      savingsDetails += sub.notes;
    }
    
    tr.innerHTML = `
      <td>
        <div class="app-info-cell">
          <span class="app-name-display">${escapeHTML(sub.name)}</span>
          <span class="app-notes-sub">${escapeHTML(sub.category)}</span>
        </div>
      </td>
      <td>
        <span class="badge category-badge">${escapeHTML(sub.category)}</span>
      </td>
      <td>
        <span class="badge ${sourceClass}">${escapeHTML(sub.source)}</span>
      </td>
      <td>
        <div class="cost-display-cell">
          ${costDisplay}
        </div>
      </td>
      <td>
        <span class="cycle-display">${escapeHTML(sub.cycle)}</span>
      </td>
      <td>
        <span class="app-notes-sub" style="max-width: 250px; display: block; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${escapeHTML(savingsDetails)}">
          ${escapeHTML(savingsDetails || "No notes")}
        </span>
      </td>
      <td>
        <span class="badge ${statusClass}">${escapeHTML(sub.status)}</span>
      </td>
      <td class="text-right">
        <div class="actions-cell">
          <button type="button" class="btn-action-edit" data-id="${sub.id}" title="Edit subscription">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"></path>
              <path d="M18.5 2.5a2.121 2.121 0 1 1 3 3L12 15l-4 1 1-4 9.5-9.5z"></path>
            </svg>
          </button>
          <button type="button" class="btn-action-delete" data-id="${sub.id}" title="Delete subscription">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <polyline points="3 6 5 6 21 6"></polyline>
              <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path>
              <line x1="10" y1="11" x2="10" y2="17"></line>
              <line x1="14" y1="11" x2="14" y2="17"></line>
            </svg>
          </button>
        </div>
      </td>
    `;
    
    // Bind action events
    tr.querySelector(".btn-action-edit").addEventListener("click", () => editSubscription(sub.id));
    tr.querySelector(".btn-action-delete").addEventListener("click", () => deleteSubscription(sub.id));
    
    elements.tbody.appendChild(tr);
  });
}

function escapeHTML(str) {
  if (!str) return "";
  return str.replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#039;");
}

// ==========================================================================
// Custom Dynamic Donut Chart Generator (SVG)
// ==========================================================================
function renderDonutChart(totalPersonalSpend) {
  elements.donutSlicesGroup.innerHTML = "";
  elements.categoryLegend.innerHTML = "";
  
  if (totalPersonalSpend <= 0) {
    // Show empty placeholder ring
    const ring = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    ring.setAttribute("cx", "50");
    ring.setAttribute("cy", "50");
    ring.setAttribute("r", "40");
    ring.setAttribute("fill", "transparent");
    ring.setAttribute("stroke", "var(--border-color)");
    ring.setAttribute("stroke-width", "8");
    elements.donutSlicesGroup.appendChild(ring);
    
    elements.donutCenterVal.textContent = "$0.00";
    elements.categoryLegend.innerHTML = `<div class="legend-item"><span class="legend-dot" style="background: var(--text-muted)"></span> No active personal spend</div>`;
    return;
  }

  // Calculate monthly personal spend by category
  const categoryTotals = {};
  categories.forEach(cat => categoryTotals[cat] = 0);
  
  subscriptions.forEach(sub => {
    if (sub.status !== "Active" || sub.source !== "Personal") return;
    const cost = parseFloat(sub.cost) || 0;
    if (sub.cycle === "Monthly") {
      categoryTotals[sub.category] += cost;
    } else if (sub.cycle === "Annual") {
      categoryTotals[sub.category] += (cost / 12);
    }
  });

  // Calculate slices
  let accumulatedAngle = 0;
  const radius = 40;
  const circumference = 2 * Math.PI * radius; // ~251.327
  
  elements.donutCenterVal.textContent = formatCurrency(totalPersonalSpend);

  // Filter to categories that have spend
  const activeSlices = categories
    .map(cat => ({ category: cat, amount: categoryTotals[cat] }))
    .filter(item => item.amount > 0);

  activeSlices.forEach((slice) => {
    const percentage = (slice.amount / totalPersonalSpend) * 100;
    const sliceLength = (percentage / 100) * circumference;
    const offset = circumference - accumulatedAngle;
    
    const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
    circle.setAttribute("class", "donut-slice");
    circle.setAttribute("cx", "50");
    circle.setAttribute("cy", "50");
    circle.setAttribute("r", radius.toString());
    circle.setAttribute("stroke", categoryColors[slice.category]);
    circle.setAttribute("stroke-dasharray", `${sliceLength} ${circumference - sliceLength}`);
    circle.setAttribute("stroke-dashoffset", offset.toString());
    
    // Add custom interactivity variables
    circle.style.setProperty("--slice-color", categoryColors[slice.category]);
    
    // Tooltip event handlers
    circle.addEventListener("mouseenter", (e) => {
      showTooltip(e, `<strong>${slice.category}</strong>: ${formatCurrency(slice.amount)}/mo (${percentage.toFixed(1)}%)`);
      elements.donutCenterVal.textContent = formatCurrency(slice.amount);
      document.querySelector(".donut-center-label").textContent = slice.category;
    });
    
    circle.addEventListener("mouseleave", () => {
      hideTooltip();
      elements.donutCenterVal.textContent = formatCurrency(totalPersonalSpend);
      document.querySelector(".donut-center-label").textContent = "Total Spend";
    });
    
    elements.donutSlicesGroup.appendChild(circle);
    accumulatedAngle += sliceLength;
  });

  // Render Legend
  categories.forEach(cat => {
    const amount = categoryTotals[cat];
    if (amount > 0) {
      const pct = ((amount / totalPersonalSpend) * 100).toFixed(0);
      const legendItem = document.createElement("div");
      legendItem.className = "legend-item";
      legendItem.innerHTML = `
        <span class="legend-dot" style="background-color: ${categoryColors[cat]}"></span>
        <span>${cat} <span class="metric-sub">(${pct}%)</span></span>
        <span class="legend-val">${formatCurrency(amount)}/mo</span>
      `;
      elements.categoryLegend.appendChild(legendItem);
    }
  });
}

// ==========================================================================
// Custom Dynamic Bar Chart (Funding Source comparison)
// ==========================================================================
function renderBarChart() {
  elements.sourceBarChart.innerHTML = "";
  
  const sources = ["Personal", "Professor Job", "Eduvators"];
  const sourceData = {};
  
  sources.forEach(src => {
    sourceData[src] = { personalPaid: 0, coveredSavings: 0 };
  });

  // Aggregate monthly values
  subscriptions.forEach(sub => {
    if (sub.status !== "Active") return;
    const cost = parseFloat(sub.cost) || 0;
    const val = parseFloat(sub.estimatedValue) || 0;
    
    if (sub.source === "Personal") {
      const monthlyEquivalent = sub.cycle === "Monthly" ? cost : (cost / 12);
      sourceData["Personal"].personalPaid += monthlyEquivalent;
    } else {
      sourceData[sub.source].coveredSavings += val;
    }
  });

  // Find max value to calibrate 100% width
  let maxVal = 20; // safe baseline
  sources.forEach(src => {
    const total = sourceData[src].personalPaid + sourceData[src].coveredSavings;
    if (total > maxVal) maxVal = total;
  });

  // Generate bar DOM
  sources.forEach(src => {
    const data = sourceData[src];
    const total = data.personalPaid + data.coveredSavings;
    
    const personalPct = (data.personalPaid / maxVal) * 100;
    const coveredPct = (data.coveredSavings / maxVal) * 100;
    const displayTotal = total > 0 ? formatCurrency(total) + "/mo" : "$0.00";
    
    const row = document.createElement("div");
    row.className = "bar-row";
    row.innerHTML = `
      <div class="bar-label-group">
        <span class="bar-source-name">${src}</span>
        <span class="bar-source-value">${displayTotal}</span>
      </div>
      <div class="bar-track" tabindex="0">
        <div class="bar-segment personal" style="width: ${personalPct}%" data-tooltip="Personal Paid: ${formatCurrency(data.personalPaid)}/mo"></div>
        <div class="bar-segment covered" style="width: ${coveredPct}%" data-tooltip="Covered Value: ${formatCurrency(data.coveredSavings)}/mo"></div>
      </div>
    `;

    // Add tooltips to segments
    row.querySelectorAll(".bar-segment").forEach(seg => {
      seg.addEventListener("mouseenter", (e) => {
        if (parseFloat(seg.style.width) > 0) {
          showTooltip(e, seg.dataset.tooltip);
        }
      });
      seg.addEventListener("mouseleave", hideTooltip);
    });

    elements.sourceBarChart.appendChild(row);
  });
}

// ==========================================================================
// Tooltip system
// ==========================================================================
function showTooltip(e, text) {
  elements.tooltip.innerHTML = text;
  elements.tooltip.classList.remove("hidden");
  positionTooltip(e);
}

function positionTooltip(e) {
  const x = e.clientX || e.pageX;
  const y = e.clientY || e.pageY;
  elements.tooltip.style.left = `${x + 12}px`;
  elements.tooltip.style.top = `${y - 12}px`;
}

function hideTooltip() {
  elements.tooltip.classList.add("hidden");
}

// Ensure tooltip tracks mouse
document.addEventListener("mousemove", (e) => {
  if (!elements.tooltip.classList.contains("hidden")) {
    positionTooltip(e);
  }
});

// ==========================================================================
// Modal Dialog & CRUD Actions
// ==========================================================================
function showDialog(editId = null) {
  elements.form.reset();
  
  if (editId) {
    // EDIT MODE
    const sub = subscriptions.find(s => s.id === editId);
    if (!sub) return;
    
    elements.dialogTitle.textContent = "Edit Subscription";
    elements.formSubId.value = sub.id;
    elements.formName.value = sub.name;
    elements.formSource.value = sub.source;
    elements.formCategory.value = sub.category;
    elements.formCycle.value = sub.cycle;
    
    // Cost value toggles depending on personal vs covered
    elements.formCost.value = sub.source === "Personal" ? sub.cost : sub.estimatedValue;
    elements.formDiscount.value = sub.discount || "";
    elements.formStatus.value = sub.status;
    elements.formRenewal.value = sub.renewal || "";
    elements.formNotes.value = sub.notes || "";
    
    handleFormSourceChange();
  } else {
    // ADD MODE
    elements.dialogTitle.textContent = "Add Subscription";
    elements.formSubId.value = "";
    elements.formCost.value = "20.00";
    elements.formStatus.value = "Active";
    
    // Set modern placeholder renewal date (e.g. today + 1 month)
    const today = new Date();
    today.setMonth(today.getMonth() + 1);
    elements.formRenewal.value = today.toISOString().split("T")[0];
    
    handleFormSourceChange();
  }
  
  elements.dialog.showModal();
}

function editSubscription(id) {
  showDialog(id);
}

function deleteSubscription(id) {
  const sub = subscriptions.find(s => s.id === id);
  if (!sub) return;
  
  if (confirm(`Are you sure you want to delete "${sub.name}" from your tracker?`)) {
    subscriptions = subscriptions.filter(s => s.id !== id);
    saveData();
    updateDashboard();
  }
}

function handleFormSubmit(e) {
  e.preventDefault();
  
  const id = elements.formSubId.value;
  const name = elements.formName.value.trim();
  const source = elements.formSource.value;
  const category = elements.formCategory.value;
  const cycle = elements.formCycle.value;
  const rawCost = parseFloat(elements.formCost.value) || 0;
  const discount = elements.formDiscount.value.trim();
  const status = elements.formStatus.value;
  const renewal = elements.formRenewal.value;
  const notes = elements.formNotes.value.trim();
  
  // Custom validation values
  let cost = 0;
  let estimatedValue = 0;
  
  if (source === "Personal") {
    cost = rawCost;
    // Derive monthly value for personal charts
    estimatedValue = cycle === "Monthly" ? rawCost : (rawCost / 12);
  } else {
    cost = 0; // free out-of-pocket
    estimatedValue = rawCost; // the input contains equivalent monthly market value
  }

  if (id) {
    // Update existing subscription
    const index = subscriptions.findIndex(s => s.id === id);
    if (index !== -1) {
      subscriptions[index] = {
        ...subscriptions[index],
        name, source, category, cycle, cost, estimatedValue, discount, status, renewal, notes
      };
    }
  } else {
    // Add new subscription
    const newSub = {
      id: "sub-" + Date.now(),
      name, source, category, cycle, cost, estimatedValue, discount, status, renewal, notes
    };
    subscriptions.push(newSub);
  }
  
  saveData();
  updateDashboard();
  elements.dialog.close();
}
