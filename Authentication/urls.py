from django.urls import path
from .views import *

urlpatterns = [
    # Template URLs
    path('', LandingPage, name='home'),
    path('signup/', SignupView, name='signup'),
    path('login/', LoginView, name='login'),
    path('logout/', LogoutView, name='logout'),
    path('dashboard/', DashboardView, name='dashboard'),
    
    # API URLs
    path('api/register/', RegisterAPIView.as_view(), name='api_register'),
    path('api/login/', LoginAPIView.as_view(), name='api_login'),
    path('api/logout/', LogoutAPIView.as_view(), name='api_logout'),
    path('api/profile/', UserProfileAPIView.as_view(), name='api_profile'),
]
