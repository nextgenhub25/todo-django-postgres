from rest_framework import serializers
from .models import Todos


class TodosSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)

    class Meta:
        model = Todos
        fields = [
            'id', 'name', 'image', 'brand', 'quantity',
            'category', 'category_name', 'description',
            'price', 'status', 'priority',
            'created_at', 'updated_at'
        ]
    category_name = serializers.CharField(
        source='category.name',
        read_only=True
    )

    class Meta:
        model = Todos

        fields = [
            'id',
            'name',
            'image',
            'brand',
            'quantity',
            'category',
            'category_name',
            'description',
            'price',
            'created_at',
            'updated_at'
        ]