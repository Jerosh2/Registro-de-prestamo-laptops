import React from "react";
import styles from "./css_modules/prestamosPart.module.css";
import { eliminarPrestamoAPI, toggleDevueltoAPI } from "./validaciones";
import { updatePrestamoAPI } from "./validaciones";

function Prestamos_part({
  prestamos = [],
  mostrarMensajeSinLista = false,
  onRefresh,
}) {
  if (mostrarMensajeSinLista) {
    return (
      <div className={styles.prestamosContainer}>
        <div
          style={{
            textAlign: "center",
            padding: "2em",
            fontSize: "2em",
            color: "black",
          }}
        >
          Crea una lista para comenzar a registrar
        </div>
      </div>
    );
  }

  const renderCarrosMaquinas = (jsonStr) => {
    let arr;
    try {
      arr = JSON.parse(jsonStr);
      if (!Array.isArray(arr)) return "-";
    } catch {
      return jsonStr || "-";
    }
    return arr
      .map(
        (c) =>
          `${c.carro}: ${
            Array.isArray(c.maquinas) ? c.maquinas.join(", ") : c.maquinas
          }`
      )
      .join(" | ");
  };

  const formatFechaHora = (v) => {
    if (!v) return "-";
    // Si es una hora en formato HH:MM o HH:MM:SS, extraer solo HH:MM
    if (typeof v === 'string' && /^\d{2}:\d{2}(:\d{2})?$/.test(v)) {
      return v.substring(0, 5);
    }
    // Si es una fecha completa, convertir a objeto Date y formatear
    const d = new Date(v);
    if (!isNaN(d)) {
      const pad = (n) => String(n).padStart(2, "0");
      return `${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }
    // Si no coincide con ningún formato esperado, buscar un patrón HH:MM
    const m = String(v).match(/(\d{2}:\d{2})/);
    return m ? m[1] : v;
  };

  const computeTotalFromNumeros = (numStr) => {
    if (!numStr) return 0;
    try {
      const arr = JSON.parse(numStr);
      if (Array.isArray(arr)) {
        return arr.reduce((sum, c) => {
          const m = c.maquinas;
          if (Array.isArray(m)) return sum + m.length;
          if (typeof m === "string")
            return sum + (m ? m.split(",").filter(Boolean).length : 0);
          if (typeof m === "number") return sum + 1;
          return sum;
        }, 0);
      }
    } catch (e) {
      const matches = String(numStr).match(/\d+/g);
      return matches ? matches.length : 0;
    }
    return 0;
  };

  const [editId, setEditId] = React.useState(null);
  const [editForm, setEditForm] = React.useState({});
  const [editCarros, setEditCarros] = React.useState([]);

  const startEdit = (p) => {
    setEditId(p.id);
    setEditForm({
      apellido: p.apellido || "",
      curso: p.curso || "",
      total: p.total || 0,
      cargador: p.cargador || "",
      hdmi: p.hdmi || "",
      hora_ing: p.hora_ing || "",
    });

    // Convertir el JSON de carros a estado
    try {
      const carrosData = JSON.parse(p.numeros_maquinas || '[]');
      setEditCarros(carrosData);
    } catch {
      setEditCarros([]);
    }
  };

  const handleAgregarCarro = () => {
    const usados = editCarros.map((c) => c.carro);
    const opciones = ["A", "B", "C"];
    const disponible = opciones.find((op) => !usados.includes(op)) || "A";
    setEditCarros([...editCarros, { carro: disponible, maquinas: "" }]);
  };

  const handleCarroChange = (idx, value) => {
    const nuevos = [...editCarros];
    nuevos[idx].carro = value;
    setEditCarros(nuevos);
  };

  const handleMaquinasChange = (idx, value) => {
    // Solo permitir números, comas y guiones
    const sanitizedValue = value.replace(/[^0-9,\-]/g, '');
    const nuevos = [...editCarros];
    nuevos[idx].maquinas = sanitizedValue;
    setEditCarros(nuevos);
  };

  const handleEliminarCarro = (idx) => {
    setEditCarros(editCarros.filter((_, i) => i !== idx));
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditForm({});
    setEditCarros([]);
  };

  const saveEdit = async () => {
    if (!editForm.apellido || !editForm.apellido.trim())
      return alert("Apellido obligatorio");
    
    // Validar carros y máquinas
    if (editCarros.length === 0) {
      return alert("Agrega al menos un carro y sus máquinas");
    }
    
    for (const c of editCarros) {
      if (!c.maquinas.trim()) {
        return alert("Completa los números de máquina para cada carro");
      }
    }

    // Validar que no haya números de máquina repetidos dentro de cada carro
    const expandirIntervalos = (input) => {
      const partes = input.split(",").map((m) => m.trim()).filter((m) => m);
      let resultado = [];
      for (const parte of partes) {
        if (/^\d+-\d+$/.test(parte)) {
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

    for (let i = 0; i < editCarros.length; i++) {
      const nums = expandirIntervalos(editCarros[i].maquinas);
      const numSet = new Set();
      for (const n of nums) {
        if (numSet.has(n)) {
          return alert(
            `El número de máquina ${n} está repetido en el carro ${editCarros[i].carro}.`
          );
        }
        numSet.add(n);
      }
    }

    if (editForm.hora_ing && !/^\d{2}:\d{2}$/.test(editForm.hora_ing)) {
      const d = new Date(`2000-01-01 ${editForm.hora_ing}`);
      if (!isNaN(d)) {
        const pad = (n) => String(n).padStart(2, "0");
        editForm.hora_ing = `${pad(d.getHours())}:${pad(d.getMinutes())}`;
      } else return alert("Hora ingreso inválida, formato HH:MM");
    }
    
    // Validar que la hora de ingreso no supere la hora actual
    if (editForm.hora_ing) {
      const now = new Date();
      const [hours, minutes] = editForm.hora_ing.split(':').map(Number);
      const ingreso = new Date();
      ingreso.setHours(hours, minutes, 0);

      if (ingreso > now) {
        return alert("La hora de ingreso no puede ser posterior a la hora actual");
      }
    }

    // Calcular el total expandiendo intervalos
    const totalPrestadas = editCarros.reduce(
      (acc, c) => acc + expandirIntervalos(c.maquinas).length,
      0
    );

    try {
      await updatePrestamoAPI(editId, {
        ...editForm,
        numeros_maquinas: JSON.stringify(editCarros),
        total: totalPrestadas
      });
      setEditId(null);
      setEditForm({});
      setEditCarros([]);
      if (typeof onRefresh === "function") await onRefresh();
    } catch (err) {
      alert("Error al actualizar préstamo");
    }
  };

  const prestamosOrdenados = [...prestamos].sort((a, b) => {
    const da = a.devueltas === 1 || !!a.hora_dev ? 1 : 0;
    const db = b.devueltas === 1 || !!b.hora_dev ? 1 : 0;
    return da - db || b.id - a.id;
  });

  const rows = prestamosOrdenados.map((p) => {
    const devuelto = p.devueltas === 1 || !!p.hora_dev;
    const isEditing = editId === p.id;
    return (
      <tr key={p.id} className={devuelto ? styles.prestamoDevuelto : ""}>
        <td>
          {isEditing ? (
            <input
              value={editForm.apellido}
              onChange={(e) =>
                setEditForm({ ...editForm, apellido: e.target.value })
              }
            />
          ) : (
            p.apellido
          )}
        </td>
        <td>
          {isEditing ? (
            <input
              value={editForm.curso}
              onChange={(e) =>
                setEditForm({ ...editForm, curso: e.target.value })
              }
            />
          ) : (
            p.curso
          )}
        </td>
        <td>
          {isEditing ? (
            <div className={styles.carrosEditContainer}>
              {editCarros.map((c, idx) => (
                <div key={idx} className={styles.carroMaquinasRow}>
                  <select
                    className={styles.carroSelect}
                    value={c.carro}
                    onChange={(e) => handleCarroChange(idx, e.target.value)}
                  >
                    {["A", "B", "C"].map((op) => (
                      <option
                        key={op}
                        value={op}
                        disabled={editCarros.some((cc, i) => i !== idx && cc.carro === op)}
                      >
                        {op}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    className={styles.maquinasInput}
                    placeholder="ej: 1,2,5-8"
                    value={c.maquinas}
                    onChange={(e) => handleMaquinasChange(idx, e.target.value)}
                  />
                  <button
                    type="button"
                    onClick={() => handleEliminarCarro(idx)}
                    className={styles.eliminarCarroBtn}
                  >
                    ×
                  </button>
                </div>
              ))}
              <button
                type="button"
                onClick={handleAgregarCarro}
                className={styles.agregarCarroBtn}
                disabled={editCarros.length >= 3}
              >
                + Agregar carro
              </button>
            </div>
          ) : (
            renderCarrosMaquinas(p.numeros_maquinas)
          )}
        </td>
        <td>{isEditing ? editForm.total : p.total}</td>
        <td>
          {isEditing ? (
            <input
              value={editForm.cargador}
              onChange={(e) =>
                setEditForm({ ...editForm, cargador: e.target.value })
              }
            />
          ) : (
            p.cargador || "No"
          )}
        </td>
        <td>
          {isEditing ? (
            <input
              value={editForm.hdmi}
              onChange={(e) =>
                setEditForm({ ...editForm, hdmi: e.target.value })
              }
            />
          ) : (
            p.hdmi || "No"
          )}
        </td>
        <td>
          {isEditing ? (
            <input
              value={editForm.hora_ing}
              type="time"
              step="60"
              onChange={(e) =>
                setEditForm({ ...editForm, hora_ing: e.target.value })
              }
            />
          ) : (
            formatFechaHora(p.hora_ing)
          )}
        </td>
        <td>{formatFechaHora(p.hora_dev)}</td>
        <td style={{ verticalAlign: "middle", padding: "5px", background: "#5da1ee" }}>
          <div style={{ display: "flex", width: "100%", height: "100%", alignItems: "center", justifyContent: "center", boxSizing: "border-box" }}>
            <input
              className={styles.botonAcciones}
              title="Marcar como devuelto"
              type="checkbox"
              checked={!!devuelto}
              onChange={async () => {
                try {
                  await toggleDevueltoAPI(p.id);
                  if (typeof onRefresh === "function") await onRefresh();
                } catch (err) {
                  alert("Error al alternar devuelto");
                }
              }}
            />
            {isEditing ? (
              <>
                <button onClick={saveEdit} title="Guardar" className={styles.botonAcciones}>
                  💾
                </button>
                <button onClick={cancelEdit} title="Cancelar" className={styles.botonAcciones}>
                  ✖
                </button>
              </>
            ) : (
              <>
                <button 
                  onClick={() => startEdit(p)} 
                  title={devuelto ? "No se puede editar un préstamo devuelto" : "Editar"}
                  className={`${styles.botonAcciones} ${devuelto ? styles.botonDeshabilitado : ''}`}
                  disabled={devuelto}
                >
                  ✎
                </button>
                <label
                  style={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: "0.3rem",
                  }}
                >
                  
                </label>
                <button
                  onClick={async () => {
                    if (!window.confirm("Eliminar este préstamo?")) return;
                    try {
                      await eliminarPrestamoAPI(p.id);
                      if (typeof onRefresh === "function") await onRefresh();
                    } catch (err) {
                      alert("Error al eliminar préstamo");
                    }
                  }}
                  className={styles.botonAcciones}
                  title="Eliminar Préstamo"
                >
                  🗑
                </button>
              </>
            )}
          </div>
        </td>
      </tr>
    );
  });

  return (
    <div className={styles.prestamosContainer}>
      <div className={styles.tableWrapper}>
        <table className={styles.prestamosTabla}>
        <thead>
          <tr>
            <th>Apellido</th>
            <th>Curso</th>
            <th>Carros y máquinas</th>
            <th>Total</th>
            <th>Cargador</th>
            <th>HDMI</th>
            <th>Hs Egreso</th>
            <th>Reingreso</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {prestamos.length === 0 ? (
            <tr>
              <td colSpan={9} style={{ textAlign: "center" }}>
                No hay préstamos para esta lista.
              </td>
            </tr>
          ) : (
            rows
          )}
        </tbody>
        </table>
      </div>
    </div>
  );
}

export default Prestamos_part;
