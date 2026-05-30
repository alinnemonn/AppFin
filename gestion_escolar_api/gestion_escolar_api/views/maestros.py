from django.db import transaction
from gestion_escolar_api.models import Maestros
from gestion_escolar_api.serializers import UserSerializer, MaestrosSerializer
from rest_framework import permissions, generics, status
from rest_framework.response import Response
from django.contrib.auth.models import User, Group
from django.shortcuts import get_object_or_404
import json


class MaestrosView(generics.CreateAPIView):

    # Permisos por método
    def get_permissions(self):
        if self.request.method in ['GET', 'PUT', 'DELETE']:
            return [permissions.IsAuthenticated()]
        return []  # POST libre

    
    def get(self, request, id=None, *args, **kwargs):

        # 🔹 Obtener uno
        if id:
            maestro = get_object_or_404(Maestros, id=id)
            data = MaestrosSerializer(maestro).data

            # Convertir materias_array
            if "materias_array" in data:
                try:
                    data["materias_array"] = json.loads(data["materias_array"])
                except:
                    data["materias_array"] = []

            return Response(data, 200)

        # 🔹 Obtener todos
        maestros = Maestros.objects.filter(user__is_active=1).order_by("id")
        lista = MaestrosSerializer(maestros, many=True).data

        for maestro in lista:
            if "materias_array" in maestro:
                try:
                    maestro["materias_array"] = json.loads(maestro["materias_array"])
                except:
                    maestro["materias_array"] = []

        return Response(lista, 200)

    
    @transaction.atomic
    def post(self, request, *args, **kwargs):
        user_serializer = UserSerializer(data=request.data)

        if user_serializer.is_valid():

            email = request.data['email']

            if User.objects.filter(email=email).exists():
                return Response(
                    {"message": f"El usuario {email} ya existe"},
                    400
                )

            # Crear usuario
            user = User.objects.create(
                username=email,
                email=email,
                first_name=request.data['first_name'],
                last_name=request.data['last_name'],
                is_active=1
            )

            user.set_password(request.data['password'])
            user.save()

            # Asignar rol
            role = request.data['rol']
            group, _ = Group.objects.get_or_create(name=role)
            group.user_set.add(user)

            # Crear maestro
            maestro = Maestros.objects.create(
                user=user,
                id_trabajador=request.data["id_trabajador"],
                fecha_nacimiento=request.data["fecha_nacimiento"],
                telefono=request.data["telefono"],
                rfc=request.data["rfc"].upper(),
                cubiculo=request.data["cubiculo"],
                area_investigacion=request.data["area_investigacion"],
                materias_array=json.dumps(request.data["materias_array"]),
                ubicacion=request.data.get("ubicacion"),
                sueldo=request.data.get("sueldo")
            )

            return Response(
                {"message": "Maestro creado", "id": maestro.id},
                201
            )

        return Response(user_serializer.errors, 400)

    
    @transaction.atomic
    def put(self, request, id=None, *args, **kwargs):

        if not id:
            return Response({"message": "ID requerido"}, 400)

        maestro = get_object_or_404(Maestros, id=id)
        user = maestro.user

        # Usuario
        user.first_name = request.data.get("first_name", user.first_name)
        user.last_name = request.data.get("last_name", user.last_name)
        user.email = request.data.get("email", user.email)
        user.username = request.data.get("email", user.username)

        if request.data.get("password"):
            user.set_password(request.data["password"])

        user.save()

        # Maestro
        maestro.id_trabajador = request.data.get("id_trabajador", maestro.id_trabajador)
        maestro.fecha_nacimiento = request.data.get("fecha_nacimiento", maestro.fecha_nacimiento)
        maestro.telefono = request.data.get("telefono", maestro.telefono)
        maestro.rfc = request.data.get("rfc", maestro.rfc).upper()
        maestro.cubiculo = request.data.get("cubiculo", maestro.cubiculo)
        maestro.area_investigacion = request.data.get("area_investigacion", maestro.area_investigacion)
        maestro.ubicacion = request.data.get("ubicacion", maestro.ubicacion)
        maestro.sueldo = request.data.get("sueldo", maestro.sueldo)

        if request.data.get("materias_array"):
            maestro.materias_array = json.dumps(request.data["materias_array"])

        maestro.save()

        return Response({"message": "Maestro actualizado"}, 200)

    
    @transaction.atomic
    def delete(self, request, id=None, *args, **kwargs):

        if not id:
            return Response({"message": "ID requerido"}, 400)

        maestro = get_object_or_404(Maestros, id=id)

        maestro.user.is_active = 0
        maestro.user.save()

        return Response({"message": "Maestro eliminado"}, 200)