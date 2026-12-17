from rest_framework import serializers
from apps.directory.models import (
    AnalyticsPoint,
    Bookmark,
    BrochureDocument,
    Category,
    CityInfo,
    EventItem,
    InquiryItem,
    JobApplicationItem,
    JobItem,
    Listing,
    NotificationItem,
    OfferItem,
    PaymentRecord,
    ProductItem,
    RecentlyViewed,
    ReviewItem,
    SavedSearchAlert,
    ServiceItem,
    SubscriptionPlan,
    VendorAccount,
)


class CategorySerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    iconName = serializers.CharField(source='icon_name')
    bgTint = serializers.CharField(source='bg_tint')
    listingCount = serializers.IntegerField(source='listing_count', required=False)

    class Meta:
        model = Category
        fields = [
            'id', 'uuid', 'slug', 'name', 'iconName', 'color', 'bgTint',
            'description', 'listingCount', 'active', 'order', 'image',
        ]


class CityInfoSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    listingCount = serializers.IntegerField(source='listing_count', required=False)

    class Meta:
        model = CityInfo
        fields = ['id', 'uuid', 'slug', 'name', 'state', 'popular', 'tagline', 'listingCount', 'image']


class SubscriptionPlanSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    targetAudience = serializers.CharField(source='target_audience')
    isPopular = serializers.BooleanField(source='is_popular', required=False)
    trialDays = serializers.IntegerField(source='trial_days', required=False)

    class Meta:
        model = SubscriptionPlan
        fields = [
            'id', 'uuid', 'name', 'slug', 'targetAudience', 'description',
            'pricing', 'limits', 'features', 'status', 'isPopular', 'trialDays',
        ]


class VendorAccountSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    userId = serializers.CharField(source='user_external_id', required=False)
    businessName = serializers.CharField(source='business_name')
    ownerName = serializers.CharField(source='owner_name')
    planId = serializers.CharField(source='plan_external_id', allow_null=True, required=False)
    planName = serializers.CharField(source='plan_name', required=False)
    planValidUntil = serializers.CharField(source='plan_valid_until', allow_null=True, required=False)
    daysLeft = serializers.IntegerField(source='days_left', required=False)
    isVerified = serializers.BooleanField(source='is_verified', required=False)

    class Meta:
        model = VendorAccount
        fields = [
            'id', 'uuid', 'userId', 'businessName', 'ownerName', 'email',
            'phone', 'city', 'category', 'planId', 'planName', 'planValidUntil',
            'daysLeft', 'status', 'isVerified',
        ]


class ListingSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    vendorId = serializers.CharField(source='vendor_external_id', required=False)
    categoryId = serializers.CharField(source='category_external_id')
    logoText = serializers.CharField(source='logo_text', required=False)
    logoColor = serializers.CharField(source='logo_color', required=False)
    logoUrl = serializers.CharField(source='logo_url', required=False, allow_blank=True)
    coverImage = serializers.CharField(source='cover_image', required=False, allow_blank=True)
    videoUrl = serializers.CharField(source='video_url', required=False, allow_blank=True)
    brochureTitle = serializers.CharField(source='brochure_title', required=False, allow_blank=True)
    reviewCount = serializers.IntegerField(source='review_count', required=False)
    isOpenNow = serializers.BooleanField(source='is_open_now', required=False)
    isVerified = serializers.BooleanField(source='is_verified', required=False)
    isPremium = serializers.BooleanField(source='is_premium', required=False)
    isFeatured = serializers.BooleanField(source='is_featured', required=False)
    distanceKm = serializers.FloatField(source='distance_km', required=False)
    workingHours = serializers.JSONField(source='working_hours', required=False)
    establishedYear = serializers.IntegerField(source='established_year', required=False)
    priceTier = serializers.CharField(source='price_tier', required=False)
    viewsCount = serializers.IntegerField(source='views_count', required=False)

    class Meta:
        model = Listing
        fields = [
            'id', 'uuid', 'slug', 'vendorId', 'name', 'tagline', 'categoryId',
            'city', 'area', 'address', 'phone', 'whatsapp', 'email', 'website',
            'about', 'logoText', 'logoColor', 'logoUrl', 'coverImage', 'gallery', 'videoUrl',
            'brochureTitle', 'rating', 'reviewCount', 'isOpenNow', 'isVerified',
            'isPremium', 'isFeatured', 'status', 'distanceKm', 'amenities',
            'workingHours', 'socials', 'coords', 'establishedYear', 'priceTier',
            'viewsCount',
        ]


class ServiceItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    listingId = serializers.CharField(source='listing_external_id')
    vendorId = serializers.CharField(source='vendor_external_id')
    approvalStatus = serializers.CharField(source='approval_status', required=False)
    rejectionReason = serializers.CharField(source='rejection_reason', required=False, allow_blank=True)
    previousData = serializers.JSONField(source='previous_data', required=False, read_only=True)
    clicksCount = serializers.IntegerField(source='clicks_count', required=False, read_only=True)
    viewsCount = serializers.IntegerField(source='views_count', required=False, read_only=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = ServiceItem
        fields = ['id', 'uuid', 'listingId', 'vendorId', 'title', 'category', 'description', 'price', 'duration', 'image', 'images', 'active', 'status', 'approvalStatus', 'rejectionReason', 'previousData', 'clicksCount', 'viewsCount', 'createdAt']


class ProductItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    listingId = serializers.CharField(source='listing_external_id')
    vendorId = serializers.CharField(source='vendor_external_id')
    originalPrice = serializers.FloatField(source='original_price')
    discountPercent = serializers.IntegerField(source='discount_percent', required=False)
    inStock = serializers.BooleanField(source='in_stock', required=False)
    approvalStatus = serializers.CharField(source='approval_status', required=False)
    rejectionReason = serializers.CharField(source='rejection_reason', required=False, allow_blank=True)
    previousData = serializers.JSONField(source='previous_data', required=False, read_only=True)
    clicksCount = serializers.IntegerField(source='clicks_count', required=False, read_only=True)
    viewsCount = serializers.IntegerField(source='views_count', required=False, read_only=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = ProductItem
        fields = ['id', 'uuid', 'listingId', 'vendorId', 'title', 'category', 'description', 'price', 'originalPrice', 'discountPercent', 'inStock', 'images', 'rating', 'city', 'status', 'approvalStatus', 'rejectionReason', 'previousData', 'clicksCount', 'viewsCount', 'createdAt']


class JobItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    listingId = serializers.CharField(source='listing_external_id')
    vendorId = serializers.CharField(source='vendor_external_id')
    companyName = serializers.CharField(source='company_name')
    salaryMin = serializers.IntegerField(source='salary_min')
    salaryMax = serializers.IntegerField(source='salary_max')
    postedDate = serializers.CharField(source='posted_date', required=False)
    scheduledStart = serializers.CharField(source='scheduled_start', required=False, allow_blank=True)
    scheduledEnd = serializers.CharField(source='scheduled_end', required=False, allow_blank=True)
    approvalStatus = serializers.CharField(source='approval_status', required=False)
    rejectionReason = serializers.CharField(source='rejection_reason', required=False, allow_blank=True)
    previousData = serializers.JSONField(source='previous_data', required=False, read_only=True)
    clicksCount = serializers.IntegerField(source='clicks_count', required=False, read_only=True)
    viewsCount = serializers.IntegerField(source='views_count', required=False, read_only=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)
    applicantsCount = serializers.IntegerField(source='applicants_count', required=False)

    class Meta:
        model = JobItem
        fields = ['id', 'uuid', 'listingId', 'vendorId', 'companyName', 'title', 'type', 'location', 'salaryMin', 'salaryMax', 'experience', 'postedDate', 'description', 'skills', 'status', 'scheduledStart', 'scheduledEnd', 'approvalStatus', 'rejectionReason', 'previousData', 'clicksCount', 'viewsCount', 'createdAt', 'applicantsCount']


class EventItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    listingId = serializers.CharField(source='listing_external_id')
    vendorId = serializers.CharField(source='vendor_external_id')
    organizerName = serializers.CharField(source='organizer_name')
    interestedCount = serializers.IntegerField(source='interested_count', required=False)
    scheduledStart = serializers.CharField(source='scheduled_start', required=False, allow_blank=True)
    scheduledEnd = serializers.CharField(source='scheduled_end', required=False, allow_blank=True)
    approvalStatus = serializers.CharField(source='approval_status', required=False)
    rejectionReason = serializers.CharField(source='rejection_reason', required=False, allow_blank=True)
    previousData = serializers.JSONField(source='previous_data', required=False, read_only=True)
    clicksCount = serializers.IntegerField(source='clicks_count', required=False, read_only=True)
    viewsCount = serializers.IntegerField(source='views_count', required=False, read_only=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = EventItem
        fields = ['id', 'uuid', 'listingId', 'vendorId', 'organizerName', 'title', 'category', 'date', 'time', 'venue', 'city', 'price', 'description', 'image', 'images', 'interestedCount', 'status', 'scheduledStart', 'scheduledEnd', 'approvalStatus', 'rejectionReason', 'previousData', 'clicksCount', 'viewsCount', 'createdAt']


class OfferItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    listingId = serializers.CharField(source='listing_external_id')
    vendorId = serializers.CharField(source='vendor_external_id')
    vendorName = serializers.CharField(source='vendor_name')
    discountText = serializers.CharField(source='discount_text')
    validUntil = serializers.CharField(source='valid_until')
    spotlightType = serializers.CharField(source='spotlight_type')
    approvalStatus = serializers.CharField(source='approval_status', required=False)
    rejectionReason = serializers.CharField(source='rejection_reason', required=False, allow_blank=True)
    previousData = serializers.JSONField(source='previous_data', required=False, read_only=True)
    clicksCount = serializers.IntegerField(source='clicks_count', required=False, read_only=True)
    viewsCount = serializers.IntegerField(source='views_count', required=False, read_only=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = OfferItem
        fields = ['id', 'uuid', 'listingId', 'vendorId', 'vendorName', 'title', 'subtitle', 'badge', 'discountText', 'code', 'validUntil', 'city', 'category', 'image', 'images', 'spotlightType', 'active', 'status', 'approvalStatus', 'rejectionReason', 'previousData', 'clicksCount', 'viewsCount', 'createdAt']


class ReviewItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    listingId = serializers.CharField(source='listing_external_id')
    vendorId = serializers.CharField(source='vendor_external_id')
    userId = serializers.CharField(source='user_external_id')
    userName = serializers.CharField(source='user_name')
    userAvatar = serializers.CharField(source='user_avatar')
    helpfulCount = serializers.IntegerField(source='helpful_count', required=False)
    vendorReply = serializers.JSONField(source='vendor_reply', allow_null=True, required=False)

    class Meta:
        model = ReviewItem
        fields = ['id', 'uuid', 'listingId', 'vendorId', 'userId', 'userName', 'userAvatar', 'rating', 'title', 'text', 'date', 'helpfulCount', 'photos', 'vendorReply', 'status']


class InquiryItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    listingId = serializers.CharField(source='listing_external_id')
    listingName = serializers.CharField(source='listing_name')
    vendorId = serializers.CharField(source='vendor_external_id')
    vendorName = serializers.CharField(source='vendor_name')
    vendorHasPlan = serializers.BooleanField(source='vendor_has_plan', required=False)
    userId = serializers.CharField(source='user_external_id')
    customerName = serializers.CharField(source='customer_name')
    customerPhone = serializers.CharField(source='customer_phone')
    customerEmail = serializers.CharField(source='customer_email', required=False, allow_blank=True)
    vendorReply = serializers.CharField(source='vendor_reply', required=False, allow_blank=True)
    createdAt = serializers.DateTimeField(source='created_at', read_only=True)

    class Meta:
        model = InquiryItem
        fields = ['id', 'uuid', 'listingId', 'listingName', 'vendorId', 'vendorName', 'vendorHasPlan', 'userId', 'customerName', 'customerPhone', 'customerEmail', 'subject', 'type', 'message', 'date', 'bucket', 'status', 'vendorReply', 'createdAt']


class JobApplicationItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    jobId = serializers.CharField(source='job_external_id')
    jobTitle = serializers.CharField(source='job_title')
    listingId = serializers.CharField(source='listing_external_id')
    vendorId = serializers.CharField(source='vendor_external_id')
    vendorName = serializers.CharField(source='vendor_name')
    vendorHasPlan = serializers.BooleanField(source='vendor_has_plan', required=False)
    userId = serializers.CharField(source='user_external_id')
    applicantName = serializers.CharField(source='applicant_name')
    applicantEmail = serializers.CharField(source='applicant_email')
    applicantPhone = serializers.CharField(source='applicant_phone')
    resumeName = serializers.CharField(source='resume_name')
    coverNote = serializers.CharField(source='cover_note', required=False, allow_blank=True)
    appliedDate = serializers.CharField(source='applied_date')

    class Meta:
        model = JobApplicationItem
        fields = ['id', 'uuid', 'jobId', 'jobTitle', 'listingId', 'vendorId', 'vendorName', 'vendorHasPlan', 'userId', 'applicantName', 'applicantEmail', 'applicantPhone', 'resumeName', 'coverNote', 'appliedDate', 'bucket', 'status']


class PaymentRecordSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    invoiceNo = serializers.CharField(source='invoice_no')
    vendorId = serializers.CharField(source='vendor_external_id')
    vendorName = serializers.CharField(source='vendor_name')
    planName = serializers.CharField(source='plan_name')
    billingCycle = serializers.CharField(source='billing_cycle')

    class Meta:
        model = PaymentRecord
        fields = ['id', 'uuid', 'invoiceNo', 'vendorId', 'vendorName', 'planName', 'billingCycle', 'amount', 'date', 'method', 'status']


class SavedSearchAlertSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    createdDate = serializers.CharField(source='created_date', required=False)

    class Meta:
        model = SavedSearchAlert
        fields = ['id', 'uuid', 'name', 'query', 'city', 'category', 'frequency', 'active', 'createdDate']


class NotificationItemSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    time = serializers.CharField(source='time_label')
    userId = serializers.CharField(source='user_external_id', required=False, allow_blank=True)
    targetType = serializers.CharField(source='target_type', required=False, allow_blank=True)
    targetId = serializers.CharField(source='target_id', required=False, allow_blank=True)

    class Meta:
        model = NotificationItem
        fields = ['id', 'uuid', 'title', 'message', 'time', 'read', 'type', 'audience', 'userId', 'targetType', 'targetId']


class AnalyticsPointSerializer(serializers.ModelSerializer):
    month = serializers.CharField(source='label')

    class Meta:
        model = AnalyticsPoint
        fields = ['month', 'listings', 'users', 'revenue', 'views', 'leads']


class BrochureDocumentSerializer(serializers.ModelSerializer):
    id = serializers.CharField(source='external_id', required=False)
    uuid = serializers.UUIDField(source='pk', read_only=True)
    vendorId = serializers.CharField(source='vendor_external_id', required=False)
    listingId = serializers.CharField(source='listing_external_id', required=False, allow_blank=True)
    templateId = serializers.CharField(source='template_id', required=False)
    sectionsOrder = serializers.JSONField(source='sections_order', required=False)
    generationHistory = serializers.JSONField(source='generation_history', required=False)
    pdfGenerationCount = serializers.IntegerField(source='pdf_generation_count', read_only=True)
    lastGeneratedAt = serializers.DateTimeField(source='last_generated_at', read_only=True, allow_null=True)
    updatedAt = serializers.DateTimeField(source='updated_at', read_only=True)

    class Meta:
        model = BrochureDocument
        fields = [
            'id', 'uuid', 'vendorId', 'listingId', 'slug', 'templateId',
            'theme', 'sectionsOrder', 'overrides', 'status',
            'generationHistory', 'pdfGenerationCount', 'lastGeneratedAt', 'updatedAt',
        ]

