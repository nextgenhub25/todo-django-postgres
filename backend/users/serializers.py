from rest_framework import serializers
from .models import User
from django.contrib.auth.hashers import make_password


class UserSerializer(serializers.ModelSerializer):

    class Meta:
        model = User

        fields = [
            'id',
            'name',
            'email',
            'password',
            'role',
            'created_at',
        ]

        extra_kwargs = {
            "password": {"write_only": True},
            "role": {"required": False}
        }

    # CREATE USER
    def create(self, validated_data):

        validated_data['password'] = make_password(
            validated_data['password']
        )

        return super().create(validated_data)

    # UPDATE USER
def update(self, instance, validated_data):
    password = validated_data.pop("password", None)

    for attr, value in validated_data.items():
        setattr(instance, attr, value)

    if password:
        instance.set_password(password)

    instance.save()

    return instance