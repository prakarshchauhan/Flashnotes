from django.db import models
from django.contrib.auth.models import User

class Category(models.Model):
    """Categories for organizing questions and flashcards"""
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True, 
                            help_text="Leave blank for default categories")
    is_default = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "Categories"
        ordering = ['name']

    def __str__(self):
        return self.name


class Question(models.Model):
    """Questions in the question bank"""
    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='questions')
    question_text = models.TextField()
    answer_text = models.TextField()
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, blank=True, 
                                 related_name='questions')
    difficulty_level = models.CharField(max_length=10, choices=DIFFICULTY_CHOICES, default='medium')
    tags = models.CharField(max_length=200, blank=True, help_text="Comma-separated tags")
    times_viewed = models.IntegerField(default=0)
    times_answered = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return self.question_text[:50]


class Flashcard(models.Model):
    """Flashcards for spaced repetition learning"""
    DIFFICULTY_CHOICES = [
        ('easy', 'Easy'),
        ('medium', 'Medium'),
        ('hard', 'Hard'),
    ]
    
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='flashcards')
    front = models.TextField(help_text="Question or prompt")
    back = models.TextField(help_text="Answer or explanation",blank=True,default="")
    category = models.ForeignKey(Category, on_delete=models.SET_NULL, null=True, blank=True,
                                related_name='flashcards')
    difficulty_level = models.CharField(max_length=10, choices=DIFFICULTY_CHOICES, default='medium')
    last_reviewed = models.DateTimeField(null=True, blank=True)
    review_count = models.IntegerField(default=0)
    confidence_level = models.IntegerField(default=3, help_text="1-5 rating")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-created_at']

    def __str__(self):
        return f"Flashcard: {self.front[:30]}..."


class UserProgress(models.Model):
    """Track user learning progress and statistics"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='progress')
    total_questions_answered = models.IntegerField(default=0)
    total_flashcards_reviewed = models.IntegerField(default=0)
    current_streak = models.IntegerField(default=0, help_text="Days")
    longest_streak = models.IntegerField(default=0, help_text="Days")
    last_activity = models.DateTimeField(auto_now=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        verbose_name_plural = "User Progress"

    def __str__(self):
        return f"{self.user.username}'s Progress"


class UserProfile(models.Model):
    """Extended user profile information"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='profile')
    bio = models.TextField(blank=True)
    learning_goals = models.TextField(blank=True)
    preferred_categories = models.ManyToManyField(Category, blank=True, related_name='preferred_by')
    daily_goal = models.IntegerField(default=10, help_text="Questions per day")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"{self.user.username}'s Profile"
