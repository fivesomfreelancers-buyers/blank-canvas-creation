import { test } from 'node:test';
import assert from 'node:assert/strict';
import { dashboardSectionPath, staysInCurrentTab } from '../src/lib/dashboardNavigation';

test('gig completion opens My Gigs inside the freelancer dashboard', () => {
  assert.equal(dashboardSectionPath('freelancer', 'gigs'), '/freelancer/dashboard?section=gigs');
});
for (const role of ['buyer', 'freelancer'] as const) {
  test(`${role} message redirects preserve the selected conversation`, () => {
    assert.equal(dashboardSectionPath(role, 'messages', '?c=conversation-42&u=partner-7'), `/${role}/dashboard?c=conversation-42&u=partner-7&section=messages`);
  });
}
test('dashboard, message, gig and setup flows stay in the existing tab', () => {
  for (const path of ['/freelancer/dashboard', '/buyer/dashboard', '/freelancer/gigs', '/freelancer/messages', '/buyer/messages', '/messages', '/inbox', '/register/freelancer', '/login', '/create-gig', '/edit-gig/42', '/academy/classroom/practice']) {
    assert.equal(staysInCurrentTab(path), true, path);
  }
  assert.equal(staysInCurrentTab('/about'), false);
});