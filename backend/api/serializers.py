from rest_framework import serializers
from django.contrib.auth.models import User
from .models import Question, Flashcard, Category, UserProgress, UserProfile


class UserSerializer(serializers.ModelSerializer):
    """Serializer for User model"""
    password = serializers.CharField(write_only=True, required=True, style={'input_type': 'password'})
    
    class Meta:
        model = User
        fields = ['id', 'username', 'email', 'password', 'first_name', 'last_name', 'date_joined']
        read_only_fields = ['id', 'date_joined']
    
    def create(self, validated_data):
        user = User.objects.create_user(
            username=validated_data['username'],
            email=validated_data.get('email', ''),
            password=validated_data['password'],
            first_name=validated_data.get('first_name', ''),
            last_name=validated_data.get('last_name', '')
        )
        # Create associated profile and progress
        UserProfile.objects.create(user=user)
        UserProgress.objects.create(user=user)
        return user


class CategorySerializer(serializers.ModelSerializer):
    """Serializer for Category model"""
    question_count = serializers.SerializerMethodField()
    flashcard_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Category
        fields = ['id', 'name', 'description', 'is_default', 'created_at', 
                 'question_count', 'flashcard_count']
        read_only_fields = ['id', 'created_at', 'is_default']
    
    def get_question_count(self, obj):
        return obj.questions.count()
    
    def get_flashcard_count(self, obj):
        return obj.flashcards.count()


class QuestionSerializer(serializers.ModelSerializer):
    """Serializer for Question model with full details"""
    category_name = serializers.CharField(source='category.name', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Question
        fields = ['id', 'user', 'username', 'question_text', 'answer_text', 
                 'category', 'category_name', 'difficulty_level', 'tags',
                 'times_viewed', 'times_answered', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'username', 'category_name', 
                           'times_viewed', 'times_answered', 'created_at', 'updated_at']


class QuestionCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating questions"""
    
    class Meta:
        model = Question
        fields = ['question_text', 'answer_text', 'category', 'difficulty_level', 'tags']


class FlashcardSerializer(serializers.ModelSerializer):
    """Serializer for Flashcard model with full details"""
    category_name = serializers.CharField(source='category.name', read_only=True)
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = Flashcard
        fields = ['id', 'user', 'username', 'front', 'back', 'category', 
                 'category_name', 'difficulty_level', 'last_reviewed', 
                 'review_count', 'confidence_level', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'username', 'category_name', 
                           'created_at', 'updated_at']


class FlashcardCreateSerializer(serializers.ModelSerializer):
    """Serializer for creating flashcards"""
    front = serializers.CharField(required=False, allow_blank=True)
    back = serializers.CharField(required=False, allow_blank=True)
    class Meta:
        model = Flashcard
        fields = ['front', 'back', 'category', 'difficulty_level']


class UserProgressSerializer(serializers.ModelSerializer):
    """Serializer for UserProgress model"""
    username = serializers.CharField(source='user.username', read_only=True)
    
    class Meta:
        model = UserProgress
        fields = ['id', 'user', 'username', 'total_questions_answered', 
                 'total_flashcards_reviewed', 'current_streak', 'longest_streak',
                 'last_activity', 'created_at']
        read_only_fields = ['id', 'user', 'username', 'created_at']


class UserProfileSerializer(serializers.ModelSerializer):
    """Serializer for UserProfile model"""
    username = serializers.CharField(source='user.username', read_only=True)
    preferred_categories = CategorySerializer(many=True, read_only=True)
    
    class Meta:
        model = UserProfile
        fields = ['id', 'user', 'username', 'bio', 'learning_goals', 
                 'preferred_categories', 'daily_goal', 'created_at', 'updated_at']
        read_only_fields = ['id', 'user', 'username', 'created_at', 'updated_at']
