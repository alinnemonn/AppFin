import { Component, Input, OnInit } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { Router, ActivatedRoute } from '@angular/router';
import { Location } from '@angular/common';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';

@Component({
  selector: 'app-registro-maestros',
  imports: [
    ...SHARED_IMPORTS
  ],
  templateUrl: './registro-maestros.html',
  styleUrl: './registro-maestros.scss',
})
export class RegistroMaestros implements OnInit {

  @Input() rol: string = "";
  @Input() datos_user: any = {};

  public maestro: any = {};
  public errors: any = {};
  public editar: boolean = false;
  public idUser: number = 0;

  public hide_1: boolean = false;
  public hide_2: boolean = false;
  public inputType_1: string = 'password';
  public inputType_2: string = 'password';

  // Opciones para el radio button de ubicación
  public ubicaciones = ['CU', 'CU2'];

  public areas: any[] = [
    { value: '1', viewValue: 'Desarrollo Web' },
    { value: '2', viewValue: 'Programación' },
    { value: '3', viewValue: 'Bases de datos' },
    { value: '4', viewValue: 'Redes' },
    { value: '5', viewValue: 'Matemáticas' },
  ];

  public materias: any[] = [
    { value: '1', nombre: 'Aplicaciones Web' },
    { value: '2', nombre: 'Programación 1' },
    { value: '3', nombre: 'Bases de datos' },
    { value: '4', nombre: 'Tecnologías Web' },
    { value: '5', nombre: 'Minería de datos' },
    { value: '6', nombre: 'Desarrollo móvil' },
    { value: '7', nombre: 'Estructuras de datos' },
    { value: '8', nombre: 'Administración de redes' },
    { value: '9', nombre: 'Ingeniería de Software' },
    { value: '10', nombre: 'Administración de S.O.' },
  ];

  constructor(
    private location: Location,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private maestrosService: MaestrosService,
    private notificationService: NotificationService
  ) { }

  ngOnInit() {
    if (this.activatedRoute.snapshot.params['id'] !== undefined) {
      this.editar = true;
      this.idUser = this.activatedRoute.snapshot.params['id'];
      
      if (this.datos_user && Object.keys(this.datos_user).length > 0) {
        this.maestro = this.datos_user;
        if (!this.maestro.materias_array) {
          this.maestro.materias_array = [];
        }
      } else {
        this.cargarDatosMaestro();
      }
    } else {
      this.maestro = this.maestrosService.esquemaMaestro();
      this.maestro.rol = this.rol;
      this.maestro.materias_array = [];
    }
  }

  private cargarDatosMaestro(): void {
    this.maestrosService.obtenerMaestroPorId(this.idUser).subscribe({
      next: (response: any) => {
        let materiasArray = response.materias_array || [];
        if (typeof materiasArray === 'string') {
          try {
            materiasArray = JSON.parse(materiasArray);
          } catch (e) {
            materiasArray = [];
          }
        }
        
        //SE CARGAN LS DATOS// 
        this.maestro = {
          id: response.id,
          rol: response.rol || 'maestro',
          id_trabajador: response.id_trabajador || '',
          first_name: response.user?.first_name || response.first_name || '',
          last_name: response.user?.last_name || response.last_name || '',
          email: response.user?.email || response.email || '',
          fecha_nacimiento: response.fecha_nacimiento || '',
          telefono: response.telefono || '',
          rfc: response.rfc || '',
          cubiculo: response.cubiculo || '',
          area_investigacion: response.area_investigacion || '',
          materias_array: materiasArray,
          ubicacion: response.ubicacion || '',
          sueldo: response.sueldo || '',
          password: '',
          confirmar_password: ''
        };
      },
      error: () => {
        this.notificationService.error('Error al cargar los datos del maestro');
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

  public regresar() {
    this.location.back();
  }

  public registrar() {
    this.errors = {};
    this.errors = this.maestrosService.validarMaestro(this.maestro, this.editar);
    if (Object.keys(this.errors).length > 0) return;
//SE ENVIAN DATOS
    if (this.maestro.password === this.maestro.confirmar_password) {
      this.maestrosService.registrarMaestro(this.maestro).subscribe({
        next: () => {
          this.notificationService.success("Maestro registrado exitosamente");
          this.router.navigate(['/maestros']);
        },
        error: () => this.notificationService.error("Error al registrar el maestro")
      });
    } else {
      this.notificationService.error("Las contraseñas no coinciden");
    }
  }

  public actualizar() {
    this.errors = {};
    this.errors = this.maestrosService.validarMaestro(this.maestro, this.editar);
    if (Object.keys(this.errors).length > 0) return;

    this.maestrosService.actualizarMaestro(this.maestro).subscribe({
      next: () => {
        this.notificationService.success("Maestro actualizado exitosamente");
        this.router.navigate(['/maestros']);
      },
      error: () => this.notificationService.error("Error al actualizar el maestro")
    });
  }

  public changeFecha(event: any) {
    if (event.value) {
      this.maestro.fecha_nacimiento = event.value.toISOString().split("T")[0];
    }
  }

  public checkboxChange(event: any) {
    if (!this.maestro.materias_array) this.maestro.materias_array = [];
    
    const valor = event.source.value;
    if (event.checked) {
      if (!this.maestro.materias_array.includes(valor)) this.maestro.materias_array.push(valor);
    } else {
      const index = this.maestro.materias_array.indexOf(valor);
      if (index > -1) this.maestro.materias_array.splice(index, 1);
    }
  }

  public revisarSeleccion(nombre: string): boolean {
    return this.maestro.materias_array?.includes(nombre) || false;
  }
}