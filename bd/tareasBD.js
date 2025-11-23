import Tarea from "../models/tarea.js";
import Empleado from "../models/empleado.js";

export async function crearTarea(datos) {
  const hoy = new Date();
  if (datos.fechaLimite && new Date(datos.fechaLimite) < hoy && datos.estado !== "completada") {
    datos.estado = "vencida";
  }
  if (datos.asignado && !(await Empleado.findById(datos.asignado))) {
    throw new Error("Empleado asignado no existe");
  }
  const t = new Tarea(datos);
  await t.save();
  return t;
}

export async function listarTareas(filtro = {}) {
  const hoy = new Date();
  const tareas = await Tarea.find(filtro).populate("asignado").sort({ fechaLimite: 1 });
  for (let t of tareas) {
    if (t.estado === "pendiente" && t.fechaLimite < hoy) {
      t.estado = "vencida";
      await t.save();
    }
  }
  return tareas;
}

export const buscarTareaPorId = (id) => Tarea.findById(id).populate("asignado");

export async function actualizarTarea(id, datos) {
  const hoy = new Date();
  if (datos.estado !== "completada" && new Date(datos.fechaLimite) < hoy) {
    datos.estado = "vencida";
  }
  return await Tarea.findByIdAndUpdate(id, datos, { new: true });
}

export const eliminarTarea = (id) => Tarea.findByIdAndDelete(id);
