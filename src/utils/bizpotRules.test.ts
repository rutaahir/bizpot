import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getRoleCapabilities,
  rankListingsForCity,
  checkPlanLimit,
  evaluatePasswordStrength,
  filterListings,
  formatINR,
} from './bizpotRules';

test('Guest role sees all reviews but is gated from contact, inquiry, jobs, and brochure', () => {
  const cap = getRoleCapabilities('guest');
  assert.equal(cap.isAuthenticated, false);
  assert.equal(cap.canViewAllReviews, true);
  assert.equal(cap.canViewContactDetails, false);
  assert.equal(cap.canSendInquiry, false);
  assert.equal(cap.canApplyForJob, false);
  assert.equal(cap.canWriteReview, false);
  assert.equal(cap.canDownloadBrochure, false);
});

test('User role unlocks contact details, inquiry, reviews, job apply, and brochure', () => {
  const cap = getRoleCapabilities('user');
  assert.equal(cap.isAuthenticated, true);
  assert.equal(cap.canViewContactDetails, true);
  assert.equal(cap.canSendInquiry, true);
  assert.equal(cap.canApplyForJob, true);
  assert.equal(cap.canWriteReview, true);
  assert.equal(cap.canDownloadBrochure, true);
  assert.equal(cap.isVendor, false);
});

test('Vendor without plan cannot view lead details, contact customer, or download brochure', () => {
  const cap = getRoleCapabilities('vendor_free');
  assert.equal(cap.isVendor, true);
  assert.equal(cap.vendorHasActivePlan, false);
  assert.equal(cap.vendorCanSeeLeadDetails, false);
  assert.equal(cap.vendorCanContactCustomer, false);
  assert.equal(cap.canDownloadBrochure, false);
});

test('Vendor with Gold or Platinum plan unlocks full lead details and actions', () => {
  const gold = getRoleCapabilities('vendor_gold');
  const plat = getRoleCapabilities('vendor_platinum');
  assert.equal(gold.vendorHasActivePlan, true);
  assert.equal(gold.vendorCanSeeLeadDetails, true);
  assert.equal(gold.canDownloadBrochure, true);
  assert.equal(gold.activePlanId, 'plan-gold');
  assert.equal(plat.activePlanId, 'plan-platinum');
});

test('Super Admin sees full details across all vendors', () => {
  const admin = getRoleCapabilities('admin');
  assert.equal(admin.isAdmin, true);
  assert.equal(admin.vendorCanSeeLeadDetails, true);
  assert.equal(admin.vendorCanContactCustomer, true);
});

test('rankListingsForCity prioritizes local city and fills with nearby cities when few exist', () => {
  const sample = [
    { id: '1', city: 'Nicobar', rating: 4.9, reviewCount: 20 },
    { id: '2', city: 'Bengaluru', rating: 4.8, reviewCount: 40 },
    { id: '3', city: 'Ahmedabad', rating: 4.5, reviewCount: 15 },
    { id: '4', city: 'Calangute', rating: 4.7, reviewCount: 30 },
  ];
  const res = rankListingsForCity(sample, 'Nicobar', 3);
  assert.equal(res.localCount, 1);
  assert.equal(res.includesNearby, true);
  assert.equal(res.items[0].id, '1');
  assert.equal(res.items[1].id, '2'); // Bengaluru is first nearby city for Nicobar
  assert.equal(res.items[2].id, '4'); // Calangute is second nearby city
});

test('checkPlanLimit flags reached and near limits accurately', () => {
  assert.equal(checkPlanLimit(5, 5).isReached, true);
  assert.equal(checkPlanLimit(4, 5).isNearLimit, true);
  assert.equal(checkPlanLimit(2, 10).isNearLimit, false);
  assert.equal(checkPlanLimit(0, 0).isReached, true);
});

test('evaluatePasswordStrength scores password complexity correctly', () => {
  assert.equal(evaluatePasswordStrength('').score, 0);
  assert.equal(evaluatePasswordStrength('abcdef').score, 0);
  assert.equal(evaluatePasswordStrength('Abcd1234!').score, 4);
  assert.equal(evaluatePasswordStrength('Abcd1234!').label, 'Very strong');
});

test('filterListings filters by city, rating, verified, and sorts by distance', () => {
  const data = [
    { id: 'a', name: 'A Cafe', tagline: 'Coffee', city: 'Ahmedabad', categoryId: 'cat-restaurants', rating: 4.8, reviewCount: 50, isVerified: true, isPremium: true, distanceKm: 3.2 },
    { id: 'b', name: 'B Salon', tagline: 'Hair', city: 'Ahmedabad', categoryId: 'cat-beauty', rating: 4.2, reviewCount: 20, isVerified: true, isPremium: false, distanceKm: 1.1 },
    { id: 'c', name: 'C Gym', tagline: 'Fit', city: 'Vadodara', categoryId: 'cat-health', rating: 4.9, reviewCount: 100, isVerified: false, isPremium: true, distanceKm: 0.5 },
  ];
  const res = filterListings(data, { city: 'Ahmedabad', minRating: 4.0, verifiedOnly: true, sortBy: 'distance' });
  assert.equal(res.length, 2);
  assert.equal(res[0].id, 'b');
  assert.equal(res[1].id, 'a');
});

test('formatINR formats Indian rupee currency cleanly', () => {
  assert.equal(formatINR(1000), '₹1,000');
  assert.equal(formatINR(150000), '₹1,50,000');
});
