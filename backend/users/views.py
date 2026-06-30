from urllib import request

from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth.hashers import (
    check_password,
    make_password
)

from .models import User
from .serializers import UserSerializer


# =========================
# REGISTER + GET USERS
# =========================
@api_view(['GET', 'POST'])
def user_list_create(request):

    if request.method == 'GET':
        users = User.objects.all()
        serializer = UserSerializer(users, many=True)
        return Response(serializer.data)

    if request.method == 'POST':
        data = request.data.copy()

        # force normal user role
        allowed_roles = ["user", "admin"]

        role = data.get("role", "user")

        if role not in allowed_roles:
         role = "user"

        data["role"] = role

        serializer = UserSerializer(data=data)

        if serializer.is_valid():
            serializer.save()
            return Response({
                "message": "User registered successfully",
                "user": serializer.data
            }, status=201)

        return Response(serializer.errors, status=400)


# =========================
# LOGIN
# =========================
@api_view(['POST'])
def login_user(request):

    # print(request.data)

    email = request.data.get('email')
    password = request.data.get('password')

    if not email or not password:
        return Response({"error": "Email and password required"}, status=400)

    try:
        user = User.objects.get(email=email)

        if check_password(password, user.password):
            return Response({
                "message": "Login successful",
                "user": {
                    "id": user.id,
                    "name": user.name,
                    "email": user.email,
                    "role": user.role   # ✅ IMPORTANT
                }
            })

        return Response({"error": "Invalid password"}, status=400)

    except User.DoesNotExist:
        return Response({"error": "User not found"}, status=404)
    
# =========================================
# GET single user
# UPDATE user
# DELETE user
# =========================================

@api_view(['GET', 'PUT', 'DELETE'])
def user_detail(request, id):

    try:
        user = User.objects.get(id=id)

    except User.DoesNotExist:

        return Response(
            {
                "error": "User not found"
            },
            status=status.HTTP_404_NOT_FOUND
        )

    # GET single user
    if request.method == 'GET':

        serializer = UserSerializer(user)

        return Response(
            serializer.data,
            status=status.HTTP_200_OK
        )

    # UPDATE user
    elif request.method == 'PUT':

        data = request.data.copy()

        if 'password' in data and data['password']:
            data['password'] = make_password(data['password'])

        serializer = UserSerializer(
            user,
            data=data,
            partial=True
        )

        if serializer.is_valid():
            serializer.save()

            return Response(
                serializer.data,
                status=status.HTTP_200_OK
            )

        return Response(
            serializer.errors,
            status=status.HTTP_400_BAD_REQUEST
        )

    # DELETE user
    elif request.method == 'DELETE':

        user.delete()

        return Response(
            {
                "message": "User deleted"
            },
            status=status.HTTP_204_NO_CONTENT
        )