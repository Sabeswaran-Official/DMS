from django.contrib import admin
from .models import Transaction, Task

@admin.register(Transaction)
class TransactionAdmin(admin.ModelAdmin):
    list_display = ['user', 'description', 'amount', 'transaction_type', 'created_at']
    list_filter = ['transaction_type', 'created_at', 'user']
    search_fields = ['description', 'user__username']
    readonly_fields = ['created_at', 'updated_at']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_superuser:
            return qs
        return qs.filter(user=request.user)

@admin.register(Task)
class TaskAdmin(admin.ModelAdmin):
    list_display = ['user', 'text', 'completed', 'created_at']
    list_filter = ['completed', 'created_at', 'user']
    search_fields = ['text', 'user__username']
    readonly_fields = ['created_at', 'updated_at']
    
    def get_queryset(self, request):
        qs = super().get_queryset(request)
        if request.user.is_superuser:
            return qs
        return qs.filter(user=request.user)