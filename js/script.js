
/* ==========================================
   CUT & GO - BOOKING SYSTEM
   HTML + CSS + JavaScript
   No Database / LocalStorage
========================================== */

const STORAGE_KEYS = {
    service: "cutgo_selected_service",
    date: "cutgo_selected_date",
    time: "cutgo_selected_time",
    booking: "cutgo_latest_booking"
};

// รายการบริการตัวอย่าง
const SERVICES = [
    {
        id: "haircut",
        name: "ตัดผมชาย",
        english: "Haircut",
        price: 120,
        duration: 30
    },
    {
        id: "haircut-shampoo",
        name: "ตัดผมพร้อมสระ",
        english: "Haircut & Shampoo",
        price: 180,
        duration: 45
    },
    {
        id: "beard",
        name: "ตัดแต่งหนวด",
        english: "Beard Trim",
        price: 80,
        duration: 20
    }
];

// เวลาทำการ
const TIME_SLOTS = [
    "09:00",
    "10:00",
    "11:00",
    "12:00",
    "13:00",
    "14:00",
    "15:00",
    "16:00",
    "17:00",
    "18:00",
    "19:00"
];

// ------------------------------------------
// STORAGE FUNCTIONS
// ------------------------------------------

function saveData(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
}

function getData(key) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : null;
    } catch (error) {
        return null;
    }
}

function removeData(key) {
    localStorage.removeItem(key);
}

// ------------------------------------------
// SERVICE FUNCTIONS
// ------------------------------------------

function getSelectedService() {
    return getData(STORAGE_KEYS.service);
}

function selectService(serviceId) {
    const service = SERVICES.find(item => item.id === serviceId);

    if (!service) {
        alert("ไม่พบบริการที่เลือก");
        return;
    }

    saveData(STORAGE_KEYS.service, service);

    removeData(STORAGE_KEYS.date);
    removeData(STORAGE_KEYS.time);

    window.location.href = "booking.html";
}

// ------------------------------------------
// DATE FUNCTIONS
// ------------------------------------------

function getTodayString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

function isValidDate(dateString) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(dateString)) {
        return false;
    }

    const date = new Date(`${dateString}T00:00:00`);

    return (
        !Number.isNaN(date.getTime()) &&
        dateString === [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-") &&
        dateString >= getTodayString() &&
        date.getDay() !== 0
    );
}

function formatThaiDate(dateString) {
    const date = new Date(`${dateString}T00:00:00`);

    return date.toLocaleDateString("th-TH", {
        year: "numeric",
        month: "long",
        day: "numeric"
    });
}

// ------------------------------------------
// AVAILABILITY FUNCTIONS
// ข้อมูลคิวตัวอย่าง ไม่ใช่ข้อมูลเรียลไทม์
// ------------------------------------------

function getBookedSlots(dateString) {
    const date = new Date(`${dateString}T00:00:00`);

    // วันอังคารมีคิวเต็มตัวอย่างบางช่วง
    if (date.getDay() === 2) {
        return ["10:00", "13:00", "15:00", "17:00"];
    }

    // วันพฤหัสบดีมีคิวเต็มตัวอย่างบางช่วง
    if (date.getDay() === 4) {
        return ["09:00", "11:00", "14:00"];
    }

    // วันเสาร์มีคิวเต็มตัวอย่างบางช่วง
    if (date.getDay() === 6) {
        return ["10:00", "12:00", "16:00", "18:00"];
    }

    return [];
}

function isPastTime(dateString, timeString) {
    const selectedDateTime = new Date(
        `${dateString}T${timeString}:00`
    );

    return selectedDateTime <= new Date();
}

