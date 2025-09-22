from django.urls import path
from rest_framework.routers import DefaultRouter
from .views import StatementView, MyPaymentsView, PayView, ReportsView, GenerateMonthlyView, NotifyDueView

router = DefaultRouter()
router.register(r'finance/payments', MyPaymentsView, basename='payments')

urlpatterns = [
    path('finance/statement', StatementView.as_view()),
    path('finance/pay', PayView.as_view()),
    path('finance/reports', ReportsView.as_view()),
    path('finance/generate', GenerateMonthlyView.as_view()),
    path('finance/notify-due', NotifyDueView.as_view()),
]

urlpatterns += router.urls
