
import React, { useState, useEffect } from "react";
import NavBar from "./NavBar.jsx";
import styles from "./css_modules/home.module.css";
import { obtenerListasArchivadasAPI, restaurarListaAPI, eliminarListaArchivadaAPI } from "./validaciones_archivo.js";

function Archivo({ onLogout, rol }) {
  const [listasArchivadas, setListasArchivadas] = useState([]);

  useEffect(() => {
    cargarListasArchivadas();
  }, []);

  const cargarListasArchivadas = async () => {
    try {
      const listas = await obtenerListasArchivadasAPI();
      setListasArchivadas(listas);
    } catch (error) {
      console.error("Error al cargar listas archivadas:", error);
    }
  };

  const handleRestaurarLista = async (id_lista) => {
    if (window.confirm("¿Deseas restaurar esta lista a la página principal?")) {
      try {
        await restaurarListaAPI(id_lista);
        await cargarListasArchivadas();
      } catch (error) {
        console.error("Error al restaurar la lista:", error);
      }
    }
  };

  const handleEliminarLista = async (id_lista) => {
    if (window.confirm("¿Estás seguro de que deseas eliminar permanentemente esta lista? Esta acción no se puede deshacer.")) {
      try {
        await eliminarListaArchivadaAPI(id_lista);
        await cargarListasArchivadas();
      } catch (error) {
        console.error("Error al eliminar la lista:", error);
      }
    }
  };

  return (
    <div>
      <NavBar onLogout={onLogout} rol={rol} />
      <div className={styles.container}>
        <h2>Listas Archivadas</h2>
        <div className={styles.listasContainer}>
          {listasArchivadas.map((lista) => (
            <div key={lista.id_lista} className={styles.listaItem}>
              <h3>{lista.nombre}</h3>
              <p>Fecha: {new Date(lista.fecha).toLocaleDateString()}</p>
              <div className={styles.botonesContainer}>
                <button 
                  onClick={() => handleRestaurarLista(lista.id_lista)}
                  className={styles.botonRestaurar}
                >
                  Restaurar Lista
                </button>
                <button 
                  onClick={() => handleEliminarLista(lista.id_lista)}
                  className={styles.botonEliminar}
                >
                  Eliminar Permanentemente
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Archivo;