from django.urls import path
from .views import ChatView, HandoffView
from django.views.generic import TemplateView

urlpatterns = [
    path("chat/", ChatView.as_view()),
    path("handoff/", HandoffView.as_view()),
    path("",TemplateView.as_view(template_name="chat.html")),
]