function renderTimeSlots(dateString) {
    const container = document.getElementById("timeSlots");

    if (!container) return;

    container.innerHTML = "";

    if (!isValidDate(dateString)) {
        container.innerHTML = `
            <p class="empty-message">
                กรุณาเลือกวันที่ถูกต้อง (ร้านปิดวันอาทิตย์)
            </p>
        `;
        return;
    }

    const bookedSlots = getBookedSlots(dateString);
    const selectedTime = getData(STORAGE_KEYS.time);

    TIME_SLOTS.forEach(time => {
        const isBooked = bookedSlots.includes(time);
        const isPast = isPastTime(dateString, time);

        const button = document.createElement("button");

        button.type = "button";
        button.className = "time-slot";

        if (isBooked) {
            button.classList.add("full");
            button.textContent = `${time} เต็ม`;
            button.disabled = true;
        } else if (isPast) {
            button.classList.add("disabled");
            button.textContent = `${time} ผ่านแล้ว`;
            button.disabled = true;
        } else {
            button.classList.add("available");
            button.textContent = time;

            if (selectedTime === time) {
                button.classList.add("selected");
            }

            button.addEventListener("click", () => {
                saveData(STORAGE_KEYS.time, time);

                renderTimeSlots(dateString);
                updateBookingButton();
            });
        }

        container.appendChild(button);
    });
}

// ------------------------------------------
// BOOKING PAGE
// ------------------------------------------

function updateBookingButton() {
    const button = document.getElementById("continueBooking");

    if (!button) return;

    const selectedDate = getData(STORAGE_KEYS.date);
    const selectedTime = getData(STORAGE_KEYS.time);

    button.disabled = !(
        selectedDate &&
        selectedTime
    );
}

function initBookingPage() {
    const dateInput = document.getElementById("bookingDate");

    if (!dateInput) return;

    const selectedService = getSelectedService();

    if (!selectedService) {
        alert("กรุณาเลือกบริการก่อน");
        window.location.href = "services.html";
        return;
    }

    dateInput.min = getTodayString();

    // ถ้าวันที่เดิมใช้ไม่ได้ ให้เลือกวันถัดไปที่ร้านเปิด
    let defaultDate = getData(STORAGE_KEYS.date);

    if (!isValidDate(defaultDate)) {
        const date = new Date();
        date.setDate(date.getDate() + 1);

        while (date.getDay() === 0) {
            date.setDate(date.getDate() + 1);
        }

        defaultDate = [
            date.getFullYear(),
            String(date.getMonth() + 1).padStart(2, "0"),
            String(date.getDate()).padStart(2, "0")
        ].join("-");

        saveData(STORAGE_KEYS.date, defaultDate);
        removeData(STORAGE_KEYS.time);
    }

    dateInput.value = defaultDate;

    dateInput.addEventListener("change", () => {
        const newDate = dateInput.value;

        if (!isValidDate(newDate)) {
            alert("กรุณาเลือกวันที่ถูกต้อง ร้านปิดทุกวันอาทิตย์");
            dateInput.value = "";
            removeData(STORAGE_KEYS.date);
            removeData(STORAGE_KEYS.time);
            renderTimeSlots("");
            updateBookingButton();
            return;
        }

        saveData(STORAGE_KEYS.date, newDate);
        removeData(STORAGE_KEYS.time);

        renderTimeSlots(newDate);
        updateBookingButton();
    });

    renderTimeSlots(defaultDate);
    updateBookingButton();

    const continueButton = document.getElementById("continueBooking");

    if (continueButton) {
        continueButton.addEventListener("click", () => {
            const date = getData(STORAGE_KEYS.date);
            const time = getData(STORAGE_KEYS.time);

            if (!date || !time) {
                alert("กรุณาเลือกวันและเวลาก่อน");
                return;
            }

            if (
                getBookedSlots(date).includes(time) ||
                isPastTime(date, time)
            ) {
                alert("เวลานี้ไม่สามารถจองได้ กรุณาเลือกเวลาใหม่");
                removeData(STORAGE_KEYS.time);
                renderTimeSlots(date);
                updateBookingButton();
                return;
            }

            window.location.href = "confirmation.html";
        });
    }

    displaySelectedService();
}

// ------------------------------------------
// DISPLAY SELECTED SERVICE
// ------------------------------------------

function displaySelectedService() {
    const service = getSelectedService();

    if (!service) return;

    const name = document.getElementById("selectedServiceName");
    const price = document.getElementById("selectedServicePrice");
    const duration = document.getElementById("selectedServiceDuration");

    if (name) name.textContent = service.name;
    if (price) price.textContent = `${service.price} บาท`;
    if (duration) duration.textContent = `${service.duration} นาที`;
}

