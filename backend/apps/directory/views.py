import csv
import datetime
import time
import uuid
from django.db import transaction
from django.db.models import Q
from django.http import HttpResponse
from django.utils.text import slugify
from rest_framework import status, viewsets
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import User
from apps.accounts.serializers import UserSerializer
from apps.cms.models import CmsPage, ContactSubmission, FaqItem, HeroSlide, MarqueeEntry, SiteSettings, TestimonialItem
from apps.cms.serializers import (
    CmsPageSerializer,
    ContactSubmissionSerializer,
    FaqItemSerializer,
    HeroSlideSerializer,
    MarqueeEntrySerializer,
    SiteSettingsSerializer,
    TestimonialItemSerializer,
)
from apps.core.models import AuditLog
from apps.core.serializers import AuditLogSerializer
from apps.core.views import log_audit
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
from apps.directory.serializers import (
    AnalyticsPointSerializer,
    BrochureDocumentSerializer,
    CategorySerializer,
    CityInfoSerializer,
    EventItemSerializer,
    InquiryItemSerializer,
    JobApplicationItemSerializer,
    JobItemSerializer,
    ListingSerializer,
    NotificationItemSerializer,
    OfferItemSerializer,
    PaymentRecordSerializer,
    ProductItemSerializer,
    ReviewItemSerializer,
    SavedSearchAlertSerializer,
    ServiceItemSerializer,
    SubscriptionPlanSerializer,
    VendorAccountSerializer,
)


def _gen_ext_id(prefix: str) -> str:
    return f"{prefix}-{int(time.time() * 1000)}-{uuid.uuid4().hex[:4]}"


class BizpotBaseViewSet(viewsets.ModelViewSet):
    """Reusable base ViewSet supporting lookup by external_id or UUID, soft delete, restore, duplicate, bulk ops, and CSV export."""
    permission_classes = [AllowAny]
    ext_prefix = 'item'

    def get_object(self):
        lookup = self.kwargs.get(self.lookup_url_kwarg or self.lookup_field)
        qs = self.filter_queryset(self.get_queryset())
        obj = None
        if hasattr(qs.model, 'external_id'):
            obj = qs.filter(external_id=lookup).first()
        if not obj:
            try:
                uuid.UUID(str(lookup))
                obj = qs.filter(pk=lookup).first()
            except ValueError:
                pass
        if not obj and hasattr(qs.model, 'slug'):
            obj = qs.filter(slug=lookup).first()
        if not obj:
            from rest_framework.exceptions import NotFound
            raise NotFound('Item not found.')
        self.check_object_permissions(self.request, obj)
        return obj

    def perform_create(self, serializer):
        kwargs = {}
        model = serializer.Meta.model
        if hasattr(model, 'external_id') and not serializer.validated_data.get('external_id'):
            kwargs['external_id'] = _gen_ext_id(self.ext_prefix)
        if hasattr(model, 'slug'):
            raw_slug = serializer.validated_data.get('slug')
            if not raw_slug:
                base = serializer.validated_data.get('name') or serializer.validated_data.get('title') or self.ext_prefix
                kwargs['slug'] = f"{slugify(base)[:100]}-{uuid.uuid4().hex[:4]}"
            elif model.all_objects.filter(slug=raw_slug).exists():
                kwargs['slug'] = f"{slugify(raw_slug)[:100]}-{uuid.uuid4().hex[:4]}"
        serializer.save(**kwargs)

    def perform_destroy(self, instance):
        if hasattr(instance, 'soft_delete'):
            instance.soft_delete()
        else:
            instance.delete()

    @action(detail=True, methods=['post'])
    def restore(self, request, pk=None):
        model = self.get_queryset().model
        if _is_uuid(pk):
            obj = model.all_objects.filter(Q(external_id=pk) | Q(pk=pk)).first()
        else:
            obj = model.all_objects.filter(external_id=pk).first()
        if not obj:
            return Response({'success': False, 'message': 'Not found'}, status=404)
        obj.restore()
        return Response({'success': True, 'data': self.get_serializer(obj).data})

    @action(detail=True, methods=['post'])
    def duplicate(self, request, pk=None):
        obj = self.get_object()
        obj.pk = None
        if hasattr(obj, 'external_id'):
            obj.external_id = _gen_ext_id(self.ext_prefix)
        if hasattr(obj, 'slug'):
            obj.slug = f"{obj.slug[:100]}-copy-{uuid.uuid4().hex[:4]}"
        if hasattr(obj, 'name'):
            obj.name = f"{obj.name} (Copy)"
        elif hasattr(obj, 'title'):
            obj.title = f"{obj.title} (Copy)"
        obj.save()
        return Response({'success': True, 'data': self.get_serializer(obj).data}, status=201)

    @action(detail=False, methods=['post'])
    def bulk_delete(self, request):
        ids = request.data.get('ids', [])
        qs = self.get_queryset()
        if hasattr(qs.model, 'external_id'):
            qs.filter(Q(external_id__in=ids) | Q(pk__in=[i for i in ids if _is_uuid(i)])).delete()
        else:
            qs.filter(pk__in=ids).delete()
        return Response({'success': True, 'deleted_count': len(ids)})

    @action(detail=False, methods=['post'])
    def bulk_update(self, request):
        ids = request.data.get('ids', [])
        patch = request.data.get('data', {})
        qs = self.get_queryset()
        if hasattr(qs.model, 'external_id'):
            target = qs.filter(Q(external_id__in=ids) | Q(pk__in=[i for i in ids if _is_uuid(i)]))
        else:
            target = qs.filter(pk__in=ids)
        updated = target.update(**patch)
        return Response({'success': True, 'updated_count': updated})

    @action(detail=False, methods=['get'])
    def export_csv(self, request):
        qs = self.filter_queryset(self.get_queryset())
        ser = self.get_serializer(qs, many=True)
        rows = ser.data
        response = HttpResponse(content_type='text/csv')
        response['Content-Disposition'] = f'attachment; filename="{self.ext_prefix}_export.csv"'
        if rows:
            writer = csv.DictWriter(response, fieldnames=list(rows[0].keys()))
            writer.writeheader()
            writer.writerows(rows)
        return response


