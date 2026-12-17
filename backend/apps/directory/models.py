from django.db import models
from apps.core.models import BaseModel
from apps.accounts.models import User


class Category(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    slug = models.SlugField(max_length=120, unique=True, db_index=True)
    name = models.CharField(max_length=120)
    icon_name = models.CharField(max_length=60, default='Sparkles')
    color = models.CharField(max_length=30, default='#E2682B')
    bg_tint = models.CharField(max_length=30, default='#FFF0E6')
    description = models.TextField(blank=True, default='')
    listing_count = models.IntegerField(default=0)
    active = models.BooleanField(default=True, db_index=True)
    order = models.IntegerField(default=1, db_index=True)
    image = models.TextField(blank=True, default='')

    class Meta:
        ordering = ['order', 'name']
        verbose_name_plural = 'Categories'

    def __str__(self):
        return self.name


class CityInfo(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    slug = models.SlugField(max_length=120, unique=True, db_index=True)
    name = models.CharField(max_length=120, db_index=True)
    state = models.CharField(max_length=120)
    popular = models.BooleanField(default=True, db_index=True)
    tagline = models.CharField(max_length=255, blank=True, default='')
    listing_count = models.IntegerField(default=0)
    image = models.TextField(blank=True, default='')

    class Meta:
        ordering = ['-popular', 'name']

    def __str__(self):
        return f"{self.name}, {self.state}"


class SubscriptionPlan(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    name = models.CharField(max_length=100)
    slug = models.SlugField(max_length=120, unique=True)
    target_audience = models.CharField(max_length=40, default='Vendor user')
    description = models.TextField(blank=True, default='')
    pricing = models.JSONField(default=dict)
    limits = models.JSONField(default=dict)
    features = models.JSONField(default=dict)
    status = models.CharField(max_length=20, default='active', db_index=True)
    is_popular = models.BooleanField(default=False)
    trial_days = models.IntegerField(default=0)

    class Meta:
        ordering = ['created_at']

    def __str__(self):
        return self.name


class VendorAccount(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    user = models.ForeignKey(User, null=True, blank=True, on_delete=models.SET_NULL, related_name='vendor_accounts')
    user_external_id = models.CharField(max_length=64, blank=True, default='')
    business_name = models.CharField(max_length=200)
    owner_name = models.CharField(max_length=150)
    email = models.EmailField(db_index=True)
    phone = models.CharField(max_length=30, blank=True, default='')
    city = models.CharField(max_length=120, default='Ahmedabad', db_index=True)
    category = models.CharField(max_length=120, blank=True, default='')
    plan = models.ForeignKey(SubscriptionPlan, null=True, blank=True, on_delete=models.SET_NULL, related_name='vendors')
    plan_external_id = models.CharField(max_length=64, null=True, blank=True)
    plan_name = models.CharField(max_length=100, default='No Plan')
    plan_valid_until = models.CharField(max_length=40, null=True, blank=True)
    days_left = models.IntegerField(default=0)
    status = models.CharField(max_length=20, default='Active', db_index=True)
    is_verified = models.BooleanField(default=False)

    def __str__(self):
        return self.business_name


class Listing(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    slug = models.SlugField(max_length=160, unique=True, db_index=True)
    vendor = models.ForeignKey(VendorAccount, null=True, blank=True, on_delete=models.SET_NULL, related_name='listings')
    vendor_external_id = models.CharField(max_length=64, db_index=True, default='vendor-1')
    name = models.CharField(max_length=200, db_index=True)
    tagline = models.CharField(max_length=255, blank=True, default='')
    category = models.ForeignKey(Category, null=True, blank=True, on_delete=models.SET_NULL, related_name='listings')
    category_external_id = models.CharField(max_length=64, db_index=True, default='cat-1')
    city = models.CharField(max_length=120, db_index=True)
    area = models.CharField(max_length=120, blank=True, default='')
    address = models.TextField(blank=True, default='')
    phone = models.CharField(max_length=40, blank=True, default='')
    whatsapp = models.CharField(max_length=40, blank=True, default='')
    email = models.EmailField(blank=True, default='')
    website = models.CharField(max_length=255, blank=True, default='')
    about = models.TextField(blank=True, default='')
    logo_text = models.CharField(max_length=10, default='BP')
    logo_color = models.CharField(max_length=30, default='#E2682B')
    logo_url = models.TextField(blank=True, default='')
    cover_image = models.TextField(blank=True, default='')
    gallery = models.JSONField(default=list, blank=True)
    video_url = models.CharField(max_length=400, blank=True, default='')
    brochure_title = models.CharField(max_length=255, blank=True, default='')
    rating = models.FloatField(default=4.5, db_index=True)
    review_count = models.IntegerField(default=0)
    is_open_now = models.BooleanField(default=True)
    is_verified = models.BooleanField(default=False, db_index=True)
    is_premium = models.BooleanField(default=False, db_index=True)
    is_featured = models.BooleanField(default=False, db_index=True)
    status = models.CharField(max_length=20, default='approved', db_index=True)
    distance_km = models.FloatField(default=1.0)
    amenities = models.JSONField(default=list, blank=True)
    working_hours = models.JSONField(default=list, blank=True)
    socials = models.JSONField(default=dict, blank=True)
    coords = models.JSONField(default=dict, blank=True)
    established_year = models.IntegerField(default=2020)
    price_tier = models.CharField(max_length=10, default='₹₹')
    views_count = models.IntegerField(default=0)

    class Meta:
        ordering = ['-is_featured', '-rating', '-created_at']
        indexes = [
            models.Index(fields=['city', 'status']),
            models.Index(fields=['category_external_id', 'status']),
        ]

    def __str__(self):
        return self.name


class ServiceItem(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    listing = models.ForeignKey(Listing, null=True, blank=True, on_delete=models.CASCADE, related_name='services')
    listing_external_id = models.CharField(max_length=64, db_index=True)
    vendor_external_id = models.CharField(max_length=64, db_index=True)
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=120)
    description = models.TextField(blank=True, default='')
    price = models.FloatField(default=0)
    duration = models.CharField(max_length=80, default='60 mins')
    image = models.TextField(blank=True, default='')
    images = models.JSONField(default=list, blank=True)
    active = models.BooleanField(default=True, db_index=True)
    status = models.CharField(max_length=20, default='active', db_index=True)
    approval_status = models.CharField(max_length=20, default='approved', db_index=True)
    rejection_reason = models.TextField(blank=True, default='')
    previous_data = models.JSONField(default=dict, blank=True)
    clicks_count = models.IntegerField(default=0)
    views_count = models.IntegerField(default=0)


class ProductItem(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    listing = models.ForeignKey(Listing, null=True, blank=True, on_delete=models.CASCADE, related_name='products')
    listing_external_id = models.CharField(max_length=64, db_index=True)
    vendor_external_id = models.CharField(max_length=64, db_index=True)
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=120)
    description = models.TextField(blank=True, default='')
    price = models.FloatField(default=0)
    original_price = models.FloatField(default=0)
    discount_percent = models.IntegerField(default=0)
    in_stock = models.BooleanField(default=True, db_index=True)
    images = models.JSONField(default=list, blank=True)
    rating = models.FloatField(default=4.5)
    city = models.CharField(max_length=120, default='Ahmedabad', db_index=True)
    status = models.CharField(max_length=20, default='active', db_index=True)
    approval_status = models.CharField(max_length=20, default='approved', db_index=True)
    rejection_reason = models.TextField(blank=True, default='')
    previous_data = models.JSONField(default=dict, blank=True)
    clicks_count = models.IntegerField(default=0)
    views_count = models.IntegerField(default=0)


class JobItem(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    listing = models.ForeignKey(Listing, null=True, blank=True, on_delete=models.CASCADE, related_name='jobs')
    listing_external_id = models.CharField(max_length=64, db_index=True)
    vendor_external_id = models.CharField(max_length=64, db_index=True)
    company_name = models.CharField(max_length=200)
    title = models.CharField(max_length=200)
    type = models.CharField(max_length=40, default='Full-time', db_index=True)
    location = models.CharField(max_length=150, db_index=True)
    salary_min = models.IntegerField(default=0)
    salary_max = models.IntegerField(default=0)
    experience = models.CharField(max_length=80, default='1-3 yrs')
    posted_date = models.CharField(max_length=40, default='2026-04-01')
    description = models.TextField(blank=True, default='')
    skills = models.JSONField(default=list, blank=True)
    status = models.CharField(max_length=20, default='active', db_index=True)
    scheduled_start = models.CharField(max_length=40, blank=True, default='')
    scheduled_end = models.CharField(max_length=40, blank=True, default='')
    approval_status = models.CharField(max_length=20, default='approved', db_index=True)
    rejection_reason = models.TextField(blank=True, default='')
    previous_data = models.JSONField(default=dict, blank=True)
    clicks_count = models.IntegerField(default=0)
    views_count = models.IntegerField(default=0)
    applicants_count = models.IntegerField(default=0)


class EventItem(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    listing = models.ForeignKey(Listing, null=True, blank=True, on_delete=models.CASCADE, related_name='events')
    listing_external_id = models.CharField(max_length=64, db_index=True)
    vendor_external_id = models.CharField(max_length=64, db_index=True)
    organizer_name = models.CharField(max_length=200)
    title = models.CharField(max_length=200)
    category = models.CharField(max_length=120, db_index=True)
    date = models.CharField(max_length=40)
    time = models.CharField(max_length=60)
    venue = models.CharField(max_length=200)
    city = models.CharField(max_length=120, db_index=True)
    price = models.FloatField(default=0)
    description = models.TextField(blank=True, default='')
    image = models.TextField(blank=True, default='')
    images = models.JSONField(default=list, blank=True)
    interested_count = models.IntegerField(default=0)
    status = models.CharField(max_length=20, default='active', db_index=True)
    scheduled_start = models.CharField(max_length=40, blank=True, default='')
    scheduled_end = models.CharField(max_length=40, blank=True, default='')
    approval_status = models.CharField(max_length=20, default='approved', db_index=True)
    rejection_reason = models.TextField(blank=True, default='')
    previous_data = models.JSONField(default=dict, blank=True)
    clicks_count = models.IntegerField(default=0)
    views_count = models.IntegerField(default=0)


class OfferItem(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    listing = models.ForeignKey(Listing, null=True, blank=True, on_delete=models.CASCADE, related_name='offers')
    listing_external_id = models.CharField(max_length=64, db_index=True)
    vendor_external_id = models.CharField(max_length=64, db_index=True)
    vendor_name = models.CharField(max_length=200)
    title = models.CharField(max_length=200)
    subtitle = models.CharField(max_length=255, blank=True, default='')
    badge = models.CharField(max_length=80, default='Hot Deal')
    discount_text = models.CharField(max_length=80, default='20% OFF')
    code = models.CharField(max_length=60, default='BIZPOT20')
    valid_until = models.CharField(max_length=40, default='2026-12-31')
    city = models.CharField(max_length=120, db_index=True)
    category = models.CharField(max_length=120)
    image = models.TextField(blank=True, default='')
    images = models.JSONField(default=list, blank=True)
    spotlight_type = models.CharField(max_length=30, default='spotlight')
    active = models.BooleanField(default=True, db_index=True)
    status = models.CharField(max_length=20, default='active', db_index=True)
    approval_status = models.CharField(max_length=20, default='approved', db_index=True)
    rejection_reason = models.TextField(blank=True, default='')
    previous_data = models.JSONField(default=dict, blank=True)
    clicks_count = models.IntegerField(default=0)
    views_count = models.IntegerField(default=0)


class ReviewItem(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    listing = models.ForeignKey(Listing, null=True, blank=True, on_delete=models.CASCADE, related_name='reviews')
    listing_external_id = models.CharField(max_length=64, db_index=True)
    vendor_external_id = models.CharField(max_length=64, db_index=True)
    user_external_id = models.CharField(max_length=64, db_index=True)
    user_name = models.CharField(max_length=150)
    user_avatar = models.CharField(max_length=10, default='U')
    rating = models.IntegerField(default=5)
    title = models.CharField(max_length=200)
    text = models.TextField()
    date = models.CharField(max_length=40)
    helpful_count = models.IntegerField(default=0)
    photos = models.JSONField(default=list, blank=True)
    vendor_reply = models.JSONField(null=True, blank=True)
    status = models.CharField(max_length=20, default='approved', db_index=True)


class InquiryItem(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    listing = models.ForeignKey(Listing, null=True, blank=True, on_delete=models.CASCADE, related_name='inquiries')
    listing_external_id = models.CharField(max_length=64, db_index=True)
    listing_name = models.CharField(max_length=200)
    vendor_external_id = models.CharField(max_length=64, db_index=True)
    vendor_name = models.CharField(max_length=200)
    vendor_has_plan = models.BooleanField(default=True)
    user_external_id = models.CharField(max_length=64, db_index=True)
    customer_name = models.CharField(max_length=150)
    customer_phone = models.CharField(max_length=40)
    customer_email = models.EmailField(blank=True, default='')
    subject = models.CharField(max_length=255)
    type = models.CharField(max_length=30, default='business')
    message = models.TextField()
    date = models.CharField(max_length=40)
    bucket = models.CharField(max_length=20, default='upcoming', db_index=True)
    status = models.CharField(max_length=30, default='New', db_index=True)
    vendor_reply = models.TextField(blank=True, default='')


class JobApplicationItem(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    job = models.ForeignKey(JobItem, null=True, blank=True, on_delete=models.CASCADE, related_name='applications')
    job_external_id = models.CharField(max_length=64, db_index=True)
    job_title = models.CharField(max_length=200)
    listing_external_id = models.CharField(max_length=64, db_index=True)
    vendor_external_id = models.CharField(max_length=64, db_index=True)
    vendor_name = models.CharField(max_length=200)
    vendor_has_plan = models.BooleanField(default=True)
    user_external_id = models.CharField(max_length=64, db_index=True)
    applicant_name = models.CharField(max_length=150)
    applicant_email = models.EmailField()
    applicant_phone = models.CharField(max_length=40)
    resume_name = models.CharField(max_length=255, default='resume.pdf')
    cover_note = models.TextField(blank=True, default='')
    applied_date = models.CharField(max_length=40)
    bucket = models.CharField(max_length=20, default='upcoming', db_index=True)
    status = models.CharField(max_length=40, default='Submitted', db_index=True)


class PaymentRecord(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    invoice_no = models.CharField(max_length=80, unique=True)
    vendor_external_id = models.CharField(max_length=64, db_index=True)
    vendor_name = models.CharField(max_length=200)
    plan_name = models.CharField(max_length=100)
    billing_cycle = models.CharField(max_length=30, default='Monthly')
    amount = models.FloatField(default=0)
    date = models.CharField(max_length=40)
    method = models.CharField(max_length=30, default='UPI')
    status = models.CharField(max_length=30, default='Paid', db_index=True)


class Bookmark(BaseModel):
    user_external_id = models.CharField(max_length=64, db_index=True)
    listing_external_id = models.CharField(max_length=64, db_index=True)

    class Meta:
        unique_together = ('user_external_id', 'listing_external_id')


class RecentlyViewed(BaseModel):
    user_external_id = models.CharField(max_length=64, db_index=True)
    listing_external_id = models.CharField(max_length=64, db_index=True)
    viewed_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['-viewed_at']
        unique_together = ('user_external_id', 'listing_external_id')


class SavedSearchAlert(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    user_external_id = models.CharField(max_length=64, db_index=True, default='usr-1')
    name = models.CharField(max_length=200)
    query = models.CharField(max_length=200, blank=True, default='')
    city = models.CharField(max_length=120, default='Ahmedabad')
    category = models.CharField(max_length=120, default='All')
    frequency = models.CharField(max_length=30, default='Daily')
    active = models.BooleanField(default=True)
    created_date = models.CharField(max_length=40)


class NotificationItem(BaseModel):
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    title = models.CharField(max_length=200)
    message = models.TextField()
    time_label = models.CharField(max_length=60, default='Just now')
    read = models.BooleanField(default=False, db_index=True)
    type = models.CharField(max_length=30, default='system')
    audience = models.CharField(max_length=30, default='all', db_index=True)
    user_external_id = models.CharField(max_length=64, blank=True, default='')
    target_type = models.CharField(max_length=30, blank=True, default='', db_index=True)
    target_id = models.CharField(max_length=64, blank=True, default='', db_index=True)


class AnalyticsPoint(BaseModel):
    series_type = models.CharField(max_length=30, db_index=True)  # 'admin' or 'vendor'
    label = models.CharField(max_length=40)  # e.g., 'Nov', 'Dec', 'Jan'
    listings = models.IntegerField(default=0)
    users = models.IntegerField(default=0)
    revenue = models.IntegerField(default=0)
    views = models.IntegerField(default=0)
    leads = models.IntegerField(default=0)
    order = models.IntegerField(default=1)

    class Meta:
        ordering = ['order', 'created_at']


class BrochureDocument(BaseModel):
    """Separate brochure document keyed by vendor_external_id so edits never mutate Listing."""
    external_id = models.CharField(max_length=64, unique=True, db_index=True)
    vendor_external_id = models.CharField(max_length=64, unique=True, db_index=True)
    listing_external_id = models.CharField(max_length=64, blank=True, default='', db_index=True)
    slug = models.SlugField(max_length=160, unique=True, db_index=True)
    template_id = models.CharField(max_length=40, default='royal-heritage')
    theme = models.JSONField(default=dict)
    sections_order = models.JSONField(default=list)
    overrides = models.JSONField(default=dict)
    status = models.CharField(max_length=20, default='draft')  # 'draft' | 'published'
    generation_history = models.JSONField(default=list)
    pdf_generation_count = models.IntegerField(default=0)
    last_generated_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ['-updated_at']

    def __str__(self):
        return f"Brochure({self.vendor_external_id} · {self.template_id})"

