import { Component, Inject, OnInit } from '@angular/core';
import { AdministradoresService } from '../../services/administradores-service';
import { AlumnosService } from '../../services/alumnos-service';
import { MaestrosService } from '../../services/maestros-service';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { NotificationService } from '../../services/tools/notification-service';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-eliminar-user-modal',
  imports: [CommonModule],
  templateUrl: './eliminar-user-modal.html',
  styleUrl: './eliminar-user-modal.scss',
})
export class EliminarUserModal implements OnInit{
  public rol: string = "";
  public nombreUsuario: string = "";

  constructor(
    private administradoresService: AdministradoresService,
    private maestrosService: MaestrosService,
    private alumnosService: AlumnosService,
    private notificationService: NotificationService,
    private dialogRef: MatDialogRef<EliminarUserModal>,
    @Inject (MAT_DIALOG_DATA) public data: any
  ) { }

  ngOnInit(): void {
    this.rol = this.data.rol;
    this.nombreUsuario = this.data.nombre || this.data.user?.first_name || 'este usuario';
  }

  public cerrar_modal(): void {
    this.dialogRef.close({isDelete: false});
  }

  public eliminarUser(): void {
    if(this.rol === 'administrador') {
      // Lógica para eliminar administrador
      this.administradoresService.desactivarAdmin(this.data.id).subscribe({
        next: (response) => {
          console.log('Administrador eliminado:', response);
          this.notificationService.success('Administrador eliminado exitosamente');
          this.dialogRef.close({isDelete: true});
        },
        error: (error) => {
          console.error('Error al eliminar administrador:', error);
          this.notificationService.error('Error al eliminar administrador');
          this.dialogRef.close({isDelete: false});
        }
      });

    } else if(this.rol === 'maestro') {
      // Lógica para eliminar maestro
      this.maestrosService.eliminarMaestro(this.data.id).subscribe({
        next: (response) => {
          console.log('Maestro eliminado:', response);
          this.notificationService.success('Maestro eliminado exitosamente');
          this.dialogRef.close({isDelete: true});
        },
        error: (error) => {
          console.error('Error al eliminar maestro:', error);
          this.notificationService.error('Error al eliminar maestro');
          this.dialogRef.close({isDelete: false});
        }
      });

    } else if(this.rol === 'alumno') {
      // Lógica para eliminar alumno
      this.alumnosService.eliminarAlumno(this.data.id).subscribe({
        next: (response) => {
          console.log('Alumno eliminado:', response);
          this.notificationService.success('Alumno eliminado exitosamente');
          this.dialogRef.close({isDelete: true});
        },
        error: (error) => {
          console.error('Error al eliminar alumno:', error);
          this.notificationService.error('Error al eliminar alumno');
          this.dialogRef.close({isDelete: false});
        }
      });
    }
  }
}