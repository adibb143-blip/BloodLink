// --- Firebase Configuration & Initialization ---
const firebaseConfig = {
  apiKey: "AIzaSyBcTSGLgQdMGM6y-7g1kDzZpsbwmkxG3C0",
  authDomain: "bloodlink-224d8.firebaseapp.com",
  projectId: "bloodlink-224d8",
  storageBucket: "bloodlink-224d8.firebasestorage.app",
  messagingSenderId: "224523652380",
  appId: "1:224523652380:web:550279b1f8cdcffe5efed9",
  measurementId: "G-JTEWHEDZK6"
};

// Initialize Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}
const auth = firebase.auth();

// Global variable to store confirmation status
let confirmationResult = null;

// Initialize reCAPTCHA when the window loads
window.onload = function () {
  window.recaptchaVerifier = new firebase.auth.RecaptchaVerifier('recaptcha-container', {
    'size': 'invisible',
    'callback': (response) => {
      // reCAPTCHA solved
    }
  });
  // Render it explicitly and store widgetId
  window.recaptchaVerifier.render().then((widgetId) => {
    window.recaptchaWidgetId = widgetId;
  });
};

// --- Data Mocking ---

// Mock Hospitals for Auto-complete
const hospitalsList = [
  // Lahore (Govt & Private)
  "Mayo Hospital, Lahore",
  "Jinnah Hospital, Lahore",
  "Services Hospital, Lahore",
  "Sir Ganga Ram Hospital, Lahore",
  "Shaikh Zayed Hospital, Lahore",
  "Lahore General Hospital, Lahore",
  "Children's Hospital, Lahore",
  "Punjab Institute of Cardiology (PIC), Lahore",
  "Shaukat Khanum Memorial Cancer Hospital, Lahore",
  "Doctors Hospital & Medical Center, Lahore",
  "National Hospital & Medical Centre, Lahore",
  "Hameed Latif Hospital, Lahore",

  // Karachi (Govt & Private)
  "Jinnah Postgraduate Medical Centre (JPMC), Karachi",
  "Civil Hospital (Dr. Ruth K. M. Pfau Hospital), Karachi",
  "Agha Khan University Hospital, Karachi",
  "Liaquat National Hospital, Karachi",
  "Indus Hospital, Karachi",
  "Ziauddin Hospital, Karachi",
  "South City Hospital, Karachi",
  "Sindh Institute of Urology and Transplantation (SIUT), Karachi",
  "National Institute of Cardiovascular Diseases (NICVD), Karachi",
  "Patel Hospital, Karachi",

  // Islamabad & Rawalpindi (Govt & Private)
  "Pakistan Institute of Medical Sciences (PIMS), Islamabad",
  "Polyclinic Hospital, Islamabad",
  "Shifa International Hospital, Islamabad",
  "Quaid-e-Azam International Hospital, Islamabad",
  "Maroof International Hospital, Islamabad",
  "Holy Family Hospital, Rawalpindi",
  "Benazir Bhutto Hospital, Rawalpindi",
  "District Headquarters (DHQ) Hospital, Rawalpindi",
  "Rawalpindi Institute of Cardiology (RIC), Rawalpindi",
  "Armed Forces Institute of Cardiology (AFIC), Rawalpindi",

  // Faisalabad (Govt & Private)
  "Allied Hospital, Faisalabad",
  "DHQ Hospital, Faisalabad",
  "Faisalabad Institute of Cardiology (FIC), Faisalabad",
  "Aziz Fatimah Hospital, Faisalabad",
  "Mujahid Hospital, Faisalabad",

  // Multan (Govt & Private)
  "Nishtar Hospital, Multan",
  "Chaudhry Pervaiz Elahi Institute of Cardiology, Multan",
  "Children's Complex Hospital, Multan",
  "Ibn-e-Siena Hospital, Multan",
  "City Hospital, Multan",

  // Peshawar (Govt & Private)
  "Lady Reading Hospital (LRH), Peshawar",
  "Hayatabad Medical Complex (HMC), Peshawar",
  "Khyber Teaching Hospital (KTH), Peshawar",
  "Rehman Medical Institute (RMI), Peshawar",
  "Northwest General Hospital, Peshawar",
  "Shaukat Khanum Memorial Cancer Hospital, Peshawar",

  // Quetta (Govt & Private)
  "Bolan Medical Complex Hospital (BMCH), Quetta",
  "Civil Hospital, Quetta",
  "Fatima Jinnah General and Chest Hospital, Quetta",
  "Sheikh Zayed Hospital, Quetta",
  "Akreem Hospital, Quetta",

  // Gujranwala
  "DHQ Hospital, Gujranwala",
  "Fazal Centre Hospital, Gujranwala",

  // Hyderabad
  "Liaquat University Hospital (LUH), Hyderabad",
  "Rajputana Hospital, Hyderabad"
];