def _is_uuid(val):
    try:
        uuid.UUID(str(val))
        return True
    except Exception:
        return False


class CategoryViewSet(BizpotBaseViewSet):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    ext_prefix = 'cat'
    filterset_fields = ['active']
    search_fields = ['name', 'slug', 'description']


class CityInfoViewSet(BizpotBaseViewSet):
    queryset = CityInfo.objects.all()
    serializer_class = CityInfoSerializer
    ext_prefix = 'city'
    filterset_fields = ['popular', 'state']
    search_fields = ['name', 'state', 'tagline']


class SubscriptionPlanViewSet(BizpotBaseViewSet):
    queryset = SubscriptionPlan.objects.all()
    serializer_class = SubscriptionPlanSerializer
    ext_prefix = 'plan'
    filterset_fields = ['status', 'target_audience', 'is_popular']
    search_fields = ['name', 'description']


class VendorAccountViewSet(BizpotBaseViewSet):
    queryset = VendorAccount.objects.all()
    serializer_class = VendorAccountSerializer
    ext_prefix = 'vendor'
    filterset_fields = ['status', 'city', 'is_verified']
    search_fields = ['business_name', 'owner_name', 'email', 'city']


class ListingViewSet(BizpotBaseViewSet):
    queryset = Listing.objects.all()
    serializer_class = ListingSerializer
    ext_prefix = 'lst'
    filterset_fields = ['city', 'category_external_id', 'status', 'is_verified', 'is_premium', 'is_featured', 'vendor_external_id']
    search_fields = ['name', 'tagline', 'city', 'area', 'about']
    ordering_fields = ['rating', 'review_count', 'distance_km', 'views_count', 'created_at']

    @transaction.atomic
    @action(detail=True, methods=['post'])
    def toggle_verify(self, request, pk=None):
        listing = self.get_object()
        listing.is_verified = not listing.is_verified
        if listing.is_verified and listing.status == 'pending':
            listing.status = 'approved'
        listing.save(update_fields=['is_verified', 'status'])

        vendor = VendorAccount.objects.filter(external_id=listing.vendor_external_id).first()
        if vendor:
            vendor.is_verified = listing.is_verified
            if vendor.status != 'Suspended':
                vendor.status = 'Active' if listing.is_verified else 'Pending'
            vendor.save(update_fields=['is_verified', 'status'])
            if vendor.user:
                vendor.user.status = vendor.status
                vendor.user.save(update_fields=['status'])

        NotificationItem.objects.filter(audience='admin', target_type='listing', target_id=listing.external_id).delete()
        NotificationItem.objects.create(
            external_id=_gen_ext_id('not'),
            title=f"Listing {'Verified' if listing.is_verified else 'Unverified'}: {listing.name}",
            message=(
                f"Super Admin verified {listing.name}. Your Vendor Dashboard is now unlocked!"
                if listing.is_verified
                else f"Super Admin paused verification for {listing.name}."
            ),
            time_label='Just now',
            read=False,
            type='system',
            audience='vendor',
            user_external_id=listing.vendor_external_id,
        )
        log_audit(
            'Super Admin',
            'Super Admin',
            f"{'Verified' if listing.is_verified else 'Unverified'} listing {listing.name}",
            listing.external_id,
            'info' if listing.is_verified else 'warning',
        )
        return Response({
            'success': True,
            'data': ListingSerializer(listing).data,
            'vendorStatus': vendor.status if vendor else None,
            'vendorIsVerified': vendor.is_verified if vendor else listing.is_verified,
        })

    @transaction.atomic
    @action(detail=True, methods=['post'])
    def toggle_suspend(self, request, pk=None):
        listing = self.get_object()
        is_currently_suspended = listing.status == 'rejected'
        if is_currently_suspended:
            listing.status = 'approved' if listing.is_verified else 'pending'
        else:
            listing.status = 'rejected'
        listing.save(update_fields=['status'])

        vendor = VendorAccount.objects.filter(external_id=listing.vendor_external_id).first()
        if vendor:
            vendor.status = 'Suspended' if listing.status == 'rejected' else ('Active' if vendor.is_verified else 'Pending')
            vendor.save(update_fields=['status'])
            if vendor.user:
                vendor.user.status = vendor.status
                vendor.user.save(update_fields=['status'])

        if listing.status in ('approved', 'rejected'):
            NotificationItem.objects.filter(audience='admin', target_type='listing', target_id=listing.external_id).delete()
        log_audit(
            'Super Admin',
            'Super Admin',
            f"{'Reactivated' if is_currently_suspended else 'Suspended'} listing {listing.name}",
            listing.external_id,
            'warning' if not is_currently_suspended else 'info',
        )
        return Response({
            'success': True,
            'data': ListingSerializer(listing).data,
            'vendorStatus': vendor.status if vendor else None,
        })


FREE_PLAN_LIMITS = {'products': 3, 'services': 3, 'events': 2, 'jobs': 2, 'galleryImages': 4}


def _enforce_vendor_plan_limit(request, vendor_id: str, model_cls, limit_key: str, label: str):
    if getattr(request.user, 'is_authenticated', False) and getattr(request.user, 'role', '') == 'admin':
        return
    if not vendor_id:
        return
    vendor = VendorAccount.objects.filter(external_id=vendor_id).select_related('plan').first()
    limits = (vendor.plan.limits if vendor and vendor.plan and isinstance(vendor.plan.limits, dict) else FREE_PLAN_LIMITS)
    max_allowed = int(limits.get(limit_key, FREE_PLAN_LIMITS.get(limit_key, 2)))
    current_count = model_cls.objects.filter(vendor_external_id=vendor_id).count()
    if current_count >= max_allowed:
        from rest_framework.exceptions import ValidationError
        raise ValidationError({
            'detail': f'Plan limit reached: your current plan allows up to {max_allowed} {label}. Upgrade your subscription plan to add more.'
        })


