import assert from 'node:assert';

// Import evaluation logic directly
import { EvaluationEngine } from './src/lib/services/evaluation-service.ts';

console.log('Testing Smart Shoe Advisor Evaluation Engine...');

// Test Case 1: Standard Evaluation with 4 visible dimensions (Insole missing)
const result1 = EvaluationEngine.calculateEvaluation({
  consultationId: 'test-cons-1',
  brand: 'Gucci',
  model: 'Leather Loafer Classic',
  userPriceEtb: 4200,
  whereBought: 'Bole Boutique shop',
  notes: 'Seller claims authentic Italian imported deadstock',
  photos: [
    { id: '1', angle: 'side', url: 'http://example.com/1.jpg', name: 'side.jpg', sizeBytes: 1000, status: 'uploaded' },
    { id: '2', angle: 'sole', url: 'http://example.com/2.jpg', name: 'sole.jpg', sizeBytes: 1000, status: 'uploaded' },
    { id: '3', angle: 'label', url: 'http://example.com/3.jpg', name: 'label.jpg', sizeBytes: 1000, status: 'uploaded' }
  ],
  rawEvidence: {
    buildQualityScore: 8,
    buildQualityExplanation: 'Clean glue lines and consistent stitching.',
    durabilityScore: 7,
    durabilityExplanation: 'Stitched sole and thick upper.',
    comfortScore: 7,
    comfortExplanation: 'Fits daily-walking purpose.',
    priceToValueScore: 6,
    priceToValueExplanation: 'Above reference range.',
    innerSoleScore: null,
    innerSoleExplanation: undefined,
    authenticitySupports: ['Stitching is even on the side panel.'],
    authenticityConcerns: ['Logo spacing is uneven. Label font looks different.'],
    hasMajorAuthenticityDiscrepancy: true
  }
});

// Verification:
// Weights: build_quality 0.30, durability 0.25, comfort 0.25, price_to_value 0.20 -> sum = 1.00
// Expected score = 8*0.30 + 7*0.25 + 7*0.25 + 6*0.20 = 2.4 + 1.75 + 1.75 + 1.2 = 7.1
console.log('Test 1 Fit & Quality Score:', result1.fitQualityScore);
assert.strictEqual(typeof result1.fitQualityScore, 'number');
assert(result1.fitQualityScore >= 7.0 && result1.fitQualityScore <= 7.5);

// Verification: Authenticity must be 'Suspicious' because of concerns
assert.strictEqual(result1.authenticityOutcome, 'Suspicious');
console.log('Test 1 Authenticity Outcome:', result1.authenticityOutcome);

// Verification: Insole must be un-scored (FR-058)
const insoleDim = result1.dimensionScores.find(d => d.key === 'inner_sole');
assert.strictEqual(insoleDim.score, null);
console.log('Test 1 Insole Dimension withheld properly:', insoleDim.score === null);

// Test Case 2: Insufficient Evidence (Only 1 side photo, no label or sole)
const result2 = EvaluationEngine.calculateEvaluation({
  consultationId: 'test-cons-2',
  brand: 'Nike',
  model: 'Air Max',
  userPriceEtb: 3000,
  photos: [
    { id: '1', angle: 'side', url: 'http://example.com/1.jpg', name: 'side.jpg', sizeBytes: 1000, status: 'uploaded' }
  ],
  rawEvidence: {
    buildQualityScore: 8,
    buildQualityExplanation: 'Looks okay.',
    durabilityScore: 7,
    durabilityExplanation: 'Standard.',
    comfortScore: 8,
    comfortExplanation: 'Cushioned.',
    priceToValueScore: 7,
    priceToValueExplanation: 'Reasonable.',
    authenticitySupports: [],
    authenticityConcerns: [],
    hasMajorAuthenticityDiscrepancy: false
  }
});

assert.strictEqual(result2.authenticityOutcome, 'Insufficient evidence');
assert.strictEqual(result2.confidence, 'Low');
console.log('Test 2 Insufficient evidence verified properly:', result2.authenticityOutcome, result2.confidence);

// Test Case 3: Likely Authentic (Full angles, matching genuine details)
const result3 = EvaluationEngine.calculateEvaluation({
  consultationId: 'test-cons-3',
  brand: 'Anbessa',
  model: 'Classic Brogue',
  userPriceEtb: 3600,
  photos: [
    { id: '1', angle: 'side', url: 'http://example.com/1.jpg', name: 'side.jpg', sizeBytes: 1000, status: 'uploaded' },
    { id: '2', angle: 'sole', url: 'http://example.com/2.jpg', name: 'sole.jpg', sizeBytes: 1000, status: 'uploaded' },
    { id: '3', angle: 'label', url: 'http://example.com/3.jpg', name: 'label.jpg', sizeBytes: 1000, status: 'uploaded' },
    { id: '4', angle: 'heel', url: 'http://example.com/4.jpg', name: 'heel.jpg', sizeBytes: 1000, status: 'uploaded' },
    { id: '5', angle: 'top', url: 'http://example.com/5.jpg', name: 'top.jpg', sizeBytes: 1000, status: 'uploaded' }
  ],
  rawEvidence: {
    buildQualityScore: 9,
    buildQualityExplanation: 'Genuine calfskin with clean Goodyear welt stitching.',
    durabilityScore: 9,
    durabilityExplanation: 'Reinforced heel counter and heavy-duty sole.',
    comfortScore: 8,
    comfortExplanation: 'Supple leather lining.',
    priceToValueScore: 9,
    priceToValueExplanation: 'Excellent Ethiopian manufacturing price point.',
    innerSoleScore: 8,
    innerSoleExplanation: 'Full leather sockliner.',
    authenticitySupports: [
      'Original Anbessa factory embossing match.',
      'Serial numbers conform with Ethiopian Footwear archive.'
    ],
    authenticityConcerns: [],
    hasMajorAuthenticityDiscrepancy: false
  }
});

assert.strictEqual(result3.authenticityOutcome, 'Likely authentic');
assert.strictEqual(result3.confidence, 'High');
console.log('Test 3 Likely authentic and High confidence verified:', result3.authenticityOutcome, result3.confidence);

console.log('\nAll 3 Evaluation Engine Unit Tests Passed Successfully!');

