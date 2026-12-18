// 한계기준 (가상 값)
var TEMP_MIN = 170.0;
var TEMP_MAX = 180.0;
var SEC_MIN = 40;
var SEC_MAX = 60;

var form = document.getElementById("record-form");
var message = document.getElementById("message");
var list = document.getElementById("list");
var empty = document.getElementById("empty");

// 오늘 날짜(내 컴퓨터 기준)를 YYYY-MM-DD 형태로 돌려준다
function todayString() {
  var d = new Date();
  var mm = String(d.getMonth() + 1).padStart(2, "0");
  var dd = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + mm + "-" + dd;
}

// 점검일에 오늘 날짜를 미리 넣는다
document.getElementById("date").value = todayString();

// 온도와 시간이 모두 한계기준 안이면 "적합", 아니면 "부적합"
function judge(temp, sec) {
  var tempOk = temp >= TEMP_MIN && temp <= TEMP_MAX;
  var secOk = sec >= SEC_MIN && sec <= SEC_MAX;
  return tempOk && secOk ? "적합" : "부적합";
}

// 등록된 기록을 모아 두는 목록 (요약 계산에 쓴다)
var records = [];
var summary = document.getElementById("summary");

// 오늘 날짜 기록만 세어서 요약 글을 바꾼다
function updateSummary() {
  var today = todayString();
  var total = 0;
  var ok = 0;
  var bad = 0;
  records.forEach(function (r) {
    if (r.date === today) {
      total++;
      if (r.result === "적합") { ok++; } else { bad++; }
    }
  });
  summary.textContent = "오늘 점검 " + total + "건 · 적합 " + ok + "건 · 부적합 " + bad + "건";
  // 부적합이 1건 이상이면 빨간색
  summary.className = bad >= 1 ? "summary bad" : "summary";
}
updateSummary();

// 표에 한 줄을 만들어 맨 위에 넣는다 (textContent만 사용)
function addRow(rec) {
  records.push(rec);
  updateSummary();
  var tr = document.createElement("tr");
  if (rec.result === "부적합") {
    tr.className = "bad";
  }
  var cols = [
    ["점검일", rec.date],
    ["점검 시각", rec.time],
    ["호기", rec.fryer],
    ["품목", rec.item],
    ["온도(°C)", rec.temp.toFixed(1)],
    ["시간(초)", String(rec.sec)],
    ["근무조", rec.shift],
    ["판정", rec.result],
    ["조치 내용", rec.action || "-"]
  ];
  cols.forEach(function (c) {
    var td = document.createElement("td");
    td.setAttribute("data-label", c[0]);
    td.textContent = c[1];
    tr.appendChild(td);
  });
  list.insertBefore(tr, list.firstChild);
  empty.hidden = true;
}

form.addEventListener("submit", function (e) {
  e.preventDefault();
  message.textContent = "";

  var date = document.getElementById("date").value;
  var time = document.getElementById("time").value;
  var fryer = document.getElementById("fryer").value;
  var item = document.getElementById("item").value;
  var tempText = document.getElementById("temp").value;
  var secText = document.getElementById("sec").value;
  var shift = document.getElementById("shift").value;
  var action = document.getElementById("action").value.trim();

  // 빈 칸 확인
  if (!date || !time || !fryer || !item || tempText === "" || secText === "" || !shift) {
    message.textContent = "조치 내용을 뺀 모든 칸을 입력해 주세요.";
    return;
  }

  // 온도는 소수 한 자리로 맞춘다
  var temp = Math.round(Number(tempText) * 10) / 10;
  var sec = Number(secText);
  if (isNaN(temp) || isNaN(sec) || sec < 0) {
    message.textContent = "온도와 시간은 올바른 숫자로 입력해 주세요.";
    return;
  }

  var result = judge(temp, sec);

  // 부적합이면 조치 내용이 있어야 등록된다
  if (result === "부적합" && action === "") {
    message.textContent = "부적합입니다. 조치 내용을 적어야 등록할 수 있습니다.";
    return;
  }

  addRow({
    date: date, time: time, fryer: fryer, item: item,
    temp: temp, sec: sec, shift: shift, result: result, action: action
  });

  // 입력값 일부를 비운다 (점검일은 그대로 둔다)
  document.getElementById("temp").value = "";
  document.getElementById("sec").value = "";
  document.getElementById("action").value = "";
});
