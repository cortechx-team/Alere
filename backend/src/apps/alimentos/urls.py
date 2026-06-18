from django.urls import path
from . import views

urlpatterns = [
    path('categorias/', views.CategoriaListCreate.as_view(), name='categoria-list'),
    path('categorias/<uuid:pk>/', views.CategoriaDetail.as_view(), name='categoria-detail'),
    path('alimentos/', views.AlimentoListCreate.as_view(), name='alimento-list'),
    path('alimentos/<uuid:pk>/', views.AlimentoDetail.as_view(), name='alimento-detail'),
]