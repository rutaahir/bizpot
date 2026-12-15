from rest_framework import viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.cms.models import (
    CmsPage,
    ContactSubmission,
    EmailTemplate,
    FaqItem,
    HeroSlide,
    MarqueeEntry,
    NewsletterSubscriber,
    SiteSettings,
    TestimonialItem,
)
from apps.cms.serializers import (
    CmsPageSerializer,
    ContactSubmissionSerializer,
    EmailTemplateSerializer,
    FaqItemSerializer,
    HeroSlideSerializer,
    MarqueeEntrySerializer,
    NewsletterSubscriberSerializer,
    SiteSettingsSerializer,
    TestimonialItemSerializer,
)


class SiteSettingsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        settings_obj, _ = SiteSettings.objects.get_or_create(site_name='BizPot')
        return Response({'success': True, 'data': SiteSettingsSerializer(settings_obj).data})

    def patch(self, request):
        settings_obj, _ = SiteSettings.objects.get_or_create(site_name='BizPot')
        ser = SiteSettingsSerializer(settings_obj, data=request.data, partial=True)
        ser.is_valid(raise_exception=True)
        ser.save()
        return Response({'success': True, 'data': ser.data})


class HeroSlideViewSet(viewsets.ModelViewSet):
    queryset = HeroSlide.objects.all()
    serializer_class = HeroSlideSerializer
    permission_classes = [AllowAny]
    filterset_fields = ['active', 'city_tag']
    search_fields = ['title', 'kicker', 'subtitle']


class MarqueeEntryViewSet(viewsets.ModelViewSet):
    queryset = MarqueeEntry.objects.all()
    serializer_class = MarqueeEntrySerializer
    permission_classes = [AllowAny]
    filterset_fields = ['active', 'badge']
    search_fields = ['text', 'badge']


class TestimonialViewSet(viewsets.ModelViewSet):
    queryset = TestimonialItem.objects.all()
    serializer_class = TestimonialItemSerializer
    permission_classes = [AllowAny]
    filterset_fields = ['active', 'city']
    search_fields = ['name', 'organization', 'quote']


class FaqViewSet(viewsets.ModelViewSet):
    queryset = FaqItem.objects.all()
    serializer_class = FaqItemSerializer
    permission_classes = [AllowAny]
    filterset_fields = ['category', 'active']
    search_fields = ['question', 'answer']


class CmsPageViewSet(viewsets.ModelViewSet):
    queryset = CmsPage.objects.all()
    serializer_class = CmsPageSerializer
    permission_classes = [AllowAny]
    lookup_field = 'slug'


class EmailTemplateViewSet(viewsets.ModelViewSet):
    queryset = EmailTemplate.objects.all()
    serializer_class = EmailTemplateSerializer
    permission_classes = [AllowAny]


class ContactSubmissionViewSet(viewsets.ModelViewSet):
    queryset = ContactSubmission.objects.all()
    serializer_class = ContactSubmissionSerializer
    permission_classes = [AllowAny]


class NewsletterViewSet(viewsets.ModelViewSet):
    queryset = NewsletterSubscriber.objects.all()
    serializer_class = NewsletterSubscriberSerializer
    permission_classes = [AllowAny]

    def create(self, request, *args, **kwargs):
        email = (request.data.get('email') or '').strip().lower()
        if not email or '@' not in email:
            return Response({'success': False, 'message': 'Valid email is required.'}, status=400)
        sub, created = NewsletterSubscriber.objects.get_or_create(email=email, defaults={'active': True})
        if not created and not sub.active:
            sub.active = True
            sub.save(update_fields=['active'])
        return Response({'success': True, 'message': 'Subscribed to BizPot Digest!', 'data': NewsletterSubscriberSerializer(sub).data})

