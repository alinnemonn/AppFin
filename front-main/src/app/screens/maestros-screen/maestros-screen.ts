import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { SHARED_IMPORTS } from '../../shared/shared.imports';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSortModule } from '@angular/material/sort';
import { MatDialog } from '@angular/material/dialog';
import { Router } from '@angular/router';
import { MaestrosService } from '../../services/maestros-service';
import { NotificationService } from '../../services/tools/notification-service';
import { AuthServices } from '../../services/auth-services';
import { EliminarUserModal } from '../../modals/eliminar-user-modal/eliminar-user-modal';

@Component({
  selector: 'app-maestros-screen',
  imports: [
    ...SHARED_IMPORTS,
    MatSortModule
  ],
  templateUrl: './maestros-screen.html',
  styleUrl: './maestros-screen.scss',
})
export class MaestrosScreen implements OnInit, AfterViewInit {

  public name_user: string = '';
  public rol: string = '';
  public lista_maestros: any[] = [];

  public displayedColumns: string[] = [
    'id_trabajador',
    'nombre',
    'email',
    'fecha_nacimiento',
    'telefono',
    'rfc',
    'cubiculo',
    'area_investigacion',
    'ubicacion',
    'sueldo',
    'editar',
    'eliminar'
  ];

  public dataSource = new MatTableDataSource<any>([]);

  @ViewChild(MatPaginator) paginator!: MatPaginator;
  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private authService: AuthServices,
    private maestrosService: MaestrosService,
    private notificationService: NotificationService,
    private router: Router,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.name_user = this.authService.getUserCompleteName();
    this.rol = this.authService.getUserGroup();
    this.obtenerMaestros();
  }

  ngAfterViewInit(): void {
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;
  }

  //ORDENAMIENTO
  private setupSortingAccessor(): void {
    this.dataSource.sortingDataAccessor = (data: any, sortHeaderId: string) => {
      switch (sortHeaderId) {
        case 'id_trabajador':
          return data.id_trabajador ?? '';
        case 'nombre':
          return `${data.first_name ?? ''} ${data.last_name ?? ''}`.toLowerCase();
        case 'email':
          return data.email ?? '';
        case 'fecha_nacimiento':
          return data.fecha_nacimiento ?? '';
        case 'telefono':
          return data.telefono ?? '';
        case 'rfc':
          return data.rfc ?? '';
        case 'cubiculo':
          return data.cubiculo ?? '';
        case 'area_investigacion':
          return data.area_investigacion ?? '';
        case 'ubicacion':
          return data.ubicacion ?? '';
        case 'sueldo':
          return data.sueldo ?? '';
        default:
          return '';
      }
    };
  }

  public obtenerMaestros(): void {
    this.maestrosService.obtenerListaMaestros().subscribe({
      next: (response: any) => {
        console.log('respuesta:', response); // 👈 agrega esto
        this.lista_maestros = response;

        if (this.lista_maestros.length > 0) {
          this.lista_maestros.forEach((maestro) => {
            maestro.first_name = maestro.user?.first_name || maestro.first_name;
            maestro.last_name = maestro.user?.last_name || maestro.last_name;
            maestro.email = maestro.user?.email || maestro.email;
          });
        }

        this.dataSource.data = this.lista_maestros;

        this.dataSource.filterPredicate = (data: any, filter: string) => {
          const search = filter.trim().toLowerCase();
          const fullName = `${data.first_name ?? ''} ${data.last_name ?? ''}`.toLowerCase();
          return fullName.includes(search) ||
            (data.email ?? '').toLowerCase().includes(search) ||
            String(data.id_trabajador ?? '').includes(search);
        };

        this.setupSortingAccessor();

        setTimeout(() => {
          this.dataSource.paginator = this.paginator;
          this.dataSource.sort = this.sort;
        });
      },
      error: () => {
        this.notificationService.error('No se pudo obtener la lista de maestros');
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
    this.router.navigate(['/registro-usuarios', 'maestro', idUser]);
  }

  public delete(idUser: number): void {
    const dialogRef = this.dialog.open(EliminarUserModal, {
      data: { id: idUser, rol: 'maestro' },
      height: '288px',
      width: '328px',
    });

    dialogRef.afterClosed().subscribe((result: any) => {
      if (result?.isDelete) {
        this.obtenerMaestros();
      } else {
        this.notificationService.error('Maestro no se ha podido eliminar.');
      }
    });
  }
}