def _sync_admin_approval_notification(kind: str, obj, is_edit: bool = False):
    ext_id = getattr(obj, 'external_id', '')
    if not ext_id:
        return
    NotificationItem.objects.filter(audience='admin', target_type=kind, target_id=ext_id).delete()
    if getattr(obj, 'approval_status', '') == 'pending':
        label = kind.title()
        action_word = 'Edited' if is_edit else 'New'
        title_val = getattr(obj, 'title', '') or getattr(obj, 'name', '') or ext_id
        NotificationItem.objects.create(
            external_id=_gen_ext_id('not'),
            title=f'{action_word} {label} Pending Approval',
            message=f'"{title_val}" requires Super Admin review before going live.',
            time_label='Just now',
            read=False,
            type='approval',
            audience='admin',
            target_type=kind,
            target_id=ext_id,
        )


class ApprovalTrackedMixin:
    approval_kind = ''
    snapshot_fields = ()

    def perform_create(self, serializer):
        super().perform_create(serializer)
        obj = serializer.instance
        _sync_admin_approval_notification(self.approval_kind, obj, is_edit=False)

    def perform_update(self, serializer):
        old_obj = self.get_object()
        old_approval = getattr(old_obj, 'approval_status', 'approved')
        new_approval = serializer.validated_data.get('approval_status', old_approval)

        if new_approval == 'pending':
            if not getattr(old_obj, 'previous_data', None):
                old_data = self.get_serializer(old_obj).data
                snapshot = {k: old_data.get(k) for k in self.snapshot_fields if k in old_data}
                obj = serializer.save(previous_data=snapshot)
            else:
                obj = serializer.save()
            _sync_admin_approval_notification(self.approval_kind, obj, is_edit=bool(obj.previous_data))
        elif new_approval == 'approved':
            obj = serializer.save(previous_data={})
            _sync_admin_approval_notification(self.approval_kind, obj, is_edit=False)
        else:
            obj = serializer.save()
            _sync_admin_approval_notification(self.approval_kind, obj, is_edit=False)

    @action(detail=True, methods=['post'])
    def track_click(self, request, pk=None):
        from django.db.models import F
        obj = self.get_object()
        type(obj).objects.filter(pk=obj.pk).update(
            clicks_count=F('clicks_count') + 1,
            views_count=F('views_count') + 1,
        )
        obj.refresh_from_db(fields=['clicks_count', 'views_count'])
        return Response({
            'success': True,
            'clicksCount': obj.clicks_count,
            'viewsCount': obj.views_count,
        })


class ServiceItemViewSet(ApprovalTrackedMixin, BizpotBaseViewSet):
    queryset = ServiceItem.objects.all()
    serializer_class = ServiceItemSerializer
    ext_prefix = 'srv'
    approval_kind = 'service'
    snapshot_fields = ('title', 'category', 'description', 'price', 'duration', 'image', 'images', 'status')
    filterset_fields = ['vendor_external_id', 'listing_external_id', 'category', 'active']
    search_fields = ['title', 'category', 'description']

    def perform_create(self, serializer):
        vendor_id = serializer.validated_data.get('vendor_external_id') or self.request.data.get('vendorId', '')
        _enforce_vendor_plan_limit(self.request, vendor_id, ServiceItem, 'services', 'services')
        super().perform_create(serializer)


class ProductItemViewSet(ApprovalTrackedMixin, BizpotBaseViewSet):
    queryset = ProductItem.objects.all()
    serializer_class = ProductItemSerializer
    ext_prefix = 'prd'
    approval_kind = 'product'
    snapshot_fields = ('title', 'category', 'description', 'price', 'originalPrice', 'images', 'city', 'status', 'inStock')
    filterset_fields = ['vendor_external_id', 'listing_external_id', 'category', 'in_stock', 'city']
    search_fields = ['title', 'category', 'description']

    def perform_create(self, serializer):
        vendor_id = serializer.validated_data.get('vendor_external_id') or self.request.data.get('vendorId', '')
        _enforce_vendor_plan_limit(self.request, vendor_id, ProductItem, 'products', 'products')
        super().perform_create(serializer)


class JobItemViewSet(ApprovalTrackedMixin, BizpotBaseViewSet):
    queryset = JobItem.objects.all()
    serializer_class = JobItemSerializer
    ext_prefix = 'job'
    approval_kind = 'job'
    snapshot_fields = ('title', 'type', 'location', 'salaryMin', 'salaryMax', 'experience', 'description', 'skills', 'status', 'scheduledStart', 'scheduledEnd')
    filterset_fields = ['vendor_external_id', 'listing_external_id', 'type', 'status', 'location']
    search_fields = ['title', 'company_name', 'location', 'description']

    def perform_create(self, serializer):
        vendor_id = serializer.validated_data.get('vendor_external_id') or self.request.data.get('vendorId', '')
        _enforce_vendor_plan_limit(self.request, vendor_id, JobItem, 'jobs', 'job postings')
        super().perform_create(serializer)


class EventItemViewSet(ApprovalTrackedMixin, BizpotBaseViewSet):
    queryset = EventItem.objects.all()
    serializer_class = EventItemSerializer
    ext_prefix = 'evt'
    approval_kind = 'event'
    snapshot_fields = ('title', 'category', 'date', 'time', 'venue', 'city', 'price', 'description', 'image', 'images', 'status', 'scheduledStart', 'scheduledEnd')
    filterset_fields = ['vendor_external_id', 'listing_external_id', 'category', 'city', 'status']
    search_fields = ['title', 'organizer_name', 'venue', 'city']

    def perform_create(self, serializer):
        vendor_id = serializer.validated_data.get('vendor_external_id') or self.request.data.get('vendorId', '')
        _enforce_vendor_plan_limit(self.request, vendor_id, EventItem, 'events', 'events')
        super().perform_create(serializer)

    @action(detail=True, methods=['post'])
    def toggle_interested(self, request, pk=None):
        evt = self.get_object()
        inc = request.data.get('interested', True)
        evt.interested_count = max(0, evt.interested_count + (1 if inc else -1))
        evt.save(update_fields=['interested_count'])
        return Response({'success': True, 'interestedCount': evt.interested_count})


