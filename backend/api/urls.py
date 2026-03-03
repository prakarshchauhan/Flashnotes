from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import (
    RegisterView, LoginView, UserProfileView,
    QuestionViewSet, FlashcardViewSet, CategoryViewSet,
    UserProgressView
)

# Create router for ViewSets
router = DefaultRouter()
router.register(r'questions', QuestionViewSet, basename='question')
router.register(r'flashcards', FlashcardViewSet, basename='flashcard')
router.register(r'categories', CategoryViewSet, basename='category')

urlpatterns = [
    # Authentication endpoints
    path('auth/register/', RegisterView.as_view(), name='register'),
    path('auth/login/', LoginView.as_view(), name='login'),
    path('auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/profile/', UserProfileView.as_view(), name='user-profile'),
    
    # User progress
    path('progress/', UserProgressView.as_view(), name='user-progress'),
    
    # Include router URLs
    path('', include(router.urls)),
]