// ------------------------------------------
// CONFIRMATION PAGE
// ------------------------------------------

function initConfirmationPage() {
    const form = document.getElementById("bookingForm");

    if (!form) return;

    const service = getSelectedService();
    const date = getData(STORAGE_KEYS.date);
    const time = getData(STORAGE_KEYS.time);

    if (!service || !date || !time) {
        alert("กรุณาเลือกบริการ วันและเวลาก่อน");
        window.location.href = "services.html";
        return;
    }

    if (
        !isValidDate(date) ||
        getBookedSlots(date).includes(time) ||
        isPastTime(date, time)
    ) {
        alert("เวลาที่เลือกไม่สามารถจองได้ กรุณาเลือกใหม่");
        window.location.href = "booking.html";
        return;
    }

    setText("summaryService", service.name);
    setText("summaryDate", formatThaiDate(date));
    setText("summaryTime", time);
    setText("summaryPrice", `${service.price} บาท`);
    setText("summaryDuration", `${service.duration} นาที`);

    form.addEventListener("submit", event => {
        event.preventDefault();

        if (!form.reportValidity()) return;

        const name = document.getElementById("customerName").value.trim();
        const phone = document.getElementById("customerPhone").value.trim();

        if (!name || !/^0[0-9]{9}$/.test(phone)) {
            alert("กรุณากรอกชื่อและเบอร์โทรศัพท์ให้ถูกต้อง");
            return;
        }

        // ตรวจสอบคิวซ้ำก่อนยืนยัน
        if (
            getBookedSlots(date).includes(time) ||
            isPastTime(date, time)
        ) {
            alert("ขออภัย เวลานี้ไม่สามารถจองได้แล้ว");
            window.location.href = "booking.html";
            return;
        }

        const booking = {
    bookingId: "CG" + Date.now().toString().slice(-8),
    customerNote: document.getElementById("customerNote").value.trim(),
            customerName: name,
            customerPhone: phone,
            service: service.name,
            serviceId: service.id,
            price: service.price,
            duration: service.duration,
            date: date,
            dateText: formatThaiDate(date),
            time: time,
            status: "ยืนยันการจองแล้ว",
            createdAt: new Date().toISOString()
        };

        saveData(STORAGE_KEYS.booking, booking);

        window.location.href = "success.html";
    });
}

// ------------------------------------------
// SUCCESS PAGE
// ------------------------------------------

function initSuccessPage() {
    const booking = getData(STORAGE_KEYS.booking);

    if (!booking) {
        const content = document.getElementById("bookingResult");

        if (content) {
            content.textContent = "ไม่พบข้อมูลการจอง";
        }

        return;
    }

    
setText("successBookingId", booking.bookingId);
setText("successCustomerName", booking.customerName);
setText("successService", booking.service);
setText("successDate", booking.dateText);
setText("successTime", booking.time);
setText("successPrice", booking.price + " บาท");
setText("successPhone", booking.customerPhone);
setText("successDuration", booking.duration + " นาที");
setText("successStatus", booking.status);
setText("successNote", booking.customerNote || "ไม่มีหมายเหตุเพิ่มเติม");


    const status = document.getElementById("successStatus");

    if (status) {
        status.textContent = booking.status;
    }
}

// ------------------------------------------
// HELPER
// ------------------------------------------

function setText(id, value) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = value;
    }
}

// ------------------------------------------
// INITIALIZE ALL PAGES
// ------------------------------------------

document.addEventListener("DOMContentLoaded", () => {

    // หน้าเลือกบริการ
    document.querySelectorAll("[data-book-service]").forEach(button => {
        button.addEventListener("click", () => {
            selectService(button.dataset.bookService);
        });
    });

    // หน้าเลือกวันและเวลา
    initBookingPage();

    // หน้ายืนยันการจอง
    initConfirmationPage();

    // หน้าจองสำเร็จ
    initSuccessPage();

});