class OfferItemViewSet(ApprovalTrackedMixin, BizpotBaseViewSet):
    queryset = OfferItem.objects.all()
    serializer_class = OfferItemSerializer
    ext_prefix = 'off'
    approval_kind = 'offer'
    snapshot_fields = ('title', 'subtitle', 'badge', 'discountText', 'code', 'validUntil', 'city', 'category', 'image', 'images', 'spotlightType', 'status')
    filterset_fields = ['vendor_external_id', 'listing_external_id', 'city', 'category', 'spotlight_type', 'active']
    search_fields = ['title', 'subtitle', 'vendor_name', 'code']


class ReviewItemViewSet(BizpotBaseViewSet):
    queryset = ReviewItem.objects.all()
    serializer_class = ReviewItemSerializer
    ext_prefix = 'rev'
    filterset_fields = ['listing_external_id', 'vendor_external_id', 'user_external_id', 'status', 'rating']
    search_fields = ['title', 'text', 'user_name']

    @transaction.atomic
    @action(detail=False, methods=['post'])
    def submit(self, request):
        listing_id = request.data.get('listingId')
        listing = Listing.objects.filter(external_id=listing_id).first()
        if not listing:
            return Response({'success': False, 'message': 'Listing not found'}, status=404)

        rating = int(request.data.get('rating', 5))
        title = request.data.get('title', '')
        text = request.data.get('text', '')
        photos = request.data.get('photos', [])
        user_id = request.data.get('userId', 'usr-1')
        user_name = request.data.get('userName', 'Aarav Kulkarni')
        user_avatar = request.data.get('userAvatar', 'AK')

        rev = ReviewItem.objects.create(
            external_id=_gen_ext_id('rev'),
            listing=listing,
            listing_external_id=listing.external_id,
            vendor_external_id=listing.vendor_external_id,
            user_external_id=user_id,
            user_name=user_name,
            user_avatar=user_avatar,
            rating=rating,
            title=title,
            text=text,
            date=datetime.date.today().isoformat(),
            helpful_count=0,
            photos=photos,
            status='approved',
        )

        # Recalculate listing rating
        approved = ReviewItem.objects.filter(listing_external_id=listing.external_id, status='approved')
        count = approved.count()
        avg = round(sum(r.rating for r in approved) / max(1, count), 1)
        listing.rating = avg
        listing.review_count = count
        listing.save(update_fields=['rating', 'review_count'])

        NotificationItem.objects.create(
            external_id=_gen_ext_id('not'),
            title=f'New {rating}★ review on {listing.name}',
            message=f'{user_name} wrote: "{title}"',
            time_label='Just now',
            read=False,
            type='review',
            audience='vendor',
            user_external_id=listing.vendor_external_id,
        )
        log_audit(user_name, 'User', f'Posted {rating}-star review', listing.name, 'info')

        return Response({'success': True, 'data': ReviewItemSerializer(rev).data, 'listingRating': avg, 'listingReviewCount': count}, status=201)

    @action(detail=True, methods=['post'])
    def helpful(self, request, pk=None):
        rev = self.get_object()
        inc = request.data.get('helpful', True)
        rev.helpful_count = max(0, rev.helpful_count + (1 if inc else -1))
        rev.save(update_fields=['helpful_count'])
        return Response({'success': True, 'helpfulCount': rev.helpful_count})

    @action(detail=True, methods=['post'])
    def reply(self, request, pk=None):
        rev = self.get_object()
        text = request.data.get('text', '').strip()
        rev.vendor_reply = {'text': text, 'date': datetime.date.today().isoformat()}
        rev.save(update_fields=['vendor_reply'])
        log_audit('Vendor', 'Vendor', 'Replied to review', rev.external_id, 'info')
        return Response({'success': True, 'data': ReviewItemSerializer(rev).data})


class InquiryItemViewSet(BizpotBaseViewSet):
    queryset = InquiryItem.objects.all()
    serializer_class = InquiryItemSerializer
    ext_prefix = 'inq'
    filterset_fields = ['listing_external_id', 'vendor_external_id', 'user_external_id', 'status', 'bucket', 'type']
    search_fields = ['subject', 'message', 'customer_name', 'listing_name']

    @transaction.atomic
    @action(detail=False, methods=['post'])
    def submit(self, request):
        listing_id = request.data.get('listingId')
        listing = Listing.objects.filter(external_id=listing_id).first()
        if not listing:
            return Response({'success': False, 'message': 'Listing not found'}, status=404)

        vendor = VendorAccount.objects.filter(external_id=listing.vendor_external_id).first()
        vendor_has_plan = bool(vendor and vendor.plan_external_id)

        inq = InquiryItem.objects.create(
            external_id=_gen_ext_id('inq'),
            listing=listing,
            listing_external_id=listing.external_id,
            listing_name=listing.name,
            vendor_external_id=listing.vendor_external_id,
            vendor_name=vendor.business_name if vendor else listing.name,
            vendor_has_plan=vendor_has_plan,
            user_external_id=request.data.get('userId', 'usr-1'),
            customer_name=request.data.get('customerName', ''),
            customer_phone=request.data.get('customerPhone', ''),
            customer_email=request.data.get('customerEmail', ''),
            subject=request.data.get('subject', ''),
            type=request.data.get('type', 'business'),
            message=request.data.get('message', ''),
            date=datetime.date.today().isoformat(),
            bucket='upcoming',
            status='New',
        )

        NotificationItem.objects.create(
            external_id=_gen_ext_id('not'),
            title=f'New Inquiry: {inq.subject}',
            message=f"{inq.customer_name} sent an inquiry for {listing.name}.",
            time_label='Just now',
            read=False,
            type='inquiry',
            audience='vendor',
            user_external_id=listing.vendor_external_id,
        )
        log_audit(inq.customer_name, 'User', 'Submitted inquiry', listing.name, 'info')
        return Response({'success': True, 'data': InquiryItemSerializer(inq).data}, status=201)


