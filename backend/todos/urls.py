from django.urls import path
from .views import todos_list_create, todo_detail


urlpatterns = [
    path('', todos_list_create),
    path('<int:id>/', todo_detail),
]