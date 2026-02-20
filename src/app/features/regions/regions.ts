import { Component, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RegionService } from '../../core/services/region';
import { Router } from '@angular/router';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSortModule } from '@angular/material/sort';

@Component({
  selector: 'app-regions',
  imports: [CommonModule, MatTableModule, MatPaginatorModule, MatSortModule],
  templateUrl: './regions.html',
  styleUrl: './regions.css',
})
export class Regions implements OnInit{
    /**
     * Columnas que se mostrarán en la tabla de regiones.
     * Se incluyen las columnas 'id' y 'name' con capacidad de ordenacion.
     */
    displayedColumns: string[] = ['id', 'name'];
    /**
     * Fuente de datos para la tabla de regiones, que se llenará con datos de la API.
     */
    dataSource = new MatTableDataSource<any>([]);
    /**
     * Numero total de elementos en la base de datos.
     */
    totalElements: number = 0;
    /**
     * Numero total de paginas disponibles en la paginacion.
     */
    totalPages: number = 0;
    /**
     * Página actual en la que se encuentra el usuario.
     */
    currentPage: number = 0;
    /**
     * Cantidad de elementos por página.
     */
    pageSize: number = 10;
    /**
     * Columna por la que se ordenarán los datos de forma predeterminada.
     */
    sortColumn: string = 'name';
    /**
     * Dirección de la ordenación predeterminada.
     * Puede ser 'asc' (ascendente) o 'desc' (descendente).
     */
    sortDirection: string = 'asc';
    /**
     * variable que almacena mensajes de error en caso de fallos en la carga de datos.
     */
    error: string | null = null;
    /**
     * Referencia al paginador de Angular Material.
     * Se inicializa automanticamente con '@ViewChild'.
     */
    @ViewChild(MatPaginator) paginator!: MatPaginator;
    /**
     * Referencia al componente de ordenación de Angular Material.
     * Permite la ordenacion de la tabla.
     */
    @ViewChild(MatSort) sort!: MatSort;
    /**
     * Constructor del componente.
     * @param regionService - Servicio para obtener los datos de las regiones desde la API.
     * @param router - Servicio de enrutamiento para navegar entre páginas.
     */
    constructor(private regionService: RegionService, private router: Router) {}
    /**
     * Método de inicialización del componente.
     * Se ejecuta una vez que el componente ha sido creado y se utiliza para cargar los datos iniciales.
     */
    ngOnInit(){
        this.fetchRegions(this.currentPage, this.pageSize, this.sortColumn, this.sortDirection);
    }
    /**
     * Método que se ejecuta después de que la vista ha sido inicializada.
     * Se usa para asociar el paginador y la ordenacion a la tabla.
     */
    ngAfterViewInit() {
      this.dataSource.paginator = this.paginator;
      this.dataSource.sort = this.sort;

      //suscripcion al evento de cambio de ordenacion.
      this.sort.sortChange.subscribe((sort: Sort  ) => this.handleSortEvent(sort));
    }

    /**
     * Obtiene la lista de regiones paginadas y ordenadas desde la API.
     * @param page Numero de pagina a solicitar.
     * @param size Cantidad de elementos por pagina.
     * @param sortColumn Columna por la que se ordenarán los datos.
     * @param sortDirection Dirección de la ordenación ('asc' o 'desc').
     */

    fetchRegions(page: number, size: number, sortColumn: string, sortDirection: string) {
      console.log('Llamando al servicio con página: ${page}, tamaño: ${size}, ordenado por: ${sortColumn} (${sortDirection})');

      this.regionService.fetchRegions(page, size, sortColumn, sortDirection).subscribe({
        next: (res: any) => {
          console.log('Datos recibidos: ${res.content.length} elementos, total páginas: ${res.totalPages}');

          //Se actualiza la fuente de datos con los nuevos registros
          this.dataSource.data = res.content;
          this.totalElements = res.totalElements;
          this.totalPages = res.totalPages;
          this.currentPage = res.number;
          this.pageSize = res.size;

          //Se actualiza el paginador y la vista.
          setTimeout(() => {
            this.paginator.length = this.totalElements;
            this.paginator.pageIndex = this.currentPage;
            this.paginator.pageSize = this.pageSize;
          });
        },
        error: (err) => {
          console.log('Error al obtener datos: ', err);

          //Si el error es de autenticacion, se dirige al usuario a la pagina de acceso denegado.
          if(err.status === 403) {
            this.router.navigate(['/forbidden']);
          }else {
            this.error = 'Error al cargar las regiones';
          }
        },
      });
    }
    /**
     * Maneja el evento de cambio de página.
     * Llama nuevamente al servicio con la nueva página seleccionada.
     * @param event Evento de paginacion que contiene la nueva página y el tamaño de página.
     */
    handlePageEvent(event: PageEvent) {
      console.log('Cambio de página detectado: Página${event.pageIndex}, tamaño: ${event.pageSize}');
      this.fetchRegions(event.pageIndex, event.pageSize, this.sortColumn, this.sortDirection);
    }

    /**
     * Maneja el evento de cambio de ordenacion en la tabla.
     * Llama nuevamente al servicio con la nueva columna y la direccion (asc o desc) seleccionada.
     * @param sort Evento de ordenacion que contiene la columna y la direccion de ordenacion.
     */
    handleSortEvent(sort: Sort) {
      console.log('Cambio de orden detectado: Columna ${sort.active}, dirección: ${sort.direction}');

      this.sortColumn = sort.active;
      this.sortDirection = sort.direction || 'asc'; //si no hay direccion, por defecto 'asc'

      this.fetchRegions(this.currentPage, this.pageSize, this.sortColumn, this.sortDirection);
    }
}