class JobApplicationItemViewSet(BizpotBaseViewSet):
    queryset = JobApplicationItem.objects.all()
    serializer_class = JobApplicationItemSerializer
    ext_prefix = 'app'
    filterset_fields = ['job_external_id', 'vendor_external_id', 'user_external_id', 'status', 'bucket']
    search_fields = ['job_title', 'applicant_name', 'applicant_email', 'vendor_name']

    def perform_update(self, serializer):
        old_status = serializer.instance.status
        obj = serializer.save()
        if obj.status != old_status:
            NotificationItem.objects.create(
                external_id=_gen_ext_id('not'),
                title=f'Application update: {obj.job_title}',
                message=f'{obj.vendor_name} updated your application status to "{obj.status}".',
                time_label='Just now',
                read=False,
                type='job',
                audience='user',
                user_external_id=obj.user_external_id,
            )

    @transaction.atomic
    @action(detail=False, methods=['post'])
    def submit(self, request):
        job_id = request.data.get('jobId')
        job = JobItem.objects.filter(external_id=job_id).first()
        if not job:
            return Response({'success': False, 'message': 'Job not found'}, status=404)

        vendor = VendorAccount.objects.filter(external_id=job.vendor_external_id).first()
        vendor_has_plan = bool(vendor and vendor.plan_external_id)

        app_item = JobApplicationItem.objects.create(
            external_id=_gen_ext_id('app'),
            job=job,
            job_external_id=job.external_id,
            job_title=job.title,
            listing_external_id=job.listing_external_id,
            vendor_external_id=job.vendor_external_id,
            vendor_name=job.company_name,
            vendor_has_plan=vendor_has_plan,
            user_external_id=request.data.get('userId', 'usr-1'),
            applicant_name=request.data.get('applicantName', ''),
            applicant_email=request.data.get('applicantEmail', ''),
            applicant_phone=request.data.get('applicantPhone', ''),
            resume_name=request.data.get('resumeName', 'resume.pdf'),
            cover_note=request.data.get('coverNote', ''),
            applied_date=datetime.date.today().isoformat(),
            bucket='upcoming',
            status='Submitted',
        )
        job.applicants_count += 1
        job.save(update_fields=['applicants_count'])

        NotificationItem.objects.create(
            external_id=_gen_ext_id('not'),
            title=f'Job application: {job.title}',
            message=f"{app_item.applicant_name} applied for {job.title}.",
            time_label='Just now',
            read=False,
            type='job',
            audience='vendor',
            user_external_id=job.vendor_external_id,
        )
        log_audit(app_item.applicant_name, 'User', 'Applied for job', job.title, 'info')
        return Response({'success': True, 'data': JobApplicationItemSerializer(app_item).data}, status=201)


class PaymentRecordViewSet(BizpotBaseViewSet):
    queryset = PaymentRecord.objects.all()
    serializer_class = PaymentRecordSerializer
    ext_prefix = 'pay'
    filterset_fields = ['vendor_external_id', 'status', 'billing_cycle', 'method']
    search_fields = ['invoice_no', 'vendor_name', 'plan_name']

    @transaction.atomic
    @action(detail=False, methods=['post'])
    def purchase_plan(self, request):
        vendor_id = request.data.get('vendorId', 'vendor-1')
        plan_id = request.data.get('planId')
        cycle = request.data.get('billingCycle', 'Monthly')
        amount = float(request.data.get('amount', 0))
        method = request.data.get('method', 'UPI')

        plan = SubscriptionPlan.objects.filter(external_id=plan_id).first()
        vendor = VendorAccount.objects.filter(external_id=vendor_id).first()
        if not plan:
            return Response({'success': False, 'message': 'Plan not found'}, status=404)

        days = 365 if cycle == 'Yearly' else (180 if cycle == 'Half-Yearly' else (90 if cycle == 'Quarterly' else 30))
        valid_until = (datetime.date.today() + datetime.timedelta(days=days)).isoformat()

        if vendor:
            vendor.plan = plan
            vendor.plan_external_id = plan.external_id
            vendor.plan_name = plan.name
            vendor.plan_valid_until = valid_until
            vendor.days_left = days
            vendor.save()

        Listing.objects.filter(vendor_external_id=vendor_id).update(is_premium=True)
        InquiryItem.objects.filter(vendor_external_id=vendor_id).update(vendor_has_plan=True)
        JobApplicationItem.objects.filter(vendor_external_id=vendor_id).update(vendor_has_plan=True)

        payment = PaymentRecord.objects.create(
            external_id=_gen_ext_id('pay'),
            invoice_no=f"INV-2026-{int(time.time()) % 10000:04d}",
            vendor_external_id=vendor_id,
            vendor_name=vendor.business_name if vendor else 'Vendor',
            plan_name=plan.name,
            billing_cycle=cycle,
            amount=amount,
            date=datetime.date.today().isoformat(),
            method=method,
            status='Paid',
        )

        NotificationItem.objects.create(
            external_id=_gen_ext_id('not'),
            title=f'{plan.name} activated!',
            message=f'Your {cycle} subscription is live until {valid_until}.',
            time_label='Just now',
            read=False,
            type='plan',
            audience='vendor',
            user_external_id=vendor_id,
        )
        log_audit(vendor.business_name if vendor else vendor_id, 'Vendor', f'Purchased {plan.name} ({cycle})', payment.invoice_no, 'info')
        return Response({'success': True, 'data': PaymentRecordSerializer(payment).data}, status=201)

    @action(detail=False, methods=['post'])
    def purchase_user_plan(self, request):
        user_id = request.data.get('userId', 'usr-1')
        user_name = request.data.get('userName', 'Member')
        plan_id = request.data.get('planId')
        cycle = request.data.get('billingCycle', 'Monthly')
        amount = float(request.data.get('amount', 0))
        method = request.data.get('method', 'UPI')

        plan = SubscriptionPlan.objects.filter(external_id=plan_id).first()
        if not plan:
            return Response({'success': False, 'message': 'Plan not found'}, status=404)

        days = 365 if cycle == 'Yearly' else (180 if cycle == 'Half-Yearly' else (90 if cycle == 'Quarterly' else 30))
        valid_until = (datetime.date.today() + datetime.timedelta(days=days)).isoformat()

        payment = PaymentRecord.objects.create(
            external_id=_gen_ext_id('pay'),
            invoice_no=f"INV-USR-{int(time.time()) % 10000:04d}",
            vendor_external_id=user_id,
            vendor_name=user_name,
            plan_name=plan.name,
            billing_cycle=cycle,
            amount=amount,
            date=datetime.date.today().isoformat(),
            method=method,
            status='Paid',
        )

        NotificationItem.objects.create(
            external_id=_gen_ext_id('not'),
            title=f'{plan.name} membership activated!',
            message=f'Your {cycle} user membership is active until {valid_until}.',
            time_label='Just now',
            read=False,
            type='plan',
            audience='user',
            user_external_id=user_id,
        )
        log_audit(user_name, 'User', f'Purchased {plan.name} ({cycle})', payment.invoice_no, 'info')
        return Response({'success': True, 'data': PaymentRecordSerializer(payment).data}, status=201)


