from django.core.management.base import BaseCommand
from api.models import Category


class Command(BaseCommand):
    help = 'Create default categories for FlashNotes'

    def handle(self, *args, **options):
        default_categories = [
            {'name': 'General', 'description': 'General knowledge questions'},
            {'name': 'Science', 'description': 'Science and technology topics'},
            {'name': 'Mathematics', 'description': 'Math problems and concepts'},
            {'name': 'History', 'description': 'Historical events and facts'},
            {'name': 'Programming', 'description': 'Programming and coding questions'},
            {'name': 'Languages', 'description': 'Language learning and vocabulary'},
            {'name': 'Literature', 'description': 'Books, authors, and literary works'},
            {'name': 'Geography', 'description': 'Places, countries, and geography'},
        ]

        created_count = 0
        for cat_data in default_categories:
            category, created = Category.objects.get_or_create(
                name=cat_data['name'],
                defaults={
                    'description': cat_data['description'],
                    'is_default': True,
                    'user': None
                }
            )
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'Created category: {category.name}')
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f'Category already exists: {category.name}')
                )

        self.stdout.write(
            self.style.SUCCESS(f'\nTotal categories created: {created_count}')
        )
