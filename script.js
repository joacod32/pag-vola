document.addEventListener("DOMContentLoaded", () => {
  const lap1 = document.getElementById("lap1");
  const lap2 = document.getElementById("lap2");
  const lap3 = document.getElementById("lap3");
  const saveBtn = document.getElementById("saveTimes");
  const resetBtn = document.getElementById("resetTimes");
  const bestTimeValue = document.getElementById("bestTimeValue");
  const allTimesBody = document.getElementById("allTimesBody");

  // Limitar los inputs (solo números, coma o punto)
  [lap1, lap2, lap3].forEach(input => {
    input.addEventListener("input", () => {
      input.value = input.value.replace(/[^0-9.,]/g, "");
    });
  });

  // Recuperar registros guardados
  let allRecords = JSON.parse(localStorage.getItem("allLapTimes")) || [];

  const savedBest = localStorage.getItem("bestLapTime");
  if (savedBest) bestTimeValue.textContent = Number(savedBest).toFixed(3) + " s";

  function updateTable() {
    allRecords.sort((a, b) => parseFloat(a.tiempo.toString().replace(',', '.')) - parseFloat(b.tiempo.toString().replace(',', '.')));
    allTimesBody.innerHTML = "";
    allRecords.forEach((record, index) => {
      const row = document.createElement("tr");
      row.innerHTML = `
        <td>${index + 1}</td>
        <td>${record.nombre}</td>
        <td>${record.telefono}</td>
        <td>${record.rol}</td>
        <td>${record.tiempo}</td>`;
      allTimesBody.appendChild(row);
    });
  }

  updateTable();

  saveBtn.addEventListener("click", () => {
    // Objeto que mantiene raw + parsed para evitar problemas de índice
    const raws = [lap1.value.trim(), lap2.value.trim(), lap3.value.trim()];
    const entries = raws.map(r => ({
      raw: r,
      parsed: r === "" ? NaN : parseFloat(r.replace(',', '.'))
    })).filter(e => !isNaN(e.parsed) && e.parsed > 0);

    if (entries.length === 0) {
      alert("Por favor, ingresá al menos un tiempo válido.");
      return;
    }

    // Encontrar el mejor (menor) tiempo entre los parsed
    let bestEntry = entries[0];
    entries.forEach(e => {
      if (e.parsed < bestEntry.parsed) bestEntry = e;
    });

    const bestParsed = bestEntry.parsed;
    const bestRaw = bestEntry.raw;

    // Crear formulario emergente (estilado via CSS)
    const formContainer = document.createElement("div");
    formContainer.className = "form-overlay";
    formContainer.innerHTML = `
      <div class="form-popup">
        <h3>Ingresá tus datos</h3>
        <input type="text" id="fNombre" placeholder="Nombre completo">
        <input type="text" id="fTelefono" placeholder="Teléfono">
        <select id="fRol">
          <option value="">Seleccioná tu rol</option>
          <option value="Estudiante">Estudiante</option>
          <option value="Profesor">Profesor</option>
          <option value="Visitante">Visitante</option>
        </select>
        <div class="buttons">
          <button id="submitForm">Guardar</button>
          <button id="cancelForm" class="cancel">Cancelar</button>
        </div>
      </div>
    `;
    document.body.appendChild(formContainer);

    // Cancelar
    document.getElementById("cancelForm").addEventListener("click", () => formContainer.remove());

    // Guardar
    document.getElementById("submitForm").addEventListener("click", () => {
      const nombre = document.getElementById("fNombre").value.trim();
      const telefono = document.getElementById("fTelefono").value.trim();
      const rol = document.getElementById("fRol").value;

      if (!nombre || !telefono || !rol) {
        alert("Todos los campos son obligatorios.");
        return;
      }

      // Si ya existe ese nombre, preguntar si quiere sobrescribir
      const existingIndex = allRecords.findIndex(r => r.nombre.toLowerCase() === nombre.toLowerCase());
      if (existingIndex !== -1) {
        const oldTime = allRecords[existingIndex].tiempo;
        const replace = confirm(`Ya existe un registro para ${nombre}.\nTiempo anterior: ${oldTime}s\nNuevo: ${bestRaw}s\n¿Deseas reemplazarlo?`);
        if (!replace) {
          formContainer.remove();
          return;
        }
        allRecords[existingIndex] = { nombre, telefono, rol, tiempo: bestRaw };
      } else {
        allRecords.push({ nombre, telefono, rol, tiempo: bestRaw });
      }

      // Guardar en localStorage
      localStorage.setItem("allLapTimes", JSON.stringify(allRecords));

      // Calcular mejor global y guardarlo
      const bestOverall = Math.min(...allRecords.map(r => parseFloat(r.tiempo.toString().replace(',', '.'))));
      localStorage.setItem("bestLapTime", bestOverall);
      bestTimeValue.textContent = Number(bestOverall).toFixed(3) + " s";

      updateTable();

      // limpiar inputs y cerrar formulario
      lap1.value = lap2.value = lap3.value = "";
      formContainer.remove();

      alert("¡Registro guardado correctamente!");
    });
  });

  // Reset con contraseña
  resetBtn.addEventListener("click", () => {
    const password = prompt("Ingresá la contraseña para borrar todos los registros:");
    if (password !== "1234") {
      alert("Contraseña incorrecta.");
      return;
    }

    if (!confirm("¿Estás seguro que querés borrar todos los registros?")) return;

    allRecords = [];
    localStorage.removeItem("allLapTimes");
    localStorage.removeItem("bestLapTime");
    bestTimeValue.textContent = "--";
    allTimesBody.innerHTML = "";
    lap1.value = lap2.value = lap3.value = "";

    alert("¡Todos los registros fueron borrados!");
  });
});
