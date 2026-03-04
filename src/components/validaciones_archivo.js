export async function obtenerListasArchivadasAPI() {
  const response = await fetch("http://localhost:3000/api/listas/archivadas");
  if (!response.ok) {
    throw new Error("Error al obtener listas archivadas");
  }
  return await response.json();
}

export async function restaurarListaAPI(id) {
  const response = await fetch(`http://localhost:3000/api/listas/${id}/restaurar`, {
    method: "PUT",
  });
  if (!response.ok) {
    throw new Error("Error al restaurar la lista");
  }
  return await response.json();
}

export async function eliminarListaArchivadaAPI(id) {
  const response = await fetch(`http://localhost:3000/api/listas/archivadas/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) {
    throw new Error("Error al eliminar la lista archivada");
  }
  return await response.json();
}