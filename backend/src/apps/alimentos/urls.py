from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import AlimentoViewSet, CategoriaViewSet

router = DefaultRouter()
router.register("alimentos", AlimentoViewSet, basename="alimento")
router.register("categorias", CategoriaViewSet, basename="categoria")

urlpatterns = [
    path("", include(router.urls)),
]