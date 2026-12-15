import json
from pathlib import Path
from django.core.management.base import BaseCommand
from django.db import transaction

from apps.accounts.models import RbacPermission, RbacRole, User
from apps.cms.models import (
    CmsPage,
    EmailTemplate,
    FaqItem,
    HeroSlide,
    MarqueeEntry,
    SiteSettings,
    TestimonialItem,
)
from apps.core.models import AuditLog
from apps.directory.models import (
    AnalyticsPoint,
    Bookmark,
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


class Command(BaseCommand):
    help = 'Seeds the SQLite database with complete BizPot initial data (idempotent).'

    @transaction.atomic
    def handle(self, *args, **options):
        seed_path = Path(__file__).resolve().parent / 'seed_data.json'
        if not seed_path.exists():
            self.stderr.write(self.style.ERROR(f'Missing {seed_path}'))
            return

        data = json.loads(seed_path.read_text(encoding='utf-8'))

        # 1. RBAC Permissions & Roles
        perms = [
            ('listings.view', 'View Listings', 'directory'),
            ('listings.manage', 'Manage Listings', 'directory'),
            ('vendors.manage', 'Manage Vendors', 'directory'),
            ('users.manage', 'Manage Users', 'accounts'),
            ('cms.manage', 'Manage CMS & Settings', 'cms'),
            ('plans.manage', 'Manage Plans & Billing', 'directory'),
            ('audit.view', 'View Audit & System Logs', 'core'),
        ]
        perm_objs = []
        for code, name, module in perms:
            p, _ = RbacPermission.objects.get_or_create(code=code, defaults={'name': name, 'module': module})
            perm_objs.append(p)

        admin_role, _ = RbacRole.objects.get_or_create(
            slug='admin',
            defaults={'name': 'Super Admin', 'description': 'Full platform access', 'is_system': True},
        )
        admin_role.permissions.set(perm_objs)
        RbacRole.objects.get_or_create(
            slug='vendor',
            defaults={'name': 'Vendor', 'description': 'Business owner access', 'is_system': True},
        )
        RbacRole.objects.get_or_create(
            slug='user',
            defaults={'name': 'User', 'description': 'Standard neighborhood explorer', 'is_system': True},
        )

        # 2. Site Settings & Email Templates
        SiteSettings.objects.get_or_create(
            site_name='BizPot',
            defaults={
                'tagline': 'Discover your neighborhood',
                'support_email': 'support@bizpot.in',
                'support_phone': '+91 79 4000 8800',
                'office_address': 'Navrangpura, Ahmedabad, Gujarat 380009',
                'navbar_items': [
                    {'label': 'Home', 'to': '/'},
                    {'label': 'Categories', 'to': '/categories'},
                    {'label': 'Listings', 'to': '/listings'},
                    {'label': 'Offers', 'to': '/offers'},
                    {'label': 'Events', 'to': '/events'},
                    {'label': 'Jobs', 'to': '/jobs'},
                    {'label': 'Pricing', 'to': '/pricing'},
                ],
                'social_links': {
                    'facebook': 'https://facebook.com',
                    'instagram': 'https://instagram.com',
                    'twitter': 'https://x.com',
                    'youtube': 'https://youtube.com',
                },
            },
        )

        templates = [
            ('welcome', 'Welcome to BizPot', 'Welcome to BizPot — Discover your neighborhood!', '<h1>Welcome {{name}}!</h1><p>Start exploring local businesses in {{city}}.</p>'),
            ('verification', 'Verify Your Email', 'Your BizPot Verification Code', '<p>Your verification OTP is <strong>{{otp}}</strong>.</p>'),
            ('password_reset', 'Password Reset OTP', 'Reset Your BizPot Password', '<p>Use OTP <strong>{{otp}}</strong> to reset your password.</p>'),
            ('account_locked', 'Account Security Alert', 'BizPot Account Temporarily Locked', '<p>Your account was locked due to multiple failed login attempts.</p>'),
            ('notification', 'Platform Notification', '{{title}}', '<p>{{message}}</p>'),
        ]
        for key, name, subject, html in templates:
            EmailTemplate.objects.get_or_create(key=key, defaults={'name': name, 'subject': subject, 'html_body': html})

        # 3. Demo & Initial Users
        demo_users = [
            ('admin@bizpot.in', 'Super Admin', 'admin', 'Ahmedabad', 'SA', True, True, 'Platform'),
            ('rohan@sabarmatiheritage.in', 'Rohan Mehta', 'vendor_gold', 'Ahmedabad', 'RM', True, False, 'Gold Plan'),
            ('vendor.free@bizpot.in', 'Kiran Patel (Free)', 'vendor_free', 'Ahmedabad', 'KP', False, False, 'No Plan'),
            ('vendor.platinum@bizpot.in', 'Meera Shah (Platinum)', 'vendor_platinum', 'Ahmedabad', 'MS', True, False, 'Platinum Plan'),
        ]
        for email, name, role, city, initials, verified, is_staff, plan_name in demo_users:
            u, created = User.objects.get_or_create(
                email=email,
                defaults={
                    'name': name,
                    'role': role,
                    'city': city,
                    'avatar_initials': initials,
                    'email_verified': verified,
                    'is_staff': is_staff,
                    'is_superuser': role == 'admin',
                    'plan_name': plan_name,
                    'status': 'Active',
                },
            )
            if created:
                u.set_password('BizPot@2026')
                u.save()

        for u_data in data.get('INITIAL_USERS', []):
            role_val = 'vendor_gold' if u_data.get('role') == 'Vendor' else 'user'
            u, created = User.objects.get_or_create(
                email=u_data['email'],
                defaults={
                    'external_id': u_data['id'],
                    'name': u_data['name'],
                    'phone': u_data.get('phone', ''),
                    'role': role_val,
                    'city': u_data.get('city', 'Ahmedabad'),
                    'status': u_data.get('status', 'Active'),
                    'plan_name': u_data.get('planName', ''),
                    'avatar_initials': u_data.get('avatarInitials', 'BP'),
                    'email_verified': True,
                    'bio': 'Neighborhood explorer, specialty coffee fan, and product designer based in Ahmedabad.',
                },
            )
            if created:
                u.set_password('BizPot@2026')
                u.save()

        # 4. Categories
        cat_map = {}
        for c in data.get('INITIAL_CATEGORIES', []):
            obj, _ = Category.objects.update_or_create(
                external_id=c['id'],
                defaults={
                    'slug': c['slug'],
                    'name': c['name'],
                    'icon_name': c.get('iconName', 'Sparkles'),
                    'color': c.get('color', '#E2682B'),
                    'bg_tint': c.get('bgTint', '#FFF0E6'),
                    'description': c.get('description', ''),
                    'listing_count': c.get('listingCount', 0),
                    'active': c.get('active', True),
                    'order': c.get('order', 1),
                    'image': c.get('image', ''),
                },
            )
            cat_map[c['id']] = obj

        # 5. Cities
        for c in data.get('INITIAL_CITIES', []):
            CityInfo.objects.update_or_create(
                external_id=c['id'],
                defaults={
                    'slug': c['slug'],
                    'name': c['name'],
                    'state': c.get('state', ''),
                    'popular': c.get('popular', True),
                    'tagline': c.get('tagline', ''),
                    'listing_count': c.get('listingCount', 0),
                    'image': c.get('image', ''),
                },
            )

        # 6. Plans
        plan_map = {}
        for p in data.get('INITIAL_PLANS', []):
            obj, _ = SubscriptionPlan.objects.update_or_create(
                external_id=p['id'],
                defaults={
                    'name': p['name'],
                    'slug': p['slug'],
                    'target_audience': p.get('targetAudience', 'Vendor user'),
                    'description': p.get('description', ''),
                    'pricing': p.get('pricing', {}),
                    'limits': p.get('limits', {}),
                    'features': p.get('features', {}),
                    'status': p.get('status', 'active'),
                    'is_popular': p.get('isPopular', False),
                    'trial_days': p.get('trialDays', 0),
                },
            )
            plan_map[p['id']] = obj

        # 7. Vendors
        vendor_map = {}
        for v in data.get('INITIAL_VENDORS', []):
            obj, _ = VendorAccount.objects.update_or_create(
                external_id=v['id'],
                defaults={
                    'user_external_id': v.get('userId', ''),
                    'business_name': v['businessName'],
                    'owner_name': v['ownerName'],
                    'email': v['email'],
                    'phone': v.get('phone', ''),
                    'city': v.get('city', 'Ahmedabad'),
                    'category': v.get('category', ''),
                    'plan': plan_map.get(v.get('planId')),
                    'plan_external_id': v.get('planId'),
                    'plan_name': v.get('planName', 'No Plan'),
                    'plan_valid_until': v.get('planValidUntil'),
                    'days_left': v.get('daysLeft', 0),
                    'status': v.get('status', 'Active'),
                    'is_verified': v.get('isVerified', False),
                },
            )
            vendor_map[v['id']] = obj

        # 8. Listings
        listing_map = {}
        for l in data.get('INITIAL_LISTINGS', []):
            obj, _ = Listing.objects.update_or_create(
                external_id=l['id'],
                defaults={
                    'slug': l['slug'],
                    'vendor': vendor_map.get(l.get('vendorId')),
                    'vendor_external_id': l.get('vendorId', 'vendor-1'),
                    'name': l['name'],
                    'tagline': l.get('tagline', ''),
                    'category': cat_map.get(l.get('categoryId')),
                    'category_external_id': l.get('categoryId', 'cat-1'),
                    'city': l.get('city', 'Ahmedabad'),
                    'area': l.get('area', ''),
                    'address': l.get('address', ''),
                    'phone': l.get('phone', ''),
                    'whatsapp': l.get('whatsapp', ''),
                    'email': l.get('email', ''),
                    'website': l.get('website', ''),
                    'about': l.get('about', ''),
                    'logo_text': l.get('logoText', 'BP'),
                    'logo_color': l.get('logoColor', '#E2682B'),
                    'cover_image': l.get('coverImage', ''),
                    'gallery': l.get('gallery', []),
                    'video_url': l.get('videoUrl', ''),
                    'brochure_title': l.get('brochureTitle', ''),
                    'rating': l.get('rating', 4.5),
                    'review_count': l.get('reviewCount', 0),
                    'is_open_now': l.get('isOpenNow', True),
                    'is_verified': l.get('isVerified', False),
                    'is_premium': l.get('isPremium', False),
                    'is_featured': l.get('isFeatured', False),
                    'status': l.get('status', 'approved'),
                    'distance_km': l.get('distanceKm', 1.0),
                    'amenities': l.get('amenities', []),
                    'working_hours': l.get('workingHours', []),
                    'socials': l.get('socials', {}),
                    'coords': l.get('coords', {}),
                    'established_year': l.get('establishedYear', 2020),
                    'price_tier': l.get('priceTier', '₹₹'),
                    'views_count': l.get('viewsCount', 0),
                },
            )
            listing_map[l['id']] = obj

        # 9. Services, Products, Jobs, Events, Offers
        for s in data.get('INITIAL_SERVICES', []):
            ServiceItem.objects.update_or_create(
                external_id=s['id'],
                defaults={
                    'listing': listing_map.get(s.get('listingId')),
                    'listing_external_id': s.get('listingId', ''),
                    'vendor_external_id': s.get('vendorId', ''),
                    'title': s['title'],
                    'category': s.get('category', ''),
                    'description': s.get('description', ''),
                    'price': s.get('price', 0),
                    'duration': s.get('duration', ''),
                    'image': s.get('image', ''),
                    'active': s.get('active', True),
                },
            )

        for p in data.get('INITIAL_PRODUCTS', []):
            ProductItem.objects.update_or_create(
                external_id=p['id'],
                defaults={
                    'listing': listing_map.get(p.get('listingId')),
                    'listing_external_id': p.get('listingId', ''),
                    'vendor_external_id': p.get('vendorId', ''),
                    'title': p['title'],
                    'category': p.get('category', ''),
                    'description': p.get('description', ''),
                    'price': p.get('price', 0),
                    'original_price': p.get('originalPrice', 0),
                    'discount_percent': p.get('discountPercent', 0),
                    'in_stock': p.get('inStock', True),
                    'images': p.get('images', []),
                    'rating': p.get('rating', 4.5),
                    'city': p.get('city', 'Ahmedabad'),
                },
            )

        job_map = {}
        for j in data.get('INITIAL_JOBS', []):
            obj, _ = JobItem.objects.update_or_create(
                external_id=j['id'],
                defaults={
                    'listing': listing_map.get(j.get('listingId')),
                    'listing_external_id': j.get('listingId', ''),
                    'vendor_external_id': j.get('vendorId', ''),
                    'company_name': j.get('companyName', ''),
                    'title': j['title'],
                    'type': j.get('type', 'Full-time'),
                    'location': j.get('location', ''),
                    'salary_min': j.get('salaryMin', 0),
                    'salary_max': j.get('salaryMax', 0),
                    'experience': j.get('experience', ''),
                    'posted_date': j.get('postedDate', ''),
                    'description': j.get('description', ''),
                    'skills': j.get('skills', []),
                    'status': j.get('status', 'active'),
                    'applicants_count': j.get('applicantsCount', 0),
                },
            )
            job_map[j['id']] = obj

        for e in data.get('INITIAL_EVENTS', []):
            EventItem.objects.update_or_create(
                external_id=e['id'],
                defaults={
                    'listing': listing_map.get(e.get('listingId')),
                    'listing_external_id': e.get('listingId', ''),
                    'vendor_external_id': e.get('vendorId', ''),
                    'organizer_name': e.get('organizerName', ''),
                    'title': e['title'],
                    'category': e.get('category', ''),
                    'date': e.get('date', ''),
                    'time': e.get('time', ''),
                    'venue': e.get('venue', ''),
                    'city': e.get('city', 'Ahmedabad'),
                    'price': e.get('price', 0),
                    'description': e.get('description', ''),
                    'image': e.get('image', ''),
                    'interested_count': e.get('interestedCount', 0),
                    'status': e.get('status', 'upcoming'),
                },
            )

        for o in data.get('INITIAL_OFFERS', []):
            OfferItem.objects.update_or_create(
                external_id=o['id'],
                defaults={
                    'listing': listing_map.get(o.get('listingId')),
                    'listing_external_id': o.get('listingId', ''),
                    'vendor_external_id': o.get('vendorId', ''),
                    'vendor_name': o.get('vendorName', ''),
                    'title': o['title'],
                    'subtitle': o.get('subtitle', ''),
                    'badge': o.get('badge', ''),
                    'discount_text': o.get('discountText', ''),
                    'code': o.get('code', ''),
                    'valid_until': o.get('validUntil', ''),
                    'city': o.get('city', 'Ahmedabad'),
                    'category': o.get('category', ''),
                    'image': o.get('image', ''),
                    'spotlight_type': o.get('spotlightType', 'spotlight'),
                    'active': o.get('active', True),
                },
            )

        # 10. Reviews, Inquiries, Applications, Payments
        for r in data.get('INITIAL_REVIEWS', []):
            ReviewItem.objects.update_or_create(
                external_id=r['id'],
                defaults={
                    'listing': listing_map.get(r.get('listingId')),
                    'listing_external_id': r.get('listingId', ''),
                    'vendor_external_id': r.get('vendorId', ''),
                    'user_external_id': r.get('userId', ''),
                    'user_name': r.get('userName', ''),
                    'user_avatar': r.get('userAvatar', 'U'),
                    'rating': r.get('rating', 5),
                    'title': r.get('title', ''),
                    'text': r.get('text', ''),
                    'date': r.get('date', ''),
                    'helpful_count': r.get('helpfulCount', 0),
                    'photos': r.get('photos', []),
                    'vendor_reply': r.get('vendorReply'),
                    'status': r.get('status', 'approved'),
                },
            )

        for i in data.get('INITIAL_INQUIRIES', []):
            InquiryItem.objects.update_or_create(
                external_id=i['id'],
                defaults={
                    'listing': listing_map.get(i.get('listingId')),
                    'listing_external_id': i.get('listingId', ''),
                    'listing_name': i.get('listingName', ''),
                    'vendor_external_id': i.get('vendorId', ''),
                    'vendor_name': i.get('vendorName', ''),
                    'vendor_has_plan': i.get('vendorHasPlan', True),
                    'user_external_id': i.get('userId', ''),
                    'customer_name': i.get('customerName', ''),
                    'customer_phone': i.get('customerPhone', ''),
                    'customer_email': i.get('customerEmail', ''),
                    'subject': i.get('subject', ''),
                    'type': i.get('type', 'business'),
                    'message': i.get('message', ''),
                    'date': i.get('date', ''),
                    'bucket': i.get('bucket', 'upcoming'),
                    'status': i.get('status', 'New'),
                    'vendor_reply': i.get('vendorReply', ''),
                },
            )

        for a in data.get('INITIAL_JOB_APPLICATIONS', []):
            JobApplicationItem.objects.update_or_create(
                external_id=a['id'],
                defaults={
                    'job': job_map.get(a.get('jobId')),
                    'job_external_id': a.get('jobId', ''),
                    'job_title': a.get('jobTitle', ''),
                    'listing_external_id': a.get('listingId', ''),
                    'vendor_external_id': a.get('vendorId', ''),
                    'vendor_name': a.get('vendorName', ''),
                    'vendor_has_plan': a.get('vendorHasPlan', True),
                    'user_external_id': a.get('userId', ''),
                    'applicant_name': a.get('applicantName', ''),
                    'applicant_email': a.get('applicantEmail', ''),
                    'applicant_phone': a.get('applicantPhone', ''),
                    'resume_name': a.get('resumeName', ''),
                    'cover_note': a.get('coverNote', ''),
                    'applied_date': a.get('appliedDate', ''),
                    'bucket': a.get('bucket', 'upcoming'),
                    'status': a.get('status', 'Submitted'),
                },
            )

        for pay in data.get('INITIAL_PAYMENTS', []):
            PaymentRecord.objects.update_or_create(
                external_id=pay['id'],
                defaults={
                    'invoice_no': pay['invoiceNo'],
                    'vendor_external_id': pay.get('vendorId', ''),
                    'vendor_name': pay.get('vendorName', ''),
                    'plan_name': pay.get('planName', ''),
                    'billing_cycle': pay.get('billingCycle', 'Monthly'),
                    'amount': pay.get('amount', 0),
                    'date': pay.get('date', ''),
                    'method': pay.get('method', 'UPI'),
                    'status': pay.get('status', 'Paid'),
                },
            )

        # 11. CMS, Marquee, Hero, Notifications, FAQs, Testimonials, Alerts, Analytics
        for m in data.get('INITIAL_MARQUEE', []):
            MarqueeEntry.objects.update_or_create(
                external_id=m['id'],
                defaults={
                    'text': m['text'],
                    'link': m.get('link', '/offers'),
                    'badge': m.get('badge', 'New'),
                    'active': m.get('active', True),
                    'schedule': m.get('schedule', 'All Week'),
                    'order': m.get('order', 1),
                },
            )

        for h in data.get('INITIAL_HERO_SLIDES', []):
            HeroSlide.objects.update_or_create(
                external_id=h['id'],
                defaults={
                    'kicker': h['kicker'],
                    'title': h['title'],
                    'subtitle': h['subtitle'],
                    'cta_label': h.get('ctaLabel', 'Explore'),
                    'cta_link': h.get('ctaLink', '/listings'),
                    'image': h.get('image', ''),
                    'city_tag': h.get('cityTag', 'All India'),
                    'active': h.get('active', True),
                    'order': h.get('order', 1),
                },
            )

        for t_idx, t in enumerate(data.get('INITIAL_TESTIMONIALS', []), start=1):
            TestimonialItem.objects.update_or_create(
                external_id=t['id'],
                defaults={
                    'name': t['name'],
                    'role': t['role'],
                    'organization': t['organization'],
                    'city': t['city'],
                    'rating': t.get('rating', 5),
                    'quote': t['quote'],
                    'outcome': t.get('outcome', ''),
                    'initials': t.get('initials', 'BP'),
                    'order': t_idx,
                },
            )

        for f_idx, f in enumerate(data.get('INITIAL_FAQS', []), start=1):
            FaqItem.objects.update_or_create(
                external_id=f['id'],
                defaults={
                    'category': f.get('category', 'General'),
                    'question': f['question'],
                    'answer': f['answer'],
                    'order': f_idx,
                },
            )

        for slug, page in data.get('INITIAL_CMS_PAGES', {}).items():
            CmsPage.objects.update_or_create(
                slug=slug,
                defaults={
                    'title': page['title'],
                    'subtitle': page.get('subtitle', ''),
                    'updated_at_label': page.get('updatedAt', '2026-04-01'),
                    'sections': page.get('sections', []),
                },
            )

        for n in data.get('INITIAL_NOTIFICATIONS', []):
            NotificationItem.objects.update_or_create(
                external_id=n['id'],
                defaults={
                    'title': n['title'],
                    'message': n['message'],
                    'time_label': n.get('time', 'Just now'),
                    'read': n.get('read', False),
                    'type': n.get('type', 'system'),
                    'audience': n.get('audience', 'all'),
                },
            )

        for a in data.get('INITIAL_SAVED_ALERTS', []):
            SavedSearchAlert.objects.update_or_create(
                external_id=a['id'],
                defaults={
                    'user_external_id': 'usr-1',
                    'name': a['name'],
                    'query': a.get('query', ''),
                    'city': a.get('city', 'Ahmedabad'),
                    'category': a.get('category', 'All'),
                    'frequency': a.get('frequency', 'Daily'),
                    'active': a.get('active', True),
                    'created_date': a.get('createdDate', '2026-04-01'),
                },
            )

        if AuditLog.objects.count() == 0:
            for log in data.get('INITIAL_AUDIT_LOGS', []):
                AuditLog.objects.create(
                    actor=log['actor'],
                    actor_role=log.get('actorRole', 'System'),
                    action=log['action'],
                    entity=log['entity'],
                    ip=log.get('ip', '127.0.0.1'),
                    severity=log.get('severity', 'info'),
                )

        if AnalyticsPoint.objects.count() == 0:
            for idx, pt in enumerate(data.get('ADMIN_ANALYTICS_SERIES', []), start=1):
                AnalyticsPoint.objects.create(
                    series_type='admin',
                    label=pt.get('month', f'M{idx}'),
                    listings=pt.get('inquiries', 0),
                    users=pt.get('signups', 0),
                    revenue=pt.get('revenue', 0),
                    views=pt.get('views', 0),
                    leads=pt.get('inquiries', 0),
                    order=idx,
                )
            for idx, pt in enumerate(data.get('VENDOR_ANALYTICS_SERIES', []), start=1):
                AnalyticsPoint.objects.create(
                    series_type='vendor',
                    label=pt.get('day', f'D{idx}'),
                    views=pt.get('views', 0),
                    leads=pt.get('inquiries', 0),
                    listings=pt.get('clicks', 0),
                    order=idx,
                )

        for lid in ['lst-1', 'lst-2', 'lst-4']:
            Bookmark.objects.get_or_create(user_external_id='usr-1', listing_external_id=lid)
        for lid in ['lst-1', 'lst-2', 'lst-3', 'lst-6']:
            RecentlyViewed.objects.get_or_create(user_external_id='usr-1', listing_external_id=lid)

        self.stdout.write(self.style.SUCCESS('Successfully seeded BizPot SQLite database!'))
