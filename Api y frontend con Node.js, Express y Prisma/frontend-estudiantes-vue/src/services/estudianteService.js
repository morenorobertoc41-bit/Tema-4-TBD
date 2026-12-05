
import axios from 'axios';

const API_URL = 'http://localhost:3000/estudiantes';

// Consultar todos los estudiantes
export const obtenerEstudiantes = () => {
  return axios.get(API_URL);
};

// Consultar estudiante por ID
export const obtenerEstudiantePorId = (id) => {
  return axios.get(`${API_URL}/${id}`);
};

// Registrar estudiante
export const registrarEstudiante = (estudiante) => {
  return axios.post(API_URL, estudiante);
};

// Actualizar estudiante
export const actualizarEstudiante = (id, estudiante) => {
  return axios.put(`${API_URL}/${id}`, estudiante);
};

// Eliminar estudiante
export const eliminarEstudiante = (id) => {
  return axios.delete(`${API_URL}/${id}`);
};
