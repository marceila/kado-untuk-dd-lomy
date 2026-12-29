const pages = [...document.querySelectorAll(".page")];
const bouquetVideo = document.querySelector(".bouquet-video");
const bouquetScene = document.querySelector(".bouquet-scene");
const sparkleCanvas = document.querySelector(".birthday-sparkles");
const sparkleContext = sparkleCanvas.getContext("2d");
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const sparkles = [];
let sparkleFrame = 0;

function resizeSparkles() {
  const bounds = sparkleCanvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  sparkleCanvas.width = Math.round(bounds.width * pixelRatio);
  sparkleCanvas.height = Math.round(bounds.height * pixelRatio);
  sparkleContext.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);

  sparkles.length = 0;
  const dustCount = Math.min(30, Math.round((bounds.width * bounds.height) / 12000));
  const starCount = Math.min(14, Math.max(6, Math.round((bounds.width * bounds.height) / 25000)));
  const canvasBounds = sparkleCanvas.getBoundingClientRect();
  const reservedAreas = [...document.querySelectorAll(".opening-copy, .intro-button")].map((element) => {
    const rect = element.getBoundingClientRect();
    return {
      left: rect.left - canvasBounds.left - 24,
      right: rect.right - canvasBounds.left + 24,
      top: rect.top - canvasBounds.top - 20,
      bottom: rect.bottom - canvasBounds.top + 20,
    };
  });

  for (let i = 0; i < dustCount + starCount; i += 1) {
    let x = 0;
    let y = 0;
    let outsideContent = false;
    let attempts = 0;

    while (!outsideContent && attempts < 100) {
      x = Math.random() * bounds.width;
      y = Math.random() * bounds.height;
      outsideContent = reservedAreas.every((area) => (
        x < area.left || x > area.right || y < area.top || y > area.bottom
      ));
      attempts += 1;
    }

    if (!outsideContent) {
      continue;
    }

    sparkles.push({
      x,
      y,
      radius: i < dustCount ? .35 + Math.random() * .8 : 1.2 + Math.random() * 1.5,
      phase: Math.random() * Math.PI * 2,
      speed: .7 + Math.random() * 1.5,
      isStar: i >= dustCount,
    });
  }
}

function drawSparkles(time) {
  const bounds = sparkleCanvas.getBoundingClientRect();
  sparkleContext.clearRect(0, 0, bounds.width, bounds.height);

  for (const particle of sparkles) {
    const glow = .28 + (Math.sin(time * particle.speed + particle.phase) + 1) * .36;
    sparkleContext.globalAlpha = glow;
    sparkleContext.fillStyle = particle.isStar ? "#fff0d2" : "#ffd5d8";
    sparkleContext.shadowColor = particle.isStar ? "#ffd28c" : "#ff9eae";
    sparkleContext.shadowBlur = particle.isStar ? 10 : 4;

    if (particle.isStar) {
      sparkleContext.beginPath();
      sparkleContext.moveTo(particle.x, particle.y - particle.radius * 2.4);
      sparkleContext.lineTo(particle.x + particle.radius * .45, particle.y - particle.radius * .45);
      sparkleContext.lineTo(particle.x + particle.radius * 2.4, particle.y);
      sparkleContext.lineTo(particle.x + particle.radius * .45, particle.y + particle.radius * .45);
      sparkleContext.lineTo(particle.x, particle.y + particle.radius * 2.4);
      sparkleContext.lineTo(particle.x - particle.radius * .45, particle.y + particle.radius * .45);
      sparkleContext.lineTo(particle.x - particle.radius * 2.4, particle.y);
      sparkleContext.lineTo(particle.x - particle.radius * .45, particle.y - particle.radius * .45);
      sparkleContext.closePath();
      sparkleContext.fill();
    } else {
      sparkleContext.beginPath();
      sparkleContext.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
      sparkleContext.fill();
    }
  }

  sparkleContext.globalAlpha = 1;
  sparkleContext.shadowBlur = 0;

  if (!reducedMotion && document.querySelector("#pembuka").classList.contains("is-active")) {
    sparkleFrame = window.requestAnimationFrame(drawSparkles);
  }
}

function updateSparkles() {
  window.cancelAnimationFrame(sparkleFrame);

  if (document.querySelector("#pembuka").classList.contains("is-active")) {
    sparkleFrame = window.requestAnimationFrame(drawSparkles);
  }
}

function showPage() {
  const pageId = window.location.hash.slice(1);
  const activePage = pages.find((page) => page.id === pageId) ?? pages[0];

  for (const page of pages) {
    const isActive = page === activePage;
    page.classList.toggle("is-active", isActive);
    page.setAttribute("aria-hidden", String(!isActive));
    page.inert = !isActive;

  }

  updateSparkles();
}

resizeSparkles();
window.addEventListener("resize", resizeSparkles);

for (const image of document.querySelectorAll(".photo-slot img")) {
  const photoSlot = image.closest(".photo-slot");
  const showPhoto = () => photoSlot.classList.add("has-photo");

  if (image.complete && image.naturalWidth > 0) {
    showPhoto();
  } else {
    image.addEventListener("load", showPhoto, { once: true });
  }
}

bouquetVideo.addEventListener("loadedmetadata", () => bouquetScene.classList.add("has-video"), { once: true });
bouquetVideo.addEventListener("error", () => bouquetScene.classList.remove("has-video"));
window.addEventListener("hashchange", showPage);
showPage();
