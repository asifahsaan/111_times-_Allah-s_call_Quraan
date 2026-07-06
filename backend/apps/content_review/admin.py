from django.contrib import admin

from .models import ReviewEvent, SourceReference


@admin.register(ReviewEvent)
class ReviewEventAdmin(admin.ModelAdmin):
    list_display = ["content_label", "object_id", "from_status", "to_status", "actor", "created_at"]
    list_filter = ["content_label", "to_status"]
    readonly_fields = ["content_label", "object_id", "from_status", "to_status", "actor", "created_at"]

    def has_add_permission(self, request):
        return False

    def has_change_permission(self, request, obj=None):
        return False


@admin.register(SourceReference)
class SourceReferenceAdmin(admin.ModelAdmin):
    list_display = ["name", "author"]
    search_fields = ["name", "author"]
