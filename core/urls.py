from django.urls import path

from . import views

app_name = 'core'

urlpatterns = [
    path('', views.index, name='index'),
    path('api/event/', views.record_event, name='record_event'),
]
