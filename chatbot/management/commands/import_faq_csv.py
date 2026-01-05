import csv
from django.core.management.base import BaseCommand
from chatbot.models import FQA as FAQ

class Command(BaseCommand):
    help = "Import FAQ from CSV file with UTF-8 encoding and set active"

    def handle(self, *args, **kwargs):
        file_path = "faq_supnum.csv"

        try:
            with open(file_path, newline="", encoding="utf-8-sig") as csvfile:
                reader = csv.DictReader(csvfile, delimiter=";")
                count = 0

                for row in reader:
                    FAQ.objects.create(
                        category=row.get("category", "").strip(),
                        question_ar=row.get("question_ar", "").strip(),
                        answer_ar=row.get("answer_ar", "").strip(),
                        question_fr=row.get("question_fr", "").strip(),
                        answer_fr=row.get("answer_fr", "").strip(),
                        keywords=row.get("keywords", "").strip(),
                        is_active=True  # نجعل كل الأسئلة نشطة تلقائيًا
                    )
                    count += 1

            self.stdout.write(self.style.SUCCESS(f"✅ Imported {count} FAQs successfully"))

        except FileNotFoundError:
            self.stdout.write(self.style.ERROR(f"❌ File not found: {file_path}"))
        except Exception as e:
            self.stdout.write(self.style.ERROR(f"❌ Error: {str(e)}"))
