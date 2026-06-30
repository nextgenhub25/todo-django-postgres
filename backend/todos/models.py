from django.db import models
from category.models import Category


class Todos(models.Model):

    STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('completed', 'Completed'),
    ]

    PRIORITY_CHOICES = [
        ('low', 'Low'),
        ('medium', 'Medium'),
        ('high', 'High'),
    ]

    name = models.CharField(
        max_length=100
    )

    image = models.ImageField(
        upload_to='todos/',
        null=True,
        blank=True
    )

    brand = models.CharField(
        max_length=255
    )

    quantity = models.PositiveIntegerField(
        default=0
    )

    category = models.ForeignKey(
        Category,
        on_delete=models.CASCADE,
        related_name='todos'
    )

    description = models.TextField(
        blank=True,
        null=True
    )

    price = models.DecimalField(
        max_digits=10,
        decimal_places=2
    )

    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='pending'
    )

    priority = models.CharField(
        max_length=20,
        choices=PRIORITY_CHOICES,
        default='medium'
    )

    created_at = models.DateTimeField(
        auto_now_add=True
    )

    updated_at = models.DateTimeField(
        auto_now=True
    )

    def __str__(self):
        return self.name