const clock = document.querySelector(".clock");

function updateClock() {
  const now = new Date();
  clock.textContent = now.toLocaleTimeString("ko-KR");
  clock.dateTime = now.toISOString();
}

updateClock(); // 1초를 기다리지 않고 바로 표시
setInterval(updateClock, 1000);
