
import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { Persona, PersonaService } from './services/persona';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {

  private personaService = inject(PersonaService);

  personas: Persona[] = [];
  seccionActual = 'inicio';
  menuAbierto = false;
  busqueda = '';
  mensaje = '';
  tipoMensaje = '';
  cargando = false;

  // Variables para consultar por ID
  idBuscar: number | null = null;
  personaEncontrada: Persona | null = null;
  buscandoPorId = false;

  // Formularios
  nuevaPersona: Persona = this.formularioVacio();
  personaEditar: Persona = this.formularioVacio();

  ngOnInit(): void {
    this.consultarPersonas();
  }

  formularioVacio(): Persona {
    return {
      nombre: '',
      apellidos: '',
      direccion: '',
      telefono: ''
    };
  }

  get personasFiltradas(): Persona[] {
    const texto = this.busqueda.toLowerCase().trim();

    return this.personas.filter(persona =>
      `${persona.id ?? ''} ${persona.nombre} ${persona.apellidos} ${persona.direccion} ${persona.telefono}`
        .toLowerCase()
        .includes(texto)
    );
  }

  cambiarSeccion(seccion: string): void {
    this.seccionActual = seccion;
    this.menuAbierto = false;
    this.mensaje = '';

    if (seccion === 'consultar' || seccion === 'inicio') {
      this.consultarPersonas();
    }

    if (seccion === 'buscar-id') {
      this.idBuscar = null;
      this.personaEncontrada = null;
    }
  }

  mostrarMensaje(texto: string, tipo: string): void {
    this.mensaje = texto;
    this.tipoMensaje = tipo;
  }

  // GET: CONSULTAR TODAS LAS PERSONAS
  consultarPersonas(): void {
    this.cargando = true;

    this.personaService.obtenerPersonas().subscribe({
      next: (datos) => {
        this.personas = datos;
        this.cargando = false;
      },
      error: (error) => {
        console.error(error);
        this.cargando = false;
        this.mostrarMensaje(
          'No se pudo conectar con la API de Spring Boot.',
          'error'
        );
      }
    });
  }

  // GET: CONSULTAR PERSONA POR ID
  buscarPersonaPorId(): void {
    if (
      this.idBuscar === null ||
      !Number.isInteger(this.idBuscar) ||
      this.idBuscar <= 0
    ) {
      this.personaEncontrada = null;
      this.mostrarMensaje(
        'Ingresa un ID válido mayor que cero.',
        'error'
      );
      return;
    }

    this.personaEncontrada = null;
    this.mensaje = '';
    this.buscandoPorId = true;

    this.personaService.obtenerPersonaPorId(this.idBuscar)
      .subscribe({
        next: (persona) => {
          this.personaEncontrada = persona;
          this.buscandoPorId = false;
        },
        error: (error: HttpErrorResponse) => {
          console.error(error);
          this.buscandoPorId = false;

          if (error.status === 404) {
            this.mostrarMensaje(
              'No existe ninguna persona con ese ID.',
              'error'
            );
          } else {
            this.mostrarMensaje(
              'Error al consultar la persona por ID.',
              'error'
            );
          }
        }
      });
  }

  // VALIDAR TELÉFONO: SOLO NÚMEROS
  validarTelefono(event: Event, tipo: string): void {
    const input = event.target as HTMLInputElement;

    const telefonoLimpio = input.value
      .replace(/\D/g, '')
      .slice(0, 10);

    input.value = telefonoLimpio;

    if (tipo === 'registro') {
      this.nuevaPersona.telefono = telefonoLimpio;
    } else {
      this.personaEditar.telefono = telefonoLimpio;
    }
  }

  // POST: REGISTRAR PERSONA
  registrarPersona(): void {
    if (this.cargando) return;

    this.cargando = true;

    this.personaService.registrarPersona(this.nuevaPersona)
      .subscribe({
        next: () => {
          this.cargando = false;

          // Limpiar formulario después de guardar
          this.nuevaPersona = this.formularioVacio();

          this.mostrarMensaje(
            'Persona registrada correctamente.',
            'exito'
          );

          // Actualizar registros
          this.personaService.obtenerPersonas().subscribe({
            next: (datos) => {
              this.personas = datos;
            },
            error: (error) => {
              console.error(error);
            }
          });
        },
        error: (error) => {
          console.error(error);
          this.cargando = false;

          this.mostrarMensaje(
            'Error al registrar la persona.',
            'error'
          );
        }
      });
  }

  // SELECCIONAR PERSONA PARA EDITAR
  seleccionarPersona(persona: Persona): void {
    this.personaEditar = { ...persona };
    this.cambiarSeccion('administrar');
  }

  // PUT: ACTUALIZAR PERSONA
  actualizarPersona(): void {
    if (
      this.personaEditar.id === undefined ||
      this.cargando
    ) {
      return;
    }

    this.cargando = true;

    this.personaService.actualizarPersona(
      this.personaEditar.id,
      this.personaEditar
    ).subscribe({
      next: () => {
        this.cargando = false;
        this.cambiarSeccion('consultar');

        this.mostrarMensaje(
          'Persona actualizada correctamente.',
          'exito'
        );
      },
      error: (error) => {
        console.error(error);
        this.cargando = false;

        this.mostrarMensaje(
          'Error al actualizar la persona.',
          'error'
        );
      }
    });
  }

  // DELETE: ELIMINAR PERSONA
  eliminarPersona(id: number): void {
    const confirmar = confirm(
      '¿Estás seguro de eliminar esta persona?'
    );

    if (!confirmar || this.cargando) return;

    this.cargando = true;

    this.personaService.eliminarPersona(id).subscribe({
      next: () => {
        this.cargando = false;

        this.consultarPersonas();

        this.mostrarMensaje(
          'Persona eliminada correctamente.',
          'exito'
        );
      },
      error: (error) => {
        console.error(error);
        this.cargando = false;

        this.mostrarMensaje(
          'Error al eliminar la persona.',
          'error'
        );
      }
    });
  }
}
