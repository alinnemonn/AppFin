from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from .views.bootstrap import VersionView
from gestion_escolar_api.views import alumnos, maestros, users, auth

urlpatterns = [
    
        path('admin/', users.AdminView.as_view()),
        path('admin/<int:id>/', users.AdminView.as_view()),
        path('lista-admins/', users.AdminAll.as_view()),

   
    #Total Usuarios (NUEVO ENDPOINT PARA LAS GRÁFICAS)
        path('total-usuarios/', users.TotalUsuarios.as_view()),
    
    #Create Maestro
        path('maestros/', maestros.MaestrosView.as_view()),
    
        # Consultar maestro por ID
        path('maestros/<int:id>/', maestros.MaestrosView.as_view()),
    #Create Alumno
        path('alumnos/', alumnos.AlumnosView.as_view()),
    # Lista de alumnos
        path('lista-alumnos/', alumnos.AlumnosAll.as_view()),
        path('alumnos/<int:id>/', alumnos.AlumnosView.as_view()),
        
    #Login
        path('login/', auth.CustomAuthToken.as_view()),
    #Logout
        path('logout/', auth.Logout.as_view())
]
    
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)