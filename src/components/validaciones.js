export async function useValidar(usuario, contraseña) {
  try {
    const response = await fetch("http://localhost:3000/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ usuario, contraseña }),
    });

    // Si está OK devolvemos el rol
    if (response.ok) {
      const data = await response.json();
      return { ok: true, rol: data.rol };
    }

    // Intentamos deducir qué campo falló a partir del status o del cuerpo
    const result = { ok: false, field: "general", message: "Error de autenticación" };

    // Si el backend usa status específicos, mapeamos a campos
    if (response.status === 404) {
      result.field = "usuario";
      result.message = "Usuario no encontrado";
      return result;
    }
    if (response.status === 401) {
      result.field = "contraseña";
      result.message = "Contraseña incorrecta";
      return result;
    }

    // Si el backend devuelve un cuerpo con info, la usamos
    try {
      const body = await response.json();
      if (body && body.error) {
        // Ejemplos: { error: 'usuario' } o { error: 'contraseña' }
        if (body.error === "usuario") {
          result.field = "usuario";
          result.message = body.message || "Usuario no encontrado";
        } else if (body.error === "contraseña" || body.error === "password") {
          result.field = "contraseña";
          result.message = body.message || "Contraseña incorrecta";
        } else if (typeof body.error === "string") {
          result.message = body.error;
        }
      }
    } catch (e) {
      // no JSON body o parse fail -> dejamos message genérica
    }

    return result;
  } catch (error) {
    console.error("Error al validar:", error);
    return { ok: false, field: "general", message: "No se pudo conectar al servidor" };
  }
}

export async function registrarPrestamo(prestamoData) {
  try {
    const response = await fetch("http://localhost:3000/nuevo_prestamo", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(prestamoData),
    });

    return response.ok;
  } catch (error) {
    console.error("Error al registrar préstamo:", error);
    return false;
  }
}
export async function agregarListaAPI(nombre, fecha) {
  const response = await fetch("http://localhost:3000/api/agregarlista", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ nombre, fecha }),
  });
  if (!response.ok) {
    throw new Error("Error al agregar la lista");
  }
  return await response.json();
}
export async function eliminarListaAPI(id) {
  const response = await fetch(`http://localhost:3000/api/listas/${id}/archivar`, {
    method: "PUT",
  });
  if (!response.ok) {
    throw new Error("Error al eliminar la lista");
  }
  return await response.json();
}
export async function obtenerListasAPI() {
  const response = await fetch("http://localhost:3000/api/listas");
  if (!response.ok) {
    throw new Error("Error al obtener listas");
  }
  return await response.json();
}
export async function obtenerPrestamosPorLista(id_lista) {
  const response = await fetch(
    `http://localhost:3000/api/prestamos/${id_lista}`
  );
  if (!response.ok) {
    throw new Error("Error al obtener préstamos");
  }
  return await response.json();
}

export async function eliminarPrestamoAPI(id) {
  const response = await fetch(`http://localhost:3000/api/prestamos/${id}`, {
    method: "DELETE",
  });
  if (!response.ok) throw new Error("Error al eliminar préstamo");
  return await response.json();
}

export async function completarPrestamoAPI(id) {
  const response = await fetch(
    `http://localhost:3000/api/prestamos/${id}/completar`,
    { method: "PUT" }
  );
  if (!response.ok) throw new Error("Error al completar préstamo");
  return await response.json();
}

export async function updatePrestamoAPI(id, body) {
  const response = await fetch(`http://localhost:3000/api/prestamos/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) throw new Error("Error al actualizar préstamo");
  return await response.json();
}
export async function toggleDevueltoAPI(id) {
  const response = await fetch(
    `http://localhost:3000/api/prestamos/${id}/toggle_devuelto`,
    {
      method: "PUT",
    }
  );
  if (!response.ok) throw new Error("Error al alternar devuelto");
  return await response.json();
}