class SavedSearchAlertViewSet(BizpotBaseViewSet):
    queryset = SavedSearchAlert.objects.all()
    serializer_class = SavedSearchAlertSerializer
    ext_prefix = 'alt'


class NotificationItemViewSet(BizpotBaseViewSet):
    queryset = NotificationItem.objects.all()
    serializer_class = NotificationItemSerializer
    ext_prefix = 'not'
    filterset_fields = ['audience', 'read', 'type']

    @action(detail=False, methods=['post'])
    def mark_all_read(self, request):
        NotificationItem.objects.filter(read=False).update(read=True)
        return Response({'success': True})


class BookmarkToggleView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user_id = request.data.get('userId', 'usr-1')
        listing_id = request.data.get('listingId')
        if not listing_id:
            return Response({'success': False, 'message': 'listingId required'}, status=400)
        existing = Bookmark.objects.filter(user_external_id=user_id, listing_external_id=listing_id).first()
        if existing:
            existing.delete()
            bookmarked = False
        else:
            Bookmark.objects.create(user_external_id=user_id, listing_external_id=listing_id)
            bookmarked = True
        all_ids = list(Bookmark.objects.filter(user_external_id=user_id).values_list('listing_external_id', flat=True))
        return Response({'success': True, 'bookmarked': bookmarked, 'bookmarks': all_ids})


class RecentlyViewedRecordView(APIView):
    permission_classes = [AllowAny]

    def post(self, request):
        user_id = request.data.get('userId', 'usr-1')
        listing_id = request.data.get('listingId')
        if not listing_id:
            return Response({'success': False, 'message': 'listingId required'}, status=400)
        obj, created = RecentlyViewed.objects.get_or_create(user_external_id=user_id, listing_external_id=listing_id)
        if not created:
            obj.save()
        Listing.objects.filter(external_id=listing_id).update(views_count=Listing.objects.get(external_id=listing_id).views_count + 1) if Listing.objects.filter(external_id=listing_id).exists() else None
        all_ids = list(RecentlyViewed.objects.filter(user_external_id=user_id).order_by('-viewed_at').values_list('listing_external_id', flat=True)[:20])
        return Response({'success': True, 'recentlyViewed': all_ids})


class BootstrapDataView(APIView):
    """Single endpoint returning all initial database-driven collections for the frontend."""
    permission_classes = [AllowAny]

    def get(self, request):
        user_id = request.query_params.get('userId', 'usr-1')
        site_settings, _ = SiteSettings.objects.get_or_create(site_name='BizPot')
        cms_pages_dict = {
            p.slug: CmsPageSerializer(p).data for p in CmsPage.objects.all()
        }
        vendors_qs = list(VendorAccount.objects.all())
        vendor_by_email = {v.email.lower(): v for v in vendors_qs if v.email}
        users_qs = User.objects.filter(is_deleted=False).prefetch_related('vendor_accounts__plan')
        return Response({
            'success': True,
            'data': {
                'categories': CategorySerializer(Category.objects.all(), many=True).data,
                'cities': CityInfoSerializer(CityInfo.objects.all(), many=True).data,
                'listings': ListingSerializer(Listing.objects.all(), many=True).data,
                'services': ServiceItemSerializer(ServiceItem.objects.all(), many=True).data,
                'products': ProductItemSerializer(ProductItem.objects.all(), many=True).data,
                'jobs': JobItemSerializer(JobItem.objects.all(), many=True).data,
                'events': EventItemSerializer(EventItem.objects.all(), many=True).data,
                'offers': OfferItemSerializer(OfferItem.objects.all(), many=True).data,
                'reviews': ReviewItemSerializer(ReviewItem.objects.all(), many=True).data,
                'inquiries': InquiryItemSerializer(InquiryItem.objects.all(), many=True).data,
                'jobApplications': JobApplicationItemSerializer(JobApplicationItem.objects.all(), many=True).data,
                'plans': SubscriptionPlanSerializer(SubscriptionPlan.objects.all(), many=True).data,
                'users': UserSerializer(users_qs, many=True, context={'request': request, 'vendor_by_email': vendor_by_email}).data,
                'vendors': VendorAccountSerializer(vendors_qs, many=True).data,
                'payments': PaymentRecordSerializer(PaymentRecord.objects.all(), many=True).data,
                'auditLogs': AuditLogSerializer(AuditLog.objects.all()[:50], many=True).data,
                'marqueeItems': MarqueeEntrySerializer(MarqueeEntry.objects.all(), many=True).data,
                'heroSlides': HeroSlideSerializer(HeroSlide.objects.all(), many=True).data,
                'notifications': NotificationItemSerializer(NotificationItem.objects.all()[:50], many=True).data,
                'cmsPages': cms_pages_dict,
                'faqs': FaqItemSerializer(FaqItem.objects.all(), many=True).data,
                'testimonials': TestimonialItemSerializer(TestimonialItem.objects.all(), many=True).data,
                'savedAlerts': SavedSearchAlertSerializer(SavedSearchAlert.objects.filter(user_external_id=user_id), many=True).data,
                'bookmarks': list(Bookmark.objects.filter(user_external_id=user_id).values_list('listing_external_id', flat=True)),
                'recentlyViewed': list(RecentlyViewed.objects.filter(user_external_id=user_id).order_by('-viewed_at').values_list('listing_external_id', flat=True)[:12]),
                'siteSettings': SiteSettingsSerializer(site_settings).data,
                'contactSubmissions': ContactSubmissionSerializer(ContactSubmission.objects.all(), many=True).data,
                'adminAnalytics': AnalyticsPointSerializer(AnalyticsPoint.objects.filter(series_type='admin'), many=True).data,
                'vendorAnalytics': AnalyticsPointSerializer(AnalyticsPoint.objects.filter(series_type='vendor'), many=True).data,
            },
        })


