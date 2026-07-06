"""
Create the sample V1 course modules and attach lessons for any imported
direct addresses. Idempotent: reuses modules by title.
"""
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.direct_messages.models import DirectAddress, DirectAddressCategory
from apps.learning.models import CourseLesson, CourseModule

MODULES = [
    ("The Direct Call", "What 'Ay...' means — how the Qur'an addresses you directly.", None),
    ("Ay Logo — Universal Calls", "Guidance addressed to all of humanity.", DirectAddressCategory.AY_LOGO),
    ("Ay Insaan — Personal Wake-up Calls", "Allah's personal address to the human being.", DirectAddressCategory.AY_INSAAN),
    ("Ay Imaan Walo — Believer Training", "Commands and training for the believers.", DirectAddressCategory.AY_IMAAN_WALO),
]


class Command(BaseCommand):
    help = "Create sample course modules and lessons from imported direct addresses."

    @transaction.atomic
    def handle(self, *args, **options):
        for order, (title, description, category) in enumerate(MODULES, start=1):
            module, created = CourseModule.objects.get_or_create(
                title=title, defaults={"description": description, "display_order": order}
            )
            if not created:
                module.description = description
                module.display_order = order
                module.save()

            if category is None:
                if not module.lessons.exists():
                    CourseLesson.objects.create(
                        module=module,
                        title="Understanding the direct address",
                        description=(
                            "The Qur'an speaks directly: 'Ay imaan walo', 'Ay logo', 'Ay insaan'. "
                            "This journey walks through those calls one by one."
                        ),
                        display_order=1,
                    )
                continue

            addresses = DirectAddress.public.filter(category=category).order_by("display_order")
            for idx, da in enumerate(addresses, start=1):
                CourseLesson.objects.update_or_create(
                    module=module,
                    direct_address=da,
                    defaults={
                        "title": da.display_title or da.reference,
                        "description": da.command_summary,
                        "display_order": idx,
                    },
                )
            self.stdout.write(f"{module.title}: {module.lessons.count()} lessons")

        self.stdout.write(self.style.SUCCESS("Sample course ready."))
