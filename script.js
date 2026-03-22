let jobNames = {};
let skillData = {};
let currentJobKey = "";

async function loadData() {
  try {
    const response = await fetch("skills.json");
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }

    const data = await response.json();
    jobNames = data.jobNames || {};
    skillData = data.skillData || {};

    createNavButtons();
    showIntro();
  } catch (error) {
    console.error("skills.json 불러오기 실패:", error);
    alert("skills.json 파일을 불러오지 못했습니다.\n\n1) 파일명이 skills.json 인지\n2) index.html 과 같은 폴더에 있는지\n3) Live Server로 열었는지 확인해주세요.");
  }
}

function createNavButtons() {
  const nav = document.getElementById("nav-buttons");
  nav.innerHTML = "";

  Object.keys(jobNames).forEach((jobKey) => {
    const btn = document.createElement("button");
    btn.textContent = jobNames[jobKey];
    btn.dataset.jobKey = jobKey;
    btn.onclick = () => loadJob(jobKey);
    nav.appendChild(btn);
  });
}

function setActiveButton(jobKey) {
  document.querySelectorAll("#nav-buttons button").forEach((button) => {
    button.classList.toggle("active", button.dataset.jobKey === jobKey);
  });
}

function showIntro() {
  currentJobKey = "";
  setActiveButton("");
  document.getElementById("intro-page").classList.remove("hidden");
  document.getElementById("skill-page").classList.add("hidden");
}

function showSkills() {
  document.getElementById("intro-page").classList.add("hidden");
  document.getElementById("skill-page").classList.remove("hidden");
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function openViewer(src) {
  const viewer = document.getElementById("viewer");
  const video = document.getElementById("viewer-video");

  video.src = src;
  viewer.style.display = "flex";
  video.play().catch(() => {});
}

function closeViewer() {
  const viewer = document.getElementById("viewer");
  const video = document.getElementById("viewer-video");

  video.pause();
  video.src = "";
  viewer.style.display = "none";
}

function createVideoBlock(skill) {
  if (!skill.video) {
    return `
      <div class="skill-video-wrap">
        <div class="video-missing">영상이 아직 등록되지 않았습니다.</div>
      </div>
    `;
  }

  const safeVideo = escapeHtml(skill.video);
  const safeVideoJs = JSON.stringify(skill.video);

  return `
    <div class="skill-video-wrap">
      <video
        class="skill-video"
        src="${safeVideo}"
        autoplay
        loop
        muted
        playsinline
        preload="metadata"
        onclick='openViewer(${safeVideoJs})'
        onerror="this.parentElement.innerHTML='<div class=&quot;video-missing&quot;>영상 파일을 찾을 수 없습니다.<br>skills.json 의 video 경로를 확인하세요.</div>'">
      </video>
    </div>
  `;
}

function loadJob(jobKey) {
  currentJobKey = jobKey;
  setActiveButton(jobKey);
  showSkills();

  const list = document.getElementById("skill-list");
  const title = document.getElementById("job-title");
  const skills = skillData[jobKey] || [];

  list.innerHTML = "";
  title.textContent = jobNames[jobKey] || jobKey;

  if (skills.length === 0) {
    list.innerHTML = '<div class="empty-box">등록된 무공이 없습니다.</div>';
    return;
  }

  skills.forEach((skill) => {
    const div = document.createElement("div");
    div.className = "skill-box";

    div.innerHTML = `
      ${createVideoBlock(skill)}
      <div class="skill-content">
        <div class="skill-name">${escapeHtml(skill.name || "이름 없음")}</div>
        <div class="skill-desc">${escapeHtml(skill.desc || "설명이 없습니다.")}</div>
      </div>
    `;

    list.appendChild(div);
  });
}

window.addEventListener("load", loadData);
window.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeViewer();
  }
});