async function saveBookingPDF() {
  const booking = getData(STORAGE_KEYS.booking);

  if (!booking) {
    alert("ไม่พบข้อมูลการจอง กรุณาจองคิวใหม่อีกครั้ง");
    return;
  }

  if (!window.html2canvas) {
    alert("ไม่สามารถโหลดระบบสร้างรูปภาพได้ กรุณาตรวจสอบอินเทอร์เน็ต");
    return;
  }

  const escapeHTML = (value) => {
    return String(value ?? "-").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    })[char]);
  };

  const details = [
    ["หมายเลขการจอง", booking.bookingId],
    ["ชื่อผู้จอง", booking.customerName],
    ["เบอร์โทรศัพท์", booking.customerPhone],
    ["บริการ", booking.service],
    ["วันที่จอง", booking.dateText],
    ["เวลานัดหมาย", booking.time],
    ["ระยะเวลา", booking.duration + " นาที"],
    ["ยอดชำระ", booking.price + " บาท"],
    ["สถานะ", booking.status],
    ["หมายเหตุ", booking.customerNote || "ไม่มีหมายเหตุเพิ่มเติม"]
  ];

  const rows = details.map(([label, value]) => `
    <div style="
      display:flex;
      justify-content:space-between;
      gap:20px;
      padding:15px 0;
      border-bottom:1px solid #eee8e1;
      font-size:18px;
    ">
      <span style="color:#888;">${escapeHTML(label)}</span>
      <strong style="text-align:right;color:#49392e;">
        ${escapeHTML(value)}
      </strong>
    </div>
  `).join("");

  const receipt = document.createElement("div");

  receipt.style.cssText = `
    position:fixed;
    left:-10000px;
    top:0;
    width:720px;
    padding:50px;
    background:#ffffff;
    color:#49392e;
    font-family:'Kanit',sans-serif;
    box-sizing:border-box;
  `;

  receipt.innerHTML = `
    <div style="text-align:center;padding-bottom:25px;border-bottom:2px solid #c4a484;">
      <div style="font-size:42px;font-weight:600;letter-spacing:4px;">
        CUT <span style="color:#b18a65;">&</span> GO
      </div>
      <div style="font-size:16px;letter-spacing:5px;">BARBER SHOP</div>
    </div>

    <h1 style="text-align:center;font-size:30px;margin:35px 0 5px;">
      ใบยืนยันการจองคิว
    </h1>

    <p style="text-align:center;color:#999;font-size:16px;margin-bottom:30px;">
      BOOKING CONFIRMATION
    </p>

    <div style="text-align:center;background:#f8f3ed;padding:22px;border-radius:10px;margin-bottom:25px;">
      <div style="font-size:16px;color:#8b6f55;">หมายเลขการจอง</div>
      <strong style="font-size:30px;">${escapeHTML(booking.bookingId)}</strong>
    </div>

    ${rows}

    <div style="text-align:center;margin-top:35px;padding-top:25px;border-top:2px dashed #c4a484;line-height:2;">
      <strong style="font-size:18px;">ขอบคุณที่เลือกใช้บริการ CUT & GO BARBER SHOP</strong>
      <div style="font-size:15px;">
        กรุณามาถึงร้านก่อนเวลานัดหมายประมาณ 5-10 นาที
      </div>
      <div style="font-size:15px;">แล้วพบกันนะครับ</div>
    </div>
  `;

  document.body.appendChild(receipt);

  try {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    const canvas = await html2canvas(receipt, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true
    });

    canvas.toBlob((blob) => {
      if (!blob) {
        alert("ไม่สามารถสร้างรูปภาพได้ กรุณาลองใหม่");
        receipt.remove();
        return;
      }

      const imageURL = URL.createObjectURL(blob);
      const link = document.createElement("a");

      link.href = imageURL;
      link.download = "CUT-GO-" + booking.bookingId + ".png";

      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(imageURL), 10000);
      receipt.remove();

    }, "image/png");

  } catch (error) {
    console.error(error);
    alert("เกิดข้อผิดพลาดในการสร้างรูปภาพ กรุณาลองใหม่");
    receipt.remove();
  }
}