// Mock Donors Data
let storedDonors = JSON.parse(localStorage.getItem('bloodLinkDonors'));
const mockDonors = storedDonors || [
  { id: 1, name: "Ali Ahmed", bloodGroup: "A+", location: "Mayo Hospital, Lahore", phone: "0300-1234567", available: true },
  { id: 2, name: "Fatima Khan", bloodGroup: "O+", location: "Mayo Hospital, Lahore", phone: "0333-7654321", available: true },
  { id: 3, name: "Usman Tariq", bloodGroup: "A+", location: "Jinnah Hospital, Lahore", phone: "0321-9876543", available: false },
  { id: 4, name: "Ayesha Bibi", bloodGroup: "B+", location: "Agha Khan University Hospital, Karachi", phone: "0312-3456789", available: true },
  { id: 5, name: "Zainab Ali", bloodGroup: "A-", location: "Agha Khan University Hospital, Karachi", phone: "0300-0001112", available: true },
  { id: 6, name: "Bilal Shafiq", bloodGroup: "O-", location: "PIMS Hospital, Islamabad", phone: "0345-6667778", available: true },
  { id: 7, name: "Sana Mir", bloodGroup: "AB+", location: "Mayo Hospital, Lahore", phone: "0301-2223334", available: true },
  { id: 8, name: "Hassan Raza", bloodGroup: "A+", location: "Civil Hospital, Karachi", phone: "0334-5556667", available: true }
];

// Current Donor State (If logged in)
let currentDonor = null;

// --- Navigation Logic ---

// Global variables for Map
let map = null;
let markersLayer = null;

// --- Random Hadith Generator ---
const hAhadithList = [
  {
    arabic: "مَنْ نَفَّسَ عَنْ مُؤْمِنٍ كُرْبَةً مِنْ كُرَبِ الدُّنْيَا نَفَّسَ اللَّهُ عَنْهُ كُرْبَةً مِنْ كُرَبِ يَوْمِ الْقِيَامَةِ",
    urdu: "جو شخص کسی مومن کی دنیاوی تکالیف میں سے کوئی تکلیف دور کرے گا، اللہ تعالیٰ قیامت کے دن اس کی تکالیف میں سے کوئی تکلیف دور فرمائے گا۔",
    english: "Whoever relieves a believer's distress of the distressful aspects of this world, Allah will rescue him from a difficulty of the difficulties of the Hereafter.",
    ref: "Sahih Muslim 2699"
  },
  {
    arabic: "خَيْرُ النَّاسِ أَنْفَعُهُمْ لِلنَّاسِ",
    urdu: "لوگوں میں سب سے بہتر وہ ہے جو لوگوں کے لیے سب سے زیادہ فائدہ مند ہو۔",
    english: "The best of people are those that bring most benefit to the rest of mankind.",
    ref: "Al-Mu'jam Al-Awsat 5937"
  },
  {
    arabic: "وَاللَّهُ فِي عَوْنِ الْعَبْدِ مَا كَانَ الْعَبْدُ فِي عَوْنِ أَخِيهِ",
    urdu: "اللہ اپنے بندے کی مدد کرتا رہتا ہے جب تک بندہ اپنے بھائی کی مدد میں لگا رہتا ہے۔",
    english: "Allah helps His slave as long as he helps his brother.",
    ref: "Sahih Muslim 2699"
  },
  {
    arabic: "ارْحَمُوا مَنْ فِي الْأَرْضِ يَرْحَمْكُمْ مَنْ فِي السَّمَاءِ",
    urdu: "تم زمین والوں پر رحم کرو، آسمان والا تم پر رحم فرمائے گا۔",
    english: "Have mercy on those on the earth, and the One in heaven will have mercy on you.",
    ref: "Sunan al-Tirmidhi 1924"
  },
  {
    arabic: "مَنْ عَادَ مَرِيضًا أَوْ زَارَ أَخًا لَهُ فِي اللَّهِ نَادَاهُ مُنَادٍ أَنْ طِبْتَ وَطَابَ مَمْشَاكَ وَتَبَوَّأْتَ مِنَ الْجَنَّةِ مَنْزِلًا",
    urdu: "جو شخص کسی بیمار کی عیادت کرتا ہے، یا اللہ کی رضا کے لئے اپنے کسی بھائی سے ملنے جاتا ہے، تو ایک منادی (فرشتہ) پکار کر کہتا ہے کہ: تم خوش رہو، تمہارا چلنا مبارک ہو، اور تم نے جنت میں ایک ٹھکانہ بنا لیا۔",
    english: "Whoever visits a sick person or visits a brother in Islam, a caller cries out to him: 'May you be happy, may your walking be blessed, and may you occupy a dignified position in Paradise'.",
    ref: "Sunan Ibn Majah 1443"
  }
];

