from django.urls import include, path
from rest_framework.routers import DefaultRouter
from apps.directory.views import (
    AnalyticsView,
    BookmarkToggleView,
    BootstrapDataView,
    BrochureDetailView,
    BrochureGenerateView,
    CategoryViewSet,
    CityInfoViewSet,
    EventItemViewSet,
    InquiryItemViewSet,
    JobApplicationItemViewSet,
    JobItemViewSet,
    ListingViewSet,
    NotificationItemViewSet,
    OfferItemViewSet,
    PaymentRecordViewSet,
    ProductItemViewSet,
    PublicBrochureView,
    RecentlyViewedRecordView,
    ReviewItemViewSet,
    SavedSearchAlertViewSet,
    ServiceItemViewSet,
    SubscriptionPlanViewSet,
    VendorAccountViewSet,
)

router = DefaultRouter()
router.register(r'categories', CategoryViewSet, basename='categories')
router.register(r'cities', CityInfoViewSet, basename='cities')
router.register(r'plans', SubscriptionPlanViewSet, basename='plans')
router.register(r'vendors', VendorAccountViewSet, basename='vendors')
router.register(r'listings', ListingViewSet, basename='listings')
router.register(r'services', ServiceItemViewSet, basename='services')
router.register(r'products', ProductItemViewSet, basename='products')
router.register(r'jobs', JobItemViewSet, basename='jobs')
router.register(r'events', EventItemViewSet, basename='events')
router.register(r'offers', OfferItemViewSet, basename='offers')
router.register(r'reviews', ReviewItemViewSet, basename='reviews')
router.register(r'inquiries', InquiryItemViewSet, basename='inquiries')
router.register(r'job-applications', JobApplicationItemViewSet, basename='job-applications')
router.register(r'payments', PaymentRecordViewSet, basename='payments')
router.register(r'saved-alerts', SavedSearchAlertViewSet, basename='saved-alerts')
router.register(r'notifications', NotificationItemViewSet, basename='notifications')

urlpatterns = [
    path('bootstrap/', BootstrapDataView.as_view(), name='bootstrap'),
    path('analytics/', AnalyticsView.as_view(), name='analytics'),
    path('bookmarks/toggle/', BookmarkToggleView.as_view(), name='bookmark-toggle'),
    path('recently-viewed/record/', RecentlyViewedRecordView.as_view(), name='recently-viewed-record'),
    path('brochures/public/<slug:slug>/', PublicBrochureView.as_view(), name='brochure-public'),
    path('brochures/<str:vendor_id>/generate/', BrochureGenerateView.as_view(), name='brochure-generate'),
    path('brochures/<str:vendor_id>/', BrochureDetailView.as_view(), name='brochure-detail'),
    path('', include(router.urls)),
]

