
<script setup>
import { ref, computed, onMounted } from 'vue';

import {
  obtenerEstudiantes,
  registrarEstudiante,
  actualizarEstudiante,
  eliminarEstudiante
} from './services/estudianteService';

// NAVEGACIÓN
const seccionActual = ref('inicio');

// ESTUDIANTES
const estudiantes = ref([]);
const cargando = ref(false);
const error = ref('');

// CARRERAS
const carreras = [
  'Ingeniería en Sistemas Computacionales',
  'Ingeniería Civil',
  'Ingeniería Industrial',
  'Ingeniería en Gestión Empresarial',
  'Ingeniería Mecatrónica',
  'Ingeniería Informática',
  'Ingeniería Ambiental',
  'Ingeniería Electrónica',
  'Ingeniería en Tecnologías de la Información'
];

// FORMULARIO REGISTRAR
const nuevoEstudiante = ref({
  matricula: '',
  nombre: '',
  apellidos: '',
  carrera: '',
  correo: ''
});

const registrando = ref(false);
const mensajeRegistro = ref('');
const errorRegistro = ref('');

// FORMULARIO ACTUALIZAR
const busquedaActualizar = ref('');
const idActualizar = ref(null);

const estudianteActualizar = ref({
  matricula: '',
  nombre: '',
  apellidos: '',
  carrera: '',
  correo: ''
});

const actualizando = ref(false);
const mensajeActualizar = ref('');
const errorActualizar = ref('');

// FORMULARIO ELIMINAR
const busquedaEliminar = ref('');
const idEliminar = ref(null);
const eliminando = ref(false);
const mensajeEliminar = ref('');
const errorEliminar = ref('');