function updateRandomHadith() {
  const randomIndex = Math.floor(Math.random() * hAhadithList.length);
  const selectedHadith = hAhadithList[randomIndex];

  const arabicEl = document.getElementById("hadith-arabic");
  const urduEl = document.getElementById("hadith-urdu");
  const englishEl = document.getElementById("hadith-english");
  const refEl = document.getElementById("hadith-ref");

  if (arabicEl && urduEl && englishEl && refEl) {
    arabicEl.innerText = `"${selectedHadith.arabic}"`;
    urduEl.innerText = `"${selectedHadith.urdu}"`;
    englishEl.innerText = `"${selectedHadith.english}"`;
    refEl.innerText = `— ${selectedHadith.ref}`;
  }
}

// Ensure first random load
updateRandomHadith();

function navigateTo(viewId) {
  // Hide all views
  document.querySelectorAll('.view').forEach(view => {
    view.classList.remove('active');
  });

  // Show target view
  document.getElementById(`${viewId}-view`).classList.add('active');

  // If navigating to dashboard and not logged in, show login form instead
  if (viewId === 'dashboard' && !currentDonor) {
    document.getElementById('dashboard-view').classList.remove('active');
    document.getElementById('login-view').classList.add('active');
  }
}

// --- Login Logic ---

function showLogin() {
  navigateTo('login');
}

function handleLogin(e) {
  e.preventDefault();
  const phone = document.getElementById("loginPhone").value;

  // Find donor by phone
  const existingDonor = mockDonors.find(d => d.phone === phone);

  if (existingDonor) {
    currentDonor = existingDonor;
    document.getElementById("nav-dashboard-container").classList.remove("hidden");
    document.getElementById("auth-buttons-nav").classList.add("hidden");
    document.getElementById("dash-name").innerText = currentDonor.name;
    document.getElementById("availabilityToggle").checked = currentDonor.available;
    updateDashboardUI();
    navigateTo("dashboard");
  } else {
    alert("Account not found with this phone number. Please register first.");
  }
}

function handleLogout() {
  currentDonor = null;
  document.getElementById("nav-dashboard-container").classList.add("hidden");
  document.getElementById("auth-buttons-nav").classList.remove("hidden");
  navigateTo("home");
}

// --- Hospital Auto-complete Logic ---

const hospitalInput = document.getElementById("hospitalSearch");
const autocompleteList = document.getElementById("hospital-autocomplete-list");

