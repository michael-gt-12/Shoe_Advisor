import assert from 'node:assert';
import { db } from './src/lib/storage/mock-db.ts';
import { AIService } from './src/lib/services/ai-service.ts';
import { EvaluationEngine } from './src/lib/services/evaluation-service.ts';

console.log('--- Running Smart Shoe Advisor Core Integration Tests ---');

// 1. Auth & Profile
const testEmail = `test-${Date.now()}@example.com`;
const testUser = await db.createUser({
  email: testEmail,
  fullName: 'Test User',
  role: 'user',
  isVerified: true
});
assert.strictEqual(testUser.email, testEmail);
console.log('✓ User created:', testUser.id);

const profile = await db.updateProfile(testUser.id, {
  shoeSize: '43',
  budgetFrom: 2000,
  budgetTo: 5000,
  footWidth: 'wide',
  archType: 'high',
  activities: ['Running', 'Walking']
});
assert.strictEqual(profile.footWidth, 'wide');
console.log('✓ Profile updated with fit preferences:', profile.shoeSize, profile.footWidth);

// 2. Discovery Consultation & AI processing
const discoveryCons = await db.createConsultation(testUser.id, 'discovery', 'Running shoes for weekend');
assert.strictEqual(discoveryCons.mode, 'discovery');
console.log('✓ Discovery consultation initialized:', discoveryCons.id);

const userPrompt = 'I want comfortable running shoes under 4500 ETB with wide toe box.';
const aiDiscovery = await AIService.processDiscoveryMessage({
  consultationId: discoveryCons.id,
  userMessage: userPrompt,
  history: [],
  userProfile: profile
});

assert(aiDiscovery.recommendations.length >= 2, 'Must provide at least 2 recommendations');
assert.strictEqual(aiDiscovery.contextState.footWidth, 'Wide', 'Must detect wide feet');
console.log('✓ AI Discovery context extracted:', aiDiscovery.contextState);
console.log('✓ Recommendations generated:', aiDiscovery.recommendations.map(r => r.title));

// 3. Evaluation Consultation & Scoring
const evalCons = await db.createConsultation(testUser.id, 'evaluation', 'Adidas Samba OG');
const evalResult = await AIService.evaluateShoe({
  consultationId: evalCons.id,
  brand: 'Adidas',
  model: 'Samba OG Green Stripes',
  userPriceEtb: 1500, // Very low price for Samba -> suspicious signal
  whereBought: 'Mercato Street stall',
  notes: 'replica batch deadstock',
  photos: [
    { id: '1', angle: 'side', url: 'http://example.com/side.jpg', name: 'side.jpg', sizeBytes: 1500000, status: 'uploaded' },
    { id: '2', angle: 'sole', url: 'http://example.com/sole.jpg', name: 'sole.jpg', sizeBytes: 1500000, status: 'uploaded' },
    { id: '3', angle: 'label', url: 'http://example.com/label.jpg', name: 'label.jpg', sizeBytes: 1500000, status: 'uploaded' }
  ]
});

await db.saveEvaluation(evalResult);
assert.strictEqual(evalResult.authenticityOutcome, 'Suspicious');
console.log('✓ Evaluation score computed:', evalResult.fitQualityScore, 'Outcome:', evalResult.authenticityOutcome);

// 4. Favorites Workflow
const fav = await db.addFavorite(testUser.id, {
  consultationId: discoveryCons.id,
  recommendationId: aiDiscovery.recommendations[0].id,
  title: aiDiscovery.recommendations[0].title,
  priceRange: `${aiDiscovery.recommendations[0].priceMin}–${aiDiscovery.recommendations[0].priceMax} ETB`
});
const userFavorites = await db.getFavorites(testUser.id);
assert.strictEqual(userFavorites.length, 1);
console.log('✓ Favorite added:', fav.title);

// 5. Model Queue Submission & Admin Approval
const sub = await db.createSubmission(testUser.id, {
  brand: 'Tikur Abay',
  model: 'Highland Trail Pro',
  category: 'Boots',
  referencePriceEtb: 5200
});
assert.strictEqual(sub.status, 'pending');
console.log('✓ Model submitted to queue:', sub.brand, sub.model, 'Status:', sub.status);

const adminUser = await db.getUserById('u-admin');
const reviewed = await db.updateSubmissionStatus(sub.id, 'approved', 'Verified against manufacturer specifications', adminUser);
assert.strictEqual(reviewed.status, 'approved');
console.log('✓ Model approved by admin. Status:', reviewed.status);

// Verify audit log has the approval entry
const auditLogs = await db.getAuditLogs();
const latestLog = auditLogs[0];
assert.strictEqual(latestLog.action, 'APPROVE_SHOE_MODEL');
console.log('✓ Audit log entry verified:', latestLog.action, '-', latestLog.details);

// 6. User Controlled Immediate Deletion (FR-084, FR-085, UC-06)
const deleteResult = await db.deleteConsultation(evalCons.id, testUser.id);
assert.strictEqual(deleteResult, true);
assert.strictEqual(await db.getConsultationById(evalCons.id), undefined);
assert.strictEqual(await db.getEvaluation(evalCons.id), undefined);
console.log('✓ Consultation deleted immediately and confirmed without orphaned records.');

// 7. Full Personal Data Wipe
const wipeResult = await db.deleteAllUserData(testUser.id);
assert.strictEqual(wipeResult, true);
const remainingCons = await db.getConsultations(testUser.id);
assert.strictEqual(remainingCons.length, 0);
const remainingFavs = await db.getFavorites(testUser.id);
assert.strictEqual(remainingFavs.length, 0);
console.log('✓ Complete user personal consultation and photo data wiped permanently.');

console.log('\n========================================');
console.log('ALL INTEGRATION & ACCEPTANCE TESTS PASSED!');
console.log('========================================');
