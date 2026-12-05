
import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Persona {
  id?: number;
  nombre: string;
  apellidos: string;
  direccion: string;
  telefono: string;
}

@Injectable({
  providedIn: 'root'
})
export class PersonaService {

  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:8080/personas';

  // GET general
  obtenerPersonas(): Observable<Persona[]> {
    return this.http.get<Persona[]>(this.apiUrl);
  }

  // GET por ID
  obtenerPersonaPorId(id: number): Observable<Persona> {
    return this.http.get<Persona>(`${this.apiUrl}/${id}`);
  }

  // POST
  registrarPersona(persona: Persona): Observable<Persona> {
    return this.http.post<Persona>(this.apiUrl, persona);
  }

  // PUT
  actualizarPersona(
    id: number,
    persona: Persona
  ): Observable<Persona> {
    return this.http.put<Persona>(
      `${this.apiUrl}/${id}`,
      persona
    );
  }

  // DELETE
  eliminarPersona(id: number): Observable<void> {
    return this.http.delete<void>(
      `${this.apiUrl}/${id}`
    );
  }
}