hospitalInput.addEventListener("input", function () {
  const val = this.value.toLowerCase();
  autocompleteList.innerHTML = "";

  if (!val) {
    autocompleteList.classList.add("hidden");
    return;
  }

  autocompleteList.classList.remove("hidden");

  const matches = hospitalsList.filter(h => h.toLowerCase().includes(val));

  matches.forEach(match => {
    const item = document.createElement("div");
    // Bold matching part naively
    item.innerHTML = match;
    item.addEventListener("click", function () {
      hospitalInput.value = match;
      autocompleteList.innerHTML = "";
      autocompleteList.classList.add("hidden");
    });
    autocompleteList.appendChild(item);
  });

  if (matches.length === 0) {
    const noItem = document.createElement("div");
    noItem.textContent = "No hospitals found. Try another keywords.";
    noItem.style.color = "#6b7280";
    autocompleteList.appendChild(noItem);
  }
});

// Hide autocomplete on outside click
document.addEventListener("click", function (e) {
  if (e.target !== hospitalInput) {
    autocompleteList.classList.add("hidden");
  }
});

// --- Search Logic ---

function handleSearch() {
  const hospital = document.getElementById("hospitalSearch").value;
  const bloodGroup = document.getElementById("bloodGroupSearch").value;

  if (!hospital || !bloodGroup) {
    alert("Please select both a Hospital/Location and a Blood Group.");
    return;
  }

  const resultsArea = document.getElementById("search-results-area");
  const resultsList = document.getElementById("donor-results-list");

  resultsList.innerHTML = ""; // clear previous
  resultsArea.classList.remove("hidden");

  // Map Logic - Determine Coordinates
  let lat = 31.5204; // Default to Lahore
  let lng = 74.3587;
  const hLower = hospital.toLowerCase();

  if (hLower.includes("karachi")) { lat = 24.8607; lng = 67.0011; }
  else if (hLower.includes("islamabad")) { lat = 33.6844; lng = 73.0479; }
  else if (hLower.includes("rawalpindi")) { lat = 33.5909; lng = 73.0535; }
  else if (hLower.includes("faisalabad")) { lat = 31.4181; lng = 73.0776; }
  else if (hLower.includes("multan")) { lat = 30.1978; lng = 71.4697; }
  else if (hLower.includes("peshawar")) { lat = 34.0151; lng = 71.5805; }
  else if (hLower.includes("quetta")) { lat = 30.1798; lng = 66.9750; }
  else if (hLower.includes("gujranwala")) { lat = 32.1617; lng = 74.1883; }
  else if (hLower.includes("hyderabad")) { lat = 25.3960; lng = 68.3772; }

  // Initialize map if it doesn't exist
  if (!map) {
    map = L.map('map').setView([lat, lng], 11);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '© OpenStreetMap'
    }).addTo(map);
    markersLayer = L.featureGroup().addTo(map);
  } else {
    map.setView([lat, lng], 11);
    markersLayer.clearLayers();
  }

  // Allow map to render properly within hidden div transition
  setTimeout(() => map.invalidateSize(), 150);

  // Draw 15km radius circle around the hospital center
  L.circle([lat, lng], {
    color: '#ff3b5c',
    fillColor: '#ff3b5c',
    fillOpacity: 0.1,
    radius: 15000 // 15km
  }).bindPopup(`<b>${hospital}</b><br>Search Area (15km)`).addTo(markersLayer);

  // Filter donors: Exact blood group, available=true, and location matching
  const filteredDonors = mockDonors.filter(d => {
    if (!d.available || d.bloodGroup !== bloodGroup) return false;

    const dLoc = d.location.toLowerCase().trim();
    if (!dLoc) return false;

    const hLower = hospital.toLowerCase();
    const hNamePart = hospital.split(",")[0].toLowerCase().trim();
    const hCityPart = hospital.split(",")[1] ? hospital.split(",")[1].toLowerCase().trim() : "";

    // Match if user's location (like "Karachi") is in "Agha Khan, Karachi" 
    // OR if "Agha Khan" is in the user's location.
    return hLower.includes(dLoc) || dLoc.includes(hNamePart) || (hCityPart && dLoc.includes(hCityPart));
  });

  if (filteredDonors.length === 0) {
    resultsList.innerHTML = `<p class="text-center text-muted" style="padding:2rem;">No nearby available donors found for ${bloodGroup} near ${hospital}.<br>Please try expanding your search or selecting a different hospital.</p>`;
    return;
  }

  filteredDonors.forEach(donor => {
    // Generate pseudo-random coordinates within ~10km radius of the hospital to scatter map markers
    // 0.1 degrees is roughly 11km. So random +/- 0.08 for scatter
    const dLat = lat + (Math.random() - 0.5) * 0.15;
    const dLng = lng + (Math.random() - 0.5) * 0.15;

    // Add donor marker to map
    const markerHtml = `<div style="text-align:center;">
        <b>${donor.name}</b><br>
        Group: <b style="color:var(--primary-red);">${donor.bloodGroup}</b><br>
        📍 <i>${donor.location}</i>
      </div>`;

    L.circleMarker([dLat, dLng], {
      color: '#fff',
      fillColor: '#10b981', // Success green for available donor
      fillOpacity: 0.9,
      radius: 8,
      weight: 2
    }).bindPopup(markerHtml).addTo(markersLayer);

    const maskedPhone = donor.phone.substring(0, 9) + "***";

    // HTML for card
    const card = document.createElement("div");
    card.className = "donor-card";
    card.innerHTML = `
      <div class="donor-info">
        <h3>${donor.name}</h3>
        <p><i class="fa-solid fa-map-pin" style="color:var(--primary-red);"></i> <b>Located at:</b> ${donor.location}</p>
        <p style="font-size: 0.85rem; color: #6b7280; margin-top: 0.2rem;"><i class="fa-solid fa-hospital"></i> Matched near: ${hospital}</p>
        <p id="phone-${donor.id}" style="margin-top:0.5rem; font-weight:500; color:var(--text-main);">
          <i class="fa-solid fa-phone"></i> ${maskedPhone}
        </p>
        <button class="reveal-btn" onclick="revealContact(${donor.id}, '${donor.phone}')">Reveal Contact</button>
      </div>
      <div class="blood-badge">${donor.bloodGroup}</div>
    `;
    resultsList.appendChild(card);
  });
}

