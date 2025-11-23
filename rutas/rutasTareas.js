import express from "express";
import {
  crearTarea,
  listarTareas,
  buscarTareaPorId,
  actualizarTarea,
  eliminarTarea
} from "../bd/tareasBD.js";
import { listarEmpleados } from "../bd/empleadosBD.js";
import { verificarAutenticacion, verificarAdministrador, verificarEmpleado } from "../middleware/auth.js";

const router = express.Router();

// RUTAS PARA ADMINISTRADOR 

// Dashboard del administrador
router.get("/admin/dashboard", verificarAdministrador, async (req, res) => {
  try {
    const tareas = await listarTareas();
    const empleados = await listarEmpleados();

    const estadisticas = {
      totalTareas: tareas.length,
      pendientes: tareas.filter(t => t.estado === "pendiente").length,
      completadas: tareas.filter(t => t.estado === "completada").length,
      vencidas: tareas.filter(t => t.estado === "vencida").length,
      totalEmpleados: empleados.length
    };

    res.render("dashboard", {
      titulo: "Dashboard Administrador",
      tareas,
      empleados,
      estadisticas,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId
    });
  } catch (err) {
    console.error("Error en dashboard:", err);
    res.status(500).send("Error al cargar el dashboard");
  }
});

// Listar todas las tareas (admin)
router.get("/admin/tareas", verificarAdministrador, async (req, res) => {
  try {
    const tareas = await listarTareas();
    res.render("mostrar_tareas", {
      titulo: "Todas las Tareas",
      tareas,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId
    });
  } catch (err) {
    console.error("Error listando tareas:", err);
    res.status(500).send("Error");
  }
});

// Formulario para crear tarea (admin)
router.get("/admin/tareas/nueva", verificarAdministrador, async (req, res) => {
  try {
    const empleados = await listarEmpleados();
    res.render("nueva_tarea", {
      titulo: "Nueva Tarea",
      empleados,
      error: null,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId
    });
  } catch (err) {
    console.error("Error cargando formulario:", err);
    res.status(500).send("Error");
  }
});

// Crear tarea (admin)
router.post("/admin/tareas/nueva", verificarAdministrador, async (req, res) => {
  try {
    await crearTarea(req.body);
    res.redirect("/admin/tareas");
  } catch (err) {
    console.error("Error creando tarea:", err);
    const empleados = await listarEmpleados();
    res.render("nueva_tarea", {
      titulo: "Nueva Tarea",
      empleados,
      error: err.message,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId
    });
  }
});

// Formulario para editar tarea (admin)
router.get("/admin/tareas/:id/editar", verificarAdministrador, async (req, res) => {
  try {
    const tarea = await buscarTareaPorId(req.params.id);
    const empleados = await listarEmpleados();

    if (!tarea) {
      return res.status(404).send("Tarea no encontrada");
    }

    res.render("editar_tarea", {
      titulo: "Editar Tarea",
      tarea,
      empleados,
      error: null,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId
    });
  } catch (err) {
    console.error("Error cargando tarea:", err);
    res.status(500).send("Error");
  }
});

// Actualizar tarea (admin)
router.post("/admin/tareas/:id/editar", verificarAdministrador, async (req, res) => {
  try {
    await actualizarTarea(req.params.id, req.body);
    res.redirect("/admin/tareas");
  } catch (err) {
    console.error("Error actualizando tarea:", err);
    const tarea = await buscarTareaPorId(req.params.id);
    const empleados = await listarEmpleados();
    res.render("editar_tarea", {
      titulo: "Editar Tarea",
      tarea,
      empleados,
      error: err.message,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId
    });
  }
});

// Eliminar tarea (admin)
router.post("/admin/tareas/:id/eliminar", verificarAdministrador, async (req, res) => {
  try {
    await eliminarTarea(req.params.id);
    res.redirect("/admin/tareas");
  } catch (err) {
    console.error("Error eliminando tarea:", err);
    res.status(500).send("Error");
  }
});

// RUTAS PARA EMPLEADO 

// Mis tareas (empleado)
router.get("/empleado/mis-tareas", verificarEmpleado, async (req, res) => {
  try {
    const empleadoId = req.session.empleadoId;
    if (!empleadoId) {
      return res.status(400).send("No se encontró el ID del empleado");
    }

    const tareas = await listarTareas({ asignado: empleadoId });

    const estadisticas = {
      pendientes: tareas.filter(t => t.estado === "pendiente").length,
      completadas: tareas.filter(t => t.estado === "completada").length,
      vencidas: tareas.filter(t => t.estado === "vencida").length
    };

    res.render("empleado_tareas", {
      titulo: "Mis Tareas",
      tareas,
      estadisticas,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId
    });
  } catch (err) {
    console.error("Error listando tareas del empleado:", err);
    res.status(500).send("Error");
  }
});

// Ver detalle de tarea (empleado)
router.get("/empleado/tareas/:id", verificarEmpleado, async (req, res) => {
  try {
    const tarea = await buscarTareaPorId(req.params.id);

    if (!tarea) {
      return res.status(404).send("Tarea no encontrada");
    }

    // Verificar que la tarea pertenece al empleado
    if (tarea.asignado._id.toString() !== req.session.empleadoId) {
      return res.status(403).send("No tienes permiso para ver esta tarea");
    }

    res.render("empleado_tarea_detalle", {
      titulo: "Detalle de Tarea",
      tarea,
      usuario: req.session.usuario,
      usuarioId: req.session.usuarioId
    });
  } catch (err) {
    console.error("Error cargando tarea:", err);
    res.status(500).send("Error");
  }
});

// Marcar tarea como completada (empleado)
router.post("/empleado/tareas/:id/completar", verificarEmpleado, async (req, res) => {
  try {
    const tarea = await buscarTareaPorId(req.params.id);

    if (!tarea) {
      return res.status(404).send("Tarea no encontrada");
    }

    // Verificar que la tarea pertenece al empleado
    if (tarea.asignado._id.toString() !== req.session.empleadoId) {
      return res.status(403).send("No tienes permiso para modificar esta tarea");
    }

    await actualizarTarea(req.params.id, { estado: "completada" });
    res.redirect("/empleado/mis-tareas");
  } catch (err) {
    console.error("Error completando tarea:", err);
    res.status(500).send("Error");
  }
});

export default router;