class AnalyticsView(APIView):
    permission_classes = [AllowAny]

    def get(self, request):
        return Response({
            'success': True,
            'adminSeries': AnalyticsPointSerializer(AnalyticsPoint.objects.filter(series_type='admin'), many=True).data,
            'vendorSeries': AnalyticsPointSerializer(AnalyticsPoint.objects.filter(series_type='vendor'), many=True).data,
            'totals': {
                'listings': Listing.objects.count(),
                'users': User.objects.filter(is_deleted=False).count(),
                'vendors': VendorAccount.objects.count(),
                'inquiries': InquiryItem.objects.count(),
                'reviews': ReviewItem.objects.count(),
                'payments': PaymentRecord.objects.count(),
            },
        })


# ================= BROCHURE STUDIO API (PAID PLAN GATED) =================
import re
from django.utils import timezone


def _sanitize_brochure_value(val):
    """Strip unsafe <script> tags and javascript: URLs recursively."""
    if isinstance(val, str):
        cleaned = re.sub(r'<\s*script[^>]*>.*?<\s*/\s*script\s*>', '', val, flags=re.IGNORECASE | re.DOTALL)
        cleaned = re.sub(r'javascript\s*:', '', cleaned, flags=re.IGNORECASE)
        return cleaned
    if isinstance(val, list):
        return [_sanitize_brochure_value(v) for v in val]
    if isinstance(val, dict):
        return {k: _sanitize_brochure_value(v) for k, v in val.items()}
    return val


