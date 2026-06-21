from django.urls import path

from . import views

urlpatterns = [
    path('armazenamentos/', views.ArmazenamentoListCreateView.as_view(), name='armazenamento-list-create'),
    path('historico/', views.HistoricoRemocaoListView.as_view(), name='historico-remocao-list'),
    path('armazenamentos/processar-ocr/', views.ArmazenamentoProcessarOCRView.as_view(), name='armazenamento-processar-ocr'),
    path('armazenamentos/<uuid:pk>/', views.ArmazenamentoDetailView.as_view(), name='armazenamento-detail'),
    path('armazenamentos/<uuid:pk>/mover/', views.ArmazenamentoMoverView.as_view(), name='armazenamento-mover'),
    path('armazenamentos/<uuid:pk>/remover/', views.ArmazenamentoRemoverView.as_view(), name='armazenamento-remover'),
    path('armazenamentos/<uuid:pk>/remover-completo/', views.ArmazenamentoRemoverCompletoView.as_view(), name='armazenamento-remover-completo'),
]
