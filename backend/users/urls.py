from django.urls import path
from .views import (
    user_list_create,
    user_detail,
    login_user
)

urlpatterns = [

    path(
        '',
        user_list_create,
        name='user-list-create'
    ),

    path(
        '<int:id>/',
        user_detail,
        name='user-detail'
    ),

    path(
        'login/',
        login_user,
        name='login-user'
    ),

]