def _check_vendor_brochure_access(vendor_id: str, request):
    """Server-side plan gate: returns (vendor, plan_tier, allowed, error_response)."""
    user = getattr(request, 'user', None)
    is_admin = bool(user and user.is_authenticated and (user.role == 'admin' or user.is_superuser))

    vendor = VendorAccount.objects.filter(external_id=vendor_id).select_related('plan').first()
    if not vendor and not is_admin:
        # Allow lookup if user matches vendor
        return None, 'free', False, Response(
            {'success': False, 'code': 'VENDOR_NOT_FOUND', 'message': 'Vendor account not found.'},
            status=status.HTTP_404_NOT_FOUND,
        )

    plan_slug = ''
    if vendor and vendor.plan:
        plan_slug = (vendor.plan.slug or vendor.plan.name or '').lower()
    elif vendor and vendor.plan_name:
        plan_slug = vendor.plan_name.lower()

    if is_admin:
        return vendor, 'platinum', True, None

    if vendor and vendor.status == 'Suspended':
        return vendor, 'free', False, Response(
            {'success': False, 'code': 'VENDOR_SUSPENDED', 'message': 'Your vendor account is suspended.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    if vendor and vendor.days_left <= 0 and not plan_slug:
        return vendor, 'free', False, Response(
            {'success': False, 'code': 'PLAN_REQUIRED', 'message': 'Upgrade to a paid plan (Silver/Gold/Platinum) to unlock Brochure Studio.'},
            status=status.HTTP_403_FORBIDDEN,
        )

    if vendor and vendor.plan and isinstance(vendor.plan.features, dict):
        if vendor.plan.features.get('brochureDownload') is False:
            return vendor, 'free', False, Response(
                {'success': False, 'code': 'PLAN_REQUIRED', 'message': 'Brochure Studio is not enabled on your current plan. Upgrade to unlock.'},
                status=status.HTTP_403_FORBIDDEN,
            )

    if 'platinum' in plan_slug:
        return vendor, 'platinum', True, None
    if 'gold' in plan_slug:
        return vendor, 'gold', True, None
    if 'starter' in plan_slug or 'silver' in plan_slug or (vendor and vendor.plan_id):
        return vendor, 'silver', True, None

    # Check global free trial from SiteSettings.extra_config
    try:
        from apps.cms.models import SiteSettings
        site_cfg = SiteSettings.objects.first()
        ec = (site_cfg.extra_config or {}) if site_cfg else {}
        trial_enabled = ec.get('trialEnabled', True) is not False
        vendor_trial_days = int(ec.get('vendorTrialDays', 14) or 0)
        if trial_enabled and vendor_trial_days > 0 and vendor:
            app_user = AppUser.objects.filter(external_id=vendor.user_external_id).first()
            joined_str = (app_user.joined_date if app_user else '') or ''
            if joined_str:
                joined_dt = datetime.date.fromisoformat(joined_str[:10])
                elapsed = max(0, (datetime.date.today() - joined_dt).days)
                if elapsed < vendor_trial_days:
                    return vendor, 'platinum', True, None
    except Exception:
        pass

    return vendor, 'free', False, Response(
        {
            'success': False,
            'code': 'PLAN_REQUIRED',
            'message': 'Brochure Studio is available exclusively for active paid plans. Upgrade to unlock.',
        },
        status=status.HTTP_403_FORBIDDEN,
    )


class BrochureDetailView(APIView):
    """GET or PUT/PATCH a vendor's BrochureDocument (paid plan required)."""
    permission_classes = [AllowAny]

    def get(self, request, vendor_id):
        vendor, tier, allowed, err = _check_vendor_brochure_access(vendor_id, request)
        if not allowed:
            return err

        doc = BrochureDocument.objects.filter(vendor_external_id=vendor_id).first()
        if not doc:
            listing = Listing.objects.filter(vendor_external_id=vendor_id).first()
            base_slug = slugify((listing.slug if listing else '') or (vendor.business_name if vendor else vendor_id)) or vendor_id
            unique_slug = base_slug
            if BrochureDocument.objects.filter(slug=unique_slug).exists():
                unique_slug = f"{base_slug}-{uuid.uuid4().hex[:4]}"
            return Response({
                'success': True,
                'planTier': tier,
                'data': None,
                'suggestedSlug': unique_slug,
            })

        return Response({
            'success': True,
            'planTier': tier,
            'data': BrochureDocumentSerializer(doc).data,
        })

    def put(self, request, vendor_id):
        return self._save(request, vendor_id)

    def patch(self, request, vendor_id):
        return self._save(request, vendor_id)

    def _save(self, request, vendor_id):
        vendor, tier, allowed, err = _check_vendor_brochure_access(vendor_id, request)
        if not allowed:
            return err

        payload = _sanitize_brochure_value(request.data or {})
        template_id = str(payload.get('templateId') or 'royal-heritage')

        # Enforce server-side template limit per tier
        if tier == 'silver' and template_id != 'royal-heritage':
            template_id = 'royal-heritage'

        listing = Listing.objects.filter(vendor_external_id=vendor_id).first()
        doc = BrochureDocument.objects.filter(vendor_external_id=vendor_id).first()

        if not doc:
            base_slug = slugify(payload.get('slug') or (listing.slug if listing else '') or (vendor.business_name if vendor else vendor_id)) or vendor_id
            unique_slug = base_slug
            if BrochureDocument.objects.filter(slug=unique_slug).exists():
                unique_slug = f"{base_slug}-{uuid.uuid4().hex[:4]}"
            doc = BrochureDocument(
                external_id=_gen_ext_id('bro'),
                vendor_external_id=vendor_id,
                listing_external_id=listing.external_id if listing else str(payload.get('listingId') or ''),
                slug=unique_slug,
            )

        doc.template_id = template_id
        if 'theme' in payload and isinstance(payload['theme'], dict):
            doc.theme = payload['theme']
        if 'sectionsOrder' in payload and isinstance(payload['sectionsOrder'], list):
            doc.sections_order = payload['sectionsOrder']
        if 'overrides' in payload and isinstance(payload['overrides'], dict):
            doc.overrides = payload['overrides']
        if 'status' in payload and payload['status'] in ('draft', 'published'):
            doc.status = payload['status']
        if listing and not doc.listing_external_id:
            doc.listing_external_id = listing.external_id
        doc.save()

        return Response({
            'success': True,
            'planTier': tier,
            'data': BrochureDocumentSerializer(doc).data,
        })


class BrochureGenerateView(APIView):
    """Records a brochure PDF/PNG export event with simple rate limiting and history."""
    permission_classes = [AllowAny]

    def post(self, request, vendor_id):
        vendor, tier, allowed, err = _check_vendor_brochure_access(vendor_id, request)
        if not allowed:
            return err

        doc = BrochureDocument.objects.filter(vendor_external_id=vendor_id).first()
        if not doc:
            return Response(
                {'success': False, 'message': 'Save your brochure draft before generating an export.'},
                status=status.HTTP_400_BAD_REQUEST,
            )

        now = timezone.now()
        # Basic rate-limit guard: prevent spamming exports within 2 seconds
        if doc.last_generated_at and (now - doc.last_generated_at).total_seconds() < 2:
            return Response(
                {'success': False, 'code': 'RATE_LIMITED', 'message': 'Please wait a moment before generating another export.'},
                status=status.HTTP_429_TOO_MANY_REQUESTS,
            )

        export_format = str((request.data or {}).get('format', 'pdf')).upper()
        template_name = str((request.data or {}).get('templateName', doc.template_id))
        filename = str((request.data or {}).get('filename', f'{doc.slug}-Brochure-2026.{export_format.lower()}'))

        entry = {
            'id': _gen_ext_id('exp'),
            'date': now.strftime('%Y-%m-%d %H:%M'),
            'templateId': doc.template_id,
            'templateName': template_name,
            'format': export_format,
            'filename': filename,
            'shareUrl': f'/brochure/{doc.slug}',
        }
        history = list(doc.generation_history or [])
        history.insert(0, entry)
        doc.generation_history = history[:15]
        doc.pdf_generation_count = (doc.pdf_generation_count or 0) + 1
        doc.last_generated_at = now
        doc.status = 'published'
        doc.save(update_fields=['generation_history', 'pdf_generation_count', 'last_generated_at', 'status', 'updated_at'])

        log_audit(vendor.business_name if vendor else vendor_id, 'Vendor', f'Generated brochure ({export_format})', doc.slug, 'info')
        return Response({
            'success': True,
            'entry': entry,
            'data': BrochureDocumentSerializer(doc).data,
        })


class PublicBrochureView(APIView):
    """Public read-only brochure endpoint for share links (/brochure/:slug)."""
    permission_classes = [AllowAny]

    def get(self, request, slug):
        doc = BrochureDocument.objects.filter(slug=slug, is_deleted=False).first()
        if not doc:
            listing = Listing.objects.filter(slug=slug).first()
            if listing:
                doc = BrochureDocument.objects.filter(listing_external_id=listing.external_id, is_deleted=False).first()
        if not doc:
            return Response({'success': False, 'message': 'Brochure not found.'}, status=status.HTTP_404_NOT_FOUND)

        listing = Listing.objects.filter(external_id=doc.listing_external_id).first()
        return Response({
            'success': True,
            'data': BrochureDocumentSerializer(doc).data,
            'listing': ListingSerializer(listing).data if listing else None,
        })
