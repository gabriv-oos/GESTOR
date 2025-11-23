import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const usuarioSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  rol: {
    type: String,
    enum: ["administrador", "empleado"],
    default: "empleado"
  },
  fotoPerfil: {
    type: String,
    default: ""
  },
  puesto: {
    type: String,
    trim: true,
    default: "Empleado"
  },
  empleadoRef: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Empleado",
    default: null
  }
}, { timestamps: true });

// Hash de contraseña antes de guardar
usuarioSchema.pre("save", async function(next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Método para comparar contraseñas
usuarioSchema.methods.compararPassword = async function(passwordIngresada) {
  return await bcrypt.compare(passwordIngresada, this.password);
};

export default mongoose.model("Usuario", usuarioSchema);