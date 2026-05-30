from django.db import transaction
from gestion_escolar_api.models import Administradores, Maestros, Alumnos
from gestion_escolar_api.serializers import UserSerializer, AdminSerializer
from rest_framework import permissions, generics, status
from rest_framework.response import Response
from django.contrib.auth.models import User, Group
from django.shortcuts import get_object_or_404



class AdminAll(generics.ListAPIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, *args, **kwargs):
        admins = Administradores.objects.filter(user__is_active=1).order_by("id")
        lista = AdminSerializer(admins, many=True).data
        return Response(lista, 200)


# CRUD ADMIN COMPLETO

class AdminView(generics.CreateAPIView):

    def get_permissions(self):
        if self.request.method in ['GET', 'PUT', 'DELETE']:
            return [permissions.IsAuthenticated()]
        return []

    
   
    
    def get(self, request, id=None, *args, **kwargs):

        # 🔹 Obtener 1
        if id:
            admin = get_object_or_404(Administradores, id=id, user__is_active=1)
            serializer = AdminSerializer(admin)
            return Response(serializer.data, 200)

        # 🔹 Obtener todos
        admins = Administradores.objects.filter(user__is_active=1).order_by("id")
        serializer = AdminSerializer(admins, many=True)
        return Response(serializer.data, 200)

    
    # CREAR ADMIN
    
    @transaction.atomic
    def post(self, request, *args, **kwargs):

        email = request.data.get('email')
        if not email:
            return Response({"message": "Email requerido"}, 400)

        if User.objects.filter(email=email).exists():
            return Response({"message": f"El usuario {email} ya existe"}, 400)

        user = User.objects.create(
            username=email,
            email=email,
            first_name=request.data.get('first_name'),
            last_name=request.data.get('last_name'),
            is_active=1
        )

        user.set_password(request.data.get('password'))
        user.save()

        role = request.data.get('rol')
        group, _ = Group.objects.get_or_create(name=role)
        group.user_set.add(user)

        admin = Administradores.objects.create(
            user=user,
            clave_admin=request.data["clave_admin"],
            telefono=request.data["telefono"],
            rfc=request.data["rfc"].upper(),
            edad=request.data["edad"],
            ocupacion=request.data["ocupacion"],
            categoria=request.data.get("categoria"),
            grado_academico=request.data.get("grado_academico")
        )

        return Response({"message": "Admin creado", "id": admin.id}, 201)

    
    # ACTUALIZAR ADMIN
    
    @transaction.atomic
    def put(self, request, id=None, *args, **kwargs):

        if not id:
            return Response({"message": "ID requerido"}, 400)

        admin = get_object_or_404(Administradores, id=id)
        user = admin.user

        # Usuario
        user.first_name = request.data.get("first_name", user.first_name)
        user.last_name = request.data.get("last_name", user.last_name)
        user.email = request.data.get("email", user.email)
        user.username = request.data.get("email", user.username)

        if request.data.get("password"):
            user.set_password(request.data["password"])

        user.save()

        # Admin
        admin.clave_admin = request.data.get("clave_admin", admin.clave_admin)
        admin.telefono = request.data.get("telefono", admin.telefono)

        rfc = request.data.get("rfc", admin.rfc)
        admin.rfc = rfc.upper() if rfc else admin.rfc

        admin.edad = request.data.get("edad", admin.edad)
        admin.ocupacion = request.data.get("ocupacion", admin.ocupacion)
        admin.categoria = request.data.get("categoria", admin.categoria)
        admin.grado_academico = request.data.get("grado_academico", admin.grado_academico)

        admin.save()

        return Response({"message": "Administrador actualizado correctamente"}, 200)

    
    @transaction.atomic
    def delete(self, request, id=None, *args, **kwargs):

        if not id:
            return Response({"message": "ID requerido"}, 400)

        admin = get_object_or_404(Administradores, id=id)

        admin.user.is_active = 0
        admin.user.save()

        return Response({"message": "Administrador eliminado"}, 200)



class TotalUsuarios(generics.CreateAPIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, *args, **kwargs):
        total_admins = Administradores.objects.filter(user__is_active=1).count()
        total_maestros = Maestros.objects.filter(user__is_active=1).count()
        total_alumnos = Alumnos.objects.filter(user__is_active=1).count()

        return Response({
            "total_admins": total_admins,
            "total_maestros": total_maestros,
            "total_alumnos": total_alumnos
        }, 200)