// Reveal contact function
function revealContact(donorId, fullPhone) {
  const phoneEl = document.getElementById(`phone-${donorId}`);
  phoneEl.innerHTML = `<i class="fa-solid fa-phone"></i> <a href="tel:${fullPhone}" style="color:var(--primary-red); text-decoration:none;">${fullPhone}</a>`;

  // Hide the button
  const btn = phoneEl.nextElementSibling;
  if (btn && btn.classList.contains('reveal-btn')) {
    btn.classList.add('hidden');
  }
}


// --- Registration & OTP Logic ---

function handleRegistration(e) {
  e.preventDefault();

  const name = document.getElementById("donorName").value;
  const phone = document.getElementById("donorPhone").value;
  const bg = document.getElementById("donorBloodGroup").value;
  const city = document.getElementById("donorCity").value;

  // Save temp data
  currentDonor = { name, phone, bloodGroup: bg, location: city, available: true };

  const submitBtn = e.target.querySelector('button[type="submit"]');
  submitBtn.disabled = true;
  submitBtn.innerText = "Registering...";

  // Simulate minimal delay for UX
  setTimeout(() => {
    // Success - Check if user already exists
    const existingIndex = mockDonors.findIndex(d => d.phone === currentDonor.phone);
    if (existingIndex !== -1) {
      currentDonor.id = mockDonors[existingIndex].id; // keep old id
      mockDonors[existingIndex] = currentDonor; // update details
    } else {
      currentDonor.id = Date.now(); // fake unique ID
      mockDonors.push(currentDonor);
    }

    // Save permanently to browser's Local Storage
    localStorage.setItem('bloodLinkDonors', JSON.stringify(mockDonors));

    document.getElementById("nav-dashboard-container").classList.remove("hidden"); // Show nav
    document.getElementById("auth-buttons-nav").classList.add("hidden"); // Hide auth links if desired

    // Setup dashboard data
    document.getElementById("dash-name").innerText = currentDonor.name;
    document.getElementById("availabilityToggle").checked = currentDonor.available;
    updateDashboardUI();

    // Navigate to dashboard
    navigateTo("dashboard");

    // Reset forms
    document.getElementById("donorForm").reset();

    submitBtn.disabled = false;
    submitBtn.innerText = "Register Now";

    alert("Registration Successful!");
  }, 500);
}

