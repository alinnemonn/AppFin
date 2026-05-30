import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSortModule } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { AlumnosService } from '../../services/alumnos-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AuthServices } from '../../services/auth-services';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';

@Component({
  selector: 'app-alumnos-screen',
  imports: [
    ...SHARED_IMPORTS,
    MatSortModule
  ],
  templateUrl: './alumnos-screen.html',
  styleUrl: './alumnos-screen.scss',
})
export class AlumnosScreen implements OnInit, AfterViewInit {

  public name_user: string = '';
  public rol: string = '';
  public lista_alumnos: any[] = [];

  public displayedColumns: string[] = [
    'matricula',
    'nombre',
    'email',
    'fecha_nacimiento',
    'curp',
    'rfc',
    'edad',
    'telefono',
    'ocupacion',
    'direccion',
    'sexo',
    'editar',
    'eliminar'
  ];

  public dataSource = new MatTableDataSource<any>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private authService: AuthServices,
    private alumnosService: AlumnosService,
    private notificationService: NotificationService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserGroup();
    this.obtenerAlumnos();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
    this.setupSortingAccessor();
  }
//se define como se ordena
  private setupSortingAccessor(): void {
    this.dataSource.sortingDataAccessor = (data: any, sortHeaderId: string) => {
      switch (sortHeaderId) {
        case 'matricula': return String(data.matricula ?? '').toLowerCase();
        case 'nombre': return `${data.user.first_name ?? ''} ${data.user.last_name ?? ''}`.toLowerCase().trim();
        default: return '';
      }
    };
  }

  public obtenerAlumnos(): void {
    this.alumnosService.obtenerAlumnos().subscribe({
      next: (response: any) => {
        this.lista_alumnos = response;

        this.dataSource.filterPredicate = (data: any, filter: string) => {
          const search = filter.trim().toLowerCase();
          const fullName = `${data.user.first_name ?? ''} ${data.user.last_name ?? ''}`.toLowerCase();
          return fullName.includes(search) ||
            (data.user.email ?? '').toLowerCase().includes(search) ||
            String(data.matricula ?? '').toLowerCase().includes(search);
        };

        this.dataSource.data = this.lista_alumnos;
        this.setupSortingAccessor();

        if (this.paginator) this.dataSource.paginator = this.paginator;
        if (this.sort) this.dataSource.sort = this.sort;
      },
      error: () => {
        this.notificationService.error('No se pudo obtener la lista de alumnos');
      }
    });
  }

  public applyFilter(event: Event): void {
    const filterValue = (event.target as HTMLInputElement).value;
    this.dataSource.filter = filterValue.trim().toLowerCase();
    if (this.dataSource.paginator) {
      this.dataSource.paginator.firstPage();
    }
  }

  public goEditar(idUser: number): void {
    this.router.navigate(['/registro-usuarios', 'alumno', idUser]);
  }

  public delete(idUser: number): void {
    const dialogRef = this.dialog.open(EliminarUserModal, {
      data: { id: idUser, rol: 'alumno' },
      height: '288px',
      width: '328px',
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result.isDelete) {
        this.obtenerAlumnos();
      } else {
        this.notificationService.error('Alumno no se ha podido eliminar.');
      }
    });
  }
}