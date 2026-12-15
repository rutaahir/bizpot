from django.core.management import call_command
from django.test import TestCase
from rest_framework.test import APIClient

from apps.accounts.models import User
from apps.directory.models import Category, InquiryItem, JobItem, Listing, ReviewItem


class BizpotBackendTests(TestCase):
    @classmethod
    def setUpTestData(cls):
        call_command('seed_bizpot')

    def setUp(self):
        self.client = APIClient()

    def test_health_and_swagger(self):
        res = self.client.get('/api/v1/health/')
        self.assertEqual(res.status_code, 200)
        self.assertTrue(res.data['success'])
        self.assertEqual(res.data['database'], 'sqlite:ok')

        docs = self.client.get('/api/docs/')
        self.assertEqual(docs.status_code, 200)

    def test_auth_register_login_me_and_lock(self):
        # Register
        reg = self.client.post('/api/v1/accounts/auth/register/', {
            'email': 'newuser@bizpot.in',
            'password': 'StrongPassword123!',
            'first_name': 'Priya',
            'last_name': 'Nair',
            'city': 'Ahmedabad',
            'role': 'user',
        }, format='json')
        self.assertEqual(reg.status_code, 201)
        self.assertIn('access', reg.data['tokens'])
        otp = reg.data['dev_otp']

        # Verify email OTP
        ver = self.client.post('/api/v1/accounts/auth/verify-otp/', {
            'email': 'newuser@bizpot.in',
            'otp': otp,
            'purpose': 'verify_email',
        }, format='json')
        self.assertEqual(ver.status_code, 200)

        # Login
        login = self.client.post('/api/v1/accounts/auth/login/', {
            'identifier': 'newuser@bizpot.in',
            'password': 'StrongPassword123!',
        }, format='json')
        self.assertEqual(login.status_code, 200)
        token = login.data['tokens']['access']

        # Me endpoint
        self.client.credentials(HTTP_AUTHORIZATION=f'Bearer {token}')
        me = self.client.get('/api/v1/accounts/auth/me/')
        self.assertEqual(me.status_code, 200)
        self.assertTrue(me.data['user']['email_verified'])

        # Brute force lock after 5 failed attempts
        self.client.credentials()
        for _ in range(5):
            self.client.post('/api/v1/accounts/auth/login/', {
                'identifier': 'newuser@bizpot.in',
                'password': 'WrongPassword',
            }, format='json')
        locked_res = self.client.post('/api/v1/accounts/auth/login/', {
            'identifier': 'newuser@bizpot.in',
            'password': 'StrongPassword123!',
        }, format='json')
        self.assertEqual(locked_res.status_code, 401)
        self.assertIn('locked', locked_res.data['message'].lower())

    def test_bootstrap_and_global_search(self):
        boot = self.client.get('/api/v1/directory/bootstrap/')
        self.assertEqual(boot.status_code, 200)
        d = boot.data['data']
        self.assertGreater(len(d['categories']), 0)
        self.assertGreater(len(d['listings']), 0)
        self.assertGreater(len(d['plans']), 0)
        self.assertIn('siteSettings', d)

        search = self.client.get('/api/v1/search/?q=Kesar')
        self.assertEqual(search.status_code, 200)
        self.assertIn('listings', search.data)

    def test_crud_soft_delete_restore_and_duplicate(self):
        create_res = self.client.post('/api/v1/directory/categories/', {
            'name': 'Test Category',
            'slug': 'test-category-xyz',
            'iconName': 'Sparkles',
            'color': '#1E2A5E',
            'bgTint': '#EEF0FB',
            'description': 'Created in test',
            'order': 99,
        }, format='json')
        self.assertEqual(create_res.status_code, 201)
        cat_id = create_res.data['id']

        # Duplicate
        dup_res = self.client.post(f'/api/v1/directory/categories/{cat_id}/duplicate/')
        self.assertEqual(dup_res.status_code, 201)

        # Soft delete
        del_res = self.client.delete(f'/api/v1/directory/categories/{cat_id}/')
        self.assertEqual(del_res.status_code, 204)
        self.assertFalse(Category.objects.filter(external_id=cat_id).exists())

        # Restore
        res_res = self.client.post(f'/api/v1/directory/categories/{cat_id}/restore/')
        self.assertEqual(res_res.status_code, 200)
        self.assertTrue(Category.objects.filter(external_id=cat_id).exists())

    def test_business_workflows_inquiry_review_job_and_plan(self):
        listing = Listing.objects.first()
        # Submit inquiry
        inq = self.client.post('/api/v1/directory/inquiries/submit/', {
            'listingId': listing.external_id,
            'subject': 'Bulk catering quote',
            'type': 'business',
            'customerName': 'Aarav',
            'customerPhone': '+91 9876543210',
            'message': 'Need quote for 50 guests.',
        }, format='json')
        self.assertEqual(inq.status_code, 201)
        self.assertTrue(InquiryItem.objects.filter(subject='Bulk catering quote').exists())

        # Submit review
        rev = self.client.post('/api/v1/directory/reviews/submit/', {
            'listingId': listing.external_id,
            'rating': 5,
            'title': 'Fantastic experience',
            'text': 'Highly recommended!',
        }, format='json')
        self.assertEqual(rev.status_code, 201)
        self.assertTrue(ReviewItem.objects.filter(title='Fantastic experience').exists())

        # Submit job application
        job = JobItem.objects.first()
        app_res = self.client.post('/api/v1/directory/job-applications/submit/', {
            'jobId': job.external_id,
            'applicantName': 'Aarav Kulkarni',
            'applicantEmail': 'aarav.k@gmail.com',
            'applicantPhone': '+91 98254 31029',
            'resumeName': 'aarav_cv.pdf',
            'coverNote': 'Excited to join!',
        }, format='json')
        self.assertEqual(app_res.status_code, 201)

    def test_cms_site_settings_update(self):
        res = self.client.patch('/api/v1/cms/settings/', {'tagline': 'Your neighborhood, live!'}, format='json')
        self.assertEqual(res.status_code, 200)
        self.assertEqual(res.data['data']['tagline'], 'Your neighborhood, live!')

    def test_vendor_registration_and_superadmin_verify_suspend(self):
        reg = self.client.post('/api/v1/accounts/auth/register/', {
            'email': 'teapost@bizpot.in',
            'password': 'StrongPassword123!',
            'name': 'tea post',
            'business_name': 'tea post',
            'category': 'Restaurants',
            'city': 'Ahmedabad',
            'phone': '+91 98765 11111',
            'role': 'vendor_free',
        }, format='json')
        self.assertEqual(reg.status_code, 201)
        user_data = reg.data['user']
        self.assertFalse(user_data['vendorIsVerified'])
        self.assertEqual(user_data['vendorStatus'], 'Pending')
        vendor_id = user_data['vendorId']

        listing = Listing.objects.get(vendor_external_id=vendor_id)
        self.assertEqual(listing.name, 'tea post')
        self.assertEqual(listing.status, 'pending')
        self.assertFalse(listing.is_verified)

        # Super Admin verifies
        ver_res = self.client.post(f'/api/v1/directory/listings/{listing.external_id}/toggle_verify/')
        self.assertEqual(ver_res.status_code, 200)
        self.assertTrue(ver_res.data['data']['isVerified'])
        self.assertEqual(ver_res.data['vendorStatus'], 'Active')

        # Super Admin suspends
        sus_res = self.client.post(f'/api/v1/directory/listings/{listing.external_id}/toggle_suspend/')
        self.assertEqual(sus_res.status_code, 200)
        self.assertEqual(sus_res.data['data']['status'], 'rejected')
        self.assertEqual(sus_res.data['vendorStatus'], 'Suspended')

