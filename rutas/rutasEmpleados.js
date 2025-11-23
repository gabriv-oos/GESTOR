import express from "express";
import {
  listarEmpleados,
  crearEmpleado,
  buscarEmpleadoPorId,
  actualizarEmpleado,
  eliminarEmpleado
} from "../bd/empleadosBD.js";
import { listarTareas } from "../bd/tareasBD.js";
import { verificarAdministrador } from "../middleware/auth.js";

const router = express.Router();

// Listar empleados (solo admin)
router.get("/admin/empleados", verificarAdministrador, async (req, res) => {
  try {
    const empleados = await listarEmpleados();
    res.render("empleados", {
      titulo: "Empleados",
      empleados,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId
    });
  } catch (err) {
    console.error("Error listando empleados:", err);
    res.status(500).send("Error");
  }
});

// Formulario nuevo empleado (solo admin)
router.get("/admin/empleados/nuevo", verificarAdministrador, (req, res) => {
  res.render("nuevo_empleado", {
    titulo: "Nuevo Empleado",
    error: null,
    usuario: req.session.usuario,
    usuarioId: req.session.usuarioId,
    volver: req.query.volver || "/admin/empleados"
  });
});

// Crear empleado (solo admin)
router.post("/admin/empleados/nuevo", verificarAdministrador, async (req, res) => {
  try {
    await crearEmpleado(req.body);
    // Redirige a la URL de "volver" si existe, si no a /admin/empleados
    res.redirect(req.body.volver || "/admin/empleados");
  } catch (err) {
    console.error("Error creando empleado:", err);
    res.render("nuevo_empleado", {
      titulo: "Nuevo Empleado",
      error: err.message,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId,
      volver: req.body.volver || "/admin/empleados"
    });
  }
});

// Formulario editar empleado (solo admin)
router.get("/admin/empleados/:id/editar", verificarAdministrador, async (req, res) => {
  try {
    const empleado = await buscarEmpleadoPorId(req.params.id);
    if (!empleado) {
      return res.status(404).send("Empleado no encontrado");
    }
    res.render("editar_empleado", {
      titulo: "Editar Empleado",
      empleado,
      error: null,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId
    });
  } catch (err) {
    console.error("Error cargando empleado:", err);
    res.status(500).send("Error");
  }
});

// Actualizar empleado (solo admin)
router.post("/admin/empleados/:id/editar", verificarAdministrador, async (req, res) => {
  try {
    await actualizarEmpleado(req.params.id, req.body);
    res.redirect("/admin/empleados");
  } catch (err) {
    console.error("Error actualizando empleado:", err);
    const empleado = await buscarEmpleadoPorId(req.params.id);
    res.render("editar_empleado", {
      titulo: "Editar Empleado",
      empleado,
      error: err.message,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId
    });
  }
});

// Ver perfil de empleado con sus tareas (solo admin)
router.get("/admin/empleados/:id", verificarAdministrador, async (req, res) => {
  try {
    const empleado = await buscarEmpleadoPorId(req.params.id);
    if (!empleado) {
      return res.status(404).send("Empleado no encontrado");
    }

    const tareas = await listarTareas({ asignado: req.params.id });

    const estadisticas = {
      pendientes: tareas.filter(t => t.estado === "pendiente").length,
      completadas: tareas.filter(t => t.estado === "completada").length,
      vencidas: tareas.filter(t => t.estado === "vencida").length
    };

    res.render("empleado_detalle", {
      titulo: `Perfil: ${empleado.nombre}`,
      empleado,
      tareas,
      estadisticas,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId
    });
  } catch (err) {
    console.error("Error cargando empleado:", err);
    res.status(500).send("Error");
  }
});

// Eliminar empleado (solo admin)
router.post("/admin/empleados/:id/eliminar", verificarAdministrador, async (req, res) => {
  try {
    await eliminarEmpleado(req.params.id);
    res.redirect("/admin/empleados");
  } catch (err) {
    console.error("Error eliminando empleado:", err);
    res.status(500).send("Error");
  }
});

export default router;
