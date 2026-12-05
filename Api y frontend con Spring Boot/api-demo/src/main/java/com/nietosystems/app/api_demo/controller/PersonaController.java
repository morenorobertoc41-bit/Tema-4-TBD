
package com.nietosystems.app.api_demo.controller;

import com.nietosystems.app.api_demo.entity.Persona;
import com.nietosystems.app.api_demo.repository.PersonaRepository;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@CrossOrigin(origins = "http://localhost:4200")
@RestController
@RequestMapping("/personas")
public class PersonaController {

    private final PersonaRepository repository;

    public PersonaController(PersonaRepository repository) {
        this.repository = repository;
    }

    // GET: Consultar todas las personas
    @GetMapping
    public List<Persona> listar() {
        return repository.findAll();
    }

    // GET: Consultar persona por ID
    @GetMapping("/{id}")
    public ResponseEntity<Persona> buscarPorId(
            @PathVariable("id") Long id) {

        return repository.findById(id)
                .map(ResponseEntity::ok)
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }

    // POST: Registrar persona
    @PostMapping
    public Persona guardar(@RequestBody Persona persona) {
        persona.setId(null);
        return repository.save(persona);
    }

    // PUT: Actualizar persona
    @PutMapping("/{id}")
    public ResponseEntity<Persona> actualizar(
            @PathVariable("id") Long id,
            @RequestBody Persona datos) {

        return repository.findById(id)
                .map(persona -> {

                    persona.setNombre(datos.getNombre());
                    persona.setApellidos(datos.getApellidos());
                    persona.setDireccion(datos.getDireccion());
                    persona.setTelefono(datos.getTelefono());

                    return ResponseEntity.ok(
                            repository.save(persona)
                    );
                })
                .orElseGet(() ->
                        ResponseEntity.notFound().build()
                );
    }

    // DELETE: Eliminar persona
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> eliminar(
            @PathVariable("id") Long id) {

        if (!repository.existsById(id)) {
            return ResponseEntity.notFound().build();
        }

        repository.deleteById(id);

        return ResponseEntity.noContent().build();
    }
}
