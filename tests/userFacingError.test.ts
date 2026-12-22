import test from 'node:test';
import assert from 'node:assert/strict';
import { userFacingError } from '../src/lib/userFacingError';

test('missing-column notice hides the complete internal diagnostic', () => {
  const text = userFacingError("Could not find the 'sender_id' column of 'system_messages' in the schema cache");
  assert.equal(text, 'We couldn’t complete this action. Please try again. If it continues, contact Fivesom Support.');
});
test('other service details never appear in user notices', () => {
  for (const text of ['relation "wallets" does not exist', 'duplicate key value violates unique constraint "secret_key"', 'PGRST202: function academy_request_withdrawal missing', 'Error at /src/internal.ts:42', 'null value in column "user_id" violates not-null constraint']) {
    assert.equal(userFacingError(text), 'We couldn’t complete this action. Please try again. If it continues, contact Fivesom Support.');
  }
});
test('access and connection failures explain the next action without internals', () => {
  assert.equal(userFacingError('permission denied for table system_messages'), 'You don’t have permission to complete this action. Check your account access or contact Fivesom Support.');
  assert.equal(userFacingError('Failed to fetch'), 'Couldn’t connect. Check your internet connection and try again.');
  assert.equal(userFacingError('JWT expired'), 'Your session has expired. Please sign in again.');
});
test('important user rules remain visible and failed actions never become success', () => {
  for (const text of ['Minimum withdrawal is $20.', 'Intro video must be 1 minute (60 seconds) or less.', 'Do not share off-platform contact details.', 'Only enrolled students can join this class.', 'Payment could not be confirmed. Please try again.']) assert.equal(userFacingError(text), text);
});