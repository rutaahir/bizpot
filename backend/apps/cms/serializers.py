from rest_framework import serializers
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


class SiteSettingsSerializer(serializers.ModelSerializer):
    class Meta:
        model = SiteSettings
        fields = [
            'id', 'site_name', 'tagline', 'logo_url', 'favicon_url',
            'support_email', 'support_phone', 'office_address',
            'footer_description', 'copyright_text', 'seo_title',
            'seo_description', 'seo_keywords', 'theme_primary_color',
            'theme_secondary_color', 'theme_accent_color', 'navbar_items',
            'footer_links', 'social_links', 'maintenance_mode',
            'allow_registration', 'auto_approve_listings', 'extra_config',
        ]


class HeroSlideSerializer(serializers.ModelSerializer):
    ctaLabel = serializers.CharField(source='cta_label')
    ctaLink = serializers.CharField(source='cta_link')
    cityTag = serializers.CharField(source='city_tag')

    class Meta:
        model = HeroSlide
        fields = [
            'id', 'external_id', 'kicker', 'title', 'subtitle',
            'ctaLabel', 'ctaLink', 'image', 'cityTag', 'active', 'order',
        ]


class MarqueeEntrySerializer(serializers.ModelSerializer):
    class Meta:
        model = MarqueeEntry
        fields = ['id', 'external_id', 'text', 'link', 'badge', 'active', 'schedule', 'order']


class TestimonialItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = TestimonialItem
        fields = [
            'id', 'external_id', 'name', 'role', 'organization',
            'city', 'rating', 'quote', 'outcome', 'initials', 'active', 'order',
        ]


class FaqItemSerializer(serializers.ModelSerializer):
    class Meta:
        model = FaqItem
        fields = ['id', 'external_id', 'category', 'question', 'answer', 'order', 'active']


class CmsPageSerializer(serializers.ModelSerializer):
    updatedAt = serializers.CharField(source='updated_at_label', required=False)

    class Meta:
        model = CmsPage
        fields = ['id', 'slug', 'title', 'subtitle', 'updatedAt', 'sections', 'meta_title', 'meta_description']


class EmailTemplateSerializer(serializers.ModelSerializer):
    class Meta:
        model = EmailTemplate
        fields = ['id', 'key', 'name', 'subject', 'html_body', 'text_body', 'variables', 'active']


class ContactSubmissionSerializer(serializers.ModelSerializer):
    class Meta:
        model = ContactSubmission
        fields = ['id', 'name', 'email', 'phone', 'subject', 'message', 'status', 'created_at']


class NewsletterSubscriberSerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsletterSubscriber
        fields = ['id', 'email', 'active', 'created_at']

