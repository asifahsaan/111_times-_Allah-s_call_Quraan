from django.conf import settings
from django.db import models


class UserProfile(models.Model):
    class Language(models.TextChoices):
        ROMAN_URDU = "roman_urdu", "Roman Urdu"
        ENGLISH = "english", "English"
        BILINGUAL = "bilingual", "Bilingual"

    class Level(models.TextChoices):
        BEGINNER = "beginner", "Beginner"
        INTERMEDIATE = "intermediate", "Intermediate"
        DEEP_STUDY = "deep_study", "Deep Study"

    class Goal(models.TextChoices):
        DAILY_ACTION = "daily_action", "Daily Action"
        TOPIC_SEARCH = "topic_search", "Topic Search"
        COMPLETE_111 = "complete_111", "Complete the 111 Journey"

    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile")
    preferred_language = models.CharField(max_length=16, choices=Language.choices, default=Language.BILINGUAL)
    learning_level = models.CharField(max_length=16, choices=Level.choices, default=Level.BEGINNER)
    goal = models.CharField(max_length=16, choices=Goal.choices, default=Goal.DAILY_ACTION)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return f"profile of {self.user}"
