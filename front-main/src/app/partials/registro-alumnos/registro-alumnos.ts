import { Component, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Router, ActivatedRoute } from '@angular/router';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { Location } from '@angular/common';

@Component({
  selector: 'app-registro-alumnos',
  imports: [ ...SHARED_IMPORTS ],
  templateUrl: './registro-alumnos.html',
  styleUrl: './registro-alumnos.scss',
})
export class RegistroAlumnos implements OnInit {

  @Input() rol: string = "";
  @Input() datos_user: any = {};

  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  public alumno: any = {};
  public errors: any = {};
  public editar: boolean = false;
  public idUser: number = 0;

  constructor(
    private notificationService: NotificationService,
    private router: Router,
    private location: Location,
    private activatedRoute: ActivatedRoute,
    private alumnosService: AlumnosService
  ) {}

  ngOnInit() {
    if (this.activatedRoute.snapshot.params['id'] !== undefined) {
      this.editar = true;
      this.idUser = this.activatedRoute.snapshot.params['id'];
      
      if (this.datos_user && Object.keys(this.datos_user).length > 0) {
        this.alumno = this.datos_user;
      } else {
        this.cargarDatosAlumno();
      }
    } else {
      this.alumno = this.alumnosService.esquemaAlumno();
      this.alumno.rol = this.rol;
    }
  }
//se cargan los datooooos
  private cargarDatosAlumno(): void {
    this.alumnosService.obtenerAlumnoPorId(this.idUser).subscribe({
      next: (response: any) => {
        this.alumno = {
          id: response.id,
          rol: response.rol || 'alumno',
          matricula: response.matricula || '',
          first_name: response.user?.first_name || response.first_name || '',
          last_name: response.user?.last_name || response.last_name || '',
          email: response.user?.email || response.email || '',
          fecha_nacimiento: response.fecha_nacimiento || '',
          curp: response.curp || '',
          rfc: response.rfc || '',
          edad: response.edad || '',
          telefono: response.telefono || '',
          ocupacion: response.ocupacion || '',
          // --- CAMPOS NUEVOS ---
          direccion: response.direccion || '',
          sexo: response.sexo || '',
          // ---------------------
          password: '',
          confirmar_password: ''
        };
      },
      error: (error) => {
        this.notificationService.error('Error al cargar los datos del alumno');
      }
    });
  }

  public regresar() {
    this.location.back();
  }

  public registrar() {
    this.errors = {};
    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);
    if (Object.keys(this.errors).length > 0) return;

    if (this.alumno.password === this.alumno.confirmar_password) {
      this.alumnosService.registrarAlumno(this.alumno).subscribe({
        next: () => {
          this.notificationService.success("Alumno registrado exitosamente");
          this.router.navigate(['/alumnos']);
        },
        error: () => {
          this.notificationService.error("Error al registrar alumno");
        }
      });
    } else {
      this.notificationService.error("Las contraseñas no coinciden");
    }
  }

  public actualizar() {
    this.errors = {};
    this.errors = this.alumnosService.validarAlumno(this.alumno, this.editar);
    if (Object.keys(this.errors).length > 0) return;

    this.alumnosService.actualizarAlumno(this.alumno).subscribe({
      next: () => {
        this.notificationService.success("Alumno actualizado exitosamente");
        this.router.navigate(['/alumnos']);
      },
      error: () => {
        this.notificationService.error("Error al actualizar alumno");
      }
    });
  }

  public showPassword() {
    this.inputType_1 = (this.inputType_1 === 'password') ? 'text' : 'password';
    this.hide_1 = !this.hide_1;
  }

  public showPwdConfirmar() {
    this.inputType_2 = (this.inputType_2 === 'password') ? 'text' : 'password';
    this.hide_2 = !this.hide_2;
  }

  public changeFecha(event: any) {
    if (event.value) {
      this.alumno.fecha_nacimiento = event.value.toISOString().split("T")[0];
    }
  }

  public soloLetras(event: KeyboardEvent) {
    const charCode = event.key.charCodeAt(0);
    if (
      !(charCode >= 65 && charCode <= 90) &&
      !(charCode >= 97 && charCode <= 122) &&
      charCode !== 32
    ) {
      event.preventDefault();
    }
  }

  public soloNumeros(event: KeyboardEvent) {
    const charCode = event.key.charCodeAt(0);
    if (charCode < 48 || charCode > 57) {
      event.preventDefault();
    }
  }
}