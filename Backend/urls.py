from django.urls import path
from .views import *

urlpatterns = [
    # Template URLs
    path('finance/', FinanceView, name='finance'),
    path('todo/', TodoView, name='todo'),
    
    # Transaction API URLs
    path('api/transactions/', TransactionListCreateAPIView.as_view(), name='api_transactions'),
    path('api/transactions/<int:pk>/', TransactionDetailAPIView.as_view(), name='api_transaction_detail'),
    path('api/finance-summary/', FinanceSummaryAPIView.as_view(), name='api_finance_summary'),
    
    # Task API URLs
    path('api/tasks/', TaskListCreateAPIView.as_view(), name='api_tasks'),
    path('api/tasks/<int:pk>/', TaskDetailAPIView.as_view(), name='api_task_detail'),
    path('api/tasks/<int:pk>/toggle/', TaskToggleCompleteAPIView.as_view(), name='api_task_toggle'),
    path('api/task-stats/', TaskStatsAPIView.as_view(), name='api_task_stats'),
]