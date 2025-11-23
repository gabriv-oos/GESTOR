import Usuario from "../models/usuario.js";
import Empleado from "../models/empleado.js";
import mongoose from "mongoose";

// Crear un nuevo usuario
export const crearUsuario = async (datos) => {
    try {
        const usuarioExiste = await Usuario.findOne({ email: datos.email });
        if (usuarioExiste) {
            throw new Error("El correo ya está registrado");
        }

        // Si es empleado, crear también el registro en Empleados
        let empleadoRef = null;
        if (datos.rol === "empleado") {
            const empleado = await Empleado.create({
                nombre: datos.nombre,
                puesto: datos.puesto || "Empleado",
                tipo: "empleado"
            });
            empleadoRef = empleado._id;
        }

        // Debug: mostrar datos entrantes (evitar exponer en producción)
        console.log("crearUsuario - datos entrantes:", {
            nombre: datos.nombre,
            email: datos.email,
            rol: datos.rol,
            puesto: datos.puesto
        });

        // Normalizar email y también guardar el campo `correo` por compatibilidad
        let emailNormalizado = datos.email ? datos.email.toLowerCase().trim() : null;

        // Si no hay email, crear un valor placeholder único para `correo` para evitar
        // el índice único sobre `correo` que produce E11000 cuando hay varios nulls.
        if (!emailNormalizado) {
            const placeholder = `user_${new mongoose.Types.ObjectId().toString()}@example.local`;
            emailNormalizado = null; // dejamos email null si no se proporcionó
            // guardaremos correo con placeholder único
        }

        const nuevoUsuarioPayload = {
            nombre: datos.nombre,
            email: emailNormalizado,
            correo: emailNormalizado || `user_${new mongoose.Types.ObjectId().toString()}@example.local`,
            password: datos.password,
            rol: datos.rol || "empleado",
            puesto: datos.puesto || "Empleado",
            empleadoRef
        };

        console.log("crearUsuario - payload a crear:", {
            nombre: nuevoUsuarioPayload.nombre,
            email: nuevoUsuarioPayload.email,
            correo: nuevoUsuarioPayload.correo,
            rol: nuevoUsuarioPayload.rol
        });

        // Validar presencia de contraseña
        if (!nuevoUsuarioPayload.password) {
            throw new Error("La contraseña es requerida");
        }

        const usuario = await Usuario.create(nuevoUsuarioPayload);

        return usuario;
    } catch (err) {
        console.error("Error crearUsuario:", err);
        throw err;
    }
};

// Buscar usuario por email
export const buscarUsuarioPorEmail = async (email) => {
    try {
        return await Usuario.findOne({ email }).populate("empleadoRef");
    } catch (err) {
        console.error("Error buscarUsuarioPorEmail:", err);
        return null;
    }
};

// Buscar usuario por ID
export const buscarUsuarioPorId = async (id) => {
    try {
        return await Usuario.findById(id).populate("empleadoRef");
    } catch (err) {
        console.error("Error buscarUsuarioPorId:", err);
        return null;
    }
};

// Actualizar usuario
export const actualizarUsuario = async (id, datos) => {
    try {
        // Si se actualiza el nombre y tiene empleadoRef, actualizar también el empleado
        const usuario = await Usuario.findById(id);
        if (usuario && usuario.empleadoRef && datos.nombre) {
            await Empleado.findByIdAndUpdate(usuario.empleadoRef, {
                nombre: datos.nombre,
                puesto: datos.puesto || usuario.puesto
            });
        }

        // Si no viene password, eliminar para no sobreescribir con vacío
        if (datos.password === "" || datos.password === undefined) {
            delete datos.password;
        }

        // Si se actualiza la contraseña, usar el documento y save() para que corra el pre('save')
        if (datos.password) {
            usuario.password = datos.password;
        }

        // Actualizar otros campos en el documento recuperado
        if (datos.nombre) usuario.nombre = datos.nombre;
        if (datos.email) {
            const emailNormalizado = datos.email.toLowerCase().trim();
            usuario.email = emailNormalizado;
            usuario.correo = emailNormalizado; // mantener compatibilidad
        }
        if (datos.puesto) usuario.puesto = datos.puesto;
        if (datos.fotoPerfil !== undefined) usuario.fotoPerfil = datos.fotoPerfil;

        await usuario.save();

        return await Usuario.findById(id,).populate("empleadoRef");
    } catch (err) {
        console.error("Error actualizarUsuario:", err);
        throw err;
    }
};

// Listar todos los usuarios
export const listarUsuarios = async () => {
    try {
        return await Usuario.find().populate("empleadoRef").sort({ nombre: 1 });
    } catch (err) {
        console.error("Error listarUsuarios:", err);
        return [];
    }
};

// Eliminar usuario
export const eliminarUsuario = async (id) => {
    try {
        const usuario = await Usuario.findById(id);
        if (usuario && usuario.empleadoRef) {
            await Empleado.findByIdAndDelete(usuario.empleadoRef);
        }
        return await Usuario.findByIdAndDelete(id);
    } catch (err) {
        console.error("Error eliminarUsuario:", err);
        throw err;
    }
};