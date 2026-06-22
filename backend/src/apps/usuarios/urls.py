from django.urls import path
from . import views
 
urlpatterns = [
    path('registro/', views.registro, name='registro'),
    path('login/', views.login, name='login'),
    path('me/', views.me, name='me'),
    path('casa/criar/', views.criar_casa, name='criar-casa'),
    path('casa/entrar/', views.entrar_casa, name='entrar-casa'),
    path('casa/adicionar-usuario/', views.adicionar_usuario, name='adicionar-usuario'),
    path('casa/sair/', views.sair_casa, name='sair-casa'),
    path('calendario/', views.calendario, name='calendario'),
]