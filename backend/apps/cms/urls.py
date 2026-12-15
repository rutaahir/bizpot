from django.urls import include, path
from rest_framework.routers import DefaultRouter
from apps.cms.views import (
    CmsPageViewSet,
    ContactSubmissionViewSet,
    EmailTemplateViewSet,
    FaqViewSet,
    HeroSlideViewSet,
    MarqueeEntryViewSet,
    NewsletterViewSet,
    SiteSettingsView,
    TestimonialViewSet,
)

router = DefaultRouter()
router.register(r'hero-slides', HeroSlideViewSet, basename='hero-slides')
router.register(r'marquee', MarqueeEntryViewSet, basename='marquee')
router.register(r'testimonials', TestimonialViewSet, basename='testimonials')
router.register(r'faqs', FaqViewSet, basename='faqs')
router.register(r'pages', CmsPageViewSet, basename='cms-pages')
router.register(r'email-templates', EmailTemplateViewSet, basename='email-templates')
router.register(r'contact', ContactSubmissionViewSet, basename='contact-submissions')
router.register(r'newsletter', NewsletterViewSet, basename='newsletter')

urlpatterns = [
    path('settings/', SiteSettingsView.as_view(), name='site-settings'),
    path('', include(router.urls)),
]