// NORMALIZAR TEXTO PARA BUSCAR SIN IMPORTAR ACENTOS
const normalizar = (texto) => {
  return String(texto ?? '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
};

// GET - CONSULTAR ESTUDIANTES
const consultarEstudiantes = async () => {
  cargando.value = true;
  error.value = '';

  try {
    const respuesta = await obtenerEstudiantes();
    estudiantes.value = respuesta.data;
  } catch (err) {
    console.error(err);
    error.value = 'No se pudieron consultar los estudiantes.';
  } finally {
    cargando.value = false;
  }
};

// CAMBIAR SECCIÓN
const cambiarSeccion = async (seccion) => {
  seccionActual.value = seccion;

  if (
    seccion === 'registrar' ||
    seccion === 'consultar' ||
    seccion === 'actualizar' ||
    seccion === 'eliminar'
  ) {
    await consultarEstudiantes();
  }
};

// VERIFICAR MATRÍCULA REPETIDA
const matriculaDuplicada = computed(() => {
  const matricula = nuevoEstudiante.value.matricula.trim();

  if (!matricula) return false;

  return estudiantes.value.some(
    estudiante => estudiante.matricula === matricula
  );
});

// POST - REGISTRAR
const guardarEstudiante = async () => {
  mensajeRegistro.value = '';
  errorRegistro.value = '';

  if (matriculaDuplicada.value) {
    errorRegistro.value = 'Esta matrícula ya está registrada.';
    return;
  }

  registrando.value = true;

  try {
    await registrarEstudiante(nuevoEstudiante.value);

    mensajeRegistro.value =
      'Estudiante registrado correctamente.';

    nuevoEstudiante.value = {
      matricula: '',
      nombre: '',
      apellidos: '',
      carrera: '',
      correo: ''
    };

    await consultarEstudiantes();
  } catch (err) {
    console.error(err);

    errorRegistro.value =
      err.response?.data?.error ||
      'No se pudo registrar el estudiante.';
  } finally {
    registrando.value = false;
  }
};

// BUSCADOR PARA ACTUALIZAR
const estudiantesFiltradosActualizar = computed(() => {
  const texto = normalizar(busquedaActualizar.value.trim());

  if (!texto || idActualizar.value !== null) return [];

  return estudiantes.value.filter(estudiante => {
    const nombreCompleto =
      `${estudiante.nombre} ${estudiante.apellidos}`;

    return (
      normalizar(nombreCompleto).includes(texto) ||
      normalizar(estudiante.matricula).includes(texto)
    );
  }).slice(0, 8);
});

// SELECCIONAR ESTUDIANTE PARA ACTUALIZAR
const seleccionarActualizar = (estudiante) => {
  idActualizar.value = estudiante.id;

  busquedaActualizar.value =
    `${estudiante.nombre} ${estudiante.apellidos}`;

  estudianteActualizar.value = {
    matricula: estudiante.matricula,
    nombre: estudiante.nombre,
    apellidos: estudiante.apellidos,
    carrera: estudiante.carrera,
    correo: estudiante.correo
  };

  mensajeActualizar.value = '';
  errorActualizar.value = '';
};

// LIMPIAR SELECCIÓN SI CAMBIA LA BÚSQUEDA
const cambiarBusquedaActualizar = () => {
  idActualizar.value = null;
  mensajeActualizar.value = '';
  errorActualizar.value = '';
};

// PUT - ACTUALIZAR
const guardarActualizacion = async () => {
  mensajeActualizar.value = '';
  errorActualizar.value = '';

  if (idActualizar.value === null) {
    errorActualizar.value = 'Selecciona un estudiante.';
    return;
  }

  actualizando.value = true;

  try {
    await actualizarEstudiante(
      idActualizar.value,
      estudianteActualizar.value
    );

    mensajeActualizar.value =
      'Estudiante actualizado correctamente.';

    await consultarEstudiantes();
  } catch (err) {
    console.error(err);

    errorActualizar.value =
      err.response?.data?.error ||
      'No se pudo actualizar el estudiante.';
  } finally {
    actualizando.value = false;
  }
};

// BUSCADOR PARA ELIMINAR
const estudiantesFiltradosEliminar = computed(() => {
  const texto = normalizar(busquedaEliminar.value.trim());

  if (!texto || idEliminar.value !== null) return [];

  return estudiantes.value.filter(estudiante => {
    const nombreCompleto =
      `${estudiante.nombre} ${estudiante.apellidos}`;

    return (
      normalizar(nombreCompleto).includes(texto) ||
      normalizar(estudiante.matricula).includes(texto)
    );
  }).slice(0, 8);
});

// SELECCIONAR PARA ELIMINAR
const seleccionarEliminar = (estudiante) => {
  idEliminar.value = estudiante.id;

  busquedaEliminar.value =
    `${estudiante.nombre} ${estudiante.apellidos}`;

  mensajeEliminar.value = '';
  errorEliminar.value = '';
};

// LIMPIAR SELECCIÓN AL ESCRIBIR
const cambiarBusquedaEliminar = () => {
  idEliminar.value = null;
  mensajeEliminar.value = '';
  errorEliminar.value = '';
};

// ESTUDIANTE SELECCIONADO
const estudianteSeleccionadoEliminar = computed(() => {
  return estudiantes.value.find(
    estudiante => estudiante.id === idEliminar.value
  );
});

// DELETE - ELIMINAR
const borrarEstudiante = async () => {
  mensajeEliminar.value = '';
  errorEliminar.value = '';

  if (idEliminar.value === null) {
    errorEliminar.value = 'Selecciona un estudiante.';
    return;
  }

  const confirmar = window.confirm(
    '¿Estás seguro de eliminar este estudiante?'
  );

  if (!confirmar) return;

  eliminando.value = true;

  try {
    await eliminarEstudiante(idEliminar.value);

    mensajeEliminar.value =
      'Estudiante eliminado correctamente.';

    idEliminar.value = null;
    busquedaEliminar.value = '';

    await consultarEstudiantes();
  } catch (err) {
    console.error(err);

    errorEliminar.value =
      err.response?.data?.error ||
      'No se pudo eliminar el estudiante.';
  } finally {
    eliminando.value = false;
  }
};

onMounted(() => {
  consultarEstudiantes();
});
</script>

<template>
  <div class="aplicacion">

    <!-- MENÚ LATERAL -->
    <aside class="menu-lateral">
      <div class="marca">
        <div class="logo">🎓</div>
        <h2>GESTIÓN ESCOLAR</h2>
        <p>Sistema de estudiantes</p>
      </div>

      <nav class="navegacion">
        <button
          :class="{ activo: seccionActual === 'inicio' }"
          @click="cambiarSeccion('inicio')"
        >
          🏠 Inicio
        </button>

        <button
          :class="{ activo: seccionActual === 'registrar' }"
          @click="cambiarSeccion('registrar')"
        >
          ➕ Registrar estudiante
        </button>

        <button
          :class="{ activo: seccionActual === 'consultar' }"
          @click="cambiarSeccion('consultar')"
        >
          📋 Consultar estudiantes
        </button>

        <button
          :class="{ activo: seccionActual === 'actualizar' }"
          @click="cambiarSeccion('actualizar')"
        >
          ✏️ Actualizar estudiante
        </button>

        <button
          :class="{ activo: seccionActual === 'eliminar' }"
          @click="cambiarSeccion('eliminar')"
        >
          🗑️ Eliminar estudiante
        </button>
      </nav>

      <div class="pie-menu">
        Vue.js + Express + Prisma
      </div>
    </aside>

    <!-- CONTENIDO -->
    <main class="contenido">
      <header class="encabezado">
        <div>
          <h1>SISTEMA DE GESTIÓN DE ESTUDIANTES</h1>
          <p>Administración de información académica</p>
        </div>
        <div class="etiqueta">API REST</div>
      </header>

      <!-- INICIO -->
      <section
        v-if="seccionActual === 'inicio'"
        class="panel bienvenida"
      >
        <div class="icono-bienvenida">🎓</div>

        <h2>BIENVENIDO AL SISTEMA</h2>

        <p>
          Esta aplicación permite registrar, consultar,
          actualizar y eliminar estudiantes mediante una
          interfaz desarrollada con Vue.js, conectada
          a una API REST con Express, Prisma y PostgreSQL.
        </p>

        <button
          class="boton-principal"
          @click="cambiarSeccion('consultar')"
        >
          Consultar estudiantes
        </button>
      </section>

      <!-- GET -->
      <section
        v-else-if="seccionActual === 'consultar'"
        class="panel"
      >
        <div class="titulo-seccion">
          <h2>Consultar estudiantes</h2>
          <p>Listado de estudiantes registrados.</p>
        </div>

        <button
          class="boton-principal"
          @click="consultarEstudiantes"
        >
          Actualizar lista
        </button>

        <p v-if="cargando">Cargando estudiantes...</p>

        <p v-if="error" class="mensaje-error">
          {{ error }}
        </p>

        <div
          v-if="!cargando && !error && estudiantes.length"
          class="contenedor-tabla"
        >
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Matrícula</th>
                <th>Nombre</th>
                <th>Apellidos</th>
                <th>Carrera</th>
                <th>Correo</th>
              </tr>
            </thead>

            <tbody>
              <tr
                v-for="estudiante in estudiantes"
                :key="estudiante.id"
              >
                <td>{{ estudiante.id }}</td>
                <td>{{ estudiante.matricula }}</td>
                <td>{{ estudiante.nombre }}</td>
                <td>{{ estudiante.apellidos }}</td>
                <td>{{ estudiante.carrera }}</td>
                <td>{{ estudiante.correo }}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <p
          v-if="!cargando && !error && !estudiantes.length"
        >
          No hay estudiantes registrados.
        </p>
      </section>

      <!-- POST -->
      <section
        v-else-if="seccionActual === 'registrar'"
        class="panel"
      >
        <div class="titulo-seccion">
          <h2>Registrar estudiante</h2>
          <p>Ingresa los datos del nuevo estudiante.</p>
        </div>

        <form
          class="formulario-estudiante"
          @submit.prevent="guardarEstudiante"
        >
          <div class="campo">
            <label>Matrícula</label>
            <input
              v-model.trim="nuevoEstudiante.matricula"
              type="text"
              placeholder="Ejemplo: 261250008"
              required
            />

            <small
              v-if="matriculaDuplicada"
              class="mensaje-error"
            >
              Esta matrícula ya está registrada.
            </small>
          </div>

          <div class="campo">
            <label>Nombre</label>
            <input
              v-model.trim="nuevoEstudiante.nombre"
              type="text"
              placeholder="Nombre del estudiante"
              required
            />
          </div>

          <div class="campo">
            <label>Apellidos</label>
            <input
              v-model.trim="nuevoEstudiante.apellidos"
              type="text"
              placeholder="Apellidos del estudiante"
              required
            />
          </div>

          <div class="campo">
            <label>Carrera</label>
            <input
              v-model.trim="nuevoEstudiante.carrera"
              type="text"
              list="carreras-registro"
              placeholder="Escribe o selecciona una carrera"
              autocomplete="off"
              required
            />

            <datalist id="carreras-registro">
              <option
                v-for="carrera in carreras"
                :key="carrera"
                :value="carrera"
              ></option>
            </datalist>
          </div>

          <div class="campo">
            <label>Correo electrónico</label>
            <input
              v-model.trim="nuevoEstudiante.correo"
              type="email"
              placeholder="correo@ejemplo.com"
              required
            />
          </div>

          <button
            type="submit"
            class="boton-principal"
            :disabled="registrando || matriculaDuplicada"
          >
            {{ registrando ? 'Registrando...' : 'Registrar estudiante' }}
          </button>

          <p v-if="mensajeRegistro" class="mensaje-exito">
            {{ mensajeRegistro }}
          </p>

          <p v-if="errorRegistro" class="mensaje-error">
            {{ errorRegistro }}
          </p>
        </form>
      </section>

      <!-- PUT -->
      <section
        v-else-if="seccionActual === 'actualizar'"
        class="panel"
      >
        <div class="titulo-seccion">
          <h2>Actualizar estudiante</h2>
          <p>
            Escribe el nombre, apellido o matrícula
            del estudiante que deseas actualizar.
          </p>
        </div>

        <div class="campo buscador">
          <label>Buscar estudiante</label>

          <input
            v-model="busquedaActualizar"
            type="text"
            placeholder="Escribe un nombre o matrícula..."
            autocomplete="off"
            @input="cambiarBusquedaActualizar"
          />

          <div
            v-if="estudiantesFiltradosActualizar.length"
            class="resultados-busqueda"
          >
            <button
              v-for="estudiante in estudiantesFiltradosActualizar"
              :key="estudiante.id"
              type="button"
              class="opcion-estudiante"
              @click="seleccionarActualizar(estudiante)"
            >
              <strong>
                {{ estudiante.nombre }}
                {{ estudiante.apellidos }}
              </strong>
              <small>
                Matrícula: {{ estudiante.matricula }}
              </small>
            </button>
          </div>
        </div>

        <form
          v-if="idActualizar !== null"
          class="formulario-estudiante"
          @submit.prevent="guardarActualizacion"
        >
          <div class="campo">
            <label>Matrícula</label>
            <input
              v-model.trim="estudianteActualizar.matricula"
              type="text"
              required
            />
          </div>

          <div class="campo">
            <label>Nombre</label>
            <input
              v-model.trim="estudianteActualizar.nombre"
              type="text"
              required
            />
          </div>

          <div class="campo">
            <label>Apellidos</label>
            <input
              v-model.trim="estudianteActualizar.apellidos"
              type="text"
              required
            />
          </div>

          <div class="campo">
            <label>Carrera</label>
            <input
              v-model.trim="estudianteActualizar.carrera"
              type="text"
              list="carreras-actualizar"
              autocomplete="off"
              required
            />

            <datalist id="carreras-actualizar">
              <option
                v-for="carrera in carreras"
                :key="carrera"
                :value="carrera"
              ></option>
            </datalist>
          </div>

          <div class="campo">
            <label>Correo electrónico</label>
            <input
              v-model.trim="estudianteActualizar.correo"
              type="email"
              required
            />
          </div>

          <button
            type="submit"
            class="boton-principal"
            :disabled="actualizando"
          >
            {{ actualizando ? 'Actualizando...' : 'Guardar cambios' }}
          </button>
        </form>

        <p v-if="mensajeActualizar" class="mensaje-exito">
          {{ mensajeActualizar }}
        </p>

        <p v-if="errorActualizar" class="mensaje-error">
          {{ errorActualizar }}
        </p>
      </section>

      <!-- DELETE -->
      <section
        v-else-if="seccionActual === 'eliminar'"
        class="panel"
      >
        <div class="titulo-seccion">
          <h2>Eliminar estudiante</h2>
          <p>
            Escribe el nombre, apellido o matrícula
            del estudiante que deseas eliminar.
          </p>
        </div>

        <div class="campo buscador">
          <label>Buscar estudiante</label>

          <input
            v-model="busquedaEliminar"
            type="text"
            placeholder="Escribe un nombre o matrícula..."
            autocomplete="off"
            @input="cambiarBusquedaEliminar"
          />

          <div
            v-if="estudiantesFiltradosEliminar.length"
            class="resultados-busqueda"
          >
            <button
              v-for="estudiante in estudiantesFiltradosEliminar"
              :key="estudiante.id"
              type="button"
              class="opcion-estudiante"
              @click="seleccionarEliminar(estudiante)"
            >
              <strong>
                {{ estudiante.nombre }}
                {{ estudiante.apellidos }}
              </strong>
              <small>
                Matrícula: {{ estudiante.matricula }}
              </small>
            </button>
          </div>
        </div>

        <div
          v-if="estudianteSeleccionadoEliminar"
          class="detalle-estudiante"
        >
          <h3>Estudiante seleccionado</h3>

          <p>
            <strong>Matrícula:</strong>
            {{ estudianteSeleccionadoEliminar.matricula }}
          </p>

          <p>
            <strong>Nombre:</strong>
            {{ estudianteSeleccionadoEliminar.nombre }}
            {{ estudianteSeleccionadoEliminar.apellidos }}
          </p>

          <p>
            <strong>Carrera:</strong>
            {{ estudianteSeleccionadoEliminar.carrera }}
          </p>

          <p>
            <strong>Correo:</strong>
            {{ estudianteSeleccionadoEliminar.correo }}
          </p>
        </div>

        <button
          class="boton-eliminar"
          :disabled="idEliminar === null || eliminando"
          @click="borrarEstudiante"
        >
          {{ eliminando ? 'Eliminando...' : 'Eliminar estudiante' }}
        </button>

        <p v-if="mensajeEliminar" class="mensaje-exito">
          {{ mensajeEliminar }}
        </p>

        <p v-if="errorEliminar" class="mensaje-error">
          {{ errorEliminar }}
        </p>
      </section>
    </main>
  </div>
</template>

<style scoped>
* {
  box-sizing: border-box;
}

.aplicacion {
  display: flex;
  width: 100%;
  min-height: 100vh;
  background: #f1f5f9;
  font-family: Arial, Helvetica, sans-serif;
  color: #243247;
}

/* MENÚ LATERAL */
.menu-lateral {
  width: 270px;
  min-height: 100vh;
  flex-shrink: 0;
  background: #102d50;
  color: white;
  display: flex;
  flex-direction: column;
  padding: 25px 18px;
}

.marca {
  text-align: center;
  padding: 20px 8px 30px;
  border-bottom: 1px solid #34516f;
}

.logo {
  font-size: 55px;
  margin-bottom: 12px;
}

.marca h2 {
  font-size: 19px;
  margin: 0;
  color: white;
}

.marca p {
  color: #c2d5e9;
  font-size: 13px;
  margin-top: 8px;
}

.navegacion {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 30px;
}

.navegacion button {
  width: 100%;
  border: none;
  border-radius: 9px;
  padding: 15px;
  text-align: left;
  background: #eaf3fc;
  color: #173b60;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  transition: 0.2s;
}

.navegacion button:hover {
  background: #cfe6fa;
}

.navegacion button.activo {
  background: #66b5ed;
  color: #102d50;
}

.pie-menu {
  margin-top: auto;
  padding-top: 30px;
  text-align: center;
  color: #b8cee3;
  font-size: 12px;
}

/* CONTENIDO */
.contenido {
  flex: 1;
  min-width: 0;
  padding: 30px;
}

.encabezado {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  background: white;
  padding: 25px;
  border-radius: 12px;
  margin-bottom: 25px;
  box-shadow: 0 3px 12px #0000000d;
}

.encabezado h1 {
  margin: 0;
  font-size: 23px;
  color: #102d50;
}

.encabezado p {
  margin: 8px 0 0;
  color: #687b8e;
}

.etiqueta {
  background: #d9edff;
  color: #135c91;
  padding: 10px 15px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: bold;
  white-space: nowrap;
}

.panel {
  background: white;
  padding: 30px;
  border-radius: 12px;
  box-shadow: 0 3px 12px #0000000d;
  min-height: 350px;
}

.titulo-seccion {
  margin-bottom: 25px;
}

.titulo-seccion h2 {
  color: #102d50;
  font-size: 23px;
  margin: 0 0 8px;
}

.titulo-seccion p {
  color: #687b8e;
  margin: 0;
}

/* BIENVENIDA */
.bienvenida {
  text-align: center;
  padding: 60px 30px;
}

.icono-bienvenida {
  font-size: 85px;
  margin-bottom: 20px;
}

.bienvenida h2 {
  color: #102d50;
  font-size: 27px;
}

.bienvenida p {
  max-width: 650px;
  margin: 20px auto 30px;
  line-height: 1.8;
  color: #586b7e;
}

/* BOTONES */
.boton-principal {
  display: inline-block;
  background: #1769aa;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 13px 22px;
  font-size: 14px;
  font-weight: bold;
  cursor: pointer;
  margin-bottom: 15px;
}

.boton-principal:hover {
  background: #104c7d;
}

.boton-principal:disabled,
.boton-eliminar:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.boton-eliminar {
  background: #c93636;
  color: white;
  border: none;
  padding: 13px 22px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
  margin-top: 20px;
}

/* FORMULARIOS */
.formulario-estudiante {
  display: flex;
  flex-direction: column;
  gap: 18px;
  max-width: 650px;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 18px;
  max-width: 650px;
}

.campo label {
  color: #173b60;
  font-size: 14px;
  font-weight: bold;
}

.campo input,
.campo select {
  width: 100%;
  padding: 13px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: white;
  color: #243247;
  font-size: 14px;
  outline: none;
}

.campo input:focus,
.campo select:focus {
  border-color: #1769aa;
  box-shadow: 0 0 0 3px #1769aa20;
}

.formulario-estudiante .boton-principal {
  align-self: flex-start;
}

/* BUSCADORES */
.buscador {
  position: relative;
}

.resultados-busqueda {
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: white;
  max-height: 240px;
  overflow-y: auto;
  box-shadow: 0 4px 12px #00000012;
}

.opcion-estudiante {
  display: flex;
  flex-direction: column;
  gap: 5px;
  width: 100%;
  padding: 13px 15px;
  text-align: left;
  background: white;
  border: none;
  border-bottom: 1px solid #e2e8f0;
  color: #173b60;
  cursor: pointer;
  font-size: 14px;
}

.opcion-estudiante:hover {
  background: #eaf3fc;
}

.opcion-estudiante small {
  color: #64748b;
}

/* TABLA */
.contenedor-tabla {
  width: 100%;
  overflow-x: auto;
  margin-top: 20px;
}

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

thead {
  background: #173b60;
  color: white;
}

th,
td {
  padding: 14px;
  text-align: left;
  border-bottom: 1px solid #e2e8f0;
}

tbody tr:hover {
  background: #f1f7fd;
}

/* MENSAJES */
.mensaje-exito {
  color: #16703c;
  background: #e4f7eb;
  padding: 12px;
  border-radius: 8px;
}

.mensaje-error {
  color: #b42318;
  background: #fff0ee;
  padding: 12px;
  border-radius: 8px;
}

/* ELIMINACIÓN */
.detalle-estudiante {
  background: #f1f5f9;
  padding: 20px;
  border-radius: 9px;
  max-width: 650px;
  margin-top: 20px;
}

.detalle-estudiante h3 {
  color: #102d50;
  margin-top: 0;
}

/* RESPONSIVE */
@media (max-width: 850px) {
  .aplicacion {
    flex-direction: column;
  }

  .menu-lateral {
    width: 100%;
    min-height: auto;
  }

  .navegacion {
    flex-direction: row;
    flex-wrap: wrap;
  }

  .navegacion button {
    width: auto;
    flex: 1 1 180px;
  }

  .contenido {
    padding: 15px;
  }

  .encabezado {
    flex-direction: column;
    align-items: flex-start;
  }

  .encabezado h1 {
    font-size: 19px;
  }

  .panel {
    padding: 20px;
  }
}
</style>
