import React, { useState } from "react";
import styles from "./css_modules/crearPrestamo.module.css";
import Toast from "./Toast";
import NavBar from "./NavBar";
import { registrarPrestamo } from "../components/validaciones";
import { useParams, useNavigate } from "react-router-dom";

function CrearPrestamo({ onClose, onLogout, rol }) {
  const { idLista } = useParams();
  const navigate = useNavigate();
  const [carros, setCarros] = useState([]); // [{carro: 'A', maquinas: ''}]
  const [error, setError] = useState({ field: null, message: "", index: null });
  const [toast, setToast] = useState(null);

  const handleAgregarCarro = () => {
    const usados = carros.map((c) => c.carro);
    const opciones = ["A", "B", "C"];
    const disponible = opciones.find((op) => !usados.includes(op)) || "A";
    setCarros([...carros, { carro: disponible, maquinas: "" }]);
  };

  const handleCarroChange = (idx, value) => {
    const nuevos = [...carros];
    nuevos[idx].carro = value;
    setCarros(nuevos);
  };

  const handleMaquinasChange = (idx, value) => {
    // Solo permitir números, comas y guiones
    const sanitizedValue = value.replace(/[^0-9,\-]/g, '');
    const nuevos = [...carros];
    nuevos[idx].maquinas = sanitizedValue;
    setCarros(nuevos);
    // limpiar error específico si existe para este carro
    if (error.field === "carro_maquinas" && error.index === idx) {
      setError({ field: null, message: "", index: null });
    }
  };

  const handleEliminarCarro = (idx) => {
    setCarros(carros.filter((_, i) => i !== idx));
  };

  const validateForm = ({ apellido, curso, hora, carrosList }) => {
    // Devuelve { ok: true } o { ok: false, field, message, index? }
    if (!apellido || !apellido.trim()) {
      return { ok: false, field: "apellido", message: "Completa el apellido del responsable" };
    }
    if (!curso || !curso.trim()) {
      return { ok: false, field: "curso", message: "Completa el curso" };
    }
    if (!hora || !hora.trim()) {
      return { ok: false, field: "hora", message: "Completa la hora de préstamo" };
    }
    if (!carrosList || carrosList.length === 0) {
      return { ok: false, field: "carros", message: "Agrega al menos un carro y sus máquinas" };
    }
    for (let i = 0; i < carrosList.length; i++) {
      const c = carrosList[i];
      if (!c.maquinas || !c.maquinas.trim()) {
        return { ok: false, field: "carro_maquinas", message: "Completa los números de máquina para cada carro", index: i };
      }
    }
    // Validar que no haya números de máquina repetidos dentro de cada carro
    // Permitir intervalos con guiones (ej: 1,2,5-8)
    const expandirIntervalos = (input) => {
      const partes = input
        .split(",")
        .map((m) => m.trim())
        .filter((m) => m);
      let resultado = [];
      for (const parte of partes) {
        if (/^\d+-\d+$/.test(parte)) {
          // Es un intervalo
          const [ini, fin] = parte.split("-").map(Number);
          if (ini <= fin) {
            for (let n = ini; n <= fin; n++) resultado.push(String(n));
          } else {
            for (let n = ini; n >= fin; n--) resultado.push(String(n));
          }
        } else {
          resultado.push(parte);
        }
      }
      return resultado;
    };
    for (let i = 0; i < carrosList.length; i++) {
      const nums = expandirIntervalos(carrosList[i].maquinas);
      const numSet = new Set();
      for (const n of nums) {
        if (numSet.has(n)) {
          return { ok: false, field: "carro_maquinas", message: `El número de máquina ${n} está repetido en el carro ${carrosList[i].carro}.`, index: i };
        }
        numSet.add(n);
      }
    }
    return { ok: true };
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const form = e.target;
    // Buscar el input de tipo time
    const horaInput = Array.from(form.elements).find((el) => el.type === "time");
    const hora = horaInput ? horaInput.value : "";
    const apellido = form[0].value || "";
    const curso = form[1].value || "";

    // Validar con la nueva función
    const val = validateForm({ apellido, curso, hora, carrosList: carros });
    if (!val.ok) {
      setError({ field: val.field, message: val.message, index: val.index ?? null });
      return;
    }

    const capitalizeName = (str) =>
      str
        .trim()
        .replace(/\s+/g, " ")
        .split(" ")
        .map((w) => (w ? w.charAt(0).toUpperCase() + w.slice(1).toLowerCase() : ""))
        .join(" ");
    const today = new Date().toISOString().slice(0, 10); // YYYY-MM-DD
    
    // Validar que la hora de ingreso no supere la hora actual
    if (hora) {
      const now = new Date();
      const [hours, minutes] = hora.split(":").map(Number);
      const ingreso = new Date();
      ingreso.setHours(hours, minutes, 0);

      if (ingreso > now) {
        setError({ field: "hora", message: "La hora de ingreso no puede ser posterior a la hora actual", index: null });
        setToast({ type: "error", message: "La hora de ingreso no puede ser posterior a la hora actual" });
        return;
      }
    }
    
    const hora_ing = hora ? `${today} ${hora}:00` : null;
    // Construir el array de carros y máquinas, guardando el string original y calculando el total expandiendo intervalos
    const expandirIntervalos = (input) => {
      const partes = input
        .split(",")
        .map((m) => m.trim())
        .filter((m) => m);
      let resultado = [];
      for (const parte of partes) {
        if (/^\d+-\d+$/.test(parte)) {
          // Es un intervalo
          const [ini, fin] = parte.split("-").map(Number);
          if (ini <= fin) {
            for (let n = ini; n <= fin; n++) resultado.push(n);
          } else {
            for (let n = ini; n >= fin; n--) resultado.push(n);
          }
        } else {
          resultado.push(Number(parte));
        }
      }
      return resultado;
    };
    // Guardar el string original para mostrarlo luego
    const carrosMaquinas = carros.map((c) => ({
      carro: c.carro,
      maquinas: c.maquinas, // string original, con intervalos
    }));
    // Calcular el total expandiendo intervalos
    const totalPrestadas = carros.reduce(
      (acc, c) => acc + expandirIntervalos(c.maquinas).length,
      0
    );

    // Asegurar que la primera letra del apellido (y de cada palabra) esté en mayúscula
    const apellidoFormatted = capitalizeName(form[0].value || "");
    // Actualizar el valor del input para reflejar el cambio en la UI
    if (form[0]) form[0].value = apellidoFormatted;

    const prestamoData = {
      apellido: apellidoFormatted,
      curso: form[1].value,
      numeros_maquinas: JSON.stringify(carrosMaquinas),
      total: totalPrestadas,
      hora_ing,
      hdmi: form[3].value,
      cargador: form[4].value,
      id_lista: idLista,
    };
    const exito = await registrarPrestamo(prestamoData);
    if (exito) {
      // limpiar errores y mostrar toast de éxito
      setError({ field: null, message: "", index: null });
      setToast({ type: "success", message: "Préstamo registrado con éxito" });
      // navegar después de que el usuario pueda ver el toast (2s)
      setTimeout(() => {
        if (onClose) onClose();
        else navigate("/");
      }, 2000);
    } else {
      setError({ field: "general", message: "Error al registrar el préstamo", index: null });
      setToast({ type: "error", message: "Error al registrar el préstamo" });
    }
  };

  return (
    <div className={styles.bg}>
      <NavBar onLogout={onLogout} rol={rol} />
      <div className={styles.container}>
        <form className={styles.formulario} onSubmit={handleSubmit}>
          {/* Toast de error para cualquier campo */}
          {error.field ? (
            <div className={styles.errorToast} role="alert" aria-live="assertive">
              <svg className={styles.errorIcon} viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden>
                <circle cx="12" cy="12" r="9" stroke="#b02a2a" strokeWidth="1.5" fill="#fff1f1"/>
                <line x1="12" y1="7" x2="12" y2="13" stroke="#b02a2a" strokeWidth="1.5" strokeLinecap="round"/>
                <circle cx="12" cy="16" r="0.6" fill="#b02a2a"/>
              </svg>
              <div>{error.message}</div>
            </div>
          ) : null}
          <label className={styles.label}>
            <b>Apellido Responsable</b>
            <input
              className={`${styles.input} ${error.field === "apellido" ? styles.invalidInput : ""}`}
              type="text"
              defaultValue=""
              onChange={() => {
                if (error.field === "apellido") setError({ field: null, message: "", index: null });
              }}
            />
          </label>
          <label className={styles.label}>
            <b>Curso</b>
            <input
              className={`${styles.input} ${error.field === "curso" ? styles.invalidInput : ""}`}
              type="text"
              defaultValue=""
              onChange={() => {
                if (error.field === "curso") setError({ field: null, message: "", index: null });
              }}
            />
          </label>
          <label className={styles.label}>
            <b>Hora de Préstamo</b>
            <input
              className={`${styles.input} ${error.field === "hora" ? styles.invalidInput : ""}`}
              type="time"
              onChange={() => {
                if (error.field === "hora") setError({ field: null, message: "", index: null });
              }}
            />
          </label>
          <label className={styles.label}>
            HDMI
            <input className={styles.input} type="text" />
          </label>
          <label className={styles.label}>
            Cargador
            <input className={styles.input} type="text" />
          </label>
          <div className={styles.label+" "+styles.carrosContainer}>
            <b>Carros y máquinas</b>
            {carros.map((c, idx) => {
              // Carros ya seleccionados en otros selects
              const usados = carros
                .map((cc, i) => (i !== idx ? cc.carro : null))
                .filter(Boolean);
              const opciones = ["A", "B", "C"];
              return (
                <div className={styles.carro_maquinas} key={idx}>
                  <select
                    className={styles.select}
                    value={c.carro}
                    onChange={(e) => handleCarroChange(idx, e.target.value)}
                  >
                    {opciones.map((op) => (
                      <option
                        key={op}
                        value={op}
                        disabled={usados.includes(op)}
                      >
                        {op}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    placeholder="(ej: 1,2,5-8)"
                    value={c.maquinas}
                    onChange={(e) => handleMaquinasChange(idx, e.target.value)}
                    className={`${styles.input} ${error.field === "carro_maquinas" && error.index === idx ? styles.invalidInput : ""}`}
                  />
                  <button
                    className={styles.eliminarBtn}
                    type="button"
                    onClick={() => handleEliminarCarro(idx)}
                  >
                    X
                  </button>
                </div>
              );
            })}
            <button
              type="button"
              onClick={handleAgregarCarro}
              className={styles.agregarCarroBtn}
              disabled={carros.length >= 3}
            >
              + Agregar carro
            </button>
          </div>
          <button className={styles.crearBtn} type="submit">
            Crear Préstamo
          </button>
          {/* Toast global del formulario */}
          {toast ? (
            <div style={{ marginTop: "0.6rem" }}>
              <Toast
                type={toast.type}
                message={toast.message}
                duration={2000}
                onClose={() => setToast(null)}
              />
            </div>
          ) : null}
        </form>
      </div>
    </div>
  );
}

export default CrearPrestamo;