function verifyOTP() {
  const o1 = document.getElementById("otp1").value;
  const o2 = document.getElementById("otp2").value;
  const o3 = document.getElementById("otp3").value;
  const o4 = document.getElementById("otp4").value;
  const o5 = document.getElementById("otp5").value;
  const o6 = document.getElementById("otp6").value;

  const code = o1 + o2 + o3 + o4 + o5 + o6;

  if (code.length === 6) {
    const btn = document.getElementById("verifyBtn");
    btn.disabled = true;
    btn.innerText = "Verifying...";

    confirmationResult.confirm(code).then((result) => {
      // User signed in successfully.
      const user = result.user;

      // Success - Add new user to mockDonors list so they appear in search
      currentDonor.id = Date.now(); // fake unique ID
      mockDonors.push(currentDonor);

      document.getElementById("nav-dashboard").classList.remove("hidden"); // Show nav
      document.getElementById("auth-buttons-nav").classList.add("hidden"); // Hide auth links if desired

      // Setup dashboard data
      document.getElementById("dash-name").innerText = currentDonor.name;
      document.getElementById("availabilityToggle").checked = currentDonor.available;
      updateDashboardUI();

      // Update the name display in navbar if needed
      navigateTo("dashboard");

      // Reset forms
      document.getElementById("donorForm").reset();
      document.getElementById("registration-form-step").classList.remove("hidden");
      document.getElementById("otp-step").classList.add("hidden");

      btn.disabled = false;
      btn.innerText = "Verify & Confirm";
    }).catch((error) => {
      console.error(error);
      alert("Invalid OTP Code! Please try again.");
      btn.disabled = false;
      btn.innerText = "Verify & Confirm";
    });

  } else {
    alert("Please enter the 6-digit OTP completely.");
  }
}

// --- Dashboard Toggle Logic ---

function toggleAvailability() {
  const isChecked = document.getElementById("availabilityToggle").checked;
  currentDonor.available = isChecked;

  // Update in array and save permanently
  const index = mockDonors.findIndex(d => d.phone === currentDonor.phone);
  if (index !== -1) {
    mockDonors[index].available = isChecked;
    localStorage.setItem('bloodLinkDonors', JSON.stringify(mockDonors));
  }

  updateDashboardUI();
}

function updateDashboardUI() {
  const badge = document.getElementById("dash-status-badge");
  const text = document.getElementById("dash-status-text");

  if (currentDonor.available) {
    badge.className = "status-badge status-available";
    badge.innerText = "Live: Available for Donation";
    text.innerHTML = "You are currently <strong>Visible</strong> in search results. Turn this off if you need to rest after a recent donation.";
  } else {
    badge.className = "status-badge status-unavailable";
    badge.innerText = "Unavailable (Resting)";
    text.innerHTML = "You are currently <strong>Hidden</strong> from search results. Take your time to rest!";
  }
}

// Ensure otp inputs shift focus automatically
const otpInputs = document.querySelectorAll(".otp-input");
otpInputs.forEach((input, index) => {
  input.addEventListener("input", function () {
    if (this.value.length === 1 && index < otpInputs.length - 1) {
      otpInputs[index + 1].focus();
    }
  });

  // Handle backspace
  input.addEventListener("keydown", function (e) {
    if (e.key === "Backspace" && this.value === "" && index > 0) {
      otpInputs[index - 1].focus();
    }
  });
});
