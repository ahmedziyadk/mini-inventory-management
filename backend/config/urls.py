from django.contrib import admin
from django.urls import path, include
from rest_framework.authtoken.views import obtain_auth_token
from products.views import logout_view

urlpatterns = [
    path("admin/", admin.site.urls),
    path("api/", include("products.urls")),
    path("api/login/", obtain_auth_token),
    path("api/logout/", logout_view, name="logout"),
]