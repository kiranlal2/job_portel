// -------------------------
// LOAD HEADER & FOOTER
// -------------------------
async function loadHTML(selector, url) {
  try {
    const response = await fetch(url);
    const html = await response.text();
    document.querySelector(selector).innerHTML = html;
  } catch (error) {
    console.error("Error loading HTML:", error);
  }
}
loadHTML("#header", "/components/header.html");
loadHTML("#footer", "/components/footer.html");

// -------------------------
// TOGGLE MENU FUNCTION
// -------------------------
function toggleMenu() {
  const menu = document.getElementById("mobileMenu");
  if (menu) {
    menu.classList.toggle("hidden");
  }
}

// Close menu on click outside
document.addEventListener("click", function (event) {
  const menu = document.getElementById("mobileMenu");
  const button = document.querySelector('button[aria-label="Toggle-menu"]');
  if (menu && !menu.contains(event.target) && button && !button.contains(event.target)) {
    menu.classList.add("hidden");
  }
});

// Close menu on resize
window.addEventListener("resize", function () {
  const menu = document.getElementById("mobileMenu");
  if (window.innerWidth >= 768 && menu) {
    menu.classList.add("hidden");
  }
});

// -------------------------
// JOB STORE WITH CLOSURES
// -------------------------
function JobStore() {
  let jobs = JSON.parse(localStorage.getItem("jobs")) || [];

  function save() {
    localStorage.setItem("jobs", JSON.stringify(jobs));
  }

  return {
    addJob(job) {
      job.id = Date.now();
      jobs.push(job);
      save();
      return job;
    },
    removeJob(id) {
      jobs = jobs.filter(job => job.id !== id);
      save();
    },
    updateJob(id, updatedJob) {
      jobs = jobs.map(job => (job.id === id ? { ...updatedJob, id } : job));
      save();
    },
    listJobs() {
      return [...jobs]; // return copy
    },
    getJob(id) {
      return jobs.find(job => job.id === id);
    }
  };
}

const store = JobStore();

// -------------------------
// ADD OR EDIT JOB FORM HANDLER
// -------------------------
document.getElementById("addjob-form")?.addEventListener("submit", function (event) {
  event.preventDefault();

  const jobdetails = {
    title: document.getElementById("jobtitle").value,
    company: document.getElementById("companyname").value,
    skills: document.getElementById("skills").value,
    description: document.getElementById("description").value,
    website: document.getElementById("website").value,
    status: document.getElementById("status").value,
  };

  const editId = localStorage.getItem("editJobId");

  if (editId) {
    store.updateJob(Number(editId), jobdetails);
    localStorage.removeItem("editJobId");
  } else {
    store.addJob(jobdetails);
  }

  window.location.href = "/jobs.html";
});

// -------------------------
// PREFILL FORM WHEN EDITING
// -------------------------
if (document.getElementById("addjob-form")) {
  const editId = localStorage.getItem("editJobId");
  if (editId) {
    const job = store.getJob(Number(editId));

    if (job) {
      document.getElementById("jobtitle").value = job.title;
      document.getElementById("companyname").value = job.company;
      document.getElementById("skills").value = job.skills;
      document.getElementById("description").value = job.description;
      document.getElementById("website").value = job.website;
      document.getElementById("status").value = job.status;

      // Change button text
      document.querySelector('#addjob-form button[type="submit"]').innerText = "Update Job";

      // Show cancel button
      document.getElementById("cancel-edit")?.classList.remove("hidden");

      // Cancel button handler
      document.getElementById("cancel-edit")?.addEventListener("click", () => {
        localStorage.removeItem("editJobId");
        window.location.href = "/jobs.html";
      });
    }
  }
}

// -------------------------
// JOB LIST PAGE (jobs.html)
// -------------------------
const jobListContainer = document.getElementById("jobs-container");
if (jobListContainer) {
  const jobs = store.listJobs();
  if (jobs.length === 0) {
    jobListContainer.innerHTML = `<p class="text-center text-gray-500">No jobs added yet. <a href="/add_job.html" class="text-blue-500 underline">Add a job</a></p>`;
  } else {
    jobs.forEach((job) => {
      const jobCard = document.createElement("div");
      jobCard.className = "bg-white p-4 rounded shadow mb-4 flex flex-col justify-between";

      jobCard.innerHTML = `
        <div>
          <h3 class="text-xl font-bold mb-2">${job.title}</h3>
          <p class="text-gray-700 mb-1"><strong>Company:</strong> ${job.company}</p>
          <p class="text-gray-700 mb-1"><strong>Skills Required:</strong> ${job.skills}</p>
          <p class="text-gray-700 mb-1"><strong>Description:</strong> ${job.description}</p>
          <p class="text-gray-700 mb-1"><strong>Website:</strong> <a href="${job.website}" target="_blank" class="text-blue-500 underline">Visit Website</a></p>
          <p class="text-gray-700 mb-1"><strong>Status:</strong> ${job.status}</p>
        </div>
        <div class="flex gap-2 mt-4">
          <button class="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600" onclick="deleteJob(${job.id})">Delete</button>
          <button class="bg-yellow-500 text-white px-3 py-1 rounded hover:bg-yellow-600" onclick="editJob(${job.id})">Edit</button>
          <button class="bg-green-500 text-white px-3 py-1 rounded hover:bg-green-600" onclick="applyJob(${job.id})">Apply</button>
        </div>
      `;
      jobListContainer.appendChild(jobCard);
    });
  }
}

// -------------------------
// JOB ACTIONS
// -------------------------
function deleteJob(id) {
  store.removeJob(id);
  window.location.reload();
}

function editJob(id) {
  localStorage.setItem("editJobId", id);
  window.location.href = "/add_job.html";
}

function applyJob(id) {
  const count = applyCounter();
  alert("✅ You applied for this job! Total applications: " + count);
}

// -------------------------
// CLOSURE EXAMPLE: APPLY COUNTER
// -------------------------
function createApplyCounter() {
  let count = 0; // private variable
  return function () {
    count++;
    return count;
  };
}

const applyCounter = createApplyCounter();
