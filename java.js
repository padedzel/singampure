// ===============================
// Mesas
// ===============================
const availableTables = Array.from({ length: 15 }, (_, i) => ({
  number: i + 1
}));

// Estructura de reservas por fecha
// Ejemplo: reservations["2025-09-19"] = [{ number:1, time:"18:00", customer:"Juan" }]
const reservations = {};

let currentDate = ""; // Fecha seleccionada en el calendario

// ===============================
// Inicio
// ===============================
document.addEventListener('DOMContentLoaded', () => {
  // Flatpickr calendario siempre visible
  flatpickr("#reservationDate", {
    dateFormat: "Y-m-d",
    minDate: "today",
    locale: "es",
    inline: true,
    defaultDate: "today",
    onChange: function(selectedDates, dateStr) {
      if (dateStr) {
        currentDate = dateStr;
        const mesasWrapper = document.getElementById('mesasWrapper');
        const mesasSection = document.getElementById('mesasSection');
        const noMesasSection = document.getElementById('noMesasSection');

        mesasWrapper.style.display = 'flex';

        setTimeout(() => {
          mesasSection.classList.add('active');
          noMesasSection.classList.add('active');
        }, 50);

        renderTables();
        renderNotAvailableTables();
      }
    }
  });

  // Cargar horas
  loadAvailableHours();

  // Botones
  document.getElementById('reserveButton').addEventListener('click', reservedTable);
  document.getElementById('reportButton').addEventListener('click', generateReport);

});

// ===============================
// Generar horas (solo 1 hora de intervalo)
// ===============================
function loadAvailableHours() {
  const timeSelect = document.getElementById("reservationTime");
  timeSelect.innerHTML = "";

  for (let hour = 3; hour <= 11; hour++) {
    const option = document.createElement("option");
    option.value = `${hour.toString().padStart(2,"0")}:00`;
    option.textContent = `${hour}:00`;
    timeSelect.appendChild(option);
  }

  // Agregar 00:00 (medianoche)
  const optionMid = document.createElement("option");
  optionMid.value = "00:00";
  optionMid.textContent = "12:00";
  timeSelect.appendChild(optionMid);
}

// ===============================
// Render mesas disponibles
// ===============================
function renderTables() {
  const availableTablesDiv = document.getElementById('availableTables');
  availableTablesDiv.innerHTML = '';

  if (!currentDate) return;

  availableTables.forEach(table => {
    const tableDiv = document.createElement('div');
    tableDiv.className = 'table';
    tableDiv.innerHTML = `
      <Img src="Img/detalle-mesa-1.jpg" alt="Mesa ${table.number}">
      <div class="table-name">Mesa ${table.number}</div>
    `;

    const reserveButton = document.createElement('button');
    reserveButton.className = 'button';
    reserveButton.textContent = 'Reservar';
    reserveButton.onclick = () => reservedTableByNumber(table.number);
    tableDiv.appendChild(reserveButton);

    availableTablesDiv.appendChild(tableDiv);
  });
}

// ===============================
// Render mesas ocupadas (SIN liberar)
// ===============================
function renderNotAvailableTables() {
  const notAvailableDiv = document.getElementById('notAvailableTables');
  notAvailableDiv.innerHTML = '';

  if (!currentDate) return;

  const dayReservations = reservations[currentDate] || [];

  if (dayReservations.length === 0) {
    notAvailableDiv.innerHTML = '<p>No hay mesas ocupadas en esta fecha.</p>';
    return;
  }

  dayReservations.forEach(table => {
    const tableDiv = document.createElement('div');
    tableDiv.className = 'table occupied';
    tableDiv.innerHTML = `
      <img src="Img/sala-restaurante-atocha.jpg" alt="Mesa ${table.number}">
      <div class="table-name">
        Mesa ${table.number} - Ocupada<br>
        Hora: ${table.time}<br>
      </div>
    `;

    notAvailableDiv.appendChild(tableDiv);
  });
}

// ===============================
// Reservar mesa por número (con advertencia)
// ===============================
function reservedTableByNumber(tablenumber) {
  const customername = document.getElementById('customerName').value.trim();
  const time = document.getElementById('reservationTime').value;

  if (!customername || !currentDate || !time) {
    alert('Por favor, completa todos los campos (nombre, fecha y hora).');
    return;
  }

  // Advertencia antes de confirmar
  const confirmReserva = confirm("⚠️ Una vez hecha la reserva NO se podrá cancelar ni liberar la mesa. ¿Deseas continuar?");
  if (!confirmReserva) return;

  if (!reservations[currentDate]) reservations[currentDate] = [];

  const conflict = reservations[currentDate].find(
    t => t.number === tablenumber && t.time === time
  );

  if (conflict) {
    alert('⚠️ Esa mesa ya está reservada a esa hora.');
    return;
  }

  reservations[currentDate].push({
    number: tablenumber,
    customer: customername,
    time: time
  });

  renderTables();
  renderNotAvailableTables();
  document.getElementById('customerName').value = '';
}

// ===============================
// Reservar mesa con input manual (con advertencia)
// ===============================
function reservedTable() {
  const customername = document.getElementById('customerName').value.trim();
  const tablenumber = parseInt(document.getElementById('tableNumber').value);
  const time = document.getElementById('reservationTime').value;

  if (!customername || isNaN(tablenumber) || !currentDate || !time) {
    alert('Por favor, llena todos los campos.');
    return;
  }

  // Advertencia antes de confirmar
  const confirmReserva = confirm("⚠️ Una vez hecha la reserva NO se podrá cancelar ni liberar la mesa. ¿Deseas continuar?");
  if (!confirmReserva) return;

  if (!reservations[currentDate]) reservations[currentDate] = [];

  const conflict = reservations[currentDate].find(
    t => t.number === tablenumber && t.time === time
  );

  if (conflict) {
    alert('⚠️ Esa mesa ya está reservada a esa hora.');
    return;
  }

  reservations[currentDate].push({
    number: tablenumber,
    customer: customername,
    time: time
  });

  renderTables();
  renderNotAvailableTables();
  document.getElementById('reservationForm').reset();
}

// ===============================
// Reporte
// ===============================
// ===============================
// Reporte
// ===============================
function generateReport() {
  const reportOutput = document.getElementById('reportOutput');
  reportOutput.textContent = '📋 Reporte de TODAS las reservas:\n\n';

  if (Object.keys(reservations).length === 0) {
    reportOutput.textContent += 'No hay reservas registradas.\n';
  } else {
    for (const date in reservations) {
      reportOutput.textContent += `📅 Fecha: ${date}\n`;
      reservations[date].forEach(table => {
        reportOutput.textContent += 
          `   ➝ Mesa ${table.number} - Cliente: ${table.customer} - Hora: ${table.time}\n`;
      });
      reportOutput.textContent += '\n';
    }
  }

  // 👇 mostrar el cuadro solo cuando hay reporte
  reportOutput.style.display = "block";
}

// ===============================
// Escuchar click en "Generar reporte"
// ===============================
document.addEventListener("DOMContentLoaded", () => {
  const reportBtn = document.getElementById("reportButton");
  if (reportBtn) {
    reportBtn.addEventListener("click", generateReport);
  }
});


