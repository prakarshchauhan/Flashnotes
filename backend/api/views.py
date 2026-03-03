from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate
from django.contrib.auth.models import User
from django.utils import timezone
from django.db import models
from datetime import datetime

from .models import Question, Flashcard, Category, UserProgress, UserProfile
from .serializers import (
    QuestionSerializer, QuestionCreateSerializer,
    FlashcardSerializer, FlashcardCreateSerializer,
    CategorySerializer, UserProgressSerializer,
    UserProfileSerializer, UserSerializer
)


class RegisterView(APIView):
    """User registration endpoint"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        serializer = UserSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            refresh = RefreshToken.for_user(user)
            return Response({
                'user': serializer.data,
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            }, status=status.HTTP_201_CREATED)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class LoginView(APIView):
    """User login endpoint"""
    permission_classes = [permissions.AllowAny]
    
    def post(self, request):
        username = request.data.get('username')
        password = request.data.get('password')
        
        user = authenticate(username=username, password=password)
        if user:
            refresh = RefreshToken.for_user(user)
            serializer = UserSerializer(user)
            return Response({
                'user': serializer.data,
                'refresh': str(refresh),
                'access': str(refresh.access_token),
            })
        return Response({'error': 'Invalid credentials'}, status=status.HTTP_401_UNAUTHORIZED)


class UserProfileView(APIView):
    """Get and update user profile"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        try:
            profile = request.user.profile
            serializer = UserProfileSerializer(profile)
            return Response(serializer.data)
        except UserProfile.DoesNotExist:
            # Create profile if it doesn't exist
            profile = UserProfile.objects.create(user=request.user)
            serializer = UserProfileSerializer(profile)
            return Response(serializer.data)
    
    def put(self, request):
        profile = request.user.profile
        serializer = UserProfileSerializer(profile, data=request.data, partial=True)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CategoryViewSet(viewsets.ModelViewSet):
    """ViewSet for Category CRUD operations"""
    serializer_class = CategorySerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly]
    
    def get_queryset(self):
        # Return default categories and user's custom categories
        if self.request.user.is_authenticated:
            return Category.objects.filter(
                models.Q(is_default=True) | models.Q(user=self.request.user)
            )
        return Category.objects.filter(is_default=True)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user, is_default=False)


class QuestionViewSet(viewsets.ModelViewSet):
    """ViewSet for Question CRUD operations"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get_serializer_class(self):
        if self.action in ['create', 'update', 'partial_update']:
            return QuestionCreateSerializer
        return QuestionSerializer
    
    def get_queryset(self):
        # Users can only see their own questions
        return Question.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=False, methods=['get'])
    def by_category(self, request):
        """Filter questions by category"""
        category_id = request.query_params.get('category_id')
        if category_id:
            questions = self.get_queryset().filter(category_id=category_id)
        else:
            questions = self.get_queryset()
        
        serializer = self.get_serializer(questions, many=True)
        return Response(serializer.data)
    
    @action(detail=False, methods=['get'])
    def search(self, request):
        """Search questions by text"""
        query = request.query_params.get('q', '')
        questions = self.get_queryset().filter(
            models.Q(question_text__icontains=query) | 
            models.Q(answer_text__icontains=query) |
            models.Q(tags__icontains=query)
        )
        serializer = self.get_serializer(questions, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def mark_viewed(self, request, pk=None):
        """Increment view count for a question"""
        question = self.get_object()
        question.times_viewed += 1
        question.save()
        serializer = self.get_serializer(question)
        return Response(serializer.data)


class FlashcardViewSet(viewsets.ModelViewSet):
    """ViewSet for Flashcard CRUD operations"""
    permission_classes = [permissions.IsAuthenticated]
    
    def create(self, request, *args, **kwargs):
        serializer = FlashcardCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        flashcard = serializer.save(user=request.user)

        # 🔑 RETURN FULL SERIALIZER (WITH ID)
        output_serializer = FlashcardSerializer(
            flashcard, context={'request': request}
        )
        return Response(output_serializer.data, status=status.HTTP_201_CREATED)

    def get_serializer_class(self):
        if self.action=='create':
            return FlashcardCreateSerializer
        return FlashcardSerializer
    
    def get_queryset(self):
        # Users can only see their own flashcards
        return Flashcard.objects.filter(user=self.request.user)
    
    def perform_create(self, serializer):
        serializer.save(user=self.request.user)
    
    @action(detail=False, methods=['get'])
    def by_category(self, request):
        """Filter flashcards by category"""
        category_id = request.query_params.get('category_id')
        if category_id:
            flashcards = self.get_queryset().filter(category_id=category_id)
        else:
            flashcards = self.get_queryset()
        
        serializer = self.get_serializer(flashcards, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['post'])
    def mark_reviewed(self, request, pk=None):
        """Mark flashcard as reviewed and update stats"""
        flashcard = self.get_object()
        flashcard.last_reviewed = timezone.now()
        flashcard.review_count += 1
        
        # Update confidence level if provided
        confidence = request.data.get('confidence_level')
        if confidence:
            flashcard.confidence_level = int(confidence)
        
        flashcard.save()
        
        # Update user progress
        progress, created = UserProgress.objects.get_or_create(user=request.user)
        progress.total_flashcards_reviewed += 1
        progress.save()
        
        serializer = self.get_serializer(flashcard)
        return Response(serializer.data)


class UserProgressView(APIView):
    """Get user's learning progress statistics"""
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        progress, created = UserProgress.objects.get_or_create(user=request.user)
        serializer = UserProgressSerializer(progress)
        return Response(serializer.data)
