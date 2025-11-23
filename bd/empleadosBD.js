import Empleado from "../models/empleado.js";

// Listar todos los empleados
export const listarEmpleados = async () => {
  try {
    return await Empleado.find().sort({ nombre: 1 });
  } catch (err) {
    console.error("Error listarEmpleados:", err);
    return [];
  }
};

// Crear un nuevo empleado
export const crearEmpleado = async (datos) => {
  try {
    return await Empleado.create(datos);
  } catch (err) {
    console.error("Error crearEmpleado:", err);
    throw err;
  }
};

// Buscar un empleado por ID
export const buscarEmpleadoPorId = async (id) => {
  try {
    return await Empleado.findById(id);
  } catch (err) {
    console.error("Error buscarEmpleadoPorId:", err);
    return null;
  }
};

// Actualizar un empleado por ID
export const actualizarEmpleado = async (id, datos) => {
  try {
    return await Empleado.findByIdAndUpdate(id, datos, { new: true });
  } catch (err) {
    console.error("Error actualizarEmpleado:", err);
    throw err;
  }
};

// Eliminar un empleado por ID
export const eliminarEmpleado = async (id) => {
  try {
    return await Empleado.findByIdAndDelete(id);
  } catch (err) {
    console.error("Error eliminarEmpleado:", err);
    throw err;
  }
};
