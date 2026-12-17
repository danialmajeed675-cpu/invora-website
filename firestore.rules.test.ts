/**
 * Security Rule Verification Specification Tests for INVORA.
 * Validates the 12 adversarial "Dirty Dozen" payloads against firestore.rules invariants.
 */

export interface RuleTestAssertion {
  name: string;
  collection: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  expected: 'PERMISSION_DENIED' | 'ALLOW';
  payloadSummary: string;
}

export const DIRTY_DOZEN_ASSERTIONS: RuleTestAssertion[] = [
  {
    name: '01. Unverified Email Admin Spoof',
    collection: 'orders',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'auth.token.email = danialmajeed675@gmail.com, email_verified = false'
  },
  {
    name: '02. Customer Self-Approval on Order Create',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'unauthenticated create with paymentStatus: Payment Verified'
  },
  {
    name: '03. Customer Self-Publish on Invitation Create',
    collection: 'invitations',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'unauthenticated create with isPublished: true'
  },
  {
    name: '04. Shadow Ghost Field Injection on Order Create',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'order payload with extra key isAdminBypass: true'
  },
  {
    name: '05. One-Time Edit Token Reuse',
    collection: 'edit_tokens',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'update on edit_tokens/{hash} when existing().used == true'
  },
  {
    name: '06. Token Consumption Without Pending Review Sync',
    collection: 'edit_tokens',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'update edit_tokens/{hash} used: true without atomic invitation/order Pending Review update'
  },
  {
    name: '07. Customer Trying to Publish via Edit Token',
    collection: 'invitations',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'update invitations/{id} with isPublished: true or status: Approved / Active'
  },
  {
    name: '08. List Scraping of Edit Tokens',
    collection: 'edit_tokens',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'unauthenticated list query on /edit_tokens'
  },
  {
    name: '09. List Scraping of Orders / Customer PII',
    collection: 'customers',
    operation: 'list',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'unauthenticated or non-admin list on /customers'
  },
  {
    name: '10. Guest Viewing Deactivated Public Link',
    collection: 'public_links',
    operation: 'get',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'unauthenticated get on /public_links/{slug} with isActive == false'
  },
  {
    name: '11. Oversized Photo / Resource Poisoning',
    collection: 'invitations',
    operation: 'update',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'photoUrl string exceeding 400000 bytes or photoUrl set when supportsPhoto == false'
  },
  {
    name: '12. Timestamp Backdating / Forgery',
    collection: 'orders',
    operation: 'create',
    expected: 'PERMISSION_DENIED',
    payloadSummary: 'createdAt != request.time'
  }
];
