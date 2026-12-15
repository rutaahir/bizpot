from django.db import models
from apps.core.models import BaseModel


class SiteSettings(BaseModel):
    site_name = models.CharField(max_length=120, default='BizPot')
    tagline = models.CharField(max_length=255, default='Discover your neighborhood')
    logo_url = models.TextField(blank=True, default='')
    favicon_url = models.TextField(blank=True, default='')
    support_email = models.EmailField(default='support@bizpot.in')
    support_phone = models.CharField(max_length=40, default='+91 79 4000 8800')
    office_address = models.TextField(default='Navrangpura, Ahmedabad, Gujarat 380009')
    footer_description = models.TextField(
        default='Discover your neighborhood — connecting residents across India with verified local businesses, trusted services, artisan stores, events, and career openings.'
    )
    copyright_text = models.CharField(max_length=255, default='© 2026 BizPot Technologies. Made with care in India.')
    seo_title = models.CharField(max_length=255, default='BizPot — Discover Your Neighborhood')
    seo_description = models.TextField(
        default='Connecting residents across India with verified local businesses, trusted services, artisan stores, events, and career openings.'
    )
    seo_keywords = models.TextField(default='local business directory, india, services, products, jobs, events, offers')
    theme_primary_color = models.CharField(max_length=30, default='#E2682B')
    theme_secondary_color = models.CharField(max_length=30, default='#1E2A5E')
    theme_accent_color = models.CharField(max_length=30, default='#F2B33D')
    navbar_items = models.JSONField(default=list, blank=True)
    footer_links = models.JSONField(default=dict, blank=True)
    social_links = models.JSONField(default=dict, blank=True)
    maintenance_mode = models.BooleanField(default=False)
    allow_registration = models.BooleanField(default=True)
    auto_approve_listings = models.BooleanField(default=False)
    extra_config = models.JSONField(default=dict, blank=True)

    class Meta:
        verbose_name_plural = 'Site Settings'

    def __str__(self):
        return self.site_name


class HeroSlide(BaseModel):
    external_id = models.CharField(max_length=64, blank=True, default='', db_index=True)
    kicker = models.CharField(max_length=150)
    title = models.CharField(max_length=255)
    subtitle = models.TextField()
    cta_label = models.CharField(max_length=100)
    cta_link = models.CharField(max_length=255)
    image = models.TextField()
    city_tag = models.CharField(max_length=100, default='All India')
    active = models.BooleanField(default=True, db_index=True)
    order = models.IntegerField(default=1, db_index=True)

    class Meta:
        ordering = ['order', 'created_at']


class MarqueeEntry(BaseModel):
    external_id = models.CharField(max_length=64, blank=True, default='', db_index=True)
    text = models.CharField(max_length=400)
    link = models.CharField(max_length=255, default='/offers')
    badge = models.CharField(max_length=60, default='New')
    active = models.BooleanField(default=True, db_index=True)
    schedule = models.CharField(max_length=120, default='All Week')
    order = models.IntegerField(default=1, db_index=True)

    class Meta:
        ordering = ['order', 'created_at']


class TestimonialItem(BaseModel):
    external_id = models.CharField(max_length=64, blank=True, default='', db_index=True)
    name = models.CharField(max_length=150)
    role = models.CharField(max_length=150)
    organization = models.CharField(max_length=200)
    city = models.CharField(max_length=120)
    rating = models.IntegerField(default=5)
    quote = models.TextField()
    outcome = models.CharField(max_length=255, blank=True, default='')
    initials = models.CharField(max_length=10, default='BP')
    active = models.BooleanField(default=True)
    order = models.IntegerField(default=1)

    class Meta:
        ordering = ['order', 'created_at']


class FaqItem(BaseModel):
    CATEGORY_CHOICES = [
        ('General', 'General'),
        ('Users', 'Users'),
        ('Vendors', 'Vendors'),
        ('Plans & Billing', 'Plans & Billing'),
    ]
    external_id = models.CharField(max_length=64, blank=True, default='', db_index=True)
    category = models.CharField(max_length=60, choices=CATEGORY_CHOICES, default='General', db_index=True)
    question = models.CharField(max_length=400)
    answer = models.TextField()
    order = models.IntegerField(default=1)
    active = models.BooleanField(default=True)

    class Meta:
        ordering = ['order', 'created_at']


class CmsPage(BaseModel):
    slug = models.SlugField(max_length=80, unique=True, db_index=True)
    title = models.CharField(max_length=200)
    subtitle = models.CharField(max_length=300, blank=True, default='')
    updated_at_label = models.CharField(max_length=60, default='2026-04-01')
    sections = models.JSONField(default=list, blank=True)
    meta_title = models.CharField(max_length=255, blank=True, default='')
    meta_description = models.TextField(blank=True, default='')

    def __str__(self):
        return self.title


class EmailTemplate(BaseModel):
    key = models.SlugField(max_length=80, unique=True)
    name = models.CharField(max_length=150)
    subject = models.CharField(max_length=255)
    html_body = models.TextField()
    text_body = models.TextField(blank=True, default='')
    variables = models.JSONField(default=list, blank=True)
    active = models.BooleanField(default=True)


class ContactSubmission(BaseModel):
    name = models.CharField(max_length=150)
    email = models.EmailField()
    phone = models.CharField(max_length=30, blank=True, default='')
    subject = models.CharField(max_length=255)
    message = models.TextField()
    status = models.CharField(max_length=30, default='New')


class NewsletterSubscriber(BaseModel):
    email = models.EmailField(unique=True)
    active = models.BooleanField(default=True)

