from django.contrib import admin
from .models import Question, Flashcard, Category, UserProgress, UserProfile


@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'is_default', 'user', 'created_at']
    list_filter = ['is_default', 'created_at']
    search_fields = ['name', 'description']


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = ['question_text_short', 'user', 'category', 'difficulty_level', 
                   'times_viewed', 'created_at']
    list_filter = ['difficulty_level', 'category', 'created_at']
    search_fields = ['question_text', 'answer_text', 'tags']
    readonly_fields = ['times_viewed', 'times_answered', 'created_at', 'updated_at']
    
    def question_text_short(self, obj):
        return obj.question_text[:50]
    question_text_short.short_description = 'Question'


@admin.register(Flashcard)
class FlashcardAdmin(admin.ModelAdmin):
    list_display = ['front_short', 'user', 'category', 'difficulty_level', 
                   'review_count', 'confidence_level', 'created_at']
    list_filter = ['difficulty_level', 'category', 'created_at']
    search_fields = ['front', 'back']
    readonly_fields = ['review_count', 'last_reviewed', 'created_at', 'updated_at']
    
    def front_short(self, obj):
        return obj.front[:50]
    front_short.short_description = 'Front'


@admin.register(UserProgress)
class UserProgressAdmin(admin.ModelAdmin):
    list_display = ['user', 'total_questions_answered', 'total_flashcards_reviewed',
                   'current_streak', 'longest_streak', 'last_activity']
    readonly_fields = ['created_at', 'last_activity']
    search_fields = ['user__username']


@admin.register(UserProfile)
class UserProfileAdmin(admin.ModelAdmin):
    list_display = ['user', 'daily_goal', 'created_at']
    search_fields = ['user__username', 'bio', 'learning_goals']
    filter_horizontal = ['preferred_categories']
    readonly_fields = ['created_at', 'updated_at']
